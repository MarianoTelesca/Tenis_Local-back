const pool = require('../../db');

exports.create = async ({ usuario_id, nombre, superficie, techada, iluminacion, estado, precio_hora, creado_en }) => {
    try{
        const query = 'INSERT INTO canchas (usuario_id, nombre, superficie, techada, iluminacion, estado, precio_hora, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
        await pool.query(query, [usuario_id, nombre, superficie, techada, iluminacion, estado, precio_hora, creado_en]);
    }catch(error){
        throw error;
    }
};

//*FIND BY CLUB ID* Función para traer todos los registros de un club de la base de datos
exports.findByClubId = async (id) => {
    try {
        const query = 'SELECT * FROM canchas WHERE usuario_id = ?';
        const [rows] = await pool.query(query, [id]);
        return rows;
    }catch(error){
        throw error;
    }
};

//*FIND BY ID* Función para traer un registro especifico de la base de datos según el ID
exports.findById = async (id_cancha) => {
    try {
        const query = 'SELECT * FROM canchas WHERE id_cancha = ?';
        const [rows] = await pool.query(query, [id_cancha]);
        return rows[0];
    }catch(error){
        throw error;
    }
};

exports.update = async (id_cancha, usuario_id, { nombre, techada, iluminacion, precio_hora }) => {
    try {
        const query = 'UPDATE canchas SET nombre = ?, techada = ?, iluminacion = ?, precio_hora = ? WHERE id_cancha = ? AND usuario_id = ?';
        const [resultado] = await pool.query(query, [nombre, precio_hora, iluminacion ? 1 : 0, techada ? 1 : 0, id_cancha, usuario_id ]);
        return resultado;
    } catch (error) {
        throw error;
    }
};

exports.inhabilitar = async (id_cancha, usuario_id, nuevoEstado) => {
    const queryUpdate = 'UPDATE canchas SET estado = ? WHERE id_cancha = ? AND usuario_id = ?';
    const [result] = await pool.query(queryUpdate, [nuevoEstado, id_cancha, usuario_id]);

    let reservasFuturas = 0;
    if (nuevoEstado === 'Inactiva') {
        const queryCount = `SELECT COUNT(*) AS total FROM reservas WHERE cancha_id = ? AND estado IN ('pendiente', 'confirmada') AND fecha_hora_inicio >= NOW()`;
        const [rows] = await pool.query(queryCount, [id_cancha]);
        reservasFuturas = rows[0].total;
    }

    return { affectedRows: result.affectedRows, reservasFuturas };
}