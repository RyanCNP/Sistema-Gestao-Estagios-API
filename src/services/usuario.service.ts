import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  UsuarioAttributes,
  UsuarioCreationAttributes,
} from "../interfaces/usuario.interface";
import { Usuario } from "../models/Usuario.model";
import { sequelize } from "../database";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { registrarAuditoria } from "./auditoria.service";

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

export const createUsuario = async (
  attributes: UsuarioCreationAttributes,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const usuarioExists = await Usuario.findOne({
      where: { email: attributes.email },
      transaction,
    });
    if (usuarioExists) {
      throw new ApiError("E-mail já cadastrado", HttpCode.Conflict);
    }
    const usuario = await Usuario.create(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "CRIAR",
        entity: "USUARIO",
        entityId: usuario.id,
        after: {
          nome: usuario.nome,
          email: usuario.email,
          perfil: usuario.perfil,
          ativo: usuario.ativo,
        },
      },
      transaction
    );
    return usuario;
  });

export const updateUsuario = async (
  id: number,
  attributes: Partial<Omit<UsuarioAttributes, "id">>,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const usuario = await Usuario.findByPk(id, { transaction });
    if (!usuario) {
      throw new ApiError("Usuário não encontrado", HttpCode.NotFound);
    }
    if (attributes.email && attributes.email !== usuario.email) {
      const emailExists = await Usuario.findOne({
        where: { email: attributes.email },
        transaction,
      });
      if (emailExists) {
        throw new ApiError("E-mail já cadastrado", HttpCode.Conflict);
      }
    }
    const before = {
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil,
      ativo: usuario.ativo,
    };
    await usuario.update(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "ATUALIZAR",
        entity: "USUARIO",
        entityId: usuario.id,
        before,
        after: {
          nome: usuario.nome,
          email: usuario.email,
          perfil: usuario.perfil,
          ativo: usuario.ativo,
        },
      },
      transaction
    );
    return usuario;
  });

export const deleteUsuario = async (id: number) => {
  const usuario = await getUsuarioById(id);
  return usuario.destroy();
};

