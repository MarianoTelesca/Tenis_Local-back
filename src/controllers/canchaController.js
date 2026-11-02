const canchaModel = require('../models/canchaModel');

// Funciones para la tabla Canchas que ya están en Model: Index (all), Store (create), Update, Destroy (delete), Show (FindById).

// *STORE* llama a la función "Create" que inserta un registro nuevo en la base de datos
exports.store = async (req, res) => {
    try {
        const usuario_id = req.usuario.id;
        const { nombre, superficie, techada, iluminacion, estado, precio_hora, creado_en } = req.body;
        await canchaModel.create({ usuario_id, nombre, superficie, techada, iluminacion, estado, precio_hora, creado_en });
        res.json({ success: true, message: 'Registro creado con éxito' });
    } catch (error) {
        console.error("Error en canchaController.store:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *FindByClubId* llama a la función "FindByClubId" para traer todos los registros de un club
exports.findByClubId = async (req, res) => {
    try {
        const { usuario_id } = req.params;
        const cancha = await canchaModel.findByClubId(usuario_id);
        res.json({ success: true, data: cancha });
    } catch (error) {
        console.error("Error en canchaController.show:", error); 
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
};

// *SHOW* llama a la función "FindById" que busca un registro especifico de la base de datos según el ID
exports.show = async (req, res) => {
    try {
        const { id_cancha } = req.params;
        const cancha = await canchaModel.findById(id_cancha);

        if (!cancha) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        res.json({ success: true, data: cancha });
    } catch (error) {
        console.error("Error en canchaController.show:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *UPDATE* llama a la función "Update" para actualizar un registro en la base de datos
exports.update = async (req, res) => {
    try {
        const { id_cancha } = req.params;
        const { nombre, superficie, techada, iluminacion, estado, precio_hora } = req.body;

        const cancha = await canchaModel.findById(id_cancha);
        if (!cancha) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        if (cancha.usuario_id !== req.usuario.id) {
            return res.status(403).json({ success: false, message: 'No tenés permiso para editar esta cancha' });
        }

        await canchaModel.update(id_cancha, { nombre, superficie, techada, iluminacion, estado, precio_hora });
        res.json({ success: true, message: 'Registro actualizado con éxito' });
    } catch (error) {
        console.error("Error en canchaController.update:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *DESTROY* llama a la función "Delete" para eliminar un registro de la base de datos
exports.destroy = async (req, res) => {
    try {
        const { id_cancha } = req.params;

        const cancha = await canchaModel.findById(id_cancha);
        if (!cancha) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        if (cancha.usuario_id !== req.usuario.id) {
            return res.status(403).json({ success: false, message: 'No tenés permiso para eliminar esta cancha' });
        }

        await canchaModel.delete(id_cancha);
        res.json({ success: true, message: 'Registro eliminado con éxito' });
    } catch (error) {
        console.error("Error en canchaController.destroy:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};