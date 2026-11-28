import nodemailer, { type Transporter } from "nodemailer";
import { Notificacao } from "../models/Notificacao.model";
import { Usuario } from "../models/Usuario.model";

let transporter: Transporter | null = null;

export function isEmailNotificacaoConfigurado() {
  return Boolean(process.env.SMTP_HOST?.trim() && process.env.SMTP_FROM?.trim());
}

function getTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const from = process.env.SMTP_FROM?.trim();
  if (!host || !from) {
    throw new Error("SMTP_HOST e SMTP_FROM são necessários para enviar e-mails.");
  }

  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT deve ser uma porta válida.");
  }

  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASSWORD;
  if (Boolean(user) !== Boolean(pass)) {
    throw new Error("SMTP_USER e SMTP_PASSWORD devem ser configurados juntos.");
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE === "true",
      ...(user && pass ? { auth: { user, pass } } : {}),
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    });
  }

  return { transporter, from };
}

export function scheduleNotificationEmail(notificationId: number) {
  setImmediate(() => {
    void deliverNotificationEmail(notificationId).catch((error: unknown) => {
      console.error("Falha ao processar e-mail de notificação", {
        notificationId,
        error,
      });
    });
  });
}

async function deliverNotificationEmail(notificationId: number) {
  const notification = await Notificacao.findByPk(notificationId);
  if (!notification || notification.status_email !== "PENDENTE") return;

  const usuario = await Usuario.findByPk(notification.usuario_id);
  if (!usuario || !usuario.ativo) {
    await notification.update({ status_email: "FALHOU" });
    console.error("Destinatário inativo ou inexistente para e-mail de notificação", {
      notificationId,
      usuarioId: notification.usuario_id,
    });
    return;
  }

  try {
    const { transporter: emailTransporter, from } = getTransporter();
    await emailTransporter.sendMail({
      from,
      to: usuario.email,
      subject: notification.titulo,
      text: notification.mensagem,
    });
  } catch (error) {
    await notification.update({ status_email: "FALHOU" });
    console.error("Falha ao enviar e-mail de notificação", {
      notificationId,
      error,
    });
    return;
  }

  await notification.update({
    status_email: "ENVIADO",
    email_enviado_em: new Date().toISOString(),
  });
}

export async function schedulePendingNotificationEmails() {
  if (!isEmailNotificacaoConfigurado()) return;

  const pending = await Notificacao.findAll({
    attributes: ["id"],
    where: { status_email: "PENDENTE" },
  });
  pending.forEach((notification) => scheduleNotificationEmail(notification.id));
}
