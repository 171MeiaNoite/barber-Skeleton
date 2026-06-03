// ADICIONADO: rota pública /available-slots para o frontend buscar horários livres
import express from "express";
import {
  getAvailableSlots,
  createAppointment,
  getMyAppointments,
  getAllAppointments,
} from "../controllers/appointmentController.js";
import { protect, adminOnly } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/available-slots", getAvailableSlots);       // pública
router.post("/",               protect, createAppointment);
router.get("/me",              protect, getMyAppointments);
router.get("/",                protect, adminOnly, getAllAppointments);

export default router;
