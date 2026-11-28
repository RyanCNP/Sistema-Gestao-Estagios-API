import type { Request } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";

export type RequestBody = Record<string, unknown>;

export const readBody = (body: unknown): RequestBody => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ApiError("O corpo da requisição deve ser um objeto", HttpCode.BadRequest);
  }
  return body as RequestBody;
};

export const requiredString = (
  body: RequestBody,
  field: string,
  maxLength = 1000
): string => {
  const value = body[field];
  if (
    typeof value !== "string" ||
    value.trim().length === 0 ||
    value.length > maxLength
  ) {
    throw new ApiError(`Campo ${field} inválido`, HttpCode.BadRequest);
  }
  return value.trim();
};

export const optionalString = (
  body: RequestBody,
  field: string,
  maxLength = 1000
): string | undefined => {
  if (!(field in body)) {
    return undefined;
  }
  return requiredString(body, field, maxLength);
};

export const requiredInteger = (
  body: RequestBody,
  field: string,
  minimum = 1
): number => {
  const value = body[field];
  if (typeof value !== "number" || !Number.isInteger(value) || value < minimum) {
    throw new ApiError(
      `Campo ${field} deve ser um número inteiro válido`,
      HttpCode.BadRequest
    );
  }
  return value;
};

export const optionalInteger = (
  body: RequestBody,
  field: string,
  minimum = 1
): number | undefined => {
  if (!(field in body)) {
    return undefined;
  }
  return requiredInteger(body, field, minimum);
};

export const requiredNullableInteger = (
  body: RequestBody,
  field: string
): number | null => {
  if (body[field] === null) {
    return null;
  }
  return requiredInteger(body, field);
};

export const optionalNullableInteger = (
  body: RequestBody,
  field: string
): number | null | undefined => {
  if (!(field in body)) {
    return undefined;
  }
  return requiredNullableInteger(body, field);
};

export const requiredBoolean = (body: RequestBody, field: string): boolean => {
  const value = body[field];
  if (typeof value !== "boolean") {
    throw new ApiError(`Campo ${field} deve ser booleano`, HttpCode.BadRequest);
  }
  return value;
};

export const optionalBoolean = (
  body: RequestBody,
  field: string
): boolean | undefined => {
  if (!(field in body)) {
    return undefined;
  }
  return requiredBoolean(body, field);
};

export const requiredEnum = <T extends string>(
  body: RequestBody,
  field: string,
  values: readonly T[]
): T => {
  const value = requiredString(body, field);
  if (!values.includes(value as T)) {
    throw new ApiError(`Campo ${field} inválido`, HttpCode.BadRequest);
  }
  return value as T;
};

export const optionalEnum = <T extends string>(
  body: RequestBody,
  field: string,
  values: readonly T[]
): T | undefined => {
  if (!(field in body)) {
    return undefined;
  }
  return requiredEnum(body, field, values);
};

export const parseIdParam = (value: string | string[] | undefined): number => {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new ApiError("Identificador inválido", HttpCode.BadRequest);
  }
  return Number(value);
};

export const requireAuthenticatedUser = (req: Request) => {
  if (!req.user) {
    throw new ApiError("Autenticação necessária", HttpCode.Unautorized);
  }
  return req.user;
};

export const requireAtLeastOneField = (attributes: object): void => {
  if (Object.keys(attributes).length === 0) {
    throw new ApiError(
      "Informe ao menos um campo para atualizar",
      HttpCode.BadRequest
    );
  }
};
