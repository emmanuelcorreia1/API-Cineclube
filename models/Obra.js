const prisma = require('../config/prisma');

const NAO_ENCONTRADO = 'P2025';

class Obra {
    static validar({ titulo, ano, duracao, idioma, possuiLegenda }){
        if(!titulo || typeof titulo !== 'string' || titulo.trim() === ""){
            throw new Error("O campo 'titulo' é obrigatório e deve ser um texto.");
        }
        if(!Number.isInteger(duracao) || duracao <= 0){
            throw new Error("O campo 'duracao' é obrigatório e deve ser um número de minutos maior que zero.");
        }
        if(ano !== undefined && !Number.isInteger(ano)){
            throw new Error("O campo 'ano' deve ser um número.");
        }
        if(idioma !== undefined && typeof idioma !== 'string'){
            throw new Error("O campo 'idioma' deve ser um texto.");
        }
        if(possuiLegenda !== undefined && typeof possuiLegenda !== 'boolean'){
            throw new Error("O campo 'possuiLegenda' deve ser true ou false.");
        }

        return {
            titulo,
            ano: ano || null,
            duracao,
            idioma: idioma || "",
            possuiLegenda: possuiLegenda || false
        };
    }

    static async lerTodos(){
        return prisma.obra.findMany({ orderBy: { titulo: 'asc' } });
    }

    static async buscarPorId(id){
        if(typeof id !== 'string'){
            return null;
        }
        return prisma.obra.findUnique({ where: { id } });
    }

    static async buscarPorTitulo(titulo){
        if(!titulo){
            return Obra.lerTodos();
        }
        return prisma.obra.findMany({
            where: { titulo: { contains: titulo } },
            orderBy: { titulo: 'asc' }
        });
    }

    static async buscarExistente(titulo, ano){
        return prisma.obra.findFirst({ where: { titulo, ano } });
    }

    static async calcularMediaNotas(obraId){
        const resultado = await prisma.avaliacao.aggregate({
            where: { obraId },
            _avg: { nota: true }
        });

        const media = resultado._avg.nota;
        if(media === null){
            return null;
        }
        return Number(media.toFixed(1));
    }

    static async salvarNovo(dados){
        return prisma.obra.create({ data: dados });
    }

    static async atualizar(id, dados){
        try {
            return await prisma.obra.update({
                where: { id },
                data: dados
            });
        } catch (error) {
            if(error.code === NAO_ENCONTRADO) return null;
            throw error;
        }
    }

    static async excluir(id){
        try {
            await prisma.obra.delete({ where: { id } });
            return true;
        } catch (error) {
            if(error.code === NAO_ENCONTRADO) return false;
            throw error;
        }
    }
}

module.exports = Obra;
