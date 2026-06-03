// CORRIGIDO: CommonJS → ES Module
// CORRIGIDO: campo paymentStatus (flat no model, não objeto aninhado)
import Appointment from "../models/Appointment.js";

export const initPixPayment = async (req, res) => {
  res.json({
    status: "not_implemented",
    message: "Pagamento via PIX em breve.",
    pixKey: process.env.PIX_KEY || null,
  });
};

export const initMercadoPagoPayment = async (req, res) => {
  res.json({
    status: "not_implemented",
    message: "Pagamento via Mercado Pago em breve.",
  });
};

export const initStripePayment = async (req, res) => {
  res.json({
    status: "not_implemented",
    message: "Pagamento via Stripe em breve.",
  });
};

export const webhookHandler = async (req, res) => {
  try {
    const { provider, event, data } = req.body;
    console.log(`Webhook recebido [${provider}]:`, event);

    // CORRIGIDO: paymentStatus é campo direto (não 'payment.status')
    if (data?.appointmentId && event === "payment.approved") {
      await Appointment.findByIdAndUpdate(data.appointmentId, {
        paymentStatus: "paid",
        status: "confirmed",
      });
    }

    res.json({ received: true });
  } catch (error) {
    console.error("Erro no webhook:", error);
    res.status(500).json({ received: true, processed: false });
  }
};
