import { DataTypes, Model, Sequelize } from "sequelize";
import type {
  NotificacaoAttributes,
  NotificacaoCreationAttributes,
} from "../interfaces/notificacao.interface";
import type { StatusSolicitacao } from "../interfaces/domain.types";

export class Notificacao
  extends Model<NotificacaoAttributes, NotificacaoCreationAttributes>
  implements NotificacaoAttributes
{
  declare public id: number;
  declare public usuario_id: number;
  declare public solicitacao_id: number;
  declare public titulo: string;
  declare public mensagem: string;
  declare public status_solicitacao: StatusSolicitacao;
  declare public criada_em: string;
  declare public lida_em: string | null;
  declare public status_email: NotificacaoAttributes["status_email"];
  declare public email_enviado_em: string | null;
}

export function initNotificacaoModel(sequelize: Sequelize): typeof Notificacao {
  Notificacao.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      usuario_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      solicitacao_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      titulo: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      mensagem: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status_solicitacao: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      criada_em: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lida_em: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status_email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email_enviado_em: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      tableName: "notificacoes",
      timestamps: false,
    }
  );

  return Notificacao;
}
