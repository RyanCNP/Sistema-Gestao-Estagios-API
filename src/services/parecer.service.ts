import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { ParecerCreationAttributes } from "../interfaces/parecer.interface";
import { Parecer } from "../models/Parecer.model";

export const getAllPareceres = async () => {
  const pareceres = await Parecer.findAll();
  if (pareceres.length === 0) {
    throw new ApiError("Nenhum parecer encontrado", HttpCode.NotFound);
  }
  return pareceres;
};

export const getParecerById = async (id: number) => {
  const parecer = await Parecer.findByPk(id);
  if (!parecer) {
    throw new ApiError("Parecer não encontrado", HttpCode.NotFound);
  }
  return parecer;
};

export const getPareceresBySolicitacaoId = async (solicitacao_id: number) => {
  const pareceres = await Parecer.findAll({ where: { solicitacao_id } });
  if (pareceres.length === 0) {
    throw new ApiError(
      "Nenhum parecer encontrado para esta solicitação",
      HttpCode.NotFound
    );
  }
  return pareceres;
};

export const createParecer = async (attributes: ParecerCreationAttributes) =>
  Parecer.create(attributes);

export const deleteParecer = async (id: number) => {
  const parecer = await getParecerById(id);
  return parecer.destroy();
};
