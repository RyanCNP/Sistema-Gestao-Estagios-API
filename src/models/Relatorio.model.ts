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
  declare public periodo_inicio: string | null;
  declare public periodo_fim: string | null;
  declare public justificativa_avaliacao: string | null;
  declare public avaliado_por: number | null;
  declare public avaliado_em: string | null;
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
      periodo_inicio: { type: DataTypes.STRING, allowNull: true },
      periodo_fim: { type: DataTypes.STRING, allowNull: true },
      justificativa_avaliacao: { type: DataTypes.TEXT, allowNull: true },
      avaliado_por: { type: DataTypes.INTEGER, allowNull: true },
      avaliado_em: { type: DataTypes.STRING, allowNull: true },
    },
    {
      sequelize,
      tableName: "relatorios",
      timestamps: false,
    }
  );

  return Relatorio;
}