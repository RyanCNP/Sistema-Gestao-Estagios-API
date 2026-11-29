import { TipoRelatorio } from "./domain.types";

export interface RelatorioAttributes {
  id: number;
  solicitacao_id: number;
  tipo: TipoRelatorio;
  periodo: string;
  arquivo_id: number | null;
  estado_avaliacao: string;
  periodo_inicio: string | null;
  periodo_fim: string | null;
  justificativa_avaliacao: string | null;
  avaliado_por: number | null;
  avaliado_em: string | null;
}

export type RelatorioCreationAttributes = Omit<RelatorioAttributes, "id"> & {
  id?: number;
};