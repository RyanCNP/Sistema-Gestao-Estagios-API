import express from "express";
import {
  createNewParecer,
  getParecer,
  getPareceres,
  getPareceresBySolicitacaoRoute,
} from "../controllers/parecer.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import {
  PERFIS_DOSSIE_E_ALUNO,
  PERFIS_OPERACIONAIS,
  requireProfiles,
  requireSolicitacaoAccess,
} from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/", requireProfiles(...PERFIS_OPERACIONAIS), getPareceres);
router.get(
  "/solicitacao/:solicitacaoId",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getPareceresBySolicitacaoRoute
);
router.get(
  "/:id",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getParecer
);
router.post(
  "/",
  requireProfiles("PROFESSOR", "COORDENACAO"),
  requireSolicitacaoAccess(),
  createNewParecer
);

export default router;
