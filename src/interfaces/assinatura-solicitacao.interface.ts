export interface AssinaturaSolicitacaoAttributes {
  id: number;
  solicitacao_id: number;
  usuario_id: number;
  tipo: "CIENCIA_SIMULADA_DIRECAO";
  registrada_em: string;
  observacao: string;
}

export type AssinaturaSolicitacaoCreationAttributes = Omit<
  AssinaturaSolicitacaoAttributes,
  "id"
> & {
  id?: number;
};
