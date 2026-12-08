const prisma = require('../config/prisma');
const Obra = require('./Obra');
const Sugestao = require('./Sugestao');

class Sessao {
    static validar({ data, tema, tempoTotal, tempoDebate }){
        if(!data || typeof data !== 'string' || data.trim() === ""){
            throw new Error("O campo 'data' é obrigatório e deve ser DD/MM/AAAA.");
        }
        if(!tema || typeof tema !== 'string' || tema.trim() === ""){
            throw new Error("O campo 'tema' é obrigatório e deve ser um texto.");
        }
        if(!Number.isInteger(tempoTotal) || tempoTotal <= 0){
            throw new Error("O campo 'tempoTotal' é obrigatório e deve ser um número de minutos maior que zero.");
        }
        Sessao.validarTempoDebate(tempoTotal, tempoDebate);

        return { data, tema, tempoTotal, tempoDebate };
    }

    static validarTempoDebate(tempoTotal, tempoDebate){
        if(!Number.isInteger(tempoDebate) || tempoDebate < 0 || tempoDebate >= tempoTotal){
            throw new Error("O campo 'tempoDebate' deve ser um número de minutos menor que o tempo total.");
        }
    }

    static async salvarNovo(dados){
        return prisma.sessao.create({ data: dados });
    }

    static async lerTodos(){
        return prisma.sessao.findMany();
    }

    static async listarPublicadas(){
        return prisma.sessao.findMany({ where: { publicada: true } });
    }

    static async buscarPorId(id){
        return prisma.sessao.findUnique({ where: { id } });
    }

    static async temObraPublicada(obraId){
        const sessao = await prisma.sessao.findFirst({ where: { obraId, publicada: true } });
        return sessao !== null;
    }

    static calcularTempoParaFilme(sessao){
        return sessao.tempoTotal - sessao.tempoDebate;
    }

    static cabeNaSessao(sessao, obra){
        return obra.duracao <= Sessao.calcularTempoParaFilme(sessao);
    }

    static async alterarTempoDebate(sessao, minutos){
        if(sessao.publicada){
            throw new Error("A sessão já foi publicada e não pode ser alterada.");
        }
        Sessao.validarTempoDebate(sessao.tempoTotal, minutos);

        if(sessao.obraId){
            const obra = await Obra.buscarPorId(sessao.obraId);
            if(obra && !Sessao.cabeNaSessao({ ...sessao, tempoDebate: minutos }, obra)){
                throw new Error("Com esse tempo de debate a obra selecionada deixaria de caber na sessão.");
            }
        }

        return prisma.sessao.update({
            where: { id: sessao.id },
            data: { tempoDebate: minutos }
        });
    }

    static async listarCandidatas(sessao){
        return Sugestao.listarPorSessao(sessao.id);
    }

    static async selecionarObra(sessao, obra, justificativa){
        if(sessao.publicada){
            throw new Error("A sessão já foi publicada e não pode ser alterada.");
        }
        if(!justificativa || typeof justificativa !== 'string' || justificativa.trim() === ""){
            throw new Error("A justificativa é obrigatória.");
        }
        if(!Sessao.cabeNaSessao(sessao, obra)){
            const faltam = obra.duracao - Sessao.calcularTempoParaFilme(sessao);
            throw new Error(`A obra não cabe no tempo disponível da sessão (faltam ${faltam} minutos).`);
        }

        return prisma.sessao.update({
            where: { id: sessao.id },
            data: { obraId: obra.id, justificativa }
        });
    }

    static async publicar(sessao, autorizacaoExibicao, acessoCopia){
        if(!sessao.obraId || !sessao.justificativa){
            throw new Error("Selecione a obra e escreva a justificativa antes de publicar.");
        }
        if(autorizacaoExibicao !== true || acessoCopia !== true){
            throw new Error("Falta alguma verificação: envie 'autorizacaoExibicao' e 'acessoCopia' como true.");
        }

        return prisma.sessao.update({
            where: { id: sessao.id },
            data: { autorizacaoExibicao: true, acessoCopia: true, publicada: true }
        });
    }
}

module.exports = Sessao;
