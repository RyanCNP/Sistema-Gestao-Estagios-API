import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  optionalString,
  parseIdParam,
  readBody,
  requireAtLeastOneField,
  requiredString,
  requireAuthenticatedUser,
} from "./controller.utils";
import type { ConcedenteAttributes } from "../interfaces/concedente.interface";
import {
  createConcedente,
  getAllConcedentes,
  getConcedenteById,
  getConcedenteByIdentificador,
  updateConcedente,
} from "../services/concedente.service";

export const getConcedentes = async (_req: Request, res: Response) => {
  const concedentes = await getAllConcedentes();
  res.status(200).json(concedentes.map((item) => item.toJSON()));
};

export const getConcedente = async (req: Request, res: Response) => {
  const concedente = await getConcedenteById(parseIdParam(req.params.id));
  res.status(200).json(concedente.toJSON());
};

export const getConcedenteByIdentificadorRoute = async (
  req: Request,
  res: Response
) => {
  const identificador = req.params.identificador;
  if (typeof identificador !== "string" || !identificador.trim()) {
    throw new ApiError("Identificador de concedente inválido", HttpCode.BadRequest);
  }
  const concedente = await getConcedenteByIdentificador(identificador.trim());
  res.status(200).json(concedente.toJSON());
};

export const createNewConcedente = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const concedente = await createConcedente({
    razao_social: requiredString(body, "razao_social", 255),
    identificador: requiredString(body, "identificador", 100),
    contato: requiredString(body, "contato", 255),
    situacao_convenio_declarada:
      optionalString(body, "situacao_convenio_declarada", 100) ??
      "NAO_INFORMADO",
  }, requireAuthenticatedUser(req));
  res.status(201).json(concedente.toJSON());
};

export const updateExistingConcedente = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const attributes: Partial<Omit<ConcedenteAttributes, "id">> = {};
  const razaoSocial = optionalString(body, "razao_social", 255);
  const identificador = optionalString(body, "identificador", 100);
  const contato = optionalString(body, "contato", 255);
  const situacao = optionalString(body, "situacao_convenio_declarada", 100);

  if (razaoSocial !== undefined) attributes.razao_social = razaoSocial;
  if (identificador !== undefined) attributes.identificador = identificador;
  if (contato !== undefined) attributes.contato = contato;
  if (situacao !== undefined) attributes.situacao_convenio_declarada = situacao;
  requireAtLeastOneField(attributes);

  const concedente = await updateConcedente(
    parseIdParam(req.params.id),
    attributes,
    requireAuthenticatedUser(req)
  );
  res.status(200).json(concedente.toJSON());
};
