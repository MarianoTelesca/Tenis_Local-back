const partidoModel = require('../models/partidoModel');

exports.index = async(req, res) => { // All
    try{
        const results = await partidoModel.all();
        res.json({success: true, results})
    }catch(error){
        console.error("Error en partidoController.index:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
}

exports.store = async (req, res) => { // Store
    try {
        const creador_id = req.usuario.id;
        const {titulo, fecha_hora, tipo_partido, cupos_totales, nivel_requerido, superficie, club_id, ubicacion_texto, estado } = req.body;
        await partidoModel.create({ creador_id, titulo, fecha_hora, tipo_partido, cupos_totales, nivel_requerido, superficie, club_id, ubicacion_texto, estado });
        res.json({ success: true, message: 'Registro creado con éxito' });
    } catch (error) {
        console.error("Error en partidoController.store:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

exports.findByCreador = async (req, res) => { // FindByCreador
    try {
        const { usuario_id } = req.params;
        const partidos = await partidoModel.findByCreador(usuario_id);
        res.json({ success: true, data: partidos });
    } catch (error) {
        console.error("Error en partidoController:", error);
        res.status(500).json({ success: false, message: `Error en el controller: ${error.message}` });
    }
};