import { useState } from 'react';
import Icone from './Icone.jsx';
import Html from './Html.jsx';
import { M } from '../moteur/index.js';

const nombre = v => parseFloat(String(v).replace(',', '.')) || 0;

/* Champs des calculs du moteur, au format [clé, libellé, défaut, pas] :
   un défaut en tableau [[valeur, libellé]…] donne une liste, et « pas » est alors la valeur choisie au départ. */
const valeursDepart = champs => Object.fromEntries(champs.map(([k, , def, pas]) => [k, Array.isArray(def) ? (pas ?? def[0][0]) : def]));

function Champ({ id, champ: [k, label, def, pas], valeur, changer }) {
  return (
    <label className="qf" htmlFor={id}>
      <span>{label}</span>
      {Array.isArray(def)
        ? <select id={id} value={valeur} onChange={e => changer(k, e.target.value)}>{def.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        : <input type="number" id={id} step={pas || 1} value={valeur} onChange={e => changer(k, e.target.value)} />}
    </label>
  );
}

/** Champs + résultat d'un calcul « run(n, s) » qui rend du HTML (n : valeur numérique, s : texte) */
export function useCalcul(champs, run) {
  const [v, setV] = useState(() => valeursDepart(champs));
  const changer = (k, x) => setV(o => ({ ...o, [k]: x }));
  let res;
  try { res = run(k => nombre(v[k]), k => String(v[k] ?? '')); } catch { res = '<p class="qhint">Valeur à vérifier.</p>'; }
  return { v, changer, res };
}

export function ChampsCalcul({ prefixe, champs, v, changer }) {
  return <div className="qfields">{champs.map(c => <Champ key={c[0]} id={`${prefixe}-${c[0]}`} champ={c} valeur={v[c[0]]} changer={changer} />)}</div>;
}

/** Calcul « boîte à outils » (XK) : [id, titre, icône, champs, run, note] */
export function CalculXK({ x: [id, titre, icone, champs, run, note] }) {
  const { v, changer, res } = useCalcul(champs, run);
  return (
    <section className="card calc xk-calc" id={'calc-' + id}>
      <div className="cardhead"><h2 className="cardtitle rx-calctitle"><Icone nom={icone} />{titre}</h2></div>
      <ChampsCalcul prefixe={'x-' + id} champs={champs} v={v} changer={changer} />
      <Html html={res} />
      {note && <p className="qhint" style={{ margin: '8px 0 0' }}>{note}</p>}
    </section>
  );
}

/** Calcul de base de l'assistant (CALC_UI) : champs [type, clé, libellé, défaut, pas], résultat CALC[c](valeurs) */
export function CalculBase({ c }) {
  const [, titre, icone, champs] = M.CALC_UI.find(x => x[0] === c);
  const [v, setV] = useState(() => Object.fromEntries(champs.map(([t, k, , def]) => [k, t === 'sel' ? (c === 'cdt' && k === 's' ? '2.5' : def[0][0]) : def])));
  let res;
  try { res = M.CALC[c](v); } catch { res = '<p class="qhint">Valeur à vérifier.</p>'; }
  return (
    <section className="card calc" id={'calc-' + c}>
      <div className="cardhead"><h2 className="cardtitle rx-calctitle"><Icone nom={icone} /><span dangerouslySetInnerHTML={{ __html: titre }} /></h2></div>
      <div className="qfields">
        {champs.map(([t, k, label, def, pas]) => (
          <label className="qf" htmlFor={`c-${c}-${k}`} key={k}>
            <span>{label}</span>
            {t === 'num'
              ? <input type="number" step={pas || 1} min="0" id={`c-${c}-${k}`} value={v[k]} onChange={e => setV(o => ({ ...o, [k]: e.target.value }))} />
              : <select id={`c-${c}-${k}`} value={v[k]} onChange={e => setV(o => ({ ...o, [k]: e.target.value }))}>{def.map(([x, l]) => <option key={x} value={x}>{l}</option>)}</select>}
          </label>
        ))}
      </div>
      <Html className="out" html={res} />
    </section>
  );
}
