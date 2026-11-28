import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import {
  RelatorioAttributes,
  RelatorioCreationAttributes,
} from "../interfaces/relatorio.interface";
import { Relatorio } from "../models/Relatorio.model";
import { Solicitacao } from "../models/Solicitacao.model";
import { PlanoAtividade } from "../models/PlanoAtividade.model";
import { Documento } from "../models/Documento.model";
import { HistoricoStatus } from "../models/HistoricoStatus.model";
import { sequelize } from "../database";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { addMonthsToIsoDate, assertIsoDateRange } from "../utils/date-period";
import { registrarAuditoria } from "./auditoria.service";

export const getAllRelatorios = async () => {
  const relatorios = await Relatorio.findAll();
  if (relatorios.length === 0) {
    throw new ApiError("Nenhum relatório encontrado", HttpCode.NotFound);
  }
  return relatorios;
};

export const getRelatorioById = async (id: number) => {
  const relatorio = await Relatorio.findByPk(id);
  if (!relatorio) {
    throw new ApiError("Relatório não encontrado", HttpCode.NotFound);
  }
  return relatorio;
};

export const getRelatoriosBySolicitacaoId = async (solicitacao_id: number) => {
  const relatorios = await Relatorio.findAll({ where: { solicitacao_id } });
  if (relatorios.length === 0) {
    throw new ApiError(
      "Nenhum relatório encontrado para esta solicitação",
      HttpCode.NotFound
    );
  }
  return relatorios;
};

export const createRelatorio = async (
  attributes: RelatorioCreationAttributes,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const solicitacao = await Solicitacao.findByPk(attributes.solicitacao_id, {
      transaction,
    });
    if (!solicitacao) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }
    if (
      !["EM_EXECUCAO", "AGUARDANDO_CORRECAO"].includes(solicitacao.status)
    ) {
      throw new ApiError(
        "Relatórios só podem ser enviados durante a execução ou quando solicitada uma correção.",
        HttpCode.Conflict
      );
    }
    const existingFinal = await Relatorio.findOne({
      where: { solicitacao_id: solicitacao.id, tipo: "FINAL" },
      order: [["id", "DESC"]],
      transaction,
    });
    if (
      attributes.tipo !== "FINAL" &&
      existingFinal &&
      existingFinal.estado_avaliacao !== "SOLICITAR_AJUSTE"
    ) {
      throw new ApiError(
        "Não é possível enviar outro relatório após o envio do relatório final.",
        HttpCode.Conflict
      );
    }
    if (solicitacao.status === "AGUARDANDO_CORRECAO") {
      const correction = await HistoricoStatus.findOne({
        where: {
          solicitacao_id: solicitacao.id,
          status_novo: "AGUARDANDO_CORRECAO",
        },
        order: [["id", "DESC"]],
        transaction,
      });
      if (
        !["EM_EXECUCAO", "EM_AVALIACAO_FINAL"].includes(
          correction?.status_anterior ?? ""
        )
      ) {
        throw new ApiError(
          "O processo está aguardando uma correção acadêmica, não de relatório.",
          HttpCode.Conflict
        );
      }
    }
    const plano = await PlanoAtividade.findOne({
      where: { solicitacao_id: solicitacao.id },
      transaction,
    });
    if (!plano) {
      throw new ApiError(
        "O plano de atividade não foi encontrado para validar o período.",
        HttpCode.Conflict
      );
    }
    assertIsoDateRange(
      attributes.periodo_inicio ?? "",
      attributes.periodo_fim ?? "",
      "relatório"
    );
    if (
      attributes.periodo_inicio! < plano.periodo_inicio ||
      attributes.periodo_fim! > plano.periodo_fim
    ) {
      throw new ApiError(
        "O período do relatório deve estar dentro do período previsto no plano de atividade.",
        HttpCode.BadRequest
      );
    }
    const maxPeriodEnd = addMonthsToIsoDate(attributes.periodo_inicio!, 6);
    if (attributes.periodo_fim! > maxPeriodEnd) {
      throw new ApiError(
        "O período coberto por um relatório não pode ultrapassar seis meses.",
        HttpCode.BadRequest
      );
    }

    const arquivo = attributes.arquivo_id
      ? await Documento.findByPk(attributes.arquivo_id, { transaction })
      : null;
    const tipoArquivoEsperado =
      attributes.tipo === "FINAL" ? "RELATORIO_FINAL" : "RELATORIO_PARCIAL";
    if (
      !arquivo ||
      arquivo.solicitacao_id !== solicitacao.id ||
      arquivo.tipo !== tipoArquivoEsperado
    ) {
      throw new ApiError(
        `Anexe um PDF do tipo ${tipoArquivoEsperado} ao dossiê antes de cadastrar o relatório.`,
        HttpCode.BadRequest
      );
    }

    if (
      attributes.tipo === "FINAL" &&
      solicitacao.modalidade === "ESTAGIO_REGULAR" &&
      plano.horas_previstas >= 240
    ) {
      const partialReport = await Relatorio.findOne({
        where: {
          solicitacao_id: solicitacao.id,
          tipo: "PARCIAL",
          estado_avaliacao: "APROVADO",
        },
        transaction,
      });
      if (!partialReport) {
        throw new ApiError(
          "O relatório parcial deve ser aprovado antes do relatório final para planos de 240 horas ou mais.",
          HttpCode.Conflict
        );
      }
    }

    const latestReport = await Relatorio.findOne({
      where: { solicitacao_id: solicitacao.id },
      order: [["id", "DESC"]],
      transaction,
    });
    const latestReportOfType = await Relatorio.findOne({
      where: {
        solicitacao_id: solicitacao.id,
        tipo: attributes.tipo,
      },
      order: [["id", "DESC"]],
      transaction,
    });
    const correctionReport =
      solicitacao.status === "AGUARDANDO_CORRECAO"
        ? await Relatorio.findOne({
            where: {
              solicitacao_id: solicitacao.id,
              estado_avaliacao: "SOLICITAR_AJUSTE",
            },
            order: [["id", "DESC"]],
            transaction,
          })
        : null;
    if (
      solicitacao.status === "AGUARDANDO_CORRECAO" &&
      (!correctionReport || correctionReport.tipo !== attributes.tipo)
    ) {
      throw new ApiError(
        "A correção deve corresponder ao tipo de relatório devolvido pelo Professor.",
        HttpCode.Conflict
      );
    }
    const isResubmission = Boolean(
      solicitacao.status === "AGUARDANDO_CORRECAO" &&
        correctionReport &&
        latestReportOfType &&
        correctionReport.id === latestReportOfType.id &&
        latestReportOfType.estado_avaliacao === "SOLICITAR_AJUSTE"
    );
    if (isResubmission) {
      if (
        !latestReportOfType ||
        latestReportOfType.periodo_inicio !== attributes.periodo_inicio ||
        latestReportOfType.periodo_fim !== attributes.periodo_fim
      ) {
        throw new ApiError(
          "A versão corrigida deve manter o período do relatório devolvido.",
          HttpCode.BadRequest
        );
      }
    } else {
      if (
        latestReport?.periodo_fim &&
        latestReport.periodo_fim >= attributes.periodo_inicio!
      ) {
        throw new ApiError(
          "O período do novo relatório deve começar após o último período registrado.",
          HttpCode.Conflict
        );
      }
      if (
        latestReport?.periodo_fim &&
        attributes.periodo_inicio! >
          addMonthsToIsoDate(latestReport.periodo_fim, 6)
      ) {
        throw new ApiError(
          "O intervalo entre relatórios não pode ultrapassar seis meses.",
          HttpCode.Conflict
        );
      }
      if (
        !latestReport &&
        attributes.periodo_inicio! > addMonthsToIsoDate(plano.periodo_inicio, 6)
      ) {
        throw new ApiError(
          "O primeiro relatório deve ser apresentado em até seis meses do início previsto da atividade.",
          HttpCode.Conflict
        );
      }
    }
    if (attributes.tipo === "FINAL") {
      const previousFinal = await Relatorio.findOne({
        where: { solicitacao_id: solicitacao.id, tipo: "FINAL" },
        order: [["id", "DESC"]],
        transaction,
      });
      if (
        previousFinal &&
        previousFinal.estado_avaliacao !== "SOLICITAR_AJUSTE"
      ) {
        throw new ApiError(
          "Já existe um relatório final que não está aguardando correção.",
          HttpCode.Conflict
        );
      }
    }

    const relatorio = await Relatorio.create(attributes, { transaction });
    await registrarAuditoria(
      {
        actor,
        action: "CRIAR",
        entity: "RELATORIO",
        entityId: relatorio.id,
        after: {
          solicitacao_id: relatorio.solicitacao_id,
          tipo: relatorio.tipo,
          periodo_inicio: relatorio.periodo_inicio,
          periodo_fim: relatorio.periodo_fim,
          arquivo_id: relatorio.arquivo_id,
        },
      },
      transaction
    );
    return relatorio;
  });

export const avaliarRelatorio = async (
  id: number,
  actor: { id: number; perfil: PerfilUsuario },
  resultado: "APROVADO" | "SOLICITAR_AJUSTE",
  justificativa: string
) =>
  sequelize.transaction(async (transaction) => {
    const relatorio = await Relatorio.findByPk(id, { transaction });
    if (!relatorio) {
      throw new ApiError("Relatório não encontrado", HttpCode.NotFound);
    }
    const solicitacao = await Solicitacao.findByPk(relatorio.solicitacao_id, {
      transaction,
    });
    if (!solicitacao || actor.perfil !== "PROFESSOR") {
      throw new ApiError(
        "Somente o Professor pode avaliar relatórios durante a execução ou avaliação final.",
        HttpCode.Forbidden
      );
    }
    const evaluationStage =
      relatorio.tipo === "FINAL"
        ? solicitacao.status === "EM_AVALIACAO_FINAL"
        : solicitacao.status === "EM_EXECUCAO";
    if (!evaluationStage) {
      throw new ApiError(
        "O relatório só pode ser avaliado na etapa correspondente do processo.",
        HttpCode.Conflict
      );
    }
    const latestReport = await Relatorio.findOne({
      where: { solicitacao_id: solicitacao.id, tipo: relatorio.tipo },
      order: [["id", "DESC"]],
      transaction,
    });
    if (latestReport?.id !== relatorio.id) {
      throw new ApiError(
        "Somente a versão mais recente do relatório pode ser avaliada.",
        HttpCode.Conflict
      );
    }
    if (relatorio.estado_avaliacao !== "PENDENTE") {
      throw new ApiError(
        "Este relatório já foi avaliado. O aluno deve enviar uma nova versão para correção.",
        HttpCode.Conflict
      );
    }
    if (!justificativa.trim()) {
      throw new ApiError(
        "A justificativa da avaliação é obrigatória.",
        HttpCode.BadRequest
      );
    }
    const before = {
      estado_avaliacao: relatorio.estado_avaliacao,
      justificativa_avaliacao: relatorio.justificativa_avaliacao,
    };
    await relatorio.update(
      {
        estado_avaliacao: resultado,
        justificativa_avaliacao: justificativa.trim(),
        avaliado_por: actor.id,
        avaliado_em: new Date().toISOString(),
      },
      { transaction }
    );
    await registrarAuditoria(
      {
        actor,
        action: "AVALIAR",
        entity: "RELATORIO",
        entityId: relatorio.id,
        before,
        after: {
          estado_avaliacao: relatorio.estado_avaliacao,
          justificativa_avaliacao: relatorio.justificativa_avaliacao,
        },
        reason: justificativa.trim(),
      },
      transaction
    );
    return relatorio;
  });

export const updateRelatorio = async (
  id: number,
  attributes: Partial<Omit<RelatorioAttributes, "id">>,
  actor: { id: number; perfil: PerfilUsuario }
) =>
  sequelize.transaction(async (transaction) => {
    const relatorio = await Relatorio.findByPk(id, { transaction });
    if (!relatorio) {
      throw new ApiError("Relatório não encontrado", HttpCode.NotFound);
    }
    const solicitacao = await Solicitacao.findByPk(relatorio.solicitacao_id, {
      transaction,
    });
    if (
      !solicitacao ||
      solicitacao.status !== "EM_EXECUCAO" ||
      relatorio.estado_avaliacao !== "PENDENTE"
    ) {
      throw new ApiError(
        "Somente relatórios pendentes durante a execução podem ser editados.",
        HttpCode.Conflict
      );
    }
    if (attributes.arquivo_id === null) {
      throw new ApiError(
        "Um PDF anexado é obrigatório para o relatório.",
        HttpCode.BadRequest
      );
    }
    const plano = await PlanoAtividade.findOne({
      where: { solicitacao_id: solicitacao.id },
      transaction,
    });
    const start = attributes.periodo_inicio ?? relatorio.periodo_inicio;
    const end = attributes.periodo_fim ?? relatorio.periodo_fim;
    if (!plano || !start || !end) {
      throw new ApiError(
        "O relatório precisa ter um período e um plano de atividade válidos.",
        HttpCode.BadRequest
      );
    }
    assertIsoDateRange(start, end, "relatório");
    if (
      start < plano.periodo_inicio ||
      end > plano.periodo_fim ||
      end > addMonthsToIsoDate(start, 6)
    ) {
      throw new ApiError(
        "O período informado está fora do plano ou ultrapassa seis meses.",
        HttpCode.BadRequest
      );
    }
    const arquivoId = attributes.arquivo_id ?? relatorio.arquivo_id;
    const arquivo = arquivoId
      ? await Documento.findByPk(arquivoId, { transaction })
      : null;
    const expectedType =
      (attributes.tipo ?? relatorio.tipo) === "FINAL"
        ? "RELATORIO_FINAL"
        : "RELATORIO_PARCIAL";
    if (
      !arquivo ||
      arquivo.solicitacao_id !== solicitacao.id ||
      arquivo.tipo !== expectedType
    ) {
      throw new ApiError(
        `Anexe um PDF do tipo ${expectedType} ao dossiê.`,
        HttpCode.BadRequest
      );
    }
    const before = {
      tipo: relatorio.tipo,
      periodo_inicio: relatorio.periodo_inicio,
      periodo_fim: relatorio.periodo_fim,
      arquivo_id: relatorio.arquivo_id,
    };
    await relatorio.update(
      { ...attributes, periodo: `${start} a ${end}` },
      { transaction }
    );
    await registrarAuditoria(
      {
        actor,
        action: "ATUALIZAR",
        entity: "RELATORIO",
        entityId: relatorio.id,
        before,
        after: {
          tipo: relatorio.tipo,
          periodo_inicio: relatorio.periodo_inicio,
          periodo_fim: relatorio.periodo_fim,
          arquivo_id: relatorio.arquivo_id,
        },
      },
      transaction
    );
    return relatorio;
  });

export const deleteRelatorio = async (id: number) => {
  const relatorio = await getRelatorioById(id);
  return relatorio.destroy();
};
