const reservaModel = require('../models/reservaModel');

// Funciones para la tabla Reservas que ya están en Model: Index (all)
// id_reserva, cancha_id, jugador_id, partido_id, fecha_hora_inicio, fecha_hora_fin, estado, precio_total, estado_pago, creada_en

exports.store = async (req, res) => {
    try {
        const jugador_id = req.usuario.id;
        const {cancha_id, partido_id, fecha_hora_inicio, fecha_hora_fin, estado, precio_total, estado_pago } = req.body;
        await reservaModel.create({ cancha_id, jugador_id, partido_id, fecha_hora_inicio, fecha_hora_fin, estado, precio_total, estado_pago });
        res.json({ success: true, message: 'Registro creado con éxito' });
    } catch (error) {
        console.error("Error en reservaController.store:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

exports.findByClub = async (req, res) => {
    try {
        const { usuario_id } = req.params;
        const reserva = await reservaModel.findByClub(usuario_id);
        res.json({ success: true, data: reserva });
    } catch (error) {
        console.error("Error en reservaController.show:", error); 
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
};

exports.findByCreador = async (req, res) => {
    try {
        const { usuario_id } = req.params;
        const reserva = await reservaModel.findByCreador(usuario_id);
        res.json({ success: true, data: reserva });
    } catch (error) {
        console.error("Error en reservaController.show:", error); 
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
};