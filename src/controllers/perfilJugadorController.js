const perfilJugadorModel = require('../models/perfilJugadorModel');

exports.index = async(req, res) => {
    try{
        const results = await perfilJugadorModel.all();
        res.json({success: true, results})
    }catch(error){
        console.error("Error en perfilJugadorController.index:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
}

exports.store = async (req, res) => {
    try {
        if (req.usuario.rol !== 'jugador') {
            return res.status(403).json({ success: false, message: 'Acceso denegado. Solo usuarios con rol jugador pueden crear este perfil.' });
        }

        const usuario_id = req.usuario.id;
        const perfilExistente = await perfilJugadorModel.findById(usuario_id);
        if (perfilExistente) {
            return res.status(400).json({ success: false, message: 'Este usuario ya tiene un perfil de jugador creado.' });
        }

        const { nombres, apellido, dni, fecha_nacimiento, sexo, nivel_tenis, ranking, ciudad, imagen_perfil, telefono } = req.body;
        await perfilJugadorModel.create({ usuario_id, nombres, apellido, dni, fecha_nacimiento, sexo, nivel_tenis, ranking, ciudad, imagen_perfil, telefono });
        res.json({ success: true, message: 'Registro creado con éxito' });
    } catch (error) {
        console.error("Error en perfilJugadorController.store:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *UPDATE* llama a la función "Update" para actualizar un registro en la base de datos
exports.update = async (req, res) => {
    try {        
        const { id } = req.params;
        
        if (parseInt(id) !== req.usuario.id) {
            return res.status(403).json({ success: false, message: 'Acceso denegado. No podés modificar el perfil de otro jugador.' });
        }

        const perfil = await perfilJugadorModel.findById(id);
        if (!perfil) {
            return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        const { sexo, nivel_tenis, ranking, ciudad, imagen_perfil, telefono } = req.body;

        await perfilJugadorModel.update(id, { nombres: perfil.nombres, apellido: perfil.apellido, dni: perfil.dni, fecha_nacimiento: perfil.fecha_nacimiento, sexo, nivel_tenis, ranking, ciudad, imagen_perfil, telefono });
        res.json({ success: true, message: 'Registro actualizado con éxito' });
    } catch (error) {
        console.error("Error en perfilJugadorController.update:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *DESTROY* llama a la función "Delete" para eliminar un registro de la base de datos
exports.destroy = async (req, res) => {
    try {
        const { id } = req.params;

        if (parseInt(id) !== req.usuario.id) {
            return res.status(403).json({ success: false, message: 'Denegado. No podés eliminar el perfil de otro jugador.' });
        }

        const perfil = await perfilJugadorModel.findById(id);
        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        await perfilJugadorModel.delete(id);
        res.json({ success: true, message: 'Registro eliminado con éxito' });
    } catch (error) {
        console.error("Error en perfilJugadorController.destroy:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *SHOW* llama a la función "FindById" que busca un registro especifico de la base de datos según el ID
exports.show = async (req, res) => {
    try {
        // req.usuario.id viene directo del Token & req.params.id viene de la URL. Si no coinciden, lo rebotamos.
        const { id } = req.params;
        if (parseInt(id) !== req.usuario.id) {
            return res.status(403).json({ 
                success: false, 
                message: 'Acceso denegado. No podés ver el perfil de otro jugador.' 
            });
        }
        

        const perfil = await perfilJugadorModel.findById(id);

        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        res.json({ success: true, data: perfil });
    } catch (error) {
        console.error("Error en perfilJugadorController.show:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};