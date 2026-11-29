import express from "express";
import { getAssinaturasBySolicitacaoRoute } from "../controllers/assinatura-solicitacao.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import {
  PERFIS_DOSSIE_E_ALUNO,
  requireProfiles,
  requireSolicitacaoAccess,
} from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get(
  "/solicitacao/:solicitacaoId",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getAssinaturasBySolicitacaoRoute
);

export default router;
