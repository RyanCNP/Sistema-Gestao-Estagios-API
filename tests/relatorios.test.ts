import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

const testRequire = createRequire(__filename);

test("relatórios exigem períodos, avaliação docente e encerramento pela Secretaria", async (context) => {
  const testDirectory = mkdtempSync(path.join(tmpdir(), "estagios-relatorios-"));
  process.env.DATABASE_PATH = path.join(testDirectory, "relatorios.sqlite");
  process.env.JWT_SECRET = "reports-test-secret-long-enough-123456";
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

  const criarUsuario = (perfil: string, email: string) =>
    models.Usuario.create({
      nome: perfil,
      email,
      senha_hash: "hash-de-teste",
      perfil,
      ativo: true,
    });
  const [alunoUsuario, professor, secretaria, curso] = await Promise.all([
    criarUsuario("ALUNO", "aluno@relatorios.local"),
    criarUsuario("PROFESSOR", "professor@relatorios.local"),
    criarUsuario("SECRETARIA", "secretaria@relatorios.local"),
    models.Curso.create({
      nome: "Curso de Relatórios",
      carga_horaria_estagio: 240,
      permite_equiparacao: true,
    }),
  ]);
  const aluno = await models.Aluno.create({
    usuario_id: alunoUsuario.id,
    matricula: "REL-001",
    curso_id: curso.id,
    situacao_matricula: "REGULAR",
  });
  const solicitacao = await models.Solicitacao.create({
    aluno_id: aluno.id,
    modalidade: "ESTAGIO_REGULAR",
    status: "EM_EXECUCAO",
    criada_em: new Date().toISOString(),
    enviada_em: new Date().toISOString(),
    concedente_id: null,
  });
  await models.PlanoAtividade.create({
    solicitacao_id: solicitacao.id,
    descricao: "Atividades de desenvolvimento supervisionado",
    tecnicas: "Análise e desenvolvimento de software",
    periodo_inicio: "2026-01-01",
    periodo_fim: "2026-12-31",
    horas_previstas: 240,
  });

  const documento = (tipo: string, filename: string) =>
    models.Documento.create({
      solicitacao_id: solicitacao.id,
      tipo,
      nome_arquivo: filename,
      caminho_seguro: `test/${filename}`,
      enviado_por: alunoUsuario.id,
      data_envio: new Date().toISOString(),
    });
  const relatorios = testRequire("../src/services/relatorio.service");
  const fluxo = testRequire("../src/services/workflow.service");
  const baseReport = {
    solicitacao_id: solicitacao.id,
    periodo: "",
    arquivo_id: null,
    estado_avaliacao: "PENDENTE",
    periodo_inicio: "2026-01-01",
    periodo_fim: "2026-06-30",
    justificativa_avaliacao: null,
    avaliado_por: null,
    avaliado_em: null,
  };
  const finalDocument = await documento("RELATORIO_FINAL", "final.pdf");
  await assert.rejects(
    relatorios.createRelatorio(
      {
        ...baseReport,
        tipo: "FINAL",
        periodo: "2026-07-01 a 2026-12-31",
        periodo_inicio: "2026-07-01",
        periodo_fim: "2026-12-31",
        arquivo_id: finalDocument.id,
      },
      { id: alunoUsuario.id, perfil: "ALUNO" }
    ),
    (error: { httpCode?: number }) => error.httpCode === 409
  );

  const partialDocument = await documento(
    "RELATORIO_PARCIAL",
    "parcial.pdf"
  );
  await assert.rejects(
    relatorios.createRelatorio(
      {
        ...baseReport,
        tipo: "PARCIAL",
        periodo: "Período inválido",
        periodo_inicio: "2026-01-01",
        periodo_fim: "2026-07-02",
        arquivo_id: partialDocument.id,
      },
      { id: alunoUsuario.id, perfil: "ALUNO" }
    ),
    (error: { httpCode?: number }) => error.httpCode === 400
  );

  const partial = await relatorios.createRelatorio(
    {
      ...baseReport,
      tipo: "PARCIAL",
      periodo: "2026-01-01 a 2026-06-30",
      arquivo_id: partialDocument.id,
    },
    { id: alunoUsuario.id, perfil: "ALUNO" }
  );
  await assert.rejects(
    relatorios.avaliarRelatorio(
      partial.id,
      { id: secretaria.id, perfil: "SECRETARIA" },
      "APROVADO",
      "Avaliação indevida."
    ),
    (error: { httpCode?: number }) => error.httpCode === 403
  );
  await relatorios.avaliarRelatorio(
    partial.id,
    { id: professor.id, perfil: "PROFESSOR" },
    "APROVADO",
    "Relatório parcial aprovado."
  );

  const finalReport = await relatorios.createRelatorio(
    {
      ...baseReport,
      tipo: "FINAL",
      periodo: "2026-07-01 a 2026-12-31",
      periodo_inicio: "2026-07-01",
      periodo_fim: "2026-12-31",
      arquivo_id: finalDocument.id,
    },
    { id: alunoUsuario.id, perfil: "ALUNO" }
  );
  await fluxo.transitionSolicitacao(
    solicitacao.id,
    { id: alunoUsuario.id, perfil: "ALUNO" },
    "EM_AVALIACAO_FINAL",
    "Relatório final enviado para avaliação."
  );
  await relatorios.avaliarRelatorio(
    finalReport.id,
    { id: professor.id, perfil: "PROFESSOR" },
    "APROVADO",
    "Relatório final aprovado."
  );
  await fluxo.transitionSolicitacao(
    solicitacao.id,
    { id: secretaria.id, perfil: "SECRETARIA" },
    "CONCLUIDO",
    "Encerramento registrado pela Secretaria."
  );

  assert.equal(
    (await models.Solicitacao.findByPk(solicitacao.id))?.status,
    "CONCLUIDO"
  );
  assert.equal(
    await models.Auditoria.count({
      where: { entidade: "RELATORIO", entidade_id: finalReport.id },
    }),
    2
  );
});
