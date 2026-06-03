import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const app = express();

app.use(cors());

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Shok Barber API rodando 🔥"
  });
});

app.use("/api/auth", authRoutes);

app.use("/api/dashboard", dashboardRoutes);

export default app;