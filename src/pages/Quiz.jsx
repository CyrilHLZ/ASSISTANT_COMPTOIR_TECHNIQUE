import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { DOMAINES } from '../fonctionnement/produits.js';
import { DOM, FICHE, NOM_THEME, TAILLE, THEMES, candidats, existe, juste, tirer } from '../quiz/generer.js';
import { SYMBOLE_PAR_NOM } from '../quiz/symboles.js';
import Symbole from '../quiz/Symbole.jsx';

// Quiz : QCM à 4 réponses (fonctionnement, utilité, choix, pannes, symboles de schéma) et assemblages (cocher tout ce qu'il faut
// pour une installation complète). Correction immédiate, explication et lien vers la fiche Fonctionnement.
// Enregistré sur l'appareil : quiz en cours (on peut aller lire une fiche et revenir), erreurs à revoir, scores.

const CLE = 'comptoir-quiz';
const VIDE = { cfg: { dom: '', theme: '', n: 10 }, session: null, erreurs: {}, records: {}, total: { rep: 0, ok: 0 } };
const lire = () => { try { return { ...VIDE, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { return VIDE; } };
const ecrire = v => { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch { /* stockage plein ou bloqué */ } };

const LETTRES = 'ABCDEFGHIJKL';
const TAILLES = [10, 20, 30];
const ICONE_THEME = Object.fromEntries(THEMES.map(([id, , ic]) => [id, ic]));
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
const pluriel = (n, mot) => `${n} ${n > 1 ? mot.split(' ').map(w => (/[sx]$/.test(w) ? w : w + 's')).join(' ') : mot}`;
const cleRecord = c => (c.cles ? null : c.fiche ? 'fiche:' + c.fiche : `${c.dom || ''}|${c.theme || ''}`);
const nomRecord = k => {
  if (k.startsWith('fiche:')) return 'Fiche : ' + (FICHE.get(k.slice(6))?.nom || '?');
  const [d, t] = k.split('|');
  return `${d ? DOM[d]?.nom : 'Tous les domaines'} · ${t ? NOM_THEME[t] : 'tout mélangé'}`;
};
const titreSerie = c => (c.cles ? 'Révision de mes erreurs' : c.fiche ? 'Fiche : ' + FICHE.get(c.fiche)?.nom : nomRecord(cleRecord(c)));

/** Fin de série (ou arrêt en cours de route : on ne garde que les questions répondues) et record */
function terminer(s, coupe = false) {
  const S = s.session;
  const garder = S.qs.map((_, k) => k).filter(k => !coupe || S.rep[k] != null);
  if (!garder.length) return { ...s, session: null };
  const qs = garder.map(k => S.qs[k]), rep = Object.fromEntries(garder.map((k, j) => [j, S.rep[k]]));
  const p = pct(qs.filter((q, k) => juste(q, rep[k])).length, qs.length);
  const k = qs.length >= 5 ? cleRecord(S.cfg) : null, ancien = k ? s.records[k] : undefined;
  return {
    ...s,
    records: k ? { ...s.records, [k]: Math.max(ancien ?? 0, p) } : s.records,
    session: { ...S, qs, rep, fin: true, record: ancien != null && p > ancien }
  };
}

export default function Quiz() {
  const { fiche } = useParams();
  const aller = useNavigate();
  const [st, setSt] = useState(lire);
  // chaque changement est enregistré tout de suite : rien n'est perdu si on part lire une fiche
  const maj = f => setSt(s => { const n = f(s); ecrire(n); return n; });
  const demarrer = cfg => {
    const qs = tirer(cfg);
    if (!qs.length) return;
    const s = lire();
    const n = { ...s, cfg: cfg.fiche || cfg.cles ? s.cfg : { dom: cfg.dom, theme: cfg.theme, n: cfg.n }, session: { cfg, qs, i: 0, rep: {}, fin: false } };
    ecrire(n); setSt(n);
    window.scrollTo(0, 0);
  };

  // /quiz/:fiche → quiz sur une seule fiche (bouton de la page Fonctionnement), puis retour à l'adresse /quiz
  useEffect(() => {
    if (!fiche) return;
    if (FICHE.has(fiche)) demarrer({ fiche, n: 10 });
    aller('/quiz', { replace: true });
  }, [fiche]); // eslint-disable-line react-hooks/exhaustive-deps

  const se = st.session;
  if (se && !se.fin) return <EnCours se={se} maj={maj} />;
  if (se) return <Resultat se={se} maj={maj} demarrer={demarrer} />;
  return <Accueil st={st} maj={maj} demarrer={demarrer} />;
}

/* ---------- Choix du quiz, erreurs à revoir, statistiques ---------- */
function Accueil({ st, maj, demarrer }) {
  const [dom, setDom] = useState(st.cfg.dom || '');
  const [theme, setTheme] = useState(st.cfg.theme || '');
  const [n, setN] = useState(st.cfg.n || 10);
  const [raz, setRaz] = useState(false);
  const dispo = useMemo(() => candidats({ dom, theme }).length, [dom, theme]);
  const parDom = useMemo(() => Object.fromEntries(DOMAINES.map(([d]) => [d, candidats({ dom: d, theme }).length])), [theme]);
  const parTheme = useMemo(() => Object.fromEntries(THEMES.map(([t]) => [t, candidats({ dom, theme: t }).length])), [dom]);
  const erreurs = Object.keys(st.erreurs).filter(existe);
  const records = Object.entries(st.records).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <>
      <div className="cphead"><div><h1>Quiz</h1>
        <p className="qhint" style={{ margin: 0 }}>Teste tes connaissances produits : comment ça marche, à quoi ça sert, comment choisir, que faire en cas de panne, reconnaître les symboles des schémas, et les assemblages (tout ce qu'il faut pour une installation complète). Correction immédiate, avec le lien vers la fiche.</p></div></div>

      <section className="card qzreg">
        <h2>Lancer un quiz</h2>
        <div>
          <h3>Domaine</h3>
          <div className="chips" role="group" aria-label="Domaine">
            <button type="button" className="chip" aria-pressed={!dom} onClick={() => setDom('')}><Icone nom="list" />Tous</button>
            {DOMAINES.map(([d, nom, ic]) => (
              <button key={d} type="button" className="chip" aria-pressed={dom === d} disabled={!parDom[d]} onClick={() => setDom(dom === d ? '' : d)}>
                <Icone nom={ic} />{nom}<small>{parDom[d]}</small>
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3>Type de questions</h3>
          <div className="chips" role="group" aria-label="Type de questions">
            <button type="button" className="chip" aria-pressed={!theme} onClick={() => setTheme('')}><Icone nom="spark" />Tout mélangé</button>
            {THEMES.map(([t, nom, ic]) => (
              <button key={t} type="button" className="chip" aria-pressed={theme === t} disabled={!parTheme[t]} onClick={() => setTheme(theme === t ? '' : t)}>
                <Icone nom={ic} />{nom}<small>{parTheme[t]}</small>
              </button>
            ))}
          </div>
          {theme === 'kit' && <p className="qhint qzinfo">Assemblages : coche tous les éléments nécessaires à l'installation complète, sans les intrus.</p>}
        </div>
        <div>
          <h3>Nombre de questions</h3>
          <div className="chips" role="group" aria-label="Nombre de questions">
            {TAILLES.map(t => <button key={t} type="button" className="chip" aria-pressed={n === t} onClick={() => setN(t)}>{t}</button>)}
          </div>
        </div>
        <div className="qzbas qzgo">
          <span className="qhint">{pluriel(dispo, 'question')} disponible{dispo > 1 ? 's' : ''}</span>
          <button type="button" className="btn" disabled={!dispo} onClick={() => demarrer({ dom, theme, n })}>C'est parti : {Math.min(n, dispo)} questions →</button>
        </div>
      </section>

      {erreurs.length > 0 && (
        <section className="card qzerr">
          <div><h2>Mes erreurs à revoir</h2>
            <p className="qhint">{pluriel(erreurs.length, 'question ratée')}. Une question bien répondue sort de la liste.</p></div>
          <button type="button" className="btn sec" onClick={() => demarrer({ cles: erreurs, n: 20 })}>Réviser {Math.min(20, erreurs.length)} erreur{erreurs.length > 1 ? 's' : ''}</button>
        </section>
      )}

      <section className="card qzstat">
        <h2>Mes statistiques</h2>
        <div className="qzstats">
          <div><b>{st.total.rep}</b><span>réponses données</span></div>
          <div><b>{pct(st.total.ok, st.total.rep)} %</b><span>de bonnes réponses</span></div>
          <div><b>{erreurs.length}</b><span>erreurs à revoir</span></div>
        </div>
        {records.length > 0 && <>
          <h3 className="fcth3">Meilleurs scores (séries de 5 questions et plus)</h3>
          <ul className="qzrec">{records.map(([k, v]) => <li key={k}><span>{nomRecord(k)}</span><b>{v} %</b></li>)}</ul>
        </>}
        <p className="qhint">{TAILLE.total} questions : {TAILLE.banque} QCM écrits, {TAILLE.kits} assemblages et {TAILLE.auto} questions tirées des fiches Fonctionnement. Les réponses sont mélangées à chaque fois. Tout reste enregistré sur cet appareil.</p>
        {st.total.rep > 0 && (
          <div><button type="button" className="ghost sm" onClick={() => { if (!raz) { setRaz(true); return; } maj(s => ({ ...VIDE, cfg: s.cfg })); setRaz(false); }}>
            {raz ? 'Confirmer la remise à zéro' : 'Remettre les statistiques à zéro'}
          </button></div>
        )}
      </section>
    </>
  );
}

/* ---------- Quiz en cours ---------- */
function EnCours({ se, maj }) {
  const q = se.qs[se.i], n = se.qs.length;
  const repondues = Object.keys(se.rep).length;
  const bonnes = se.qs.filter((x, k) => juste(x, se.rep[k])).length;
  const repondre = r => maj(s => {
    const S = s.session;
    if (!S || S.rep[S.i] != null) return s;
    const qq = S.qs[S.i], ok = juste(qq, r);
    const erreurs = { ...s.erreurs };
    if (ok) delete erreurs[qq.cle]; else erreurs[qq.cle] = 1;
    return { ...s, erreurs, total: { rep: s.total.rep + 1, ok: s.total.ok + (ok ? 1 : 0) }, session: { ...S, rep: { ...S.rep, [S.i]: r } } };
  });
  const suivant = () => {
    maj(s => {
      const S = s.session;
      if (!S || S.fin || S.rep[S.i] == null) return s; // double clic : on ne saute pas de question
      return S.i + 1 < S.qs.length ? { ...s, session: { ...S, i: S.i + 1 } } : terminer(s);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <>
      <div className="cphead"><div><h1>Quiz</h1><p className="qhint" style={{ margin: 0 }}>{titreSerie(se.cfg)}</p></div></div>
      <section className="card qzhaut">
        <div className="qzprog">
          <span>Question <b>{se.i + 1}</b> / {n} · {pluriel(bonnes, 'bonne réponse')}</span>
          <div className="qzbar" role="progressbar" aria-valuemin={0} aria-valuemax={n} aria-valuenow={repondues}><i style={{ width: pct(repondues, n) + '%' }} /></div>
        </div>
        <button type="button" className="ghost sm" onClick={() => maj(s => terminer(s, true))} title="Arrêter et voir le résultat des questions déjà répondues">Terminer</button>
      </section>
      <Question key={se.i + ':' + q.cle} q={q} r={se.rep[se.i]} repondre={repondre} suivant={suivant} dernier={se.i + 1 === n} />
    </>
  );
}

function Question({ q, r, repondre, suivant, dernier }) {
  const p = FICHE.get(q.fiche), d = DOM[p.dom];
  const kit = q.t === 'kit', fait = r != null;
  const [sel, setSel] = useState([]);
  const refRes = useRef(null), refSuiv = useRef(null);
  const basculer = j => setSel(s => (s.includes(j) ? s.filter(x => x !== j) : [...s, j]));
  const valider = () => { if (sel.length) repondre([...sel].sort((a, b) => a - b)); };

  // après la réponse : correction visible et bouton « suivante » prêt (Entrée)
  useEffect(() => {
    if (!fait) return;
    refRes.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    refSuiv.current?.focus({ preventScroll: true });
  }, [fait]);

  // Clavier : 1 à 9 (ou A, B, C…) pour répondre ou cocher, Entrée pour valider ou passer à la suite
  useEffect(() => {
    const f = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return;
      if (e.key === 'Enter') {
        if (e.target.closest?.('button, a')) return; // le bouton qui a le focus s'en charge
        if (fait) { e.preventDefault(); suivant(); } else if (kit) { e.preventDefault(); valider(); }
        return;
      }
      if (fait) return;
      const j = /^[1-9]$/.test(e.key) ? +e.key - 1 : LETTRES.toLowerCase().indexOf(e.key.toLowerCase());
      if (e.key.length !== 1 || j < 0 || j >= q.o.length) return;
      if (kit) basculer(j); else repondre(j);
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  });

  let titre = '';
  if (fait && !kit) titre = juste(q, r) ? '✅ Bonne réponse' : `❌ La bonne réponse : ${q.o[q.b]}`;
  if (fait && kit) {
    const ch = new Set(r), nb = q.o.filter(x => x.ok).length;
    const trouves = q.o.filter((x, j) => x.ok && ch.has(j)).length, intrus = q.o.filter((x, j) => !x.ok && ch.has(j)).length;
    titre = juste(q, r) ? '✅ Installation complète, sans intrus !'
      : `❌ ${trouves} élément${trouves > 1 ? 's' : ''} sur ${nb} trouvé${trouves > 1 ? 's' : ''}${intrus ? ` · ${pluriel(intrus, 'intrus')} coché${intrus > 1 ? 's' : ''}` : ''}`;
  }

  return (
    <section className="card qzq" style={{ '--c': d.c }}>
      <div className="qzmeta">
        <span><Icone nom={ICONE_THEME[q.theme]} />{NOM_THEME[q.theme]}</span>
        <span><Icone nom={d.ic} />{d.nom}</span>
      </div>
      <h2>{q.q}</h2>
      {q.cit && <blockquote className="qzcit">« {q.cit} »</blockquote>}
      {q.sym && <div className="qzsym"><Symbole id={q.sym} titre="Symbole à reconnaître" /></div>}
      {kit && !fait && <p className="qzaide">Plusieurs réponses : sélectionne tout ce qu'il faut, puis valide. Attention aux intrus !</p>}

      <div className={'qzopts' + (kit ? ' kit' : '') + (q.osym ? ' sym' : '')} role="group" aria-label="Réponses">
        {q.o.map((o, j) => {
          if (!kit) {
            const cls = !fait ? '' : j === q.b ? ' ok' : j === r ? ' ko' : ' neutre';
            return (
              <button key={j} type="button" className={'qzopt' + cls} disabled={fait} onClick={() => repondre(j)}>
                <span className="l">{LETTRES[j]}</span>
                {q.osym
                  ? <span className="qzsymo"><Symbole id={SYMBOLE_PAR_NOM[o]?.id} titre={fait ? o : `Symbole ${LETTRES[j]}`} />{fait && <small>{o}</small>}</span>
                  : <span>{o}</span>}
              </button>
            );
          }
          const coche = fait ? r.includes(j) : sel.includes(j);
          const [cls, tag] = !fait ? ['', ''] : o.ok ? (coche ? [' ok', 'Bien vu'] : [' oubli', 'Oublié']) : (coche ? [' ko', 'Intrus'] : [' neutre', 'Intrus évité']);
          return (
            <button key={j} type="button" className={'qzopt' + cls} disabled={fait} aria-pressed={fait ? undefined : coche} onClick={() => basculer(j)}>
              <span className="l">{fait ? (o.ok ? '✓' : '✕') : coche ? '✓' : LETTRES[j]}</span>
              <span>{fait && <em className="qztag">{tag}</em>}{o.l}{fait && <small>{o.p}</small>}</span>
            </button>
          );
        })}
      </div>

      {kit && !fait && (
        <div className="qzbas">
          <button type="button" className="btn" disabled={!sel.length} onClick={valider}>Valider ma sélection{sel.length ? ` (${sel.length})` : ''}</button>
        </div>
      )}
      {fait && (
        <div ref={refRes} className={'qzres ' + (juste(q, r) ? 'ok' : 'ko')} role="status">
          <b>{titre}</b>
          {q.ex && <p>{q.ex}</p>}
          <Link to={`/fonctionnement/${q.fiche}`}>Revoir la fiche : {p.nom} →</Link>
        </div>
      )}
      {fait && (
        <div className="qzbas">
          <button ref={refSuiv} type="button" className="btn" onClick={suivant}>{dernier ? 'Voir mon résultat' : 'Question suivante'} →</button>
        </div>
      )}
    </section>
  );
}

/* ---------- Résultat ---------- */
function Resultat({ se, maj, demarrer }) {
  const { qs, rep, cfg } = se;
  const ratees = qs.map((q, k) => [q, rep[k]]).filter(([q, r]) => !juste(q, r));
  const bonnes = qs.length - ratees.length, p = pct(bonnes, qs.length);
  const msg = p >= 90 ? 'Expert comptoir : rien à redire !'
    : p >= 70 ? 'Très bien : encore quelques points à revoir.'
      : p >= 50 ? 'Pas mal : relis les fiches des questions ratées.'
        : 'À retravailler : les fiches Fonctionnement sont là pour ça.';
  return (
    <>
      <div className="cphead"><div><h1>Quiz</h1><p className="qhint" style={{ margin: 0 }}>{titreSerie(cfg)}</p></div></div>
      <section className="card">
        <div className="qzscore">
          <div className={'qzrond' + (p >= 70 ? ' ok' : p >= 50 ? '' : ' ko')} style={{ '--p': p }}><b>{p} %</b></div>
          <div>
            <h2>{bonnes} / {qs.length} {bonnes > 1 ? 'bonnes réponses' : 'bonne réponse'}</h2>
            <p>{msg}</p>
            {se.record && <p className="qzrecord">★ Nouveau record pour cette série</p>}
          </div>
        </div>
        <div className="qzbas qzfin">
          {ratees.length > 0 && <button type="button" className="btn" onClick={() => demarrer({ cles: ratees.map(([q]) => q.cle), n: ratees.length })}>Rejouer {ratees.length > 1 ? `les ${ratees.length} questions ratées` : 'la question ratée'}</button>}
          {!cfg.cles && <button type="button" className="btn sec" onClick={() => demarrer(cfg)}>Nouvelle série</button>}
          <button type="button" className="btn sec" onClick={() => maj(s => ({ ...s, session: null }))}>Changer de quiz</button>
        </div>
      </section>
      {ratees.length > 0 && (
        <section className="card qzrevoir">
          <h2>À revoir</h2>
          <ol className="qzrate">{ratees.map(([q, r]) => <Correction key={q.cle} q={q} r={r} />)}</ol>
        </section>
      )}
    </>
  );
}

function Correction({ q, r }) {
  const p = FICHE.get(q.fiche);
  let lignes;
  if (q.t === 'qcm') {
    lignes = <><span className="ko">Ta réponse : {q.o[r] ?? '—'}</span><span className="ok">Bonne réponse : {q.o[q.b]}</span></>;
  } else {
    const ch = new Set(r || []);
    const oublis = q.o.filter((x, j) => x.ok && !ch.has(j)).map(x => x.l), intrus = q.o.filter((x, j) => !x.ok && ch.has(j)).map(x => x.l);
    lignes = <>
      {oublis.length > 0 && <span className="ko">Oublié : {oublis.join(' · ')}</span>}
      {intrus.length > 0 && <span className="ko">Intrus coché : {intrus.join(' · ')}</span>}
      <span className="ok">Il fallait : {q.o.filter(x => x.ok).map(x => x.l).join(' · ')}</span>
    </>;
  }
  return (
    <li>
      <b>{q.q}</b>
      {q.cit && <i>« {q.cit} »</i>}
      {q.sym && <span className="qzsymc"><Symbole id={q.sym} titre="Symbole de la question" /></span>}
      {lignes}
      {q.ex && <small>{q.ex}</small>}
      <Link to={`/fonctionnement/${q.fiche}`}>Revoir la fiche : {p.nom} →</Link>
    </li>
  );
}
