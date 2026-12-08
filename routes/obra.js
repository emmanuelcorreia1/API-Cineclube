const express = require("express");
const router = express.Router();
const Obra = require("../models/Obra");
const Sessao = require("../models/Sessao");
const { authenticateToken, authorizeRole } = require("../middleware/auth");

router.get("/obras", authenticateToken, async (req, res) => {
  try {
    const obras = await Obra.buscarPorTitulo(req.query.titulo);
    if (obras.length === 0) {
      return res.status(404).json({ error: "Nenhuma obra encontrada." });
    }
    res.status(200).json(obras);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar as obras." });
  }
});

router.get("/obras/:id", authenticateToken, async (req, res) => {
  try {
    const obra = await Obra.buscarPorId(req.params.id);
    if (!obra) {
      return res.status(404).json({ error: `Obra de ID ${req.params.id} não encontrada!` });
    }

    const mediaNotas = await Obra.calcularMediaNotas(obra.id);
    res.status(200).json({ ...obra, mediaNotas: mediaNotas });
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar a obra." });
  }
});

router.post("/obras", authenticateToken, async (req, res) => {
  try {
    const dadosValidos = Obra.validar(req.body);

    const obraExistente = await Obra.buscarExistente(dadosValidos.titulo, dadosValidos.ano);
    if (obraExistente) {
      return res.status(400).json({
        error: "Essa obra já está no catálogo.",
        obra: obraExistente,
      });
    }

    const novaObra = await Obra.salvarNovo(dadosValidos);
    res.status(201).json({
      mensagem: "Obra cadastrada com sucesso!",
      obra: novaObra,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/obras/:id", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const dadosValidos = Obra.validar(req.body);
    const obraEditada = await Obra.atualizar(req.params.id, dadosValidos);
    if (!obraEditada) {
      return res.status(404).json({ error: `Obra de ID ${req.params.id} não encontrada!` });
    }

    res.status(200).json({
      mensagem: "Obra atualizada com sucesso!",
      obra: obraEditada,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/obras/:id", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    if (await Sessao.temObraPublicada(req.params.id)) {
      return res.status(400).json({ error: "Essa obra foi escolhida em uma sessão publicada e não pode ser excluída." });
    }

    const excluiu = await Obra.excluir(req.params.id);
    if (!excluiu) {
      return res.status(404).json({ error: `Obra de ID ${req.params.id} não encontrada!` });
    }

    res.status(200).json({ mensagem: "Obra excluída com sucesso!" });
  } catch (error) {
    res.status(500).json({ error: "Erro ao excluir a obra." });
  }
});

module.exports = router;
