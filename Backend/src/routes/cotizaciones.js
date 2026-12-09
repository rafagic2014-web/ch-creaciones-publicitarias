const express = require('express');
const router = express.Router();

const verificarToken = require('../middlewares/auth_middleware');
const esAdmin = require('../middlewares/admin_middleware');
const ctrl = require('../controllers/cotizaciones_controller');

router.post('/', verificarToken, ctrl.crear);
router.get('/mias', verificarToken, ctrl.mias);
router.get('/admin', verificarToken, esAdmin, ctrl.listarAdmin);
router.patch('/:id/estado', verificarToken, esAdmin, ctrl.cambiarEstado);
router.get('/admin/nuevas', verificarToken, esAdmin, ctrl.contarNuevas);

module.exports = router;