const express = require('express');
const router = express.Router();
const perfilClubController = require('../controllers/perfilClubController');
const { requireAuth } = require('../middlewares/auth');

// Acá se agregan las rutas de cada método creado en el Controller.
// Por ahora la seguridad no la aplico a los GET por si quiero mostrar en el inicio, o por listas, cualquier cosa luego agrego
router.get("/perfilClub", perfilClubController.index);
router.post("/perfilClub", requireAuth, perfilClubController.store);
router.put("/perfilClub/:id", requireAuth, perfilClubController.update);
router.delete("/perfilClub/:id", requireAuth, perfilClubController.destroy);
router.get("/miperfilClub/:id", requireAuth, perfilClubController.show);
router.get("/perfilClub/detalles/:id", perfilClubController.showPublico);

module.exports=router;