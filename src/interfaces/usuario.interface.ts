import { PerfilUsuario } from "./domain.types";

export interface UsuarioAttributes {
  id: number;
  nome: string;
  email: string;
  senha_hash: string;
  perfil: PerfilUsuario;
  ativo: boolean;
}

export type UsuarioCreationAttributes = Omit<
  UsuarioAttributes,
  "id"
> & {
  id?: number;
};