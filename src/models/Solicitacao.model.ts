import { DataTypes, Model, Sequelize } from "sequelize";
import {
  SolicitacaoAttributes,
  SolicitacaoCreationAttributes,
} from "../interfaces/solicitacao.interface";
import {
  ModalidadeEstagio,
  SituacaoSeguro,
  StatusSolicitacao,
} from "../interfaces/domain.types";

export class Solicitacao
  extends Model<SolicitacaoAttributes, SolicitacaoCreationAttributes>
  implements SolicitacaoAttributes
{
  declare public id: number;
  declare public aluno_id: number;
  declare public concedente_id: number | null;
  declare public modalidade: ModalidadeEstagio;
  declare public status: StatusSolicitacao;
  declare public criada_em: string;
  declare public enviada_em: string | null;
  declare public protocolo: string | null;
  declare public seguro_status: SituacaoSeguro;
  declare public seguro_responsavel: string | null;
}

export function initSolicitacaoModel(sequelize: Sequelize): typeof Solicitacao {
  Solicitacao.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      aluno_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      concedente_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      modalidade: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      criada_em: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      enviada_em: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      protocolo: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
      },
      seguro_status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "PENDENTE",
      },
      seguro_responsavel: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      tableName: "solicitacoes",
      timestamps: false,
    }
  );

  return Solicitacao;
}