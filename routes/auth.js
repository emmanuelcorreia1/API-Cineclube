const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const Usuario = require("../models/Usuario");
const { JWT_SECRET } = require("../config/auth");

router.post("/cadastro", async (req, res) => {
  try {
    const dadosValidos = Usuario.validar(req.body);
    const novoUsuario = await Usuario.cadastrar(dadosValidos);

    res.status(201).json({
      mensagem: "Conta criada com sucesso! Agora faça login para receber o token.",
      usuario: Usuario.semSenha(novoUsuario),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/login", async (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) {
    return res.status(400).json({ error: "Informe o e-mail e a senha." });
  }

  try {
    const usuario = await Usuario.fazerLogin(email, senha);
    if (!usuario) {
      return res.status(401).json({ error: "E-mail ou senha incorretos." });
    }

    const payload = {
      id: usuario.id,
      email: usuario.email,
      role: usuario.perfil,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });

    res.status(200).json({
      mensagem: "Login realizado! Envie o token no cabeçalho Authorization: Bearer <token>.",
      token: token,
      usuario: Usuario.semSenha(usuario),
    });
  } catch (error) {
    res.status(500).json({ error: "Erro interno no servidor." });
  }
});

module.exports = router;
