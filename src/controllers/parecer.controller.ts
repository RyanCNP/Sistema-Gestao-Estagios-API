import type { Request, Response } from "express";
import {
  parseIdParam,
  readBody,
  requireAuthenticatedUser,
  requiredInteger,
  requiredString,
} from "./controller.utils";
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

  const parecer = await createParecer({
    solicitacao_id: requiredInteger(body, "solicitacao_id"),
    avaliador_id: usuario.id,
    resultado: requiredString(body, "resultado", 100),
    justificativa: requiredString(body, "justificativa"),
    data: new Date().toISOString(),
  });
  res.status(201).json(parecer.toJSON());
};
