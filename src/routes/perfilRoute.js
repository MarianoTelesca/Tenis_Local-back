const express = require('express');
const router = express.Router();
const perfilController = require('../controllers/perfilController');
const { requireAuth } = require('../middlewares/auth');

// Acá se agregan las rutas de cada método creado en el Controller.
// Por ahora la seguridad no la aplico a los GET por si quiero mostrar en el inicio, o por listas, cualquier cosa luego agrego
router.get("/perfiles", perfilController.index);
router.post("/perfiles", requireAuth, perfilController.store);
router.put("/perfiles/:id", requireAuth, perfilController.update);
router.delete("/perfiles/:id", requireAuth, perfilController.destroy);
router.get("/perfiles/:id", requireAuth, perfilController.show);

module.exports=router;