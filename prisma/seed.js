require('dotenv').config();
const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

async function main() {
    await prisma.itemLista.deleteMany();
    await prisma.lista.deleteMany();
    await prisma.avaliacao.deleteMany();
    await prisma.sugestao.deleteMany();
    await prisma.sessao.deleteMany();
    await prisma.obra.deleteMany();
    await prisma.usuario.deleteMany();

    await prisma.usuario.createMany({
        data: [
            { id: '4c9f9ddf-3142-45f1-9505-e761603e3935', nome: 'Administrador', email: 'admin@janela.com', senhaHash: bcrypt.hashSync('admin123', 10), perfil: 'ADMINISTRADOR' },
            { id: '960dbe9f-c9b8-4561-a79a-d50e48a7b09a', nome: 'Mediadora', email: 'mediadora@janela.com', senhaHash: bcrypt.hashSync('curadoria123', 10), perfil: 'CURADORIA' },
            { id: 'df4cb8d0-bf34-4f32-bf32-e920cdabe1bc', nome: 'Ana', email: 'ana@janela.com', senhaHash: bcrypt.hashSync('ana12345', 10), perfil: 'PARTICIPANTE' },
            { id: '5f04cedd-2daa-4f57-b99a-0f7c5873f770', nome: 'Bruno', email: 'bruno@janela.com', senhaHash: bcrypt.hashSync('bruno123', 10), perfil: 'PARTICIPANTE' }
        ]
    });

    await prisma.obra.createMany({
        data: [
            { id: '2ba5d66b-05cc-465b-b451-ac6bff8a9569', titulo: 'Horizonte', ano: 2024, duracao: 105, idioma: 'Português', possuiLegenda: true },
            { id: 'f70299bd-3845-41ba-a547-d1ad99da33c9', titulo: 'Travessia', ano: 2023, duracao: 128, idioma: 'Espanhol', possuiLegenda: false }
        ]
    });

    await prisma.avaliacao.createMany({
        data: [
            { id: '4b4e2e49-f1b8-4986-b947-8e1aa291043b', usuarioId: '5f04cedd-2daa-4f57-b99a-0f7c5873f770', obraId: 'f70299bd-3845-41ba-a547-d1ad99da33c9', nota: 5, critica: 'No final descobrimos que a travessia era o retorno para casa.', contemSpoiler: true, data: new Date('2026-11-27T17:02:38.526Z') },
            { id: '9836974e-59ab-485f-bd7b-4e2145ee63e3', usuarioId: '960dbe9f-c9b8-4561-a79a-d50e48a7b09a', obraId: 'f70299bd-3845-41ba-a547-d1ad99da33c9', nota: 4, critica: 'Atuações fortes, mas é longo.', contemSpoiler: false, data: new Date('2026-11-27T17:02:38.531Z') },
            { id: 'e435a9a1-3ed0-40a6-97d7-32775c6c9a9d', usuarioId: 'df4cb8d0-bf34-4f32-bf32-e920cdabe1bc', obraId: '2ba5d66b-05cc-465b-b451-ac6bff8a9569', nota: 4, critica: 'Fotografia muito bonita e ritmo calmo.', contemSpoiler: false, data: new Date('2026-11-27T17:02:38.537Z') }
        ]
    });

    await prisma.lista.create({
        data: {
            id: '7c7932c2-3332-4644-9e95-f6531b1d0b94',
            usuarioId: 'df4cb8d0-bf34-4f32-bf32-e920cdabe1bc',
            nome: 'Quero ver no Janela',
            compartilhada: true,
            itens: {
                create: [
                    { id: 'ef5d0c44-55db-444b-a06c-8385ffece974', obraId: '2ba5d66b-05cc-465b-b451-ac6bff8a9569', assistido: true },
                    { id: '71477325-1f8d-42fe-b1db-74624b25bbdb', obraId: 'f70299bd-3845-41ba-a547-d1ad99da33c9', assistido: false }
                ]
            }
        }
    });

    await prisma.lista.create({
        data: {
            id: '91a3b032-d00c-4d71-808c-c49dedd37bea',
            usuarioId: '5f04cedd-2daa-4f57-b99a-0f7c5873f770',
            nome: 'Meus filmes',
            compartilhada: false,
            itens: {
                create: [
                    { id: '29a8c7c7-2809-4b04-a51d-b9ff18ac0aa5', obraId: '2ba5d66b-05cc-465b-b451-ac6bff8a9569', assistido: false },
                    { id: '5d3d8e56-dc00-4335-a660-96d483902944', obraId: 'f70299bd-3845-41ba-a547-d1ad99da33c9', assistido: true }
                ]
            }
        }
    });

    await prisma.sessao.create({
        data: { id: '79ce5efe-2f9c-42c0-9a60-9a921dcdd2a1', data: '05/12/2026', tema: 'Viagens e recomeços', tempoTotal: 150, tempoDebate: 30 }
    });

    await prisma.sugestao.createMany({
        data: [
            { id: 'd3316c89-4e1a-43f3-9445-53de606f5abb', usuarioId: 'df4cb8d0-bf34-4f32-bf32-e920cdabe1bc', obraId: '2ba5d66b-05cc-465b-b451-ac6bff8a9569', tema: 'Viagens e recomeços', justificativa: 'Fala de recomeço e tem versão legendada.', status: 'CANDIDATA', sessaoId: '79ce5efe-2f9c-42c0-9a60-9a921dcdd2a1', data: new Date('2026-11-27T17:02:38.543Z') },
            { id: '3b505d51-22fa-4e75-acda-7bfd4ec323e0', usuarioId: '5f04cedd-2daa-4f57-b99a-0f7c5873f770', obraId: 'f70299bd-3845-41ba-a547-d1ad99da33c9', tema: 'Viagens e recomeços', justificativa: 'É a melhor obra do tema, muito bem avaliada.', status: 'CANDIDATA', sessaoId: '79ce5efe-2f9c-42c0-9a60-9a921dcdd2a1', data: new Date('2026-11-27T17:02:38.548Z') }
        ]
    });

    console.log('Dados de exemplo inseridos no banco!');
}

main()
    .catch((error) => {
        console.error(error);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
