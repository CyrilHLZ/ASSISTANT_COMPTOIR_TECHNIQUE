import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Entete from './components/Entete.jsx';
import Catalogue from './pages/Catalogue.jsx';
import Famille from './pages/Famille.jsx';
import Fiche from './pages/Fiche.jsx';
import Recap from './pages/Recap.jsx';
import Lexique from './pages/Lexique.jsx';
import Substitutions from './pages/Substitutions.jsx';
import Atelier from './pages/Atelier.jsx';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]); // nouvelle page → en haut
  return (
    <>
      <Entete />
      <main className="rx-main main">
        <Routes>
          <Route path="/" element={<Catalogue />} />
          <Route path="/famille/:id" element={<Famille />} />
          <Route path="/fiche/:cat" element={<Fiche />} />
          <Route path="/recap" element={<Recap />} />
          <Route path="/lexique" element={<Lexique />} />
          <Route path="/substitutions" element={<Substitutions />} />
          <Route path="/atelier/:page" element={<Atelier />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
