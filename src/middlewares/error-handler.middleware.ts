import type { ErrorRequestHandler } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next
) => {
  if (error instanceof ApiError) {
    res.status(error.httpCode).json({
      error: true,
      message: error.message,
    });
    return;
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    res.status(HttpCode.BadRequest).json({
      error: true,
      message: "JSON inválido",
    });
    return;
  }

  console.error(error);
  res.status(HttpCode.InternalServerError).json({
    error: true,
    message: "Erro interno do servidor",
  });
};
