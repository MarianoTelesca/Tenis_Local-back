const pool = require('../../db');
const dateHelper = require('../helpers/dateHelper');

//id_partido, creador_id, titulo, fecha_hora, tipo_partido, cupos_totales, nivel_requerido, superficie, club_id, ubicacion_texto, estado, creado_en

exports.all = async() => {
    // join para traer el nombre del creador del partido y el nombre del club donde se jugaría
    const query = `
        SELECT p.*, 
            CONCAT(pj.nombres, ' ', pj.apellido) AS nombre_creador, pc.nombre AS nombre_club
        FROM partidos p
        JOIN perfiles_jugador pj ON p.creador_id = pj.usuario_id
        LEFT JOIN perfiles_club pc ON p.club_id = pc.usuario_id
        ORDER BY p.fecha_hora ASC`;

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