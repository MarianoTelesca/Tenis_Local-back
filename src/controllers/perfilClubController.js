const perfilClubModel = require('../models/perfilClubModel');

// Por convención, hay algunos nombres establecidos para las funciones del controller
// Funciones para la tabla Perfiles que ya están en Model: Index (all), Store (create), Update, Destroy (delete), Show (FindById).

// *INDEX* llama a la función "All" que trae todos los resultados de la tabla de la BD
exports.index = async(req, res) => {
    try{
        const results = await perfilClubModel.all();
        res.json({success: true, results})
    }catch(error){
        console.error("Error en perfilClubController.index:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
}

// *STORE* llama a la función "Create" que inserta un registro nuevo en la base de datos
exports.store = async (req, res) => {
    try {
        const { usuario_id, nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil } = req.body;
        await perfilClubModel.create({ usuario_id, nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil });
        res.json({ success: true, message: 'Registro creado con éxito' });
    } catch (error) {
        console.error("Error en perfilClubController.store:", error); 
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
        const { nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil } = req.body;

        const perfil = await perfilClubModel.findById(id);
        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        await perfilClubModel.update(usuario_id, { nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil });
        res.json({ success: true, message: 'Registro actualizado con éxito' });
    } catch (error) {
        console.error("Error en perfilClubController.update:", error); 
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

        const perfil = await perfilClubModel.findById(id);
        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        await perfilClubModel.delete(id);
        res.json({ success: true, message: 'Registro eliminado con éxito' });
    } catch (error) {
        console.error("Error en perfilClubController.destroy:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *SHOW* llama a la función "FindById" que busca un registro especifico de la base de datos según el ID, pero tenes que estar logueado
exports.show = async (req, res) => {
    try {

        // req.usuario.id viene directo del Token & req.params.id viene de la URL. Si no coinciden, lo rebotamos.
        const { id } = req.params;
        if (parseInt(id) !== req.usuario.id) {
            return res.status(403).json({ 
                success: false, 
                message: 'Acceso denegado. No podés ver el perfil de otro Club.' 
            });
        }
        const perfil = await perfilClubModel.findById(id);

        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        res.json({ success: true, data: perfil });
    } catch (error) {
        console.error("Error en perfilClubController.show:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *SHOW PUBLICO* al igual que Show, llama a "FindById" que busca un registro especifico de la base de datos según el ID
exports.showPublico = async (req, res) => {
    try {
        const { id } = req.params;
        const perfil = await perfilClubModel.findById(id);

        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        res.json({ success: true, data: perfil });
    } catch (error) {
        console.error("Error en perfilClubController.show:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};