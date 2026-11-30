const pool = require('../../db');
const dateHelper = require('../helpers/dateHelper');

// 	id_postulacion, partido_id, jugador_id, estado, fecha_postulacion, fecha_modificacion

exports.create = async ({ partido_id, jugador_id, estado }) => {
    const fecha_creacion = dateHelper.getCurrentDateTime();
    
    try{
        const query = 'INSERT INTO postulaciones (partido_id, jugador_id, estado, fecha_postulacion) VALUES (?, ?, ?, ?)';
        await pool.query(query, [partido_id, jugador_id, estado, fecha_creacion]);
    }catch(error){
        throw error;
    }
};

exports.findByPostulante = async (id) => {
    try {
        const query = `SELECT p.*, pa.titulo AS titulo_partido, pa.fecha_hora, pa.tipo_partido, pa.ubicacion_texto
            FROM postulaciones p JOIN partidos pa ON p.partido_id = pa.id_partido WHERE p.jugador_id = ?`;
        const [rows] = await pool.query(query, [id]);
        return rows;
    }catch(error){
        throw error;
    }
};

exports.findByPartido = async (id) => {
    try {
        const query = `SELECT p.*, CONCAT(j.nombres, ' ', j.apellido) AS nombre_jugador, j.telefono AS telefono_jugador, j.nivel_tenis AS nivel_jugador, pa.titulo AS titulo_partido 
            FROM postulaciones p JOIN partidos pa ON p.partido_id = pa.id_partido JOIN perfiles_jugador j ON p.jugador_id = j.usuario_id WHERE p.partido_id = ?`;
        const [rows] = await pool.query(query, [id]);
        return rows;
    }catch(error){
        throw error;
    }
};

exports.updateEstado = async (id_postulacion, estado) => {
    try {
        const query = 'UPDATE postulaciones SET estado = ? WHERE id_postulacion = ?';
        const [result] = await pool.query(query, [estado, id_postulacion]);
        return result;
    } catch (error) {
        throw error;
    }
};