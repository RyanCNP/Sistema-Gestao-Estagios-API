import type { Request, Response } from "express";
import {
  optionalEnum,
  optionalNullableInteger,
  optionalString,
  parseIdParam,
  readBody,
  requireAtLeastOneField,
  requiredEnum,
  requiredInteger,
  requiredNullableInteger,
  requiredString,
} from "./controller.utils";
import type { RelatorioAttributes } from "../interfaces/relatorio.interface";
import type { TipoRelatorio } from "../interfaces/domain.types";
import {
  createRelatorio,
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
  const relatorio = await createRelatorio({
    solicitacao_id: requiredInteger(body, "solicitacao_id"),
    tipo: requiredEnum(body, "tipo", tipos),
    periodo: requiredString(body, "periodo", 100),
    arquivo_id: requiredNullableInteger(body, "arquivo_id"),
    estado_avaliacao: "PENDENTE",
  });
  res.status(201).json(relatorio.toJSON());
};

export const updateExistingRelatorio = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const attributes: Partial<Omit<RelatorioAttributes, "id" | "estado_avaliacao">> =
    {};
  const tipo = optionalEnum(body, "tipo", tipos);
  const periodo = optionalString(body, "periodo", 100);
  const arquivoId = optionalNullableInteger(body, "arquivo_id");

  if (tipo !== undefined) attributes.tipo = tipo;
  if (periodo !== undefined) attributes.periodo = periodo;
  if (arquivoId !== undefined) attributes.arquivo_id = arquivoId;
  requireAtLeastOneField(attributes);

  const relatorio = await updateRelatorio(
    parseIdParam(req.params.id),
    attributes
  );
  res.status(200).json(relatorio.toJSON());
};
