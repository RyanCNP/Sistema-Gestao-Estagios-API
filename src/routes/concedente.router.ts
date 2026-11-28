import express from "express";
import {
  createNewConcedente,
  getConcedente,
  getConcedenteByIdentificadorRoute,
  getConcedentes,
  updateExistingConcedente,
} from "../controllers/concedente.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";
import { requireProfiles } from "../middlewares/authorization.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/", getConcedentes);
router.get("/identificador/:identificador", getConcedenteByIdentificadorRoute);
router.get("/:id", getConcedente);
router.post("/", requireProfiles("SECRETARIA", "ADMIN"), createNewConcedente);
router.patch(
  "/:id",
  requireProfiles("SECRETARIA", "ADMIN"),
  updateExistingConcedente
);

export default router;
