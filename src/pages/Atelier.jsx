import { useParams } from 'react-router-dom';

// Outils pas encore réécrits en React : on affiche la version d'origine (public/legacy).
// Chaque outil est un bon exercice de migration : le tableau électrique, le schéma 3D, les calculs…
const TITRES = { tableau: 'Créer un tableau électrique', plan3d: 'Schéma 3D', outils: 'Outils, calculs et repères', pannes: 'Pannes et mesures', formations: 'Formations' };

export default function Atelier() {
  const { page } = useParams();
  const vue = TITRES[page] ? page : 'outils';
  return (
    <div className="rx-atelier">
      <p className="qhint rx-atelier-note">{TITRES[vue]} — version d'origine intégrée (pas encore réécrite en React).</p>
      <iframe key={vue} title={TITRES[vue]} src={`./legacy/index.html#${vue}`} />
    </div>
  );
}
