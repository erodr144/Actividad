const router = require('express').Router();
const ctrl   = require('../controllers/citasController');
const { verificarToken } = require('../middlewares/auth');

router.use(verificarToken); // todas las rutas de citas requieren autenticacion

/**
 * @swagger
 * /citas:
 *   get:
 *     summary: Listar citas del usuario autenticado
 *     tags: [Citas]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Lista de citas }
 */
router.get('/', ctrl.listarCitas);

/**
 * @swagger
 * /citas/{id}:
 *   get:
 *     summary: Obtener detalle de una cita
 *     tags: [Citas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Cita encontrada }
 *       404: { description: Cita no encontrada }
 */
router.get('/:id', ctrl.obtenerCita);

/**
 * @swagger
 * /citas:
 *   post:
 *     summary: Agendar nueva cita
 *     tags: [Citas]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [pacienteId, fecha, hora, especialidad]
 *             properties:
 *               pacienteId:   { type: integer }
 *               medicoId:     { type: integer }
 *               fecha:        { type: string, example: "2026-06-15" }
 *               hora:         { type: string, example: "10:30" }
 *               especialidad: { type: string, example: "Cardiologia" }
 *               motivo:       { type: string }
 *     responses:
 *       201: { description: Cita creada }
 */
router.post('/', ctrl.crearCita);

/**
 * @swagger
 * /citas/{id}:
 *   patch:
 *     summary: Actualizar estado de una cita
 *     tags: [Citas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estado: { type: string, enum: [pendiente, confirmada, cancelada, completada] }
 *               notas:  { type: string }
 *     responses:
 *       200: { description: Cita actualizada }
 */
router.patch('/:id', ctrl.actualizarEstado);

/**
 * @swagger
 * /citas/{id}:
 *   delete:
 *     summary: Eliminar una cita
 *     tags: [Citas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Cita eliminada }
 */
router.delete('/:id', ctrl.eliminarCita);

module.exports = router;
