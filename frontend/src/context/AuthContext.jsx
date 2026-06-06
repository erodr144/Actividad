import { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/axiosInstance';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [token,   setToken]   = useState(() => localStorage.getItem('token'));
  const [cargando, setCargando] = useState(true);
  const [errorAuth, setErrorAuth] = useState(null);

  // Al montar: si hay token guardado, cargar perfil
  useEffect(() => {
    if (token) {
      api.get('/auth/perfil')
        .then(({ data }) => setUsuario(data))
        .catch((err) => {
          const mensaje = err.response?.data?.error || 'Sesion expirada o invalida';
          console.warn('Error al cargar perfil:', mensaje);
          setErrorAuth(mensaje);
          cerrarSesion();
        })
        .finally(() => setCargando(false));
    } else {
      setCargando(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const iniciarSesion = async (credenciales) => {
    const { data } = await api.post('/auth/login', credenciales);
    setToken(data.token);
    setUsuario(data.usuario);
    localStorage.setItem('token', data.token);
  };

  const cerrarSesion = () => {
    setToken(null);
    setUsuario(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ usuario, token, cargando, errorAuth, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado
export const useAuth = () => useContext(AuthContext);
