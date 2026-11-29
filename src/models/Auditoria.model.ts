import { DataTypes, Model, Sequelize } from "sequelize";
import type {
  AuditoriaAttributes,
  AuditoriaCreationAttributes,
} from "../interfaces/auditoria.interface";

export class Auditoria
  extends Model<AuditoriaAttributes, AuditoriaCreationAttributes>
  implements AuditoriaAttributes
{
  declare public id: number;
  declare public ator_id: number | null;
  declare public ator_perfil: AuditoriaAttributes["ator_perfil"];
  declare public acao: string;
  declare public entidade: string;
  declare public entidade_id: number | null;
  declare public dados_anteriores: string | null;
  declare public dados_novos: string | null;
  declare public motivo: string | null;
  declare public data_hora: string;
}

export function initAuditoriaModel(sequelize: Sequelize): typeof Auditoria {
  Auditoria.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      ator_id: { type: DataTypes.INTEGER, allowNull: true },
      ator_perfil: { type: DataTypes.STRING, allowNull: false },
      acao: { type: DataTypes.STRING, allowNull: false },
      entidade: { type: DataTypes.STRING, allowNull: false },
      entidade_id: { type: DataTypes.INTEGER, allowNull: true },
      dados_anteriores: { type: DataTypes.TEXT, allowNull: true },
      dados_novos: { type: DataTypes.TEXT, allowNull: true },
      motivo: { type: DataTypes.TEXT, allowNull: true },
      data_hora: { type: DataTypes.STRING, allowNull: false },
    },
    {
      sequelize,
      tableName: "auditorias",
      timestamps: false,
    }
  );
  return Auditoria;
}
