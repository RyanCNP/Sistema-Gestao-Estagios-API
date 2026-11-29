import type { Request, Response } from "express";
import { ApiError } from "../errors/ApiError.error";
import { HttpCode } from "../enums/HttpCode.enum";
import { Notificacao } from "../models/Notificacao.model";
import { toPublicNotification } from "../services/notificacao.service";
import {
  parseIdParam,
  requireAuthenticatedUser,
} from "./controller.utils";

export async function getMinhasNotificacoes(req: Request, res: Response) {
  const usuario = requireAuthenticatedUser(req);
  const [notificacoes, naoLidas] = await Promise.all([
    Notificacao.findAll({
      where: { usuario_id: usuario.id },
      order: [["criada_em", "DESC"], ["id", "DESC"]],
      limit: 50,
    }),
    Notificacao.count({
      where: { usuario_id: usuario.id, lida_em: null },
    }),
  ]);

  res.status(200).json({
    notificacoes: notificacoes.map(toPublicNotification),
    nao_lidas: naoLidas,
  });
}

export async function markNotificationAsRead(req: Request, res: Response) {
  const usuario = requireAuthenticatedUser(req);
  const notificacao = await Notificacao.findOne({
    where: {
      id: parseIdParam(req.params.id),
      usuario_id: usuario.id,
    },
  });

  if (!notificacao) {
    throw new ApiError("Notificação não encontrada", HttpCode.NotFound);
  }

  if (!notificacao.lida_em) {
    await notificacao.update({ lida_em: new Date().toISOString() });
  }

  res.status(200).json(toPublicNotification(notificacao));
}
