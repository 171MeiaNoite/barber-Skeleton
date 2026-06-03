// ADICIONADO: getAvailableSlots (rota pública para o frontend buscar horários livres)
import Appointment from "../models/Appointment.js";
import Service from "../models/Service.js";

const TIME_SLOTS = [
  "09:00","09:30","10:00","10:30",
  "11:00","11:30","12:00","12:30",
  "13:00","13:30","14:00","14:30",
  "15:00","15:30","16:00","16:30",
  "17:00","17:30","18:00",
];

// GET /api/appointments/available-slots?date=YYYY-MM-DD  (público)
export const getAvailableSlots = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: "Data obrigatória." });

    const today = new Date().toISOString().split("T")[0];
    if (date < today) {
      return res.status(400).json({ message: "Data não pode ser no passado." });
    }

    const booked = await Appointment.find({
      date,
      status: { $ne: "cancelled" },
    }).select("hour");

    const bookedHours = booked.map(a => a.hour);
    const available   = TIME_SLOTS.filter(s => !bookedHours.includes(s));

    res.json({ date, available, booked: bookedHours });
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar horários." });
  }
};

// POST /api/appointments  (requer login: protect)
export const createAppointment = async (req, res) => {
  try {
    const { name, phone, service, date, hour } = req.body;

    if (!name || !phone || !service || !date || !hour) {
      return res.status(400).json({
        message: "Nome, telefone, serviço, data e horário são obrigatórios.",
      });
    }

    if (!TIME_SLOTS.includes(hour)) {
      return res.status(400).json({ message: "Horário inválido." });
    }

    const today = new Date().toISOString().split("T")[0];
    if (date < today) {
      return res.status(400).json({ message: "Data não pode ser no passado." });
    }

    const serviceExists = await Service.findById(service);
    if (!serviceExists) {
      return res.status(404).json({ message: "Serviço não encontrado." });
    }

    const conflict = await Appointment.findOne({
      date,
      hour,
      status: { $ne: "cancelled" },
    });

    if (conflict) {
      return res.status(409).json({
        message: "Horário já ocupado. Escolha outro horário.",
      });
    }

    const appointment = await Appointment.create({
      user:          req.user._id,
      service,
      name,
      phone,
      date,
      hour,
      status:        "pending",
      paymentStatus: "pending",
    });

    const populated = await Appointment.findById(appointment._id)
      .populate("user",    "name phone cpf")
      .populate("service", "name price duration");

    res.status(201).json({
      message: "Agendamento criado com sucesso!",
      appointment: populated,
    });
  } catch (error) {
    console.error("Erro ao criar agendamento:", error);
    res.status(500).json({ message: "Erro interno ao criar agendamento." });
  }
};

// GET /api/appointments/me  (requer login: protect)
export const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ user: req.user._id })
      .populate("service", "name price duration")
      .sort({ date: 1, hour: 1 });

    res.json({ appointments });
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar agendamentos." });
  }
};

// GET /api/appointments  (requer login: protect + adminOnly)
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("user",    "name phone cpf")
      .populate("service", "name price duration")
      .sort({ date: 1, hour: 1 });

    res.json({ appointments });
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar agendamentos." });
  }
};
