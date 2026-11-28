import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { HistoricoStatusCreationAttributes } from "../interfaces/historico-status.interface";
import { HistoricoStatus } from "../models/HistoricoStatus.model";

export const getAllHistoricosStatus = async () => {
  const historicos = await HistoricoStatus.findAll();
  if (historicos.length === 0) {
    throw new ApiError("Nenhum histórico de status encontrado", HttpCode.NotFound);
  }
  return historicos;
};

export const getHistoricoStatusById = async (id: number) => {
  const historico = await HistoricoStatus.findByPk(id);
  if (!historico) {
    throw new ApiError("Histórico de status não encontrado", HttpCode.NotFound);
  }
  return historico;
};

export const getHistoricoStatusBySolicitacaoId = async (
  solicitacao_id: number
) => {
  const historicos = await HistoricoStatus.findAll({
    where: { solicitacao_id },
    order: [["id", "ASC"]],
  });
  if (historicos.length === 0) {
    throw new ApiError(
      "Nenhum histórico encontrado para esta solicitação",
      HttpCode.NotFound
    );
  }
  return historicos;
};

export const createHistoricoStatus = async (
  attributes: HistoricoStatusCreationAttributes
) => HistoricoStatus.create(attributes);
/*
export const deleteHistoricoStatus = async (id: number) => {
  const historico = await getHistoricoStatusById(id);
  return historico.destroy();
};
*/