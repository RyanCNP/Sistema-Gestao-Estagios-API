import express from "express";
import {
  createNewRelatorio,
  evaluateExistingRelatorio,
  getRelatorio,
  getRelatorios,
  getRelatoriosBySolicitacaoRoute,
  updateExistingRelatorio,
} from "../controllers/relatorio.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import {
  PERFIS_DOSSIE_E_ALUNO,
  PERFIS_OPERACIONAIS,
  requireProfiles,
  requireSolicitacaoAccess,
} from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/", requireProfiles(...PERFIS_OPERACIONAIS), getRelatorios);
router.get(
  "/solicitacao/:solicitacaoId",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getRelatoriosBySolicitacaoRoute
);
router.get(
  "/:id",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getRelatorio
);
router.post(
  "/",
  requireProfiles("ALUNO"),
  requireSolicitacaoAccess({ allowExecutionTracking: true }),
  createNewRelatorio
);
router.post(
  "/:id/avaliacao",
  requireProfiles("PROFESSOR"),
  requireSolicitacaoAccess(),
  evaluateExistingRelatorio
);
router.patch(
  "/:id",
  requireProfiles("ALUNO"),
  requireSolicitacaoAccess({ allowExecutionTracking: true }),
  updateExistingRelatorio
);

export default router;
