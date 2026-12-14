import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Html from '../components/Html.jsx';
import { M } from '../moteur/index.js';
import '../styles/formations.css';

/* Chaque formation : couleurs, et clé de la progression enregistrée sur l'appareil (mêmes clés qu'avant : rien n'est perdu) */
const REGLAGES = {
  electricite: { cle: 'elf1', c: ['#c99700', '#f5b800', '#fff6d6', '#7a5c00'] },
  chauffage: { cle: 'ccvf1', c: ['#e0245e', '#ff7043', '#fce4ec', '#ad1457'] },
  plomberie: { cle: 'plf1', c: ['#0277bd', '#26a69a', '#e1f5fe', '#01579b'] },
  photovoltaique: { cle: 'pvf1', c: ['#f57c00', '#ffb300', '#fff3e0', '#b45309'] },
  'maison-connectee': { cle: 'mcf1', c: ['#ef6c00', '#ffa000', '#fff3e0', '#b23c00'] },
  sanitaire: { cle: 'saf1', c: ['#0284c7', '#06b6d4', '#e0f2fe', '#075985'] }
};
// Contenu chargé seulement quand on ouvre la formation
const CHARGER = {
  electricite: () => import('../formations/electricite.js'),
  chauffage: () => import('../formations/chauffage.js'),
  plomberie: () => import('../formations/plomberie.js'),
  photovoltaique: () => import('../formations/photovoltaique.js'),
  'maison-connectee': () => import('../formations/maison-connectee.js'),
  sanitaire: () => import('../formations/sanitaire.js')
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

function Examen({ F, st, repondre, recommencer }) {
  const toutes = F.M.flatMap(m => m.quiz.map((q, k) => ({ m, q, k })));
  const repondues = toutes.filter(x => st.answers[x.m.id + ':' + x.k] != null);
  const bonnes = repondues.filter(x => st.answers[x.m.id + ':' + x.k] === x.q[2]).length;
  const pct = toutes.length ? Math.round(bonnes / toutes.length * 100) : 0;
  const fini = repondues.length === toutes.length, b = F.badge(pct);
  const Res = ({ v, l, c = '' }) => <div className={c}><b>{v}</b><span>{l}</span></div>;
  return (
    <>
      <section className="card">
        <p className="kicker">Validation</p><h2>Examen final</h2>
        <p className="lead">{toutes.length} questions, une par notion clé. Les réponses déjà données dans les modules comptent.</p>
        <div className="res">
          <Res v={`${repondues.length} / ${toutes.length}`} l="questions répondues" />
          <Res v={`${bonnes} bonnes`} l="réponses justes" />
          <Res v={`${pct} %`} l="score" c={pct >= 80 ? 'ok' : 'ko'} />
        </div>
        {fini && (pct >= 80
          ? <div className="badge"><div className="medal">★</div><div><b style={{ fontSize: 18 }}>{b.titre}</b><br /><span className="lead">{b.texte}</span></div></div>
          : <div className="warn">Score de {pct} % : relis les modules où tu t'es trompé, puis recommence l'examen (80 % pour obtenir le badge).</div>)}
        <div className="nextbar" style={{ marginTop: 12 }}><button type="button" className="btn sec" onClick={recommencer}>Recommencer toutes les questions</button></div>
      </section>
      <section className="card">
        {F.M.map(m => <div key={m.id}><h3>{m.t}</h3><Quiz id={m.id} qs={m.quiz} answers={st.answers} repondre={repondre} /></div>)}
      </section>
    </>
  );
}

/** Une formation : modules avec quiz, calculateurs, examen, glossaire. Progression enregistrée sur l'appareil. */
function Formation({ id, F }) {
  const { cle, c } = REGLAGES[id];
  const [st, setSt] = useState(() => ({ cur: 'bases', done: {}, answers: {}, ...lire(cle) }));
  useEffect(() => { try { localStorage.setItem(cle, JSON.stringify(st)); } catch { /* stockage plein */ } }, [cle, st]);

  const m = F.ALL.find(x => x.id === st.cur) || F.M[0], i = F.ALL.indexOf(m), prev = F.ALL[i - 1], next = F.ALL[i + 1];
  const aller = (cible, fini) => { setSt(s => ({ ...s, cur: cible, done: fini ? { ...s.done, [fini]: true } : s.done })); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const repondre = (k, j) => setSt(s => ({ ...s, answers: { ...s.answers, [k]: j } }));
  const faits = F.M.filter(x => st.done[x.id]).length;
  useEffect(() => { if (m.id === 'calc') F.calcRun(); }, [F, m.id]);

  let sec = '';
  return (
    <div className="fmx" style={{ '--accent': c[0], '--accent-2': c[1], '--accent-soft': c[2], '--accent-ink': c[3] }}>
      <header className="top">
        <Html className="logo" html={F.entete.logo} />
        <h1>{F.entete.titre}<small>{F.entete.sous}</small></h1>
        <span className="sp" />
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
            <Html as="section" className="card" html={m.html} />
            <section className="card"><h3 style={{ marginTop: 0 }}>Vérifie tes acquis</h3><Quiz id={m.id} qs={m.quiz} answers={st.answers} repondre={repondre} /></section>
          </>}
          {m.id === 'calc' && <Html html={F.calcHTML()} onInput={() => F.calcRun()} onChange={() => F.calcRun()} />}
          {m.id === 'exam' && <Examen F={F} st={st} repondre={repondre} recommencer={() => setSt(s => ({ ...s, answers: {} }))} />}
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

/** Formations : choix de la formation, puis la formation elle-même */
export default function Formations() {
  const { id = M.FORMS[0][0] } = useParams();
  const choix = REGLAGES[id] ? id : M.FORMS[0][0];
  const [F, setF] = useState(null);
  useEffect(() => {
    let actif = true;
    setF(null);
    CHARGER[choix]().then(mod => { if (actif) setF({ id: choix, mod }); });
    return () => { actif = false; };
  }, [choix]);

  return (
    <>
      <div className="cphead"><div><h1>Formations</h1><p className="qhint" style={{ margin: 0 }}>Les formations expert comptoir, avec leurs quiz et leur progression (enregistrée sur cet appareil).</p></div></div>
      <div className="fmgrid">
        {M.FORMS.map(([fid, n, ic, c, d]) => (
          <Link key={fid} to={`/formations/${fid}`} className={'fmcard' + (fid === choix ? ' on' : '')} aria-current={fid === choix ? 'page' : undefined} style={{ '--c': c }}>
            <span className="fmic"><Icone nom={ic} /></span><span><b>{n}</b><small>{d}</small></span>
          </Link>
        ))}
        <a className="fmcard fmdoc" href="https://claude.ai/artifact/VCzm9AFeGzPYhvcH7qBxPN" target="_blank" rel="noopener" style={{ '--c': '#e6a800' }}>
          <span className="fmic"><Icone nom="zap" /></span><span><b>Électricité : fiche de révision ↗</b><small>Résumé à part, en complément de la formation</small></span>
        </a>
      </div>
      {F?.id === choix ? <Formation key={choix} id={choix} F={F.mod} /> : <p className="qhint">Chargement de la formation…</p>}
    </>
  );
}
