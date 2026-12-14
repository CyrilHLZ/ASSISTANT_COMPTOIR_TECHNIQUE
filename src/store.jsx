// État global de l'appli (React Context).
// - Les réponses et quantités vivent dans le moteur (M.state) : on les modifie puis on « rafraîchit ».
// - Les dossiers clients (récapitulatifs) vivent ici, dans React.
// Tout est enregistré dans le navigateur (localStorage).
import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { M } from './moteur/index.js';

const CLE_REP = 'comptoir-reponses';
const CLE_DOS = 'comptoir-dossiers';
const CLE_PREF = 'comptoir-preferences';

const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage plein ou bloqué */ } };

// Réponses, tableau électrique et logement du schéma 3D enregistrés → moteur.
// Le tableau et le logement de l'ancienne version (clé atc2) sont repris s'il n'y a rien de plus récent.
const rep = lire(CLE_REP, {}), ancien = lire('atc2', {});
if (rep.answers) M.state.answers = rep.answers;
if (rep.qty) M.state.qty = rep.qty;
if (rep.tb || ancien.tb) M.state.tb = rep.tb || ancien.tb;
if (rep.house || ancien.house) M.state.house = rep.house || ancien.house;

const nouveauDossier = () => ({ id: Date.now(), client: '', chantier: '', date: new Date().toLocaleDateString('fr-FR'), blocs: [] });

/* ---------- Dossiers clients ---------- */
function dossiersReducer(s, a) {
  const cour = s.liste.find(d => d.id === s.courant) || s.liste[0];
  const majCourant = f => ({ ...s, liste: s.liste.map(d => (d.id === cour.id ? f(d) : d)) });
  switch (a.type) {
    case 'nouveau': { const d = nouveauDossier(); return { liste: [d, ...s.liste], courant: d.id }; }
    case 'choisir': return { ...s, courant: a.id };
    case 'infos': return majCourant(d => ({ ...d, ...a.infos }));
    case 'supprimer': {
      const liste = s.liste.filter(d => d.id !== cour.id);
      if (!liste.length) liste.push(nouveauDossier());
      return { liste, courant: liste[0].id };
    }
    case 'ajouterBloc': return majCourant(d => {
      const blocs = [...d.blocs];
      if (a.index != null && blocs[a.index]?.fiche === a.bloc.fiche) blocs[a.index] = a.bloc; // mise à jour
      else blocs.push(a.bloc);
      return { ...d, blocs };
    });
    case 'retirerBloc': return majCourant(d => ({ ...d, blocs: d.blocs.filter((_, i) => i !== a.index) }));
    case 'quantite': return majCourant(d => ({ ...d, blocs: d.blocs.map((b, i) => i !== a.bloc ? b : { ...b, lignes: b.lignes.map((l, j) => (j === a.ligne ? { ...l, qte: a.qte } : l)) }) }));
    case 'retirerLigne': return majCourant(d => ({ ...d, blocs: d.blocs.map((b, i) => i !== a.bloc ? b : { ...b, lignes: b.lignes.filter((_, j) => j !== a.ligne) }) }));
    default: return s;
  }
}
/* Reprise unique des récapitulatifs de l'ancienne version (clés atc2*) : un seul récap désormais */
const CLE_IMPORT = 'comptoir-import-atc2';
const blocAncien = b => ({ fiche: b.fam, famille: b.catId, titre: (b.label ? b.label + ' — ' : '') + (b.title || ''), piece: b.room || '', outil: 1,
  lignes: (b.lines || []).map(l => ({ nom: l.name, qte: l.qty, unite: l.u })) });
function dossiersAnciens() {
  if (localStorage.getItem(CLE_IMPORT)) return [];
  const ancien = lire('atc2', {}), rc = lire('atc2rc', {}), dos = lire('atc2dos', []);
  const tous = [{ ...rc, cart: ancien.cart }, ...(Array.isArray(dos) ? dos : [])].filter(x => Array.isArray(x?.cart) && x.cart.length);
  return tous.map((x, i) => ({ id: Date.now() + i + 1, client: x.client || '', chantier: x.chantier || 'Repris de l\'ancienne version', date: x.date || new Date().toLocaleDateString('fr-FR'), blocs: x.cart.map(blocAncien) }));
}
const dossiersInitiaux = () => {
  const s = lire(CLE_DOS, null), anciens = dossiersAnciens();
  if (s && s.liste?.length) return { ...s, liste: [...s.liste, ...anciens] };
  if (anciens.length) return { liste: anciens, courant: anciens[0].id };
  const d = nouveauDossier();
  return { liste: [d], courant: d.id };
};

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [version, setVersion] = useState(0); // change à chaque modification du moteur
  const [dossiers, dispatch] = useReducer(dossiersReducer, null, dossiersInitiaux);
  const [prefs, setPrefs] = useState(() => lire(CLE_PREF, { sombre: matchMedia('(prefers-color-scheme: dark)').matches, particulier: false }));

  useEffect(() => { ecrire(CLE_DOS, dossiers); ecrire(CLE_IMPORT, 1); }, [dossiers]); // reprise faite une seule fois
  useEffect(() => {
    ecrire(CLE_PREF, prefs);
    document.body.classList.toggle('dark', prefs.sombre);
    M.state.dark = prefs.sombre; // couleurs des vues 3D
    document.body.classList.toggle('part', prefs.particulier);
  }, [prefs]);

  const api = useMemo(() => {
    const rafraichir = () => { ecrire(CLE_REP, { answers: M.state.answers, qty: M.state.qty, tb: M.state.tb, house: M.state.house }); setVersion(v => v + 1); };
    return {
      rafraichir,
      /** Réponse à une question (chip) */
      repondre(cat, id, v) { const a = M.answersFor(cat); a[id] = v; delete a[id + '_n']; rafraichir(); },
      /** Valeur exacte tapée (m², volets…) */
      repondreExact(cat, q, n) {
        const a = M.answersFor(cat), cv = M.NUMCV[cat + '.' + q.id];
        if (!(n > 0)) { delete a[q.id + '_n']; if (!cv && !q.opts.some(o => o[0] === a[q.id])) delete a[q.id]; }
        else if (cv) { a[q.id] = cv(n); a[q.id + '_n'] = n; }
        else a[q.id] = String(n);
        rafraichir();
      },
      remplirExemple(cat) { M.state.answers[cat] = { ...M.CATS[cat].example, ...M.answersFor(cat) }; rafraichir(); },
      effacer(cat) { M.state.answers[cat] = {}; rafraichir(); },
      quantiteBase(cat, k, v) { const q = M.state.qty[cat] || (M.state.qty[cat] = {}); q[k] = v === '' ? undefined : +v; rafraichir(); },
      dispatch,
      basculer(cle) { setPrefs(p => ({ ...p, [cle]: !p[cle] })); }
    };
  }, []);

  const courant = dossiers.liste.find(d => d.id === dossiers.courant) || dossiers.liste[0];
  return <Ctx.Provider value={{ version, dossiers, courant, prefs, ...api }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
