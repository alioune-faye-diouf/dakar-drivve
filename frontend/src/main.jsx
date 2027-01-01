import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import { prefetchFleet } from './services/api';
import './services/pwaInstall';

// Charge la flotte au plus tôt (cache mémoire/localStorage + un seul appel réseau).
prefetchFleet();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);

// Service worker : coquille applicative et cache de la flotte (PWA installable).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // L'application reste pleinement fonctionnelle sans service worker.
    });
  });
}
