import { StatusSolicitacao } from "./domain.types";

export interface HistoricoStatusAttributes {
  id: number;
  solicitacao_id: number;
  status_anterior: string | null;
  status_novo: StatusSolicitacao;
  autor_id: number;
  motivo: string;
  data_hora: string;
}

export type HistoricoStatusCreationAttributes = Omit<
  HistoricoStatusAttributes,
  "id"
> & {
  id?: number;
};