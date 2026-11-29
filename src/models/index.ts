import { Sequelize } from "sequelize";
import { initAlunoModel } from "./Aluno.model";
import { initAuditoriaModel } from "./Auditoria.model";
import { initAssinaturaSolicitacaoModel } from "./AssinaturaSolicitacao.model";
import { initAvaliacaoDocumentoModel } from "./AvaliacaoDocumento.model";
import { initConcedenteModel } from "./Concedente.model";
import { initCursoModel } from "./Curso.model";
import { initDocumentoModel } from "./Documento.model";
import { initHistoricoStatusModel } from "./HistoricoStatus.model";
import { initNotificacaoModel } from "./Notificacao.model";
import { initParecerModel } from "./Parecer.model";
import { initPlanoAtividadeModel } from "./PlanoAtividade.model";
import { initRegistroHoraModel } from "./RegistroHora.model";
import { initRelatorioModel } from "./Relatorio.model";
import { initSolicitacaoModel } from "./Solicitacao.model";
import { initUsuarioModel } from "./Usuario.model";

export function initModels(sequelize: Sequelize) {
  const Usuario = initUsuarioModel(sequelize);
  const Auditoria = initAuditoriaModel(sequelize);
  const AssinaturaSolicitacao = initAssinaturaSolicitacaoModel(sequelize);
  const AvaliacaoDocumento = initAvaliacaoDocumentoModel(sequelize);
  const Curso = initCursoModel(sequelize);
  const Concedente = initConcedenteModel(sequelize);
  const Aluno = initAlunoModel(sequelize);
  const Solicitacao = initSolicitacaoModel(sequelize);
  const PlanoAtividade = initPlanoAtividadeModel(sequelize);
  const Documento = initDocumentoModel(sequelize);
  const Parecer = initParecerModel(sequelize);
  const RegistroHora = initRegistroHoraModel(sequelize);
  const HistoricoStatus = initHistoricoStatusModel(sequelize);
  const Notificacao = initNotificacaoModel(sequelize);
  const Relatorio = initRelatorioModel(sequelize);

  Usuario.hasOne(Aluno, { foreignKey: "usuario_id", as: "aluno" });
  Aluno.belongsTo(Usuario, { foreignKey: "usuario_id", as: "usuario" });
  Usuario.hasMany(Auditoria, { foreignKey: "ator_id", as: "auditorias" });
  Auditoria.belongsTo(Usuario, { foreignKey: "ator_id", as: "ator" });

  Curso.hasMany(Aluno, { foreignKey: "curso_id", as: "alunos" });
  Aluno.belongsTo(Curso, { foreignKey: "curso_id", as: "curso" });

  Aluno.hasMany(Solicitacao, { foreignKey: "aluno_id", as: "solicitacoes" });
  Solicitacao.belongsTo(Aluno, { foreignKey: "aluno_id", as: "aluno" });

  Concedente.hasMany(Solicitacao, {
    foreignKey: "concedente_id",
    as: "solicitacoes",
  });
  Solicitacao.belongsTo(Concedente, {
    foreignKey: "concedente_id",
    as: "concedente",
  });

  Solicitacao.hasOne(PlanoAtividade, {
    foreignKey: "solicitacao_id",
    as: "plano_atividade",
  });
  PlanoAtividade.belongsTo(Solicitacao, {
    foreignKey: "solicitacao_id",
    as: "solicitacao",
  });

  Solicitacao.hasMany(Documento, {
    foreignKey: "solicitacao_id",
    as: "documentos",
  });
  Documento.belongsTo(Solicitacao, {
    foreignKey: "solicitacao_id",
    as: "solicitacao",
  });
  Usuario.hasMany(Documento, {
    foreignKey: "enviado_por",
    as: "documentos_enviados",
  });
  Documento.belongsTo(Usuario, {
    foreignKey: "enviado_por",
    as: "remetente",
  });
  Documento.hasMany(AvaliacaoDocumento, {
    foreignKey: "documento_id",
    as: "avaliacoes",
  });
  AvaliacaoDocumento.belongsTo(Documento, {
    foreignKey: "documento_id",
    as: "documento",
  });
  Usuario.hasMany(AvaliacaoDocumento, {
    foreignKey: "avaliador_id",
    as: "avaliacoes_documentos",
  });
  AvaliacaoDocumento.belongsTo(Usuario, {
    foreignKey: "avaliador_id",
    as: "avaliador",
  });

  Solicitacao.hasMany(Parecer, { foreignKey: "solicitacao_id", as: "pareceres" });
  Parecer.belongsTo(Solicitacao, {
    foreignKey: "solicitacao_id",
    as: "solicitacao",
  });
  Usuario.hasMany(Parecer, {
    foreignKey: "avaliador_id",
    as: "pareceres_emitidos",
  });
  Parecer.belongsTo(Usuario, { foreignKey: "avaliador_id", as: "avaliador" });

  Solicitacao.hasMany(RegistroHora, {
    foreignKey: "solicitacao_id",
    as: "registros_hora",
  });
  RegistroHora.belongsTo(Solicitacao, {
    foreignKey: "solicitacao_id",
    as: "solicitacao",
  });

  Solicitacao.hasMany(HistoricoStatus, {
    foreignKey: "solicitacao_id",
    as: "historico_status",
  });
  HistoricoStatus.belongsTo(Solicitacao, {
    foreignKey: "solicitacao_id",
    as: "solicitacao",
  });
  Usuario.hasMany(HistoricoStatus, {
    foreignKey: "autor_id",
    as: "alteracoes_status",
  });
  HistoricoStatus.belongsTo(Usuario, { foreignKey: "autor_id", as: "autor" });

  Usuario.hasMany(Notificacao, { foreignKey: "usuario_id", as: "notificacoes" });
  Notificacao.belongsTo(Usuario, { foreignKey: "usuario_id", as: "usuario" });
  Solicitacao.hasMany(Notificacao, {
    foreignKey: "solicitacao_id",
    as: "notificacoes",
  });
  Notificacao.belongsTo(Solicitacao, {
    foreignKey: "solicitacao_id",
    as: "solicitacao",
  });

  Solicitacao.hasOne(AssinaturaSolicitacao, {
    foreignKey: "solicitacao_id",
    as: "assinatura_direcao",
  });
  AssinaturaSolicitacao.belongsTo(Solicitacao, {
    foreignKey: "solicitacao_id",
    as: "solicitacao",
  });
  Usuario.hasMany(AssinaturaSolicitacao, {
    foreignKey: "usuario_id",
    as: "assinaturas_registradas",
  });
  AssinaturaSolicitacao.belongsTo(Usuario, {
    foreignKey: "usuario_id",
    as: "assinante",
  });

  Solicitacao.hasMany(Relatorio, {
    foreignKey: "solicitacao_id",
    as: "relatorios",
  });
  Relatorio.belongsTo(Solicitacao, {
    foreignKey: "solicitacao_id",
    as: "solicitacao",
  });
  Documento.hasMany(Relatorio, {
    foreignKey: "arquivo_id",
    as: "relatorios",
  });
  Relatorio.belongsTo(Documento, { foreignKey: "arquivo_id", as: "arquivo" });

  return {
    Aluno,
    Auditoria,
    AssinaturaSolicitacao,
    AvaliacaoDocumento,
    Concedente,
    Curso,
    Documento,
    HistoricoStatus,
    Notificacao,
    Parecer,
    PlanoAtividade,
    RegistroHora,
    Relatorio,
    Solicitacao,
    Usuario,
  };
}
