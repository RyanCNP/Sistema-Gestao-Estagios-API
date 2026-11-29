import "dotenv/config";
import express from "express";
import cors from "cors";
import { readFileSync } from "node:fs";
import http from "node:http";
import https from "node:https";
import path from "node:path";
import { initModels } from "./src/models";
import { sequelize } from "./src/database";
import { errorHandler } from "./src/middlewares/error-handler.middleware";
import { getJwtSecret } from "./src/utils/jwt-secret";
import alunoRouter from "./src/routes/aluno.router";
import auditoriaRouter from "./src/routes/auditoria.router";
import assinaturaSolicitacaoRouter from "./src/routes/assinatura-solicitacao.router";
import authRouter from "./src/routes/auth.router";
import cursoRouter from "./src/routes/curso.router";
import concedenteRouter from "./src/routes/concedente.router";
import documentoRouter from "./src/routes/documento.router";
import historicoStatusRouter from "./src/routes/historico-status.router";
import notificacaoRouter from "./src/routes/notificacao.router";
import parecerRouter from "./src/routes/parecer.router";
import planoAtividadeRouter from "./src/routes/plano-atividade.router";
import registroHoraRouter from "./src/routes/registro-hora.router";
import relatorioRouter from "./src/routes/relatorio.router";
import solicitacaoRouter from "./src/routes/solicitacao.router";
import usuarioRouter from "./src/routes/usuario.router";
import { initializeNotificationSocket } from "./src/sockets/notificacao.socket";
import { schedulePendingNotificationEmails } from "./src/services/notificacao-email.service";

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use("/auth", authRouter);
app.use("/cursos", cursoRouter);
app.use("/alunos", alunoRouter);
app.use("/auditorias", auditoriaRouter);
app.use("/assinaturas-solicitacao", assinaturaSolicitacaoRouter);
app.use("/concedentes", concedenteRouter);
app.use("/documentos", documentoRouter);
app.use("/historico-status", historicoStatusRouter);
app.use("/notificacoes", notificacaoRouter);
app.use("/pareceres", parecerRouter);
app.use("/planos-atividade", planoAtividadeRouter);
app.use("/registros-hora", registroHoraRouter);
app.use("/relatorios", relatorioRouter);
app.use("/solicitacoes", solicitacaoRouter);
app.use("/usuarios", usuarioRouter);

app.use((_req, res) => {
  res.status(404).json({ error: true, message: "Rota não encontrada" });
});
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

export const startServer = async () => {
  getJwtSecret();
  initModels(sequelize);
  await sequelize.authenticate();

  const certificatePath = process.env.TLS_CERT_PATH;
  const keyPath = process.env.TLS_KEY_PATH;
  let server: http.Server | https.Server;

  if (certificatePath || keyPath) {
    if (!certificatePath || !keyPath) {
      throw new Error("TLS_CERT_PATH e TLS_KEY_PATH devem ser definidos juntos");
    }
    server = https.createServer(
      {
        cert: readFileSync(path.resolve(certificatePath)),
        key: readFileSync(path.resolve(keyPath)),
      },
      app
    );
  } else {
    if (
      process.env.NODE_ENV === "production" &&
      process.env.TLS_TERMINATED_BY_PROXY !== "true"
    ) {
      throw new Error(
        "Configure TLS no servidor ou defina TLS_TERMINATED_BY_PROXY=true"
      );
    }
    server = http.createServer(app);
  }

  initializeNotificationSocket(server);
  await schedulePendingNotificationEmails();

  server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
  return server;
};

if (require.main === module) {
  void startServer().catch((error: unknown) => {
    console.error("Falha ao iniciar a aplicação", error);
    process.exitCode = 1;
  });
}

export default app;