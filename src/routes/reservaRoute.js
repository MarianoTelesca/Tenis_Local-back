const express = require('express');
const router = express.Router();
const reservaController = require('../controllers/reservaController');
const { requireAuth } = require('../middlewares/auth');

router.post("/reservas", requireAuth, reservaController.store);
router.get("/reservas/club/:usuario_id", requireAuth, reservaController.findByClub);
router.get("/reservas/jugador/:usuario_id", requireAuth, reservaController.findByCreador);

module.exports = router;