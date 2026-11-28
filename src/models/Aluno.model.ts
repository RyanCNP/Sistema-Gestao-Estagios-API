import { DataTypes, Model, Sequelize } from "sequelize";
import {
  AlunoAttributes,
  AlunoCreationAttributes,
} from "../interfaces/aluno.interface";
import { SituacaoMatricula } from "../interfaces/domain.types";

export class Aluno
  extends Model<AlunoAttributes, AlunoCreationAttributes>
  implements AlunoAttributes
{
  declare public id: number;
  declare public usuario_id: number;
  declare public matricula: string;
  declare public curso_id: number;
  declare public situacao_matricula: SituacaoMatricula;
}

export function initAlunoModel(sequelize: Sequelize): typeof Aluno {
  Aluno.init(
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
        unique: true,
      },
      matricula: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      curso_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      situacao_matricula: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "REGULAR",
      },
    },
    {
      sequelize,
      tableName: "alunos",
      timestamps: false,
    }
  );

  return Aluno;
}