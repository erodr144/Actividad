const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { Usuario } = require('../models');

const ROLES_PERMITIDOS = ['medico', 'paciente'];

exports.registro = async (req, res, next) => {
  try {
    const { nombre, email, password, rol, documento, telefono, especialidad } = req.body;

    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ error: 'Nombre, email, password y rol son obligatorios' });
    }

    if (!ROLES_PERMITIDOS.includes(rol)) {
      return res.status(400).json({ error: 'Rol invalido. Valores permitidos: medico, paciente' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'La contrasena debe tener al menos 8 caracteres' });
    }

    const existe = await Usuario.findOne({ where: { email } });
    if (existe) return res.status(409).json({ error: 'El correo ya esta registrado' });

    const hash = await bcrypt.hash(password, 10);
    const usuario = await Usuario.create({
      nombre: nombre.slice(0, 200),
      email,
      password: hash,
      rol,
      documento: documento?.slice(0, 20),
      telefono: telefono?.slice(0, 20),
      especialidad: especialidad?.slice(0, 100),
    });

    res.status(201).json({
      mensaje: 'Usuario registrado exitosamente',
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) return res.status(401).json({ error: 'Credenciales invalidas' });

    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido) return res.status(401).json({ error: 'Credenciales invalidas' });

    const token = jwt.sign(
      { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
    });
  } catch (error) {
    next(error);
  }
};

exports.perfil = async (req, res, next) => {
  try {
    const usuario = await Usuario.findByPk(req.usuario.id, {
      attributes: { exclude: ['password'] },
    });
    res.json(usuario);
  } catch (error) {
    next(error);
  }
};
