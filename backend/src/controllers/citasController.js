const { Cita, Usuario } = require('../models');
const asyncHandler      = require('../utils/asyncHandler');
const findOrFail        = require('../utils/findOrFail');

const CITA_INCLUDES = {
  list: [
    { model: Usuario, as: 'medico',   attributes: ['id', 'nombre', 'especialidad'] },
    { model: Usuario, as: 'paciente', attributes: ['id', 'nombre', 'documento'] },
  ],
  detail: [
    { model: Usuario, as: 'medico',   attributes: ['id', 'nombre', 'especialidad', 'email'] },
    { model: Usuario, as: 'paciente', attributes: ['id', 'nombre', 'documento', 'telefono'] },
  ],
};

exports.listarCitas = asyncHandler(async (req, res) => {
  const where = req.usuario.rol === 'medico'
    ? { medicoId: req.usuario.id }
    : { pacienteId: req.usuario.id };

  const citas = await Cita.findAll({
    where,
    include: CITA_INCLUDES.list,
    order: [['fecha', 'ASC'], ['hora', 'ASC']],
  });
  res.json(citas);
});

exports.obtenerCita = asyncHandler(async (req, res) => {
  const cita = await findOrFail(Cita, req.params.id, {
    label: 'Cita',
    queryOptions: { include: CITA_INCLUDES.detail },
  });
  res.json(cita);
});

exports.crearCita = asyncHandler(async (req, res) => {
  const { pacienteId, medicoId, fecha, hora, especialidad, motivo } = req.body;
  const nuevaCita = await Cita.create({
    pacienteId,
    medicoId: req.usuario.rol === 'medico' ? req.usuario.id : medicoId,
    fecha, hora, especialidad, motivo,
    estado: 'pendiente',
    enlaceVideo: `https://meet.mediconnect.co/${Date.now()}`,
  });
  res.status(201).json(nuevaCita);
});

exports.actualizarEstado = asyncHandler(async (req, res) => {
  const cita = await findOrFail(Cita, req.params.id, { label: 'Cita' });
  const { estado, notas } = req.body;
  await cita.update({ estado, ...(notas && { notas }) });
  res.json(cita);
});

exports.eliminarCita = asyncHandler(async (req, res) => {
  const cita = await findOrFail(Cita, req.params.id, { label: 'Cita' });
  await cita.destroy();
  res.json({ mensaje: 'Cita eliminada' });
});
