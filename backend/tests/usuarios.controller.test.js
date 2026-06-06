process.env.JWT_SECRET = 'test_secret_key';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const { sequelize, Usuario } = require('../src/models');

let medicoToken, pacienteToken, medicoId, pacienteId;

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  await Usuario.destroy({ where: {} });

  const regMedico = await request(app).post('/api/auth/registro').send({
    nombre: 'Dr. Carlos Gomez',
    email: 'medico@test.com',
    password: '123456',
    rol: 'medico',
    especialidad: 'Medicina General',
  });
  medicoId = regMedico.body.usuario.id;

  const loginMedico = await request(app)
    .post('/api/auth/login')
    .send({ email: 'medico@test.com', password: '123456' });
  medicoToken = loginMedico.body.token;

  const regPaciente = await request(app).post('/api/auth/registro').send({
    nombre: 'Ana Torres',
    email: 'paciente@test.com',
    password: '123456',
    rol: 'paciente',
  });
  pacienteId = regPaciente.body.usuario.id;

  const loginPaciente = await request(app)
    .post('/api/auth/login')
    .send({ email: 'paciente@test.com', password: '123456' });
  pacienteToken = loginPaciente.body.token;
});

describe('GET /api/medicos', () => {
  it('lists all medicos', async () => {
    const res = await request(app)
      .get('/api/medicos')
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].nombre).toBe('Dr. Carlos Gomez');
    expect(res.body[0].especialidad).toBe('Medicina General');
  });

  it('does not expose password field', async () => {
    const res = await request(app)
      .get('/api/medicos')
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.body[0]).not.toHaveProperty('password');
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/medicos');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/pacientes', () => {
  it('lists all pacientes when called by medico', async () => {
    const res = await request(app)
      .get('/api/pacientes')
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].nombre).toBe('Ana Torres');
  });

  it('does not expose password field', async () => {
    const res = await request(app)
      .get('/api/pacientes')
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.body[0]).not.toHaveProperty('password');
  });

  it('returns 403 when called by paciente (role restriction)', async () => {
    const res = await request(app)
      .get('/api/pacientes')
      .set('Authorization', `Bearer ${pacienteToken}`);

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Acceso no autorizado');
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/pacientes');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/medicos/:id', () => {
  it('returns a single medico by id', async () => {
    const res = await request(app)
      .get(`/api/medicos/${medicoId}`)
      .set('Authorization', `Bearer ${pacienteToken}`);

    expect(res.status).toBe(200);
    expect(res.body.nombre).toBe('Dr. Carlos Gomez');
    expect(res.body).not.toHaveProperty('password');
  });

  it('returns 404 for non-existent user', async () => {
    const res = await request(app)
      .get('/api/medicos/99999')
      .set('Authorization', `Bearer ${pacienteToken}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Usuario no encontrado');
  });
});

describe('GET /api/pacientes/:id', () => {
  it('returns a single paciente by id (called by medico)', async () => {
    const res = await request(app)
      .get(`/api/pacientes/${pacienteId}`)
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.status).toBe(200);
    expect(res.body.nombre).toBe('Ana Torres');
    expect(res.body).not.toHaveProperty('password');
  });
});

describe('GET /api/health', () => {
  it('returns health status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.app).toBe('MediConnect');
  });
});
