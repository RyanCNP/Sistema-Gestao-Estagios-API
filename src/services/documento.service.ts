import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { DocumentoCreationAttributes } from "../interfaces/documento.interface";
import { Documento } from "../models/Documento.model";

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
  const documentos = await Documento.findAll({ where: { solicitacao_id } });
  if (documentos.length === 0) {
    throw new ApiError(
      "Nenhum documento encontrado para esta solicitação",
      HttpCode.NotFound
    );
  }
  return documentos;
};

export const createDocumento = async (
  attributes: DocumentoCreationAttributes
) => {
  const documentoExists = await Documento.findOne({
    where: { caminho_seguro: attributes.caminho_seguro },
  });
  if (documentoExists) {
    throw new ApiError("Documento já cadastrado", HttpCode.Conflict);
  }
  return Documento.create(attributes);
};

export const deleteDocumento = async (id: number) => {
  const documento = await getDocumentoById(id);
  return documento.destroy();
};
