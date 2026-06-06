import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth }  from '../context/AuthContext';
import { useCitas } from '../context/CitasContext';
import CitaCard     from '../components/CitaCard';
import Navbar       from '../components/Navbar';

export default function PanelMedico() {
  const { usuario } = useAuth();
  const { citas, cargando, error, cargarCitas, actualizarCita } = useCitas();

  useEffect(() => { cargarCitas(); }, []);

  const hoy = new Date().toISOString().split('T')[0];
  const citasHoy     = citas.filter(c => c.fecha === hoy);
  const citasFuturas = citas.filter(c => c.fecha >  hoy);

  const handleEstado = (id, estado) => {
    actualizarCita(id, { estado }).catch(() => {});
  };

  return (
    <div className="page">
      <Navbar />
      <main className="container">
        <header className="page-header">
          <div>
            <h1 className="page-header__title">Panel Medico</h1>
            <p className="page-header__sub">Bienvenido, {usuario?.nombre}</p>
          </div>
          <Link to="/citas/nueva" className="btn btn--primary">+ Nueva cita</Link>
        </header>

        {cargando && <div className="loading">Cargando citas...</div>}
        {error    && <div className="alert alert--error">{error}</div>}

        <section className="section">
          <h2 className="section__title">Citas de hoy ({citasHoy.length})</h2>
          {citasHoy.length === 0
            ? <p className="empty">No hay citas programadas para hoy.</p>
            : <div className="cards-grid">
                {citasHoy.map(c =>
                  <CitaCard key={c.id} cita={c} onCambiarEstado={handleEstado} />
                )}
              </div>
          }
        </section>

        <section className="section">
          <h2 className="section__title">Proximas citas ({citasFuturas.length})</h2>
          {citasFuturas.length === 0
            ? <p className="empty">No hay citas futuras agendadas.</p>
            : <div className="cards-grid">
                {citasFuturas.map(c =>
                  <CitaCard key={c.id} cita={c} onCambiarEstado={handleEstado} />
                )}
              </div>
          }
        </section>
      </main>
    </div>
  );
}
