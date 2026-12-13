const express = require('express');
const router = express.Router();
const canchaController = require('../controllers/canchaController');
const { requireAuth } = require('../middlewares/auth');

// Acá se agregan las rutas de cada método creado en el Controller.
router.post("/canchas", requireAuth, canchaController.store);
router.get("/canchas/club/:usuario_id", canchaController.findByClubId)
router.get("/canchas/:id_cancha", requireAuth, canchaController.show);
router.put("/canchas/:id_cancha", requireAuth, canchaController.update);
router.put("/canchas/inhabilitar/:id_cancha", requireAuth, canchaController.inhabilitar);

module.exports=router;