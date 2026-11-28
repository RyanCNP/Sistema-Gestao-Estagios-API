export interface CursoAttributes {
  id: number;
  nome: string;
  carga_horaria_estagio: number;
  permite_equiparacao: boolean;
}

export type CursoCreationAttributes = Omit<
  CursoAttributes,
  "id"
> & {
  id?: number;
};