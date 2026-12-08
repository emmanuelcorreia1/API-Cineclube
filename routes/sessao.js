const express = require("express");
const router = express.Router();
const Sessao = require("../models/Sessao");
const Sugestao = require("../models/Sugestao");
const Obra = require("../models/Obra");
const Lista = require("../models/Lista");
const { authenticateToken, authorizeRole } = require("../middleware/auth");

async function sessaoComObra(sessao) {
  const obra = await Obra.buscarPorId(sessao.obraId);
  return { ...sessao, obra: obra ? obra.titulo : null };
}

router.get("/sessoes", authenticateToken, async (req, res) => {
  try {
    const sessoes = req.user.role === "PARTICIPANTE" ? await Sessao.listarPublicadas() : await Sessao.lerTodos();

    const resposta = [];
    for (const sessao of sessoes) {
      resposta.push(await sessaoComObra(sessao));
    }
    res.status(200).json(resposta);
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar as sessões." });
  }
});

router.get("/sessoes/:id", authenticateToken, async (req, res) => {
  try {
    const sessao = await Sessao.buscarPorId(req.params.id);
    if (!sessao || (!sessao.publicada && req.user.role === "PARTICIPANTE")) {
      return res.status(404).json({ error: `Sessão de ID ${req.params.id} não encontrada!` });
    }
    res.status(200).json(await sessaoComObra(sessao));
  } catch (error) {
    res.status(500).json({ error: "Erro ao buscar a sessão." });
  }
});

router.post("/sessoes", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const dadosValidos = Sessao.validar(req.body);
    const novaSessao = await Sessao.salvarNovo(dadosValidos);

    res.status(201).json({
      mensagem: "Sessão cadastrada com sucesso!",
      sessao: novaSessao,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post("/sessoes/:id/candidatas", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const sessao = await Sessao.buscarPorId(req.params.id);
    if (!sessao) {
      return res.status(404).json({ error: `Sessão de ID ${req.params.id} não encontrada!` });
    }

    const sugestao = await Sugestao.buscarPorId(req.body.sugestaoId);
    if (!sugestao) {
      return res.status(404).json({ error: "Sugestão não encontrada!" });
    }

    const candidata = await Sugestao.tornarCandidata(sugestao, sessao.id);
    res.status(201).json({
      mensagem: "Sugestão vinculada como candidata!",
      sugestao: candidata,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.patch("/sessoes/:id/debate", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const sessao = await Sessao.buscarPorId(req.params.id);
    if (!sessao) {
      return res.status(404).json({ error: `Sessão de ID ${req.params.id} não encontrada!` });
    }

    const sessaoAlterada = await Sessao.alterarTempoDebate(sessao, req.body.tempoDebate);
    res.status(200).json({
      mensagem: "Tempo de debate alterado!",
      tempoParaFilme: Sessao.calcularTempoParaFilme(sessaoAlterada),
      sessao: sessaoAlterada,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/sessoes/:id/comparacao", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const sessao = await Sessao.buscarPorId(req.params.id);
    if (!sessao) {
      return res.status(404).json({ error: `Sessão de ID ${req.params.id} não encontrada!` });
    }

    let tempoDebate = sessao.tempoDebate;
    if (req.query.debate !== undefined) {
      tempoDebate = Number(req.query.debate);
      Sessao.validarTempoDebate(sessao.tempoTotal, tempoDebate);
    }
    const simulacao = { ...sessao, tempoDebate: tempoDebate };
    const tempoParaFilme = Sessao.calcularTempoParaFilme(simulacao);

    const sugestoes = await Sessao.listarCandidatas(sessao);
    if (sugestoes.length === 0) {
      return res.status(400).json({ error: "Essa sessão ainda não tem candidatas." });
    }

    const candidatas = [];
    for (const sugestao of sugestoes) {
      const obra = await Obra.buscarPorId(sugestao.obraId);
      if (!obra) {
        continue;
      }

      const diferenca = tempoParaFilme - obra.duracao; // positivo sobra, negativo falta
      const cabe = Sessao.cabeNaSessao(simulacao, obra);
      const interesse = await Lista.contarInteresse(obra.id);

      candidatas.push({
        sugestaoId: sugestao.id,
        obraId: obra.id,
        obra: obra.titulo,
        duracao: obra.duracao,
        cabe: cabe,
        diferenca: diferenca,
        situacao: cabe ? `Cabe (sobram ${diferenca} min)` : `Não cabe (faltam ${-diferenca} min)`,
        possuiLegenda: obra.possuiLegenda,
        aviso: obra.possuiLegenda ? "" : "Sem legenda",
        mediaNotas: await Obra.calcularMediaNotas(obra.id),
        queremAssistir: interesse.queremAssistir,
        jaAssistiram: interesse.jaAssistiram,
        justificativaDaSugestao: sugestao.justificativa,
        status: sugestao.status,
      });
    }

    res.status(200).json({
      sessao: sessao.id,
      tema: sessao.tema,
      tempoTotal: sessao.tempoTotal,
      tempoDebate: tempoDebate,
      tempoParaFilme: tempoParaFilme,
      observacao: "A média das notas é só informativa. A escolha é da curadoria e precisa de justificativa.",
      candidatas: candidatas,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.patch("/sessoes/:id/selecionar", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const sessao = await Sessao.buscarPorId(req.params.id);
    if (!sessao) {
      return res.status(404).json({ error: `Sessão de ID ${req.params.id} não encontrada!` });
    }

    const { obraId, justificativa } = req.body;
    const candidatas = await Sessao.listarCandidatas(sessao);
    const escolhida = candidatas.find((s) => s.obraId === obraId);
    if (!escolhida) {
      return res.status(400).json({ error: "Essa obra não é candidata desta sessão." });
    }

    const obra = await Obra.buscarPorId(obraId);
    const sessaoAtualizada = await Sessao.selecionarObra(sessao, obra, justificativa);

    const anterior = candidatas.find((s) => s.status === "SELECIONADA");
    if (anterior) {
      await Sugestao.mudarStatus(anterior, "CANDIDATA");
    }
    await Sugestao.mudarStatus(escolhida, "SELECIONADA");

    res.status(200).json({
      mensagem: "Obra selecionada com sucesso!",
      sessao: { id: sessaoAtualizada.id, obra: obra.titulo, justificativa: sessaoAtualizada.justificativa },
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.patch("/sessoes/:id/publicar", [authenticateToken, authorizeRole(["CURADORIA", "ADMINISTRADOR"])], async (req, res) => {
  try {
    const sessao = await Sessao.buscarPorId(req.params.id);
    if (!sessao) {
      return res.status(404).json({ error: `Sessão de ID ${req.params.id} não encontrada!` });
    }

    const { autorizacaoExibicao, acessoCopia } = req.body;
    const sessaoPublicada = await Sessao.publicar(sessao, autorizacaoExibicao, acessoCopia);
    res.status(200).json({
      mensagem: "Sessão publicada na programação!",
      sessao: await sessaoComObra(sessaoPublicada),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
