// Dialogue avec le serveur de partage des dossiers clients (dossier server/, Cloudflare Worker).
// Le code d'équipe est gardé dans ce navigateur uniquement, et envoyé à chaque requête.
export const SERVEUR = import.meta.env.VITE_SERVEUR || 'https://comptoir-dossiers.comptoir-technique.workers.dev';
const CLE_CODE = 'comptoir-equipe';

export const codeEquipe = () => localStorage.getItem(CLE_CODE) || '';
export const enregistrerCode = c => (c ? localStorage.setItem(CLE_CODE, c) : localStorage.removeItem(CLE_CODE));

export class ErreurPartage extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function appel(chemin, { method = 'GET', corps, code = codeEquipe() } = {}) {
  let res;
  try {
    res = await fetch(SERVEUR + chemin, {
      method, cache: 'no-store',
      headers: { Authorization: 'Bearer ' + code, ...(corps ? { 'Content-Type': 'application/json' } : {}) },
      body: corps ? JSON.stringify(corps) : undefined
    });
  } catch { throw new ErreurPartage('Serveur injoignable (pas de réseau ?)', 0); }
  const r = await res.json().catch(() => ({}));
  if (!res.ok) throw new ErreurPartage(r.erreur || 'Erreur ' + res.status, res.status);
  return r;
}

/** Ce qui part sur le serveur : le contenu du dossier, sans les informations de synchronisation */
const contenu = d => ({ client: d.client, chantier: d.chantier, date: d.date, blocs: d.blocs });

export const listeEquipe = code => appel('/dossiers', { code });
export const lireDossier = id => appel('/dossiers/' + id);
export const envoyerDossier = d => appel('/dossiers/' + d.id, { method: 'PUT', corps: contenu(d) });
export const supprimerDossier = id => appel('/dossiers/' + id, { method: 'DELETE' });
