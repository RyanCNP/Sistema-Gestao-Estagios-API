import { CursoModel } from "../models/Curso.model";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";

export const getAllCursos = async () => {
    const cursos = await CursoModel.findAll();
    if (!cursos || cursos.length === 0) {
        throw new ApiError('Nenhum curso encontrado', HttpCode.NotFound);
    }
    return cursos;
};

export const getCursoByName = async (nome: string) => {
    const curso = await CursoModel.findOne({ where: { nome } });
    if (!curso) {
        throw new ApiError('Curso não encontrado', HttpCode.NotFound);
    }
    return curso;
};

export const createCurso = async (nome: string, carga_horaria_estagio: number, permite_equiparacao: boolean) => {
    const cursoExists = await CursoModel.findOne({ where: { nome } });
    if (cursoExists) {
        throw new ApiError('Curso já cadastrado', HttpCode.Conflict);
    }
    return CursoModel.create({ nome, carga_horaria_estagio, permite_equiparacao });
};

export const updateCurso = async (nome: string, carga_horaria_estagio: number, permite_equiparacao: boolean) => {
    const curso = await getCursoByName(nome);
    return curso.update({ carga_horaria_estagio, permite_equiparacao });
};
/*
export const deleteCurso = async (nome: string) => {
    const curso = await getCursoByName(nome);
    if (!curso) {
        throw new ApiError('Curso não encontrado', HttpCode.NotFound);
    }
    return await curso.destroy();
};
*/