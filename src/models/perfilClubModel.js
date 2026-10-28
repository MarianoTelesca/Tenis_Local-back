const pool = require('../../db');

//Funciones para la tabla Perfiles_Club: ALL, CREATE, UPDATE, DELETE, FINDBYID.

//*ALL* Función para traer todos los resultados de la base de datos
exports.all = async() => {
    const query = `SELECT * FROM perfiles_club`

    try{
        const [results] = await pool.query(query);
        return results;
    }catch(error){
        throw error;
    }
}

//*CREATE* Función para insertar nuevos registros en la base de datos
exports.create = async ({ usuario_id, nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil }) => {
    // En este caso incluimos usuario_id porque lo vamos a conectar con el id de la tabla Usuarios
    try{
    const query = 'INSERT INTO perfiles_club (usuario_id, nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    await pool.query(query, [usuario_id, nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil]);
    }catch(error){
        throw error;
    }
};

//*UPDATE* Función para actualizar registros en la base de datos
exports.update = async (id, {nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil  }) => {
    const query = 'UPDATE perfiles_club SET nombre = ?, direccion = ?, ciudad = ?, telefono = ?, cantidad_canchas = ?, horario_apertura = ?, horario_cierre = ?, servicios_extra = ?, foto_perfil = ? WHERE usuario_id = ?';
    await pool.query(query, [nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil , id]);
};

//*DELETE* Función para eliminar un registro de la base de datos
exports.delete = async (id) => {
    const query = 'DELETE FROM perfiles_club WHERE usuario_id = ?';
    await pool.query(query, [id]);
};

//*FIND BY ID* Función para traer un registro especifico de la base de datos según el ID
exports.findById = async (id) => {
    try {
        const query = 'SELECT * FROM perfiles_club WHERE usuario_id = ?';
        const [rows] = await pool.query(query, [id]);
        return rows[0];
    }catch(error){
        throw error;
    }

};