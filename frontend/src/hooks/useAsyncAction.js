import { useState, useCallback } from 'react';

export default function useAsyncAction() {
  const [error, setError]       = useState('');
  const [cargando, setCargando] = useState(false);

  const execute = useCallback(async (action, { fallbackError = 'Ocurrio un error' } = {}) => {
    setError('');
    setCargando(true);
    try {
      const result = await action();
      return result;
    } catch (err) {
      setError(err.response?.data?.error || fallbackError);
      return undefined;
    } finally {
      setCargando(false);
    }
  }, []);

  return { error, setError, cargando, execute };
}
