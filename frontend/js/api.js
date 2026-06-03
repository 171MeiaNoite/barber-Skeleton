const API_URL = "http://localhost:3001/api";

// ─────────────────────────────────────────────
// Serviços
// ─────────────────────────────────────────────

export async function getServices() {

  const res = await fetch(
    `${API_URL}/appointments/services`
  );

  if (!res.ok) {
    throw new Error("Erro ao buscar serviços");
  }

  return res.json();
}

// ─────────────────────────────────────────────
// Horários disponíveis
// ─────────────────────────────────────────────

export async function getAvailableSlots(date) {

  const res = await fetch(
    `${API_URL}/appointments/available-slots?date=${date}`
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message);
  }

  return data;
}

// ─────────────────────────────────────────────
// Criar agendamento
// ─────────────────────────────────────────────

export async function createAppointment(data) {

  const res = await fetch(
    `${API_URL}/appointments`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(data),
    }
  );

  const result = await res.json();

  if (!res.ok) {
    throw new Error(result.message);
  }

  return result;
}