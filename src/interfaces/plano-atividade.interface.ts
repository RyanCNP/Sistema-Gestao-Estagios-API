export interface PlanoAtividadeAttributes {
  id: number;
  solicitacao_id: number;
  descricao: string;
  tecnicas: string;
  periodo_inicio: string;
  periodo_fim: string;
  horas_previstas: number;
}

export type PlanoAtividadeCreationAttributes = Omit<
  PlanoAtividadeAttributes,
  "id"
> & {
  id?: number;
};