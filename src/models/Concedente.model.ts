import { DataTypes, Model, Sequelize } from "sequelize";
import {
  ConcedenteAttributes,
  ConcedenteCreationAttributes,
} from "../interfaces/concedente.interface";

export class Concedente
  extends Model<ConcedenteAttributes, ConcedenteCreationAttributes>
  implements ConcedenteAttributes
{
  declare public id: number;
  declare public razao_social: string;
  declare public identificador: string;
  declare public contato: string;
  declare public situacao_convenio_declarada: string;
}

export function initConcedenteModel(sequelize: Sequelize): typeof Concedente {
  Concedente.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      razao_social: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      identificador: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      contato: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      situacao_convenio_declarada: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "NAO_INFORMADO",
      },
    },
    {
      sequelize,
      tableName: "concedentes",
      timestamps: false,
    }
  );

  return Concedente;
}