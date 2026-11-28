import express from "express";
import {
  createNewUsuario,
  getCurrentUsuario,
  getUsuario,
  getUsuarios,
  updateExistingUsuario,
} from "../controllers/usuario.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import { requireProfiles } from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/me", getCurrentUsuario);
router.get("/", requireProfiles("ADMIN"), getUsuarios);
router.get("/:id", requireProfiles("ADMIN"), getUsuario);
router.post("/", requireProfiles("ADMIN"), createNewUsuario);
router.patch("/:id", requireProfiles("ADMIN"), updateExistingUsuario);

export default router;
