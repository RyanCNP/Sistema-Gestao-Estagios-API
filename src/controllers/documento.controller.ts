import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import type { TipoDocumento } from "../interfaces/domain.types";
import { createAvaliacaoDocumento } from "../services/avaliacao-documento.service";
import {
  getAllDocumentos,
  getDocumentoById,
  getDocumentosBySolicitacaoId,
  getPrivateDocumentoById,
  createStudentDocumento,
} from "../services/documento.service";
import {
  normalizePdfFilename,
  readStoredPdf,
  removeStoredPdf,
  savePdfFile,
} from "../services/documento-storage.service";
import {
  parseIdParam,
  readBody,
  requireAuthenticatedUser,
  requiredEnum,
  requiredString,
} from "./controller.utils";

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
  res.status(200).json(
    documentos.map(({ documento, avaliacoes }) => ({
      ...documento.toJSON(),
      avaliacoes: avaliacoes.map((avaliacao) => avaliacao.toJSON()),
    }))
  );
};

const tiposDocumento: readonly TipoDocumento[] = [
  "TCE",
  "PAE",
  "COMPROVANTE_VINCULO",
  "RELATORIO_ORIENTADOR",
  "COMPROVANTE_SEGURO",
  "RELATORIO_PARCIAL",
  "RELATORIO_FINAL",
  "OUTRO",
];

export const uploadDocumento = async (req: Request, res: Response) => {
  const usuario = requireAuthenticatedUser(req);
  const body = readBody(req.body);
  const tipo = requiredEnum(body, "tipo", tiposDocumento);
  const arquivo = req.file;
  if (!arquivo) {
    throw new ApiError("Selecione um arquivo PDF.", HttpCode.BadRequest);
  }

  const storageKey = await savePdfFile(arquivo);
  try {
    const documento = await createStudentDocumento({
      solicitacao_id: parseIdParam(req.params.solicitacaoId),
      tipo,
      nome_arquivo: normalizePdfFilename(arquivo.originalname),
      caminho_seguro: storageKey,
      enviado_por: usuario.id,
      data_envio: new Date().toISOString(),
    }, usuario);
    res.status(201).json(documento.toJSON());
  } catch (error) {
    try {
      await removeStoredPdf(storageKey);
    } catch (cleanupError) {
      console.error("Falha ao remover PDF após erro no cadastro", {
        cleanupError,
      });
    }
    throw error;
  }
};

export const downloadDocumento = async (req: Request, res: Response) => {
  const documento = await getPrivateDocumentoById(
    parseIdParam(req.params.id)
  );
  const arquivo = await readStoredPdf(documento.caminho_seguro);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");
  res.type("application/pdf");
  res.attachment(documento.nome_arquivo);
  res.status(200).send(arquivo);
};

export const reviewDocumento = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const usuario = requireAuthenticatedUser(req);
  const avaliacao = await createAvaliacaoDocumento(
    parseIdParam(req.params.id),
    usuario,
    requiredEnum(body, "resultado", ["APROVADO", "AJUSTE_NECESSARIO"]),
    requiredString(body, "justificativa", 1000)
  );
  res.status(201).json(avaliacao.toJSON());
};
