export function formatFechaCO(fecha, options) {
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-CO', options);
}
