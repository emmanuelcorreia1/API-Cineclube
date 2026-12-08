const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

const EMAIL_REPETIDO = 'P2002';
const NAO_ENCONTRADO = 'P2025';

const PERFIS = ['PARTICIPANTE', 'CURADORIA', 'ADMINISTRADOR'];

class Usuario {
    static validar({ nome, email, senha }){
        if(!nome || typeof nome !== 'string' || nome.trim() === ""){
            throw new Error("O campo 'nome' é obrigatório e deve ser um texto.");
        }
        if(!email || typeof email !== 'string' || !email.includes('@')){
            throw new Error("O campo 'email' é obrigatório e deve ser um e-mail válido.");
        }
        if(!senha || typeof senha !== 'string' || senha.length < 6){
            throw new Error("O campo 'senha' é obrigatório e deve ter pelo menos 6 caracteres.");
        }
        return { nome, email, senha };
    }

    static async cadastrar(dados){
        try {
            return await prisma.usuario.create({
                data: {
                    nome: dados.nome,
                    email: dados.email,
                    senhaHash: bcrypt.hashSync(dados.senha, 10)
                }
            });
        } catch (error) {
            if(error.code === EMAIL_REPETIDO){
                throw new Error("Já existe uma conta com este e-mail.");
            }
            throw error;
        }
    }

    static async lerTodos(){
        return prisma.usuario.findMany();
    }

    static async buscarPorEmail(email){
        return prisma.usuario.findUnique({ where: { email } });
    }

    static async fazerLogin(email, senha){
        const usuario = await Usuario.buscarPorEmail(email);
        if(!usuario){
            return null;
        }

        const senhaCorreta = await bcrypt.compare(String(senha), usuario.senhaHash);
        return senhaCorreta ? usuario : null;
    }

    static async alterarPerfil(id, perfil){
        if(!PERFIS.includes(perfil)){
            throw new Error("O perfil deve ser PARTICIPANTE, CURADORIA ou ADMINISTRADOR.");
        }

        try {
            return await prisma.usuario.update({
                where: { id },
                data: { perfil }
            });
        } catch (error) {
            if(error.code === NAO_ENCONTRADO) return null;
            throw error;
        }
    }

    static semSenha(usuario){
        const { senhaHash, ...dados } = usuario;
        return dados;
    }
}

module.exports = Usuario;
