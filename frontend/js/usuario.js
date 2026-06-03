const API_URL = "http://localhost:3001/api";

const token = localStorage.getItem("shok_token");
const userRaw = localStorage.getItem("shok_user");

if (!token || !userRaw) {
  window.location.href = "./login.html";
}

const user = JSON.parse(userRaw);

const welcomeUser = document.getElementById("welcomeUser");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const serviceSelect = document.getElementById("service");
const appointmentForm = document.getElementById("appointmentForm");
const messageEl = document.getElementById("message");

if (welcomeUser) {
  welcomeUser.textContent = `Olá ${user.name} 👋`;
}

if (nameInput) {
  nameInput.value = user.name || "";
}

if (phoneInput) {
  phoneInput.value = user.phone || "";
}

function showMessage(text, type = "info") {
  if (!messageEl) return;

  messageEl.textContent = text;
  messageEl.className = type;
}

async function loadServices() {
  try {
    serviceSelect.innerHTML = `<option value="">Carregando serviços...</option>`;

    const response = await fetch(`${API_URL}/services`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erro ao carregar serviços.");
    }

    serviceSelect.innerHTML = `<option value="">Escolha um serviço</option>`;

    if (!data.services || data.services.length === 0) {
      serviceSelect.innerHTML = `<option value="">Nenhum serviço cadastrado</option>`;
      return;
    }

    data.services.forEach((service) => {
      const option = document.createElement("option");

      option.value = service._id;
      option.dataset.price = service.price;
      option.dataset.duration = service.duration;

      option.textContent = `${service.name} — R$${service.price}`;

      serviceSelect.appendChild(option);
    });
  } catch (error) {
    console.error("Erro ao carregar serviços:", error);
    serviceSelect.innerHTML = `<option value="">Erro ao carregar serviços</option>`;
    alert("Erro ao carregar serviços.");
  }
}

if (appointmentForm) {
  appointmentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const service = serviceSelect.value;
    const date = document.getElementById("date").value;
    const hour = document.getElementById("hour").value;

    if (!name || !phone || !service || !date || !hour) {
      showMessage("Preencha todos os campos.", "error");
      return;
    }

    try {
      showMessage("Criando agendamento...", "loading");

      const response = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          phone,
          service,
          date,
          hour,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage(data.message || "Erro ao agendar horário.", "error");
        return;
      }

      showMessage("Horário agendado com sucesso 🔥", "success");
      appointmentForm.reset();

      nameInput.value = user.name || "";
      phoneInput.value = user.phone || "";

      await loadServices();
    } catch (error) {
      console.error("Erro ao agendar:", error);
      showMessage("Erro ao conectar com o servidor.", "error");
    }
  });
}

function logout() {
  localStorage.removeItem("shok_token");
  localStorage.removeItem("shok_user");
  window.location.href = "./login.html";
}

loadServices();