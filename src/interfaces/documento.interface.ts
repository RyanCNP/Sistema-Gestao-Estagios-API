import { TipoDocumento } from "./domain.types";

export interface DocumentoAttributes {
  id: number;
  solicitacao_id: number;
  tipo: TipoDocumento;
  nome_arquivo: string;
  caminho_seguro: string;
  enviado_por: number;
  data_envio: string;
}

export type DocumentoCreationAttributes = Omit<DocumentoAttributes, "id"> & {
  id?: number;
};