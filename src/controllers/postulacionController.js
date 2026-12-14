const postulacionModel = require('../models/postulacionModel');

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
        const resultado = await postulacionModel.updateEstado(id_postulacion, estado);
        res.json({ success: true, message: 'Estado actualizado', data: resultado });
    } catch (error) {
        console.error("Error en postulacionController.updateEstado:", error); 
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
};

exports.cancelar = async (req, res) => {
    try {
        const { id_postulacion } = req.params;
        const jugador_id = req.usuario.id;
        const resultado = await postulacionModel.cancelar(id_postulacion, jugador_id);

        if (resultado.affectedRows === 0) {
            return res.status(400).json({ success: false, message: 'No se pudo cancelar.'});
        }
        res.json({ success: true, message: 'Postulación cancelada' });
    } catch (error) {
        console.error("Error en postulacionController.cancelar:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};