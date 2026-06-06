export default function StatusMessage({ cargando, error, loadingText = 'Cargando...' }) {
  return (
    <>
      {cargando && <div className="loading">{loadingText}</div>}
      {error    && <div className="alert alert--error">{error}</div>}
    </>
  );
}
