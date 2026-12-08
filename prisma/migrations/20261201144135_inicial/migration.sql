-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "perfil" TEXT NOT NULL DEFAULT 'PARTICIPANTE'
);

-- CreateTable
CREATE TABLE "Obra" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "titulo" TEXT NOT NULL,
    "ano" INTEGER,
    "duracao" INTEGER NOT NULL,
    "idioma" TEXT NOT NULL DEFAULT '',
    "possuiLegenda" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "Avaliacao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "obraId" TEXT NOT NULL,
    "nota" INTEGER NOT NULL,
    "critica" TEXT NOT NULL DEFAULT '',
    "contemSpoiler" BOOLEAN NOT NULL DEFAULT false,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Lista" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "compartilhada" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "ItemLista" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "listaId" TEXT NOT NULL,
    "obraId" TEXT NOT NULL,
    "assistido" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "ItemLista_listaId_fkey" FOREIGN KEY ("listaId") REFERENCES "Lista" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Sugestao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "usuarioId" TEXT NOT NULL,
    "obraId" TEXT NOT NULL,
    "tema" TEXT NOT NULL,
    "justificativa" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDENTE',
    "motivoAdiamento" TEXT,
    "sessaoId" TEXT,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Sessao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "data" TEXT NOT NULL,
    "tema" TEXT NOT NULL,
    "tempoTotal" INTEGER NOT NULL,
    "tempoDebate" INTEGER NOT NULL,
    "obraId" TEXT,
    "justificativa" TEXT,
    "autorizacaoExibicao" BOOLEAN NOT NULL DEFAULT false,
    "acessoCopia" BOOLEAN NOT NULL DEFAULT false,
    "publicada" BOOLEAN NOT NULL DEFAULT false
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Avaliacao_usuarioId_obraId_key" ON "Avaliacao"("usuarioId", "obraId");

-- CreateIndex
CREATE UNIQUE INDEX "ItemLista_listaId_obraId_key" ON "ItemLista"("listaId", "obraId");
