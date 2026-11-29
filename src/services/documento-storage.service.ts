import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";

export const MAX_DOCUMENTO_SIZE_BYTES = 10 * 1024 * 1024;

const storageKeyPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$/i;

function getStorageDirectory() {
  return path.resolve(
    process.env.DOCUMENT_STORAGE_PATH || "./storage/documents"
  );
}

export function normalizePdfFilename(originalName: string) {
  const filename = originalName
    .replace(/\\/g, "/")
    .split("/")
    .pop()
    ?.replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();

  if (!filename || path.extname(filename).toLowerCase() !== ".pdf") {
    throw new ApiError("Envie um arquivo com extensão PDF.", HttpCode.BadRequest);
  }

  return filename.length <= 255
    ? filename
    : `${filename.slice(0, 251)}.pdf`;
}

export function validatePdfUploadMetadata(
  originalName: string,
  mimeType: string
) {
  normalizePdfFilename(originalName);
  if (mimeType.toLowerCase() !== "application/pdf") {
    throw new ApiError("Somente arquivos PDF são aceitos.", HttpCode.BadRequest);
  }
}

export function validatePdfFile(file: Express.Multer.File) {
  validatePdfUploadMetadata(file.originalname, file.mimetype);
  if (
    file.size < 5 ||
    file.size > MAX_DOCUMENTO_SIZE_BYTES ||
    file.buffer.subarray(0, 5).toString("ascii") !== "%PDF-"
  ) {
    throw new ApiError(
      "O arquivo não é um PDF válido ou excede o limite de 10 MB.",
      file.size > MAX_DOCUMENTO_SIZE_BYTES
        ? HttpCode.PayloadTooLarge
        : HttpCode.BadRequest
    );
  }
}

export async function savePdfFile(file: Express.Multer.File) {
  validatePdfFile(file);
  await mkdir(getStorageDirectory(), { recursive: true, mode: 0o700 });
  const storageKey = `${randomUUID()}.pdf`;
  await writeFile(path.join(getStorageDirectory(), storageKey), file.buffer, {
    flag: "wx",
    mode: 0o600,
  });
  return storageKey;
}

export async function readStoredPdf(storageKey: string) {
  if (!storageKeyPattern.test(storageKey)) {
    throw new ApiError("Arquivo não encontrado", HttpCode.NotFound);
  }

  try {
    return await readFile(path.join(getStorageDirectory(), storageKey));
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      throw new ApiError("Arquivo não encontrado", HttpCode.NotFound);
    }
    throw error;
  }
}

export async function removeStoredPdf(storageKey: string) {
  if (!storageKeyPattern.test(storageKey)) {
    throw new Error("Chave interna de armazenamento inválida.");
  }

  try {
    await unlink(path.join(getStorageDirectory(), storageKey));
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return;
    }
    throw error;
  }
}
