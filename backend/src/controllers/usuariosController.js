const { Usuario } = require('../models');

exports.listarPacientes = async (req, res, next) => {
  try {
    const pacientes = await Usuario.findAll({
      where: { rol: 'paciente' },
      attributes: { exclude: ['password'] },
    });
    res.json(pacientes);
  } catch (error) {
    next(error);
  }
};

exports.listarMedicos = async (req, res, next) => {
  try {
    const medicos = await Usuario.findAll({
      where: { rol: 'medico' },
      attributes: ['id', 'nombre', 'especialidad', 'email', 'telefono'],
    });
    res.json(medicos);
  } catch (error) {
    next(error);
  }
};

exports.obtenerUsuario = async (req, res, next) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
    });
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(usuario);
  } catch (error) {
    next(error);
  }
};
