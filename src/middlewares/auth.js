const jwt = require('jsonwebtoken');

exports.requireAuth = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Acceso denegado. No tenés permisos para entrar acá (Falta Token).' 
        });
    }

    try {
        const decoded = jwt.verify(
            token, 
            process.env.JWT_ACCESS_TOKEN_SECRET || 'clave_provisoria_si_no_hay_env'
        );        
        req.usuario = decoded; 
        next();
    } catch (error) {
        return res.status(403).json({ 
            success: false, 
            message: 'Tu sesión expiró o el token es inválido. Volvé a loguearte.' 
        });
    }
};