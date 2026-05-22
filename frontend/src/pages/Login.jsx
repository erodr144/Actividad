import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form,  setForm]  = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await iniciarSesion(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesion');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="auth-logo__icon">🏥</span>
          <h1 className="auth-logo__title">MediConnect</h1>
          <p className="auth-logo__sub">Plataforma de Telemedicina</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <h2 className="auth-form__title">Iniciar sesion</h2>

          {error && <div className="alert alert--error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email">Correo electronico</label>
            <input
              id="email" name="email" type="email"
              value={form.email} onChange={handleChange}
              placeholder="usuario@mediconnect.co"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contrasena</label>
            <input
              id="password" name="password" type="password"
              value={form.password} onChange={handleChange}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn--primary btn--full" disabled={cargando}>
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>

          <p className="auth-form__link">
            ¿No tienes cuenta? <Link to="/registro">Registrate aqui</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
