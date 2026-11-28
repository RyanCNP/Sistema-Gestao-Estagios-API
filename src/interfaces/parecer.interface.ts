import { PerfilUsuario } from "./domain.types";

export interface ParecerAttributes {
  id: number;
  solicitacao_id: number;
  avaliador_id: number;
  etapa: string | null;
  resultado: string;
  justificativa: string;
  horas_reconhecidas: number | null;
  data: string;
}

export type ParecerCreationAttributes = Omit<ParecerAttributes, "id"> & {
  id?: number;
};