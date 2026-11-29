export type PerfilUsuario =
  | "ALUNO"
  | "SECRETARIA"
  | "PROFESSOR"
  | "COORDENACAO"
  | "DIRECAO"
  | "ADMIN";

export type SituacaoMatricula = "REGULAR" | "IRREGULAR";
export type SituacaoSeguro = "PENDENTE" | "CONFIRMADO";

export type ModalidadeEstagio =
  | "ESTAGIO_REGULAR"
  | "EQUIVALENCIA"
  | "EQUIPARACAO";

export type StatusSolicitacao =
  | "RASCUNHO"
  | "ENVIADO"
  | "EM_CONFERENCIA"
  | "AGUARDANDO_CORRECAO"
  | "EM_ANALISE_ACADEMICA"
  | "EM_ANALISE_PROFESSOR"
  | "EM_ANALISE_COORDENACAO"
  | "AGUARDANDO_ASSINATURA"
  | "FORMALIZADO"
  | "EM_EXECUCAO"
  | "EM_AVALIACAO_FINAL"
  | "CONCLUIDO"
  | "PARCIAL"
  | "INDEFERIDO"
  | "CANCELADO";

export type TipoDocumento =
  | "TCE"
  | "PAE"
  | "COMPROVANTE_VINCULO"
  | "RELATORIO_ORIENTADOR"
  | "COMPROVANTE_SEGURO"
  | "RELATORIO_PARCIAL"
  | "RELATORIO_FINAL"
  | "OUTRO";

export type TipoRelatorio = "PARCIAL" | "FINAL" | "PERIODICO";