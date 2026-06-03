import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ======================
// REGISTER
// ======================

export const register = async (req, res) => {

  try {

    const { name, phone, cpf, password } = req.body;

    if (!name || !phone || !cpf || !password) {

      return res.status(400).json({
        error: "Preencha todos os campos",
      });

    }

    const userExists = await User.findOne({
      $or: [{ phone }, { cpf }]
    });

    if (userExists) {

      return res.status(400).json({
        error: "Usuário já cadastrado",
      });

    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({

      name,

      phone,

      cpf,

      password: hashedPassword,

    });

    res.status(201).json({

      message: "Usuário criado com sucesso 🔥",

      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        cpf: user.cpf,
      }

    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Erro no servidor",
    });

  }

};

// ======================
// LOGIN
// ======================

export const login = async (req, res) => {

  try {

    const { login, password } = req.body;

    if (!login || !password) {

      return res.status(400).json({
        error: "Preencha todos os campos",
      });

    }

    const user = await User.findOne({
      $or: [
        { cpf: login },
        { phone: login }
      ]
    });

    if (!user) {

      return res.status(400).json({
        error: "Usuário não encontrado",
      });

    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {

      return res.status(400).json({
        error: "Senha inválida",
      });

    }

    const token = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({

      message: "Login realizado 🔥",

      token,

      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        cpf: user.cpf,
      }

    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Erro no servidor",
    });

  }

};

// ======================
// GET ME
// ======================

export const getMe = async (req, res) => {

  try {

    const user = await User.findById(req.user.id)
      .select("-password");

    res.json(user);

  } catch (error) {

    res.status(500).json({
      error: "Erro no servidor",
    });

  }

};