import express from "express";
import {
  createNewSolicitacao,
  getSolicitacao,
  getSolicitacoes,
  getSolicitacoesByAlunoRoute,
  getSolicitacoesDaDirecao,
  transitionExistingSolicitacao,
  updateExistingSolicitacao,
  updateSeguroSolicitacaoRoute,
} from "../controllers/solicitacao.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import {
  PERFIS_DOSSIE_E_ALUNO,
  PERFIS_OPERACIONAIS,
  requireAlunoOnSolicitacaoList,
  requireProfiles,
  requireSolicitacaoAccess,
} from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/", requireProfiles(...PERFIS_OPERACIONAIS), getSolicitacoes);
router.get(
  "/direcao",
  requireProfiles("DIRECAO"),
  getSolicitacoesDaDirecao
);
router.get(
  "/aluno/:alunoId",
  requireProfiles(...PERFIS_OPERACIONAIS, "ALUNO"),
  requireAlunoOnSolicitacaoList,
  getSolicitacoesByAlunoRoute
);
router.get(
  "/:id",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getSolicitacao
);
router.post(
  "/:id/transicoes",
  requireProfiles(
    "ALUNO",
    "SECRETARIA",
    "PROFESSOR",
    "COORDENACAO",
    "DIRECAO"
  ),
  requireSolicitacaoAccess(),
  transitionExistingSolicitacao
);
router.post("/", requireProfiles("ALUNO"), createNewSolicitacao);
router.patch(
  "/:id/seguro",
  requireProfiles("SECRETARIA"),
  requireSolicitacaoAccess(),
  updateSeguroSolicitacaoRoute
);
router.patch(
  "/:id",
  requireProfiles("ALUNO"),
  requireSolicitacaoAccess({ allowStudentEdits: true }),
  updateExistingSolicitacao
);

export default router;
