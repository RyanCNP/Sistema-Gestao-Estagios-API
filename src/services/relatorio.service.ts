import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  RelatorioAttributes,
  RelatorioCreationAttributes,
} from "../interfaces/relatorio.interface";
import { Relatorio } from "../models/Relatorio.model";

export const getAllRelatorios = async () => {
  const relatorios = await Relatorio.findAll();
  if (relatorios.length === 0) {
    throw new ApiError("Nenhum relatório encontrado", HttpCode.NotFound);
  }
  return relatorios;
};

export const getRelatorioById = async (id: number) => {
  const relatorio = await Relatorio.findByPk(id);
  if (!relatorio) {
    throw new ApiError("Relatório não encontrado", HttpCode.NotFound);
  }
  return relatorio;
};

export const getRelatoriosBySolicitacaoId = async (solicitacao_id: number) => {
  const relatorios = await Relatorio.findAll({ where: { solicitacao_id } });
  if (relatorios.length === 0) {
    throw new ApiError(
      "Nenhum relatório encontrado para esta solicitação",
      HttpCode.NotFound
    );
  }
  return relatorios;
};

export const createRelatorio = async (
  attributes: RelatorioCreationAttributes
) => Relatorio.create(attributes);

export const updateRelatorio = async (
  id: number,
  attributes: Partial<Omit<RelatorioAttributes, "id">>
) => {
  const relatorio = await getRelatorioById(id);
  return relatorio.update(attributes);
};

export const deleteRelatorio = async (id: number) => {
  const relatorio = await getRelatorioById(id);
  return relatorio.destroy();
};
