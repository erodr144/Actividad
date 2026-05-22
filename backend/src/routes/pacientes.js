const router = require('express').Router();
const ctrl   = require('../controllers/usuariosController');
const { verificarToken, soloRoles } = require('../middlewares/auth');

router.use(verificarToken);

/**
 * @swagger
 * /pacientes:
 *   get:
 *     summary: Listar todos los pacientes
 *     tags: [Pacientes]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de pacientes }
 */
router.get('/', soloRoles('medico', 'admin'), ctrl.listarPacientes);
router.get('/:id', ctrl.obtenerUsuario);

module.exports = router;
