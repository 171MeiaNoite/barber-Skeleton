// CORRIGIDO: CommonJS → ES Module
// CORRIGIDO: status inglês (pending/confirmed/completed/cancelled)
// CORRIGIDO: campo 'hour' (não 'time') e 'name'/'phone' (não clientName/clientWhatsApp)
// CORRIGIDO: populate de user e service
// REMOVIDO: login separado por senha — use POST /api/auth/login com role=admin

import Appointment from "../models/Appointment.js";

const TIME_SLOTS = [
  "09:00","09:30","10:00","10:30",
  "11:00","11:30","12:00","12:30",
  "13:00","13:30","14:00","14:30",
  "15:00","15:30","16:00","16:30",
  "17:00","17:30","18:00",
];

// GET /api/admin/appointments
export const getAllAppointments = async (req, res) => {
  try {
    const { date, status, search } = req.query;
    const filter = {};

    if (date) filter.date = date;
    if (status && status !== "all") filter.status = status;
    if (search) {
      filter.$or = [
        { name:  { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const appointments = await Appointment.find(filter)
      .populate("user",    "name phone cpf")
      .populate("service", "name price duration")
      .sort({ date: 1, hour: 1 })
      .lean();

    const stats = {
      total:     appointments.length,
      pending:   appointments.filter(a => a.status === "pending").length,
      confirmed: appointments.filter(a => a.status === "confirmed").length,
      completed: appointments.filter(a => a.status === "completed").length,
      cancelled: appointments.filter(a => a.status === "cancelled").length,
    };

    res.json({ appointments, stats });
  } catch (error) {
    console.error("Erro ao buscar agendamentos:", error);
    res.status(500).json({ message: "Erro ao buscar agendamentos." });
  }
};

// GET /api/admin/stats
export const getStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const [total, hoje, pending, confirmed] = await Promise.all([
      Appointment.countDocuments({ status: { $ne: "cancelled" } }),
      Appointment.countDocuments({ date: today, status: { $ne: "cancelled" } }),
      Appointment.countDocuments({ status: "pending" }),
      Appointment.countDocuments({ status: "confirmed" }),
    ]);

    res.json({ total, hoje, pending, confirmed });
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar estatísticas." });
  }
};

// GET /api/admin/slots?date=YYYY-MM-DD
export const getAdminSlots = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: "Data obrigatória." });

    const booked = await Appointment.find({
      date,
      status: { $ne: "cancelled" },
    }).select("hour _id");

    const bookedHours = booked.map(a => a.hour);
    const available   = TIME_SLOTS.filter(s => !bookedHours.includes(s));

    res.json({ date, allSlots: TIME_SLOTS, available, booked: bookedHours });
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar slots." });
  }
};

// PUT /api/admin/appointments/:id
export const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, hour, status, serviceId } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: "Agendamento não encontrado." });
    }

    const newDate = date || appointment.date;
    const newHour = hour || appointment.hour;

    const changing = (date && date !== appointment.date) || (hour && hour !== appointment.hour);
    if (changing) {
      if (hour && !TIME_SLOTS.includes(hour)) {
        return res.status(400).json({ message: "Horário inválido." });
      }

      const conflict = await Appointment.findOne({
        date: newDate,
        hour: newHour,
        status: { $ne: "cancelled" },
        _id: { $ne: id },
      });

      if (conflict) {
        return res.status(409).json({ message: "Conflito: horário já ocupado nesta data." });
      }
    }

    const validStatuses = ["pending", "confirmed", "completed", "cancelled"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Status inválido." });
    }

    if (date)      appointment.date    = date;
    if (hour)      appointment.hour    = hour;
    if (status)    appointment.status  = status;
    if (serviceId) appointment.service = serviceId;

    await appointment.save();

    const updated = await Appointment.findById(id)
      .populate("user",    "name phone cpf")
      .populate("service", "name price duration");

    res.json({ message: "Agendamento atualizado.", appointment: updated });
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "ID inválido." });
    console.error("Erro ao atualizar:", error);
    res.status(500).json({ message: "Erro ao atualizar agendamento." });
  }
};

// PATCH /api/admin/appointments/:id/cancel
export const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status: "cancelled" },
      { new: true }
    ).populate("user", "name phone").populate("service", "name");

    if (!appointment) {
      return res.status(404).json({ message: "Agendamento não encontrado." });
    }

    res.json({ message: "Agendamento cancelado.", appointment });
  } catch (error) {
    if (error.name === "CastError") return res.status(400).json({ message: "ID inválido." });
    res.status(500).json({ message: "Erro ao cancelar agendamento." });
  }
};
