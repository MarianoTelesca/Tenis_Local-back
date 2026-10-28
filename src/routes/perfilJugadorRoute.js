const express = require('express');
const router = express.Router();
const perfilJugadorController = require('../controllers/perfilJugadorController');
const { requireAuth } = require('../middlewares/auth');

// Acá se agregan las rutas de cada método creado en el Controller.
// Por ahora la seguridad no la aplico a los GET por si quiero mostrar en el inicio, o por listas, cualquier cosa luego agrego
router.get("/perfilJugador", perfilJugadorController.index);
router.post("/perfilJugador", requireAuth, perfilJugadorController.store);
router.put("/perfilJugador/:id", requireAuth, perfilJugadorController.update);
router.delete("/perfilJugador/:id", requireAuth, perfilJugadorController.destroy);
router.get("/perfilJugador/:id", requireAuth, perfilJugadorController.show);

module.exports=router;