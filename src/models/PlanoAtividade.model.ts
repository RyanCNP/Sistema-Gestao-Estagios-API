import { DataTypes, Model, Sequelize } from "sequelize";
import {
  PlanoAtividadeAttributes,
  PlanoAtividadeCreationAttributes,
} from "../interfaces/plano-atividade.interface";

export class PlanoAtividade
  extends Model<PlanoAtividadeAttributes, PlanoAtividadeCreationAttributes>
  implements PlanoAtividadeAttributes
{
  declare public id: number;
  declare public solicitacao_id: number;
  declare public descricao: string;
  declare public tecnicas: string;
  declare public periodo_inicio: string;
  declare public periodo_fim: string;
  declare public horas_previstas: number;
}

export function initPlanoAtividadeModel(
  sequelize: Sequelize
): typeof PlanoAtividade {
  PlanoAtividade.init(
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
        unique: true,
      },
      descricao: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      tecnicas: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      periodo_inicio: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      periodo_fim: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      horas_previstas: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "planos_atividade",
      timestamps: false,
    }
  );

  return PlanoAtividade;
}