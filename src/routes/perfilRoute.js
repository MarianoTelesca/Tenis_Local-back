const express = require('express');
const router = express.Router();
const perfilController = require('../controllers/perfilController');

// Acá se agregan las rutas de cada método creado en el Controller.
router.get("/perfiles", perfilController.index);
router.post("/perfiles", perfilController.store);
router.put("/perfiles/:id", perfilController.update);
router.delete("/perfiles/:id", perfilController.destroy);
router.get("/perfiles/:id", perfilController.show);

module.exports=router;