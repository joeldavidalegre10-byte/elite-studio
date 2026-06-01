import { AppProvider, useApp } from './context/AppContext';
import { LoginScreen } from './components/LoginScreen';
import { MainLayout } from './components/MainLayout';

function AppContent() {
  const { currentUser } = useApp();
  return currentUser ? <MainLayout /> : <LoginScreen />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
