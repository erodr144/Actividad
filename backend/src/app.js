const express       = require('express');
const cors          = require('cors');
const swaggerUi     = require('swagger-ui-express');
const swaggerJsdoc  = require('swagger-jsdoc');

const authRoutes      = require('./routes/auth');
const citasRoutes     = require('./routes/citas');
const pacientesRoutes = require('./routes/pacientes');
const medicosRoutes   = require('./routes/medicos');

const app = express();

// ── Middlewares globales ──────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Swagger ───────────────────────────────────────────────────────────────────
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'MediConnect API',
      version: '1.0.0',
      description: 'API REST de la plataforma de telemedicina MediConnect S.A.S.',
    },
    servers: [{ url: 'http://localhost:4000/api' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ── Rutas de la API ───────────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/citas',     citasRoutes);
app.use('/api/pacientes', pacientesRoutes);
app.use('/api/medicos',   medicosRoutes);

// ── Ruta de salud ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', app: 'MediConnect' }));

// ── Middleware de errores ─────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);

  const status = err.status || 500;

  if (status >= 500) {
    return res.status(status).json({ error: 'Error interno del servidor' });
  }

  res.status(status).json({ error: err.message || 'Error del servidor' });
});

module.exports = app;
