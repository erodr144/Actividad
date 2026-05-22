import { useNavigate } from 'react-router-dom';

export default function NoAutorizado() {
  const navigate = useNavigate();
  return (
    <div className="auth-container">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <span style={{ fontSize: '3rem' }}>🚫</span>
        <h2 style={{ marginTop: '1rem' }}>Acceso no autorizado</h2>
        <p style={{ color: '#666', margin: '0.5rem 0 1.5rem' }}>
          No tienes permisos para ver esta pagina.
        </p>
        <button className="btn btn--primary" onClick={() => navigate('/')}>
          Volver al inicio
        </button>
      </div>
    </div>
  );
}
