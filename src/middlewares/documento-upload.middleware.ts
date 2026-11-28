import multer from "multer";
import type { RequestHandler } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  MAX_DOCUMENTO_SIZE_BYTES,
  validatePdfUploadMetadata,
} from "../services/documento-storage.service";

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_DOCUMENTO_SIZE_BYTES,
    files: 1,
    fields: 1,
    fieldSize: 100,
    parts: 2,
  },
  fileFilter: (_req, file, callback) => {
    try {
      validatePdfUploadMetadata(file.originalname, file.mimetype);
      callback(null, true);
    } catch (error) {
      callback(error instanceof Error ? error : new Error("Arquivo inválido."));
    }
  },
});

export const uploadPdfDocumento: RequestHandler = (req, res, next) => {
  pdfUpload.single("arquivo")(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        next(
          new ApiError(
            "O tamanho máximo permitido por arquivo é 10 MB.",
            HttpCode.PayloadTooLarge
          )
        );
        return;
      }
      next(new ApiError("Envio de arquivo inválido.", HttpCode.BadRequest));
      return;
    }

    next(error);
  });
};
