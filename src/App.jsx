import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import Entete from './components/Entete.jsx';
import Secours from './components/Secours.jsx';
import MiseAJour from './components/MiseAJour.jsx';
import Catalogue from './pages/Catalogue.jsx';
import Famille from './pages/Famille.jsx';
import Fiche from './pages/Fiche.jsx';
import Recap from './pages/Recap.jsx';
import Lexique from './pages/Lexique.jsx';
import Substitutions from './pages/Substitutions.jsx';
import Pannes from './pages/Pannes.jsx';
import Outils from './pages/Outils.jsx';
// Pages lourdes (3D, formations) chargées seulement à l'ouverture
const Tableau = lazy(() => import('./pages/Tableau.jsx'));
const Schema3D = lazy(() => import('./pages/Schema3D.jsx'));
const Formations = lazy(() => import('./pages/Formations.jsx'));
const Fonctionnement = lazy(() => import('./pages/Fonctionnement.jsx'));
const Assistant = lazy(() => import('./pages/Assistant.jsx'));
const Quiz = lazy(() => import('./pages/Quiz.jsx'));

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]); // nouvelle page → en haut
  return (
    // Secours : si une page plante, message « Recharger » au lieu d'un écran blanc (l'en-tête reste utilisable)
    <Secours plein cle={pathname}>
      <Entete />
      <MiseAJour />
      <main className="rx-main main">
        <Secours cle={pathname}>
        <Suspense fallback={<p className="qhint">Chargement…</p>}>
        <Routes>
          <Route path="/" element={<Catalogue />} />
          <Route path="/famille/:id" element={<Famille />} />
          <Route path="/fiche/:cat" element={<Fiche />} />
          <Route path="/recap" element={<Recap />} />
          <Route path="/lexique" element={<Lexique />} />
          <Route path="/substitutions" element={<Substitutions />} />
          <Route path="/pannes" element={<Pannes />} />
          <Route path="/outils" element={<Outils />} />
          <Route path="/tableau" element={<Tableau />} />
          <Route path="/schema" element={<Schema3D />} />
          <Route path="/fonctionnement" element={<Fonctionnement />} />
          <Route path="/fonctionnement/:id" element={<Fonctionnement />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/formations" element={<Formations />} />
          <Route path="/formations/:id" element={<Formations />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/quiz/:fiche" element={<Quiz />} />
          {/* anciennes adresses */}
          <Route path="/atelier/plan3d" element={<Navigate to="/schema" replace />} />
          <Route path="/atelier/:page" element={<AncienneAdresse />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
        </Secours>
      </main>
    </Secours>
  );
}

function AncienneAdresse() {
  const { page } = useParams();
  return <Navigate to={['pannes', 'outils', 'tableau', 'formations'].includes(page) ? '/' + page : '/'} replace />;
}
