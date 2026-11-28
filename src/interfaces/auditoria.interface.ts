import type { PerfilUsuario } from "./domain.types";

export interface AuditoriaAttributes {
  id: number;
  ator_id: number | null;
  ator_perfil: PerfilUsuario;
  acao: string;
  entidade: string;
  entidade_id: number | null;
  dados_anteriores: string | null;
  dados_novos: string | null;
  motivo: string | null;
  data_hora: string;
}

export type AuditoriaCreationAttributes = Omit<AuditoriaAttributes, "id"> & {
  id?: number;
};
