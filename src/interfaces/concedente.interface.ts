export interface ConcedenteAttributes {
  id: number;
  razao_social: string;
  identificador: string;
  contato: string;
  situacao_convenio_declarada: string;
}

export type ConcedenteCreationAttributes = Omit<
  ConcedenteAttributes,
  "id"
> & {
  id?: number;
};