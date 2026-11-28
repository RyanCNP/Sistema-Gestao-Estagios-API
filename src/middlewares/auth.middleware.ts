import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { Usuario } from "../models/Usuario.model";
import { getJwtSecret } from "../utils/jwt-secret";
import { JWT_AUDIENCE, JWT_ISSUER } from "../utils/jwt-constants";

export { JWT_AUDIENCE, JWT_ISSUER } from "../utils/jwt-constants";

const unauthorized = () =>
  new ApiError("Autenticação necessária ou token inválido", HttpCode.Unautorized);

export const requireAuthentication: RequestHandler = async (
  req,
  _res,
  next
) => {
  const authorization = req.get("authorization");
  const match = authorization?.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    throw unauthorized();
  }

  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(match[1], getJwtSecret(), {
      algorithms: ["HS256"],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw unauthorized();
    }
    throw error;
  }

  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    !/^[1-9]\d*$/.test(payload.sub)
  ) {
    throw unauthorized();
  }

  const usuario = await Usuario.findByPk(Number(payload.sub));
  if (!usuario || !usuario.ativo) {
    throw unauthorized();
  }

  req.user = {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    perfil: usuario.perfil,
  };
  next();
};
