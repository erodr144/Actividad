const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { registro, login, perfil } = require('../controllers/authController');
const { verificarToken } = require('../middlewares/auth');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Demasiados intentos, intente de nuevo en 15 minutos' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @swagger
 * /auth/registro:
 *   post:
 *     summary: Registrar nuevo usuario
 *     tags: [Autenticacion]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, email, password, rol]
 *             properties:
 *               nombre:       { type: string, example: "Dr. Carlos Gomez" }
 *               email:        { type: string, example: "cgomez@mediconnect.co" }
 *               password:     { type: string, example: "Segura123!" }
 *               rol:          { type: string, enum: [medico, paciente, admin] }
 *               especialidad: { type: string, example: "Medicina General" }
 *               documento:    { type: string, example: "1020304050" }
 *               telefono:     { type: string, example: "3001234567" }
 *     responses:
 *       201: { description: Usuario creado }
 *       409: { description: Correo ya registrado }
 */
router.post('/registro', authLimiter, registro);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Iniciar sesion y obtener token JWT
 *     tags: [Autenticacion]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, example: "cgomez@mediconnect.co" }
 *               password: { type: string, example: "Segura123!" }
 *     responses:
 *       200: { description: Token JWT y datos del usuario }
 *       401: { description: Credenciales invalidas }
 */
router.post('/login', authLimiter, login);

/**
 * @swagger
 * /auth/perfil:
 *   get:
 *     summary: Obtener perfil del usuario autenticado
 *     tags: [Autenticacion]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Datos del usuario }
 *       401: { description: Token requerido }
 */
router.get('/perfil', verificarToken, perfil);

module.exports = router;
