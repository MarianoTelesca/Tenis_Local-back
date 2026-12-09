const express = require('express');
const router = express.Router();
const perfilJugadorController = require('../controllers/perfilJugadorController');
const { requireAuth } = require('../middlewares/auth');

router.get("/perfilJugador", perfilJugadorController.index); // No le pongo seguridad a este método para mostrar perfiles públicos en el index
router.post("/perfilJugador", requireAuth, perfilJugadorController.store);
router.put("/perfilJugador/:id", requireAuth, perfilJugadorController.update);
router.delete("/perfilJugador/:id", requireAuth, perfilJugadorController.destroy);
router.get("/perfilJugador/:id", requireAuth, perfilJugadorController.show);

module.exports=router;