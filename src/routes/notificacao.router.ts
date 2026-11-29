import express from "express";
import {
  getMinhasNotificacoes,
  markNotificationAsRead,
} from "../controllers/notificacao.controller";
import { requireAuthentication } from "../middlewares/auth.middleware";

const router = express.Router();

router.use(requireAuthentication);
router.get("/", getMinhasNotificacoes);
router.patch("/:id/lida", markNotificationAsRead);

export default router;
