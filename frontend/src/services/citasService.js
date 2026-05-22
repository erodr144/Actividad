import api from './axiosInstance';

// ── Citas ─────────────────────────────────────────────────────────────────────
export const citasService = {
  obtenerCitas:     ()        => api.get('/citas').then(r => r.data),
  obtenerCita:      (id)      => api.get(`/citas/${id}`).then(r => r.data),
  crearCita:        (datos)   => api.post('/citas', datos).then(r => r.data),
  actualizarEstado: (id, datos) => api.patch(`/citas/${id}`, datos).then(r => r.data),
  eliminarCita:     (id)      => api.delete(`/citas/${id}`).then(r => r.data),
};

// ── Medicos ───────────────────────────────────────────────────────────────────
export const medicosService = {
  listar:  ()   => api.get('/medicos').then(r => r.data),
  obtener: (id) => api.get(`/medicos/${id}`).then(r => r.data),
};

// ── Pacientes ─────────────────────────────────────────────────────────────────
export const pacientesService = {
  listar:  ()   => api.get('/pacientes').then(r => r.data),
  obtener: (id) => api.get(`/pacientes/${id}`).then(r => r.data),
};
