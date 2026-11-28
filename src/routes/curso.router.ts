import express from "express";
import {
    createNewCurso,
    getCurso,
    getCursos,
    updateExistingCurso
} from "../controllers/curso.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import { requireProfiles } from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.post(
  "/",
  requireProfiles("SECRETARIA", "COORDENACAO", "ADMIN"),
  createNewCurso
);
router.get("/", getCursos);
router.get("/:nome", getCurso);
router.put(
  "/:nome",
  requireProfiles("SECRETARIA", "COORDENACAO", "ADMIN"),
  updateExistingCurso
);

export default router;