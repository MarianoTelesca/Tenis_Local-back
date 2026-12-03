const reservaModel = require('../models/reservaModel');

const validarRangoFechas = (fecha_hora_inicio, fecha_hora_fin) => {
    if (!fecha_hora_inicio || !fecha_hora_fin) { return 'Las fechas y horarios de inicio y fin son obligatorios.'; }

    const inicio = new Date(fecha_hora_inicio);
    const fin = new Date(fecha_hora_fin);

    if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) { return 'El formato de fecha y hora no es válido.'; }
    if (fin <= inicio) { return 'La hora de finalización debe ser posterior a la hora de inicio.'; }

    const duracionMinutos = (fin - inicio) / (1000 * 60);
    if (duracionMinutos < 60) { return 'La duración mínima de una reserva es de 1 hora.'; }

    const ahora = new Date();
    const minAnticipacion = new Date(ahora.getTime() + 60 * 60 * 1000);
    const maxAnticipacion = new Date(ahora.getTime() + 14 * 24 * 60 * 60 * 1000);
    if (inicio < minAnticipacion) { return 'Los turnos deben reservarse con al menos 1 hora de anticipación.'; }
    if (inicio > maxAnticipacion) { return 'No se pueden realizar reservas con más de 14 días de antelación.'; }

    return null;
};

exports.store = async (req, res) => {
    try {
        if (req.usuario.rol !== 'jugador') { return res.status(403).json({ success: false, message: 'Solo los usuarios con rol jugador pueden crear reservas.' }); }
        const jugador_id = req.usuario.id;
        const {cancha_id, partido_id, fecha_hora_inicio, fecha_hora_fin, estado_pago } = req.body;
        if (!cancha_id) { return res.status(400).json({ success: false, message: 'El ID de la cancha es obligatorio.' }); }

        const errorFechas = validarRangoFechas(fecha_hora_inicio, fecha_hora_fin);
        if (errorFechas) { return res.status(400).json({ success: false, message: errorFechas }); }

        const pagosPermitidos = ['pendiente', 'pagado', 'en_administracion'];
        const pagoFinal = pagosPermitidos.includes(estado_pago) ? estado_pago : 'pendiente';

        const nuevaReserva = await reservaModel.create({ cancha_id, jugador_id, partido_id: partido_id || null, fecha_hora_inicio, fecha_hora_fin, estado_pago: pagoFinal });
        res.status(201).json({ success: true, message: 'Reserva confirmada con éxito.', data: nuevaReserva });
    } catch (error) {
        console.error("Error en reservaController.store:", error); 
        const status = error.status || 500;
        res.status(status).json({ success: false, message: error.status ? error.message : `Error al crear la reserva: ${error.message}` });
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

exports.reprogramar = async (req, res) => {
    try {
        const { id } = req.params;
        const { fecha_hora_inicio, fecha_hora_fin, cancha_id } = req.body;
        const errorFechas = validarRangoFechas(fecha_hora_inicio, fecha_hora_fin);
        
        if (errorFechas) { return res.status(400).json({ success: false, message: errorFechas }); }

        const resultado = await reservaModel.reprogramar(id, req.usuario, {fecha_hora_inicio, fecha_hora_fin, cancha_id });
        res.json({ success: true, message: 'Reserva reprogramada con éxito.', data: resultado });
    } catch (error) {
        console.error("Error en reservaController.reprogramar:", error);
        const status = error.status || 500;
        res.status(status).json({ success: false, message: error.status ? error.message : `Error al reprogramar la reserva: ${error.message}` });
    }
};

exports.cancelar = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await reservaModel.cancelar(id, req.usuario);
        res.json({ success: true, message: 'Reserva cancelada con éxito.', data: resultado });
    } catch (error) {
        console.error("Error en reservaController.cancelar:", error);
        const status = error.status || 500;
        res.status(status).json({ success: false, message: error.status ? error.message : `Error al cancelar la reserva: ${error.message}` });
    }
};