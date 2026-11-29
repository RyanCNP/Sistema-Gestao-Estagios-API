import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import jwt from "jsonwebtoken";

const testRequire = createRequire(__filename);

test("workflow exige as etapas acadêmicas e registra a formalização simulada", async (context) => {
  const testDirectory = mkdtempSync(path.join(tmpdir(), "estagios-workflow-"));
  process.env.DATABASE_PATH = path.join(testDirectory, "workflow.sqlite");
  process.env.JWT_SECRET = "workflow-test-secret-that-is-long-enough-123456";
  process.env.SMTP_HOST = "";
  process.env.SMTP_FROM = "";

  const { sequelize } = testRequire("../src/database");
  const { initModels } = testRequire("../src/models");
  const models = initModels(sequelize);
  await sequelize.sync({ force: true });

  context.after(async () => {
    await sequelize.close();
    rmSync(testDirectory, { recursive: true, force: true });
  });

  const workflow = testRequire("../src/services/workflow.service");

  const criarUsuario = (
    perfil:
      | "ALUNO"
      | "SECRETARIA"
      | "PROFESSOR"
      | "COORDENACAO"
      | "DIRECAO"
      | "ADMIN",
    email: string
  ) =>
    models.Usuario.create({
      nome: perfil,
      email,
      senha_hash: "hash-de-teste",
      perfil,
      ativo: true,
    });

  const [
    alunoUsuario,
    secretaria,
    professor,
    coordenacao,
    direcao,
    administrador,
    curso,
  ] =
    await Promise.all([
      criarUsuario("ALUNO", "aluno@teste.local"),
      criarUsuario("SECRETARIA", "secretaria@teste.local"),
      criarUsuario("PROFESSOR", "professor@teste.local"),
      criarUsuario("COORDENACAO", "coordenacao@teste.local"),
      criarUsuario("DIRECAO", "direcao@teste.local"),
      criarUsuario("ADMIN", "admin@teste.local"),
      models.Curso.create({
        nome: "Curso de Teste",
        carga_horaria_estagio: 100,
        permite_equiparacao: true,
      }),
    ]);

  const aluno = await models.Aluno.create({
    usuario_id: alunoUsuario.id,
    matricula: "TESTE-001",
    curso_id: curso.id,
    situacao_matricula: "REGULAR",
  });
  const concedente = await models.Concedente.create({
    razao_social: "Concedente de teste",
    identificador: "CONC-TESTE-001",
    contato: "contato@teste.local",
    situacao_convenio_declarada: "ATIVO",
  });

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
    descricao: "Atividades de desenvolvimento supervisionado",
    tecnicas: "Análise e desenvolvimento de software",
    periodo_inicio: "2026-01-01",
    periodo_fim: "2026-12-31",
    horas_previstas: 240,
  });

  const alunoIrregularUsuario = await criarUsuario(
    "ALUNO",
    "aluno-irregular@teste.local"
  );
  const alunoIrregular = await models.Aluno.create({
    usuario_id: alunoIrregularUsuario.id,
    matricula: "TESTE-002",
    curso_id: curso.id,
    situacao_matricula: "IRREGULAR",
  });
  const solicitacaoIrregular = await workflow.createDraftSolicitacao(
    {
      aluno_id: alunoIrregular.id,
      modalidade: "ESTAGIO_REGULAR",
      status: "RASCUNHO",
      criada_em: new Date().toISOString(),
      enviada_em: null,
      concedente_id: null,
    },
    alunoIrregularUsuario.id
  );
  const cursoSemEquiparacao = await models.Curso.create({
    nome: "Curso sem equiparação",
    carga_horaria_estagio: 100,
    permite_equiparacao: false,
  });
  const alunoEquiparacaoUsuario = await criarUsuario(
    "ALUNO",
    "aluno-equiparacao@teste.local"
  );
  const alunoEquiparacao = await models.Aluno.create({
    usuario_id: alunoEquiparacaoUsuario.id,
    matricula: "TESTE-003",
    curso_id: cursoSemEquiparacao.id,
    situacao_matricula: "REGULAR",
  });
  const solicitacaoEquiparacao = await workflow.createDraftSolicitacao(
    {
      aluno_id: alunoEquiparacao.id,
      modalidade: "EQUIPARACAO",
      status: "RASCUNHO",
      criada_em: new Date().toISOString(),
      enviada_em: null,
      concedente_id: null,
    },
    alunoEquiparacaoUsuario.id
  );
  await models.PlanoAtividade.create({
    solicitacao_id: solicitacaoEquiparacao.id,
    descricao: "Atividade acadêmica equivalente",
    tecnicas: "Competências curriculares",
    periodo_inicio: "2026-01-01",
    periodo_fim: "2026-06-30",
    horas_previstas: 100,
  });
  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacaoEquiparacao.id,
      { id: alunoEquiparacaoUsuario.id, perfil: "ALUNO" },
      "ENVIADO",
      "Tentar enviar equiparação não prevista no PPC."
    ),
    (error: { httpCode?: number }) => error.httpCode === 403
  );
  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacaoIrregular.id,
      { id: alunoIrregularUsuario.id, perfil: "ALUNO" },
      "ENVIADO",
      "Tentativa com matrícula irregular."
    ),
    (error: { httpCode?: number }) => error.httpCode === 403
  );
  assert.equal(
    (await models.Solicitacao.findByPk(solicitacaoIrregular.id))?.status,
    "RASCUNHO"
  );

  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacao.id,
      { id: alunoUsuario.id, perfil: "ALUNO" },
      "EM_ANALISE_PROFESSOR",
      "Tentativa de pular etapas."
    ),
    (error: { httpCode?: number }) => error.httpCode === 409
  );

  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: alunoUsuario.id, perfil: "ALUNO" },
    "ENVIADO",
    "Solicitação pronta para conferência."
  );
  const solicitacaoDuplicada = await workflow.createDraftSolicitacao(
    {
      aluno_id: aluno.id,
      modalidade: "ESTAGIO_REGULAR",
      status: "RASCUNHO",
      criada_em: new Date().toISOString(),
      enviada_em: null,
      concedente_id: null,
    },
    alunoUsuario.id
  );
  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacaoDuplicada.id,
      { id: alunoUsuario.id, perfil: "ALUNO" },
      "ENVIADO",
      "Tentativa de abrir outro estágio regular."
    ),
    (error: { httpCode?: number }) => error.httpCode === 409
  );
  await solicitacaoDuplicada.destroy();
  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: secretaria.id, perfil: "SECRETARIA" },
    "EM_CONFERENCIA",
    "Conferência iniciada."
  );
  const solicitacaoService = testRequire("../src/services/solicitacao.service");
  await assert.rejects(
    solicitacaoService.updateSeguroSolicitacao(
      solicitacao.id,
      {
        seguro_status: "CONFIRMADO",
        seguro_responsavel: "Declaração do aluno",
      },
      { id: alunoUsuario.id, perfil: "ALUNO" }
    ),
    (error: { httpCode?: number }) => error.httpCode === 403
  );
  await solicitacaoService.updateSeguroSolicitacao(
    solicitacao.id,
    {
      seguro_status: "CONFIRMADO",
      seguro_responsavel: "Concedente de teste",
    },
    { id: secretaria.id, perfil: "SECRETARIA" }
  );

  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacao.id,
      { id: secretaria.id, perfil: "SECRETARIA" },
      "EM_ANALISE_PROFESSOR",
      "Encaminhar sem documentos."
    ),
    (error: { httpCode?: number }) => error.httpCode === 409
  );

  const documentos = await models.Documento.bulkCreate([
    {
      solicitacao_id: solicitacao.id,
      tipo: "TCE",
      nome_arquivo: "tce.pdf",
      caminho_seguro: "teste/tce.pdf",
      enviado_por: alunoUsuario.id,
      data_envio: new Date().toISOString(),
    },
    {
      solicitacao_id: solicitacao.id,
      tipo: "PAE",
      nome_arquivo: "pae.pdf",
      caminho_seguro: "teste/pae.pdf",
      enviado_por: alunoUsuario.id,
      data_envio: new Date().toISOString(),
    },
  ]);
  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacao.id,
      { id: secretaria.id, perfil: "SECRETARIA" },
      "EM_ANALISE_PROFESSOR",
      "Tentar encaminhar documentos sem conferência."
    ),
    (error: { httpCode?: number }) => error.httpCode === 409
  );
  await models.AvaliacaoDocumento.bulkCreate([
    {
      documento_id: documentos[0].id,
      avaliador_id: secretaria.id,
      perfil_avaliador: "SECRETARIA",
      resultado: "APROVADO",
      justificativa: "TCE conferido pela Secretaria.",
      data_hora: new Date().toISOString(),
    },
    {
      documento_id: documentos[1].id,
      avaliador_id: secretaria.id,
      perfil_avaliador: "SECRETARIA",
      resultado: "AJUSTE_NECESSARIO",
      justificativa: "O PAE precisa de correção.",
      data_hora: new Date().toISOString(),
    },
  ]);
  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacao.id,
      { id: secretaria.id, perfil: "SECRETARIA" },
      "EM_ANALISE_PROFESSOR",
      "Tentar avançar com ajuste documental."
    ),
    (error: { httpCode?: number }) => error.httpCode === 409
  );
  await models.AvaliacaoDocumento.create({
    documento_id: documentos[1].id,
    avaliador_id: secretaria.id,
    perfil_avaliador: "SECRETARIA",
    resultado: "APROVADO",
    justificativa: "PAE conferido após ajuste.",
    data_hora: new Date().toISOString(),
  });
  await solicitacaoService.updateSeguroSolicitacao(
    solicitacao.id,
    { seguro_status: "PENDENTE", seguro_responsavel: null },
    { id: secretaria.id, perfil: "SECRETARIA" }
  );
  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacao.id,
      { id: secretaria.id, perfil: "SECRETARIA" },
      "EM_ANALISE_PROFESSOR",
      "Tentar encaminhar sem confirmação do seguro."
    ),
    (error: { httpCode?: number }) => error.httpCode === 409
  );
  await solicitacaoService.updateSeguroSolicitacao(
    solicitacao.id,
    {
      seguro_status: "CONFIRMADO",
      seguro_responsavel: "Concedente de teste",
    },
    { id: secretaria.id, perfil: "SECRETARIA" }
  );
  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: secretaria.id, perfil: "SECRETARIA" },
    "EM_ANALISE_PROFESSOR",
    "TCE e PAE conferidos."
  );

  await assert.rejects(
    workflow.transitionSolicitacao(
      solicitacao.id,
      { id: professor.id, perfil: "PROFESSOR" },
      "EM_ANALISE_COORDENACAO",
      "Sem parecer."
    ),
    (error: { httpCode?: number }) => error.httpCode === 409
  );

  await models.Parecer.create({
    solicitacao_id: solicitacao.id,
    avaliador_id: professor.id,
    etapa: "EM_ANALISE_PROFESSOR",
    resultado: "SOLICITAR_AJUSTE",
    justificativa: "Ajustar o cronograma do PAE.",
    horas_reconhecidas: null,
    data: new Date().toISOString(),
  });
  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: professor.id, perfil: "PROFESSOR" },
    "AGUARDANDO_CORRECAO",
    "Cronograma precisa de ajuste."
  );
  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: alunoUsuario.id, perfil: "ALUNO" },
    "EM_ANALISE_PROFESSOR",
    "Cronograma ajustado."
  );

  await models.Parecer.create({
    solicitacao_id: solicitacao.id,
    avaliador_id: professor.id,
    etapa: "EM_ANALISE_PROFESSOR",
    resultado: "APROVADO",
    justificativa: "Plano compatível com o curso.",
    horas_reconhecidas: null,
    data: new Date().toISOString(),
  });
  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: professor.id, perfil: "PROFESSOR" },
    "EM_ANALISE_COORDENACAO",
    "Parecer técnico favorável."
  );

  await models.Parecer.create({
    solicitacao_id: solicitacao.id,
    avaliador_id: coordenacao.id,
    etapa: "EM_ANALISE_COORDENACAO",
    resultado: "DEFERIDO_PARCIALMENTE",
    justificativa: "Reconhecidas as horas compatíveis.",
    horas_reconhecidas: 80,
    data: new Date().toISOString(),
  });
  await workflow.transitionSolicitacao(
    solicitacao.id,
    { id: coordenacao.id, perfil: "COORDENACAO" },
    "AGUARDANDO_ASSINATURA",
    "Decisão curricular registrada."
  );

  const appModule = testRequire("../app");
  const app = appModule.default || appModule;
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  context.after(
    () =>
      new Promise<void>((resolve, reject) => {
        if (!server.listening) {
          resolve();
          return;
        }
        server.close((error?: Error) => (error ? reject(error) : resolve()));
      })
  );
  const address = server.address() as AddressInfo;
  const { getJwtSecret } = testRequire("../src/utils/jwt-secret");
  const { JWT_AUDIENCE, JWT_ISSUER } = testRequire(
    "../src/middlewares/auth.middleware"
  );
  const tokenFor = (id: number) =>
    jwt.sign({}, getJwtSecret(), {
      subject: String(id),
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: "1h",
    });
  const transitionUrl = `http://127.0.0.1:${address.port}/solicitacoes/${solicitacao.id}/transicoes`;
  const createManagedUser = await fetch(
    `http://127.0.0.1:${address.port}/usuarios`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${tokenFor(administrador.id)}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        nome: "Conta administrada",
        email: "direcao-criada@teste.local",
        password: "SenhaDemonstracao@2026",
        perfil: "DIRECAO",
      }),
    }
  );
  assert.equal(createManagedUser.status, 201);
  const managedUser = await createManagedUser.json();
  assert.equal("senha_hash" in managedUser, false);
  const userAudit = await models.Auditoria.findOne({
    where: { entidade: "USUARIO", entidade_id: managedUser.id },
  });
  assert.ok(userAudit);
  assert.equal(
    JSON.stringify(userAudit?.dados_novos).includes("SenhaDemonstracao@2026"),
    false
  );
  const direcaoQueueResponse = await fetch(
    `http://127.0.0.1:${address.port}/solicitacoes/direcao`,
    { headers: { Authorization: `Bearer ${tokenFor(direcao.id)}` } }
  );
  assert.equal(direcaoQueueResponse.status, 200);
  const direcaoQueue = await direcaoQueueResponse.json();
  assert.equal(direcaoQueue.length, 1);
  assert.match(direcaoQueue[0].protocolo, /^EST-\d{4}-\d{6}$/);

  const deniedDirectionQueue = await fetch(
    `http://127.0.0.1:${address.port}/solicitacoes/direcao`,
    { headers: { Authorization: `Bearer ${tokenFor(administrador.id)}` } }
  );
  assert.equal(deniedDirectionQueue.status, 403);

  const auditResponse = await fetch(
    `http://127.0.0.1:${address.port}/auditorias?limit=50`,
    { headers: { Authorization: `Bearer ${tokenFor(administrador.id)}` } }
  );
  assert.equal(auditResponse.status, 200);
  assert.ok((await auditResponse.json()).length > 0);
  const deniedAuditResponse = await fetch(
    `http://127.0.0.1:${address.port}/auditorias`,
    { headers: { Authorization: `Bearer ${tokenFor(alunoUsuario.id)}` } }
  );
  assert.equal(deniedAuditResponse.status, 403);

  const deniedTransition = await fetch(transitionUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokenFor(administrador.id)}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      status_novo: "FORMALIZADO",
      motivo: "Tentativa do administrador.",
    }),
  });
  assert.equal(deniedTransition.status, 403);

  const formalizacaoResponse = await fetch(transitionUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokenFor(direcao.id)}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      status_novo: "FORMALIZADO",
      motivo: "Ciência simulada da Direção.",
    }),
  });
  assert.equal(formalizacaoResponse.status, 200);
  const formalizacao = await formalizacaoResponse.json();
  assert.equal(formalizacao.solicitacao.status, "FORMALIZADO");
  assert.equal(
    formalizacao.assinatura.tipo,
    "CIENCIA_SIMULADA_DIRECAO"
  );

  const assinaturasResponse = await fetch(
    `http://127.0.0.1:${address.port}/assinaturas-solicitacao/solicitacao/${solicitacao.id}`,
    { headers: { Authorization: `Bearer ${tokenFor(direcao.id)}` } }
  );
  assert.equal(assinaturasResponse.status, 200);
  assert.equal((await assinaturasResponse.json()).length, 1);
  assert.equal(
    await models.AssinaturaSolicitacao.count({
      where: { solicitacao_id: solicitacao.id },
    }),
    1
  );
});
