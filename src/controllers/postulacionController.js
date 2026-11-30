const postulacionModel = require('../models/postulacionModel');

// 	id_postulacion, partido_id, jugador_id, estado, fecha_postulacion, fecha_modificacion

exports.store = async (req, res) => {
    try {
        const jugador_id = req.usuario.id;
        const {partido_id} = req.body;
        await postulacionModel.create({ partido_id, jugador_id, estado: 'pendiente' });
        res.json({ success: true, message: 'Registro creado con éxito' });
    } catch (error) {
        console.error("Error en postulacionController.store:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

exports.findByPostulante = async (req, res) => {
    try {
        const { usuario_id } = req.params;
        const postulacion = await postulacionModel.findByPostulante(usuario_id);
        res.json({ success: true, data: postulacion });
    } catch (error) {
        console.error("Error en postulacionController.show:", error); 
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
};

exports.findByPartido = async (req, res) => {
    try {
        const { partido_id } = req.params;
        const postulacion = await postulacionModel.findByPartido(partido_id);
        res.json({ success: true, data: postulacion });
    } catch (error) {
        console.error("Error en postulacionController.show:", error); 
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
};

exports.updateEstado = async (req, res) => {
    try {
        const { id_postulacion } = req.params;
        const { estado } = req.body;
        await postulacionModel.updateEstado(id_postulacion, estado);
        res.json({ success: true, message: 'Estado actualizado' });
    } catch (error) {
        console.error("Error en postulacionController.show:", error); 
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
};