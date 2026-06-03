import Service from "../models/Service.js";

export const getServices = async (req, res) => {
  try {
    const services = await Service.find({ active: true }).sort({ price: 1 });

    return res.json({
      message: "Serviços carregados com sucesso.",
      services,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erro ao carregar serviços.",
    });
  }
};

export const seedServices = async (req, res) => {
  try {
    const count = await Service.countDocuments();

    if (count > 0) {
      return res.json({
        message: "Serviços já cadastrados.",
      });
    }

    const services = await Service.insertMany([
      { name: "Corte Máquina", price: 25, duration: 40 },
      { name: "Corte Navalhado", price: 30, duration: 45 },
      { name: "Corte Máquina + Barba", price: 35, duration: 60 },
      { name: "Corte Navalhado + Barba", price: 40, duration: 60 },
      { name: "Corte Máquina + Pigmentação", price: 35, duration: 60 },
      { name: "Corte Navalhado + Pigmentação", price: 40, duration: 60 },
      { name: "Corte Máquina + Barba + Pigmentação", price: 45, duration: 75 },
      { name: "Corte Navalhado + Barba + Pigmentação", price: 50, duration: 75 },
      { name: "Pezinho", price: 7, duration: 15 },
      { name: "Barba", price: 10, duration: 25 },
      { name: "Nevou", price: 100, duration: 120 },
      { name: "Luzes", price: 40, duration: 90 },
      { name: "Reflexo", price: 80, duration: 120 },
    ]);

    return res.status(201).json({
      message: "Serviços cadastrados com sucesso.",
      services,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erro ao cadastrar serviços.",
    });
  }
};