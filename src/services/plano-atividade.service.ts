import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  PlanoAtividadeAttributes,
  PlanoAtividadeCreationAttributes,
} from "../interfaces/plano-atividade.interface";
import { PlanoAtividade } from "../models/PlanoAtividade.model";

export const getAllPlanosAtividade = async () => {
  const planos = await PlanoAtividade.findAll();
  if (planos.length === 0) {
    throw new ApiError("Nenhum plano de atividade encontrado", HttpCode.NotFound);
  }
  return planos;
};

export const getPlanoAtividadeById = async (id: number) => {
  const plano = await PlanoAtividade.findByPk(id);
  if (!plano) {
    throw new ApiError("Plano de atividade não encontrado", HttpCode.NotFound);
  }
  return plano;
};

export const getPlanoAtividadeBySolicitacaoId = async (
  solicitacao_id: number
) => {
  const plano = await PlanoAtividade.findOne({ where: { solicitacao_id } });
  if (!plano) {
    throw new ApiError(
      "Plano de atividade não encontrado para esta solicitação",
      HttpCode.NotFound
    );
  }
  return plano;
};

export const createPlanoAtividade = async (
  attributes: PlanoAtividadeCreationAttributes
) => {
  const planoExists = await PlanoAtividade.findOne({
    where: { solicitacao_id: attributes.solicitacao_id },
  });
  if (planoExists) {
    throw new ApiError(
      "Já existe um plano de atividade para esta solicitação",
      HttpCode.Conflict
    );
  }
  return PlanoAtividade.create(attributes);
};

export const updatePlanoAtividade = async (
  id: number,
  attributes: Partial<Omit<PlanoAtividadeAttributes, "id">>
) => {
  const plano = await getPlanoAtividadeById(id);
  if (
    attributes.solicitacao_id !== undefined &&
    attributes.solicitacao_id !== plano.solicitacao_id
  ) {
    const planoExists = await PlanoAtividade.findOne({
      where: { solicitacao_id: attributes.solicitacao_id },
    });
    if (planoExists) {
      throw new ApiError(
        "Já existe um plano de atividade para esta solicitação",
        HttpCode.Conflict
      );
    }
  }
  return plano.update(attributes);
};

export const deletePlanoAtividade = async (id: number) => {
  const plano = await getPlanoAtividadeById(id);
  return plano.destroy();
};
