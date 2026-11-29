import { sequelize } from "../database";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { DocumentoCreationAttributes } from "../interfaces/documento.interface";
import { AvaliacaoDocumento } from "../models/AvaliacaoDocumento.model";
import { Documento } from "../models/Documento.model";
import { Solicitacao } from "../models/Solicitacao.model";
import { Usuario } from "../models/Usuario.model";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { registrarAuditoria } from "./auditoria.service";

export const getAllDocumentos = async () => {
  const documentos = await Documento.findAll();
  if (documentos.length === 0) {
    throw new ApiError("Nenhum documento encontrado", HttpCode.NotFound);
  }
  return documentos;
};

export const getDocumentoById = async (id: number) => {
  const documento = await Documento.findByPk(id);
  if (!documento) {
    throw new ApiError("Documento não encontrado", HttpCode.NotFound);
  }
  return documento;
};

export const getDocumentosBySolicitacaoId = async (solicitacao_id: number) => {
  const documentos = await Documento.findAll({
    where: { solicitacao_id },
    order: [["id", "ASC"]],
  });
  if (documentos.length === 0) {
    throw new ApiError(
      "Nenhum documento encontrado para esta solicitação",
      HttpCode.NotFound
    );
  }

  const avaliacoes = await AvaliacaoDocumento.findAll({
    where: { documento_id: documentos.map((documento) => documento.id) },
    include: [
      {
        model: Usuario,
        as: "avaliador",
        attributes: ["id", "nome", "perfil"],
      },
    ],
    order: [["id", "ASC"]],
  });
  const avaliacoesPorDocumento = new Map<number, AvaliacaoDocumento[]>();
  for (const avaliacao of avaliacoes) {
    const registros =
      avaliacoesPorDocumento.get(avaliacao.documento_id) ?? [];
    registros.push(avaliacao);
    avaliacoesPorDocumento.set(avaliacao.documento_id, registros);
  }

  return documentos.map((documento) => ({
    documento,
    avaliacoes: avaliacoesPorDocumento.get(documento.id) ?? [],
  }));
};

export const createStudentDocumento = async (
  attributes: DocumentoCreationAttributes,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const solicitacao = await Solicitacao.findByPk(attributes.solicitacao_id, {
      transaction,
    });
    if (!solicitacao) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }
    const reportUpload = [
      "RELATORIO_PARCIAL",
      "RELATORIO_FINAL",
    ].includes(attributes.tipo);
    const allowedStatuses = reportUpload
      ? ["EM_EXECUCAO", "AGUARDANDO_CORRECAO"]
      : ["RASCUNHO", "AGUARDANDO_CORRECAO"];
    if (!allowedStatuses.includes(solicitacao.status)) {
      throw new ApiError(
        reportUpload
          ? "Relatórios só podem ser enviados durante a execução ou quando solicitada uma correção."
          : "Só é possível enviar documentos em rascunho ou aguardando correção.",
        HttpCode.Conflict
      );
    }

    const documento = await Documento.create(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "ENVIAR",
        entity: "DOCUMENTO",
        entityId: documento.id,
        after: {
          solicitacao_id: documento.solicitacao_id,
          tipo: documento.tipo,
          nome_arquivo: documento.nome_arquivo,
          enviado_por: documento.enviado_por,
        },
      },
      transaction
    );
    return documento;
  });

export const getPrivateDocumentoById = async (id: number) => {
  const documento = await Documento.unscoped().findByPk(id);
  if (!documento) {
    throw new ApiError("Documento não encontrado", HttpCode.NotFound);
  }
  return documento;
};

export const deleteDocumento = async (id: number) => {
  const documento = await getDocumentoById(id);
  return documento.destroy();
};
