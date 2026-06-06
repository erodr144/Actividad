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

exports.obtenerCita = async (req, res, next) => {
  try {
    const cita = await Cita.findByPk(req.params.id, {
      include: [
        { model: Usuario, as: 'medico',   attributes: ['id', 'nombre', 'especialidad', 'email'] },
        { model: Usuario, as: 'paciente', attributes: ['id', 'nombre', 'documento', 'telefono'] },
      ],
    });
    if (!cita) return res.status(404).json({ error: 'Cita no encontrada' });
    res.json(cita);
  } catch (error) {
    next(error);
  }
};

exports.crearCita = async (req, res, next) => {
  try {
    const { pacienteId, medicoId, fecha, hora, especialidad, motivo } = req.body;

    if (!fecha || !hora || !especialidad) {
      return res.status(400).json({ error: 'Fecha, hora y especialidad son obligatorios' });
    }

    const resolvedMedicoId = req.usuario.rol === 'medico' ? req.usuario.id : medicoId;
    if (!resolvedMedicoId) {
      return res.status(400).json({ error: 'Se requiere un medico para la cita' });
    }

    const medico = await Usuario.findByPk(resolvedMedicoId);
    if (!medico || medico.rol !== 'medico') {
      return res.status(404).json({ error: 'Medico no encontrado' });
    }

    if (pacienteId) {
      const paciente = await Usuario.findByPk(pacienteId);
      if (!paciente || paciente.rol !== 'paciente') {
        return res.status(404).json({ error: 'Paciente no encontrado' });
      }
    }

    const nuevaCita = await Cita.create({
      pacienteId,
      medicoId: resolvedMedicoId,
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

    const { estado, notas } = req.body;
    const estadosValidos = ['pendiente', 'confirmada', 'cancelada', 'completada'];
    if (estado && !estadosValidos.includes(estado)) {
      return res.status(400).json({ error: `Estado invalido. Valores permitidos: ${estadosValidos.join(', ')}` });
    }

    await cita.update({ ...(estado && { estado }), ...(notas && { notas }) });
    res.json(cita);
  } catch (error) {
    next(error);
  }
};

exports.eliminarCita = async (req, res, next) => {
  try {
    const cita = await Cita.findByPk(req.params.id);
    if (!cita) return res.status(404).json({ error: 'Cita no encontrada' });
    await cita.destroy();
    res.json({ mensaje: 'Cita eliminada' });
  } catch (error) {
    next(error);
  }
};
