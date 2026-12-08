const prisma = require('../config/prisma');

const OBRA_REPETIDA = 'P2002';

class Lista {
    static validar({ nome }){
        if(!nome || typeof nome !== 'string' || nome.trim() === ""){
            throw new Error("O campo 'nome' é obrigatório e deve ser um texto.");
        }
        return { nome };
    }

    static async salvarNovo(dados){
        return prisma.lista.create({
            data: dados,
            include: { itens: true } 
        });
    }

    static async buscarPorId(id){
        return prisma.lista.findUnique({
            where: { id },
            include: { itens: true }
        });
    }

    static podeVer(lista, usuario){
        if(lista.usuarioId === usuario.id){
            return true;
        }
        return lista.compartilhada && usuario.role !== 'PARTICIPANTE';
    }

    static async listarVisiveis(usuario){
        let filtro = { usuarioId: usuario.id };

        if(usuario.role !== 'PARTICIPANTE'){
            filtro = { OR: [{ usuarioId: usuario.id }, { compartilhada: true }] };
        }

        return prisma.lista.findMany({
            where: filtro,
            include: { itens: true }
        });
    }

    static async alterar(lista, nome, compartilhada){
        if(nome !== undefined && (typeof nome !== 'string' || nome.trim() === "")){
            throw new Error("O campo 'nome' deve ser um texto.");
        }
        if(compartilhada !== undefined && typeof compartilhada !== 'boolean'){
            throw new Error("O campo 'compartilhada' deve ser true ou false.");
        }

        return prisma.lista.update({
            where: { id: lista.id },
            data: { nome, compartilhada },
            include: { itens: true }
        });
    }

    static async adicionarObra(lista, obraId){
        try {
            return await prisma.itemLista.create({
                data: { listaId: lista.id, obraId }
            });
        } catch (error) {
            if(error.code === OBRA_REPETIDA){
                throw new Error("Essa obra já está na lista.");
            }
            throw error;
        }
    }

    static async marcarAssistido(lista, itemId, assistido){
        if(typeof assistido !== 'boolean'){
            throw new Error("O campo 'assistido' deve ser true (Já assisti) ou false (Quero assistir).");
        }

        const item = await prisma.itemLista.findFirst({
            where: { id: itemId, listaId: lista.id }
        });
        if(!item){
            return null;
        }

        return prisma.itemLista.update({
            where: { id: item.id },
            data: { assistido }
        });
    }

    static async marcarAssistidoNasListas(usuarioId, obraId){
        await prisma.itemLista.updateMany({
            where: { obraId, lista: { usuarioId } },
            data: { assistido: true }
        });
    }

    static async contarInteresse(obraId){
        const queremAssistir = await prisma.itemLista.count({ where: { obraId, assistido: false } });
        const jaAssistiram = await prisma.itemLista.count({ where: { obraId, assistido: true } });

        return { queremAssistir, jaAssistiram };
    }
}

module.exports = Lista;
