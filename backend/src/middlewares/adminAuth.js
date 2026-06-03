// ARQUIVO DESCONTINUADO
// O adminAuth.js original usava CommonJS (require/module.exports) num projeto ES Module — crashava o servidor.
// Use protect + adminOnly do authMiddleware.js para proteger rotas admin.
//
// Exemplo:
//   import { protect, adminOnly } from "./authMiddleware.js";
//   router.get("/rota", protect, adminOnly, handler);
//
// Para criar um admin: cadastre um usuário normalmente e altere o campo role para "admin"
// diretamente no MongoDB Compass, ou crie um script de seed:
//
//   await User.findOneAndUpdate({ phone: "71999999999" }, { role: "admin" });

export default {};
