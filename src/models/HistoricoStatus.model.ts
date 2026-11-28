import { DataTypes, Model, Sequelize } from "sequelize";
import {
  HistoricoStatusAttributes,
  HistoricoStatusCreationAttributes,
} from "../interfaces/historico-status.interface";
import { StatusSolicitacao } from "../interfaces/domain.types";

export class HistoricoStatus
  extends Model<HistoricoStatusAttributes, HistoricoStatusCreationAttributes>
  implements HistoricoStatusAttributes
{
  declare public id: number;
  declare public solicitacao_id: number;
  declare public status_anterior: string | null;
  declare public status_novo: StatusSolicitacao;
  declare public autor_id: number;
  declare public motivo: string;
  declare public data_hora: string;
}

export function initHistoricoStatusModel(
  sequelize: Sequelize
): typeof HistoricoStatus {
  HistoricoStatus.init(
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
      status_anterior: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status_novo: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      autor_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      motivo: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      data_hora: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "historico_status",
      timestamps: false,
    }
  );

  return HistoricoStatus;
}