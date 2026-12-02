const perfilClubModel = require('../models/perfilClubModel');

exports.index = async(req, res) => {
    try{
        const results = await perfilClubModel.all();
        res.json({success: true, results})
    }catch(error){
        console.error("Error en perfilClubController.index:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
}

exports.store = async (req, res) => {
    try {
        if (req.usuario.rol !== 'club') {
            return res.status(403).json({ success: false, message: 'Acceso denegado. Solo usuarios con rol club pueden crear este perfil.'});
        }

        const usuario_id = req.usuario.id;
        const perfilExistente = await perfilClubModel.findById(usuario_id);
        if (perfilExistente) {
            return res.status(400).json({ success: false, message: 'Este usuario ya tiene un perfil de club creado.'});
        }

        const { nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil } = req.body;
        await perfilClubModel.create({ usuario_id, nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil });
        res.json({ success: true, message: 'Registro creado con éxito' });
    } catch (error) {
        console.error("Error en perfilClubController.store:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

exports.update = async (req, res) => {
    try {
        const { id } = req.params;

        if (parseInt(id) !== req.usuario.id) {
            return res.status(403).json({ success: false, message: 'Denegado. No podés modificar el perfil de otro club.' });
        }
        const { nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil } = req.body;

        const perfil = await perfilClubModel.findById(id);
        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        await perfilClubModel.update(id, { nombre, direccion, ciudad, telefono, cantidad_canchas, horario_apertura, horario_cierre, servicios_extra, foto_perfil });
        res.json({ success: true, message: 'Registro actualizado con éxito' });
    } catch (error) {
        console.error("Error en perfilClubController.update:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

exports.destroy = async (req, res) => {
    try {
        const { id } = req.params;

        if (parseInt(id) !== req.usuario.id) {
            return res.status(403).json({ success: false, message: 'Denegado. No podés eliminar el perfil de otro club.' });
        }

        const perfil = await perfilClubModel.findById(id);
        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        await perfilClubModel.delete(id);
        res.json({ success: true, message: 'Registro eliminado con éxito' });
    } catch (error) {
        console.error("Error en perfilClubController.destroy:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *SHOW* llama a la función "FindById" que busca un registro especifico de la base de datos según el ID, pero tenes que estar logueado
exports.show = async (req, res) => {
    try {

        // req.usuario.id viene directo del Token & req.params.id viene de la URL. Si no coinciden, lo rebotamos.
        const { id } = req.params;
        if (parseInt(id) !== req.usuario.id) {
            return res.status(403).json({ 
                success: false, 
                message: 'Acceso denegado. No podés ver el perfil de otro Club.' 
            });
        }
        const perfil = await perfilClubModel.findById(id);

        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        res.json({ success: true, data: perfil });
    } catch (error) {
        console.error("Error en perfilClubController.show:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};

// *SHOW PUBLICO* al igual que Show, llama a "FindById" que busca un registro especifico de la base de datos según el ID
exports.showPublico = async (req, res) => {
    try {
        const { id } = req.params;
        const perfil = await perfilClubModel.findById(id);

        if (!perfil) {
        return res.status(404).json({ success: false, message: 'Registro no encontrado' });
        }

        res.json({ success: true, data: perfil });
    } catch (error) {
        console.error("Error en perfilClubController.show:", error); 
        res.status(500).json({ 
            success: false, 
            message: `Error en el controller: ${error.message}` 
        });
    }
};