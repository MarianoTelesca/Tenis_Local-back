const pool = require('../../db');

//Funciones para la tabla Canchas: CREATE, FINDBYCLUBID, FINDBYID, UPDATE, DELETE.

//*CREATE* Función para insertar nuevos registros en la base de datos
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

//*UPDATE* Función para actualizar registros en la base de datos
exports.update = async (id_cancha, { nombre, superficie, techada, iluminacion, estado, precio_hora }) => {
    const query = 'UPDATE canchas SET nombre = ?, superficie = ?, techada = ?, iluminacion = ?, estado = ?, precio_hora = ? WHERE id_cancha = ?';
    await pool.query(query, [nombre, superficie, techada, iluminacion, estado, precio_hora, id_cancha]);
};

//*DELETE* Función para eliminar un registro de la base de datos
exports.delete = async (id_cancha) => {
    const query = 'DELETE FROM canchas WHERE id_cancha = ?';
    await pool.query(query, [id_cancha]);
};