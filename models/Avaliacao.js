const prisma = require('../config/prisma');

class Avaliacao {
    static validar({ nota, critica, contemSpoiler }){
        if(!Number.isInteger(nota) || nota < 1 || nota > 5){
            throw new Error("O campo 'nota' é obrigatório e deve ser um número inteiro de 1 a 5.");
        }
        if(critica !== undefined && typeof critica !== 'string'){
            throw new Error("O campo 'critica' deve ser um texto.");
        }
        if(contemSpoiler !== undefined && typeof contemSpoiler !== 'boolean'){
            throw new Error("O campo 'contemSpoiler' deve ser true ou false.");
        }

        return {
            nota,
            critica: critica || "",
            contemSpoiler: contemSpoiler || false
        };
    }

    static async buscarPorId(id){
        return prisma.avaliacao.findUnique({ where: { id } });
    }

    static async buscarPorObra(obraId){
        return prisma.avaliacao.findMany({
            where: { obraId },
            orderBy: { data: 'asc' }
        });
    }

    static async registrar(usuarioId, obraId, dados){
        return prisma.avaliacao.upsert({
            where: { usuarioId_obraId: { usuarioId, obraId } },
            update: { ...dados, data: new Date() },
            create: { ...dados, usuarioId, obraId }
        });
    }

    static ocultarSpoiler(avaliacao){
        if(avaliacao.contemSpoiler){
            return {
                ...avaliacao,
                critica: null,
                aviso: `Contém spoiler. Para ler, acesse GET /api/avaliacoes/${avaliacao.id}`
            };
        }
        return avaliacao;
    }
}

module.exports = Avaliacao;
