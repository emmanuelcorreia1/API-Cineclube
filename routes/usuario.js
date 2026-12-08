const express = require("express");
const router = express.Router();
const Usuario = require("../models/Usuario");
const { authenticateToken, authorizeRole } = require("../middleware/auth");

router.get("/usuarios", [authenticateToken, authorizeRole("ADMINISTRADOR")], async (req, res) => {
  try {
    const usuarios = await Usuario.lerTodos();
    res.status(200).json(usuarios.map((u) => Usuario.semSenha(u)));
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar os usuários." });
  }
});

router.patch("/usuarios/:id", [authenticateToken, authorizeRole("ADMINISTRADOR")], async (req, res) => {
  try {
    const usuario = await Usuario.alterarPerfil(req.params.id, req.body.perfil);
    if (!usuario) {
      return res.status(404).json({ error: `Usuário de ID ${req.params.id} não encontrado!` });
    }

    res.status(200).json({
      mensagem: "Perfil alterado com sucesso!",
      usuario: Usuario.semSenha(usuario),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
