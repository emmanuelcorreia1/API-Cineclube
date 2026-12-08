const express = require("express");
const router = express.Router();
const Avaliacao = require("../models/Avaliacao");
const Obra = require("../models/Obra");
const Lista = require("../models/Lista");
const { authenticateToken } = require("../middleware/auth");

router.get("/obras/:id/avaliacoes", authenticateToken, async (req, res) => {
  try {
    const obra = await Obra.buscarPorId(req.params.id);
    if (!obra) {
      return res.status(404).json({ error: `Obra de ID ${req.params.id} não encontrada!` });
    }

    const avaliacoes = await Avaliacao.buscarPorObra(obra.id);
    res.status(200).json(avaliacoes.map((a) => Avaliacao.ocultarSpoiler(a)));
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar as avaliações." });
  }
});

router.post("/obras/:id/avaliacoes", authenticateToken, async (req, res) => {
  try {
    const obra = await Obra.buscarPorId(req.params.id);
    if (!obra) {
      return res.status(404).json({ error: `Obra de ID ${req.params.id} não encontrada!` });
    }

    const dadosValidos = Avaliacao.validar(req.body);
    const avaliacao = await Avaliacao.registrar(req.user.id, obra.id, dadosValidos);
    await Lista.marcarAssistidoNasListas(req.user.id, obra.id);

    res.status(201).json({
      mensagem: "Avaliação salva com sucesso!",
      avaliacao: avaliacao,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/avaliacoes/:id", authenticateToken, async (req, res) => {
  try {
    const avaliacao = await Avaliacao.buscarPorId(req.params.id);
    if (!avaliacao) {
      return res.status(404).json({ error: `Avaliação de ID ${req.params.id} não encontrada!` });
    }
    res.status(200).json(avaliacao);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar a avaliação." });
  }
});

module.exports = router;
