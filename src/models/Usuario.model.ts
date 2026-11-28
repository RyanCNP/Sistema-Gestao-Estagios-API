import { DataTypes, Model, Sequelize } from "sequelize";
import {
  UsuarioAttributes,
  UsuarioCreationAttributes,
} from "../interfaces/usuario.interface";
import { PerfilUsuario } from "../interfaces/domain.types";

export class Usuario
  extends Model<UsuarioAttributes, UsuarioCreationAttributes>
  implements UsuarioAttributes
{
  declare public id: number;
  declare public nome: string;
  declare public email: string;
  declare public senha_hash: string;
  declare public perfil: PerfilUsuario;
  declare public ativo: boolean;

  toJSON(): Omit<UsuarioAttributes, "senha_hash"> {
    const { senha_hash: _senhaHash, ...usuario } =
      super.toJSON() as UsuarioAttributes;
    return usuario;
  }
}

export function initUsuarioModel(sequelize: Sequelize): typeof Usuario {
  Usuario.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      nome: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      senha_hash: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      perfil: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      ativo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: "usuarios",
      timestamps: false,
      defaultScope: {
        attributes: { exclude: ["senha_hash"] },
      },
    }
  );

  return Usuario;
}