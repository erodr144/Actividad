const bcrypt       = require('bcryptjs');
const jwt          = require('jsonwebtoken');
const { Usuario }  = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const toUserDTO    = require('../utils/userDTO');

exports.registro = asyncHandler(async (req, res) => {
  const { nombre, email, password, rol, documento, telefono, especialidad } = req.body;

  const existe = await Usuario.findOne({ where: { email } });
  if (existe) return res.status(409).json({ error: 'El correo ya esta registrado' });

  const hash = await bcrypt.hash(password, 10);
  const usuario = await Usuario.create({
    nombre, email, password: hash, rol,
    documento, telefono, especialidad,
  });

  res.status(201).json({
    mensaje: 'Usuario registrado exitosamente',
    usuario: toUserDTO(usuario),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const usuario = await Usuario.findOne({ where: { email } });
  if (!usuario) return res.status(401).json({ error: 'Credenciales invalidas' });

  const valido = await bcrypt.compare(password, usuario.password);
  if (!valido) return res.status(401).json({ error: 'Credenciales invalidas' });

  const token = jwt.sign(
    toUserDTO(usuario),
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.json({ token, usuario: toUserDTO(usuario) });
});

exports.perfil = asyncHandler(async (req, res) => {
  const usuario = await Usuario.findByPk(req.usuario.id, {
    attributes: { exclude: ['password'] },
  });
  res.json(usuario);
});
