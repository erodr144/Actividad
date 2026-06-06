const { Usuario }  = require('../models');
const asyncHandler = require('../utils/asyncHandler');
const findOrFail   = require('../utils/findOrFail');

exports.listarPacientes = asyncHandler(async (_req, res) => {
  const pacientes = await Usuario.findAll({
    where: { rol: 'paciente' },
    attributes: { exclude: ['password'] },
  });
  res.json(pacientes);
});

exports.listarMedicos = asyncHandler(async (_req, res) => {
  const medicos = await Usuario.findAll({
    where: { rol: 'medico' },
    attributes: ['id', 'nombre', 'especialidad', 'email', 'telefono'],
  });
  res.json(medicos);
});

exports.obtenerUsuario = asyncHandler(async (req, res) => {
  const usuario = await findOrFail(Usuario, req.params.id, {
    label: 'Usuario',
    queryOptions: { attributes: { exclude: ['password'] } },
  });
  res.json(usuario);
});
