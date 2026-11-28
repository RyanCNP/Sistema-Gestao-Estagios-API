import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  optionalEnum,
  optionalNullableInteger,
  optionalString,
  parseIdParam,
  readBody,
  requireAuthenticatedUser,
  requireAtLeastOneField,
  requiredEnum,
  requiredInteger,
  requiredString,
} from "./controller.utils";
import type { RelatorioAttributes } from "../interfaces/relatorio.interface";
import type { TipoRelatorio } from "../interfaces/domain.types";
import {
  createRelatorio,
  avaliarRelatorio,
  getAllRelatorios,
  getRelatorioById,
  getRelatoriosBySolicitacaoId,
  updateRelatorio,
} from "../services/relatorio.service";

const tipos: readonly TipoRelatorio[] = ["PARCIAL", "FINAL", "PERIODICO"];

export const getRelatorios = async (_req: Request, res: Response) => {
  const relatorios = await getAllRelatorios();
  res.status(200).json(relatorios.map((relatorio) => relatorio.toJSON()));
};

export const getRelatorio = async (req: Request, res: Response) => {
  const relatorio = await getRelatorioById(parseIdParam(req.params.id));
  res.status(200).json(relatorio.toJSON());
};

export const getRelatoriosBySolicitacaoRoute = async (
  req: Request,
  res: Response
) => {
  const relatorios = await getRelatoriosBySolicitacaoId(
    parseIdParam(req.params.solicitacaoId)
  );
  res.status(200).json(relatorios.map((relatorio) => relatorio.toJSON()));
};

export const createNewRelatorio = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const periodoInicio = requiredString(body, "periodo_inicio", 10);
  const periodoFim = requiredString(body, "periodo_fim", 10);
  const relatorio = await createRelatorio({
    solicitacao_id: requiredInteger(body, "solicitacao_id"),
    tipo: requiredEnum(body, "tipo", tipos),
    periodo_inicio: periodoInicio,
    periodo_fim: periodoFim,
    periodo: `${periodoInicio} a ${periodoFim}`,
    arquivo_id: requiredInteger(body, "arquivo_id", 1),
    estado_avaliacao: "PENDENTE",
    justificativa_avaliacao: null,
    avaliado_por: null,
    avaliado_em: null,
  }, requireAuthenticatedUser(req));
  res.status(201).json(relatorio.toJSON());
};

export const evaluateExistingRelatorio = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const usuario = requireAuthenticatedUser(req);
  const relatorio = await avaliarRelatorio(
    parseIdParam(req.params.id),
    usuario,
    requiredEnum(body, "resultado", ["APROVADO", "SOLICITAR_AJUSTE"]),
    requiredString(body, "justificativa", 1000)
  );
  res.status(200).json(relatorio.toJSON());
};

export const updateExistingRelatorio = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const attributes: Partial<Omit<RelatorioAttributes, "id" | "estado_avaliacao">> =
    {};
  const tipo = optionalEnum(body, "tipo", tipos);
  const periodoInicio = optionalString(body, "periodo_inicio", 10);
  const periodoFim = optionalString(body, "periodo_fim", 10);
  const arquivoId = optionalNullableInteger(body, "arquivo_id");

  if (tipo !== undefined) attributes.tipo = tipo;
  if (periodoInicio !== undefined) attributes.periodo_inicio = periodoInicio;
  if (periodoFim !== undefined) attributes.periodo_fim = periodoFim;
  if (periodoInicio !== undefined || periodoFim !== undefined) {
    attributes.periodo = `${periodoInicio ?? ""} a ${periodoFim ?? ""}`;
  }
  if (arquivoId === null) {
    throw new ApiError(
      "Um PDF anexado é obrigatório para o relatório.",
      HttpCode.BadRequest
    );
  }
  if (arquivoId !== undefined) attributes.arquivo_id = arquivoId;
  requireAtLeastOneField(attributes);

  const relatorio = await updateRelatorio(
    parseIdParam(req.params.id),
    attributes,
    requireAuthenticatedUser(req)
  );
  res.status(200).json(relatorio.toJSON());
};
