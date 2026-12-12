const pool = require('../../db');

exports.all = async() => {
    const query = `SELECT pc.*, COUNT(c.id_cancha) AS cant_canchas, GROUP_CONCAT(DISTINCT c.superficie) AS superficies, MIN(c.precio_hora) AS precio_min, MAX(c.precio_hora) AS precio_max FROM perfiles_club pc LEFT JOIN canchas c ON pc.usuario_id = c.usuario_id GROUP BY pc.usuario_id`

    try{
        const [results] = await pool.query(query);
        return results;
    }catch(error){
        throw error;
    }
}

exports.create = async ({ usuario_id, nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil }) => {
    // En este caso incluimos usuario_id porque lo vamos a conectar con el id de la tabla Usuarios
    try{
    const query = 'INSERT INTO perfiles_club (usuario_id, nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    await pool.query(query, [usuario_id, nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil]);
    }catch(error){
        throw error;
    }
};

exports.update = async (id, {nombre, telefono, horario_apertura, horario_cierre, servicios_extra }) => {
    const query = 'UPDATE perfiles_club SET nombre=?, telefono=?, horario_apertura=?, horario_cierre=?, servicios_extra=? WHERE usuario_id = ?';
    await pool.query(query, [nombre, telefono, horario_apertura, horario_cierre, servicios_extra, id]);
};

exports.delete = async (id) => {
    const query = 'DELETE FROM perfiles_club WHERE usuario_id = ?';
    await pool.query(query, [id]);
};

exports.findById = async (id) => {
    try {
        const query = 'SELECT pc.*, u.email AS email FROM perfiles_club pc INNER JOIN usuarios u ON pc.usuario_id = u.id WHERE pc.usuario_id = ?';
        const [rows] = await pool.query(query, [id]);
        return rows[0];
    }catch(error){
        throw error;
    }

};