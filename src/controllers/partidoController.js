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

exports.cancelarPartido = async (req, res) => {
    try {
        const idPartido = req.params.id;
        const usuarioId = req.usuario.id;
        const partido = await partidoModel.obtenerPartidoConPostulaciones(idPartido);

        if (!partido) {
            return res.status(404).json({ ok: false, mensaje: 'El partido no existe.' });
        }

        if (partido.creador_id !== usuarioId) {
            return res.status(403).json({ ok: false, mensaje: 'No tenés permiso para cancelar este partido.' });
        }

        if (partido.estado === 'cancelado') {
            return res.status(400).json({ ok: false, mensaje: 'Este partido ya se encuentra cancelado.' });
        }

        if (partido.aceptadas_count > 0) {
            return res.status(409).json({ ok: false, mensaje: 'No podés cancelar el partido porque ya hay postulaciones aceptadas.'});
        }

        const rechazadas = await partidoModel.cancelarPartido(idPartido);
        return res.json({ ok: true, mensaje: rechazadas > 0 ? `Partido cancelado. Se rechazaron automáticamente ${rechazadas} postulación(es) pendiente(s).` : 'Partido cancelado correctamente.'});
    } catch (error) {
        console.error('Error al cancelar partido:', error);
        return res.status(500).json({ ok: false, mensaje: 'Error interno al cancelar el partido.' });
    }
};