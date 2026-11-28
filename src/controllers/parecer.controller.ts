import type { Request, Response } from "express";
import {
  parseIdParam,
  readBody,
  requireAuthenticatedUser,
  requiredInteger,
  optionalInteger,
  requiredString,
} from "./controller.utils";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { Solicitacao } from "../models/Solicitacao.model";
import {
  createParecer,
  getAllPareceres,
  getParecerById,
  getPareceresBySolicitacaoId,
} from "../services/parecer.service";

export const getPareceres = async (_req: Request, res: Response) => {
  const pareceres = await getAllPareceres();
  res.status(200).json(pareceres.map((parecer) => parecer.toJSON()));
};

export const getParecer = async (req: Request, res: Response) => {
  const parecer = await getParecerById(parseIdParam(req.params.id));
  res.status(200).json(parecer.toJSON());
};

export const getPareceresBySolicitacaoRoute = async (
  req: Request,
  res: Response
) => {
  const pareceres = await getPareceresBySolicitacaoId(
    parseIdParam(req.params.solicitacaoId)
  );
  res.status(200).json(pareceres.map((parecer) => parecer.toJSON()));
};

export const createNewParecer = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const usuario = requireAuthenticatedUser(req);
  const solicitacaoId = requiredInteger(body, "solicitacao_id");
  const solicitacao = await Solicitacao.findByPk(solicitacaoId);
  if (!solicitacao) {
    throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
  }

  const etapaEsperada =
    usuario.perfil === "PROFESSOR"
      ? "EM_ANALISE_PROFESSOR"
      : "EM_ANALISE_COORDENACAO";
  if (
    (usuario.perfil !== "PROFESSOR" &&
      usuario.perfil !== "COORDENACAO") ||
    solicitacao.status !== etapaEsperada
  ) {
    throw new ApiError(
      "O parecer não pode ser registrado nesta etapa do workflow.",
      HttpCode.Conflict
    );
  }

  const resultadosPermitidos =
    usuario.perfil === "PROFESSOR"
      ? ["APROVADO", "DEFERIDO", "SOLICITAR_AJUSTE", "INDEFERIDO"]
      : [
          "APROVADO",
          "DEFERIDO",
          "DEFERIDO_PARCIALMENTE",
          "SOLICITAR_AJUSTE",
          "INDEFERIDO",
        ];
  const resultado = requiredString(body, "resultado", 100).toUpperCase();
  if (!resultadosPermitidos.includes(resultado)) {
    throw new ApiError("Resultado de parecer inválido para este perfil.", HttpCode.BadRequest);
  }
  const horasReconhecidas = optionalInteger(
    body,
    "horas_reconhecidas",
    1
  );
  if (
    resultado === "DEFERIDO_PARCIALMENTE" &&
    horasReconhecidas === undefined
  ) {
    throw new ApiError(
      "Informe as horas reconhecidas para um deferimento parcial.",
      HttpCode.BadRequest
    );
  }
  if (
    resultado !== "DEFERIDO_PARCIALMENTE" &&
    horasReconhecidas !== undefined
  ) {
    throw new ApiError(
      "Horas reconhecidas só podem ser informadas em um deferimento parcial.",
      HttpCode.BadRequest
    );
  }

  const parecer = await createParecer({
    solicitacao_id: solicitacaoId,
    avaliador_id: usuario.id,
    etapa: etapaEsperada,
    resultado,
    justificativa: requiredString(body, "justificativa"),
    horas_reconhecidas: horasReconhecidas ?? null,
    data: new Date().toISOString(),
  }, usuario);
  res.status(201).json(parecer.toJSON());
};
