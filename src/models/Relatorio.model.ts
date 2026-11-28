import { DataTypes, Model, Sequelize } from "sequelize";
import {
  RelatorioAttributes,
  RelatorioCreationAttributes,
} from "../interfaces/relatorio.interface";
import { TipoRelatorio } from "../interfaces/domain.types";

export class Relatorio
  extends Model<RelatorioAttributes, RelatorioCreationAttributes>
  implements RelatorioAttributes
{
  declare public id: number;
  declare public solicitacao_id: number;
  declare public tipo: TipoRelatorio;
  declare public periodo: string;
  declare public arquivo_id: number | null;
  declare public estado_avaliacao: string;
}

export function initRelatorioModel(sequelize: Sequelize): typeof Relatorio {
  Relatorio.init(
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
      tipo: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      periodo: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      arquivo_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      estado_avaliacao: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "PENDENTE",
      },
    },
    {
      sequelize,
      tableName: "relatorios",
      timestamps: false,
    }
  );

  return Relatorio;
}