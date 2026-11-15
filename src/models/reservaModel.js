const pool = require('../../db');
const dateHelper = require('../helpers/dateHelper');

//Funciones para la tabla Reservas: STORE.
// id_reserva	cancha_id	jugador_id	partido_id	fecha_hora_inicio	fecha_hora_fin	estado	precio_total	estado_pago	creada_en

exports.create = async ({ cancha_id, jugador_id, partido_id, fecha_hora_inicio, fecha_hora_fin, estado, precio_total, estado_pago}) => {
    const fecha_creacion = dateHelper.getCurrentDateTime();
    
    try{
        const query = 'INSERT INTO reservas (cancha_id, jugador_id, partido_id, fecha_hora_inicio, fecha_hora_fin, estado, precio_total, estado_pago, creada_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
        await pool.query(query, [cancha_id, jugador_id, partido_id, fecha_hora_inicio, fecha_hora_fin, estado, precio_total, estado_pago, fecha_creacion]);
    }catch(error){
        throw error;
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