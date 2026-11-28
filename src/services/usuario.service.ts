import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  UsuarioAttributes,
  UsuarioCreationAttributes,
} from "../interfaces/usuario.interface";
import { Usuario } from "../models/Usuario.model";

export const getAllUsuarios = async () => {
  const usuarios = await Usuario.findAll();
  if (usuarios.length === 0) {
    throw new ApiError("Nenhum usuário encontrado", HttpCode.NotFound);
  }
  return usuarios;
};

export const getUsuarioById = async (id: number) => {
  const usuario = await Usuario.findByPk(id);
  if (!usuario) {
    throw new ApiError("Usuário não encontrado", HttpCode.NotFound);
  }
  return usuario;
};

export const getUsuarioByEmail = async (email: string) => {
  const usuario = await Usuario.findOne({ where: { email } });
  if (!usuario) {
    throw new ApiError("Usuário não encontrado", HttpCode.NotFound);
  }
  return usuario;
};

export const getUsuarioByEmailForAuthentication = async (email: string) => {
  const usuario = await Usuario.unscoped().findOne({ where: { email } });
  if (!usuario) {
    throw new ApiError("Usuário não encontrado", HttpCode.NotFound);
  }
  return usuario;
};

export const createUsuario = async (attributes: UsuarioCreationAttributes) => {
  const usuarioExists = await Usuario.findOne({
    where: { email: attributes.email },
  });
  if (usuarioExists) {
    throw new ApiError("E-mail já cadastrado", HttpCode.Conflict);
  }
  return Usuario.create(attributes);
};

export const updateUsuario = async (
  id: number,
  attributes: Partial<Omit<UsuarioAttributes, "id">>
) => {
  const usuario = await getUsuarioById(id);
  if (attributes.email && attributes.email !== usuario.email) {
    const emailExists = await Usuario.findOne({
      where: { email: attributes.email },
    });
    if (emailExists) {
      throw new ApiError("E-mail já cadastrado", HttpCode.Conflict);
    }
  }
  return usuario.update(attributes);
};

export const deleteUsuario = async (id: number) => {
  const usuario = await getUsuarioById(id);
  return usuario.destroy();
};

