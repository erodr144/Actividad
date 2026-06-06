import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/axiosInstance';
import useForm        from '../hooks/useForm';
import useAsyncAction from '../hooks/useAsyncAction';

export default function Registro() {
  const { form, handleChange } = useForm({
    nombre: '', email: '', password: '', rol: 'paciente',
    documento: '', telefono: '', especialidad: '',
  });
  const { error, cargando, execute } = useAsyncAction();
  const [exito, setExito] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setExito('');
    const result = await execute(
      () => api.post('/auth/registro', form),
      { fallbackError: 'Error al registrarse' }
    );
    if (!result) return;
    setExito('Cuenta creada exitosamente. Redirigiendo...');
    setTimeout(() => navigate('/login'), 2000);
  };

  return (
    <div className="auth-container">
      <div className="auth-card auth-card--wide">
        <div className="auth-logo">
          <span className="auth-logo__icon">🏥</span>
          <h1 className="auth-logo__title">MediConnect</h1>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <h2 className="auth-form__title">Crear cuenta</h2>

          {error && <div className="alert alert--error">{error}</div>}
          {exito && <div className="alert alert--success">{exito}</div>}

          <div className="form-row">
            <div className="form-group">
              <label>Nombre completo</label>
              <input name="nombre" value={form.nombre} onChange={handleChange}
                placeholder="Dr. Carlos Gomez" required />
            </div>
            <div className="form-group">
              <label>Tipo de usuario</label>
              <select name="rol" value={form.rol} onChange={handleChange}>
                <option value="paciente">Paciente</option>
                <option value="medico">Medico</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Correo electronico</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="correo@ejemplo.com" required />
          </div>

          <div className="form-group">
            <label>Contrasena</label>
            <input name="password" type="password" value={form.password}
              onChange={handleChange} placeholder="Minimo 6 caracteres" required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Documento</label>
              <input name="documento" value={form.documento} onChange={handleChange}
                placeholder="1020304050" />
            </div>
            <div className="form-group">
              <label>Telefono</label>
              <input name="telefono" value={form.telefono} onChange={handleChange}
                placeholder="3001234567" />
            </div>
          </div>

          {form.rol === 'medico' && (
            <div className="form-group">
              <label>Especialidad</label>
              <input name="especialidad" value={form.especialidad} onChange={handleChange}
                placeholder="Medicina General" />
            </div>
          )}

          <button type="submit" className="btn btn--primary btn--full" disabled={cargando}>
            {cargando ? 'Creando cuenta...' : 'Registrarse'}
          </button>

          <p className="auth-form__link">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesion</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
