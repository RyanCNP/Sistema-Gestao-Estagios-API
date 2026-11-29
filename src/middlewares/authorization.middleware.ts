import type { Request, RequestHandler } from "express";
import { Op } from "sequelize";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { Aluno } from "../models/Aluno.model";
import { Documento } from "../models/Documento.model";
import { HistoricoStatus } from "../models/HistoricoStatus.model";
import { Parecer } from "../models/Parecer.model";
import { PlanoAtividade } from "../models/PlanoAtividade.model";
import { RegistroHora } from "../models/RegistroHora.model";
import { Relatorio } from "../models/Relatorio.model";
import { Solicitacao } from "../models/Solicitacao.model";
import {
  parseIdParam,
  requireAuthenticatedUser,
} from "../controllers/controller.utils";

export const PERFIS_OPERACIONAIS = [
  "SECRETARIA",
  "PROFESSOR",
  "COORDENACAO",
] as const satisfies readonly PerfilUsuario[];

export const PERFIS_DOSSIE = [
  ...PERFIS_OPERACIONAIS,
  "DIRECAO",
] as const satisfies readonly PerfilUsuario[];

export const PERFIS_DOSSIE_E_ALUNO = [
  ...PERFIS_DOSSIE,
  "ALUNO",
] as const satisfies readonly PerfilUsuario[];

export const requireProfiles = (
  ...profiles: readonly PerfilUsuario[]
): RequestHandler =>
  (req, _res, next) => {
    const user = requireAuthenticatedUser(req);
    if (!profiles.includes(user.perfil)) {
      throw new ApiError(
        "Perfil sem permissão para esta operação",
        HttpCode.Forbidden
      );
    }
    next();
  };

export const requireAlunoOwnership: RequestHandler = async (req, _res, next) => {
  const user = requireAuthenticatedUser(req);
  const alunoId = parseIdParam(req.params.id);
  if (user.perfil === "DIRECAO") {
    const alunoComDossieAprovado = await Solicitacao.findOne({
      where: {
        aluno_id: alunoId,
        status: { [Op.in]: ["AGUARDANDO_ASSINATURA", "FORMALIZADO"] },
      },
    });
    if (!alunoComDossieAprovado) {
      throw new ApiError(
        "A Direção pode acessar apenas dados vinculados a dossiês aprovados",
        HttpCode.NotFound
      );
    }
    next();
    return;
  }

  if (user.perfil !== "ALUNO") {
    next();
    return;
  }

  const aluno = await Aluno.findOne({ where: { usuario_id: user.id } });
  if (!aluno || aluno.id !== alunoId) {
    throw new ApiError("Aluno não encontrado", HttpCode.NotFound);
  }
  next();
};

const getSolicitacaoIdFromRequest = async (
  req: Request
): Promise<number | undefined> => {
  const baseUrl = req.baseUrl.replace(/\/$/, "");
  const solicitacaoId = req.params.solicitacaoId;
  if (solicitacaoId !== undefined) {
    return parseIdParam(solicitacaoId);
  }

  const body =
    typeof req.body === "object" && req.body !== null && !Array.isArray(req.body)
      ? (req.body as Record<string, unknown>)
      : undefined;
  if (typeof body?.solicitacao_id === "number") {
    return body.solicitacao_id;
  }

  if (baseUrl === "/solicitacoes" && req.params.id !== undefined) {
    return parseIdParam(req.params.id);
  }

  if (req.params.id === undefined) {
    return undefined;
  }

  const id = parseIdParam(req.params.id);
  switch (baseUrl) {
    case "/documentos":
      return (await Documento.findByPk(id))?.solicitacao_id;
    case "/historico-status":
      return (await HistoricoStatus.findByPk(id))?.solicitacao_id;
    case "/pareceres":
      return (await Parecer.findByPk(id))?.solicitacao_id;
    case "/planos-atividade":
      return (await PlanoAtividade.findByPk(id))?.solicitacao_id;
    case "/registros-hora":
      return (await RegistroHora.findByPk(id))?.solicitacao_id;
    case "/relatorios":
      return (await Relatorio.findByPk(id))?.solicitacao_id;
    default:
      return undefined;
  }
};

export const requireSolicitacaoAccess = (
  options: {
    allowStudentEdits?: boolean;
    allowExecutionTracking?: boolean;
    allowDocumentUpload?: boolean;
  } = {}
): RequestHandler => async (req, _res, next) => {
  const user = requireAuthenticatedUser(req);
  const solicitacaoId = await getSolicitacaoIdFromRequest(req);
  if (solicitacaoId === undefined) {
    throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
  }

  const solicitacao = await Solicitacao.findByPk(solicitacaoId);
  if (!solicitacao) {
    throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
  }

  if (user.perfil === "ALUNO") {
    const aluno = await Aluno.findOne({ where: { usuario_id: user.id } });
    if (!aluno || solicitacao.aluno_id !== aluno.id) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }

    if (
      options.allowStudentEdits &&
      !["RASCUNHO", "AGUARDANDO_CORRECAO"].includes(solicitacao.status)
    ) {
      throw new ApiError(
        "A solicitação não está disponível para edição pelo aluno",
        HttpCode.Conflict
      );
    }
    if (
      options.allowExecutionTracking &&
      !["EM_EXECUCAO", "AGUARDANDO_CORRECAO"].includes(solicitacao.status)
    ) {
      throw new ApiError(
        "O acompanhamento só está disponível durante a execução do estágio.",
        HttpCode.Conflict
      );
    }
    if (
      options.allowDocumentUpload &&
      !["RASCUNHO", "AGUARDANDO_CORRECAO", "EM_EXECUCAO"].includes(
        solicitacao.status
      )
    ) {
      throw new ApiError(
        "O envio de documentos não está disponível nesta etapa.",
        HttpCode.Conflict
      );
    }
  }

  if (
    user.perfil === "DIRECAO" &&
    !["AGUARDANDO_ASSINATURA", "FORMALIZADO"].includes(solicitacao.status)
  ) {
    throw new ApiError(
      "A Direção pode acessar apenas dossiês aprovados para formalização",
      HttpCode.NotFound
    );
  }

  next();
};

export const requireAlunoOnSolicitacaoList: RequestHandler = async (
  req,
  _res,
  next
) => {
  const user = requireAuthenticatedUser(req);
  if (user.perfil !== "ALUNO") {
    next();
    return;
  }

  const aluno = await Aluno.findOne({ where: { usuario_id: user.id } });
  if (!aluno || aluno.id !== parseIdParam(req.params.alunoId)) {
    throw new ApiError("Aluno não encontrado", HttpCode.NotFound);
  }
  next();
};
