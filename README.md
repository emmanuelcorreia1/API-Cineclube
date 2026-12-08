# Cineclube Janela - API

API do trabalho final de Web II. Feita com **Node.js**, **Express**, **Prisma** (banco SQLite) e login com **JWT**.

## O que precisa ter instalado

- [Node.js](https://nodejs.org/) (versão 20 ou mais nova)

## Como rodar pela primeira vez

1. Instale as dependências:

   ```
   npm install
   ```

2. Crie o arquivo `.env` copiando o exemplo:

   ```
   cp .env.example .env
   ```

3. Crie o banco de dados:

   ```
   npx prisma migrate dev
   ```

4. Coloque os dados de exemplo no banco:

   ```
   npx prisma db seed
   ```

5. Inicie o servidor:

   ```
   npm run dev
   ```

A API vai estar em **http://localhost:3000**.

## Usuários de teste

Depois do passo 4, já existem estes usuários:

| Perfil        | E-mail               | Senha        |
|---------------|----------------------|--------------|
| ADMINISTRADOR | admin@janela.com     | admin123     |
| CURADORIA     | mediadora@janela.com | curadoria123 |
| PARTICIPANTE  | ana@janela.com       | ana12345     |
| PARTICIPANTE  | bruno@janela.com     | bruno123     |

## Como usar a API

1. Faça login em `POST /api/auth/login` mandando:

   ```json
   { "email": "ana@janela.com", "senha": "ana12345" }
   ```

2. A resposta traz um `token`. Mande ele no cabeçalho das outras requisições:

   ```
   Authorization: Bearer SEU_TOKEN_AQUI
   ```

O token vale por 1 hora. Algumas rotas só funcionam para CURADORIA ou ADMINISTRADOR.

## Onde fica cada coisa

| Pasta         | O que tem                                       |
|---------------|-------------------------------------------------|
| `server.js`   | Arquivo que liga o servidor                     |
| `routes/`     | As rotas da API (uma por assunto)               |
| `models/`     | As regras e o acesso ao banco                   |
| `middleware/` | Verificação do token e do perfil do usuário     |
| `config/`     | Conexão com o Prisma e a chave do JWT           |
| `prisma/`     | Estrutura do banco (`schema.prisma`) e o `seed` |

