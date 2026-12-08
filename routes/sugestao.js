const express = require("express");
const router = express.Router();
const Sugestao = require("../models/Sugestao");
const Obra = require("../models/Obra");
const { authenticateToken, authorizeRole } = require("../middleware/auth");

router.post("/sugestoes", authenticateToken, async (req, res) => {
  try {
    const obra = await Obra.buscarPorId(req.body.obraId);
    if (!obra) {
      return res.status(404).json({ error: "Obra não encontrada. Cadastre a obra antes em POST /api/obras." });
    }

    const dadosValidos = Sugestao.validar(req.body);
    const novaSugestao = await Sugestao.salvarNovo({
      ...dadosValidos,
      usuarioId: req.user.id,
      obraId: obra.id,
    });

    res.status(201).json({
      mensagem: "Sugestão enviada para a curadoria!",
      sugestao: novaSugestao,
      obra: { titulo: obra.titulo, duracao: obra.duracao, possuiLegenda: obra.possuiLegenda },
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/sugestoes", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const sugestoes = await Sugestao.listar(req.query.status, req.query.tema);
    res.status(200).json(sugestoes);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar as sugestões." });
  }
});

router.patch("/sugestoes/:id/adiar", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const sugestao = await Sugestao.buscarPorId(req.params.id);
    if (!sugestao) {
      return res.status(404).json({ error: `Sugestão de ID ${req.params.id} não encontrada!` });
    }

    const sugestaoAdiada = await Sugestao.adiar(sugestao, req.body.motivo);
    res.status(200).json({
      mensagem: "Sugestão adiada. Ela fica guardada para outra sessão.",
      sugestao: sugestaoAdiada,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.patch("/sugestoes/:id/reativar", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const sugestao = await Sugestao.buscarPorId(req.params.id);
    if (!sugestao) {
      return res.status(404).json({ error: `Sugestão de ID ${req.params.id} não encontrada!` });
    }

    const sugestaoReativada = await Sugestao.reativar(sugestao);
    res.status(200).json({
      mensagem: "Sugestão reativada! Ela pode ser candidata em outra sessão.",
      sugestao: sugestaoReativada,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
