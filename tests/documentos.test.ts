import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import jwt from "jsonwebtoken";

const testRequire = createRequire(__filename);
const pdf = Buffer.from("%PDF-1.7\nconteudo de teste\n%%EOF");

test("upload documental é privado, limitado e exige conferência da Secretaria", async (context) => {
  const testDirectory = mkdtempSync(path.join(tmpdir(), "estagios-documentos-"));
  process.env.DATABASE_PATH = path.join(testDirectory, "documentos.sqlite");
  process.env.DOCUMENT_STORAGE_PATH = path.join(testDirectory, "private-storage");
  process.env.JWT_SECRET = "documents-test-secret-long-enough-123456";
  process.env.SMTP_HOST = "";
  process.env.SMTP_FROM = "";

  const { sequelize } = testRequire("../src/database");
  const { initModels } = testRequire("../src/models");
  const models = initModels(sequelize);
  await sequelize.sync({ force: true });

  const appModule = testRequire("../app");
  const app = appModule.default || appModule;
  const server = createServer(app);
  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
    server.listen(0, "127.0.0.1");
  });

  context.after(async () => {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => {
      server.close((error?: Error) => (error ? reject(error) : resolve()));
    });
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
  const [alunoUsuario, outroAlunoUsuario, secretaria, professor, curso] =
    await Promise.all([
      criarUsuario("ALUNO", "aluno@documentos.local"),
      criarUsuario("ALUNO", "outro-aluno@documentos.local"),
      criarUsuario("SECRETARIA", "secretaria@documentos.local"),
      criarUsuario("PROFESSOR", "professor@documentos.local"),
      models.Curso.create({
        nome: "Curso de Teste",
        carga_horaria_estagio: 100,
        permite_equiparacao: true,
      }),
    ]);
  const [aluno, outroAluno] = await Promise.all([
    models.Aluno.create({
      usuario_id: alunoUsuario.id,
      matricula: "DOC-001",
      curso_id: curso.id,
      situacao_matricula: "REGULAR",
    }),
    models.Aluno.create({
      usuario_id: outroAlunoUsuario.id,
      matricula: "DOC-002",
      curso_id: curso.id,
      situacao_matricula: "REGULAR",
    }),
  ]);
  const concedente = await models.Concedente.create({
    razao_social: "Concedente de teste",
    identificador: "DOC-CONC-001",
    contato: "contato@documentos.local",
    situacao_convenio_declarada: "ATIVO",
  });
  const workflow = testRequire("../src/services/workflow.service");
  const solicitacao = await workflow.createDraftSolicitacao(
    {
      aluno_id: aluno.id,
      modalidade: "ESTAGIO_REGULAR",
      status: "RASCUNHO",
      criada_em: new Date().toISOString(),
      enviada_em: null,
      concedente_id: concedente.id,
    },
    alunoUsuario.id
  );
  await models.PlanoAtividade.create({
    solicitacao_id: solicitacao.id,
    descricao: "Atividades supervisionadas de teste",
    tecnicas: "Desenvolvimento de software",
    periodo_inicio: "2026-01-01",
    periodo_fim: "2026-12-31",
    horas_previstas: 240,
  });
  const solicitacaoOutroAluno = await workflow.createDraftSolicitacao(
    {
      aluno_id: outroAluno.id,
      modalidade: "EQUIVALENCIA",
      status: "RASCUNHO",
      criada_em: new Date().toISOString(),
      enviada_em: null,
      concedente_id: null,
    },
    outroAlunoUsuario.id
  );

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
  const upload = (
    solicitacaoId: number,
    token: string,
    tipo: string,
    contents: Buffer,
    filename = "documento.pdf",
    mimeType = "application/pdf"
  ) => {
    const form = new FormData();
    form.append("tipo", tipo);
    form.append("arquivo", new Blob([contents], { type: mimeType }), filename);
    return fetch(`${baseUrl}/documentos/solicitacao/${solicitacaoId}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
  };
  const alunoToken = tokenFor(alunoUsuario.id);
  const outroAlunoToken = tokenFor(outroAlunoUsuario.id);
  const secretariaToken = tokenFor(secretaria.id);

  assert.equal(
    (await upload(solicitacao.id, alunoToken, "TCE", pdf, "tce.txt")).status,
    400
  );
  assert.equal(
    (
      await upload(
        solicitacao.id,
        alunoToken,
        "TCE",
        pdf,
        "tce.pdf",
        "text/plain"
      )
    ).status,
    400
  );
  assert.equal(
    (
      await upload(
        solicitacao.id,
        alunoToken,
        "TCE",
        Buffer.from("isto nao e pdf")
      )
    ).status,
    400
  );
  assert.equal(
    (
      await upload(
        solicitacao.id,
        alunoToken,
        "TCE",
        Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(10 * 1024 * 1024)])
      )
    ).status,
    413
  );

  const tceUpload = await upload(solicitacao.id, alunoToken, "TCE", pdf, "tce.pdf");
  assert.equal(tceUpload.status, 201);
  const tce = await tceUpload.json();
  assert.equal(tce.tipo, "TCE");
  assert.equal("caminho_seguro" in tce, false);

  const paeUpload = await upload(solicitacao.id, alunoToken, "PAE", pdf, "pae.pdf");
  assert.equal(paeUpload.status, 201);
  const pae = await paeUpload.json();

  const deniedDownload = await fetch(
    `${baseUrl}/documentos/${tce.id}/arquivo`,
    { headers: { Authorization: `Bearer ${outroAlunoToken}` } }
  );
  assert.equal(deniedDownload.status, 404);
  const download = await fetch(
    `${baseUrl}/documentos/${tce.id}/arquivo`,
    { headers: { Authorization: `Bearer ${alunoToken}` } }
  );
  assert.equal(download.status, 200);
  assert.equal(download.headers.get("content-type"), "application/pdf");
  assert.equal(download.headers.get("x-content-type-options"), "nosniff");
  assert.equal(download.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), pdf);

  const workflowTransitions = async (
    actor: { id: number; perfil: string },
    target: string,
    reason: string
  ) =>
    workflow.transitionSolicitacao(
      solicitacao.id,
      actor,
      target,
      reason
    );
  await workflowTransitions(
    { id: alunoUsuario.id, perfil: "ALUNO" },
    "ENVIADO",
    "Enviar documentos para conferência."
  );
  await workflowTransitions(
    { id: secretaria.id, perfil: "SECRETARIA" },
    "EM_CONFERENCIA",
    "Iniciar conferência documental."
  );
  const solicitacaoService = testRequire("../src/services/solicitacao.service");
  await solicitacaoService.updateSeguroSolicitacao(
    solicitacao.id,
    {
      seguro_status: "CONFIRMADO",
      seguro_responsavel: "Concedente de teste",
    },
    { id: secretaria.id, perfil: "SECRETARIA" }
  );

  const deniedReview = await fetch(
    `${baseUrl}/documentos/${tce.id}/avaliacoes`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${alunoToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resultado: "APROVADO",
        justificativa: "Teste",
      }),
    }
  );
  assert.equal(deniedReview.status, 403);

  const review = async (documentId: number, resultado: string) =>
    fetch(`${baseUrl}/documentos/${documentId}/avaliacoes`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretariaToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resultado,
        justificativa: "Conferência manual da Secretaria.",
      }),
    });
  assert.equal((await review(tce.id, "APROVADO")).status, 201);
  assert.equal((await review(pae.id, "AJUSTE_NECESSARIO")).status, 201);

  const encaminhar = () =>
    workflowTransitions(
      { id: secretaria.id, perfil: "SECRETARIA" },
      "EM_ANALISE_PROFESSOR",
      "Encaminhar para análise acadêmica."
    );
  await assert.rejects(encaminhar, (error: { httpCode?: number }) =>
    error.httpCode === 409
  );
  assert.equal((await review(pae.id, "APROVADO")).status, 201);
  await encaminhar();

  await models.Parecer.create({
    solicitacao_id: solicitacao.id,
    avaliador_id: professor.id,
    etapa: "EM_ANALISE_PROFESSOR",
    resultado: "SOLICITAR_AJUSTE",
    justificativa: "O PAE precisa de atualização acadêmica.",
    horas_reconhecidas: null,
    data: new Date().toISOString(),
  });
  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: professor.id, perfil: "PROFESSOR" },
    "AGUARDANDO_CORRECAO",
    "Solicitar ajuste acadêmico no PAE."
  );
  const newPaeUpload = await upload(
    solicitacao.id,
    alunoToken,
    "PAE",
    pdf,
    "pae-atualizado.pdf"
  );
  assert.equal(newPaeUpload.status, 201);
  const newPae = await newPaeUpload.json();
  assert.notEqual(newPae.id, pae.id);
  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacao.id,
      { id: alunoUsuario.id, perfil: "ALUNO" },
      "EM_ANALISE_PROFESSOR",
      "Tentar ignorar a nova conferência documental."
    ),
    (error: { httpCode?: number }) => error.httpCode === 409
  );
  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: alunoUsuario.id, perfil: "ALUNO" },
    "EM_CONFERENCIA",
    "Enviar nova versão do PAE para conferência."
  );
  await assert.rejects(encaminhar, (error: { httpCode?: number }) =>
    error.httpCode === 409
  );
  assert.equal((await review(newPae.id, "APROVADO")).status, 201);
  await encaminhar();

  const deniedOtherDossier = await fetch(
    `${baseUrl}/documentos/solicitacao/${solicitacao.id}`,
    { headers: { Authorization: `Bearer ${outroAlunoToken}` } }
  );
  assert.equal(deniedOtherDossier.status, 404);
  const ownDossier = await fetch(
    `${baseUrl}/documentos/solicitacao/${solicitacao.id}`,
    { headers: { Authorization: `Bearer ${alunoToken}` } }
  );
  assert.equal(ownDossier.status, 200);
  const listedDocuments = await ownDossier.json();
  assert.equal(listedDocuments.length, 3);
  assert.equal(listedDocuments[2].avaliacoes.length, 1);
  assert.equal("caminho_seguro" in listedDocuments[2], false);

  await solicitacaoOutroAluno.destroy();
});
