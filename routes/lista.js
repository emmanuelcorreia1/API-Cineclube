const express = require("express");
const router = express.Router();
const Lista = require("../models/Lista");
const Obra = require("../models/Obra");
const { authenticateToken } = require("../middleware/auth");

router.get("/listas", authenticateToken, async (req, res) => {
  try {
    const listas = await Lista.listarVisiveis(req.user);
    res.status(200).json(listas);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar as listas." });
  }
});

router.get("/listas/:id", authenticateToken, async (req, res) => {
  try {
    const lista = await Lista.buscarPorId(req.params.id);
    if (!lista) {
      return res.status(404).json({ error: `Lista de ID ${req.params.id} não encontrada!` });
    }
    if (!Lista.podeVer(lista, req.user)) {
      return res.status(403).json({ error: "Essa lista é privada." });
    }
    res.status(200).json(lista);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar a lista." });
  }
});

router.post("/listas", authenticateToken, async (req, res) => {
  try {
    const dadosValidos = Lista.validar(req.body);
    const novaLista = await Lista.salvarNovo({ ...dadosValidos, usuarioId: req.user.id });

    res.status(201).json({
      mensagem: "Lista criada com sucesso!",
      lista: novaLista,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.patch("/listas/:id", authenticateToken, async (req, res) => {
  try {
    const lista = await Lista.buscarPorId(req.params.id);
    if (!lista) {
      return res.status(404).json({ error: `Lista de ID ${req.params.id} não encontrada!` });
    }
    if (lista.usuarioId !== req.user.id) {
      return res.status(403).json({ error: "Só o dono pode alterar a lista." });
    }

    const { nome, compartilhada } = req.body;
    const listaAlterada = await Lista.alterar(lista, nome, compartilhada);
    res.status(200).json({
      mensagem: "Lista atualizada com sucesso!",
      lista: listaAlterada,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/listas/:id/itens", authenticateToken, async (req, res) => {
  try {
    const lista = await Lista.buscarPorId(req.params.id);
    if (!lista) {
      return res.status(404).json({ error: `Lista de ID ${req.params.id} não encontrada!` });
    }
    if (lista.usuarioId !== req.user.id) {
      return res.status(403).json({ error: "Só o dono pode alterar a lista." });
    }

    const obra = await Obra.buscarPorId(req.body.obraId);
    if (!obra) {
      return res.status(404).json({ error: "Obra não encontrada no catálogo." });
    }

    const novoItem = await Lista.adicionarObra(lista, obra.id);
    res.status(201).json({
      mensagem: `${obra.titulo} adicionada como "Quero assistir".`,
      item: novoItem,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.patch("/listas/:id/itens/:itemId", authenticateToken, async (req, res) => {
  try {
    const lista = await Lista.buscarPorId(req.params.id);
    if (!lista) {
      return res.status(404).json({ error: `Lista de ID ${req.params.id} não encontrada!` });
    }
    if (lista.usuarioId !== req.user.id) {
      return res.status(403).json({ error: "Só o dono pode alterar a lista." });
    }

    const item = await Lista.marcarAssistido(lista, req.params.itemId, req.body.assistido);
    if (!item) {
      return res.status(404).json({ error: `Item de ID ${req.params.itemId} não encontrado na lista!` });
    }

    res.status(200).json({
      mensagem: item.assistido ? "Marcado como \"Já assisti\"." : "Marcado como \"Quero assistir\".",
      item: item,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
