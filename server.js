require('dotenv').config();
const express = require('express');
const apiAuth = require('./routes/auth');
const apiUsuarios = require('./routes/usuario');
const apiObras = require('./routes/obra');
const apiAvaliacoes = require('./routes/avaliacao');
const apiListas = require('./routes/lista');
const apiSugestoes = require('./routes/sugestao');
const apiSessoes = require('./routes/sessao');

const app = express();
const PORTA = 3000;

app.use(express.json());
app.use((req, res, next) => {
    req.body = req.body || {};
    next();
});

app.get('/', (req, res) => {
    res.json({ mensagem: 'API do Cineclube Janela. Faça login em POST /api/auth/login para receber o token.' });
});

app.use('/api/auth', apiAuth);

app.use('/api', apiUsuarios);
app.use('/api', apiObras);
app.use('/api', apiAvaliacoes);
app.use('/api', apiListas);
app.use('/api', apiSugestoes);
app.use('/api', apiSessoes);

app.use((err, req, res, next) => {
    if(err.status){
        return res.status(err.status).json({ error: 'O corpo da requisição não é um JSON válido.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Erro interno no servidor.' });
});

app.listen(PORTA, () => {
    console.log(`API do Cineclube Janela rodando em http://localhost:${PORTA}`);
});
