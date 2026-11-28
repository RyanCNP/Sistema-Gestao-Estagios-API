import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  SolicitacaoAttributes,
  SolicitacaoCreationAttributes,
} from "../interfaces/solicitacao.interface";
import { Solicitacao } from "../models/Solicitacao.model";

export const getAllSolicitacoes = async () => {
  const solicitacoes = await Solicitacao.findAll();
  if (solicitacoes.length === 0) {
    throw new ApiError("Nenhuma solicitação encontrada", HttpCode.NotFound);
  }
  return solicitacoes;
};

export const getSolicitacaoById = async (id: number) => {
  const solicitacao = await Solicitacao.findByPk(id);
  if (!solicitacao) {
    throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
  }
  return solicitacao;
};

export const getSolicitacoesByAlunoId = async (aluno_id: number) => {
  const solicitacoes = await Solicitacao.findAll({ where: { aluno_id } });
  if (solicitacoes.length === 0) {
    throw new ApiError(
      "Nenhuma solicitação encontrada para este aluno",
      HttpCode.NotFound
    );
  }
  return solicitacoes;
};

export const createSolicitacao = async (
  attributes: SolicitacaoCreationAttributes
) => Solicitacao.create(attributes);

export const updateSolicitacao = async (
  id: number,
  attributes: Partial<Omit<SolicitacaoAttributes, "id">>
) => {
  const solicitacao = await getSolicitacaoById(id);
  return solicitacao.update(attributes);
};

export const deleteSolicitacao = async (id: number) => {
  const solicitacao = await getSolicitacaoById(id);
  return solicitacao.destroy();
};
