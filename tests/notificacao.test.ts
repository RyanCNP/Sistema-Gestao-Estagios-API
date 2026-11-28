import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import type { Socket } from "socket.io-client";

const testRequire = createRequire(__filename);
type TestSocket = Pick<Socket, "disconnect" | "once" | "on">;

test("notificações são persistentes, privadas e emitidas apenas ao usuário autenticado", async (context) => {
  const testDirectory = mkdtempSync(path.join(tmpdir(), "estagios-notificacoes-"));
  process.env.DATABASE_PATH = path.join(testDirectory, "notificacoes.sqlite");
  process.env.JWT_SECRET = "notification-test-secret-long-enough-123456";
  process.env.SMTP_HOST = "";
  process.env.SMTP_FROM = "";

  const { sequelize } = testRequire("../src/database");
  const { initModels } = testRequire("../src/models");
  const models = initModels(sequelize);
  await sequelize.sync({ force: true });

  const sockets: TestSocket[] = [];
  let socketIoServer: { close: (callback?: () => void) => void } | undefined;
  context.after(async () => {
    sockets.forEach((socket) => socket.disconnect());
    if (socketIoServer) {
      await new Promise<void>((resolve) => socketIoServer?.close(resolve));
    }
    await sequelize.close();
    rmSync(testDirectory, { recursive: true, force: true });
  });

  const criarUsuario = (perfil: string, email: string) =>
    models.Usuario.create({
      nome: perfil,
      email,
      senha_hash: "hash-de-teste",
      perfil,
      ativo: true,
    });

  const [alunoUsuario, secretaria, administrador, curso] = await Promise.all([
    criarUsuario("ALUNO", "aluno@notificacoes.local"),
    criarUsuario("SECRETARIA", "secretaria@notificacoes.local"),
    criarUsuario("ADMIN", "admin@notificacoes.local"),
    models.Curso.create({
      nome: "Curso de Teste",
      carga_horaria_estagio: 100,
      permite_equiparacao: true,
    }),
  ]);
  const aluno = await models.Aluno.create({
    usuario_id: alunoUsuario.id,
    matricula: "NOTIF-001",
    curso_id: curso.id,
    situacao_matricula: "REGULAR",
  });
  const workflow = testRequire("../src/services/workflow.service");
  const solicitacao = await workflow.createDraftSolicitacao(
    {
      aluno_id: aluno.id,
      modalidade: "EQUIVALENCIA",
      status: "RASCUNHO",
      criada_em: new Date().toISOString(),
      enviada_em: null,
      concedente_id: null,
    },
    alunoUsuario.id
  );
  await models.PlanoAtividade.create({
    solicitacao_id: solicitacao.id,
    descricao: "Atividade profissional comprovada",
    tecnicas: "Desenvolvimento de sistemas",
    periodo_inicio: "2026-01-01",
    periodo_fim: "2026-12-31",
    horas_previstas: 100,
  });

  const appModule = testRequire("../app");
  const app = appModule.default || appModule;
  const server = createServer(app);
  const { initializeNotificationSocket } = testRequire(
    "../src/sockets/notificacao.socket"
  );
  socketIoServer = initializeNotificationSocket(server);
  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
    server.listen(0, "127.0.0.1");
  });

  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const { getJwtSecret } = testRequire("../src/utils/jwt-secret");
  const { JWT_AUDIENCE, JWT_ISSUER } = testRequire(
    "../src/utils/jwt-constants"
  );
  const tokenFor = (id: number) =>
    jwt.sign({}, getJwtSecret(), {
      subject: String(id),
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: "1h",
    });
  const { io } = testRequire("socket.io-client");

  const connectSocket = (token: string) =>
    new Promise<TestSocket>((resolve, reject) => {
      const client = io(baseUrl, {
        auth: { token },
        transports: ["websocket"],
        reconnection: false,
      });
      sockets.push(client);
      client.once("connect", () => resolve(client));
      client.once("connect_error", reject);
    });

  const alunoSocket = await connectSocket(tokenFor(alunoUsuario.id));
  const adminSocket = await connectSocket(tokenFor(administrador.id));
  const unauthorizedSocket = io(baseUrl, {
    transports: ["websocket"],
    reconnection: false,
  });
  sockets.push(unauthorizedSocket);
  const unauthorizedConnection = new Promise<Error>((resolve, reject) => {
    unauthorizedSocket.once("connect_error", resolve);
    unauthorizedSocket.once("connect", () =>
      reject(new Error("Socket.IO aceitou uma conexão sem token."))
    );
  });
  const unauthorizedError = await unauthorizedConnection;
  assert.match(unauthorizedError.message, /Autenticação necessária/);

  const receivedByStudent = new Promise<{
    status_solicitacao: string;
    solicitacao_id: number;
  }>((resolve) => {
    alunoSocket.once(
      "notificacao:nova",
      (payload: { status_solicitacao: string; solicitacao_id: number }) =>
        resolve(payload)
    );
  });
  let adminReceivedNotification = false;
  adminSocket.on("notificacao:nova", () => {
    adminReceivedNotification = true;
  });

  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: alunoUsuario.id, perfil: "ALUNO" },
    "ENVIADO",
    "Solicitação enviada."
  );

  const event = await receivedByStudent;
  assert.equal(event.status_solicitacao, "ENVIADO");
  assert.equal(event.solicitacao_id, solicitacao.id);

  const studentResponse = await fetch(`${baseUrl}/notificacoes`, {
    headers: { Authorization: `Bearer ${tokenFor(alunoUsuario.id)}` },
  });
  assert.equal(studentResponse.status, 200);
  const studentBody = await studentResponse.json();
  assert.equal(studentBody.notificacoes.length, 1);
  assert.equal(studentBody.nao_lidas, 1);

  const adminResponse = await fetch(`${baseUrl}/notificacoes`, {
    headers: { Authorization: `Bearer ${tokenFor(administrador.id)}` },
  });
  assert.equal(adminResponse.status, 200);
  assert.deepEqual(await adminResponse.json(), {
    notificacoes: [],
    nao_lidas: 0,
  });

  const savedNotification = await models.Notificacao.findOne({
    where: { usuario_id: alunoUsuario.id },
  });
  assert.equal(savedNotification?.status_email, "DESATIVADO");
  assert.equal(
    await models.Notificacao.count({
      where: { usuario_id: secretaria.id },
    }),
    1
  );

  const notificationId = studentBody.notificacoes[0].id;
  const deniedRead = await fetch(
    `${baseUrl}/notificacoes/${notificationId}/lida`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tokenFor(administrador.id)}` },
    }
  );
  assert.equal(deniedRead.status, 404);

  const markRead = await fetch(
    `${baseUrl}/notificacoes/${notificationId}/lida`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${tokenFor(alunoUsuario.id)}` },
    }
  );
  assert.equal(markRead.status, 200);
  assert.equal(typeof (await markRead.json()).lida_em, "string");
  assert.equal(
    await models.Notificacao.count({
      where: { usuario_id: alunoUsuario.id, lida_em: null },
    }),
    0
  );

  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal(adminReceivedNotification, false);
});
