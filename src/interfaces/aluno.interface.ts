import { SituacaoMatricula } from "./domain.types";

export interface AlunoAttributes {
  id: number;
  usuario_id: number;
  matricula: string;
  curso_id: number;
  situacao_matricula: SituacaoMatricula;
}

export type AlunoCreationAttributes = Omit<
  AlunoAttributes,
  "id"
> & {
  id?: number;
};