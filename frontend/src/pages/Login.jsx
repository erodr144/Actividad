import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useForm        from '../hooks/useForm';
import useAsyncAction from '../hooks/useAsyncAction';

export default function Login() {
  const { form, handleChange }     = useForm({ email: '', password: '' });
  const { error, cargando, execute } = useAsyncAction();
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await execute(
      () => iniciarSesion(form),
      { fallbackError: 'Error al iniciar sesion' }
    );
    if (result) navigate('/');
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
