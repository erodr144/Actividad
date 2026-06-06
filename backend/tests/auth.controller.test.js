process.env.JWT_SECRET = 'test_secret_key';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../src/app');
const { sequelize, Usuario } = require('../src/models');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

afterEach(async () => {
  await Usuario.destroy({ where: {} });
});

describe('POST /api/auth/registro', () => {
  it('registers a new paciente successfully', async () => {
    const res = await request(app)
      .post('/api/auth/registro')
      .send({
        nombre: 'Ana Torres',
        email: 'paciente@test.com',
        password: '123456',
        rol: 'paciente',
      });

    expect(res.status).toBe(201);
    expect(res.body.mensaje).toBe('Usuario registrado exitosamente');
    expect(res.body.usuario).toHaveProperty('id');
    expect(res.body.usuario.email).toBe('paciente@test.com');
    expect(res.body.usuario.rol).toBe('paciente');
  });

  it('registers a new medico with especialidad', async () => {
    const res = await request(app)
      .post('/api/auth/registro')
      .send({
        nombre: 'Dr. Carlos Gomez',
        email: 'medico@test.com',
        password: '123456',
        rol: 'medico',
        especialidad: 'Medicina General',
      });

    expect(res.status).toBe(201);
    expect(res.body.usuario.rol).toBe('medico');
  });

  it('returns 409 when email already exists', async () => {
    await request(app).post('/api/auth/registro').send({
      nombre: 'User One',
      email: 'dup@test.com',
      password: '123456',
      rol: 'paciente',
    });

    const res = await request(app).post('/api/auth/registro').send({
      nombre: 'User Two',
      email: 'dup@test.com',
      password: '654321',
      rol: 'paciente',
    });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('El correo ya esta registrado');
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/registro').send({
      nombre: 'Ana Torres',
      email: 'login@test.com',
      password: '123456',
      rol: 'paciente',
    });
  });

  it('logs in with valid credentials and returns token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@test.com', password: '123456' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.usuario.email).toBe('login@test.com');
  });

  it('returns 401 for non-existent email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'noone@test.com', password: '123456' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Credenciales invalidas');
  });

  it('returns 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@test.com', password: 'wrong' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Credenciales invalidas');
  });
});

describe('GET /api/auth/perfil', () => {
  let token;

  beforeEach(async () => {
    await request(app).post('/api/auth/registro').send({
      nombre: 'Ana Torres',
      email: 'perfil@test.com',
      password: '123456',
      rol: 'paciente',
    });
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'perfil@test.com', password: '123456' });
    token = loginRes.body.token;
  });

  it('returns profile for authenticated user', async () => {
    const res = await request(app)
      .get('/api/auth/perfil')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe('perfil@test.com');
    expect(res.body).not.toHaveProperty('password');
  });

  it('returns 401 when no token is provided', async () => {
    const res = await request(app).get('/api/auth/perfil');
    expect(res.status).toBe(401);
  });
});
