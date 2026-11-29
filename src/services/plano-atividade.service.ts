import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  PlanoAtividadeAttributes,
  PlanoAtividadeCreationAttributes,
} from "../interfaces/plano-atividade.interface";
import { PlanoAtividade } from "../models/PlanoAtividade.model";
import { Solicitacao } from "../models/Solicitacao.model";
import { sequelize } from "../database";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { registrarAuditoria } from "./auditoria.service";
import { assertIsoDateRange } from "../utils/date-period";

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
  attributes: PlanoAtividadeCreationAttributes,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    assertIsoDateRange(
      attributes.periodo_inicio,
      attributes.periodo_fim,
      "atividade"
    );
    if (attributes.horas_previstas <= 0) {
      throw new ApiError(
        "As horas previstas devem ser um inteiro positivo.",
        HttpCode.BadRequest
      );
    }
    const solicitacao = await Solicitacao.findByPk(attributes.solicitacao_id, {
      transaction,
    });
    if (!solicitacao) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }
    if (!["RASCUNHO", "AGUARDANDO_CORRECAO"].includes(solicitacao.status)) {
      throw new ApiError(
        "O plano só pode ser cadastrado em rascunho ou durante uma correção.",
        HttpCode.Conflict
      );
    }
    const planoExists = await PlanoAtividade.findOne({
      where: { solicitacao_id: attributes.solicitacao_id },
      transaction,
    });
    if (planoExists) {
      throw new ApiError(
        "Já existe um plano de atividade para esta solicitação",
        HttpCode.Conflict
      );
    }
    const plano = await PlanoAtividade.create(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "CRIAR",
        entity: "PLANO_ATIVIDADE",
        entityId: plano.id,
        after: {
          solicitacao_id: plano.solicitacao_id,
          descricao: plano.descricao,
          tecnicas: plano.tecnicas,
          periodo_inicio: plano.periodo_inicio,
          periodo_fim: plano.periodo_fim,
          horas_previstas: plano.horas_previstas,
        },
      },
      transaction
    );
    return plano;
  });

export const updatePlanoAtividade = async (
  id: number,
  attributes: Partial<Omit<PlanoAtividadeAttributes, "id">>,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const plano = await PlanoAtividade.findByPk(id, { transaction });
    if (!plano) {
      throw new ApiError("Plano de atividade não encontrado", HttpCode.NotFound);
    }
    const solicitacao = await Solicitacao.findByPk(plano.solicitacao_id, {
      transaction,
    });
    if (
      !solicitacao ||
      !["RASCUNHO", "AGUARDANDO_CORRECAO"].includes(solicitacao.status)
    ) {
      throw new ApiError(
        "O plano só pode ser alterado em rascunho ou durante uma correção.",
        HttpCode.Conflict
      );
    }
    const nextStart = attributes.periodo_inicio ?? plano.periodo_inicio;
    const nextEnd = attributes.periodo_fim ?? plano.periodo_fim;
    assertIsoDateRange(nextStart, nextEnd, "atividade");
    const nextHours = attributes.horas_previstas ?? plano.horas_previstas;
    if (nextHours <= 0) {
      throw new ApiError(
        "As horas previstas devem ser um inteiro positivo.",
        HttpCode.BadRequest
      );
    }
    const before = {
      descricao: plano.descricao,
      tecnicas: plano.tecnicas,
      periodo_inicio: plano.periodo_inicio,
      periodo_fim: plano.periodo_fim,
      horas_previstas: plano.horas_previstas,
    };
    await plano.update(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "ATUALIZAR",
        entity: "PLANO_ATIVIDADE",
        entityId: plano.id,
        before,
        after: {
          descricao: plano.descricao,
          tecnicas: plano.tecnicas,
          periodo_inicio: plano.periodo_inicio,
          periodo_fim: plano.periodo_fim,
          horas_previstas: plano.horas_previstas,
        },
      },
      transaction
    );
    return plano;
  });

export const deletePlanoAtividade = async (id: number) => {
  const plano = await getPlanoAtividadeById(id);
  return plano.destroy();
};
