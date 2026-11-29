import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { listarAuditorias } from "../services/auditoria.service";

export const getAuditorias = async (req: Request, res: Response) => {
  const rawLimit = req.query.limit;
  const limit =
    rawLimit === undefined
      ? 100
      : typeof rawLimit === "string"
        ? Number(rawLimit)
        : Number.NaN;
  if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
    throw new ApiError(
      "O limite de auditoria deve ser um inteiro entre 1 e 500.",
      HttpCode.BadRequest
    );
  }
  const events = await listarAuditorias(limit);
  res.status(200).json(events.map((event) => event.toJSON()));
};
