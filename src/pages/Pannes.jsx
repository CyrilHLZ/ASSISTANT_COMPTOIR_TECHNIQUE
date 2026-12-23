import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Html from '../components/Html.jsx';
import { useCalcul, ChampsCalcul } from '../components/Calcul.jsx';
import { M, lienTereva } from '../moteur/index.js';
import * as MP from '../moteur/moteur-pages.js';

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const texteDe = d => norm([d.t, ...d.steps, ...d.ref.flat(), ...d.prod].join(' '));

function Tereva({ nom, chip }) {
  return <a className={chip ? 'tvchip' : 'tvl'} href={lienTereva(nom)} target="_blank" rel="noopener" title="Voir sur Téréva">{nom}<span aria-hidden="true"> ↗</span></a>;
}

function CalculPanne({ d }) {
  const { v, changer, res } = useCalcul(d.calc.f, d.calc.run);
  return (
    <div className="pncalc">
      <p className="sub" style={{ margin: '0 0 6px' }}>Valeur attendue</p>
      <ChampsCalcul prefixe={'pn-' + d.id} champs={d.calc.f} v={v} changer={changer} />
      <Html as="p" className="pnres" aria-live="polite" html={res} />
    </div>
  );
}

function FichePanne({ d, ouverte }) {
  const fam = MP.PN_FAM.find(f => f[0] === d.fam);
  return (
    <details className="pnc" open={ouverte || undefined}>
      <summary><Icone nom={fam ? fam[2] : 'wrench'} /><span>{d.t}<small>{fam?.[1]} · {d.ref.length} mesure{d.ref.length > 1 ? 's' : ''}</small></span></summary>
      <div className="pnbody">
        <p className="pnline"><b>Matériel :</b> {d.tools.map((t, i) => <span key={t}>{i > 0 && ' · '}<Tereva nom={t} /></span>)}</p>
        {d.safe && d.safe !== '—' && <div className="alert"><Icone nom="alert" /><span><b>Sécurité :</b> {d.safe}</span></div>}
        <p className="sub" style={{ margin: '12px 0 4px' }}>Méthode</p>
        <ol className="pnsteps">{d.steps.map((x, i) => <li key={i}>{x}</li>)}</ol>
        <div style={{ overflowX: 'auto' }}>
          <table className="rtable pntab">
            <thead><tr><th>Mesure</th><th>Normal</th><th>Sinon</th></tr></thead>
            <tbody>{d.ref.map(([a, b, c], i) => <tr key={i}><td><b>{a}</b></td><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </div>
        {d.calc && <CalculPanne d={d} />}
        {d.prod.length > 0 && <>
          <p className="sub" style={{ margin: '12px 0 6px' }}>Si un élément est défectueux</p>
          <div className="prodline">{d.prod.map(x => <Tereva key={x} nom={x} chip />)}</div>
        </>}
        {d.pro && <p className="pnpro"><Icone nom="helmet" /><span><b>Au professionnel :</b> {d.pro}</span></p>}
      </div>
    </details>
  );
}

/** Pannes et mesures : quoi mesurer, avec quel appareil, quelle valeur est normale et que faire sinon */
export default function Pannes() {
  const [params, setParams] = useSearchParams();
  const fiche = params.get('fiche') || '';
  const [fam, setFam] = useState('tout');
  const [q, setQ] = useState('');
  const index = useMemo(() => new Map(MP.DIAG.map(d => [d.id, texteDe(d)])), []);
  const mots = norm(q.trim()).split(/\s+/).filter(Boolean);
  const liste = MP.DIAG.filter(d => (fiche ? d.cats.includes(fiche) : fam === 'tout' || d.fam === fam) && mots.every(w => index.get(d.id).includes(w)));
  const nomFiche = fiche && M.CATS[fiche]?.name;
  const choisir = k => { setFam(k); if (fiche) setParams({}); };

  return (
    <>
      <div className="cphead">
        {fiche && <Link className="ghost sm" to={`/fiche/${fiche}`}><Icone nom="back" /><span>Retour à la fiche</span></Link>}
        <div><h1>Pannes et mesures</h1><p className="qhint" style={{ margin: 0 }}>Quoi mesurer, avec quel appareil, quelle valeur est normale et que faire sinon. Repères de comptoir : la notice du fabricant fait foi.</p></div>
      </div>
      <section className="card">
        <div className="chips" role="group" aria-label="Famille">
          {MP.PN_FAM.map(([k, l, ic]) => <button key={k} type="button" className="chip" aria-pressed={!fiche && fam === k} onClick={() => choisir(k)}><Icone nom={ic} />{l}</button>)}
        </div>
        <input type="search" className="glq" style={{ marginTop: 10 }} autoComplete="off" value={q} onChange={e => setQ(e.target.value)}
          placeholder="Chercher une panne ou une mesure (ex. différentiel, pression, sonde, pile…)" />
        {nomFiche && <p className="qhint" style={{ margin: '8px 0 0' }}>Filtré pour la fiche <b>{nomFiche}</b> · <button type="button" className="ghost sm" onClick={() => choisir('tout')}>Tout voir</button></p>}
        <p className="qhint" style={{ margin: '6px 0 0' }}>{liste.length ? `${liste.length} fiche${liste.length > 1 ? 's' : ''}` : 'Aucune fiche : essaie un autre mot.'}</p>
      </section>
      <div>{liste.map((d, i) => <FichePanne key={d.id + (i === 0 && (q || fiche) ? '-1' : '')} d={d} ouverte={i === 0 && !!(q || fiche)} />)}</div>
      <section className="card">
        <h2 className="cardtitle">Valeurs de référence</h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="rtable">
            <thead><tr><th>Mesure</th><th>Valeur normale</th><th>Domaine</th></tr></thead>
            <tbody>{MP.PN_QUICK.map(([a, b, d]) => <tr key={a}><td><b>{a}</b></td><td>{b}</td><td>{d}</td></tr>)}</tbody>
          </table>
        </div>
        <p className="qhint" style={{ margin: '8px 0 0' }}>Sources : NF C 15-100 (isolement, terre, continuité), NF DTU 60.11 (débits de base), arrêté du 30 novembre 2005 (50 °C en salle de bain), notices fabricants.</p>
      </section>
    </>
  );
}
