import { Op, type Transaction } from "sequelize";
import { sequelize } from "../database";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import type {
  ModalidadeEstagio,
  PerfilUsuario,
  StatusSolicitacao,
} from "../interfaces/domain.types";
import { Aluno } from "../models/Aluno.model";
import { AssinaturaSolicitacao } from "../models/AssinaturaSolicitacao.model";
import { AvaliacaoDocumento } from "../models/AvaliacaoDocumento.model";
import { Documento } from "../models/Documento.model";
import { HistoricoStatus } from "../models/HistoricoStatus.model";
import { Parecer } from "../models/Parecer.model";
import { Solicitacao } from "../models/Solicitacao.model";
import {
  createWorkflowNotifications,
  publishWorkflowNotification,
} from "./notificacao.service";

type WorkflowUser = {
  id: number;
  perfil: PerfilUsuario;
};

const estadosEncerrados: readonly StatusSolicitacao[] = [
  "CONCLUIDO",
  "PARCIAL",
  "INDEFERIDO",
  "CANCELADO",
];

const resultadosAprovados = ["APROVADO", "DEFERIDO"];

const conflict = (message: string) =>
  new ApiError(message, HttpCode.Conflict);

export async function createDraftSolicitacao(
  attributes: {
    aluno_id: number;
    modalidade: ModalidadeEstagio;
    status: "RASCUNHO";
    criada_em: string;
    enviada_em: null;
    concedente_id: number | null;
  },
  autorId: number
) {
  const transaction = await sequelize.transaction();
  let committed = false;
  try {
    const solicitacao = await Solicitacao.create(attributes, { transaction });
    await HistoricoStatus.create(
      {
        solicitacao_id: solicitacao.id,
        status_anterior: null,
        status_novo: "RASCUNHO",
        autor_id: autorId,
        motivo: "Rascunho criado pelo aluno.",
        data_hora: attributes.criada_em,
      },
      { transaction }
    );
    await transaction.commit();
    committed = true;
    return solicitacao;
  } catch (error) {
    if (!committed) {
      await transaction.rollback();
    }
    throw error;
  }
}

async function getCorrectionReturnStatus(
  solicitacaoId: number,
  transaction: Transaction
): Promise<StatusSolicitacao> {
  const correction = await HistoricoStatus.findOne({
    where: {
      solicitacao_id: solicitacaoId,
      status_novo: "AGUARDANDO_CORRECAO",
    },
    order: [["id", "DESC"]],
    transaction,
  });
  if (!correction?.status_anterior) {
    throw conflict("Não foi encontrada a etapa que solicitou a correção.");
  }
  if (correction.status_anterior === "EM_ANALISE_ACADEMICA") {
    return "EM_ANALISE_PROFESSOR";
  }
  return correction.status_anterior as StatusSolicitacao;
}

async function getLatestStageOpinion(
  solicitacaoId: number,
  userId: number,
  stage: "EM_ANALISE_PROFESSOR" | "EM_ANALISE_COORDENACAO",
  transaction: Transaction
) {
  const opinion = await Parecer.findOne({
    where: {
      solicitacao_id: solicitacaoId,
      avaliador_id: userId,
      etapa: stage,
    },
    order: [["id", "DESC"]],
    transaction,
  });
  if (!opinion) {
    throw conflict("Registre o parecer desta etapa antes de avançar.");
  }
  return opinion;
}

async function assertStudentMaySendRegular(
  solicitacao: Solicitacao,
  transaction: Transaction
) {
  const aluno = await Aluno.findByPk(solicitacao.aluno_id, { transaction });
  if (!aluno || aluno.situacao_matricula !== "REGULAR") {
    throw new ApiError(
      "Regularize a matrícula antes de enviar a solicitação de estágio regular.",
      HttpCode.Forbidden
    );
  }
  const outraSolicitacaoAberta = await Solicitacao.findOne({
    where: {
      aluno_id: solicitacao.aluno_id,
      modalidade: "ESTAGIO_REGULAR",
      id: { [Op.ne]: solicitacao.id },
      status: { [Op.notIn]: estadosEncerrados },
    },
    transaction,
  });
  if (outraSolicitacaoAberta) {
    throw conflict("Já existe uma solicitação de estágio regular em aberto.");
  }
}

async function getLatestDocumentsWithReviews(
  solicitacao: Solicitacao,
  transaction: Transaction
) {
  const documentos = await Documento.findAll({
    attributes: ["id", "tipo"],
    where: { solicitacao_id: solicitacao.id },
    order: [["id", "ASC"]],
    transaction,
  });
  const documentoMaisRecentePorTipo = new Map<string, Documento>();
  documentos.forEach((documento) =>
    documentoMaisRecentePorTipo.set(documento.tipo, documento)
  );

  const documentosMaisRecentes = [...documentoMaisRecentePorTipo.values()];
  const avaliacoes = await AvaliacaoDocumento.findAll({
    where: {
      documento_id: documentosMaisRecentes.map((documento) => documento.id),
    },
    order: [["id", "DESC"]],
    transaction,
  });
  const avaliacaoMaisRecentePorDocumento = new Map<
    number,
    AvaliacaoDocumento
  >();
  avaliacoes.forEach((avaliacao) => {
    if (!avaliacaoMaisRecentePorDocumento.has(avaliacao.documento_id)) {
      avaliacaoMaisRecentePorDocumento.set(avaliacao.documento_id, avaliacao);
    }
  });

  return documentosMaisRecentes.map((documento) => ({
    documento,
    avaliacao: avaliacaoMaisRecentePorDocumento.get(documento.id),
  }));
}

async function hasDocumentsAwaitingSecretariatReview(
  solicitacao: Solicitacao,
  transaction: Transaction
) {
  const documentsWithReviews = await getLatestDocumentsWithReviews(
    solicitacao,
    transaction
  );
  return documentsWithReviews.some(
    ({ avaliacao }) =>
      !avaliacao ||
      avaliacao.resultado !== "APROVADO" ||
      avaliacao.perfil_avaliador !== "SECRETARIA"
  );
}

async function assertDocumentsReviewed(
  solicitacao: Solicitacao,
  transaction: Transaction
) {
  const documentsWithReviews = await getLatestDocumentsWithReviews(
    solicitacao,
    transaction
  );
  if (documentsWithReviews.length === 0) {
    throw conflict(
      "A Secretaria deve conferir ao menos um documento comprobatório antes do encaminhamento acadêmico."
    );
  }

  if (solicitacao.modalidade === "ESTAGIO_REGULAR") {
    const tipos = new Set(
      documentsWithReviews.map(({ documento }) => documento.tipo)
    );
    if (!tipos.has("TCE") || !tipos.has("PAE")) {
      throw conflict(
        "A Secretaria deve conferir o TCE e o PAE antes de encaminhar o estágio regular para análise acadêmica."
      );
    }
  }

  for (const { documento, avaliacao } of documentsWithReviews) {
    if (
      !avaliacao ||
      avaliacao.resultado !== "APROVADO" ||
      avaliacao.perfil_avaliador !== "SECRETARIA"
    ) {
      throw conflict(
        `A Secretaria deve aprovar a conferência do documento ${documento.tipo} antes do encaminhamento acadêmico.`
      );
    }
  }
}

function getOpinionTarget(
  perfil: "PROFESSOR" | "COORDENACAO",
  resultado: string,
  modalidade: ModalidadeEstagio
): StatusSolicitacao {
  const normalizedResult = resultado.trim().toUpperCase();
  if (normalizedResult === "SOLICITAR_AJUSTE") {
    return "AGUARDANDO_CORRECAO";
  }
  if (normalizedResult === "INDEFERIDO") {
    return "INDEFERIDO";
  }

  if (perfil === "PROFESSOR" && resultadosAprovados.includes(normalizedResult)) {
    return "EM_ANALISE_COORDENACAO";
  }

  if (perfil === "COORDENACAO") {
    if (resultadosAprovados.includes(normalizedResult)) {
      return modalidade === "ESTAGIO_REGULAR"
        ? "AGUARDANDO_ASSINATURA"
        : "CONCLUIDO";
    }
    if (normalizedResult === "DEFERIDO_PARCIALMENTE") {
      return modalidade === "ESTAGIO_REGULAR" ? "AGUARDANDO_ASSINATURA" : "PARCIAL";
    }
  }

  throw conflict("O resultado do parecer não permite esta transição.");
}

async function assertCanAdvance(
  solicitacao: Solicitacao,
  user: WorkflowUser,
  target: StatusSolicitacao,
  motivo: string,
  transaction: Transaction
) {
  const current = solicitacao.status;

  if (user.perfil === "ALUNO") {
    if (current === "RASCUNHO" && target === "ENVIADO") {
      if (solicitacao.modalidade === "ESTAGIO_REGULAR") {
        await assertStudentMaySendRegular(solicitacao, transaction);
      }
      return;
    }

    if (current === "AGUARDANDO_CORRECAO") {
      const returnStatus = await getCorrectionReturnStatus(
        solicitacao.id,
        transaction
      );
      const academicReturn = [
        "EM_ANALISE_PROFESSOR",
        "EM_ANALISE_COORDENACAO",
      ].includes(returnStatus);
      const documentsAwaitingReview =
        academicReturn &&
        (await hasDocumentsAwaitingSecretariatReview(
          solicitacao,
          transaction
        ));
      const expectedTarget = documentsAwaitingReview
        ? "EM_CONFERENCIA"
        : returnStatus;
      if (target === expectedTarget) {
        if (solicitacao.modalidade === "ESTAGIO_REGULAR") {
          await assertStudentMaySendRegular(solicitacao, transaction);
        }
        return;
      }
    }
  }

  if (user.perfil === "SECRETARIA") {
    if (
      (current === "ENVIADO" && target === "EM_CONFERENCIA") ||
      (current === "EM_CONFERENCIA" && target === "AGUARDANDO_CORRECAO") ||
      (current === "FORMALIZADO" && target === "EM_EXECUCAO")
    ) {
      return;
    }

    if (current === "EM_CONFERENCIA" && target === "EM_ANALISE_PROFESSOR") {
      await assertDocumentsReviewed(solicitacao, transaction);
      if (!motivo.trim()) {
        throw new ApiError(
          "Informe o motivo do encaminhamento acadêmico.",
          HttpCode.BadRequest
        );
      }
      return;
    }
  }

  if (
    user.perfil === "PROFESSOR" &&
    current === "EM_ANALISE_PROFESSOR"
  ) {
    const opinion = await getLatestStageOpinion(
      solicitacao.id,
      user.id,
      "EM_ANALISE_PROFESSOR",
      transaction
    );
    if (
      target ===
      getOpinionTarget("PROFESSOR", opinion.resultado, solicitacao.modalidade)
    ) {
      return;
    }
  }

  if (
    user.perfil === "COORDENACAO" &&
    current === "EM_ANALISE_COORDENACAO"
  ) {
    const opinion = await getLatestStageOpinion(
      solicitacao.id,
      user.id,
      "EM_ANALISE_COORDENACAO",
      transaction
    );
    if (
      target ===
      getOpinionTarget("COORDENACAO", opinion.resultado, solicitacao.modalidade)
    ) {
      return;
    }
  }

  if (
    user.perfil === "DIRECAO" &&
    current === "AGUARDANDO_ASSINATURA" &&
    target === "FORMALIZADO" &&
    solicitacao.modalidade === "ESTAGIO_REGULAR"
  ) {
    const professorOpinion = await Parecer.findOne({
      where: {
        solicitacao_id: solicitacao.id,
        etapa: "EM_ANALISE_PROFESSOR",
      },
      order: [["id", "DESC"]],
      transaction,
    });
    const coordinationOpinion = await Parecer.findOne({
      where: {
        solicitacao_id: solicitacao.id,
        etapa: "EM_ANALISE_COORDENACAO",
      },
      order: [["id", "DESC"]],
      transaction,
    });
    if (
      !professorOpinion ||
      !resultadosAprovados.includes(professorOpinion.resultado.toUpperCase()) ||
      !coordinationOpinion ||
      !["APROVADO", "DEFERIDO", "DEFERIDO_PARCIALMENTE"].includes(
        coordinationOpinion.resultado.toUpperCase()
      )
    ) {
      throw conflict(
        "A formalização exige parecer favorável do Professor e decisão da Coordenação."
      );
    }
    return;
  }

  throw conflict(
    `Transição de ${current} para ${target} não permitida para o perfil ${user.perfil}.`
  );
}

export async function transitionSolicitacao(
  solicitacaoId: number,
  user: WorkflowUser,
  target: StatusSolicitacao,
  motivo: string
) {
  const transaction = await sequelize.transaction();
  let committed = false;
  try {
    const solicitacao = await Solicitacao.findByPk(solicitacaoId, {
      transaction,
    });
    if (!solicitacao) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }

    await assertCanAdvance(solicitacao, user, target, motivo, transaction);

    const dataHora = new Date().toISOString();
    const updateAttributes: {
      status: StatusSolicitacao;
      enviada_em?: string;
    } = { status: target };
    if (user.perfil === "ALUNO" && target === "ENVIADO") {
      updateAttributes.enviada_em = dataHora;
    }

    const [updatedCount] = await Solicitacao.update(updateAttributes, {
      where: { id: solicitacao.id, status: solicitacao.status },
      transaction,
    });
    if (updatedCount !== 1) {
      throw conflict("A solicitação foi alterada por outra operação.");
    }

    await HistoricoStatus.create(
      {
        solicitacao_id: solicitacao.id,
        status_anterior: solicitacao.status,
        status_novo: target,
        autor_id: user.id,
        motivo: motivo.trim(),
        data_hora: dataHora,
      },
      { transaction }
    );

    const updatedSolicitacao = await Solicitacao.findByPk(solicitacao.id, {
      transaction,
    });
    if (!updatedSolicitacao) {
      throw new ApiError("Solicitação não encontrada", HttpCode.NotFound);
    }

    let assinatura: AssinaturaSolicitacao | null = null;
    if (user.perfil === "DIRECAO" && target === "FORMALIZADO") {
      assinatura = await AssinaturaSolicitacao.create(
        {
          solicitacao_id: solicitacao.id,
          usuario_id: user.id,
          tipo: "CIENCIA_SIMULADA_DIRECAO",
          registrada_em: dataHora,
          observacao: motivo.trim(),
        },
        { transaction }
      );
    }

    const notifications = await createWorkflowNotifications(
      updatedSolicitacao,
      target,
      transaction
    );

    await transaction.commit();
    committed = true;
    notifications.forEach(publishWorkflowNotification);
    return { solicitacao: updatedSolicitacao, assinatura };
  } catch (error) {
    if (!committed) {
      await transaction.rollback();
    }
    throw error;
  }
}
