const pool = require('../../db');
const dateHelper = require('../helpers/dateHelper');

exports.create = async ({ partido_id, jugador_id, estado }) => {
    const fecha_creacion = dateHelper.getCurrentDateTime();

    try {
        const [existentes] = await pool.query('SELECT id_postulacion, estado FROM postulaciones WHERE partido_id = ? AND jugador_id = ?', [partido_id, jugador_id] );

        if (existentes.length > 0) {
            const previa = existentes[0];
            if (previa.estado === 'cancelada') {
                await pool.query('UPDATE postulaciones SET estado = ?, fecha_postulacion = ?, fecha_modificacion = ? WHERE id_postulacion = ?', ['pendiente', fecha_actual, fecha_actual, previa.id_postulacion] );
                return;
            }
            throw new Error(`Ya tenés una postulación en estado "${previa.estado}" para este partido.`);
        }

        const query = 'INSERT INTO postulaciones (partido_id, jugador_id, estado, fecha_postulacion) VALUES (?, ?, ?, ?)';
        await pool.query(query, [partido_id, jugador_id, estado || 'pendiente', fecha_creacion]);
    } catch (error) {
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
            FROM postulaciones p JOIN partidos pa ON p.partido_id = pa.id_partido JOIN perfiles_jugador j ON p.jugador_id = j.usuario_id WHERE p.partido_id = ? AND p.estado != 'cancelada'`;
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

exports.cancelar = async (id_postulacion, jugador_id) => {
    const fecha_modificacion = dateHelper.getCurrentDateTime();
    try {
        const query = `UPDATE postulaciones SET estado = 'cancelada', fecha_modificacion = ? WHERE id_postulacion = ? AND jugador_id = ? AND estado = 'pendiente'`;
        const [result] = await pool.query(query, [fecha_modificacion, id_postulacion, jugador_id]);
        return result;
    } catch (error) {
        throw error;
    }
}