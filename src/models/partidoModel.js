const pool = require('../../db');
const dateHelper = require('../helpers/dateHelper');

exports.all = async() => {
    const query = `SELECT p.*, CONCAT(pj.nombres, ' ', pj.apellido) AS nombre_creador, pc.nombre AS nombre_club
        FROM partidos p JOIN perfiles_jugador pj ON p.creador_id = pj.usuario_id LEFT JOIN perfiles_club pc ON p.club_id = pc.usuario_id
        WHERE p.fecha_hora >= NOW()`;

    try{
        const [results] = await pool.query(query);
        return results;
    }catch(error){
        throw error;
    }
}

exports.create = async ({ creador_id, titulo, fecha_hora, tipo_partido, cupos_totales, nivel_requerido, superficie, club_id, ubicacion_texto, estado}) => {
    const fecha_creacion = dateHelper.getCurrentDateTime();
    
    try{
        const query = 'INSERT INTO partidos (creador_id, titulo, fecha_hora, tipo_partido, cupos_totales, nivel_requerido, superficie, club_id, ubicacion_texto, estado, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
        await pool.query(query, [creador_id, titulo, fecha_hora, tipo_partido, cupos_totales, nivel_requerido, superficie, club_id, ubicacion_texto, estado, fecha_creacion]);
    }catch(error){
        throw error;
    }
};

exports.findByCreador = async (creador_id) => {
    const query = `SELECT p.*, pc.nombre AS nombre_club FROM partidos p LEFT JOIN perfiles_club pc ON p.club_id = pc.usuario_id WHERE p.creador_id = ?`;

    try {
        const [results] = await pool.query(query, [creador_id]);
        return results;
    } catch (error) {
        throw error;
    }
};

exports.obtenerPartidoConPostulaciones = async (idPartido) => {
    const [rows] = await pool.query(`SELECT p.*, (SELECT COUNT(*) FROM postulaciones pos WHERE pos.partido_id = p.id_partido AND pos.estado = 'aceptada') AS aceptadas_count FROM partidos p WHERE p.id_partido = ?`, [idPartido] );
    return rows[0] || null;
};

exports.cancelarPartido = async (idPartido) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        await connection.query(`UPDATE partidos SET estado = 'cancelado' WHERE id_partido = ?`, [idPartido] );
        const [resPostulaciones] = await connection.query(`UPDATE postulaciones SET estado = 'rechazada' WHERE partido_id = ? AND estado = 'pendiente'`, [idPartido] );
        await connection.commit();
        return resPostulaciones.affectedRows;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};