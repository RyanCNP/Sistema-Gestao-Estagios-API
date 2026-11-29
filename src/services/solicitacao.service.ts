import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  SolicitacaoAttributes,
  SolicitacaoCreationAttributes,
} from "../interfaces/solicitacao.interface";
import { Solicitacao } from "../models/Solicitacao.model";
import { sequelize } from "../database";
import { registrarAuditoria } from "./auditoria.service";
import type { PerfilUsuario, SituacaoSeguro } from "../interfaces/domain.types";

export const getAllSolicitacoes = async () => {
  const solicitacoes = await Solicitacao.findAll();
  if (solicitacoes.length === 0) {
    throw new ApiError("Nenhuma solicitação encontrada", HttpCode.NotFound);
  }
  return solicitacoes;
};

export const getSolicitacaoById = async (id: number) => {
  const solicitacao = await Solicitacao.findByPk(id);
  if (!solicitacao) {
    throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
  }
  return solicitacao;
};

export const getSolicitacoesByAlunoId = async (aluno_id: number) => {
  const solicitacoes = await Solicitacao.findAll({ where: { aluno_id } });
  if (solicitacoes.length === 0) {
    throw new ApiError(
      "Nenhuma solicitação encontrada para este aluno",
      HttpCode.NotFound
    );
  }
  return solicitacoes;
};

export const createSolicitacao = async (
  attributes: SolicitacaoCreationAttributes
) => Solicitacao.create(attributes);

export const updateSolicitacao = async (
  id: number,
  attributes: Partial<Omit<SolicitacaoAttributes, "id">>,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const solicitacao = await Solicitacao.findByPk(id, { transaction });
    if (!solicitacao) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }
    const before = {
      modalidade: solicitacao.modalidade,
      concedente_id: solicitacao.concedente_id,
    };
    await solicitacao.update(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "ATUALIZAR",
        entity: "SOLICITACAO",
        entityId: solicitacao.id,
        before,
        after: {
          modalidade: solicitacao.modalidade,
          concedente_id: solicitacao.concedente_id,
        },
      },
      transaction
    );
    return solicitacao;
  });

export const updateSeguroSolicitacao = async (
  id: number,
  attributes: { seguro_status: SituacaoSeguro; seguro_responsavel: string | null },
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    if (actor.perfil !== "SECRETARIA") {
      throw new ApiError(
        "Somente a Secretaria pode registrar a situação do seguro.",
        HttpCode.Forbidden
      );
    }
    const solicitacao = await Solicitacao.findByPk(id, { transaction });
    if (!solicitacao) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }
    if (solicitacao.status !== "EM_CONFERENCIA") {
      throw new ApiError(
        "O seguro só pode ser registrado pela Secretaria durante a conferência documental.",
        HttpCode.Conflict
      );
    }
    if (
      attributes.seguro_status === "CONFIRMADO" &&
      !attributes.seguro_responsavel?.trim()
    ) {
      throw new ApiError(
        "Informe o responsável pelo seguro antes de confirmá-lo.",
        HttpCode.BadRequest
      );
    }

    const before = {
      seguro_status: solicitacao.seguro_status,
      seguro_responsavel: solicitacao.seguro_responsavel,
    };
    await solicitacao.update(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "REGISTRAR_SEGURO",
        entity: "SOLICITACAO",
        entityId: solicitacao.id,
        before,
        after: {
          seguro_status: solicitacao.seguro_status,
          seguro_responsavel: solicitacao.seguro_responsavel,
        },
      },
      transaction
    );
    return solicitacao;
  });

export const getSolicitacoesForDirection = async () => {
  return Solicitacao.findAll({
    where: { status: ["AGUARDANDO_ASSINATURA", "FORMALIZADO"] },
    order: [["id", "DESC"]],
  });
};

export const deleteSolicitacao = async (id: number) => {
  const solicitacao = await getSolicitacaoById(id);
  return solicitacao.destroy();
};
