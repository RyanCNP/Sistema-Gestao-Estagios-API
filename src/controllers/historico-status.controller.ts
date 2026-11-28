import type { Request, Response } from "express";
import { parseIdParam } from "./controller.utils";
import {
  getAllHistoricosStatus,
  getHistoricoStatusById,
  getHistoricoStatusBySolicitacaoId,
} from "../services/historico-status.service";

export const getHistoricosStatus = async (_req: Request, res: Response) => {
  const historicos = await getAllHistoricosStatus();
  res.status(200).json(historicos.map((historico) => historico.toJSON()));
};

export const getHistoricoStatus = async (req: Request, res: Response) => {
  const historico = await getHistoricoStatusById(parseIdParam(req.params.id));
  res.status(200).json(historico.toJSON());
};

export const getHistoricoStatusBySolicitacaoRoute = async (
  req: Request,
  res: Response
) => {
  const historicos = await getHistoricoStatusBySolicitacaoId(
    parseIdParam(req.params.solicitacaoId)
  );
  res.status(200).json(historicos.map((historico) => historico.toJSON()));
};
