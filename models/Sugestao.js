const prisma = require('../config/prisma');

class Sugestao {
    static validar({ tema, justificativa }){
        if(!tema || typeof tema !== 'string' || tema.trim() === ""){
            throw new Error("O campo 'tema' é obrigatório e deve ser um texto.");
        }
        if(!justificativa || typeof justificativa !== 'string' || justificativa.trim() === ""){
            throw new Error("A justificativa é obrigatória.");
        }
        return { tema, justificativa };
    }

    static async salvarNovo(dados){
        return prisma.sugestao.create({ data: dados });
    }

    static async buscarPorId(id){
        if(typeof id !== 'string'){
            return null;
        }
        return prisma.sugestao.findUnique({ where: { id } });
    }

    static async listar(status, tema){
        const filtro = {};
        if(status){
            filtro.status = status.toUpperCase();
        }
        if(tema){
            filtro.tema = { contains: tema };
        }

        return prisma.sugestao.findMany({
            where: filtro,
            orderBy: { data: 'asc' }
        });
    }

    static async listarPorSessao(sessaoId){
        return prisma.sugestao.findMany({
            where: { sessaoId },
            orderBy: { data: 'asc' }
        });
    }

    static async tornarCandidata(sugestao, sessaoId){
        if(sugestao.status !== 'PENDENTE'){
            throw new Error("Só sugestões pendentes podem virar candidatas.");
        }

        return prisma.sugestao.update({
            where: { id: sugestao.id },
            data: { status: 'CANDIDATA', sessaoId }
        });
    }

    static async adiar(sugestao, motivo){
        if(sugestao.status !== 'PENDENTE' && sugestao.status !== 'CANDIDATA'){
            throw new Error("Só sugestões pendentes ou candidatas podem ser adiadas.");
        }
        if(!motivo || typeof motivo !== 'string' || motivo.trim() === ""){
            throw new Error("O motivo do adiamento é obrigatório.");
        }

        return prisma.sugestao.update({
            where: { id: sugestao.id },
            data: {
                status: 'ADIADA',
                motivoAdiamento: motivo,
                sessaoId: null
            }
        });
    }

    static async reativar(sugestao){
        if(sugestao.status !== 'ADIADA'){
            throw new Error("Só sugestões adiadas podem ser reativadas.");
        }

        return prisma.sugestao.update({
            where: { id: sugestao.id },
            data: { status: 'PENDENTE' }
        });
    }

    static async mudarStatus(sugestao, status){
        return prisma.sugestao.update({
            where: { id: sugestao.id },
            data: { status }
        });
    }
}

module.exports = Sugestao;
