import { Link } from 'react-router-dom';
import { formatFechaCO } from '../utils/formatDate';

const ESTADO_LABELS = {
  pendiente:  'Pendiente',
  confirmada: 'Confirmada',
  cancelada:  'Cancelada',
  completada: 'Completada',
};

export default function CitaCard({ cita, onCambiarEstado, esPaciente, soloLectura }) {
  const { id, paciente, medico, fecha, hora, especialidad, estado, enlaceVideo } = cita;
  const persona = esPaciente ? medico : paciente;

  return (
    <article className={`cita-card cita-card--${estado}`}>
      <div className="cita-card__header">
        <span className="cita-card__especialidad">{especialidad}</span>
        <span className={`badge badge--${estado}`}>{ESTADO_LABELS[estado]}</span>
      </div>

      <h3 className="cita-card__persona">
        {esPaciente ? 'Dr. ' : ''}{persona?.nombre || '—'}
      </h3>

      <p className="cita-card__fecha">
        📅 {formatFechaCO(fecha, {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        })} &nbsp; 🕐 {hora}
      </p>

      {!soloLectura && (
        <div className="cita-card__acciones">
          <Link to={`/citas/${id}`} className="btn btn--sm btn--ghost">Ver detalle</Link>

          {estado === 'pendiente' && !esPaciente && (
            <button className="btn btn--sm btn--success"
              onClick={() => onCambiarEstado(id, 'confirmada')}>
              Confirmar
            </button>
          )}

          {(estado === 'pendiente' || estado === 'confirmada') && (
            <button className="btn btn--sm btn--danger"
              onClick={() => onCambiarEstado(id, 'cancelada')}>
              Cancelar
            </button>
          )}

          {estado === 'confirmada' && enlaceVideo && (
            <a href={enlaceVideo} target="_blank" rel="noreferrer"
               className="btn btn--sm btn--primary">
              Videoconsulta
            </a>
          )}

          {estado === 'confirmada' && !esPaciente && (
            <button className="btn btn--sm btn--secondary"
              onClick={() => onCambiarEstado(id, 'completada')}>
              Completar
            </button>
          )}
        </div>
      )}
    </article>
  );
}
