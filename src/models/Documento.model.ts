import { DataTypes, Model, Sequelize } from "sequelize";
import {
  DocumentoAttributes,
  DocumentoCreationAttributes,
} from "../interfaces/documento.interface";
import { TipoDocumento } from "../interfaces/domain.types";

export class Documento
  extends Model<DocumentoAttributes, DocumentoCreationAttributes>
  implements DocumentoAttributes
{
  declare public id: number;
  declare public solicitacao_id: number;
  declare public tipo: TipoDocumento;
  declare public nome_arquivo: string;
  declare public caminho_seguro: string;
  declare public enviado_por: number;
  declare public data_envio: string;

  toJSON(): Omit<DocumentoAttributes, "caminho_seguro"> {
    const { caminho_seguro: _caminhoSeguro, ...documento } =
      super.toJSON() as DocumentoAttributes;
    return documento;
  }
}

export function initDocumentoModel(sequelize: Sequelize): typeof Documento {
  Documento.init(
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
      nome_arquivo: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      caminho_seguro: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      enviado_por: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      data_envio: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "documentos",
      timestamps: false,
      defaultScope: {
        attributes: { exclude: ["caminho_seguro"] },
      },
    }
  );

  return Documento;
}