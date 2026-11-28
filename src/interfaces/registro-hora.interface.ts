export interface RegistroHoraAttributes {
  id: number;
  solicitacao_id: number;
  data: string;
  horas: number;
  descricao: string;
  validado: boolean;
}

export type RegistroHoraCreationAttributes = Omit<RegistroHoraAttributes, "id"> & {
  id?: number;
};