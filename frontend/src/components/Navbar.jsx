import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    cerrarSesion();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar__brand">
        🏥 <span>MediConnect</span>
      </Link>

      <div className="navbar__acciones">
        <span className="navbar__usuario">
          {usuario?.nombre} &middot; <em>{usuario?.rol}</em>
        </span>
        <Link to="/citas/nueva" className="btn btn--sm btn--ghost">+ Cita</Link>
        <button className="btn btn--sm btn--danger" onClick={handleLogout}>
          Salir
        </button>
      </div>
    </nav>
  );
}
