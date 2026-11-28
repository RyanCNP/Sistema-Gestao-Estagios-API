import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  RegistroHoraAttributes,
  RegistroHoraCreationAttributes,
} from "../interfaces/registro-hora.interface";
import { RegistroHora } from "../models/RegistroHora.model";

export const getAllRegistrosHora = async () => {
  const registros = await RegistroHora.findAll();
  if (registros.length === 0) {
    throw new ApiError("Nenhum registro de hora encontrado", HttpCode.NotFound);
  }
  return registros;
};

export const getRegistroHoraById = async (id: number) => {
  const registro = await RegistroHora.findByPk(id);
  if (!registro) {
    throw new ApiError("Registro de hora não encontrado", HttpCode.NotFound);
  }
  return registro;
};

export const getRegistrosHoraBySolicitacaoId = async (
  solicitacao_id: number
) => {
  const registros = await RegistroHora.findAll({ where: { solicitacao_id } });
  if (registros.length === 0) {
    throw new ApiError(
      "Nenhum registro de hora encontrado para esta solicitação",
      HttpCode.NotFound
    );
  }
  return registros;
};

export const createRegistroHora = async (
  attributes: RegistroHoraCreationAttributes
) => RegistroHora.create(attributes);

export const updateRegistroHora = async (
  id: number,
  attributes: Partial<Omit<RegistroHoraAttributes, "id">>
) => {
  const registro = await getRegistroHoraById(id);
  return registro.update(attributes);
};

export const deleteRegistroHora = async (id: number) => {
  const registro = await getRegistroHoraById(id);
  return registro.destroy();
};
