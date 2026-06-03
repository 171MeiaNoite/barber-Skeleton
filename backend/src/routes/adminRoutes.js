// CORRIGIDO: era apenas um stub retornando mensagem
// Agora conecta ao adminController com protect + adminOnly
import express from "express";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";
import {
  getAllAppointments,
  getStats,
  getAdminSlots,
  updateAppointment,
  cancelAppointment,
} from "../controllers/adminController.js";

const router = express.Router();

// Todas as rotas admin requerem token válido + role=admin
router.use(protect, adminOnly);

router.get("/appointments",          getAllAppointments);
router.get("/stats",                 getStats);
router.get("/slots",                 getAdminSlots);
router.put("/appointments/:id",      updateAppointment);
router.patch("/appointments/:id/cancel", cancelAppointment);

export default router;
