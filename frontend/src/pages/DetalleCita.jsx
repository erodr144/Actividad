// DetalleCita.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { citasService } from '../services/citasService';
import Navbar from '../components/Navbar';

export default function DetalleCita() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cita, setCita]       = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error,    setError]    = useState('');

  useEffect(() => {
    citasService.obtenerCita(id)
      .then(data => setCita(data))
      .catch((err) => setError(err.response?.data?.error || err.message || 'No se pudo cargar la cita'))
      .finally(() => setCargando(false));
  }, [id]);

  if (cargando) return <div className="loading">Cargando...</div>;
  if (error)    return <div className="alert alert--error">{error}</div>;
  if (!cita)    return null;

  return (
    <div className="page">
      <Navbar />
      <main className="container container--sm">
        <button className="btn btn--ghost" onClick={() => navigate(-1)}>← Volver</button>
        <div className="form-card" style={{ marginTop: '1rem' }}>
          <h2>Detalle de la cita</h2>
          <div className="detail-grid">
            <span className="detail-label">Paciente:</span>
            <span>{cita.paciente?.nombre}</span>
            <span className="detail-label">Medico:</span>
            <span>{cita.medico?.nombre}</span>
            <span className="detail-label">Especialidad:</span>
            <span>{cita.especialidad}</span>
            <span className="detail-label">Fecha:</span>
            <span>{new Date(cita.fecha + 'T00:00:00').toLocaleDateString('es-CO')}</span>
            <span className="detail-label">Hora:</span>
            <span>{cita.hora}</span>
            <span className="detail-label">Estado:</span>
            <span className={`badge badge--${cita.estado}`}>{cita.estado}</span>
            <span className="detail-label">Motivo:</span>
            <span>{cita.motivo || '—'}</span>
            {cita.notas && <>
              <span className="detail-label">Notas medico:</span>
              <span>{cita.notas}</span>
            </>}
          </div>
          {cita.enlaceVideo && cita.estado !== 'cancelada' && (
            <a href={cita.enlaceVideo} target="_blank" rel="noreferrer"
               className="btn btn--primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
              Unirse a la videoconsulta
            </a>
          )}
        </div>
      </main>
    </div>
  );
}
