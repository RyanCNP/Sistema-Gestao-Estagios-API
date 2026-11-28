import type { Request, Response } from "express";
import {
  optionalInteger,
  optionalString,
  parseIdParam,
  readBody,
  requireAuthenticatedUser,
  requireAtLeastOneField,
  requiredInteger,
  requiredString,
} from "./controller.utils";
import type { PlanoAtividadeAttributes } from "../interfaces/plano-atividade.interface";
import {
  createPlanoAtividade,
  getAllPlanosAtividade,
  getPlanoAtividadeById,
  getPlanoAtividadeBySolicitacaoId,
  updatePlanoAtividade,
} from "../services/plano-atividade.service";

export const getPlanosAtividade = async (_req: Request, res: Response) => {
  const planos = await getAllPlanosAtividade();
  res.status(200).json(planos.map((plano) => plano.toJSON()));
};

export const getPlanoAtividade = async (req: Request, res: Response) => {
  const plano = await getPlanoAtividadeById(parseIdParam(req.params.id));
  res.status(200).json(plano.toJSON());
};

export const getPlanoAtividadeBySolicitacaoRoute = async (
  req: Request,
  res: Response
) => {
  const plano = await getPlanoAtividadeBySolicitacaoId(
    parseIdParam(req.params.solicitacaoId)
  );
  res.status(200).json(plano.toJSON());
};

export const createNewPlanoAtividade = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const plano = await createPlanoAtividade({
    solicitacao_id: requiredInteger(body, "solicitacao_id"),
    descricao: requiredString(body, "descricao"),
    tecnicas: requiredString(body, "tecnicas"),
    periodo_inicio: requiredString(body, "periodo_inicio", 30),
    periodo_fim: requiredString(body, "periodo_fim", 30),
    horas_previstas: requiredInteger(body, "horas_previstas", 1),
  }, requireAuthenticatedUser(req));
  res.status(201).json(plano.toJSON());
};

export const updateExistingPlanoAtividade = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const attributes: Partial<
    Omit<PlanoAtividadeAttributes, "id" | "solicitacao_id">
  > = {};
  const descricao = optionalString(body, "descricao");
  const tecnicas = optionalString(body, "tecnicas");
  const periodoInicio = optionalString(body, "periodo_inicio", 30);
  const periodoFim = optionalString(body, "periodo_fim", 30);
  const horasPrevistas = optionalInteger(body, "horas_previstas", 1);

  if (descricao !== undefined) attributes.descricao = descricao;
  if (tecnicas !== undefined) attributes.tecnicas = tecnicas;
  if (periodoInicio !== undefined) attributes.periodo_inicio = periodoInicio;
  if (periodoFim !== undefined) attributes.periodo_fim = periodoFim;
  if (horasPrevistas !== undefined) attributes.horas_previstas = horasPrevistas;
  requireAtLeastOneField(attributes);

  const plano = await updatePlanoAtividade(
    parseIdParam(req.params.id),
    attributes,
    requireAuthenticatedUser(req)
  );
  res.status(200).json(plano.toJSON());
};
