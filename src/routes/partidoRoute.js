const express = require('express');
const router = express.Router();
const partidoController = require('../controllers/partidoController');
const { requireAuth } = require('../middlewares/auth');

router.get("/partidos", partidoController.index);
router.post("/partidos", requireAuth, partidoController.store);
router.get("/partidos/jugador/:usuario_id", requireAuth, partidoController.findByCreador);
router.delete('/partidos/:id', requireAuth, partidoController.cancelarPartido);

module.exports=router;