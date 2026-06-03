import express from "express";
import { getServices, seedServices } from "../controllers/serviceController.js";

const router = express.Router();

router.get("/", getServices);
router.post("/seed", seedServices);

export default router;