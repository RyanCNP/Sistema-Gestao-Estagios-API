import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import type { PerfilUsuario } from "../interfaces/domain.types";
import type { UsuarioAttributes } from "../interfaces/usuario.interface";
import { Aluno } from "../models/Aluno.model";
import {
  createUsuario,
  getAllUsuarios,
  getUsuarioById,
  updateUsuario,
} from "../services/usuario.service";
import { hashPassword } from "../utils/password";
import {
  optionalBoolean,
  optionalEnum,
  optionalString,
  parseIdParam,
  readBody,
  requireAtLeastOneField,
  requireAuthenticatedUser,
  requiredEnum,
  requiredString,
} from "./controller.utils";

const perfis: readonly PerfilUsuario[] = [
  "ALUNO",
  "SECRETARIA",
  "PROFESSOR",
  "COORDENACAO",
  "DIRECAO",
  "ADMIN",
];

const readPassword = (body: Record<string, unknown>): string => {
  const password = body.password;
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new ApiError(
      "A senha deve ter ao menos 8 caracteres e no máximo 72 bytes",
      HttpCode.BadRequest
    );
  }
  return password;
};

const validateEmail = (email: string): string => {
  const normalized = email.toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new ApiError("E-mail inválido", HttpCode.BadRequest);
  }
  return normalized;
};

export const getCurrentUsuario = async (req: Request, res: Response) => {
  const usuario = requireAuthenticatedUser(req);
  const aluno =
    usuario.perfil === "ALUNO"
      ? await Aluno.findOne({ where: { usuario_id: usuario.id } })
      : null;

  res.status(200).json({
    usuario: {
      ...usuario,
      ...(aluno ? { aluno_id: aluno.id } : {}),
    },
  });
};

export const getUsuarios = async (_req: Request, res: Response) => {
  const usuarios = await getAllUsuarios();
  res.status(200).json(usuarios.map((usuario) => usuario.toJSON()));
};

export const getUsuario = async (req: Request, res: Response) => {
  const usuario = await getUsuarioById(parseIdParam(req.params.id));
  res.status(200).json(usuario.toJSON());
};

export const createNewUsuario = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const usuario = await createUsuario({
    nome: requiredString(body, "nome", 255),
    email: validateEmail(requiredString(body, "email", 254)),
    senha_hash: await hashPassword(readPassword(body)),
    perfil: requiredEnum(body, "perfil", perfis),
    ativo: optionalBoolean(body, "ativo") ?? true,
  }, requireAuthenticatedUser(req));
  res.status(201).json(usuario.toJSON());
};

export const updateExistingUsuario = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const usuarioAutenticado = requireAuthenticatedUser(req);
  const usuarioId = parseIdParam(req.params.id);
  const attributes: Partial<Omit<UsuarioAttributes, "id">> = {};
  const nome = optionalString(body, "nome", 255);
  const email = optionalString(body, "email", 254);
  const perfil = optionalEnum(body, "perfil", perfis);
  const ativo = optionalBoolean(body, "ativo");

  if (nome !== undefined) attributes.nome = nome;
  if (email !== undefined) attributes.email = validateEmail(email);
  if (perfil !== undefined) attributes.perfil = perfil;
  if (ativo !== undefined) attributes.ativo = ativo;
  if (
    usuarioAutenticado.id === usuarioId &&
    (perfil !== undefined || ativo !== undefined)
  ) {
    throw new ApiError(
      "Não é permitido alterar o próprio perfil ou ativação",
      HttpCode.Forbidden
    );
  }
  if ("password" in body) {
    attributes.senha_hash = await hashPassword(readPassword(body));
  }
  requireAtLeastOneField(attributes);

  const usuario = await updateUsuario(
    usuarioId,
    attributes,
    usuarioAutenticado
  );
  res.status(200).json(usuario.toJSON());
};
