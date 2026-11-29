import { DataTypes, Model, Sequelize } from "sequelize";
import type {
  AvaliacaoDocumentoAttributes,
  AvaliacaoDocumentoCreationAttributes,
} from "../interfaces/avaliacao-documento.interface";

export class AvaliacaoDocumento
  extends Model<
    AvaliacaoDocumentoAttributes,
    AvaliacaoDocumentoCreationAttributes
  >
  implements AvaliacaoDocumentoAttributes
{
  declare public id: number;
  declare public documento_id: number;
  declare public avaliador_id: number;
  declare public perfil_avaliador: AvaliacaoDocumentoAttributes["perfil_avaliador"];
  declare public resultado: AvaliacaoDocumentoAttributes["resultado"];
  declare public justificativa: string;
  declare public data_hora: string;
}

export function initAvaliacaoDocumentoModel(
  sequelize: Sequelize
): typeof AvaliacaoDocumento {
  AvaliacaoDocumento.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      documento_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      avaliador_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      perfil_avaliador: {
        type: DataTypes.STRING,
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
      data_hora: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "avaliacoes_documentos",
      timestamps: false,
    }
  );

  return AvaliacaoDocumento;
}
