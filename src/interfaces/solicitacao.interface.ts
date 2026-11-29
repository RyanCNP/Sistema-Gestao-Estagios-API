import { ModalidadeEstagio, StatusSolicitacao } from "./domain.types";

import type { SituacaoSeguro } from "./domain.types";

export interface SolicitacaoAttributes {
  id: number;
  aluno_id: number;
  modalidade: ModalidadeEstagio;
  status: StatusSolicitacao;
  criada_em: string;
  enviada_em: string | null;
  concedente_id: number | null;
  protocolo: string | null;
  seguro_status: SituacaoSeguro;
  seguro_responsavel: string | null;
}

export type SolicitacaoCreationAttributes = Omit<
  SolicitacaoAttributes,
  | "id"
  | "criada_em"
  | "atualizado_em"
  | "protocolo"
  | "seguro_status"
  | "seguro_responsavel"
> & {
  id?: number;
  criada_em?: string;
  atualizado_em?: string;
  protocolo?: string | null;
  seguro_status?: SituacaoSeguro;
  seguro_responsavel?: string | null;
};