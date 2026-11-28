import type { StatusSolicitacao } from "./domain.types";

export type StatusEmailNotificacao =
  | "DESATIVADO"
  | "PENDENTE"
  | "ENVIADO"
  | "FALHOU";

export interface NotificacaoAttributes {
  id: number;
  usuario_id: number;
  solicitacao_id: number;
  titulo: string;
  mensagem: string;
  status_solicitacao: StatusSolicitacao;
  criada_em: string;
  lida_em: string | null;
  status_email: StatusEmailNotificacao;
  email_enviado_em: string | null;
}

export type NotificacaoCreationAttributes = Omit<
  NotificacaoAttributes,
  "id" | "lida_em" | "email_enviado_em"
> &
  Partial<Pick<NotificacaoAttributes, "id" | "lida_em" | "email_enviado_em">>;
