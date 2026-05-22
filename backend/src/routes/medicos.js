const router = require('express').Router();
const ctrl   = require('../controllers/usuariosController');
const { verificarToken } = require('../middlewares/auth');

router.use(verificarToken);

/**
 * @swagger
 * /medicos:
 *   get:
 *     summary: Listar todos los medicos disponibles
 *     tags: [Medicos]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de medicos }
 */
router.get('/', ctrl.listarMedicos);
router.get('/:id', ctrl.obtenerUsuario);

module.exports = router;
