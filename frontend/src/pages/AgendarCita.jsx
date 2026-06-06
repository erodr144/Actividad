import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCitas }        from '../context/CitasContext';
import { medicosService }  from '../services/citasService';
import Navbar from '../components/Navbar';

export default function AgendarCita() {
  const [medicos,  setMedicos]  = useState([]);
  const [form,     setForm]     = useState({
    medicoId: '', pacienteId: '', fecha: '', hora: '', especialidad: '', motivo: '',
  });
  const [error,    setError]    = useState('');
  const [cargando, setCargando] = useState(false);
  const { crearCita } = useCitas();
  const navigate = useNavigate();

  // Cargar lista de medicos al montar — useEffect
  useEffect(() => {
    medicosService.listar()
      .then(data => {
        setMedicos(data);
        if (data.length > 0) setForm(prev => ({ ...prev, medicoId: data[0].id }));
      })
      .catch((err) => setError(err.response?.data?.error || err.message || 'No se pudieron cargar los medicos'));
  }, []);

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await crearCita(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al agendar la cita');
    } finally {
      setCargando(false);
    }
  };

  const hoy = new Date().toISOString().split('T')[0];

  return (
    <div className="page">
      <Navbar />
      <main className="container container--sm">
        <h1 className="page-header__title">Agendar nueva cita</h1>

        {error && <div className="alert alert--error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-card">
          <div className="form-group">
            <label>Medico</label>
            <select name="medicoId" value={form.medicoId} onChange={handleChange} required>
              <option value="">Seleccione un medico</option>
              {medicos.map(m => (
                <option key={m.id} value={m.id}>
                  {m.nombre} — {m.especialidad}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Especialidad</label>
            <input name="especialidad" value={form.especialidad}
              onChange={handleChange} placeholder="Medicina General" required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Fecha</label>
              <input name="fecha" type="date" min={hoy}
                value={form.fecha} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Hora</label>
              <input name="hora" type="time"
                value={form.hora} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label>Motivo de la consulta</label>
            <textarea name="motivo" value={form.motivo} onChange={handleChange}
              rows={3} placeholder="Describa brevemente el motivo de su cita..." />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn--ghost"
              onClick={() => navigate(-1)}>Cancelar</button>
            <button type="submit" className="btn btn--primary" disabled={cargando}>
              {cargando ? 'Agendando...' : 'Confirmar cita'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
