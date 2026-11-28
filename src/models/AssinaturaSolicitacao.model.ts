import { DataTypes, Model, Sequelize } from "sequelize";
import {
  AssinaturaSolicitacaoAttributes,
  AssinaturaSolicitacaoCreationAttributes,
} from "../interfaces/assinatura-solicitacao.interface";

export class AssinaturaSolicitacao
  extends Model<
    AssinaturaSolicitacaoAttributes,
    AssinaturaSolicitacaoCreationAttributes
  >
  implements AssinaturaSolicitacaoAttributes
{
  declare public id: number;
  declare public solicitacao_id: number;
  declare public usuario_id: number;
  declare public tipo: "CIENCIA_SIMULADA_DIRECAO";
  declare public registrada_em: string;
  declare public observacao: string;
}

export function initAssinaturaSolicitacaoModel(
  sequelize: Sequelize
): typeof AssinaturaSolicitacao {
  AssinaturaSolicitacao.init(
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
      usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      tipo: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      registrada_em: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      observacao: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "assinaturas_solicitacao",
      timestamps: false,
    }
  );

  return AssinaturaSolicitacao;
}
