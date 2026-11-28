import type { Request, Response } from 'express';
import { ApiError } from '../errors/ApiError.error';
import { HttpCode } from '../enums/HttpCode.enum';
import type { CursoAttributes } from '../interfaces/curso.interface';
import { createCurso, getAllCursos, getCursoByName, updateCurso } from '../services/curso.service';
import { requireAuthenticatedUser } from './controller.utils';

type CursoInput = Pick<CursoAttributes, 'nome' | 'carga_horaria_estagio' | 'permite_equiparacao'>;
type CursoUpdateInput = Pick<CursoAttributes, 'carga_horaria_estagio' | 'permite_equiparacao'>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const parseCursoInput = (body: unknown): CursoInput => {
    if (!isRecord(body)) {
        throw new ApiError('O corpo da requisição deve ser um objeto', HttpCode.BadRequest);
    }

    const { nome, carga_horaria_estagio, permite_equiparacao } = body;
    if (
        typeof nome !== 'string' ||
        nome.trim().length === 0 ||
        typeof carga_horaria_estagio !== 'number' ||
        !Number.isInteger(carga_horaria_estagio) ||
        carga_horaria_estagio <= 0 ||
        typeof permite_equiparacao !== 'boolean'
    ) {
        throw new ApiError(
            'Informe nome, carga_horaria_estagio (inteiro positivo) e permite_equiparacao (boolean)',
            HttpCode.BadRequest
        );
    }

    return {
        nome: nome.trim(),
        carga_horaria_estagio,
        permite_equiparacao
    };
};

const parseCursoUpdateInput = (body: unknown): CursoUpdateInput => {
    if (!isRecord(body)) {
        throw new ApiError('O corpo da requisição deve ser um objeto', HttpCode.BadRequest);
    }

    const { carga_horaria_estagio, permite_equiparacao } = body;
    if (
        typeof carga_horaria_estagio !== 'number' ||
        !Number.isInteger(carga_horaria_estagio) ||
        carga_horaria_estagio <= 0 ||
        typeof permite_equiparacao !== 'boolean'
    ) {
        throw new ApiError(
            'Informe carga_horaria_estagio (inteiro positivo) e permite_equiparacao (boolean)',
            HttpCode.BadRequest
        );
    }

    return {
        carga_horaria_estagio,
        permite_equiparacao
    };
};

const toPublicCurso = (curso: CursoAttributes) => ({
    id: curso.id,
    nome: curso.nome,
    carga_horaria_estagio: curso.carga_horaria_estagio,
    permite_equiparacao: curso.permite_equiparacao
});

export const getCursos = async (req: Request, res: Response) => {
    const cursos = await getAllCursos();
    res.status(200).json(cursos.map(toPublicCurso));
}

export const getCurso = async (req: Request, res: Response) => {
    const nomeParam = req.params.nome;
    if (typeof nomeParam !== 'string' || nomeParam.trim().length === 0) {
        throw new ApiError('Informe o nome do curso', HttpCode.BadRequest);
    }
    const nome = nomeParam.trim();
    const curso = await getCursoByName(nome);
    res.status(200).json(toPublicCurso(curso));
}

export const createNewCurso = async (req: Request, res: Response) => {
    const curso = parseCursoInput(req.body);
    const newCurso = await createCurso(
        curso.nome,
        curso.carga_horaria_estagio,
        curso.permite_equiparacao,
        requireAuthenticatedUser(req)
    );
    res.status(201).json({
        message: 'Curso criado com sucesso',
        error: false,
        curso: toPublicCurso(newCurso)
    });
}

export const updateExistingCurso = async (req: Request, res: Response) => {
    const nomeParam = req.params.nome;
    if (typeof nomeParam !== 'string' || nomeParam.trim().length === 0) {
        throw new ApiError('Informe o nome do curso', HttpCode.BadRequest);
    }
    const nome = nomeParam.trim();
    const curso = parseCursoUpdateInput(req.body);
    const updatedCurso = await updateCurso(
        nome,
        curso.carga_horaria_estagio,
        curso.permite_equiparacao,
        requireAuthenticatedUser(req)
    );
    res.status(200).json({
        message: 'Curso atualizado com sucesso',
        error: false,
        curso: toPublicCurso(updatedCurso)
    });
}
/*
export const deleteCurso = async (req: Request, res: Response) => {
    const nome = req.params.nome as string;
    const deletedCurso = await deleteCurso(nome);
    res.status(200).json({
        message: 'Curso deletado com sucesso',
        error: false,
        curso: deletedCurso
    });
}
*/