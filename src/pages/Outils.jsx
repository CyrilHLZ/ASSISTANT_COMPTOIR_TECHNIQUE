import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store.jsx';
import Icone from '../components/Icone.jsx';
import Html from '../components/Html.jsx';
import { CalculBase, CalculXK } from '../components/Calcul.jsx';
import { M, reperesOutils } from '../moteur/index.js';
import * as MP from '../moteur/moteur-pages.js';

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const CATEGORIES = [['tout', 'Toutes', 'list'], ...M.XK_CATS.map(c => [c[0], c[1], c[2]])];
const visible = (id, f) => f === 'tout' || !MP.OT_CAT[id] || MP.OT_CAT[id].split(' ').includes(f);

/* Tableaux de repères : cartes HTML du moteur, regroupées par métier */
const GROUPES = reperesOutils();

/** Lien depuis la recherche (?calc=pui ou ?rep=rpfil) : la catégorie qui montre ce calcul ou ce tableau */
function categorieDe(calc, rep) {
  if (calc) return (M.XK_CATS.find(c => c[3].includes(calc) || c[4].includes(calc)) || ['tout'])[0];
  if (rep) return MP.OT_CAT[rep] ? MP.OT_CAT[rep].split(' ')[0] : 'tout';
  return null;
}

/** Garde les lignes de tableau qui contiennent tous les mots ; null si la carte n'a plus aucune ligne */
function filtrer(html, mots) {
  if (!mots.length) return html;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  let n = 0;
  doc.querySelectorAll('tbody tr').forEach(tr => {
    const t = norm(tr.textContent);
    if (mots.every(w => t.includes(w))) n++; else tr.remove();
  });
  return n ? doc.body.innerHTML : null;
}

function aller(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  el.classList.add('rpflash');
  setTimeout(() => el.classList.remove('rpflash'), 1600);
}

/** Outils et repères : calculs rapides par métier et tableaux de correspondances */
export default function Outils() {
  const [params] = useSearchParams();
  const [f, setF] = useState(() => categorieDe(params.get('calc'), params.get('rep')) || 'elec');
  // arrivée depuis la recherche : bonne catégorie, puis on descend jusqu'au calcul ou au tableau
  useEffect(() => {
    const calc = params.get('calc'), rep = params.get('rep'), c = categorieDe(calc, rep);
    if (!c) return undefined;
    setF(c);
    const t = setTimeout(() => aller(calc ? 'calc-' + calc : rep), 150); // après le rendu et le retour en haut de page
    return () => clearTimeout(t);
  }, [params]);
  const { rafraichir } = useStore();
  const naviguer = useNavigate();
  // bouton « Utiliser dans Créer un tableau » du calcul d'équipement minimal
  const clicCalcul = e => {
    const b = e.target.closest('[data-eqapply]'); if (!b) return;
    const tb = MP.tbConf();
    b.dataset.eqapply.split(';').forEach(p => { const [k, v] = p.split(':'); tb[k] = +v; });
    rafraichir(); naviguer('/tableau');
  };
  const [q, setQ] = useState('');
  const mots = norm(q.trim().replace(/,/g, '.')).split(/\s+/).filter(Boolean).map(w => w.replace(/\./g, ','));
  const cle = mots.join(' ');

  const calculs = useMemo(() => {
    const vus = new Set();
    return M.XK_CATS.filter(c => f === 'tout' || c[0] === f).map(([id, nom, ic, base, xk, src]) => ({
      id, nom, ic, src,
      outils: [...base.map(c => ['b', c]), ...xk.map(c => ['x', c])].filter(([, c]) => f !== 'tout' || (!vus.has(c) && vus.add(c)))
    }));
  }, [f]);

  const groupes = useMemo(() => GROUPES
    .map(([g, cartes]) => [g, cartes.filter(([id]) => visible(id, f)).map(([id, html]) => [id, filtrer(html, mots)]).filter(([, h]) => h)])
    .filter(([, cartes]) => cartes.length), [f, cle]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="cphead"><div><h1>Outils et repères</h1><p className="qhint" style={{ margin: 0 }}>Calculs rapides et correspondances pro : sections, calibres, câbles, gaines, diamètres, filetages, évacuations, ballons.</p></div></div>
      <section className="card">
        <label className="qf" htmlFor="rpq"><span>Filtrer les tableaux de repères (la catégorie choisie dans les calculs filtre aussi les tableaux)</span>
          <input type="search" id="rpq" value={q} onChange={e => setQ(e.target.value)} placeholder="ex. 20/27, PER 20, 2,5, ICTA 25, lave-linge, séjour…" autoComplete="off" /></label>
        <div className="chips" style={{ marginTop: 10 }}>
          {M.OT_SECTIONS.filter(([id]) => id === 'otcalc' || visible(id, f)).map(([id, t, ic]) => <button key={id} type="button" className="chip" onClick={() => aller(id)}><Icone nom={ic} />{t}</button>)}
        </div>
      </section>

      <div id="otcalc" style={{ scrollMarginTop: 90 }} onClick={clicCalcul}>
        <h2 className="sub">Calculs par catégorie</h2>
        <section className="card">
          <div className="chips" role="group" aria-label="Catégorie">
            {CATEGORIES.map(([k, l, ic]) => <button key={k} type="button" className="chip" aria-pressed={f === k} onClick={() => setF(k)}><Icone nom={ic} />{l}</button>)}
          </div>
        </section>
        {calculs.map(c => (
          <div key={c.id}>
            <h2 className="sub xk-h"><Icone nom={c.ic} />{c.nom}<span className="badge">{c.src}</span></h2>
            <div className="calcgrid">
              {c.outils.map(([t, id]) => {
                if (t === 'b') return M.CALC_UI.some(x => x[0] === id) ? <CalculBase key={id} c={id} /> : null;
                const x = M.XK.find(z => z[0] === id);
                return x ? <CalculXK key={id} x={x} /> : null;
              })}
            </div>
          </div>
        ))}
      </div>

      {groupes.map(([g, cartes]) => (
        <div key={g}>
          <h2 className="sub">{g}</h2>
          <div className={cartes.length > 1 ? 'two' : 'rpgrid'}>{cartes.map(([id, html]) => <Html key={id} className="rx-c" html={html} />)}</div>
        </div>
      ))}
      {mots.length > 0 && !groupes.length && <p className="empty">Aucun repère pour « {q} ».</p>}

      <section className="card">
        <div className="cardhead"><h2 className="cardtitle">Lexique</h2><Link className="ghost sm" to="/lexique"><Icone nom="list" /><span>Ouvrir le lexique des formations</span></Link></div>
      </section>
    </>
  );
}
