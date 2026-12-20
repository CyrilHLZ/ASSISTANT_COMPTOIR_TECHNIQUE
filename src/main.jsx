import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import { StoreProvider } from './store.jsx';
import { rechargerUneFois } from './components/Secours.jsx';
import './styles/base.css';
import './styles/app.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* HashRouter : les adresses sont du type /#/fiche/prot → marche sur n'importe quel hébergement statique */}
    <HashRouter>
      <StoreProvider>
        <App />
      </StoreProvider>
    </HashRouter>
  </React.StrictMode>
);

// Appli installable et utilisable hors ligne (seulement une fois publiée en https)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

// Après une mise en ligne, les fichiers de l'ancienne version n'existent plus : on recharge une fois
addEventListener('vite:preloadError', () => { rechargerUneFois(); });
