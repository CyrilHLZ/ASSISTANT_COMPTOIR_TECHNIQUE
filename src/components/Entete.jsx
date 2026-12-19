import { NavLink, Link } from 'react-router-dom';
import Icone from './Icone.jsx';
import Recherche from './Recherche.jsx';
import { useStore } from '../store.jsx';

// Pages de la barre de navigation (en haut sur PC, en bas sur téléphone)
const PAGES = [
  ['/', 'Catalogue', 'grid'],
  ['/fonctionnement', 'Fonction\u00ADnement', 'gear'], // coupure possible sur téléphone : « Fonction-nement »
  ['/lexique', 'Lexique', 'book'],
  ['/outils', 'Outils', 'wrench'],
  ['/pannes', 'Pannes', 'meter'],
  ['/substitutions', 'Ruptures', 'move'],
  ['/tableau', 'Tableau', 'shield'],
  ['/schema', 'Schéma', 'box'],
  ['/formations', 'Former', 'cap'],
  ['/quiz', 'Quiz', 'quiz'],
  ['/assistant', 'IA', 'chat']
];

export default function Entete() {
  const { courant, prefs, basculer } = useStore();
  const nb = courant.blocs.length;
  return (
    <>
      <header className="rx-top">
        <Link to="/" className="rx-brand" aria-label="Accueil">
          <span className="logo"><Icone nom="zap" /></span>
          <b>Assistant<br />Comptoir</b>
        </Link>
        <Recherche />
        <div className="rx-act">
          <NavLink to="/recap" className="ghost cartbtn navcta" title="Récapitulatif">
            <Icone nom="cart" /><span>Récap</span>{nb > 0 && <i className="rx-badge">{nb}</i>}
          </NavLink>
          <button type="button" className="iconbtn" aria-pressed={prefs.particulier} onClick={() => basculer('particulier')}
            title={prefs.particulier ? 'Mode particulier actif' : 'Mode particulier : mots simples, sécurité d\'abord'}>
            <svg className="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
          </button>
          <button type="button" className="iconbtn" onClick={() => basculer('sombre')} title={prefs.sombre ? 'Mode clair' : 'Mode sombre'}>
            <svg className="i" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          </button>
        </div>
      </header>
      <nav className="rx-nav" aria-label="Pages">
        {PAGES.map(([to, nom, ic]) => (
          <NavLink key={to} to={to} end={to === '/'} className="rx-navbtn"><Icone nom={ic} /><span>{nom}</span></NavLink>
        ))}
      </nav>
    </>
  );
}
