import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Saisie from '../components/Saisie.jsx';
import { M } from '../moteur/index.js';
import * as MP from '../moteur/moteur-pages.js';
import { useStore } from '../store.jsx';
import { copier } from '../outils.js';
import { creerMaquette, creerPlan, etapes, SCENARIOS, peutEnregistrer, oublierCamera } from '../schema3d/scene.js';

const CHAUFFAGES = [['rad', 'Radiateurs électriques'], ['pacaa', 'PAC air/air (splits)'], ['pacae', 'PAC air/eau + radiateurs eau'], ['plancher', 'Plancher chauffant électrique'], ['none', 'Aucun']];
const SURFACES = { sejour: 25, cuisine: 12, chambre: 11, sdb: 6, entree: 8, bureau: 10, wc: 3, garage: 20 };
const EQUIPEMENTS = ['bouche', 'bouchei', 'ea', 'toit', 'sw2', 'mod', 'grille', 'dtio', 'telec', 'evier', 'lavabo', 'douche', 'bain', 'wc', 'nour', 'rob', 'regard'];
const nomLot = lot => (MP.P3LOTS.find(x => x[0] === lot) || MP.P3LOTS[0])[1];

/** Lignes du récapitulatif : longueurs de câbles par type, équipements, protections */
function lignesRecap(modele, CC) {
  const agg = {};
  CC.forEach(c => { agg[c.cable] = (agg[c.cable] || 0) + c.len; });
  const compte = (liste, nom) => liste.reduce((acc, x) => { const n = nom(x), f = acc.find(y => y.nom === n); if (f) f.qte++; else acc.push({ nom: n, qte: 1, unite: 'u' }); return acc; }, []);
  return [
    ...Object.entries(agg).map(([k, v]) => ({ nom: (/^(Gaine|Tube)/.test(k) ? '' : 'Câble / liaison : ') + k, qte: v, unite: 'm' })),
    ...compte(modele.els.filter(e => !e.hide && EQUIPEMENTS.includes(e.t) && CC.some(c => c.els.includes(e))), e => e.lab),
    ...compte(CC.filter(c => c.prot.startsWith('Disj')), c => c.prot)
  ];
}

function Pieces({ H, maj }) {
  return (
    <div>
      <p className="sub">Pièces</p>
      <div className="rlist">
        {H.rooms.map((r, i) => (
          <div className="rrow p3row" key={i}>
            <label className="rsurf rqty"><Saisie min={1} step="1" valeur={Math.max(1, +r.q || 1)} valider={v => maj(h => { h.rooms[i].q = Math.max(1, Math.round(v)); })} aria-label="Nombre" /><span>×</span></label>
            <select value={r.p} aria-label="Pièce" onChange={e => maj(h => { h.rooms[i].p = e.target.value; })}>{M.HPIECES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            <label className="rsurf"><Saisie step="1" valeur={r.s} valider={v => maj(h => { h.rooms[i].s = v; })} aria-label="Surface" /><span>m²</span></label>
            <button type="button" className="ghost sm" aria-label="Retirer" onClick={() => maj(h => { h.rooms.splice(i, 1); })}>✕</button>
          </div>
        ))}
      </div>
      <div className="chips" style={{ marginTop: 8 }}>
        {M.HPIECES.map(([k, l]) => <button key={k} type="button" className="chip" onClick={() => maj(h => { h.rooms.push({ p: k, s: SURFACES[k] || 10, q: 1 }); })}>+ {l}</button>)}
        <button type="button" className="chip" onClick={() => maj(h => { const d = MP.P3DEF(); h.rooms = h.log === 'appart' ? d.rooms.filter(r => r.p !== 'garage') : d.rooms; h.sys = d.sys; if (h.log === 'appart') { h.sys.pv = 0; h.sys.irve = 0; } }, true)}>Maison type</button>
        {M.state.rooms?.length > 0 && <button type="button" className="chip" onClick={() => maj(h => { h.rooms = M.state.rooms.map(r => ({ p: r.p, s: +r.s || 10, q: Math.max(1, +r.q || 1) })); }, true)}>Reprendre les pièces du chauffage</button>}
      </div>
    </div>
  );
}

function Systemes({ H, maj }) {
  const S = H.sys;
  const opt = (k, v) => maj(h => { h.sys[k] = v === '0' ? 0 : v; });
  const coche = (k, l) => <label className="p3chk"><input type="checkbox" checked={k === 'eau' ? S.eau !== 0 : !!S[k]} onChange={e => maj(h => { h.sys[k] = e.target.checked ? 1 : 0; })} />{l}</label>;
  return (
    <div>
      <p className="sub">Chauffage</p>
      <div className="chips">{CHAUFFAGES.map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={S.chauf === k} onClick={() => maj(h => { h.sys.chauf = k; })}>{l}</button>)}</div>
      <p className="sub" style={{ marginTop: 12 }}>Ventilation</p>
      <div className="chips">{[['0', 'Aucune'], ['sf', 'Simple flux hygro'], ['df', 'Double flux']].map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={String(S.vmc === 1 ? 'sf' : S.vmc || 0) === k} onClick={() => opt('vmc', k)}>{l}</button>)}</div>
      <p className="sub" style={{ marginTop: 12 }}>Eau chaude</p>
      <div className="chips">{[['0', 'Aucun'], ['elec', 'Chauffe-eau électrique'], ['thermo', 'Thermodynamique (CET)']].map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={String(S.ce === 1 ? 'elec' : S.ce || 0) === k} onClick={() => opt('ce', k)}>{l}</button>)}</div>
      <p className="sub" style={{ marginTop: 12 }}>Systèmes</p>
      <div className="p3chks">
        {coche('ecl', 'Éclairage')}{coche('pri', 'Prises')}{coche('spec', 'Cuisine et lave-linge')}{coche('com', 'Réseau RJ45')}{coche('irve', 'Borne de recharge')}
        {H.log === 'maison' && coche('pv', 'Photovoltaïque')}{coche('eau', 'Plomberie (eau, évacuations)')}
      </div>
    </div>
  );
}

/** Panneau d'information sur la maquette : équipement cliqué, circuit choisi ou pièce choisie */
function Info({ infoEl, hl, room }) {
  const P3V = MP.P3V, D = P3V.D; // modèle préparé pour la vue (éléments référencés par leur numéro)
  if (infoEl != null && D.els[infoEl]) {
    const e = D.els[infoEl], cs = P3V.circOfEl(infoEl);
    return <div className="p3info"><b>{e.lab}</b><small>{e.room}{P3V.HAUT[e.t] ? ' · ' + P3V.HAUT[e.t] : ''}</small>{cs.map(({ c, j }) => <span key={j}><i style={{ background: MP.P3K[c.kind].c }} />{c.name} — {c.prot} · {c.cable} · ≈ {c.len} m</span>)}</div>;
  }
  if (hl != null && D.circ[hl]) {
    const c = D.circ[hl], pieces = [...new Set(c.els.map(i => D.els[i].room))];
    return <div className="p3info"><b><i style={{ background: MP.P3K[c.kind].c, width: 12, height: 12, borderRadius: '50%' }} />&nbsp;{c.name}</b><small>{MP.P3K[c.kind].n}</small><span>Protection : {c.prot}</span><span>Câble : {c.cable}</span><span>{c.els.length} élément{c.els.length > 1 ? 's' : ''} · ≈ {c.len} m</span><small>{pieces.join(' · ')}</small></div>;
  }
  const r = room != null && D.rooms.find(x => x.name === room);
  if (r) {
    const E = D.els.filter(e => e.room === r.name), rs = [...P3V.roomCircs(r.name)];
    return (
      <div className="p3info"><b>{r.name} · {Math.round(r.area)} m²</b><small>{E.length} équipement{E.length > 1 ? 's' : ''} · {rs.length} circuit{rs.length > 1 ? 's' : ''} — clique sur une bulle pour isoler un circuit</small>
        {rs.map(j => { const c = D.circ[j]; return <span key={j}><i style={{ background: MP.P3K[c.kind].c }} />{c.name}{c.prot !== '—' ? ' — ' + c.prot : ''}</span>; })}
      </div>
    );
  }
  return null;
}

/** Vidéo : aperçu animé ou enregistrement de la maquette (MP4 / WebM) */
function Video({ ctrl, modele, logement, hl, setLegende }) {
  const [mode, setMode] = useState('full');
  const [etat, setEtat] = useState(null); // null, 'apercu', 'enreg'
  const [msg, setMsg] = useState(peutEnregistrer() ? '' : 'Ce navigateur ne sait pas enregistrer la vidéo : l\'aperçu reste disponible.');
  const [sortie, setSortie] = useState(null);
  const barre = useRef(null);
  const m = mode === 'circ' && hl == null ? 'full' : mode;
  const steps = etapes(modele, logement, m, hl), duree = Math.round(steps.reduce((k, x) => k + x.d, 0));
  useEffect(() => () => { if (sortie) URL.revokeObjectURL(sortie.url); }, [sortie]);

  const lancer = enregistrer => {
    const c = ctrl.current;
    if (!c || !c.animer) { setMsg('La vue 3D n\'est pas encore chargée.'); return; }
    setEtat(enregistrer ? 'enreg' : 'apercu');
    setMsg(enregistrer ? 'Enregistrement en cours… garde cet onglet ouvert.' : 'Aperçu en cours…');
    c.animer({
      steps: etapes(modele, logement, m, hl), mode: m, enregistrer,
      surEtape: setLegende,
      surProgres: u => { if (barre.current) barre.current.style.width = (u * 100).toFixed(1) + '%'; },
      surFin: rec => { setEtat(null); setLegende(null); if (barre.current) barre.current.style.width = '0'; setMsg(rec ? 'Finalisation de la vidéo…' : ''); },
      surVideo: res => {
        setEtat(null);
        if (res.erreur) { setMsg(res.erreur); return; }
        const d = new Date(), p = n => String(n).padStart(2, '0');
        setSortie({ ...res, url: URL.createObjectURL(res.blob), size: res.blob.size,
          name: `schema-${logement === 'appart' ? 'appartement' : 'maison'}-${m === 'tour' ? 'visite' : m === 'circ' ? 'circuit' : 'installation'}-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${res.ext}` });
        setMsg('Vidéo prête.');
      }
    });
  };
  const arreter = () => { ctrl.current?.arreter(false); if (etat === 'apercu') setMsg('Aperçu arrêté.'); };
  const telecharger = () => { const a = document.createElement('a'); a.href = sortie.url; a.download = sortie.name; document.body.appendChild(a); a.click(); a.remove(); setMsg('Téléchargement lancé. S\'il ne démarre pas : clic droit sur la vidéo → Enregistrer la vidéo sous.'); };

  return (
    <div className="p3vid">
      <div className="p3vrow">
        <p className="sub" style={{ marginRight: 6 }}>Vidéo</p>
        <div className="seg" role="group" aria-label="Scénario de la vidéo">
          {SCENARIOS.map(([k, l, t]) => <button key={k} type="button" aria-pressed={mode === k} title={t} disabled={(k === 'circ' && hl == null) || !!etat} onClick={() => setMode(k)}>{l}</button>)}
        </div>
        <span className="qhint" style={{ margin: 0 }}>≈ {duree} s · 1280 × 720</span>
      </div>
      <p className="qhint" style={{ margin: 0 }}>{mode === 'circ' && hl == null ? 'Clique d\'abord sur une ligne du tableau des circuits pour choisir le circuit à filmer.' : (SCENARIOS.find(x => x[0] === mode)[2] + '. Les légendes (circuits, protections, longueurs) sont incrustées dans la vidéo.')}</p>
      <div className="p3vrow">
        <button type="button" className="btn sec" disabled={!!etat} onClick={() => lancer(false)}><Icone nom="vplay" />Aperçu</button>
        <button type="button" className="btn rec" disabled={!!etat || !peutEnregistrer()} onClick={() => lancer(true)}><Icone nom="vrec" />Créer la vidéo</button>
        {etat && <button type="button" className="btn sec" onClick={arreter}>Arrêter</button>}
        <div className="p3prog" aria-hidden="true"><i ref={barre} /></div>
        <span className="toast" aria-live="polite">{msg}</span>
      </div>
      {sortie && (
        <div className="p3out">
          <video src={sortie.url} controls playsInline onLoadedMetadata={e => { const v = e.currentTarget; if (isFinite(v.duration)) setSortie(s => ({ ...s, dur: v.duration })); }} />
          <div className="meta">
            <b>{sortie.name}</b>
            <span className="qhint" style={{ margin: 0 }}>{sortie.ext.toUpperCase()} · {Math.round(sortie.dur || 0)} s · {(sortie.size / 1048576).toFixed(1)} Mo</span>
            <div className="actions"><button type="button" className="btn" onClick={telecharger}><Icone nom="vdl" />Télécharger</button><button type="button" className="btn sec" onClick={() => setSortie(null)}>Effacer</button></div>
            <span className="qhint" style={{ margin: 0 }}>À envoyer au client par mail ou WhatsApp, ou à montrer au comptoir.</span>
          </div>
        </div>
      )}
    </div>
  );
}

/** Schéma 3D du logement : pièces et systèmes → équipements placés (NF C 15-100), câblage, longueurs, vidéo */
export default function Schema3D() {
  const { version, rafraichir, dispatch, prefs } = useStore();
  const H = MP.p3H();
  const cleLogement = JSON.stringify(H);
  const modele = useMemo(() => { const m = MP.p3Model(H); if (m) MP.P3V.setM(m); return m; }, [cleLogement]); // eslint-disable-line react-hooks/exhaustive-deps
  const [mode, setMode] = useState('3d');
  const [look, setLook] = useState({ roof: 'off', ghost: false, night: false, floor: false });
  const [off, setOff] = useState(() => new Set());
  const [lotChoisi, setLot] = useState('all');
  const [room, setRoom] = useState(null);
  const [hl, setHl] = useState(null);
  const [infoEl, setInfoEl] = useState(null);
  const [message, setMessage] = useState(null);
  const [legende, setLegende] = useState(null);
  const boite = useRef(null), bulles = useRef(null), ctrl = useRef(null);

  const maj = (f, nouveau) => { f(MP.p3H()); if (nouveau) oublierCamera(); setHl(null); setInfoEl(null); rafraichir(); };
  const lots = modele ? MP.P3LOTS.filter(([k]) => k === 'all' || modele.circ.some(c => MP.p3InLot(c, k))) : [];
  const lot = lots.some(([k]) => k === lotChoisi) ? lotChoisi : 'all';
  const piece = modele && room != null && modele.rooms.some(r => r.name === room) ? room : null;
  const circPiece = modele && piece != null ? new Set(modele.circ.map((c, i) => (c.els.some(e => e.room === piece) ? i : -1)).filter(i => i >= 0)) : null;
  const sel = { off, hl, room: piece, lot, ...look, dark: prefs.sombre };

  // clics dans la maquette ou le plan
  const actions = useRef({});
  actions.current = {
    element: i => {
      if (i == null) { setInfoEl(null); setHl(null); return; }
      const cs = MP.P3V.circOfEl(i); setInfoEl(i); setHl(cs.length ? cs[0].j : null);
    },
    circuit: j => { setInfoEl(null); setHl(h => (h === j ? null : j)); },
    piece: nom => { setInfoEl(null); setHl(null); setRoom(r => (r === nom || nom === '' ? null : nom)); }
  };

  // construit la maquette 3D ou le plan 2D
  useEffect(() => {
    if (!modele || !boite.current) return undefined;
    const c = mode === '2d'
      ? creerPlan(boite.current, modele, { auClicEl: i => actions.current.element(i), auClicFil: j => actions.current.circuit(j), auClicPiece: n => actions.current.piece(n) })
      : creerMaquette(boite.current, modele, { log: H.log, bulles: bulles.current, auClic: i => actions.current.element(i) });
    ctrl.current = c;
    return () => { c.fermer(); ctrl.current = null; setLegende(null); };
  }, [modele, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // applique la sélection (calques, lot, pièce, circuit, toiture, nuit…)
  useEffect(() => { ctrl.current?.appliquer(sel); }, [modele, mode, off, hl, piece, lot, look, prefs.sombre]); // eslint-disable-line react-hooks/exhaustive-deps
  // caméra vers la pièce choisie
  useEffect(() => { if (modele) ctrl.current?.voler(piece != null ? MP.P3V.D.rooms.find(r => r.name === piece) : null); }, [piece]); // eslint-disable-line react-hooks/exhaustive-deps

  const changerLot = k => { setLot(k); if (hl != null && modele && !MP.p3InLot(modele.circ[hl], k)) { setHl(null); setInfoEl(null); } };
  const basculerCalque = k => setOff(o => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const logement = k => maj(h => {
    if (h.log === k) return;
    h.log = k;
    if (k === 'appart') { h.sys.pv = 0; h.sys.irve = 0; h.garageBak = h.rooms.filter(r => r.p === 'garage'); h.rooms = h.rooms.filter(r => r.p !== 'garage'); }
    else { if (!h.rooms.some(r => r.p === 'garage')) h.rooms.push(...(h.garageBak?.length ? h.garageBak : [{ p: 'garage', s: 20, q: 1 }])); h.sys.irve = 1; }
  }, true);

  const visibles = modele ? modele.circ.map((c, i) => [c, i]).filter(([c, i]) => MP.p3InLot(c, lot) && (!circPiece || circPiece.has(i))) : [];
  const lotTitre = lot !== 'all' ? ' — ' + nomLot(lot) : '';
  const titreTable = 'Circuits et longueurs estimées' + lotTitre + (piece != null ? ' — ' + piece : '') + (lot !== 'all' || piece != null ? ` (${visibles.length})` : '');
  const circLot = modele ? modele.circ.filter(c => MP.p3InLot(c, lot)) : [];
  const ajouter = () => {
    dispatch({ type: 'ajouterBloc', bloc: { fiche: 'cables', famille: 'elec', titre: `Schéma 3D${lotTitre} — ${modele.rooms.length} pièces, ${circLot.length} circuits`, piece: 'Logement', outil: 1, lignes: lignesRecap(modele, circLot) } });
    setMessage('ajoute');
  };
  const copie = async () => {
    await copier(['Schéma du logement — circuits' + lotTitre, ...circLot.map(c => `- ${c.name} | ${c.prot} | ${c.cable} | ${c.els.length} élément(s) | ≈ ${c.len} m`)].join('\n'));
    setMessage('copie');
  };
  const parType = {}; modele?.circ.forEach(c => { parType[c.kind] = true; });
  void version;

  return (
    <>
      <section className="card">
        <div className="cardhead"><h2 className="cardtitle">Schéma 3D du logement</h2>
          <div className="seg" role="group" aria-label="Logement">{[['maison', 'Maison'], ['appart', 'Appartement']].map(([k, l]) => <button key={k} type="button" aria-pressed={H.log === k} onClick={() => logement(k)}>{l}</button>)}</div>
        </div>
        <p className="qhint" style={{ margin: 0 }}>Compose le logement pièce par pièce, choisis les systèmes : l'assistant place les équipements selon la NF C 15-100 et trace le câblage depuis le tableau jusqu'à chaque élément.</p>
        <div className="p3cfg"><Pieces H={H} maj={maj} /><Systemes H={H} maj={maj} /></div>
      </section>

      <section className="card p3card">
        <div className="p3bar">
          <div className="seg" role="group" aria-label="Affichage">{[['3d', 'Maquette 3D'], ['2d', 'Plan 2D']].map(([k, l]) => <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)}>{l}</button>)}</div>
          {mode === '3d' && <>
            <div className="seg" role="group" aria-label="Toiture">{[['off', 'Sans toit'], ['up', 'Toit soulevé'], ['on', 'Toit posé']].map(([k, l]) => <button key={k} type="button" aria-pressed={look.roof === k} onClick={() => setLook(o => ({ ...o, roof: k }))}>{l}</button>)}</div>
            <button type="button" className="ghost sm" aria-pressed={look.ghost} onClick={() => setLook(o => ({ ...o, ghost: !o.ghost }))}>Câblage seul</button>
            <button type="button" className="ghost sm" aria-pressed={look.night} onClick={() => setLook(o => ({ ...o, night: !o.night }))}>Nuit</button>
            {H.sys.chauf === 'plancher' && <button type="button" className="ghost sm" aria-pressed={look.floor} onClick={() => setLook(o => ({ ...o, floor: !o.floor }))}>Plancher chauffant éclaté</button>}
          </>}
        </div>
        {modele && (
          <div className="p3rooms" role="group" aria-label="Voir les circuits d'une pièce">
            <button type="button" className="chip" aria-pressed={piece == null} onClick={() => actions.current.piece('')}>Tout le logement</button>
            {modele.rooms.map(r => <button key={r.name} type="button" className="chip" aria-pressed={piece === r.name} onClick={() => actions.current.piece(r.name)}>{r.name}<small>{modele.circ.filter(c => c.els.some(e => e.room === r.name)).length}</small></button>)}
          </div>
        )}
        <div className="p3wrap">
          <div ref={boite} className={'p3canvas' + (mode === '2d' ? ' plan2d' : '')} role="img" aria-label={mode === '2d' ? 'Plan coté du logement' : 'Maquette 3D du logement et du câblage'} />
          {!modele && <p className="qhint rx-vide">Ajoute au moins une pièce avec une surface.</p>}
          <div className="p3bub" ref={bulles} onClick={e => { const b = e.target.closest('[data-p3bhl]'); if (b) actions.current.circuit(+b.dataset.p3bhl); }} />
          {modele && !legende && <Info infoEl={infoEl} hl={hl} room={piece} />}
          {legende && <div className="p3cap" aria-live="polite"><i style={{ background: legende.c }} /><div><b>{legende.title}</b><small>{legende.sub}</small></div><em>{legende.n}</em></div>}
        </div>
        <div className="p3legend">
          <button type="button" className="p3leg" aria-pressed={!off.has('murs')} onClick={() => basculerCalque('murs')}><i style={{ background: '#d8c9ad' }} />Murs et cloisons</button>
          {Object.entries(MP.P3K).filter(([k]) => parType[k]).map(([k, v]) => <button key={k} type="button" className="p3leg" aria-pressed={!off.has(k)} onClick={() => basculerCalque(k)}><i style={{ background: v.c }} />{v.n}</button>)}
          <span className="qhint" style={{ margin: '0 0 0 auto' }}>{mode === '2d' ? 'Clic sur une pièce, un symbole ou un câble' : 'Glisser pour tourner · molette pour zoomer · choisir une pièce au-dessus · clic sur un équipement'}</span>
        </div>
        {modele && (mode === '3d'
          ? <Video key={cleLogement} ctrl={ctrl} modele={modele} logement={H.log} hl={hl} setLegende={setLegende} />
          : <p className="qhint" style={{ margin: '8px 4px 0' }}>La vidéo se crée depuis la maquette 3D.</p>)}
      </section>

      {modele && (
        <section className="card">
          <div className="cardhead"><h2 className="cardtitle">{titreTable}</h2></div>
          <div className="chips p3lots" role="group" aria-label="Afficher un lot">
            {lots.map(([k, l]) => <button key={k} type="button" className="chip" aria-pressed={lot === k} onClick={() => changerLot(k)}>{l}<small>{k === 'all' ? modele.circ.length : modele.circ.filter(c => MP.p3InLot(c, k)).length}</small></button>)}
          </div>
          <div className="p3tbl">
            <table>
              <thead><tr><th>Circuit</th><th>Protection / organe</th><th>Câble / tube</th><th>Éléments</th><th>Longueur ≈</th></tr></thead>
              <tbody>{visibles.map(([c, i]) => (
                <tr key={i} className={hl === i ? 'on' : ''} onClick={() => actions.current.circuit(i)}>
                  <td><span className="dot" style={{ background: MP.P3K[c.kind].c }} />{c.name}</td><td>{c.prot}</td><td>{c.cable}</td><td>{c.els.length}</td><td>{c.len} m</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className="qhint" style={{ margin: 0 }}>Clique sur une ligne pour mettre le circuit en évidence dans la maquette et sur le plan. Longueurs : tracé au plafond ou au sol + 10 %, sur un plan schématique (à reprendre sur le vrai plan). Les pièces sont disposées automatiquement selon leur surface.</p>
          <div className="p3norm">
            <p className="sub">{lot === 'all' ? 'Repères' : 'Repères normatifs et contraintes — ' + nomLot(lot)}</p>
            <ul className="list">{(MP.P3NORM[lot] || MP.P3NORM.all).map(x => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="actions">
            <button type="button" className="btn" onClick={ajouter}><Icone nom="box" />{lot === 'plomb' ? 'Ajouter les tubes au récapitulatif' : 'Ajouter les câbles au récapitulatif'}</button>
            <button type="button" className="btn sec" onClick={copie}><Icone nom="copy" />Copier les circuits</button>
            <span className="toast" aria-live="polite">{message === 'ajoute' ? <>Ajouté. <Link to="/recap">Voir le récapitulatif</Link></> : message === 'copie' ? 'Copié.' : ''}</span>
          </div>
        </section>
      )}
    </>
  );
}
