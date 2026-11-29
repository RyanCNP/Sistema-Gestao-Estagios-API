import type { Request, Response } from "express";
import { parseIdParam } from "./controller.utils";
import { getAssinaturasBySolicitacaoId } from "../services/assinatura-solicitacao.service";

export const getAssinaturasBySolicitacaoRoute = async (
  req: Request,
  res: Response
) => {
  const assinaturas = await getAssinaturasBySolicitacaoId(
    parseIdParam(req.params.solicitacaoId)
  );
  res.status(200).json(assinaturas.map((assinatura) => assinatura.toJSON()));
};
