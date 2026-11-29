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
import type { RegistroHoraAttributes } from "../interfaces/registro-hora.interface";
import {
  createRegistroHora,
  getAllRegistrosHora,
  getRegistroHoraById,
  getRegistrosHoraBySolicitacaoId,
  updateRegistroHora,
} from "../services/registro-hora.service";

export const getRegistrosHora = async (_req: Request, res: Response) => {
  const registros = await getAllRegistrosHora();
  res.status(200).json(registros.map((registro) => registro.toJSON()));
};

export const getRegistroHora = async (req: Request, res: Response) => {
  const registro = await getRegistroHoraById(parseIdParam(req.params.id));
  res.status(200).json(registro.toJSON());
};

export const getRegistrosHoraBySolicitacaoRoute = async (
  req: Request,
  res: Response
) => {
  const registros = await getRegistrosHoraBySolicitacaoId(
    parseIdParam(req.params.solicitacaoId)
  );
  res.status(200).json(registros.map((registro) => registro.toJSON()));
};

export const createNewRegistroHora = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const registro = await createRegistroHora({
    solicitacao_id: requiredInteger(body, "solicitacao_id"),
    data: requiredString(body, "data", 30),
    horas: requiredInteger(body, "horas", 1),
    descricao: requiredString(body, "descricao"),
    validado: false,
  }, requireAuthenticatedUser(req));
  res.status(201).json(registro.toJSON());
};

export const updateExistingRegistroHora = async (
  req: Request,
  res: Response
) => {
  const body = readBody(req.body);
  const attributes: Partial<Omit<RegistroHoraAttributes, "id" | "validado">> =
    {};
  const data = optionalString(body, "data", 30);
  const horas = optionalInteger(body, "horas", 1);
  const descricao = optionalString(body, "descricao");

  if (data !== undefined) attributes.data = data;
  if (horas !== undefined) attributes.horas = horas;
  if (descricao !== undefined) attributes.descricao = descricao;
  requireAtLeastOneField(attributes);

  const registro = await updateRegistroHora(
    parseIdParam(req.params.id),
    attributes,
    requireAuthenticatedUser(req)
  );
  res.status(200).json(registro.toJSON());
};
