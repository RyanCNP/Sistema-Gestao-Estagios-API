import { DataTypes, Model, Sequelize } from "sequelize";
import {
  CursoAttributes,
  CursoCreationAttributes,
} from "../interfaces/curso.interface";

export class CursoModel
  extends Model<CursoAttributes, CursoCreationAttributes>
  implements CursoAttributes
{
  declare public id: number;
  declare public nome: string;
  declare public carga_horaria_estagio: number;
  declare public permite_equiparacao: boolean;
}

export function initCursoModel(sequelize: Sequelize): typeof CursoModel {
  CursoModel.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
      },
      nome: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      carga_horaria_estagio: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      permite_equiparacao: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      tableName: "cursos",
      timestamps: false,
    }
  );

  return CursoModel;
}