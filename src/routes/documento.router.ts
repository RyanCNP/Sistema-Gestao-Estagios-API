import express from "express";
import {
  downloadDocumento,
  getDocumento,
  getDocumentos,
  getDocumentosBySolicitacaoRoute,
  reviewDocumento,
  uploadDocumento,
} from "../controllers/documento.controller";
import { uploadPdfDocumento } from "../middlewares/documento-upload.middleware";
import { requireAuthentication } from "../middlewares/auth.middleware";
import {
  PERFIS_DOSSIE_E_ALUNO,
  PERFIS_OPERACIONAIS,
  requireProfiles,
  requireSolicitacaoAccess,
} from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/", requireProfiles(...PERFIS_OPERACIONAIS), getDocumentos);
router.post(
  "/solicitacao/:solicitacaoId",
  requireProfiles("ALUNO"),
  requireSolicitacaoAccess({ allowDocumentUpload: true }),
  uploadPdfDocumento,
  uploadDocumento
);
router.get(
  "/solicitacao/:solicitacaoId",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getDocumentosBySolicitacaoRoute
);
router.post(
  "/:id/avaliacoes",
  requireProfiles("SECRETARIA"),
  requireSolicitacaoAccess(),
  reviewDocumento
);
router.get(
  "/:id/arquivo",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  downloadDocumento
);
router.get(
  "/:id",
  requireProfiles(...PERFIS_DOSSIE_E_ALUNO),
  requireSolicitacaoAccess(),
  getDocumento
);

export default router;
