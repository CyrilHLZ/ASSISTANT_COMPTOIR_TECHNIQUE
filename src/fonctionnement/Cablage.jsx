import { useMemo, useState } from 'react';

// Schéma de câblage ou de raccordement en SVG.
//   el : [{ id, x, y, w, h, l (libellé, \n pour aller à la ligne), k, b:{ borne:[dx,dy] } }]
//        k : 'zone' (cadre pointillé), 'lampe', 'm' (moteur), 'r' (résistance), 'terre', 'bouton'
//   f  : [{ d:'id.borne' | [x,y], a:'id.borne' | [x,y], t:'ph', v:[[x,y],...], h:true, m:nombre, l }]
//        borne nommée « _x » : point sans nom ; « L~2 » : affiché « L »
//        sans v : tracé en Z (vertical d'abord, ou horizontal d'abord avec h) ; m fixe le palier
export const FILS = {
  ph: ['#8d5524', 'Phase (marron, rouge ou noir)'],
  n: ['#1c6fd1', 'Neutre (bleu)'],
  pe: ['#2f9e44', 'Terre (vert et jaune)'],
  na: ['#f08c00', 'Navette'],
  rl: ['#9c36b5', 'Retour lampe ou commande'],
  fp: ['#495057', 'Fil pilote'],
  bus: ['#0ea5e9', 'Bus, réseau ou données'],
  cmd: ['#212529', 'Commande basse tension'],
  dcp: ['#e03131', 'Continu + (rouge)'],
  dcm: ['#343a40', 'Continu − (noir)'],
  ec: ['#e03131', 'Eau chaude'],
  ef: ['#1c7ed6', 'Eau froide'],
  dep: ['#f76707', 'Départ chauffage'],
  ret: ['#4c6ef5', 'Retour chauffage'],
  ev: ['#868e96', 'Évacuation'],
  gaz: ['#e8b100', 'Gaz'],
  fl: ['#b8622b', 'Fluide frigorigène (cuivre)'],
  an: ['#15aabf', 'Air neuf'],
  av: ['#a9774a', 'Air vicié'],
  fum: ['#5c5f66', 'Fumées'],
  mi: ['#f08c00', 'Eau mitigée'],
  pl: ['#7950f2', 'Eau de pluie (non potable)'],
  at: ['#e8590c', 'Air neuf réchauffé'],
  mt: ['#8d5524', 'Montée (marron)'],
  ds: ['#343a40', 'Descente (noir)']
};
const EP = { mi: 4, pl: 4, at: 6, ev: 6, dep: 4, ret: 4, ec: 4, ef: 4, an: 6, av: 6, fum: 6, gaz: 3.5, fl: 3.5 };

function point(s, idx) {
  if (Array.isArray(s)) return s;
  const [id, b] = s.split('.');
  const e = idx[id];
  if (!e) return [0, 0];
  if (!b) return [e.x + e.w / 2, e.y + e.h / 2];
  const o = e.b?.[b];
  return o ? [e.x + o[0], e.y + o[1]] : [e.x + e.w / 2, e.y + e.h / 2];
}

function trace(f, idx) {
  const s = point(f.d, idx), e = point(f.a, idx);
  if (f.v) return [s, ...f.v, e];
  if (f.m === undefined && (s[0] === e[0] || s[1] === e[1])) return [s, e];
  if (f.h) { const m = f.m ?? (s[0] + e[0]) / 2; return [s, [m, s[1]], [m, e[1]], e]; }
  const m = f.m ?? (s[1] + e[1]) / 2;
  return [s, [s[0], m], [e[0], m], e];
}

function Element({ e }) {
  const { x, y, w, h, k } = e;
  const lignes = (e.l || '').split('\n');
  const cx = x + w / 2, cy = y + h / 2;
  const texte = (ty, cls = 'cabl') => lignes.map((t, i) => <text key={i} x={cx} y={ty + i * 13} textAnchor="middle" className={cls}>{t}</text>);
  if (k === 'zone') return <g><rect x={x} y={y} width={w} height={h} rx="10" className="cabzone" /><text x={x + w - 10} y={y + 16} textAnchor="end" className="cabzl">{e.l}</text></g>;
  if (k === 'terre') return <g className="cabsym"><line x1={cx} y1={y} x2={cx} y2={y + h * 0.45} /><line x1={x} y1={y + h * 0.45} x2={x + w} y2={y + h * 0.45} /><line x1={x + w * 0.18} y1={y + h * 0.7} x2={x + w * 0.82} y2={y + h * 0.7} /><line x1={x + w * 0.36} y1={y + h * 0.95} x2={x + w * 0.64} y2={y + h * 0.95} />{lignes.map((t, i) => t && <text key={i} x={x + w + 6} y={y + h * 0.6 + i * 13} className="cabl" textAnchor="start">{t}</text>)}</g>;
  if (k === 'lampe' || k === 'm') {
    const r = Math.min(w, h) / 2;
    return <g className="cabsym"><circle cx={cx} cy={cy} r={r} className="cabbox" />
      {k === 'lampe' ? <><line x1={cx - r * 0.7} y1={cy - r * 0.7} x2={cx + r * 0.7} y2={cy + r * 0.7} /><line x1={cx - r * 0.7} y1={cy + r * 0.7} x2={cx + r * 0.7} y2={cy - r * 0.7} /></> : <text x={cx} y={cy + 5} textAnchor="middle" className="cabm">M</text>}
      {lignes.map((t, i) => <text key={i} x={cx} y={y + h + 14 + i * 13} textAnchor="middle" className="cabl">{t}</text>)}
      <Bornes e={e} /></g>;
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" className="cabbox" />
      {k === 'r' && <polyline className="cabres" points={Array.from({ length: 9 }, (_, i) => `${x + w * 0.2 + i * w * 0.075},${cy + 12 + (i % 2 ? -6 : 6) * (i && i < 8 ? 1 : 0)}`).join(' ')} />}
      {texte(k === 'r' ? cy - 6 - (lignes.length - 1) * 6 : cy + 4 - (lignes.length - 1) * 6.5)}
      <Bornes e={e} />
    </g>
  );
}

function Bornes({ e }) {
  return Object.entries(e.b || {}).map(([n, [dx, dy]]) => {
    const px = e.x + dx, py = e.y + dy;
    let tx = px, ty = py, an = 'middle';
    if (dy <= 0) ty = py + 14; else if (dy >= e.h) ty = py - 6;
    else if (dx <= 0) { tx = px + 6; ty = py + 4; an = 'start'; } else { tx = px - 6; ty = py + 4; an = 'end'; }
    return <g key={n}><circle cx={px} cy={py} r="3.2" className="cabborne" />{!n.startsWith('_') && <text x={tx} y={ty} textAnchor={an} className="cabb">{n.split('~')[0]}</text>}</g>;
  });
}

export default function Cablage({ schema }) {
  const [anim, setAnim] = useState(true);
  const idx = useMemo(() => Object.fromEntries(schema.el.map(e => [e.id, e])), [schema]);
  const chemins = useMemo(() => schema.f.map(f => ({ ...f, pts: trace(f, idx) })), [schema, idx]);
  const bornes = useMemo(() => {
    const xs = [], ys = [];
    schema.el.forEach(e => { xs.push(e.x, e.x + e.w + (e.k === 'terre' && e.l ? 8 + Math.max(...e.l.split('\n').map(t => t.length)) * 7.4 : 0)); ys.push(e.y, e.y + e.h + (e.k === 'lampe' || e.k === 'm' ? 30 : 0)); });
    chemins.forEach(c => c.pts.forEach(([x, y]) => { xs.push(x); ys.push(y); }));
    return [Math.min(...xs) - 16, Math.min(...ys) - 16, Math.max(...xs) - Math.min(...xs) + 32, Math.max(...ys) - Math.min(...ys) + 32];
  }, [schema, chemins]);
  const types = [...new Set(schema.f.map(f => f.t))];
  const zones = schema.el.filter(e => e.k === 'zone'), autres = schema.el.filter(e => e.k !== 'zone');

  return (
    <figure className="cab">
      <div className="cabscroll">
        <svg viewBox={bornes.join(' ')} style={{ minWidth: Math.min(bornes[2], 400), maxWidth: bornes[2] * 1.25, margin: '0 auto' }} role="img" aria-label={schema.titre || 'Schéma de raccordement'}>
          {zones.map(e => <Element key={e.id} e={e} />)}
          {chemins.map((c, i) => {
            const [col] = FILS[c.t] || ['#888'];
            const pts = c.pts.map(p => p.join(',')).join(' ');
            const w = EP[c.t] || 2.6;
            return (
              <g key={i}>
                <polyline points={pts} fill="none" stroke={col} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />
                {c.t === 'pe' && <polyline points={pts} fill="none" stroke="#fcc419" strokeWidth={w} strokeDasharray="7 7" />}
                {anim && c.t !== 'pe' && <polyline points={pts} className="cabflux" strokeWidth={Math.max(1.2, w / 2.6)} />}
                {c.l && (() => { const [a, b] = [c.pts[Math.floor((c.pts.length - 1) / 2)], c.pts[Math.floor((c.pts.length - 1) / 2) + 1]]; return <text x={(a[0] + b[0]) / 2 + (a[0] === b[0] ? 6 : 0)} y={(a[1] + b[1]) / 2 - (a[1] === b[1] ? 6 : 0)} textAnchor={a[0] === b[0] ? 'start' : 'middle'} className="cabfl" style={{ fill: col }}>{c.l}</text>; })()}
              </g>
            );
          })}
          {autres.map(e => <Element key={e.id} e={e} />)}
        </svg>
      </div>
      <figcaption>
        <ul className="cableg">{types.map(t => <li key={t}><i style={{ background: t === 'pe' ? 'repeating-linear-gradient(90deg,#2f9e44 0 6px,#fcc419 6px 12px)' : (FILS[t] || ['#888'])[0] }} />{(FILS[t] || [, t])[1]}</li>)}</ul>
        <button type="button" className="ghost sm" aria-pressed={anim} onClick={() => setAnim(!anim)}>Animer</button>
      </figcaption>
      {schema.note && <p className="qhint cabnote">{schema.note}</p>}
    </figure>
  );
}
