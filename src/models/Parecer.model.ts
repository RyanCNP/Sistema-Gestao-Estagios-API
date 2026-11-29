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
  declare public etapa: string | null;
  declare public resultado: string;
  declare public justificativa: string;
  declare public horas_reconhecidas: number | null;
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
      etapa: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      resultado: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      justificativa: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      horas_reconhecidas: {
        type: DataTypes.INTEGER,
        allowNull: true,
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