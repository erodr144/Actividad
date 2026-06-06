import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth }  from '../context/AuthContext';
import { useCitas } from '../context/CitasContext';
import CitaCard     from '../components/CitaCard';
import Navbar       from '../components/Navbar';

export default function PanelPaciente() {
  const { usuario } = useAuth();
  const { citas, cargando, error, cargarCitas, actualizarCita } = useCitas();

  useEffect(() => { cargarCitas(); }, []);

  const pendientes  = citas.filter(c => c.estado === 'pendiente'  || c.estado === 'confirmada');
  const historial   = citas.filter(c => c.estado === 'completada' || c.estado === 'cancelada');

  const cancelar = (id) => {
    actualizarCita(id, { estado: 'cancelada' }).catch(() => {});
  };

  return (
    <div className="page">
      <Navbar />
      <main className="container">
        <header className="page-header">
          <div>
            <h1 className="page-header__title">Mis Citas</h1>
            <p className="page-header__sub">Hola, {usuario?.nombre}</p>
          </div>
          <Link to="/citas/nueva" className="btn btn--primary">+ Agendar cita</Link>
        </header>

        {cargando && <div className="loading">Cargando...</div>}
        {error    && <div className="alert alert--error">{error}</div>}

        <section className="section">
          <h2 className="section__title">Citas activas</h2>
          {pendientes.length === 0
            ? <p className="empty">No tienes citas activas. <Link to="/citas/nueva">Agenda una ahora.</Link></p>
            : <div className="cards-grid">
                {pendientes.map(c =>
                  <CitaCard key={c.id} cita={c} onCambiarEstado={() => cancelar(c.id)} esPaciente />
                )}
              </div>
          }
        </section>

        <section className="section">
          <h2 className="section__title">Historial</h2>
          {historial.length === 0
            ? <p className="empty">No hay citas en el historial.</p>
            : <div className="cards-grid">
                {historial.map(c => <CitaCard key={c.id} cita={c} soloLectura />)}
              </div>
          }
        </section>
      </main>
    </div>
  );
}
