import type { Transaction } from "sequelize";
import type {
  PerfilUsuario,
  StatusSolicitacao,
} from "../interfaces/domain.types";
import { Aluno } from "../models/Aluno.model";
import { Notificacao } from "../models/Notificacao.model";
import { Solicitacao } from "../models/Solicitacao.model";
import { Usuario } from "../models/Usuario.model";
import {
  isEmailNotificacaoConfigurado,
  scheduleNotificationEmail,
} from "./notificacao-email.service";
import { emitNotification } from "../sockets/notificacao.socket";

const perfisDaProximaEtapa: Partial<
  Record<StatusSolicitacao, readonly PerfilUsuario[]>
> = {
  ENVIADO: ["SECRETARIA"],
  EM_ANALISE_PROFESSOR: ["PROFESSOR"],
  EM_ANALISE_COORDENACAO: ["COORDENACAO"],
  AGUARDANDO_ASSINATURA: ["DIRECAO"],
  FORMALIZADO: ["SECRETARIA"],
};

export async function createWorkflowNotifications(
  solicitacao: Solicitacao,
  status: StatusSolicitacao,
  transaction: Transaction
) {
  const aluno = await Aluno.findByPk(solicitacao.aluno_id, { transaction });
  const usuarioAluno = aluno
    ? await Usuario.findByPk(aluno.usuario_id, { transaction })
    : null;

  const destinatarios = new Map<number, Usuario>();
  if (usuarioAluno?.ativo) destinatarios.set(usuarioAluno.id, usuarioAluno);

  const perfis = perfisDaProximaEtapa[status];
  if (perfis?.length) {
    const usuariosDaProximaEtapa = await Usuario.findAll({
      where: { perfil: [...perfis], ativo: true },
      transaction,
    });
    usuariosDaProximaEtapa.forEach((usuario) =>
      destinatarios.set(usuario.id, usuario)
    );
  }

  const criadaEm = new Date().toISOString();
  const statusEmail = isEmailNotificacaoConfigurado()
    ? "PENDENTE"
    : "DESATIVADO";

  const notifications: Notificacao[] = [];
  for (const usuarioId of destinatarios.keys()) {
    notifications.push(
      await Notificacao.create(
        {
          usuario_id: usuarioId,
          solicitacao_id: solicitacao.id,
          titulo: "Atualização da solicitação",
          mensagem: `A solicitação #${solicitacao.id} está em ${status}. Acesse o sistema para ver os detalhes.`,
          status_solicitacao: status,
          criada_em: criadaEm,
          lida_em: null,
          status_email: statusEmail,
          email_enviado_em: null,
        },
        { transaction }
      )
    );
  }
  return notifications;
}

export function publishWorkflowNotification(notification: Notificacao) {
  emitNotification(notification.usuario_id, {
    id: notification.id,
    solicitacao_id: notification.solicitacao_id,
    titulo: notification.titulo,
    mensagem: notification.mensagem,
    status_solicitacao: notification.status_solicitacao,
    criada_em: notification.criada_em,
    lida_em: notification.lida_em,
  });

  if (notification.status_email === "PENDENTE") {
    scheduleNotificationEmail(notification.id);
  }
}

export function toPublicNotification(notification: Notificacao) {
  return {
    id: notification.id,
    solicitacao_id: notification.solicitacao_id,
    titulo: notification.titulo,
    mensagem: notification.mensagem,
    status_solicitacao: notification.status_solicitacao,
    criada_em: notification.criada_em,
    lida_em: notification.lida_em,
  };
}
