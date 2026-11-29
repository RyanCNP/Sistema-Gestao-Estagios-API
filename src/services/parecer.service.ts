import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { ParecerCreationAttributes } from "../interfaces/parecer.interface";
import { Parecer } from "../models/Parecer.model";
import { sequelize } from "../database";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { registrarAuditoria } from "./auditoria.service";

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

export const createParecer = async (
  attributes: ParecerCreationAttributes,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const parecer = await Parecer.create(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "CRIAR",
        entity: "PARECER",
        entityId: parecer.id,
        after: {
          solicitacao_id: parecer.solicitacao_id,
          etapa: parecer.etapa,
          resultado: parecer.resultado,
          horas_reconhecidas: parecer.horas_reconhecidas,
        },
        reason: parecer.justificativa,
      },
      transaction
    );
    return parecer;
  });

export const deleteParecer = async (id: number) => {
  const parecer = await getParecerById(id);
  return parecer.destroy();
};
