const { Cita, Usuario } = require('../models');

exports.listarCitas = async (req, res, next) => {
  try {
    const where = req.usuario.rol === 'medico'
      ? { medicoId: req.usuario.id }
      : { pacienteId: req.usuario.id };

    const citas = await Cita.findAll({
      where,
      include: [
        { model: Usuario, as: 'medico',    attributes: ['id', 'nombre', 'especialidad'] },
        { model: Usuario, as: 'paciente',  attributes: ['id', 'nombre', 'documento'] },
      ],
      order: [['fecha', 'ASC'], ['hora', 'ASC']],
    });
    res.json(citas);
  } catch (error) {
    next(error);
  }
};

const esPropietario = (cita, usuarioId) =>
  cita.medicoId === usuarioId || cita.pacienteId === usuarioId;

exports.obtenerCita = async (req, res, next) => {
  try {
    const cita = await Cita.findByPk(req.params.id, {
      include: [
        { model: Usuario, as: 'medico',   attributes: ['id', 'nombre', 'especialidad', 'email'] },
        { model: Usuario, as: 'paciente', attributes: ['id', 'nombre', 'documento', 'telefono'] },
      ],
    });
    if (!cita) return res.status(404).json({ error: 'Cita no encontrada' });
    if (!esPropietario(cita, req.usuario.id)) {
      return res.status(403).json({ error: 'No tiene acceso a esta cita' });
    }
    res.json(cita);
  } catch (error) {
    next(error);
  }
};

exports.crearCita = async (req, res, next) => {
  try {
    const { pacienteId, medicoId, fecha, hora, especialidad, motivo } = req.body;
    const nuevaCita = await Cita.create({
      pacienteId,
      medicoId: req.usuario.rol === 'medico' ? req.usuario.id : medicoId,
      fecha, hora, especialidad, motivo,
      estado: 'pendiente',
      enlaceVideo: `https://meet.mediconnect.co/${Date.now()}`,
    });
    res.status(201).json(nuevaCita);
  } catch (error) {
    next(error);
  }
};

exports.actualizarEstado = async (req, res, next) => {
  try {
    const cita = await Cita.findByPk(req.params.id);
    if (!cita) return res.status(404).json({ error: 'Cita no encontrada' });
    if (!esPropietario(cita, req.usuario.id)) {
      return res.status(403).json({ error: 'No tiene acceso a esta cita' });
    }

    const { estado, notas } = req.body;
    await cita.update({ estado, ...(notas && { notas }) });
    res.json(cita);
  } catch (error) {
    next(error);
  }
};

exports.eliminarCita = async (req, res, next) => {
  try {
    const cita = await Cita.findByPk(req.params.id);
    if (!cita) return res.status(404).json({ error: 'Cita no encontrada' });
    if (!esPropietario(cita, req.usuario.id)) {
      return res.status(403).json({ error: 'No tiene acceso a esta cita' });
    }
    await cita.destroy();
    res.json({ mensaje: 'Cita eliminada' });
  } catch (error) {
    next(error);
  }
};
