
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AppProvider } from './contexts/AppContext';
import { AuthOverlay } from './components/auth/AuthOverlay';

const Root: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = () => {
      // 1. Vérification Cookie standard (plus sécurisé pour la prod)
      const cookies = document.cookie.split(';');
      const hasSession = cookies.some(c => c.trim().startsWith('bd_session='));
      
      // 2. Vérification LocalStorage (fallback pour sandbox/démo)
      const hasLocalAuth = localStorage.getItem('bd_authenticated') === 'true';
      
      setIsAuthenticated(hasSession || hasLocalAuth);
    };
    
    checkAuth();
    
    // On écoute les changements éventuels (connexion dans un autre onglet par ex)
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  if (isAuthenticated === null) {
    return (
      <div className="h-screen w-screen bg-brand-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin"></div>
          <p className="text-[10px] font-black text-brand-text-muted uppercase tracking-[0.3em]">Initialisation Sentinel</p>
        </div>
      </div>
    );
  }

  return (
    <React.StrictMode>
      <AppProvider>
        {isAuthenticated ? <App /> : <AuthOverlay />}
      </AppProvider>
    </React.StrictMode>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Root />);
}
