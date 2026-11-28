import { sequelize } from "../database";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import type { PerfilUsuario } from "../interfaces/domain.types";
import type { ResultadoAvaliacaoDocumento } from "../interfaces/avaliacao-documento.interface";
import { AvaliacaoDocumento } from "../models/AvaliacaoDocumento.model";
import { Documento } from "../models/Documento.model";
import { Solicitacao } from "../models/Solicitacao.model";
import { registrarAuditoria } from "./auditoria.service";

export async function createAvaliacaoDocumento(
  documentoId: number,
  avaliador: { id: number; perfil: PerfilUsuario },
  resultado: ResultadoAvaliacaoDocumento,
  justificativa: string
) {
  return sequelize.transaction(async (transaction) => {
    const documento = await Documento.findByPk(documentoId, { transaction });
    if (!documento) {
      throw new ApiError("Documento não encontrado", HttpCode.NotFound);
    }

    const solicitacao = await Solicitacao.findByPk(documento.solicitacao_id, {
      transaction,
    });
    if (!solicitacao) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }
    if (solicitacao.status !== "EM_CONFERENCIA") {
      throw new ApiError(
        "A conferência documental só pode ser registrada durante a etapa da Secretaria.",
        HttpCode.Conflict
      );
    }

    const avaliacao = await AvaliacaoDocumento.create(
      {
        documento_id: documento.id,
        avaliador_id: avaliador.id,
        perfil_avaliador: avaliador.perfil,
        resultado,
        justificativa,
        data_hora: new Date().toISOString(),
      },
      { transaction }
    );
    await registrarAuditoria(
      {
        actor: avaliador,
        action: "AVALIAR",
        entity: "DOCUMENTO",
        entityId: documento.id,
        after: {
          resultado: avaliacao.resultado,
          justificativa: avaliacao.justificativa,
          perfil_avaliador: avaliacao.perfil_avaliador,
        },
        reason: justificativa,
      },
      transaction
    );
    return avaliacao;
  });
}
