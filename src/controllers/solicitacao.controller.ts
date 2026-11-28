import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { Aluno } from "../models/Aluno.model";
import { requireAuthenticatedUser } from "./controller.utils";
import {
  optionalEnum,
  optionalNullableInteger,
  parseIdParam,
  readBody,
  requireAtLeastOneField,
  requiredEnum,
  requiredInteger,
  requiredNullableInteger,
} from "./controller.utils";
import type { ModalidadeEstagio } from "../interfaces/domain.types";
import type { SolicitacaoAttributes } from "../interfaces/solicitacao.interface";
import {
  createSolicitacao,
  getAllSolicitacoes,
  getSolicitacaoById,
  getSolicitacoesByAlunoId,
  updateSolicitacao,
} from "../services/solicitacao.service";

const modalidades: readonly ModalidadeEstagio[] = [
  "ESTAGIO_REGULAR",
  "EQUIVALENCIA",
  "EQUIPARACAO",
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

  const alunoId = requiredInteger(body, "aluno_id");
  if (alunoId !== aluno.id) {
    throw new ApiError(
      "Só é possível criar solicitações próprias",
      HttpCode.Forbidden
    );
  }
  if (aluno.situacao_matricula === "IRREGULAR") {
    throw new ApiError(
      "Regularize a matrícula antes de solicitar estágio",
      HttpCode.Forbidden
    );
  }

  const solicitacao = await createSolicitacao({
    aluno_id: aluno.id,
    modalidade: requiredEnum(body, "modalidade", modalidades),
    status: "RASCUNHO",
    criada_em: new Date().toISOString(),
    enviada_em: null,
    concedente_id: requiredNullableInteger(body, "concedente_id"),
  });
  res.status(201).json(solicitacao.toJSON());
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
    attributes
  );
  res.status(200).json(solicitacao.toJSON());
};
