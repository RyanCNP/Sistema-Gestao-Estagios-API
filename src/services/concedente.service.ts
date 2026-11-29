import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  ConcedenteAttributes,
  ConcedenteCreationAttributes,
} from "../interfaces/concedente.interface";
import { Concedente } from "../models/Concedente.model";
import { sequelize } from "../database";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { registrarAuditoria } from "./auditoria.service";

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
  attributes: ConcedenteCreationAttributes,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const concedenteExists = await Concedente.findOne({
      where: { identificador: attributes.identificador },
      transaction,
    });
    if (concedenteExists) {
      throw new ApiError("Concedente já cadastrada", HttpCode.Conflict);
    }
    const concedente = await Concedente.create(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "CRIAR",
        entity: "CONCEDENTE",
        entityId: concedente.id,
        after: {
          razao_social: concedente.razao_social,
          identificador: concedente.identificador,
          contato: concedente.contato,
          situacao_convenio_declarada:
            concedente.situacao_convenio_declarada,
        },
      },
      transaction
    );
    return concedente;
  });

export const updateConcedente = async (
  id: number,
  attributes: Partial<Omit<ConcedenteAttributes, "id">>,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const concedente = await Concedente.findByPk(id, { transaction });
    if (!concedente) {
      throw new ApiError("Concedente não encontrada", HttpCode.NotFound);
    }
    if (
      attributes.identificador &&
      attributes.identificador !== concedente.identificador
    ) {
      const identificadorExists = await Concedente.findOne({
        where: { identificador: attributes.identificador },
        transaction,
      });
      if (identificadorExists) {
        throw new ApiError("Identificador já cadastrado", HttpCode.Conflict);
      }
    }
    const before = {
      razao_social: concedente.razao_social,
      identificador: concedente.identificador,
      contato: concedente.contato,
      situacao_convenio_declarada: concedente.situacao_convenio_declarada,
    };
    await concedente.update(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "ATUALIZAR",
        entity: "CONCEDENTE",
        entityId: concedente.id,
        before,
        after: {
          razao_social: concedente.razao_social,
          identificador: concedente.identificador,
          contato: concedente.contato,
          situacao_convenio_declarada:
            concedente.situacao_convenio_declarada,
        },
      },
      transaction
    );
    return concedente;
  });
/*
export const deleteConcedente = async (id: number) => {
  const concedente = await getConcedenteById(id);
  return concedente.destroy();
};
*/