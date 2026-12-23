import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../moteur/trois.js';
import Icone from '../components/Icone.jsx';
import Html from '../components/Html.jsx';
import Saisie, { useVue3D } from '../components/Saisie.jsx';
import { M } from '../moteur/index.js';
import * as MP from '../moteur/moteur-pages.js';
import { useStore } from '../store.jsx';
import { copier } from '../outils.js';

const TYPE = { A: 'tA', AC: 'tAC', F: 'tF', B: 'tB' };

function Choix({ t, k, label, options, changer }) {
  return (
    <div className="tbq"><span className="tbl">{label}</span>
      <div className="chips">{options.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={String(t[k]) === String(v)} onClick={() => changer(k, v)}>{l}</button>)}</div>
    </div>
  );
}

function Nombre({ t, k, label, pas = 1, unite = '', changer, lecture }) {
  return (
    <label className="qf" htmlFor={'tb-' + k}><span>{label}{lecture ? ' · total des pièces' : ''}</span>
      <span className="nwrap">
        {lecture ? <input type="number" value={t[k]} readOnly tabIndex={-1} className="ro" aria-label={label} />
          : <Saisie id={'tb-' + k} step={pas} valeur={t[k]} valider={v => changer(k, Math.round(v))} />}
        {unite && <em>{unite}</em>}
      </span>
    </label>
  );
}

/* ---------- Pièces du logement (points lumineux, prises, RJ45) ---------- */
function Pieces({ t, maj }) {
  const R = t.rooms, T = MP.tbRoomTotals(R), soc = T.prS + 2 * T.prD + 3 * T.prT;
  const piece = (i, k, v) => maj(tb => { const r = tb.rooms[i]; r[k] = v; if (k === 'n') r.type = MP.tbRoomType(v); });
  return (
    <section className="card">
      <div className="cardhead"><h2 className="cardtitle">Pièces du logement</h2>
        <div className="headact">
          <button type="button" className="ghost sm" onClick={() => maj(tb => { tb.rooms = MP.tbApplyNorm(tb.rooms); })}>Mettre aux minimums NF C 15-100</button>
          <button type="button" className="ghost sm" onClick={() => maj(tb => { tb.rooms = MP.tbRoomsFromHouse(); })}>Reprendre les pièces du Schéma 3D</button>
          <button type="button" className="ghost sm" onClick={() => maj(tb => { tb.rooms.push({ n: `Pièce ${tb.rooms.length + 1}`, area: 10, ecl: 1, prS: 3, prD: 0, prT: 0, pt: 0 }); })}>+ Ajouter une pièce</button>
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="rtable tbrt">
          <thead><tr><th>Pièce</th>{MP.TBR_COLS.map(([k, l]) => <th key={k} className="num">{l}</th>)}<th>NF C 15-100</th><th /></tr></thead>
          <tbody>{R.map((r, i) => {
            const manque = MP.tbNormCheck(r);
            return (
              <tr key={i}>
                <td><Saisie type="text" valeur={r.n} valider={v => piece(i, 'n', v)} aria-label="Nom de la pièce" /></td>
                {MP.TBR_COLS.map(([k, l]) => <td key={k} className="num"><Saisie step="1" valeur={+r[k] || 0} valider={v => piece(i, k, Math.round(v))} aria-label={`${l} — ${r.n}`} /></td>)}
                <td>{manque.length ? <span className="nfbad">min. {manque.join(' · ')}</span> : <span className="nfok">✓ conforme</span>}</td>
                <td><button type="button" className="iconbtn" aria-label={'Supprimer ' + r.n} onClick={() => maj(tb => { tb.rooms.splice(i, 1); })}><Icone nom="x" /></button></td>
              </tr>
            );
          })}</tbody>
          <tfoot><tr className="tot"><td>Total · {R.length} pièce{R.length > 1 ? 's' : ''}</td>{MP.TBR_COLS.map(([k]) => <td key={k} className="num">{T[k]}</td>)}<td /><td /></tr></tfoot>
        </table>
      </div>
      <p className="qhint" style={{ margin: 0 }}>Ces totaux alimentent le calcul du tableau : {T.ecl} points lumineux, {soc} socles de prises (double = 2, triple = 3), {T.pt} prises de plan de travail, {T.rj} prises RJ45{T.area ? `, ${T.area} m²` : ''}.</p>
    </section>
  );
}

function Vue({ id, cle, monter, demonter, className, children }) {
  const ref = useRef(null);
  useVue3D(ref, cle, monter, demonter);
  return <div className="rx-3d"><div ref={ref} id={id} className={className} />{children}</div>;
}

/* ---------- Maquette 3D et plan 2D des pièces ---------- */
function PlanPieces({ t, sombre }) {
  const [vue, setVue] = useState('3d');
  const bad = t.rooms.filter(r => MP.tbNormCheck(r).length).length;
  return (
    <section className="card">
      <div className="cardhead"><h2 className="cardtitle">Maquette et plan des pièces</h2>
        <div className="seg" role="group" aria-label="Vue">{[['3d', 'Maquette 3D'], ['2d', 'Plan 2D']].map(([k, l]) => <button key={k} type="button" aria-pressed={vue === k} onClick={() => setVue(k)}>{l}</button>)}</div>
      </div>
      <p className="qhint" style={{ margin: 0 }}>
        <i className="lgd" style={{ background: '#ffc400' }} />Point lumineux (PL) <i className="lgd" style={{ background: '#2979ff' }} />Prise (PC) <i className="lgd" style={{ background: '#ff6d00' }} />Plan de travail <i className="lgd" style={{ background: '#00a05a', borderRadius: 2 }} />RJ45 ·{' '}
        {bad ? <b style={{ color: 'var(--danger)' }}>{bad} pièce{bad > 1 ? 's' : ''} sous le minimum (contour rouge)</b> : <b style={{ color: 'var(--ok)' }}>toutes les pièces au minimum NF C 15-100</b>}
        {' · '}{vue === '3d' ? 'glisser pour tourner, clic sur une pièce pour le détail' : 'vue de dessus, échelle en bas'}
      </p>
      {vue === '3d'
        ? <Vue id="tbp3d" className="tb3d tbp" cle={JSON.stringify(t.rooms) + sombre} monter={b => { b.replaceChildren(); MP.tbPlan3D(t); }} demonter={MP.tbpDispose} />
        : <Html className="tbuni" html={MP.tbPlan2D(t)} />}
    </section>
  );
}

/* ---------- Tableau en 3D et schéma unifilaire ---------- */
function VueTableau({ B, t, sombre }) {
  const [vue, setVue] = useState('3d');
  return (
    <section className="card">
      <div className="cardhead"><h2 className="cardtitle">Tableau en 3D et schéma 2D</h2>
        <div className="seg" role="group" aria-label="Vue">{[['3d', 'Tableau 3D'], ['2d', 'Schéma unifilaire 2D']].map(([k, l]) => <button key={k} type="button" aria-pressed={vue === k} onClick={() => setVue(k)}>{l}</button>)}</div>
      </div>
      {vue === '3d' ? <>
        <Vue id="tb3d" className="tb3d" cle={JSON.stringify(B.rows) + sombre} monter={b => { b.replaceChildren(); MP.tb3D(B, t); }} demonter={MP.tbDispose}>
          <div className="p3info" id="tbinfo" hidden />
        </Vue>
        <p className="qhint" style={{ margin: 0 }}>Glisser pour tourner · molette pour zoomer · clic sur un module pour son détail. Le bandeau de repérage reprend les circuits.</p>
      </> : <>
        <Html className="tbuni" html={MP.tbUnifilaire(B, t)} />
        <p className="qhint" style={{ margin: 0 }}>Schéma de principe : AGCP → différentiels 30 mA → disjoncteurs divisionnaires, avec calibres et sections.</p>
      </>}
    </section>
  );
}

/** Créateur de tableau électrique : équipements et pièces → circuits, différentiels, rangées, nomenclature (NF C 15-100) */
export default function Tableau() {
  const { rafraichir, dispatch, prefs } = useStore();
  const [message, setMessage] = useState(null);
  const t = MP.tbConf(), B = MP.tbBuild(t), N = MP.tbNomenclature(t, B);
  const maj = f => { f(MP.tbConf()); rafraichir(); };
  const changer = (k, v) => maj(tb => { tb[k] = /^\d+$/.test(String(v)) ? +v : v; if (k === 'phase') tb.kva = v === 'tri' ? 12 : 9; });
  const pieces = t.rooms && t.rooms.length > 0;
  const lecture = pieces;
  const kva = t.phase === 'tri' ? [6, 9, 12, 15, 18, 24, 30, 36] : [6, 9, 12, 15, 18];
  const ouiNon = [['oui', 'Oui'], ['non', 'Non']];
  const P = { t, changer };

  const alertes = [];
  if (t.pacAA + t.pacAE > 0) alertes.push('PAC : calibre et section selon la notice (intensité maximale) ; type F recommandé par la norme 2024.');
  if (t.irve === 'borne') alertes.push('Borne au-delà de 3,7 kW : installateur qualifié IRVE ; différentiel dédié type B, ou type A / F si la borne intègre la détection 6 mA DC (notice).');
  if (t.phase === 'tri') alertes.push('Triphasé : répartir les circuits sur les 3 phases ; différentiels et disjoncteurs des circuits triphasés en 4 pôles.');
  if (B.rows.length > B.groups.length + (B.aux.length ? 1 : 0)) alertes.push(`${B.rows.length} rangées conseillées pour ${t.surface} m² (repère courant : 2 rangées sous 35 m², 3 jusqu'à 100 m², 4 au-delà).`);
  const reserve = Math.round(B.free / B.cap * 100);
  const titre = `Tableau électrique — ${B.rows.length} rangées, ${B.circ.length} circuits, ${B.groups.length} différentiels`;

  const ajouter = () => {
    dispatch({ type: 'ajouterBloc', bloc: { fiche: 'prot', famille: 'elec', titre, piece: 'Tableau', outil: 1, lignes: N.map(l => ({ nom: l.name, qte: l.qty, unite: l.u })) } });
    setMessage('ajoute');
  };
  const copie = async () => {
    await copier([titre, '', ...B.groups.map(g => `ID ${g.cal} A type ${g.label} : ` + g.circuits.map(c => `${c.lab} ${c.cal} A`).join(', ')), '', 'Nomenclature :', ...N.map(l => `- ${l.qty === '' ? '?' : l.qty} ${l.u}  ${l.name}`)].join('\n'));
    setMessage('copie');
  };

  return (
    <>
      <div className="cphead">
        <div><h1>Créer un tableau électrique</h1><p className="qhint" style={{ margin: 0 }}>Coche les équipements et les quantités : le tableau se compose selon la NF C 15-100.</p></div>
        <button type="button" className="ghost sm" style={{ marginLeft: 'auto' }} onClick={() => { M.state.tb = {}; rafraichir(); }}>Réinitialiser</button>
      </div>
      <Pieces t={t} maj={maj} />
      {pieces && <PlanPieces t={t} sombre={prefs.sombre} />}
      <div className="tbgrid">
        <div className="tbconf">
          <section className="card"><h2 className="cardtitle">Logement et alimentation</h2>
            <div className="qfields"><Nombre {...P} k="surface" label="Surface du logement" pas={5} unite="m²" lecture={lecture && MP.tbRoomTotals(t.rooms).area > 0} /></div>
            <Choix {...P} k="phase" label="Alimentation" options={[['mono', 'Monophasé'], ['tri', 'Triphasé']]} />
            <Choix {...P} k="kva" label="Abonnement (kVA)" options={kva.map(x => [x, String(x)])} />
            <Choix {...P} k="hc" label="Heures creuses (chauffe-eau)" options={ouiNon} />
            <Choix {...P} k="paraf" label="Parafoudre" options={ouiNon} />
            <Choix {...P} k="delest" label="Délestage" options={ouiNon} />
            <Choix {...P} k="com" label="Coffret de communication (GTL)" options={ouiNon} />
            <Choix {...P} k="pcmod" label="2 prises 2P+T 16 A de la GTL" options={[['tableau', 'Prises modulaires au tableau'], ['coffret', 'Dans le coffret de communication']]} />
            <p className="qhint" style={{ margin: 0 }}>NF C 15-100 : au moins 2 prises 2P+T 16 A dans la GTL pour la box et les équipements de communication, sur un circuit dédié.</p>
          </section>
          <section className="card"><h2 className="cardtitle">Éclairage</h2>
            <div className="qfields"><Nombre {...P} k="ecl" label="Points lumineux" lecture={lecture} /><Nombre {...P} k="tele" label="Télérupteurs" /></div>
            <p className="qhint" style={{ margin: 0 }}>8 points maximum par circuit ; au moins 2 circuits d'éclairage au-delà de 35 m².</p>
          </section>
          <section className="card"><h2 className="cardtitle">Prises</h2>
            <div className="qfields">
              <Nombre {...P} k="prS" label="Simples" lecture={lecture} /><Nombre {...P} k="prD" label="Doubles" lecture={lecture} />
              <Nombre {...P} k="prT" label="Triples" lecture={lecture} /><Nombre {...P} k="cuisine" label="Prises plan de travail cuisine" lecture={lecture} />
            </div>
            <Choix {...P} k="prSec" label="Section des circuits prises" options={[['25', '2,5 mm² · 20 A (12 socles)'], ['15', '1,5 mm² · 16 A (8 socles)']]} />
            <p className="qhint" style={{ margin: 0 }}>{B.soc} socles hors cuisine (double = 2, triple = 3) ; cuisine : circuit dédié de 6 prises maximum.</p>
          </section>
          <section className="card"><h2 className="cardtitle">Circuits spécialisés (nombre)</h2>
            <div className="specgrid">
              {[['ll', 'Lave-linge'], ['lv', 'Lave-vaisselle'], ['sl', 'Sèche-linge'], ['four', 'Four'], ['plaque', 'Plaque de cuisson'], ['congel', 'Congélateur'], ['ce', 'Chauffe-eau'], ['vmc', 'VMC'], ['volets', 'Circuits volets roulants'], ['ext', 'Circuits extérieurs']]
                .map(([k, l]) => <label key={k} className="spec1" htmlFor={'tb-' + k}><span>{l}</span><Saisie id={'tb-' + k} step="1" valeur={t[k]} valider={v => changer(k, Math.round(v))} /></label>)}
            </div>
          </section>
          <section className="card"><h2 className="cardtitle">Chauffage, climatisation, véhicule</h2>
            <div className="qfields"><Nombre {...P} k="chauf" label="Chauffage électrique (puissance totale)" pas={100} unite="W" /><Nombre {...P} k="plancher" label="Plancher chauffant électrique" pas={100} unite="W" /></div>
            <div className="qfields">
              <Nombre {...P} k="pacAA" label="PAC air/air (unités)" /><Nombre {...P} k="pacAAcal" label="Calibre PAC air/air" unite="A" />
              <Nombre {...P} k="pacAE" label="PAC air/eau" /><Nombre {...P} k="pacAEcal" label="Calibre PAC air/eau" unite="A" />
            </div>
            <Choix {...P} k="irve" label="Recharge véhicule électrique" options={[['non', 'Aucune'], ['prise', 'Prise renforcée 3,7 kW'], ['borne', 'Borne 7,4 kW']]} />
          </section>
        </div>

        <div className="tbres">
          <section className="card">
            <div className="kpis">
              <div><b>{B.circ.length}</b><span>circuits</span></div><div><b>{B.groups.length}</b><span>différentiels</span></div>
              <div><b>{B.rows.length}</b><span>rangées de 13</span></div>
              <div className={reserve >= 20 ? 'okk' : 'bad'}><b>{reserve} %</b><span>réserve ({B.free} mod.)</span></div>
            </div>
            <div className="coffret" aria-label="Schéma du coffret">
              <div className="crow head"><span className="rnum">AGCP</span><div className="agcp">Disjoncteur de branchement {B.agcp} A ({t.kva} kVA {t.phase === 'tri' ? 'tri' : 'mono'}) → câble {MP.liaisonSec(t)} mm² → {B.groups.length > 1 ? 'répartiteur → ' : ''}différentiels</div></div>
              {B.rows.map((r, i) => {
                const u = r.reduce((s, x) => s + x.m, 0);
                return (
                  <div className="crow" key={i}><span className="rnum">R{i + 1}</span>
                    <div className="slots">
                      {r.map((x, j) => <div key={j} className={`mod ${x.k}${x.k === 'id' ? ' ' + TYPE[x.type] : ''}`} style={{ flex: x.m }} title={x.full || x.lab + ' ' + x.sub}><b>{x.lab}</b><small>{x.sub}</small></div>)}
                      {u < 13 && <div className="mod free" style={{ flex: 13 - u }}><small>{13 - u} libre{13 - u > 1 ? 's' : ''}</small></div>}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="legend"><span className="idtag tA">Type A</span><span className="idtag tAC">Type AC</span><span className="idtag tF">Type F</span><span className="idtag tB">Type B</span><span className="mod free mini">libre</span></div>
            {alertes.map(a => <div className="alert" key={a}><Icone nom="alert" /><span>{a}</span></div>)}
          </section>
          <VueTableau B={B} t={t} sombre={prefs.sombre} />
          <section className="card"><h2 className="cardtitle">Circuits et différentiels</h2>
            <div style={{ overflowX: 'auto' }}>
              <table className="rtable">
                <thead><tr><th>Différentiel</th><th>Circuit</th><th className="num">Section</th><th className="num">Disj.</th></tr></thead>
                <tbody>{B.groups.map((g, gi) => g.circuits.map((c, ci) => (
                  <tr key={gi + '-' + ci}>
                    {ci === 0 && <td rowSpan={g.circuits.length} className="idcell"><span className={'idtag ' + TYPE[g.label]}>ID {g.cal} A · {g.label}</span><small>aval {g.aval.toLocaleString('fr-FR')} A</small></td>}
                    <td>{c.lab}</td><td className="num">{c.sec} mm²</td><td className="num">{c.cal} A</td>
                  </tr>
                )))}</tbody>
              </table>
            </div>
            <ul className="list qhint">
              <li>Au moins 2 différentiels 30 mA, dont 1 de type A ; 8 circuits maximum par différentiel.</li>
              <li>Type A obligatoire : plaque de cuisson, lave-linge, recharge VE (type B, ou A / F si la borne détecte le courant continu 6 mA).</li>
              <li>Type F recommandé : PAC, congélateur (variateurs de vitesse).</li>
              <li>Calibre des différentiels par la règle de l'aval : 1 × (chauffage, chauffe-eau, VE) + 0,5 × (autres) ≤ 40 A → 40 A, sinon 63 A. Règle de l'amont possible : calibre ≥ {B.agcp} A (disjoncteur d'abonné).</li>
              <li>Réserve d'au moins 20 % de modules, répartie sur les rangées ; liaisons par barres de pontage.</li>
            </ul>
          </section>
          <section className="card"><h2 className="cardtitle">Nomenclature du tableau</h2>
            <table className="rtable">
              <thead><tr><th>Désignation</th><th className="num">Qté</th><th>Unité</th></tr></thead>
              <tbody>{N.map((l, i) => <tr key={i}><td>{l.name}</td><td className="num">{l.qty === '' ? 'à mesurer' : l.qty}</td><td>{l.u}</td></tr>)}</tbody>
            </table>
            <div className="actions">
              <button type="button" className="btn" onClick={ajouter}><Icone nom="box" />Ajouter au récapitulatif</button>
              <button type="button" className="btn sec" onClick={copie}><Icone nom="copy" />Copier</button>
              <span className="toast" aria-live="polite">{message === 'ajoute' ? <>Ajouté. <Link to="/recap">Voir le récapitulatif</Link></> : message === 'copie' ? 'Copié.' : ''}</span>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
