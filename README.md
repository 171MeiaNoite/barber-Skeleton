# ✂️ Shok Barber — Sistema de Agendamento

Sistema completo de agendamento para barbearia premium, com frontend em HTML/CSS/JS puro e backend em Node.js + Express + MongoDB.

---

## 📁 Estrutura de Pastas

```
shok-barber/
│
├── frontend/
│   ├── index.html          ← Página inicial (landing page)
│   ├── usuario.html        ← Wizard de agendamento (5 etapas)
│   ├── admin.html          ← Painel administrativo
│   ├── css/
│   │   └── style.css       ← Estilos globais (design premium P&B)
│   ├── js/
│   │   ├── main.js         ← Utilitários globais (toast, fetch, helpers)
│   │   ├── usuario.js      ← Lógica do wizard de agendamento
│   │   └── admin.js        ← Lógica do painel admin
│   └── assets/
│       └── logo.svg        ← Logo da Shok Barber (substitua pela logo real)
│
└── backend/
    ├── server.js           ← Entry point do servidor
    ├── package.json        ← Dependências e scripts
    ├── .env.example        ← Variáveis de ambiente de exemplo
    └── src/
        ├── app.js          ← Configuração do Express
        ├── config/
        │   └── db.js       ← Conexão com MongoDB
        ├── models/
        │   └── Appointment.js   ← Schema do agendamento
        ├── routes/
        │   ├── appointmentRoutes.js  ← Rotas públicas (agendar)
        │   ├── adminRoutes.js        ← Rotas protegidas (admin)
        │   └── paymentRoutes.js      ← Stub de pagamento
        ├── controllers/
        │   ├── appointmentController.js
        │   ├── adminController.js
        │   └── paymentController.js
        └── middlewares/
            └── adminAuth.js    ← Verificação de JWT
```

---

## 🚀 Como Instalar e Rodar

### Pré-requisitos
- Node.js >= 18
- MongoDB (local ou Atlas)
- Um editor de código (VS Code recomendado)

---

### 1. Clonar / extrair o projeto

```bash
# Se veio como .zip, extraia e entre na pasta:
cd shok-barber
```

---

### 2. Configurar o Backend

```bash
cd backend

# Instalar dependências
npm install

# Criar o arquivo .env baseado no exemplo
cp .env.example .env
```

Abra o arquivo `.env` e configure:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/shok-barber
JWT_SECRET=mude_para_uma_chave_secreta_forte_aqui
ADMIN_PASSWORD=suasenha123
NODE_ENV=development
```

---

### 3. Iniciar o Backend

```bash
# Modo produção
npm start

# Modo desenvolvimento (auto-restart)
npm run dev
```

Você deve ver:
```
  ✅ MongoDB conectado: localhost
  🚀 Servidor rodando na porta 3001
  📡 http://localhost:3001/api
```

---

### 4. Abrir o Frontend

**Opção A — Direto no navegador (mais simples):**
```bash
# Entre na pasta do frontend e abra o index.html no navegador
cd ../frontend
# Mac:
open index.html
# Windows:
start index.html
# Linux:
xdg-open index.html
```

**Opção B — Com Live Server (VS Code):**
1. Instale a extensão "Live Server"
2. Clique com botão direito em `index.html`
3. Selecione "Open with Live Server"

**Opção C — Com http-server (Node):**
```bash
npx http-server frontend -p 8080
# Acesse: http://localhost:8080
```

---

## 🔧 Configuração do Frontend

Por padrão, o frontend aponta para `http://localhost:3001/api`.

Para mudar o endereço da API, edite a primeira linha do arquivo `frontend/js/main.js`:

```js
const API_BASE = 'http://localhost:3001/api';
// Em produção: const API_BASE = 'https://seudominio.com/api';
```

---

## 🖼️ Logo Personalizada

Coloque o arquivo da logo da Shok Barber em:
```
frontend/assets/logo.png   ← (ou .svg, .webp)
```

Depois atualize todas as referências nos HTMLs:
```html
<!-- Mude de: -->
<img src="assets/logo.svg" ...>
<!-- Para: -->
<img src="assets/logo.png" ...>
```

---

## 🔐 Acesso Admin

URL: `http://localhost:8080/admin.html`

A senha é a que você definiu em `.env` → `ADMIN_PASSWORD`

Padrão de desenvolvimento: `admin123`

---

## 📡 Rotas da API

### Públicas (agendamento)

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/health` | Health check |
| GET | `/api/appointments/services` | Listar serviços |
| GET | `/api/appointments/available-slots?date=YYYY-MM-DD` | Horários disponíveis |
| POST | `/api/appointments` | Criar agendamento |

### Protegidas (admin — requer Bearer token)

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/admin/login` | Login do admin |
| GET | `/api/admin/appointments` | Listar agendamentos (com filtros) |
| GET | `/api/admin/stats` | Estatísticas |
| GET | `/api/admin/slots?date=YYYY-MM-DD` | Slots disponíveis (admin) |
| PUT | `/api/admin/appointments/:id` | Editar agendamento |
| PATCH | `/api/admin/appointments/:id/cancel` | Cancelar agendamento |

### Pagamento (stub para implementação futura)

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/payment/pix` | Iniciar pagamento PIX |
| POST | `/api/payment/mercadopago` | Iniciar pagamento MP |
| POST | `/api/payment/stripe` | Iniciar pagamento Stripe |
| POST | `/api/payment/webhook` | Receber notificações |

---

## 💳 Pagamento (Implementação Futura)

O projeto já tem a estrutura pronta para pagamento. Para ativar:

### Mercado Pago
```bash
cd backend
npm install mercadopago
```
Configure no `.env`:
```
MERCADOPAGO_ACCESS_TOKEN=seu_token_aqui
```
Depois implemente a lógica em `src/controllers/paymentController.js`.

### Stripe
```bash
npm install stripe
```
Configure:
```
STRIPE_SECRET_KEY=sk_...
STRIPE_PUBLISHABLE_KEY=pk_...
```

### PIX
Configure sua chave PIX no `.env`:
```
PIX_KEY=seu.email@pix.com
```
Integre com Gerencianet, PagSeguro ou outro gateway.

---

## 🌐 Deploy em Produção

### Backend (Railway / Render / VPS)
1. Configure as variáveis de ambiente no painel do serviço
2. Use MongoDB Atlas para o banco em produção
3. `npm start` como comando de inicialização

### Frontend (Netlify / Vercel / Servidor Nginx)
1. Suba a pasta `frontend/` 
2. Atualize `API_BASE` em `main.js` para a URL de produção do backend
3. Configure CORS no backend para o domínio do frontend

---

## 📱 Funcionalidades

### Usuário
- ✅ Ver todos os serviços com preço e duração
- ✅ Wizard de 5 etapas intuitivo
- ✅ Seleção de data com validação
- ✅ Horários disponíveis em tempo real
- ✅ Formulário com máscara de WhatsApp
- ✅ Tela de confirmação visual

### Admin
- ✅ Login seguro com JWT
- ✅ Dashboard com estatísticas
- ✅ Listagem de todos os agendamentos
- ✅ Filtros por data, status e busca
- ✅ Editar data, horário, serviço e status
- ✅ Cancelar agendamento
- ✅ Marcar como concluído
- ✅ Auto-refresh a cada 60 segundos
- ✅ Badges de status coloridos

---

## 🎨 Identidade Visual

- **Paleta:** Preto e branco — `#080808` (fundo) / `#f2ede8` (texto)
- **Tipografia:** Bebas Neue (display) + Cormorant Garamond (headings) + DM Sans (body)
- **Efeito:** Grain texture sutil, animações suaves, glassmorphism no navbar
- **Responsivo:** Mobile-first, breakpoints em 480px, 768px, 1024px

---

## 🛠️ Tecnologias

| Camada | Tecnologia |
|--------|-----------|
| Frontend | HTML5, CSS3, JavaScript ES6+ |
| Backend | Node.js 18+, Express 4 |
| Banco de dados | MongoDB + Mongoose |
| Autenticação | JWT (jsonwebtoken) |
| Fontes | Google Fonts (Bebas Neue, Cormorant Garamond, DM Sans) |

---

## 👨‍💻 Desenvolvimento

```bash
# Instalar dependências e iniciar em modo dev
cd backend && npm install && npm run dev
```

Sugestão: use o [MongoDB Compass](https://www.mongodb.com/products/compass) para visualizar os dados localmente.

---

*Shok Barber © 2024 — Todos os direitos reservados*
"# barber-Skeleton" 
