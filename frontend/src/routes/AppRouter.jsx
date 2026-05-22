import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import Login            from '../pages/Login';
import Registro         from '../pages/Registro';
import PanelMedico      from '../pages/PanelMedico';
import PanelPaciente    from '../pages/PanelPaciente';
import AgendarCita      from '../pages/AgendarCita';
import DetalleCita      from '../pages/DetalleCita';
import NoAutorizado     from '../pages/NoAutorizado';

// ── Ruta privada con verificacion de rol ─────────────────────────────────────
const RutaPrivada = ({ children, rolesPermitidos }) => {
  const { usuario, token, cargando } = useAuth();

  if (cargando) return <div className="loading">Cargando...</div>;
  if (!token)   return <Navigate to="/login" replace />;
  if (rolesPermitidos && !rolesPermitidos.includes(usuario?.rol)) {
    return <Navigate to="/no-autorizado" replace />;
  }
  return children;
};

// ── Redireccion al panel segun rol ───────────────────────────────────────────
const RutaInicio = () => {
  const { usuario, token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return usuario?.rol === 'medico'
    ? <Navigate to="/panel/medico"   replace />
    : <Navigate to="/panel/paciente" replace />;
};

const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      {/* Rutas publicas */}
      <Route path="/login"   element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/no-autorizado" element={<NoAutorizado />} />

      {/* Redireccion automatica segun rol */}
      <Route path="/" element={<RutaInicio />} />

      {/* Panel del medico */}
      <Route path="/panel/medico" element={
        <RutaPrivada rolesPermitidos={['medico', 'admin']}>
          <PanelMedico />
        </RutaPrivada>
      } />

      {/* Panel del paciente */}
      <Route path="/panel/paciente" element={
        <RutaPrivada rolesPermitidos={['paciente']}>
          <PanelPaciente />
        </RutaPrivada>
      } />

      {/* Agendar cita */}
      <Route path="/citas/nueva" element={
        <RutaPrivada rolesPermitidos={['medico', 'paciente', 'admin']}>
          <AgendarCita />
        </RutaPrivada>
      } />

      {/* Detalle de cita */}
      <Route path="/citas/:id" element={
        <RutaPrivada rolesPermitidos={['medico', 'paciente', 'admin']}>
          <DetalleCita />
        </RutaPrivada>
      } />

      {/* Cualquier ruta desconocida */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default AppRouter;
