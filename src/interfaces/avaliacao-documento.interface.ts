import type { PerfilUsuario } from "./domain.types";

export type ResultadoAvaliacaoDocumento =
  | "APROVADO"
  | "AJUSTE_NECESSARIO";

export interface AvaliacaoDocumentoAttributes {
  id: number;
  documento_id: number;
  avaliador_id: number;
  perfil_avaliador: PerfilUsuario;
  resultado: ResultadoAvaliacaoDocumento;
  justificativa: string;
  data_hora: string;
}

export type AvaliacaoDocumentoCreationAttributes = Omit<
  AvaliacaoDocumentoAttributes,
  "id"
> & { id?: number };
