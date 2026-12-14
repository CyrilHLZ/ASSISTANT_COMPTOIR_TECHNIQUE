// État global de l'appli (React Context).
// - Les réponses et quantités vivent dans le moteur (M.state) : on les modifie puis on « rafraîchit ».
// - Les dossiers clients (récapitulatifs) vivent ici, dans React.
// Tout est enregistré dans le navigateur (localStorage). Les dossiers « partagés » sont en plus
// synchronisés avec le serveur de l'équipe (voir partage.js et le dossier server/).
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { M } from './moteur/index.js';
import { codeEquipe, enregistrerCode, envoyerDossier, listeEquipe, lireDossier, supprimerDossier } from './partage.js';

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

/* ---------- Dossiers clients ----------
   Champs de synchronisation d'un dossier partagé :
   partage (true), maj (version du serveur), rev (compteur de modifications locales), envoye (rev déjà envoyé).
   Un dossier partagé est « à envoyer » tant que rev ≠ envoye. */
const aEnvoyer = d => d.partage && (d.rev || 0) !== (d.envoye || 0);
const depuisServeur = r => ({ id: +r.id, client: r.client || '', chantier: r.chantier || '', date: r.date || '', blocs: r.blocs || [], partage: true, maj: r.maj, rev: 0, envoye: 0 });

function dossiersReducer(s, a) {
  const cour = s.liste.find(d => d.id === s.courant) || s.liste[0];
  const majId = (id, f) => ({ ...s, liste: s.liste.map(d => (d.id === id ? f(d) : d)) });
  const majCourant = f => majId(cour.id, d => ({ ...f(d), rev: (d.rev || 0) + 1 }));
  switch (a.type) {
    case 'partager': return majCourant(d => ({ ...d, partage: true }));
    case 'synchro': return majId(a.id, d => ({ ...d, maj: a.maj, envoye: a.rev }));
    case 'remplacer': return majId(a.dossier.id, () => a.dossier);
    case 'plusPartage': return majId(a.id, d => ({ ...d, partage: false, maj: undefined }));
    case 'ouvrir': {
      const existe = s.liste.some(d => d.id === a.dossier.id);
      return { liste: existe ? s.liste.map(d => (d.id === a.dossier.id ? a.dossier : d)) : [a.dossier, ...s.liste], courant: a.dossier.id };
    }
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
  const equipe = useEquipe(dossiers, dispatch);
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
  return <Ctx.Provider value={{ version, dossiers, courant, prefs, equipe, ...api }}>{children}</Ctx.Provider>;
}

/* ---------- Partage d'équipe ----------
   - envoi : un dossier partagé modifié part sur le serveur 1 s après la dernière modification ;
   - réception : toutes les 30 s (et au retour sur l'onglet), les dossiers partagés modifiés ailleurs sont rapatriés.
   Si deux personnes modifient le même dossier en même temps, la dernière modification envoyée l'emporte. */
function useEquipe(dossiers, dispatch) {
  const [code, setCode] = useState(codeEquipe);
  const [liste, setListe] = useState([]);            // résumé des dossiers du serveur
  const [etat, setEtat] = useState(code ? 'connexion' : 'deconnecte'); // deconnecte | connexion | ok | envoi | horsligne
  const [message, setMessage] = useState('');
  const [essai, setEssai] = useState(0);              // relance l'envoi après une erreur réseau
  const ref = useRef(dossiers); ref.current = dossiers;

  const erreur = useCallback(e => {
    if (e.status === 401) { enregistrerCode(''); setCode(''); setEtat('deconnecte'); setMessage('Le code d\'équipe a changé : saisis le nouveau code.'); }
    else { setEtat('horsligne'); setMessage(e.message); }
  }, []);

  const actualiser = useCallback(async () => {
    if (!code) return;
    try {
      const l = await listeEquipe(code);
      setListe(l);
      const surServeur = new Map(l.map(x => [+x.id, x]));
      for (const d of ref.current.liste.filter(x => x.partage)) {
        if (aEnvoyer(d)) continue; // nos modifications partent d'abord
        const x = surServeur.get(d.id);
        if (!x) { if (d.maj) dispatch({ type: 'plusPartage', id: d.id }); } // supprimé par un collègue : la copie locale reste
        else if (x.maj > (d.maj || 0)) dispatch({ type: 'remplacer', dossier: depuisServeur(await lireDossier(d.id)) });
      }
      setEtat(e => (e === 'envoi' ? e : 'ok')); setMessage(''); setEssai(n => n + 1);
    } catch (e) { erreur(e); }
  }, [code, dispatch, erreur]);

  // réception : au démarrage, toutes les 30 s quand l'onglet est visible, et au retour sur l'onglet
  useEffect(() => {
    if (!code) return;
    actualiser();
    const t = setInterval(() => { if (document.visibilityState === 'visible') actualiser(); }, 30000);
    const vu = () => { if (document.visibilityState === 'visible') actualiser(); };
    document.addEventListener('visibilitychange', vu);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vu); };
  }, [code, actualiser]);

  // envoi des dossiers partagés modifiés
  useEffect(() => {
    if (!code || !dossiers.liste.some(aEnvoyer)) return;
    const t = setTimeout(async () => {
      setEtat('envoi');
      try {
        for (const d of ref.current.liste.filter(aEnvoyer)) {
          const r = await envoyerDossier(d);
          dispatch({ type: 'synchro', id: d.id, maj: r.maj, rev: d.rev || 0 });
          setListe(l => [{ id: String(d.id), client: d.client, chantier: d.chantier, date: d.date, nb: d.blocs.length, maj: r.maj }, ...l.filter(x => +x.id !== d.id)]);
        }
        setEtat('ok'); setMessage('');
      } catch (e) { erreur(e); }
    }, 1000);
    return () => clearTimeout(t);
  }, [code, dossiers, essai, dispatch, erreur]);

  return useMemo(() => ({
    code, liste, etat, message, actualiser,
    async connecter(c) {
      c = c.trim().toUpperCase();
      setEtat('connexion'); setMessage('');
      try { const l = await listeEquipe(c); enregistrerCode(c); setListe(l); setCode(c); setEtat('ok'); return true; }
      catch (e) { setEtat('deconnecte'); setMessage(e.status === 401 ? 'Code d\'équipe incorrect.' : e.message); return false; }
    },
    deconnecter() { enregistrerCode(''); setCode(''); setListe([]); setEtat('deconnecte'); setMessage(''); },
    async ouvrir(id) {
      try { dispatch({ type: 'ouvrir', dossier: depuisServeur(await lireDossier(id)) }); } catch (e) { erreur(e); }
    },
    /** Supprime le dossier courant ; s'il est partagé, d'abord sur le serveur (pour toute l'équipe) */
    async supprimer(d) {
      if (d.partage && d.maj) {
        try { await supprimerDossier(d.id); setListe(l => l.filter(x => +x.id !== d.id)); }
        catch (e) { erreur(e); return false; }
      }
      dispatch({ type: 'supprimer' });
      return true;
    }
  }), [code, liste, etat, message, actualiser, dispatch, erreur]);
}

export const useStore = () => useContext(Ctx);
