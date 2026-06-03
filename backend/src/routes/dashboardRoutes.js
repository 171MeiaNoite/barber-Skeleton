import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    status: "Dashboard funcionando 🔥"
  });
});

export default router;