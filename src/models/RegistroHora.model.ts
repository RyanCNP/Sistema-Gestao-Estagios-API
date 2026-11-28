import { DataTypes, Model, Sequelize } from "sequelize";
import {
  RegistroHoraAttributes,
  RegistroHoraCreationAttributes,
} from "../interfaces/registro-hora.interface";

export class RegistroHora
  extends Model<RegistroHoraAttributes, RegistroHoraCreationAttributes>
  implements RegistroHoraAttributes
{
  declare public id: number;
  declare public solicitacao_id: number;
  declare public data: string;
  declare public horas: number;
  declare public descricao: string;
  declare public validado: boolean;
}

export function initRegistroHoraModel(
  sequelize: Sequelize
): typeof RegistroHora {
  RegistroHora.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      solicitacao_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      data: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      horas: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      descricao: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      validado: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      tableName: "registros_hora",
      timestamps: false,
    }
  );

  return RegistroHora;
}