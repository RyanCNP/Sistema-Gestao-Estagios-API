import { AssinaturaSolicitacao } from "../models/AssinaturaSolicitacao.model";

export const getAssinaturasBySolicitacaoId = (solicitacao_id: number) =>
  AssinaturaSolicitacao.findAll({
    where: { solicitacao_id },
    order: [["id", "ASC"]],
  });
