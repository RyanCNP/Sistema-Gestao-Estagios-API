import { ModalidadeEstagio, StatusSolicitacao } from "./domain.types";

export interface SolicitacaoAttributes {
  id: number;
  aluno_id: number;
  modalidade: ModalidadeEstagio;
  status: StatusSolicitacao;
  criada_em: string;
  enviada_em: string | null;
  concedente_id: number | null;
}

export type SolicitacaoCreationAttributes = Omit<
  SolicitacaoAttributes,
  "id" | "criada_em" | "atualizado_em"
> & {
  id?: number;
  criada_em?: string;
  atualizado_em?: string;
};