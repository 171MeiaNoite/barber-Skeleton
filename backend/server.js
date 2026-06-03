import dotenv from "dotenv";

import app from "./src/app.js";

import connectDB from "./src/config/db.js";

dotenv.config();

connectDB();

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {

  console.log(
    `Servidor Shok Barber rodando na porta ${PORT}`
  );

});