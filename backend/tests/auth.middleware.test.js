const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test_secret_key';
const { verificarToken, soloRoles } = require('../src/middlewares/auth');

describe('verificarToken middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = { headers: {} };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    next = jest.fn();
  });

  it('returns 401 when no authorization header is present', () => {
    verificarToken(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token requerido' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when authorization header has no token', () => {
    req.headers['authorization'] = 'Bearer ';
    verificarToken(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token requerido' });
  });

  it('returns 401 when token is invalid', () => {
    req.headers['authorization'] = 'Bearer invalid.token.here';
    verificarToken(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token invalido o expirado' });
  });

  it('calls next and sets req.usuario for a valid token', () => {
    const payload = { id: 1, nombre: 'Test', email: 'test@test.com', rol: 'paciente' };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
    req.headers['authorization'] = `Bearer ${token}`;

    verificarToken(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.usuario).toBeDefined();
    expect(req.usuario.id).toBe(1);
    expect(req.usuario.rol).toBe('paciente');
  });

  it('returns 401 for an expired token', () => {
    const payload = { id: 1, nombre: 'Test', email: 'test@test.com', rol: 'paciente' };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '0s' });
    req.headers['authorization'] = `Bearer ${token}`;

    verificarToken(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token invalido o expirado' });
  });
});

describe('soloRoles middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = { usuario: { rol: 'medico' } };
    res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    next = jest.fn();
  });

  it('calls next when user has an allowed role', () => {
    const middleware = soloRoles('medico', 'admin');
    middleware(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('returns 403 when user role is not in the allowed list', () => {
    req.usuario.rol = 'paciente';
    const middleware = soloRoles('medico', 'admin');
    middleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Acceso no autorizado' });
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 403 when req.usuario is undefined', () => {
    req.usuario = undefined;
    const middleware = soloRoles('medico');
    middleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('returns 403 when req.usuario has no rol', () => {
    req.usuario = {};
    const middleware = soloRoles('medico');
    middleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
  });
});
