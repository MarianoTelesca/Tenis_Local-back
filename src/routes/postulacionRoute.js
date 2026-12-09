const express = require('express');
const router = express.Router();
const postulacionController = require('../controllers/postulacionController');
const { requireAuth } = require('../middlewares/auth');

router.post("/postulacion", requireAuth, postulacionController.store);
router.get("/postulaciones/jugador/:usuario_id", requireAuth, postulacionController.findByPostulante);
router.get("/postulaciones/partido/:partido_id", requireAuth, postulacionController.findByPartido);
router.put("/postulacion/:id_postulacion", requireAuth, postulacionController.updateEstado);
router.put("/postulacion/cancelar/:id_postulacion", requireAuth, postulacionController.cancelar);

module.exports = router;