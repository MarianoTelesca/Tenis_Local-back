const pool = require('../../db');
const bcrypt = require('bcrypt'); // Dependencia para el cifrado de contraseñas
const dateHelper = require('../helpers/dateHelper'); // Helper para agregar la fecha en la Base de Datos

//Funciones para la tabla Usuarios: CREATE, LOGIN, FIND BY ID, FIND BY EMAIL, DELETE.
//Cambié todo lo que decía contraseña en el código por 'pass', para evitar la ñ

//*CREATE* Función para insertar nuevos registros en la base de datos
exports.create = async ({ email, pass, rol = "jugador", is_admin = false }) => {
    const pass_encriptada = await bcrypt.hash(pass, 10); // Encriptamos la contraseña
    const adminStatus = is_admin ? 1 : 0;
    const fecha_creacion = dateHelper.getCurrentDateTime();
    const query = 'INSERT INTO usuarios (email, pass, rol, is_admin, fecha_creacion) VALUES (?, ?, ?, ?, ?)';
    const [resultado] = await pool.query(query, [email, pass_encriptada, rol, adminStatus, fecha_creacion]);
    return resultado;
};

//*LOGIN* Función para loguearse, comparando usuario y contraseña con la base de datos
exports.login = async (email, pass_ingresada) => {
    const usuario = await this.findByEmail(email);
    if(!usuario){ return null; }
    // Hay que comparar la contraseña ingresada con la de la BD (que ya está hasheada)
    const is_pass_valida = await bcrypt.compare(pass_ingresada, usuario.pass);

    if (is_pass_valida) {
        //Devolvemos el usuario si la contraseña es valida, y también borramos la contraseña para evitar que se filtre de alguna manera
        delete usuario.pass;
        return usuario;
    } else {
        return null;
    }
};

//*FIND BY ID* Función para traer un registro especifico de la base de datos según el ID
exports.findById = async (id) => {
    try {
        const query = 'SELECT * FROM usuarios WHERE id = ?';
        const [rows] = await pool.query(query, [id]);
        return rows[0];
    }catch(error){
        throw error;
    }
};

exports.findByEmail = async (email) => {
    const query = 'SELECT * FROM usuarios WHERE email = ?';
    const [rows] = await pool.query(query, [email]);
    
    return rows.length > 0 ? rows[0] : null;
};

//*DELETE* Función para eliminar un registro de la base de datos
exports.delete = async (id) => {
    const query = 'DELETE FROM usuarios WHERE id = ?';
    await pool.query(query, [id]);
};