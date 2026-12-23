import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Html from '../components/Html.jsx';
import { M } from '../moteur/index.js';
import * as MP from '../moteur/moteur-pages.js';
import { codeEquipe, enregistrerVendeur, envoyerProgression, lireProgression, retirerVendeur, suiviEquipe, vendeur as vendeurEnregistre } from '../partage.js';
import '../styles/formations.css';

/* Chaque formation : couleurs, et clé de la progression enregistrée sur l'appareil (mêmes clés qu'avant : rien n'est perdu) */
const REGLAGES = {
  electricite: { cle: 'elf1', c: ['#c99700', '#f5b800', '#fff6d6', '#7a5c00'] },
  chauffage: { cle: 'ccvf1', c: ['#e0245e', '#ff7043', '#fce4ec', '#ad1457'] },
  plomberie: { cle: 'plf1', c: ['#0277bd', '#26a69a', '#e1f5fe', '#01579b'] },
  photovoltaique: { cle: 'pvf1', c: ['#f57c00', '#ffb300', '#fff3e0', '#b45309'] },
  'maison-connectee': { cle: 'mcf1', c: ['#ef6c00', '#ffa000', '#fff3e0', '#b23c00'] },
  sanitaire: { cle: 'saf1', c: ['#0284c7', '#06b6d4', '#e0f2fe', '#075985'] },
  securite: { cle: 'scf1', c: ['#475569', '#0ea5e9', '#e2e8f0', '#1e293b'] }
};
// Contenu chargé seulement quand on ouvre la formation
const CHARGER = {
  electricite: () => import('../formations/electricite.js'),
  chauffage: () => import('../formations/chauffage.js'),
  plomberie: () => import('../formations/plomberie.js'),
  photovoltaique: () => import('../formations/photovoltaique.js'),
  'maison-connectee': () => import('../formations/maison-connectee.js'),
  sanitaire: () => import('../formations/sanitaire.js'),
  securite: () => import('../formations/securite.js')
};

const lire = cle => { try { return JSON.parse(localStorage.getItem(cle)) || {}; } catch { return {}; } };

function Quiz({ id, qs, answers, repondre }) {
  return qs.map(([q, opts, bonne, ex], k) => {
    const a = answers[id + ':' + k];
    return (
      <div className="q" key={k}>
        <p>{q}</p>
        <div className="opts">
          {opts.map((o, j) => (
            <button key={j} type="button" disabled={a != null} onClick={() => repondre(id + ':' + k, j)}
              className={a == null ? '' : j === bonne ? 'good' : j === a ? 'bad' : ''}>{o}</button>
          ))}
        </div>
        {a != null && <p className="ex">{a === bonne ? '✅ Bonne réponse. ' : '❌ Pas tout à fait. '}{ex}</p>}
      </div>
    );
  });
}

/* ---------- Examen final : tirage au hasard dans la banque (quiz des modules + cas pratiques) ---------- */
const TAILLE_EXAMEN = 30, SEUIL = 80;
const banque = F => [
  ...F.M.flatMap(m => m.quiz.map((q, k) => ({ cle: m.id + ':' + k, q, src: m.t }))),
  ...(F.EXAM || []).map((q, k) => ({ cle: 'x:' + k, q, src: 'Cas pratique' }))
];
const melanger = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Chiffres de progression envoyés au tableau de suivi de l'équipe */
function resumer(F, st) {
  const qs = F.M.flatMap(m => m.quiz.map((q, k) => [m.id + ':' + k, q[2]]));
  const justes = qs.filter(([c, b]) => st.answers?.[c] === b).length;
  return {
    modules: F.M.filter(m => st.done?.[m.id]).length, total: F.M.length,
    quiz: qs.length ? Math.round(justes / qs.length * 100) : 0,
    examen: st.meilleur ?? null, badge: (st.meilleur ?? 0) >= SEUIL, date: st.dernier?.date || null
  };
}

function Examen({ F, st, maj }) {
  const B = useMemo(() => new Map(banque(F).map(x => [x.cle, x])), [F]);
  const ex = st.examen;
  // tirage des questions, et ordre des réponses mélangé (la bonne réponse n'est pas toujours au même endroit)
  const commencer = () => maj(s => {
    const tirage = melanger([...B.keys()]).slice(0, TAILLE_EXAMEN);
    const ordres = Object.fromEntries(tirage.map(c => [c, melanger(B.get(c).q[1].map((_, j) => j))]));
    return { ...s, examen: { tirage, ordres, rep: {}, corrige: false } };
  });
  const Res = ({ v, l, c = '' }) => <div className={c}><b>{v}</b><span>{l}</span></div>;

  if (!ex) return (
    <section className="card">
      <p className="kicker">Validation</p><h2>Examen final</h2>
      <p className="lead">{Math.min(TAILLE_EXAMEN, B.size)} questions tirées au hasard parmi {B.size} (quiz des modules et cas pratiques). Les réponses ne s'affichent qu'à la fin. Badge à partir de {SEUIL} %.</p>
      {st.meilleur != null && <p>Meilleur score : <b>{st.meilleur} %</b>{st.dernier ? ` · dernier examen le ${st.dernier.date}` : ''}</p>}
      <div className="nextbar"><button type="button" className="btn" onClick={commencer}>Commencer l'examen</button></div>
    </section>
  );

  const questions = ex.tirage.map(c => B.get(c)).filter(Boolean);
  const n = questions.length, repondues = questions.filter(x => ex.rep[x.cle] != null).length;
  const bonnes = questions.filter(x => ex.rep[x.cle] === x.q[2]).length, pct = n ? Math.round(bonnes / n * 100) : 0;
  const choisir = (cle, j) => maj(s => ({ ...s, examen: { ...s.examen, rep: { ...s.examen.rep, [cle]: j } } }));
  const corriger = () => maj(s => ({ ...s, examen: { ...s.examen, corrige: true }, meilleur: Math.max(s.meilleur ?? 0, pct), dernier: { pct, date: new Date().toLocaleDateString('fr-FR') } }));
  const b = F.badge(pct);
  return (
    <>
      <section className="card">
        <p className="kicker">Validation</p><h2>Examen final</h2>
        {ex.corrige ? (
          <>
            <div className="res">
              <Res v={`${bonnes} / ${n}`} l="réponses justes" />
              <Res v={`${pct} %`} l="score" c={pct >= SEUIL ? 'ok' : 'ko'} />
              <Res v={`${Math.max(st.meilleur ?? 0, pct)} %`} l="meilleur score" />
            </div>
            {pct >= SEUIL
              ? <div className="badge"><div className="medal">★</div><div><b style={{ fontSize: 18 }}>{b.titre}</b><br /><span className="lead">{b.texte}</span></div></div>
              : <div className="warn">Score de {pct} % : relis les explications ci-dessous et les modules concernés, puis refais un tirage ({SEUIL} % pour obtenir le badge).</div>}
          </>
        ) : <p className="lead">{repondues} / {n} questions répondues. Tu peux changer une réponse tant que l'examen n'est pas corrigé.</p>}
        <div className="nextbar" style={{ marginTop: 12 }}>
          <button type="button" className="btn sec" onClick={commencer}>Nouveau tirage</button>
          {!ex.corrige && <button type="button" className="btn" disabled={repondues < n} onClick={corriger}>{repondues < n ? `Encore ${n - repondues} question${n - repondues > 1 ? 's' : ''}` : 'Terminer et corriger'}</button>}
        </div>
      </section>
      <section className="card">
        {questions.map((x, i) => {
          const a = ex.rep[x.cle], [q, opts, bonne, expl] = x.q;
          return (
            <div className="q" key={x.cle}>
              <p><b>{i + 1}.</b> {q}</p>
              <div className="opts">
                {(ex.ordres?.[x.cle] || opts.map((_, j) => j)).map(j => (
                  <button key={j} type="button" disabled={ex.corrige} aria-pressed={!ex.corrige && a === j} onClick={() => choisir(x.cle, j)}
                    className={ex.corrige ? (j === bonne ? 'good' : j === a ? 'bad' : '') : a === j ? 'sel' : ''}>{opts[j]}</button>
                ))}
              </div>
              {ex.corrige && <p className="ex">{a === bonne ? '✅ ' : '❌ '}{expl} <small>· {x.src}</small></p>}
            </div>
          );
        })}
      </section>
    </>
  );
}

/** Progression partagée : reprise depuis le serveur à l'ouverture, envoi 2 s après chaque changement */
function useSuivi(id, F, st, setSt, nom) {
  const [etat, setEtat] = useState('');
  const envoye = useRef(null), stRef = useRef(st);
  stRef.current = st;
  const actif = Boolean(nom && codeEquipe());

  useEffect(() => {
    if (!actif) return;
    let vivant = true;
    const envoyerLocal = () => {
      const s = stRef.current;
      if (!s.maj && !Object.keys(s.done || {}).length) return; // rien à envoyer
      envoyerProgression(id, nom, s, resumer(F, s)).then(() => { envoye.current = s.maj; if (vivant) setEtat('Synchronisé'); }).catch(() => {});
    };
    lireProgression(id, nom).then(r => {
      if (!vivant) return;
      if ((r.data?.maj || 0) > (stRef.current.maj || 0)) { envoye.current = r.data.maj; setSt(s => ({ ...r.data, cur: s.cur })); setEtat('Progression reprise'); }
      else { envoyerLocal(); setEtat('Synchronisé'); }
    }).catch(e => { if (e.status === 404) envoyerLocal(); else if (vivant) setEtat('Hors ligne'); });
    return () => { vivant = false; };
  }, [id, F, nom, actif, setSt]);

  useEffect(() => {
    if (!actif || !st.maj || st.maj === envoye.current) return;
    const t = setTimeout(() => {
      envoyerProgression(id, nom, st, resumer(F, st)).then(() => { envoye.current = st.maj; setEtat('Synchronisé'); }).catch(() => setEtat('Hors ligne'));
    }, 2000);
    return () => clearTimeout(t);
  }, [id, F, nom, actif, st]);
  return actif ? etat : '';
}

/** Une formation : modules avec quiz, calculateurs, examen, glossaire. Progression enregistrée sur l'appareil. */
function Formation({ id, F, nom }) {
  const { cle, c } = REGLAGES[id];
  const [st, setSt] = useState(() => ({ cur: 'bases', done: {}, answers: {}, ...lire(cle) }));
  const maj = f => setSt(s => ({ ...f(s), maj: Date.now() })); // toute action locale date la progression
  useEffect(() => { try { localStorage.setItem(cle, JSON.stringify(st)); } catch { /* stockage plein */ } }, [cle, st]);
  const synchro = useSuivi(id, F, st, setSt, nom);

  const m = F.ALL.find(x => x.id === st.cur) || F.M[0], i = F.ALL.indexOf(m), prev = F.ALL[i - 1], next = F.ALL[i + 1];
  const aller = (cible, fini) => { (fini ? maj : setSt)(s => ({ ...s, cur: cible, done: fini ? { ...s.done, [fini]: true } : s.done })); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const repondre = (k, j) => maj(s => ({ ...s, answers: { ...s.answers, [k]: j } }));
  const faits = F.M.filter(x => st.done[x.id]).length;
  useEffect(() => { if (m.id === 'calc') F.calcRun(); }, [F, m.id]);

  let sec = '';
  return (
    <div className="fmx" style={{ '--accent': c[0], '--accent-2': c[1], '--accent-soft': c[2], '--accent-ink': c[3] }}>
      <header className="top">
        <Html className="logo" html={F.entete.logo} />
        <h1>{F.entete.titre}<small>{F.entete.sous}</small></h1>
        <span className="sp" />
        {synchro && <span className="fmsync" title="Progression enregistrée sur le serveur de l'équipe">{synchro}</span>}
        <div className="prog"><span>{faits} / {F.M.length} modules</span><div className="bar"><i style={{ width: (faits / F.M.length * 100) + '%' }} /></div></div>
      </header>
      <div className="layout">
        <nav className="nav" aria-label="Modules de la formation">
          {F.ALL.map((x, k) => {
            const titre = x.sec !== sec ? <div className="sep">{x.sec}</div> : null; sec = x.sec;
            return (
              <div key={x.id} style={{ display: 'contents' }}>
                {titre}
                <button type="button" aria-current={st.cur === x.id} className={st.done[x.id] ? 'done' : ''} onClick={() => aller(x.id)}>
                  <span className="n">{st.done[x.id] ? '✓' : k + 1}</span>{x.t}
                </button>
              </div>
            );
          })}
        </nav>
        <main>
          {m.html && <>
            {m.maj && <div className="majbar"><b>À jour {/^\d/.test(m.maj) ? 'au' : 'en'} {m.maj}.</b> À revérifier chaque année avant de citer un chiffre : {m.verif.join(' · ')}.</div>}
            <Html as="section" className="card" html={m.html} />
            <section className="card"><h3 style={{ marginTop: 0 }}>Vérifie tes acquis</h3><Quiz id={m.id} qs={m.quiz} answers={st.answers} repondre={repondre} /></section>
          </>}
          {m.id === 'calc' && <Html html={F.calcHTML()} onInput={() => F.calcRun()} onChange={() => F.calcRun()} />}
          {m.id === 'exam' && <Examen F={F} st={st} maj={maj} />}
          {m.id === 'glossaire' && <Html html={F.gloHTML()} />}
          <div className="nextbar">
            {prev ? <button type="button" className="btn sec" onClick={() => aller(prev.id)}>← {prev.t}</button> : <span />}
            {next && <button type="button" className="btn" onClick={() => aller(next.id, m.html ? m.id : null)}>{m.html ? 'Module terminé · ' : ''}{next.t} →</button>}
          </div>
        </main>
      </div>
    </div>
  );
}

/** Prénom du vendeur pour le suivi d'équipe */
function Identite({ nom, setNom }) {
  const [saisie, setSaisie] = useState('');
  const [changer, setChanger] = useState(false);
  if (!codeEquipe()) return <p className="qhint fmid">Pour retrouver ta progression sur tous tes appareils et apparaître dans le suivi d'équipe, connecte-toi au partage d'équipe dans la page <Link to="/recap">Récap</Link>.</p>;
  if (nom && !changer) return <p className="qhint fmid">Progression enregistrée au nom de <b>{nom}</b> · <button type="button" className="ghost sm" onClick={() => { setSaisie(nom); setChanger(true); }}>Changer</button></p>;
  return (
    <form className="fmid fmidform" onSubmit={e => { e.preventDefault(); const v = saisie.trim(); if (!v) return; enregistrerVendeur(v); setNom(v); setChanger(false); }}>
      <label>Ton prénom, pour le suivi d'équipe<input value={saisie} onChange={e => setSaisie(e.target.value)} maxLength={40} placeholder="Prénom" autoComplete="given-name" /></label>
      <button type="submit" className="btn sec" disabled={!saisie.trim()}>Enregistrer</button>
      {changer && <button type="button" className="ghost sm" onClick={() => setChanger(false)}>Annuler</button>}
    </form>
  );
}

/** Tableau de suivi : qui a suivi quoi, scores d'examen et badges */
function SuiviEquipe() {
  const [lignes, setLignes] = useState(null);
  const [erreur, setErreur] = useState('');
  const [retrait, setRetrait] = useState('');
  const charger = () => suiviEquipe().then(setLignes).catch(e => setErreur(e.message));
  useEffect(() => { if (codeEquipe()) charger(); }, []);
  if (!codeEquipe()) return <section className="card"><h2>Suivi de l'équipe</h2><p className="qhint">Connecte-toi au partage d'équipe dans la page <Link to="/recap">Récap</Link> pour voir le suivi.</p></section>;
  if (erreur) return <section className="card"><h2>Suivi de l'équipe</h2><p className="qhint">Suivi indisponible : {erreur}</p></section>;
  if (!lignes) return <p className="qhint">Chargement du suivi…</p>;

  const parVendeur = new Map();
  for (const l of lignes) {
    const k = l.vendeur.toLowerCase();
    const v = parVendeur.get(k) || { nom: l.vendeur, f: {}, maj: 0 };
    v.f[l.formation] = l.resume; v.maj = Math.max(v.maj, l.maj);
    parVendeur.set(k, v);
  }
  const vendeurs = [...parVendeur.values()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  const badges = lignes.filter(l => l.resume.badge).length;
  return (
    <section className="card fmsuivi">
      <h2>Suivi de l'équipe</h2>
      <p className="qhint">{vendeurs.length} vendeur{vendeurs.length > 1 ? 's' : ''} · {badges} badge{badges > 1 ? 's' : ''} obtenu{badges > 1 ? 's' : ''}. Chaque case : modules terminés, meilleur score à l'examen final (★ = badge, {SEUIL} % et plus).</p>
      {vendeurs.length === 0 ? <p className="qhint">Personne n'a encore enregistré de progression.</p> : (
        <div className="fmsuivitab">
          <table className="rtable">
            <thead><tr><th>Vendeur</th>{MP.FORMS.map(([fid, n]) => <th key={fid}>{COURT[fid] || n}</th>)}<th>Dernière activité</th><th></th></tr></thead>
            <tbody>{vendeurs.map(v => (
              <tr key={v.nom}>
                <td><b>{v.nom}</b></td>
                {MP.FORMS.map(([fid]) => {
                  const r = v.f[fid];
                  return <td key={fid} className={r?.badge ? 'fmok' : ''}>{r ? <>{r.modules}/{r.total} modules<br /><small>{r.examen != null ? `Examen ${r.examen} %` : 'Examen non passé'}{r.badge ? ' ★' : ''}</small></> : '—'}</td>;
                })}
                <td>{new Date(v.maj).toLocaleDateString('fr-FR')}</td>
                <td><button type="button" className="ghost sm" onClick={() => {
                  if (retrait !== v.nom) { setRetrait(v.nom); return; }
                  retirerVendeur(v.nom).then(() => { setRetrait(''); charger(); }).catch(e => setErreur(e.message));
                }}>{retrait === v.nom ? 'Confirmer' : 'Retirer'}</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <div className="nextbar"><button type="button" className="btn sec" onClick={charger}>Actualiser</button></div>
    </section>
  );
}

const COURT = { electricite: 'Électricité', chauffage: 'Chauffage', plomberie: 'Plomberie', photovoltaique: 'Photovoltaïque', 'maison-connectee': 'Maison connectée', sanitaire: 'Sanitaire', securite: 'Sécurité' };
const aBadge = fid => (lire(REGLAGES[fid].cle).meilleur ?? 0) >= SEUIL;

/** Formations : choix de la formation, puis la formation elle-même (ou le suivi d'équipe) */
export default function Formations() {
  const { id = MP.FORMS[0][0] } = useParams();
  const suivi = id === 'equipe';
  const choix = REGLAGES[id] ? id : MP.FORMS[0][0];
  const [F, setF] = useState(null);
  const [nom, setNom] = useState(vendeurEnregistre);
  useEffect(() => {
    if (suivi) return;
    let actif = true;
    setF(null);
    CHARGER[choix]().then(mod => { if (actif) setF({ id: choix, mod }); });
    return () => { actif = false; };
  }, [choix, suivi]);

  return (
    <>
      <div className="cphead"><div><h1>Formations</h1><p className="qhint" style={{ margin: 0 }}>Les formations expert comptoir : modules, quiz, examen final et badge.</p></div></div>
      <Identite nom={nom} setNom={setNom} />
      <div className="fmgrid">
        {MP.FORMS.map(([fid, n, ic, c, d]) => {
          const on = !suivi && fid === choix;
          return (
            <Link key={fid} to={`/formations/${fid}`} className={'fmcard' + (on ? ' on' : '')} aria-current={on ? 'page' : undefined} style={{ '--c': c }}>
              <span className="fmic"><Icone nom={ic} /></span><span><b>{n}{aBadge(fid) ? ' ★' : ''}</b><small>{d}</small></span>
            </Link>
          );
        })}
        <Link to="/formations/equipe" className={'fmcard' + (suivi ? ' on' : '')} aria-current={suivi ? 'page' : undefined} style={{ '--c': '#4f46e5' }}>
          <span className="fmic"><Icone nom="list" /></span><span><b>Suivi de l'équipe</b><small>Qui a suivi quoi, scores et badges</small></span>
        </Link>
        <Link to="/quiz" className="fmcard" style={{ '--c': '#0d9488' }}>
          <span className="fmic"><Icone nom="quiz" /></span><span><b>Quiz produits</b><small>QCM et assemblages sur toutes les fiches Fonctionnement</small></span>
        </Link>
        <a className="fmcard fmdoc" href="https://claude.ai/artifact/VCzm9AFeGzPYhvcH7qBxPN" target="_blank" rel="noopener" style={{ '--c': '#e6a800' }}>
          <span className="fmic"><Icone nom="zap" /></span><span><b>Électricité : fiche de révision ↗</b><small>Résumé à part, en complément de la formation</small></span>
        </a>
      </div>
      {suivi ? <SuiviEquipe />
        : F?.id === choix ? <Formation key={choix + '|' + nom} id={choix} F={F.mod} nom={nom} /> : <p className="qhint">Chargement de la formation…</p>}
    </>
  );
}
