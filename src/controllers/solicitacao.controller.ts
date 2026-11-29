import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { Aluno } from "../models/Aluno.model";
import { requireAuthenticatedUser } from "./controller.utils";
import {
  optionalEnum,
  optionalNullableInteger,
  optionalString,
  parseIdParam,
  readBody,
  requireAtLeastOneField,
  requiredEnum,
  requiredNullableInteger,
  requiredString,
} from "./controller.utils";
import type {
  ModalidadeEstagio,
  SituacaoSeguro,
  StatusSolicitacao,
} from "../interfaces/domain.types";
import type { SolicitacaoAttributes } from "../interfaces/solicitacao.interface";
import {
  getAllSolicitacoes,
  getSolicitacaoById,
  getSolicitacoesByAlunoId,
  getSolicitacoesForDirection,
  updateSolicitacao,
  updateSeguroSolicitacao,
} from "../services/solicitacao.service";
import {
  createDraftSolicitacao,
  transitionSolicitacao,
} from "../services/workflow.service";

const modalidades: readonly ModalidadeEstagio[] = [
  "ESTAGIO_REGULAR",
  "EQUIVALENCIA",
  "EQUIPARACAO",
];
const statusSolicitacao: readonly StatusSolicitacao[] = [
  "RASCUNHO",
  "ENVIADO",
  "EM_CONFERENCIA",
  "AGUARDANDO_CORRECAO",
  "EM_ANALISE_ACADEMICA",
  "EM_ANALISE_PROFESSOR",
  "EM_ANALISE_COORDENACAO",
  "AGUARDANDO_ASSINATURA",
  "FORMALIZADO",
  "EM_EXECUCAO",
  "EM_AVALIACAO_FINAL",
  "CONCLUIDO",
  "PARCIAL",
  "INDEFERIDO",
  "CANCELADO",
];
export const getSolicitacoes = async (_req: Request, res: Response) => {
  const solicitacoes = await getAllSolicitacoes();
  res.status(200).json(solicitacoes.map((solicitacao) => solicitacao.toJSON()));
};

export const getSolicitacao = async (req: Request, res: Response) => {
  const solicitacao = await getSolicitacaoById(parseIdParam(req.params.id));
  res.status(200).json(solicitacao.toJSON());
};

export const getSolicitacoesByAlunoRoute = async (
  req: Request,
  res: Response
) => {
  const solicitacoes = await getSolicitacoesByAlunoId(
    parseIdParam(req.params.alunoId)
  );
  res.status(200).json(solicitacoes.map((solicitacao) => solicitacao.toJSON()));
};

export const getSolicitacoesDaDirecao = async (
  _req: Request,
  res: Response
) => {
  const solicitacoes = await getSolicitacoesForDirection();
  res.status(200).json(solicitacoes.map((solicitacao) => solicitacao.toJSON()));
};

export const createNewSolicitacao = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const usuario = requireAuthenticatedUser(req);
  const aluno = await Aluno.findOne({ where: { usuario_id: usuario.id } });
  if (!aluno) {
    throw new ApiError(
      "O usuário não possui cadastro de aluno",
      HttpCode.Forbidden
    );
  }

  const solicitacao = await createDraftSolicitacao({
    aluno_id: aluno.id,
    modalidade: requiredEnum(body, "modalidade", modalidades),
    status: "RASCUNHO",
    criada_em: new Date().toISOString(),
    enviada_em: null,
    concedente_id: requiredNullableInteger(body, "concedente_id"),
  }, usuario.id);
  res.status(201).json(solicitacao.toJSON());
};

export const transitionExistingSolicitacao = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const usuario = requireAuthenticatedUser(req);
  const result = await transitionSolicitacao(
    parseIdParam(req.params.id),
    usuario,
    requiredEnum(body, "status_novo", statusSolicitacao),
    requiredString(body, "motivo")
  );
  res.status(200).json({
    solicitacao: result.solicitacao.toJSON(),
    assinatura: result.assinatura?.toJSON() ?? null,
  });
};

export const updateExistingSolicitacao = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const attributes: Partial<
    Omit<SolicitacaoAttributes, "id" | "aluno_id" | "status" | "criada_em" | "enviada_em">
  > = {};
  const modalidade = optionalEnum(body, "modalidade", modalidades);
  const concedenteId = optionalNullableInteger(body, "concedente_id");

  if (modalidade !== undefined) attributes.modalidade = modalidade;
  if (concedenteId !== undefined) attributes.concedente_id = concedenteId;
  requireAtLeastOneField(attributes);

  const solicitacao = await updateSolicitacao(
    parseIdParam(req.params.id),
    attributes,
    requireAuthenticatedUser(req)
  );
  res.status(200).json(solicitacao.toJSON());
};

export const updateSeguroSolicitacaoRoute = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const status = requiredEnum(body, "seguro_status", [
    "PENDENTE",
    "CONFIRMADO",
  ]) as SituacaoSeguro;
  const responsavel = optionalString(body, "seguro_responsavel", 255);
  const solicitacao = await updateSeguroSolicitacao(
    parseIdParam(req.params.id),
    {
      seguro_status: status,
      seguro_responsavel: status === "CONFIRMADO" ? responsavel ?? null : null,
    },
    requireAuthenticatedUser(req)
  );
  res.status(200).json(solicitacao.toJSON());
};
