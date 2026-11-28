import { DataTypes, Model, Sequelize } from "sequelize";
import {
  ParecerAttributes,
  ParecerCreationAttributes,
} from "../interfaces/parecer.interface";

export class Parecer
  extends Model<ParecerAttributes, ParecerCreationAttributes>
  implements ParecerAttributes
{
  declare public id: number;
  declare public solicitacao_id: number;
  declare public avaliador_id: number;
  declare public resultado: string;
  declare public justificativa: string;
  declare public data: string;
}

export function initParecerModel(sequelize: Sequelize): typeof Parecer {
  Parecer.init(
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
      avaliador_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      resultado: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      justificativa: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      data: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "pareceres",
      timestamps: false,
    }
  );

  return Parecer;
}