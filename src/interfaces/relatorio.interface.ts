import { TipoRelatorio } from "./domain.types";

export interface RelatorioAttributes {
  id: number;
  solicitacao_id: number;
  tipo: TipoRelatorio;
  periodo: string;
  arquivo_id: number | null;
  estado_avaliacao: string;
}

export type RelatorioCreationAttributes = Omit<RelatorioAttributes, "id"> & {
  id?: number;
};