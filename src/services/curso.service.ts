import { CursoModel } from "../models/Curso.model";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { sequelize } from "../database";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { registrarAuditoria } from "./auditoria.service";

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

export const createCurso = async (
    nome: string,
    carga_horaria_estagio: number,
    permite_equiparacao: boolean,
    actor: { id: number; perfil: PerfilUsuario }
) =>
    sequelize.transaction(async (transaction) => {
        const cursoExists = await CursoModel.findOne({ where: { nome }, transaction });
        if (cursoExists) {
            throw new ApiError('Curso já cadastrado', HttpCode.Conflict);
        }
        const curso = await CursoModel.create(
            { nome, carga_horaria_estagio, permite_equiparacao },
            { transaction }
        );
        await registrarAuditoria(
            {
                actor,
                action: "CRIAR",
                entity: "CURSO",
                entityId: curso.id,
                after: { nome, carga_horaria_estagio, permite_equiparacao },
            },
            transaction
        );
        return curso;
    });

export const updateCurso = async (
    nome: string,
    carga_horaria_estagio: number,
    permite_equiparacao: boolean,
    actor: { id: number; perfil: PerfilUsuario }
) =>
    sequelize.transaction(async (transaction) => {
        const curso = await CursoModel.findOne({ where: { nome }, transaction });
        if (!curso) {
            throw new ApiError('Curso não encontrado', HttpCode.NotFound);
        }
        const before = {
            nome: curso.nome,
            carga_horaria_estagio: curso.carga_horaria_estagio,
            permite_equiparacao: curso.permite_equiparacao,
        };
        await curso.update({ carga_horaria_estagio, permite_equiparacao }, { transaction });
        await registrarAuditoria(
            {
                actor,
                action: "ATUALIZAR",
                entity: "CURSO",
                entityId: curso.id,
                before,
                after: {
                    nome: curso.nome,
                    carga_horaria_estagio: curso.carga_horaria_estagio,
                    permite_equiparacao: curso.permite_equiparacao,
                },
            },
            transaction
        );
        return curso;
    });
/*
export const deleteCurso = async (nome: string) => {
    const curso = await getCursoByName(nome);
    if (!curso) {
        throw new ApiError('Curso não encontrado', HttpCode.NotFound);
    }
    return await curso.destroy();
};
*/