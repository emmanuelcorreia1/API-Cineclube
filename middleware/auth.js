const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/auth');

function authenticateToken(req, res, next){
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if(token == null){
        return res.status(401).json({ error: "Token de acesso não fornecido. Faça login e envie o token no cabeçalho Authorization: Bearer <token>." });
    }

    jwt.verify(token, JWT_SECRET, (err, userPayload) => {
        if(err){
            return res.status(403).json({ error: "Token inválido ou expirado. Faça login de novo." });
        }
        req.user = userPayload;
        next();
    });
}

function authorizeRole(allowedRoles){
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    return (req, res, next) => {
        if(!req.user || !roles.includes(req.user.role)){
            return res.status(403).json({ error: `Acesso negado. Esta rota é só para: ${roles.join(', ')}.` });
        }
        next();
    };
}

module.exports = { authenticateToken, authorizeRole };
