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
      dispatch({ type: 'ERROR', payload: err.message });
    }
  };

  const crearCita = async (datos) => {
    const nueva = await citasService.crearCita(datos);
    dispatch({ type: 'AGREGAR', payload: nueva });
    return nueva;
  };

  const actualizarCita = async (id, datos) => {
    const actualizada = await citasService.actualizarEstado(id, datos);
    dispatch({ type: 'ACTUALIZAR', payload: actualizada });
  };

  const eliminarCita = async (id) => {
    await citasService.eliminarCita(id);
    dispatch({ type: 'ELIMINAR', payload: id });
  };

  return (
    <CitasContext.Provider value={{ ...estado, cargarCitas, crearCita, actualizarCita, eliminarCita }}>
      {children}
    </CitasContext.Provider>
  );
};

export const useCitas = () => useContext(CitasContext);
