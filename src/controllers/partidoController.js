const partidoModel = require('../models/partidoModel');

// Funciones para la tabla Partidos que ya están en Model: Index (all)

// *INDEX* llama a la función "All" que trae todos los resultados de la tabla de la BD
exports.index = async(req, res) => {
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

// *STORE* llama a la función "Create" que inserta un registro nuevo en la base de datos
exports.store = async (req, res) => {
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

