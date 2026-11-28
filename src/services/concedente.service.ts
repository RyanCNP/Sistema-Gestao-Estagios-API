import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  ConcedenteAttributes,
  ConcedenteCreationAttributes,
} from "../interfaces/concedente.interface";
import { Concedente } from "../models/Concedente.model";

export const getAllConcedentes = async () => {
  const concedentes = await Concedente.findAll();
  if (concedentes.length === 0) {
    throw new ApiError("Nenhuma concedente encontrada", HttpCode.NotFound);
  }
  return concedentes;
};

export const getConcedenteById = async (id: number) => {
  const concedente = await Concedente.findByPk(id);
  if (!concedente) {
    throw new ApiError("Concedente não encontrada", HttpCode.NotFound);
  }
  return concedente;
};

export const getConcedenteByIdentificador = async (identificador: string) => {
  const concedente = await Concedente.findOne({ where: { identificador } });
  if (!concedente) {
    throw new ApiError("Concedente não encontrada", HttpCode.NotFound);
  }
  return concedente;
};

export const createConcedente = async (
  attributes: ConcedenteCreationAttributes
) => {
  const concedenteExists = await Concedente.findOne({
    where: { identificador: attributes.identificador },
  });
  if (concedenteExists) {
    throw new ApiError("Concedente já cadastrada", HttpCode.Conflict);
  }
  return Concedente.create(attributes);
};

export const updateConcedente = async (
  id: number,
  attributes: Partial<Omit<ConcedenteAttributes, "id">>
) => {
  const concedente = await getConcedenteById(id);
  if (
    attributes.identificador &&
    attributes.identificador !== concedente.identificador
  ) {
    const identificadorExists = await Concedente.findOne({
      where: { identificador: attributes.identificador },
    });
    if (identificadorExists) {
      throw new ApiError("Identificador já cadastrado", HttpCode.Conflict);
    }
  }
  return concedente.update(attributes);
};
/*
export const deleteConcedente = async (id: number) => {
  const concedente = await getConcedenteById(id);
  return concedente.destroy();
};
*/