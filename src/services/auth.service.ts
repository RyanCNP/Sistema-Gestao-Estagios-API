import jwt from "jsonwebtoken";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { Usuario } from "../models/Usuario.model";
import { Aluno } from "../models/Aluno.model";
import { getJwtSecret } from "../utils/jwt-secret";
import { hashPassword, verifyPassword } from "../utils/password";
import { JWT_AUDIENCE, JWT_ISSUER } from "../utils/jwt-constants";

export const authenticateUser = async (email: string, password: string) => {
  const usuario = await Usuario.unscoped().findOne({
    where: { email: email.trim().toLowerCase() },
  });

  if (
    !usuario ||
    !usuario.ativo ||
    !(await verifyPassword(password, usuario.senha_hash))
  ) {
    throw new ApiError("E-mail ou senha inválidos", HttpCode.Unautorized);
  }

  if (
    !usuario.senha_hash.startsWith("$2") &&
    Buffer.byteLength(password, "utf8") <= 72
  ) {
    await usuario.update({ senha_hash: await hashPassword(password) });
  }

  const token = jwt.sign({}, getJwtSecret(), {
    algorithm: "HS256",
    subject: String(usuario.id),
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
    expiresIn: "1h",
  });

  const aluno =
    usuario.perfil === "ALUNO"
      ? await Aluno.findOne({ where: { usuario_id: usuario.id } })
      : null;

  return {
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil,
      ativo: usuario.ativo,
      ...(aluno ? { aluno_id: aluno.id } : {}),
    },
  };
};