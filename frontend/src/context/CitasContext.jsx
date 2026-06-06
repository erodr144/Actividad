import { createContext, useReducer, useContext } from 'react';
import { citasService } from '../services/citasService';

export const CitasContext = createContext(null);

const estadoInicial = { citas: [], cargando: false, error: null };

function reducer(estado, accion) {
  switch (accion.type) {
    case 'CARGANDO':
      return { ...estado, cargando: true, error: null };
    case 'EXITO':
      return { citas: accion.payload, cargando: false, error: null };
    case 'ERROR':
      return { ...estado, cargando: false, error: accion.payload };
    case 'AGREGAR':
      return { ...estado, citas: [...estado.citas, accion.payload] };
    case 'ACTUALIZAR':
      return {
        ...estado,
        citas: estado.citas.map(c => c.id === accion.payload.id ? accion.payload : c),
      };
    case 'ELIMINAR':
      return { ...estado, citas: estado.citas.filter(c => c.id !== accion.payload) };
    default:
      return estado;
  }
}

export const CitasProvider = ({ children }) => {
  const [estado, dispatch] = useReducer(reducer, estadoInicial);

  const cargarCitas = async () => {
    dispatch({ type: 'CARGANDO' });
    try {
      const data = await citasService.obtenerCitas();
      dispatch({ type: 'EXITO', payload: data });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.response?.data?.error || err.message });
    }
  };

  const crearCita = async (datos) => {
    try {
      const nueva = await citasService.crearCita(datos);
      dispatch({ type: 'AGREGAR', payload: nueva });
      return nueva;
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.response?.data?.error || err.message });
      throw err;
    }
  };

  const actualizarCita = async (id, datos) => {
    try {
      const actualizada = await citasService.actualizarEstado(id, datos);
      dispatch({ type: 'ACTUALIZAR', payload: actualizada });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.response?.data?.error || err.message });
      throw err;
    }
  };

  const eliminarCita = async (id) => {
    try {
      await citasService.eliminarCita(id);
      dispatch({ type: 'ELIMINAR', payload: id });
    } catch (err) {
      dispatch({ type: 'ERROR', payload: err.response?.data?.error || err.message });
      throw err;
    }
  };

  return (
    <CitasContext.Provider value={{ ...estado, cargarCitas, crearCita, actualizarCita, eliminarCita }}>
      {children}
    </CitasContext.Provider>
  );
};

export const useCitas = () => useContext(CitasContext);
