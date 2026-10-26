const perfilModel = require('../models/perfilModel');

// Por convención, hay algunos nombres establecidos para las funciones del controller
// Funciones para la tabla Perfiles que ya están en Model: Index (all), Store (create), Update, Destroy (delete), Show (FindById).

// *INDEX* llama a la función "All" que trae todos los resultados de la tabla de la BD
exports.index = async(req, res) => {
    try{
        const results = await perfilModel.all();
        res.json({success: true, results})
    }catch(error){
        console.error("Error en perfilController.index:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
}

// *STORE* llama a la función "Create" que inserta un registro nuevo en la base de datos
exports.store = async (req, res) => {
    try {
        const { usuario_id, nombres, apellido, dni, fecha_nacimiento, sexo, nivel_tenis, ranking, ciudad, imagen_perfil, telefono } = req.body;
        await perfilModel.create({ usuario_id, nombres, apellido, dni, fecha_nacimiento, sexo, nivel_tenis, ranking, ciudad, imagen_perfil, telefono });
        res.json({ success: true, message: 'Registro creado con éxito' });
    } catch (error) {
        console.error("Error en perfilController.store:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *UPDATE* llama a la función "Update" para actualizar un registro en la base de datos
exports.update = async (req, res) => {
    try {
        const { usuario_id } = req.params;
        const { nombres, apellido, dni, fecha_nacimiento, sexo, nivel_tenis, ranking, ciudad, imagen_perfil, telefono } = req.body;

        const perfil = await perfilModel.findById(usuario_id);
        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        await perfilModel.update(usuario_id, { nombres, apellido, dni, fecha_nacimiento, sexo, nivel_tenis, ranking, ciudad, imagen_perfil, telefono });
        res.json({ success: true, message: 'Registro actualizado con éxito' });
    } catch (error) {
        console.error("Error en perfilController.update:", error); 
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

        const perfil = await perfilModel.findById(id);
        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        await perfilModel.delete(id);
        res.json({ success: true, message: 'Registro eliminado con éxito' });
    } catch (error) {
        console.error("Error en perfilController.destroy:", error); 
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
        if (parseInt(id) !== req.usuario.id) {
            return res.status(403).json({ 
                success: false, 
                message: 'Acceso denegado. No podés ver el perfil de otro jugador.' 
            });
        }
        
        const { id } = req.params;
        const perfil = await perfilModel.findById(id);

        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        res.json({ success: true, data: perfil });
    } catch (error) {
        console.error("Error en perfilController.show:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};