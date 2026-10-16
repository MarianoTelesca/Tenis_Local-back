const usuarioModel = require('../models/usuarioModel');

// Funciones para la tabla Usuarios que ya están en Model: Store (create), Login (login), Destroy (delete).

// *STORE* llama a la función "Create" que inserta un registro nuevo en la base de datos
exports.store = async (req, res) => {
    try {
        const { email, pass, is_admin } = req.body;
        await usuarioModel.create({ email, pass, is_admin });
        res.json({ success: true, message: 'Usuario registrado con éxito' });
    } catch (error) {
        console.error("Error en usuarioController.register:", error);
        res.status(500).json({ success: false, message: `Error al registrar: ${error.message}` });
    }
};

// *LOGIN* llama a la función "Login" que compara usuario y contraseña ingresado con la base de datos e inicia sesión
exports.login = async (req, res) => {
    try {
        const { email, pass } = req.body;
        const usuario = await usuarioModel.login(email, pass);

        if (!usuario) {
            // Si es null, el método login del modelo devolvión eso porque o el email o la clave están mal
            return res.status(401).json({ success: false, message: 'Usuario/Contraseña invalido' });
        }

        res.json({ 
            success: true, 
            message: 'Usuario logueado',
            data: {
                id: usuario.id
            }
        });
    } catch (error) {
        console.error("Error en usuarioController.login:", error);
        res.status(500).json({ success: false, message: `Error en login: ${error.message}` });
    }
};

// *DESTROY* llama a la función "Delete" para eliminar un registro de la base de datos
exports.destroy = async (req, res) => {
    try {
        const { id } = req.params;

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