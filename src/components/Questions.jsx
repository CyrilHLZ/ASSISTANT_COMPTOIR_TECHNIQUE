import { useStore } from '../store.jsx';
import { fiche, questionsVisibles, reponses, valeurParDefaut, uniteExacte } from '../moteur/index.js';

/** Questions à poser au client. Une réponse non choisie = valeur par défaut en pointillés. */
export default function Questions({ cat }) {
  const { repondre, repondreExact, remplirExemple } = useStore();
  const sel = reponses(cat);
  const qs = questionsVisibles(cat);
  const manquantes = qs.filter(q => sel[q.id] === undefined).length;

  return (
    <section className="card" aria-labelledby="h-q">
      <div className="cardhead">
        <h2 className="cardtitle" id="h-q">Questions à poser au client</h2>
        {manquantes > 0 && <button type="button" className="ghost sm" style={{ marginLeft: 'auto' }} onClick={() => remplirExemple(cat)}>Remplir avec l'exemple</button>}
      </div>
      <p className="qhint" style={{ margin: 0 }}>Touche la réponse du client. En pointillés : valeur par défaut, utilisée tant que la question n'a pas de réponse.</p>
      {qs.map((q, i) => {
        const defaut = valeurParDefaut(cat, q);
        const unite = uniteExacte(cat, q);
        return (
          <div className="qrow" key={q.id}>
            <div className="qlabel"><span>Q{i + 1}</span>{q.q}</div>
            {q.hint && <p className="qhint">{q.hint}</p>}
            <div className="chips">
              {q.opts.map(([v, l]) => (
                <button type="button" key={v} className="chip" aria-pressed={sel[q.id] === v}
                  data-df={sel[q.id] === undefined && defaut === v ? '1' : undefined}
                  onClick={() => repondre(cat, q.id, v)}>{l}</button>
              ))}
            </div>
            {unite && <ValeurExacte cat={cat} q={q} sel={sel} unite={unite} onChange={n => repondreExact(cat, q, n)} />}
          </div>
        );
      })}
    </section>
  );
}

function ValeurExacte({ q, sel, unite, onChange }) {
  const exacte = sel[q.id + '_n'] ?? (sel[q.id] !== undefined && !q.opts.some(o => o[0] === sel[q.id]) ? sel[q.id] : '');
  return (
    <label className="qnum">
      <span>Valeur exacte</span>
      <input type="number" inputMode="decimal" min="0" step="any" placeholder="—" defaultValue={exacte}
        key={String(exacte)} onBlur={e => onChange(parseFloat(e.target.value.replace(',', '.')))}
        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
      <span>{unite}</span>
    </label>
  );
}

export function nbManquantes(cat) {
  const sel = reponses(cat);
  return questionsVisibles(cat).map((q, i) => ({ q, i })).filter(({ q }) => sel[q.id] === undefined);
}
export { fiche };
