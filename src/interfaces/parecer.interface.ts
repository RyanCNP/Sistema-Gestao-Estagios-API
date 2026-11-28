import { PerfilUsuario } from "./domain.types";

export interface ParecerAttributes {
  id: number;
  solicitacao_id: number;
  avaliador_id: number;
  resultado: string;
  justificativa: string;
  data: string;
}

export type ParecerCreationAttributes = Omit<ParecerAttributes, "id"> & {
  id?: number;
};