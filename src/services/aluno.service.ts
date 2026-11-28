import { Op } from "sequelize";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { AlunoAttributes, AlunoCreationAttributes } from "../interfaces/aluno.interface";
import { Aluno } from "../models/Aluno.model";

export const getAllAlunos = async () => {
  const alunos = await Aluno.findAll();
  if (alunos.length === 0) {
    throw new ApiError("Nenhum aluno encontrado", HttpCode.NotFound);
  }
  return alunos;
};

export const getAlunoById = async (id: number) => {
  const aluno = await Aluno.findByPk(id);
  if (!aluno) {
    throw new ApiError("Aluno não encontrado", HttpCode.NotFound);
  }
  return aluno;
};

export const getAlunoByMatricula = async (matricula: string) => {
  const aluno = await Aluno.findOne({ where: { matricula } });
  if (!aluno) {
    throw new ApiError("Aluno não encontrado", HttpCode.NotFound);
  }
  return aluno;
};

export const createAluno = async (attributes: AlunoCreationAttributes) => {
  const alunoExists = await Aluno.findOne({
    where: {
      [Op.or]: [
        { usuario_id: attributes.usuario_id },
        { matricula: attributes.matricula },
      ],
    },
  });
  if (alunoExists) {
    throw new ApiError("Aluno já cadastrado", HttpCode.Conflict);
  }
  return Aluno.create(attributes);
};

export const updateAluno = async (
  id: number,
  attributes: Partial<Omit<AlunoAttributes, "id">>
) => {
  const aluno = await getAlunoById(id);
  const updatedUniqueFields = [
    ...(attributes.usuario_id !== undefined &&
    attributes.usuario_id !== aluno.usuario_id
      ? [{ usuario_id: attributes.usuario_id }]
      : []),
    ...(attributes.matricula !== undefined &&
    attributes.matricula !== aluno.matricula
      ? [{ matricula: attributes.matricula }]
      : []),
  ];

  if (updatedUniqueFields.length > 0) {
    const alunoExists = await Aluno.findOne({
      where: { [Op.or]: updatedUniqueFields },
    });
    if (alunoExists) {
      throw new ApiError("Matrícula ou usuário já vinculados a outro aluno", HttpCode.Conflict);
    }
  }

  return aluno.update(attributes);
};
/*
export const deleteAluno = async (id: number) => {
  const aluno = await getAlunoById(id);
  return aluno.destroy();
};
*/