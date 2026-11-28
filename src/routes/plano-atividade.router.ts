import express from "express";
import {
  createNewPlanoAtividade,
  getPlanoAtividade,
  getPlanoAtividadeBySolicitacaoRoute,
  getPlanosAtividade,
  updateExistingPlanoAtividade,
} from "../controllers/plano-atividade.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import {
  PERFIS_DOSSIE_E_ALUNO,
  PERFIS_OPERACIONAIS,
  requireProfiles,
  requireSolicitacaoAccess,
} from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/", requireProfiles(...PERFIS_OPERACIONAIS), getPlanosAtividade);
router.get(
  "/solicitacao/:solicitacaoId",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getPlanoAtividadeBySolicitacaoRoute
);
router.get(
  "/:id",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getPlanoAtividade
);
router.post(
  "/",
  requireProfiles("ALUNO"),
  requireSolicitacaoAccess({ allowStudentEdits: true }),
  createNewPlanoAtividade
);
router.patch(
  "/:id",
  requireProfiles("ALUNO"),
  requireSolicitacaoAccess({ allowStudentEdits: true }),
  updateExistingPlanoAtividade
);

export default router;
