process.env.JWT_SECRET = 'test_secret_key';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const { sequelize, Usuario, Cita } = require('../src/models');

let medicoToken, pacienteToken, medicoId, pacienteId;

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  await Cita.destroy({ where: {} });
  await Usuario.destroy({ where: {} });

  // Create medico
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

  // Create paciente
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

describe('POST /api/citas', () => {
  it('creates a new cita as paciente', async () => {
    const res = await request(app)
      .post('/api/citas')
      .set('Authorization', `Bearer ${pacienteToken}`)
      .send({
        pacienteId,
        medicoId,
        fecha: '2026-07-01',
        hora: '10:00',
        especialidad: 'Medicina General',
        motivo: 'Consulta general',
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.estado).toBe('pendiente');
    expect(res.body.enlaceVideo).toBeDefined();
  });

  it('creates a cita as medico (uses own id as medicoId)', async () => {
    const res = await request(app)
      .post('/api/citas')
      .set('Authorization', `Bearer ${medicoToken}`)
      .send({
        pacienteId,
        fecha: '2026-07-02',
        hora: '14:00',
        especialidad: 'Medicina General',
        motivo: 'Seguimiento',
      });

    expect(res.status).toBe(201);
    expect(res.body.medicoId).toBe(medicoId);
  });

  it('returns 401 without auth token', async () => {
    const res = await request(app)
      .post('/api/citas')
      .send({
        pacienteId,
        medicoId,
        fecha: '2026-07-01',
        hora: '10:00',
        especialidad: 'Medicina General',
      });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/citas', () => {
  beforeEach(async () => {
    await Cita.create({
      pacienteId,
      medicoId,
      fecha: '2026-07-01',
      hora: '10:00',
      especialidad: 'Medicina General',
      motivo: 'Consulta',
      estado: 'pendiente',
    });
  });

  it('lists citas for the authenticated medico', async () => {
    const res = await request(app)
      .get('/api/citas')
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].especialidad).toBe('Medicina General');
  });

  it('lists citas for the authenticated paciente', async () => {
    const res = await request(app)
      .get('/api/citas')
      .set('Authorization', `Bearer ${pacienteToken}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
  });

  it('returns empty array when user has no citas', async () => {
    await Cita.destroy({ where: {} });
    const res = await request(app)
      .get('/api/citas')
      .set('Authorization', `Bearer ${pacienteToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('GET /api/citas/:id', () => {
  let citaId;

  beforeEach(async () => {
    const cita = await Cita.create({
      pacienteId,
      medicoId,
      fecha: '2026-07-01',
      hora: '10:00',
      especialidad: 'Cardiologia',
      motivo: 'Dolor de pecho',
      estado: 'pendiente',
    });
    citaId = cita.id;
  });

  it('returns cita details by id', async () => {
    const res = await request(app)
      .get(`/api/citas/${citaId}`)
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(citaId);
    expect(res.body.especialidad).toBe('Cardiologia');
    expect(res.body.medico).toBeDefined();
    expect(res.body.paciente).toBeDefined();
  });

  it('returns 404 for non-existent cita', async () => {
    const res = await request(app)
      .get('/api/citas/99999')
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Cita no encontrada');
  });
});

describe('PATCH /api/citas/:id', () => {
  let citaId;

  beforeEach(async () => {
    const cita = await Cita.create({
      pacienteId,
      medicoId,
      fecha: '2026-07-01',
      hora: '10:00',
      especialidad: 'Medicina General',
      estado: 'pendiente',
    });
    citaId = cita.id;
  });

  it('updates the estado of a cita', async () => {
    const res = await request(app)
      .patch(`/api/citas/${citaId}`)
      .set('Authorization', `Bearer ${medicoToken}`)
      .send({ estado: 'confirmada' });

    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('confirmada');
  });

  it('updates estado and notas together', async () => {
    const res = await request(app)
      .patch(`/api/citas/${citaId}`)
      .set('Authorization', `Bearer ${medicoToken}`)
      .send({ estado: 'completada', notas: 'Paciente saludable' });

    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('completada');
    expect(res.body.notas).toBe('Paciente saludable');
  });

  it('returns 404 for non-existent cita', async () => {
    const res = await request(app)
      .patch('/api/citas/99999')
      .set('Authorization', `Bearer ${medicoToken}`)
      .send({ estado: 'cancelada' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/citas/:id', () => {
  let citaId;

  beforeEach(async () => {
    const cita = await Cita.create({
      pacienteId,
      medicoId,
      fecha: '2026-07-01',
      hora: '10:00',
      especialidad: 'Medicina General',
      estado: 'pendiente',
    });
    citaId = cita.id;
  });

  it('deletes a cita by id', async () => {
    const res = await request(app)
      .delete(`/api/citas/${citaId}`)
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.status).toBe(200);
    expect(res.body.mensaje).toBe('Cita eliminada');

    const check = await Cita.findByPk(citaId);
    expect(check).toBeNull();
  });

  it('returns 404 for non-existent cita', async () => {
    const res = await request(app)
      .delete('/api/citas/99999')
      .set('Authorization', `Bearer ${medicoToken}`);

    expect(res.status).toBe(404);
  });
});
