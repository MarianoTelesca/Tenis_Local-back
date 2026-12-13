const canchaModel = require('../models/canchaModel');

exports.store = async (req, res) => { // función "Create"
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

exports.update = async (req, res) => { // función "Update"
    try {
        const { id_cancha } = req.params;
        const usuario_id = req.usuario.id;
        const { nombre, techada, iluminacion, precio_hora } = req.body;

        if (!nombre || !precio_hora || Number(precio_hora) <= 0) { return res.status(400).json({ success: false, message: 'El nombre y un precio válido son obligatorios.' }); }

        const cancha = await canchaModel.findById(id_cancha);
        if (!cancha) { return res.status(404).json({ success: false, message: 'Registro no encontrado' }); }
        if (String(cancha.usuario_id) !== String(req.usuario.id)) { return res.status(403).json({ success: false, message: 'No tenés permiso para editar esta cancha' }); }

        await canchaModel.update(id_cancha, usuario_id, { nombre, techada, iluminacion, precio_hora, });
        res.json({ success: true, message: 'Cancha actualizada correctamente',
            data: { id_cancha: Number(id_cancha), nombre, techada: techada ? 1 : 0, iluminacion: iluminacion ? 1 : 0, precio_hora: Number(precio_hora) }
        });
    } catch (error) {
        console.error("Error en canchaController.update:", error); 
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
}

exports.inhabilitar = async (req, res) => { // función "Inhabilitar"
    try {
        const { id_cancha } = req.params;
        const usuario_id = req.usuario.id;
        const { estado } = req.body;

        if (!['Disponible', 'Inactiva'].includes(estado)) { return res.status(400).json({ success: false, message: 'Estado inválido.' }); }

        const cancha = await canchaModel.findById(id_cancha);
        if (!cancha) { return res.status(404).json({ success: false, message: 'Registro no encontrado.' }); }
        if (String(cancha.usuario_id) !== String(usuario_id)) { return res.status(403).json({ success: false, message: 'No tenés permiso para modificar esta cancha.' }); }

        const { reservasFuturas } = await canchaModel.inhabilitar(id_cancha, usuario_id, estado);

        let mensaje = 'La cancha volvió a estar disponible para recibir reservas.';
        if (estado === 'Inactiva') {
            mensaje = reservasFuturas > 0 ? `Tenés ${reservasFuturas} ${reservasFuturas === 1 ? 'reserva ya tomada que debés cumplir' : 'reservas ya tomadas que debés cumplir'}. A partir de ahora no se podrán tomar nuevos turnos en esta cancha hasta que la rehabilites.` : 'A partir de ahora no se podrán tomar nuevos turnos en esta cancha hasta que la rehabilites.';
        }
        res.json({ success: true, message: mensaje, data: { id_cancha: Number(id_cancha), estado } });
    } catch (error) {
        console.error("Error en canchaController.cambiarEstado:", error);
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
};