import express from "express";
import { getAuditorias } from "../controllers/auditoria.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import { requireProfiles } from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/", requireProfiles("ADMIN"), getAuditorias);

export default router;
