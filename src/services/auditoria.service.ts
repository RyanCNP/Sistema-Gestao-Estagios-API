import type { Transaction } from "sequelize";
import type { AuditoriaCreationAttributes } from "../interfaces/auditoria.interface";
import type { PerfilUsuario } from "../interfaces/domain.types";
import { Auditoria } from "../models/Auditoria.model";
import { Usuario } from "../models/Usuario.model";

type AuditActor = { id: number; perfil: PerfilUsuario };

type AuditRecord = {
  actor: AuditActor;
  action: string;
  entity: string;
  entityId?: number | null;
  before?: unknown;
  after?: unknown;
  reason?: string | null;
};

const serialize = (value: unknown): string | null => {
  if (value === undefined || value === null) return null;
  return JSON.stringify(value);
};

export async function registrarAuditoria(
  record: AuditRecord,
  transaction?: Transaction
) {
  const attributes: AuditoriaCreationAttributes = {
    ator_id: record.actor.id,
    ator_perfil: record.actor.perfil,
    acao: record.action,
    entidade: record.entity,
    entidade_id: record.entityId ?? null,
    dados_anteriores: serialize(record.before),
    dados_novos: serialize(record.after),
    motivo: record.reason ?? null,
    data_hora: new Date().toISOString(),
  };
  return Auditoria.create(attributes, transaction ? { transaction } : undefined);
}

export async function listarAuditorias(limit = 100) {
  return Auditoria.findAll({
    order: [["id", "DESC"]],
    limit,
    include: [
      {
        model: Usuario,
        as: "ator",
        attributes: ["id", "nome", "perfil"],
      },
    ],
  });
}
