import express from "express";
import {
  createNewAluno,
  getAluno,
  getAlunoByMatriculaRoute,
  getAlunos,
  updateExistingAluno,
} from "../controllers/aluno.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import {
  requireAlunoOwnership,
  requireProfiles,
} from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get(
  "/",
  requireProfiles("SECRETARIA", "PROFESSOR", "COORDENACAO"),
  getAlunos
);
router.get(
  "/matricula/:matricula",
  requireProfiles("SECRETARIA", "PROFESSOR", "COORDENACAO"),
  getAlunoByMatriculaRoute
);
router.get(
  "/:id",
  requireProfiles(
    "SECRETARIA",
    "PROFESSOR",
    "COORDENACAO",
    "DIRECAO",
    "ALUNO"
  ),
  requireAlunoOwnership,
  getAluno
);
router.post("/", requireProfiles("SECRETARIA"), createNewAluno);
router.patch("/:id", requireProfiles("SECRETARIA"), updateExistingAluno);

export default router;
