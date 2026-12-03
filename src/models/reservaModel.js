const pool = require('../../db');
const dateHelper = require('../helpers/dateHelper');

const crearError = (mensaje, status = 400) => {
    const e= new Error(mensaje);
    e.status = status;
    return e;
};

const formatearFechaMySQL = (date) => {
    // Formatea un objeto Date a 'YYYY-MM-DD HH:mm:ss' para MySQL
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const horaAMinutos = (horaStr) => {
    // De 'HH:MM:SS' o 'HH:MM' a minutos totales del día
    const [hh, mm] = String(horaStr).split(':').map(Number);
    return hh * 60 + (mm || 0);
};

// Verifica que el turno esté dentro del horario de apertura y cierre del club
const validarHorarioClub = (inicioDate, finDate, horarioApertura, horarioCierre) => {
    if (!horarioApertura || !horarioCierre) return true;

    const aperturaMin = horaAMinutos(horarioApertura);
    let cierreMin = horaAMinutos(horarioCierre);
    if (cierreMin === 0) cierreMin = 24 * 60;

    const inicioMin = inicioDate.getHours() * 60 + inicioDate.getMinutes();
    let finMin = finDate.getHours() * 60 + finDate.getMinutes();
    if (finMin === 0 && finDate > inicioDate) finMin = 24 * 60;

    const diffHoras = (finDate - inicioDate) / (1000 * 60 * 60);
    if (diffHoras > 24 || finMin <= inicioMin) return false;

    return inicioMin >= aperturaMin && finMin <= cierreMin;
};

exports.create = async ({ cancha_id, jugador_id, partido_id = null, fecha_hora_inicio, fecha_hora_fin, estado_pago = 'pendiente' }) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction(); // la reserva dentro de una transacción validando disponibilidad, horarios y precio
        const inicioDate = new Date(fecha_hora_inicio);
        const finDate = new Date(fecha_hora_fin);
        const inicioSQL = formatearFechaMySQL(inicioDate);
        const finSQL = formatearFechaMySQL(finDate);

        const [canchas] = await conn.query(`SELECT c.*, cl.horario_apertura, cl.horario_cierre FROM canchas c JOIN perfiles_club cl ON c.usuario_id = cl.usuario_id WHERE c.id_cancha = ? FOR UPDATE`,
            [cancha_id]
        );

        if (canchas.length === 0) { throw crearError('La cancha seleccionada no existe.', 404); }
        const cancha = canchas[0];
        if (cancha.estado && cancha.estado.toLowerCase() !== 'disponible') { throw crearError('La cancha seleccionada no está disponible actualmente.', 400); }

        if (!validarHorarioClub(inicioDate, finDate, cancha.horario_apertura, cancha.horario_cierre)) {
            throw crearError( `El turno está fuera del horario de atención del club (${cancha.horario_apertura} a ${cancha.horario_cierre}).`, 400 );
        }

        const [solapadasCancha] = await conn.query(`SELECT id_reserva FROM reservas WHERE cancha_id = ? AND estado != 'cancelada' AND fecha_hora_inicio < ? AND fecha_hora_fin > ?`,
            [cancha_id, finSQL, inicioSQL]
        );

        if (solapadasCancha.length > 0) { throw crearError('El horario seleccionado ya se encuentra reservado.', 409);}

        const [solapadasJugador] = await conn.query( `SELECT id_reserva FROM reservas WHERE jugador_id = ? AND estado != 'cancelada' AND fecha_hora_inicio < ? AND fecha_hora_fin > ?`,
            [jugador_id, finSQL, inicioSQL]
        );

        if (solapadasJugador.length > 0) { throw crearError('Ya tenés otra reserva activa en esa misma franja horaria.', 409); }

        const duracionHoras = (finDate - inicioDate) / (1000 * 60 * 60);
        const tarifaHora = Number(cancha.precio_hora ?? cancha.precio ?? 0);
        const precio_total = Number((duracionHoras * tarifaHora).toFixed(2));
        const fecha_creacion = dateHelper.getCurrentDateTime();
        const estado = 'confirmada';

        const [resultado] = await conn.query(`INSERT INTO reservas (cancha_id, jugador_id, partido_id, fecha_hora_inicio, fecha_hora_fin, estado, precio_total, estado_pago, creada_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [cancha_id, jugador_id, partido_id, inicioSQL, finSQL, estado, precio_total, estado_pago, fecha_creacion]
        );

        await conn.commit();
        return { id_reserva: resultado.insertId, cancha_id, jugador_id, partido_id, fecha_hora_inicio: inicioSQL, fecha_hora_fin: finSQL, estado, precio_total, estado_pago };
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
};

exports.findByCreador = async (id) => {
    try {
        const query = 'SELECT r.*, c.nombre as nombre_cancha, cl.nombre AS nombre_club FROM reservas r JOIN canchas c ON r.cancha_id = c.id_cancha JOIN perfiles_club cl ON c.usuario_id = cl.usuario_id WHERE r.jugador_id = ?';
        const [rows] = await pool.query(query, [id]);
        return rows;
    }catch(error){
        throw error;
    }
};

exports.findByClub = async (id) => {
    try {
        const query = `SELECT r.*, CONCAT(j.nombres, ' ', j.apellido) AS nombre_jugador, j.telefono AS telefono_jugador, c.nombre as nombre_cancha FROM reservas r JOIN canchas c ON r.cancha_id = c.id_cancha JOIN perfiles_jugador j ON r.jugador_id = j.usuario_id WHERE c.usuario_id = ?`;
        const [rows] = await pool.query(query, [id]);
        return rows;
    }catch(error){
        throw error;
    }
};

exports.reprogramar = async (id_reserva, usuario, { fecha_hora_inicio, fecha_hora_fin, cancha_id }) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [rows] = await conn.query( `SELECT r.*, c.usuario_id AS club_usuario_id FROM reservas r JOIN canchas c ON r.cancha_id = c.id_cancha WHERE r.id_reserva = ? FOR UPDATE`,
            [id_reserva]
        );

        if (rows.length === 0) { throw crearError('Reserva no encontrada.', 404); }

        const reserva = rows[0];
        const jugadorCreador = usuario.rol === 'jugador' && reserva.jugador_id === usuario.id;
        const clubDeLaReserva = usuario.rol === 'club' && reserva.club_usuario_id === usuario.id;

        if (!jugadorCreador && !clubDeLaReserva) { throw crearError('Acceso denegado. No tenés permisos para reprogramar esta reserva.', 403); }
        if (reserva.estado === 'cancelada') { throw crearError('No se puede reprogramar una reserva cancelada.', 400); }

        const ahora = new Date();
        const inicioOriginal = new Date(reserva.fecha_hora_inicio);

        if (jugadorCreador) {
            const horasAnticipacion = (inicioOriginal - ahora) / (1000 * 60 * 60);
            if (horasAnticipacion < 24) { throw crearError('Solo podés reprogramar con al menos 24 horas de anticipación.', 400); }
        }

        const nuevaCanchaId = cancha_id || reserva.cancha_id;
        const nuevoInicio = new Date(fecha_hora_inicio);
        const nuevoFin = new Date(fecha_hora_fin);
        const inicioSQL = formatearFechaMySQL(nuevoInicio);
        const finSQL = formatearFechaMySQL(nuevoFin);

        const [canchas] = await conn.query(`SELECT c.*, cl.horario_apertura, cl.horario_cierre FROM canchas c JOIN perfiles_club cl ON c.usuario_id = cl.usuario_id WHERE c.id_cancha = ? FOR UPDATE`,
            [nuevaCanchaId]
        );

        if (canchas.length === 0) {
            throw crearError('La cancha seleccionada no existe.', 404);
        }

        const cancha = canchas[0];

        if (clubDeLaReserva && cancha.usuario_id !== usuario.id) {
            throw crearError('No podés reprogramar hacia una cancha de otro club.', 403);
        }

        if (cancha.estado && cancha.estado.toLowerCase() !== 'disponible') {
            throw crearError('La cancha seleccionada no está disponible.', 400);
        }

        if (!validarHorarioClub(nuevoInicio, nuevoFin, cancha.horario_apertura, cancha.horario_cierre)) {
            throw crearError(`El nuevo horario está fuera de la franja del club (${cancha.horario_apertura} a ${cancha.horario_cierre}).`, 400 );
        }

        const [solapadasCancha] = await conn.query(
            `SELECT id_reserva FROM reservas WHERE cancha_id = ? AND id_reserva != ? AND estado != 'cancelada' AND fecha_hora_inicio < ? AND fecha_hora_fin > ?`,
            [nuevaCanchaId, id_reserva, finSQL, inicioSQL]
        );

        if (solapadasCancha.length > 0) {
            throw crearError('El nuevo horario elegido ya está ocupado.', 409);
        }

        const [solapadasJugador] = await conn.query(
            `SELECT id_reserva FROM reservas WHERE jugador_id = ? AND id_reserva != ? AND estado != 'cancelada' AND fecha_hora_inicio < ? AND fecha_hora_fin > ?`,
            [reserva.jugador_id, id_reserva, finSQL, inicioSQL]
        );

        if (solapadasJugador.length > 0) {
            throw crearError('El jugador ya tiene otra reserva en ese nuevo horario.', 409);
        }

        const duracionHoras = (nuevoFin - nuevoInicio) / (1000 * 60 * 60);
        const tarifaHora = Number(cancha.precio_hora ?? cancha.precio ?? 0);
        const precio_total = Number((duracionHoras * tarifaHora).toFixed(2));

        await conn.query( `UPDATE reservas SET cancha_id = ?, fecha_hora_inicio = ?, fecha_hora_fin = ?, precio_total = ? WHERE id_reserva = ?`,
            [nuevaCanchaId, inicioSQL, finSQL, precio_total, id_reserva]
        );

        await conn.commit();
        return { id_reserva: Number(id_reserva), cancha_id: nuevaCanchaId, fecha_hora_inicio: inicioSQL, fecha_hora_fin: finSQL, precio_total };
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
};

exports.cancelar = async (id_reserva, usuario) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [rows] = await conn.query( `SELECT r.*, c.usuario_id AS club_usuario_id FROM reservas r JOIN canchas c ON r.cancha_id = c.id_cancha WHERE r.id_reserva = ? FOR UPDATE`,
            [id_reserva]
        );

        if (rows.length === 0) { throw crearError('Reserva no encontrada.', 404); }

        const reserva = rows[0];
        const jugadorCreador = usuario.rol === 'jugador' && reserva.jugador_id === usuario.id;
        const clubDeLaReserva = usuario.rol === 'club' && reserva.club_usuario_id === usuario.id;

        if (!jugadorCreador && !clubDeLaReserva) { throw crearError('Acceso denegado. No tenés permisos para cancelar esta reserva.', 403); }
        if (reserva.estado === 'cancelada') { throw crearError('Esta reserva ya se encuentra cancelada.', 400); }

        const ahora = new Date();
        const inicioDate = new Date(reserva.fecha_hora_inicio);
        if (inicioDate <= ahora) { throw crearError('No se puede cancelar un turno que ya comenzó o finalizó.', 400); }

        if (jugadorCreador) {
            const horasAnticipacion = (inicioDate - ahora) / (1000 * 60 * 60);
            if (horasAnticipacion < 24) { throw crearError('El plazo límite de cancelación sin penalidad (24 horas previas) ha expirado. Comunicate con el club.', 400); }
        }

        await conn.query(`UPDATE reservas SET estado = 'cancelada' WHERE id_reserva = ?`, [id_reserva]);
        await conn.commit();
        return { id_reserva: Number(id_reserva), estado: 'cancelada' };
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
};