import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import { useStore } from '../store.jsx';
import { M, fiche } from '../moteur/index.js';
import { visibles, choisirPac, texteConseil, DEFAUTS } from '../pac/choix.js';
import { copier } from '../outils.js';

const CLE = 'comptoir-choix-pac';
const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };

/** Assistant « Quelle PAC pour ce client ? » : questions → conseil → fiche du catalogue avec les réponses reprises */
export default function ChoixPac() {
  const [rep, setRep] = useState(lire);
  const [msg, setMsg] = useState('');
  const { rafraichir } = useStore();
  const aller = useNavigate();
  useEffect(() => { try { localStorage.setItem(CLE, JSON.stringify(rep)); } catch { /* stockage plein ou bloqué */ } }, [rep]);

  const qs = visibles(rep), r = choisirPac(rep);
  const manquantes = qs.filter(q => rep[q.id] === undefined).length;
  const repondre = (id, v) => setRep(o => ({ ...o, [id]: v }));
  const surface = (id, texte) => {
    const v = parseFloat(String(texte).replace(',', '.'));
    setRep(o => { const n = { ...o }; if (v > 0) n[id] = v; else delete n[id]; return n; });
  };

  // Réponses reprises dans la fiche du catalogue (les valeurs exactes y sont aussi converties en tranche)
  const continuer = () => {
    const { cat, reponses } = r.fiche, a = {};
    for (const [k, v] of Object.entries(reponses)) {
      if (k.endsWith('_n')) { const cv = M.NUMCV[cat + '.' + k.slice(0, -2)]; if (cv) a[k.slice(0, -2)] = cv(v); }
      a[k] = v;
    }
    M.state.answers[cat] = a;
    rafraichir();
    aller('/fiche/' + cat);
  };

  return (
    <>
      <div className="cphead">
        <nav className="crumbs"><Link to="/">Catalogue</Link> › <Link to="/famille/ccv">Chauffage, Climatisation, Ventilation</Link> › <span>Quelle PAC ?</span></nav>
      </div>
      <section className="famhero fiche" style={{ '--c': '#e0245e' }}>
        <span className="fic big"><Icone nom="fan" /></span>
        <div><small className="kick">Assistant de choix</small><h1>Quelle PAC pour ce client ?</h1>
          <p>Air/eau, hybride, géothermie, air/air ou chauffe-eau thermodynamique. Ensuite, la fiche du catalogue s'ouvre avec les réponses reprises pour la liste de matériel.</p></div>
        <button type="button" className="ghost sm" style={{ marginLeft: 'auto' }} onClick={() => setRep({})} title="Effacer les réponses"><Icone nom="back" />Effacer</button>
      </section>

      <section className="card" aria-labelledby="h-cpq">
        <div className="cardhead"><h2 className="cardtitle" id="h-cpq">Questions à poser au client</h2></div>
        <p className="qhint" style={{ margin: 0 }}>Touche la réponse du client. En pointillés : valeur par défaut, utilisée tant que la question n'a pas de réponse.</p>
        {qs.map((q, i) => (
          <div className="qrow" key={q.id}>
            <div className="qlabel"><span>Q{i + 1}</span>{q.q}</div>
            {q.hint && <p className="qhint">{q.hint}</p>}
            {q.num ? (
              <label className="qnum"><span>Valeur</span>
                <input type="number" inputMode="decimal" min="0" step="any" placeholder={String(DEFAUTS[q.id])}
                  value={rep[q.id] ?? ''} onChange={e => surface(q.id, e.target.value)} />
                <span>{q.num}{rep[q.id] === undefined ? ` (${DEFAUTS[q.id]} par défaut)` : ''}</span>
              </label>
            ) : (
              <div className="chips">
                {q.opts.map(([v, l]) => (
                  <button type="button" key={v} className="chip" aria-pressed={rep[q.id] === v}
                    data-df={rep[q.id] === undefined && DEFAUTS[q.id] === v ? '1' : undefined}
                    onClick={() => repondre(q.id, v)}>{l}</button>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>

      <section className="card reco" aria-labelledby="h-cpr">
        <div className="recohead">
          <div className="avatar"><Icone nom="spark" /></div>
          <div><small>Conseil</small><h2 id="h-cpr">{r.titre}</h2><p>{r.pourquoi}</p></div>
        </div>
        {manquantes > 0 && <div className="alert"><Icone nom="alert" /><span><b>{manquantes} question{manquantes > 1 ? 's' : ''} sans réponse</b> : conseil calculé avec les valeurs par défaut.</span></div>}
        {r.kv.length > 0 && <dl className="kv">{r.kv.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        {r.alertes.map((w, i) => <div className="alert" key={i}><Icone nom="alert" /><span>{w}</span></div>)}
        <div className="two">
          <div>
            {r.notes.length > 0 && <><p className="sub">À dire au client</p><ul className="list">{r.notes.map((p, i) => <li key={i}>{p}</li>)}</ul></>}
          </div>
          <div>
            {r.alternatives.length > 0 && <><p className="sub">Autres solutions</p><ul className="list">{r.alternatives.map(([t, p]) => <li key={t}><b>{t}</b> : {p}</li>)}</ul></>}
            {r.fonc.length > 0 && (
              <><p className="sub" style={{ marginTop: 12 }}>Comprendre (fiches Fonctionnement)</p>
                <div className="chips">{r.fonc.map(([id, l]) => <Link key={id} className="chip" to={'/fonctionnement/' + id}><Icone nom="gear" />{l}</Link>)}</div></>
            )}
          </div>
        </div>
        <div className="actions">
          {r.fiche
            ? <button type="button" className="btn" onClick={continuer}><Icone nom="box" />Liste de matériel : fiche « {fiche(r.fiche.cat).name} »</button>
            : <p className="qhint" style={{ margin: 0 }}>Pas de liste de matériel dans le catalogue : capteurs et PAC sont posés par un installateur spécialisé.</p>}
          {/^PAC/.test(r.titre) && <Link className="ghost" to="/outils?calc=cc6"><Icone nom="meter" />Estimer les économies</Link>}
          <button type="button" className="ghost" onClick={() => copier(texteConseil(r)).then(() => setMsg('Copié.'))}><Icone nom="copy" />Copier le conseil</button>
          <span className="toast" aria-live="polite">{msg}</span>
        </div>
      </section>
    </>
  );
}
