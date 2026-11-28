import type { PerfilUsuario } from "./domain.types";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        nome: string;
        email: string;
        perfil: PerfilUsuario;
      };
    }
  }
}

export {};
