import { Component } from 'react';
import { Link } from 'react-router-dom';

// Filet de sécurité : si une page plante, on affiche un message au lieu d'un écran blanc.

const CLE = 'comptoir-rechargement';

/** Fichier de l'appli introuvable : en général, une nouvelle version a été mise en ligne pendant que l'appli était ouverte */
export const estErreurChargement = e =>
  /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i
    .test(String(e?.message || e || ''));

/** Recharge la page, mais pas deux fois de suite en 15 s (pas de boucle si le réseau est coupé) */
export function rechargerUneFois() {
  let avant = 0;
  try { avant = Number(sessionStorage.getItem(CLE)) || 0; } catch { /* stockage indisponible */ }
  if (Date.now() - avant < 15000) return false;
  try { sessionStorage.setItem(CLE, String(Date.now())); } catch { /* idem */ }
  location.reload();
  return true;
}

/** Entoure une partie de l'appli. « cle » change à chaque page : on retente l'affichage en changeant de page. */
export default class Secours extends Component {
  state = { erreur: null };

  static getDerivedStateFromError(erreur) { return { erreur }; }

  componentDidCatch(erreur, info) {
    console.error('Erreur d\'affichage :', erreur, info?.componentStack || '');
    if (estErreurChargement(erreur)) rechargerUneFois(); // nouvelle version en ligne : on la charge
  }

  componentDidUpdate(avant) {
    if (this.state.erreur && avant.cle !== this.props.cle) this.setState({ erreur: null });
  }

  render() {
    const { erreur } = this.state;
    if (!erreur) return this.props.children;
    const chargement = estErreurChargement(erreur);
    const carte = (
      <section className="card secours" role="alert">
        <h2>{chargement ? 'Cette page n\'a pas pu se charger' : 'Cette page a rencontré un problème'}</h2>
        <p>{chargement
          ? 'Une nouvelle version de l\'appli vient sans doute d\'être mise en ligne, ou la connexion est coupée. Rechargez l\'appli.'
          : 'Le reste de l\'appli fonctionne : rechargez, ou revenez à l\'accueil.'}</p>
        <div className="secbtns">
          <button type="button" className="btn" onClick={() => location.reload()}>Recharger l'appli</button>
          <Link className="btn sec" to="/" onClick={() => this.setState({ erreur: null })}>Retour à l'accueil</Link>
        </div>
      </section>
    );
    return this.props.plein ? <main className="rx-main main">{carte}</main> : carte;
  }
}
