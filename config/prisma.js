// config/prisma.js
// UMA conexão para o projeto inteiro: todas as Models importam daqui
const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

module.exports = prisma;
