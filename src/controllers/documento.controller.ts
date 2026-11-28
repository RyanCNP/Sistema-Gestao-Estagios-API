import type { Request, Response } from "express";
import { parseIdParam } from "./controller.utils";
import {
  getAllDocumentos,
  getDocumentoById,
  getDocumentosBySolicitacaoId,
} from "../services/documento.service";

export const getDocumentos = async (_req: Request, res: Response) => {
  const documentos = await getAllDocumentos();
  res.status(200).json(documentos.map((documento) => documento.toJSON()));
};

export const getDocumento = async (req: Request, res: Response) => {
  const documento = await getDocumentoById(parseIdParam(req.params.id));
  res.status(200).json(documento.toJSON());
};

export const getDocumentosBySolicitacaoRoute = async (
  req: Request,
  res: Response
) => {
  const documentos = await getDocumentosBySolicitacaoId(
    parseIdParam(req.params.solicitacaoId)
  );
  res.status(200).json(documentos.map((documento) => documento.toJSON()));
};
