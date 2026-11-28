import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  optionalEnum,
  optionalInteger,
  optionalString,
  parseIdParam,
  readBody,
  requireAtLeastOneField,
  requiredEnum,
  requiredInteger,
  requiredString,
} from "./controller.utils";
import type { AlunoAttributes } from "../interfaces/aluno.interface";
import type { SituacaoMatricula } from "../interfaces/domain.types";
import {
  createAluno,
  getAllAlunos,
  getAlunoById,
  getAlunoByMatricula,
  updateAluno,
} from "../services/aluno.service";

const situacoes: readonly SituacaoMatricula[] = ["REGULAR", "IRREGULAR"];

export const getAlunos = async (_req: Request, res: Response) => {
  const alunos = await getAllAlunos();
  res.status(200).json(alunos.map((aluno) => aluno.toJSON()));
};

export const getAluno = async (req: Request, res: Response) => {
  const aluno = await getAlunoById(parseIdParam(req.params.id));
  res.status(200).json(aluno.toJSON());
};

export const getAlunoByMatriculaRoute = async (
  req: Request,
  res: Response
) => {
  const matricula = req.params.matricula;
  if (typeof matricula !== "string" || !matricula.trim()) {
    throw new ApiError("Matrícula inválida", HttpCode.BadRequest);
  }
  const aluno = await getAlunoByMatricula(matricula.trim());
  res.status(200).json(aluno.toJSON());
};

export const createNewAluno = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const aluno = await createAluno({
    usuario_id: requiredInteger(body, "usuario_id"),
    matricula: requiredString(body, "matricula", 50),
    curso_id: requiredInteger(body, "curso_id"),
    situacao_matricula:
      optionalEnum(body, "situacao_matricula", situacoes) ?? "REGULAR",
  });
  res.status(201).json(aluno.toJSON());
};

export const updateExistingAluno = async (req: Request, res: Response) => {
  const body = readBody(req.body);
  const attributes: Partial<Omit<AlunoAttributes, "id" | "usuario_id">> = {};
  const matricula = optionalString(body, "matricula", 50);
  const cursoId = optionalInteger(body, "curso_id");
  const situacao = optionalEnum(body, "situacao_matricula", situacoes);

  if (matricula !== undefined) attributes.matricula = matricula;
  if (cursoId !== undefined) attributes.curso_id = cursoId;
  if (situacao !== undefined) attributes.situacao_matricula = situacao;
  requireAtLeastOneField(attributes);

  const aluno = await updateAluno(parseIdParam(req.params.id), attributes);
  res.status(200).json(aluno.toJSON());
};
