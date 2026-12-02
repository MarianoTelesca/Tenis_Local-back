const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { requireAuth } = require('../middlewares/auth');

router.post("/registro", usuarioController.store);
router.post("/login", usuarioController.login);
router.delete("/usuario/:id", requireAuth, usuarioController.destroy);

module.exports=router;