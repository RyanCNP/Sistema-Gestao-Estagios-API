import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  RegistroHoraAttributes,
  RegistroHoraCreationAttributes,
} from "../interfaces/registro-hora.interface";
import { RegistroHora } from "../models/RegistroHora.model";
import { Solicitacao } from "../models/Solicitacao.model";
import { sequelize } from "../database";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { registrarAuditoria } from "./auditoria.service";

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
  attributes: RegistroHoraCreationAttributes,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const solicitacao = await Solicitacao.findByPk(attributes.solicitacao_id, {
      transaction,
    });
    if (!solicitacao) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }
    if (solicitacao.status !== "EM_EXECUCAO") {
      throw new ApiError(
        "As horas só podem ser registradas durante a execução do estágio.",
        HttpCode.Conflict
      );
    }
    const registro = await RegistroHora.create(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "CRIAR",
        entity: "REGISTRO_HORA",
        entityId: registro.id,
        after: {
          solicitacao_id: registro.solicitacao_id,
          data: registro.data,
          horas: registro.horas,
          descricao: registro.descricao,
        },
      },
      transaction
    );
    return registro;
  });

export const updateRegistroHora = async (
  id: number,
  attributes: Partial<Omit<RegistroHoraAttributes, "id">>,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const registro = await RegistroHora.findByPk(id, { transaction });
    if (!registro) {
      throw new ApiError("Registro de hora não encontrado", HttpCode.NotFound);
    }
    const solicitacao = await Solicitacao.findByPk(registro.solicitacao_id, {
      transaction,
    });
    if (
      !solicitacao ||
      solicitacao.status !== "AGUARDANDO_CORRECAO" ||
      registro.validado
    ) {
      throw new ApiError(
        "O registro só pode ser corrigido quando o processo aguarda ajustes e ainda não foi validado.",
        HttpCode.Conflict
      );
    }
    const before = {
      data: registro.data,
      horas: registro.horas,
      descricao: registro.descricao,
    };
    await registro.update(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "ATUALIZAR",
        entity: "REGISTRO_HORA",
        entityId: registro.id,
        before,
        after: {
          data: registro.data,
          horas: registro.horas,
          descricao: registro.descricao,
        },
      },
      transaction
    );
    return registro;
  });

export const deleteRegistroHora = async (id: number) => {
  const registro = await getRegistroHoraById(id);
  return registro.destroy();
};
