import type { Server as HttpServer } from "node:http";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { Server } from "socket.io";
import { Usuario } from "../models/Usuario.model";
import type { Notificacao } from "../models/Notificacao.model";
import { getJwtSecret } from "../utils/jwt-secret";
import { JWT_AUDIENCE, JWT_ISSUER } from "../utils/jwt-constants";

const EVENTO_NOVA_NOTIFICACAO = "notificacao:nova";
const socketUsuario = (usuarioId: number) => `usuario:${usuarioId}`;

class SocketAuthenticationError extends Error {}

let socketServer: Server | null = null;

function getAllowedOrigins() {
  const configuredOrigins = process.env.WEB_ORIGINS?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return configuredOrigins?.length
    ? configuredOrigins
    : ["http://localhost:4200", "http://127.0.0.1:4200"];
}

export function initializeNotificationSocket(server: HttpServer) {
  socketServer = new Server(server, {
    cors: {
      origin: getAllowedOrigins(),
      methods: ["GET", "POST"],
    },
  });

  socketServer.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (typeof token !== "string" || !token) {
        throw new SocketAuthenticationError();
      }

      let payload: string | JwtPayload;
      try {
        payload = jwt.verify(token, getJwtSecret(), {
          algorithms: ["HS256"],
          issuer: JWT_ISSUER,
          audience: JWT_AUDIENCE,
        });
      } catch {
        throw new SocketAuthenticationError();
      }

      if (
        typeof payload === "string" ||
        typeof payload.sub !== "string" ||
        !/^[1-9]\d*$/.test(payload.sub)
      ) {
        throw new SocketAuthenticationError();
      }

      const usuario = await Usuario.findByPk(Number(payload.sub));
      if (!usuario || !usuario.ativo) {
        throw new SocketAuthenticationError();
      }

      socket.data.usuarioId = usuario.id;
      socket.data.expiraEm = payload.exp;
      next();
    } catch (error) {
      if (!(error instanceof SocketAuthenticationError)) {
        console.error("Falha ao autenticar conexão Socket.IO", error);
        next(new Error("Não foi possível autenticar a conexão."));
        return;
      }
      next(new Error("Autenticação necessária ou token inválido."));
    }
  });

  socketServer.on("connection", (socket) => {
    const usuarioId = socket.data.usuarioId as number;
    socket.join(socketUsuario(usuarioId));

    const expiraEm = socket.data.expiraEm as number | undefined;
    if (expiraEm) {
      const tempoRestante = expiraEm * 1000 - Date.now();
      const expiryTimer = setTimeout(
        () => socket.disconnect(true),
        Math.min(Math.max(tempoRestante, 0), 2_147_483_647)
      );
      expiryTimer.unref();
      socket.on("disconnect", () => clearTimeout(expiryTimer));
    }
  });

  return socketServer;
}

export function emitNotification(
  usuarioId: number,
  notification: Pick<
    Notificacao,
    | "id"
    | "solicitacao_id"
    | "titulo"
    | "mensagem"
    | "status_solicitacao"
    | "criada_em"
    | "lida_em"
  >
) {
  socketServer
    ?.to(socketUsuario(usuarioId))
    .emit(EVENTO_NOVA_NOTIFICACAO, notification);
}
