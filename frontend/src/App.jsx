import { AuthProvider } from './context/AuthContext';
import { CitasProvider } from './context/CitasContext';
import AppRouter from './routes/AppRouter';

function App() {
  return (
    <AuthProvider>
      <CitasProvider>
        <AppRouter />
      </CitasProvider>
    </AuthProvider>
  );
}

export default App;
