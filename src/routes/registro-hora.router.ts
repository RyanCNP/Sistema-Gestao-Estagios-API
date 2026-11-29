import express from "express";
import {
  createNewRegistroHora,
  getRegistroHora,
  getRegistrosHora,
  getRegistrosHoraBySolicitacaoRoute,
  updateExistingRegistroHora,
} from "../controllers/registro-hora.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import {
  PERFIS_DOSSIE_E_ALUNO,
  PERFIS_OPERACIONAIS,
  requireProfiles,
  requireSolicitacaoAccess,
} from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/", requireProfiles(...PERFIS_OPERACIONAIS), getRegistrosHora);
router.get(
  "/solicitacao/:solicitacaoId",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getRegistrosHoraBySolicitacaoRoute
);
router.get(
  "/:id",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getRegistroHora
);
router.post(
  "/",
  requireProfiles("ALUNO"),
  requireSolicitacaoAccess({ allowExecutionTracking: true }),
  createNewRegistroHora
);
router.patch(
  "/:id",
  requireProfiles("ALUNO"),
  requireSolicitacaoAccess({ allowStudentEdits: true }),
  updateExistingRegistroHora
);

export default router;
