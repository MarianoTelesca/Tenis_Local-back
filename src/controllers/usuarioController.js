const usuarioModel = require('../models/usuarioModel');
const perfilJugadorModel = require('../models/perfilJugadorModel');
const perfilClubModel = require('../models/perfilClubModel');
const jwt = require('jsonwebtoken');

exports.store = async (req, res) => {
    try {
        const { email, pass, rol } = req.body;
        
        if (!email || !pass) {
            return res.status(400).json({ success: false, message: 'Mail y la contraseña son obligatorios.'});
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'El formato del correo electrónico no es válido.'});
        }

        if (pass.length < 6) {
            return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 6 caracteres.' });
        }

        const rolAsignado = rol || 'jugador';
        const rolesPermitidos = ['jugador', 'club'];
        if (!rolesPermitidos.includes(rolAsignado)) {
            return res.status(400).json({ success: false, message: 'Rol inválido. Debe ser jugador o club.' });
        }

        const usuarioExistente = await usuarioModel.findByEmail(email);
        if (usuarioExistente) {
            return res.status(400).json({ success: false, message: 'Ese correo electrónico ya está registrado.' });
        }

        await usuarioModel.create({ email, pass, rol: rolAsignado, is_admin: false });
        res.json({ success: true, message: 'Usuario registrado con éxito' });
    } catch (error) {
        console.error("Error en usuarioController.register:", error);
        res.status(500).json({ success: false, message: `Error al registrar: ${error.message}` });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, pass } = req.body;
        const usuario = await usuarioModel.login(email, pass);

        if (!usuario) {
            // Si es null, el método login del modelo devolvión eso porque o el email o la clave están mal
            return res.status(401).json({ success: false, message: 'Usuario/Contraseña invalido' });
        }

        let perfil = null;
        if(usuario.rol == "jugador"){
            perfil = await perfilJugadorModel.findById(usuario.id); //buscamos por el id del usuario si tiene un perfil asociado
        }else{
            perfil = await perfilClubModel.findById(usuario.id); //buscamos por el id del usuario si tiene un perfil asociado
        }

        const tiene_perfil = perfil ? true : false; //si trae datos es true. Si es false necesita crear el perfil

        const payload = { 
            id: usuario.id, 
            email: usuario.email, 
            rol: usuario.rol,
            is_admin: usuario.is_admin 
        };

        // firmamos el token con nuestro token que está en el env, le ponemos una duración
        const accessToken = jwt.sign(
            payload, process.env.JWT_ACCESS_TOKEN_SECRET || 'clave_provisoria_si_no_hay_env', { expiresIn: '2h' } );

        // devolvemos la respuesta agregando el token
        res.status(200).json({
            success: true,
            message: 'Usuario logueado',
            token: accessToken,
            data: {
                id: usuario.id,
                rol: usuario.rol,
                perfilCompleto: tiene_perfil //le pasamos el true o false que consultamos arriba
            }
        });
    } catch (error) {
        console.error("Error en usuarioController.login:", error);
        res.status(500).json({ success: false, message: `Error en login: ${error.message}` });
    }
};

exports.destroy = async (req, res) => {
    try {
        const { id } = req.params;

        if (req.usuario.id !== Number(id)) {
            return res.status(403).json({ success: false, message: 'Denegado. No tenés permisos para eliminar esta cuenta.'});
        }

        const usuario = await usuarioModel.findById(id);
        if (!usuario) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        await usuarioModel.delete(id);
        res.json({ success: true, message: 'Registro eliminado con éxito' });
    } catch (error) {
        console.error("Error en usuarioController.destroy:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};