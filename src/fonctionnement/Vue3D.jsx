import { useMemo, useRef, useState } from 'react';

// Petit moteur 3D en SVG (projection orthogonale, tri du plus loin au plus près).
// Une scène est une liste de pièces :
//   { b:[x,y,z,l,p,h] }       pavé (coin bas-gauche-avant, largeur x, profondeur y, hauteur z)
//   { cy:[x,y,z,r,h], ax }     cylindre (centre de la base, rayon, longueur ; axe z par défaut, ou 'x' / 'y')
//   { t:[[x,y,z],...], w }     tuyau ou câble (épaisseur en pixels) ; f:true = flux animé
//   { p:[[x,y,z],...] }        plaque de fond (mur, sol) : toujours dessinée derrière ; av:true pour la trier normalement
// Options communes : c (couleur), o (opacité), l (étiquette), la:[x,y,z] (point de l'étiquette)
const DEP = { a: -35, e: 28 };
const rad = d => d * Math.PI / 180;

function teinte(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// Faces d'un pavé
function faces(x, y, z, l, p, h) {
  const P = (a, b, c) => [x + a * l, y + b * p, z + c * h];
  return [
    [[P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], [0, -1, 0]],
    [[P(1, 1, 0), P(0, 1, 0), P(0, 1, 1), P(1, 1, 1)], [0, 1, 0]],
    [[P(0, 1, 0), P(0, 0, 0), P(0, 0, 1), P(0, 1, 1)], [-1, 0, 0]],
    [[P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)], [1, 0, 0]],
    [[P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], [0, 0, 1]],
    [[P(0, 1, 0), P(1, 1, 0), P(1, 0, 0), P(0, 0, 0)], [0, 0, -1]]
  ];
}

// Faces d'un cylindre (prisme à 18 côtés)
function cylindre(cx, cy, cz, r, h, ax = 'z') {
  const N = 18, out = [];
  const pt = (ang, t) => {
    const u = r * Math.cos(ang), v = r * Math.sin(ang);
    if (ax === 'x') return [cx + t, cy + u, cz + v];
    if (ax === 'y') return [cx + u, cy + t, cz + v];
    return [cx + u, cy + v, cz + t];
  };
  const nrm = ang => {
    const u = Math.cos(ang), v = Math.sin(ang);
    return ax === 'x' ? [0, u, v] : ax === 'y' ? [u, 0, v] : [u, v, 0];
  };
  const bas = [], haut = [];
  for (let i = 0; i < N; i++) {
    const a0 = 2 * Math.PI * i / N, a1 = 2 * Math.PI * (i + 1) / N;
    out.push([[pt(a0, 0), pt(a1, 0), pt(a1, h), pt(a0, h)], nrm((a0 + a1) / 2)]);
    bas.push(pt(a0, 0)); haut.push(pt(a0, h));
  }
  const axe = ax === 'x' ? [1, 0, 0] : ax === 'y' ? [0, 1, 0] : [0, 0, 1];
  out.push([haut, axe], [bas.slice().reverse(), axe.map(v => -v)]);
  return out;
}

export default function Vue3D({ scene, titre }) {
  const [vue, setVue] = useState(DEP);
  const [flux, setFlux] = useState(true);
  const drag = useRef(null);
  const W = 600, H = 430;

  // Centre et taille de la scène (fixes, pour que la rotation ne fasse pas « sauter » l'image)
  const cadre = useMemo(() => {
    const pts = [];
    for (const o of scene.pieces) {
      if (o.b) { const [x, y, z, l, p, h] = o.b; pts.push([x, y, z], [x + l, y + p, z + h]); }
      if (o.cy) { const [x, y, z, r, h] = o.cy; const ax = o.ax || 'z';
        pts.push([x - r, y - r, z - r], [x + r + (ax === 'x' ? h : 0), y + r + (ax === 'y' ? h : 0), z + r + (ax === 'z' ? h : 0)]); }
      if (o.t) pts.push(...o.t);
      if (o.p) pts.push(...o.p);
    }
    const mn = [0, 1, 2].map(i => Math.min(...pts.map(p => p[i]))), mx = [0, 1, 2].map(i => Math.max(...pts.map(p => p[i])));
    const c = mn.map((v, i) => (v + mx[i]) / 2);
    // Échelle calée sur la vue de départ (marge pour les étiquettes et la rotation)
    const ca = Math.cos(rad(DEP.a)), sa = Math.sin(rad(DEP.a)), ce = Math.cos(rad(DEP.e)), se = Math.sin(rad(DEP.e));
    const pr = pts.map(([x, y, z]) => { const X = x - c[0], Y = y - c[1]; return [X * ca - Y * sa, (X * sa + Y * ca) * se + (z - c[2]) * ce]; });
    const lx = Math.max(...pr.map(q => Math.abs(q[0]))) || 1, ly = Math.max(...pr.map(q => Math.abs(q[1]))) || 1;
    const r = Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1])));
    return { c, k: Math.min((W / 2 - 50) / Math.max(lx, r * 0.8), (H / 2 - 34) / ly) };
  }, [scene]);

  const rendu = useMemo(() => {
    const ca = Math.cos(rad(vue.a)), sa = Math.sin(rad(vue.a)), ce = Math.cos(rad(vue.e)), se = Math.sin(rad(vue.e));
    const [cx, cy, cz] = cadre.c, k = cadre.k;
    const rot = ([x, y, z]) => { const X = x - cx, Y = y - cy; return [X * ca - Y * sa, X * sa + Y * ca, z - cz]; };
    const proj = p => { const [X, Y, Z] = rot(p); return [W / 2 + X * k, H / 2 - (Y * se + Z * ce) * k, Y * ce - Z * se]; };
    const rotN = ([x, y, z]) => [x * ca - y * sa, x * sa + y * ca, z];
    const L = [-0.45, -0.55, 0.7];
    const items = [];
    scene.pieces.forEach((o, io) => {
      const c = o.c || '#9aa5b1', op = o.o ?? 1;
      let fs = null;
      if (o.b) fs = faces(...o.b);
      else if (o.cy) fs = cylindre(...o.cy, o.ax);
      else if (o.p) {
        const [a, b, d] = o.p;
        const u = b.map((v, i) => v - a[i]), v = d.map((x, i) => x - a[i]);
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const ln = Math.hypot(...n) || 1;
        fs = [[o.p, n.map(x => x / ln), true]];
      }
      if (fs) {
        // Pièce opaque : triée comme un tout (profondeur de son centre) ; pièce transparente : face par face
        const tous = fs.flatMap(f => f[0]).map(proj);
        const centre = tous.reduce((s, q) => s + q[2], 0) / tous.length;
        for (const [poly, n, double] of fs) {
          const N = rotN(n);
          const vis = N[1] * ce - N[2] * se;
          if (vis > 0.001 && !double && op === 1) continue;
          const pp = poly.map(proj);
          const d = pp.reduce((s, q) => s + q[2], 0) / pp.length;
          const dot = N[0] * L[0] + N[1] * L[1] + N[2] * L[2];
          const nl = double ? Math.abs(dot) : Math.max(0, dot);
          items.push({ d: o.p && !o.av ? 1e9 : op < 1 ? d + (vis > 0 ? 0.5 : 0) : centre + d * 1e-4, k: 'f', pts: pp, fill: teinte(c, 0.62 + 0.5 * nl), op: op < 1 ? op * 0.55 : op, io });
        }
      }
      if (o.t) {
        for (let i = 0; i < o.t.length - 1; i++) {
          const a = proj(o.t[i]), b = proj(o.t[i + 1]);
          items.push({ d: (a[2] + b[2]) / 2 - 0.01, k: 't', a, b, c, w: o.w || 5, f: o.f, op, io, dash: o.d });
        }
      }
    });
    items.sort((x, y) => y.d - x.d);
    const etiq = scene.pieces.filter(o => o.l).map((o, i) => {
      let at = o.la;
      if (!at) {
        if (o.b) { const [x, y, z, l, p, h] = o.b; at = [x + l / 2, y + p / 2, z + h]; }
        else if (o.cy) { const [x, y, z, r, h] = o.cy; const ax = o.ax || 'z'; at = ax === 'z' ? [x, y, z + h] : ax === 'x' ? [x + h / 2, y, z + r] : [x, y + h / 2, z + r]; }
        else if (o.t) at = o.t[Math.floor(o.t.length / 2)];
        else if (o.p) at = o.p.reduce((s, q) => s.map((v, j) => v + q[j] / o.p.length), [0, 0, 0]);
      }
      const [x, y] = proj(at);
      return { x, y, tx: x, ty: y - 8, l: o.l, i, lw: o.l.length * 7.4 + 6 };
    });
    // Écarte les étiquettes qui se chevauchent
    for (let n = 0; n < 40; n++) {
      let bouge = false;
      for (let i = 0; i < etiq.length; i++) for (let j = i + 1; j < etiq.length; j++) {
        const A = etiq[i], Bq = etiq[j];
        const dx = Math.abs(A.tx - Bq.tx), dy = A.ty - Bq.ty;
        if (dx < (A.lw + Bq.lw) / 2 && Math.abs(dy) < 17) {
          const d = (17 - Math.abs(dy)) / 2 + 0.5, s = dy < 0 || (dy === 0 && i < j) ? -1 : 1;
          A.ty += s * d; Bq.ty -= s * d; bouge = true;
        }
      }
      if (!bouge) break;
    }
    etiq.forEach(e => { e.ty = Math.max(16, Math.min(H - 6, e.ty)); e.tx = Math.max(e.lw / 2 + 2, Math.min(W - e.lw / 2 - 2, e.tx)); });
    return { items, etiq };
  }, [scene, vue, cadre]);

  const bas = e => { drag.current = { x: e.clientX, y: e.clientY, v: vue, souris: e.pointerType === 'mouse' }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const bouge = e => {
    const g = drag.current; if (!g) return;
    const a = g.v.a + (e.clientX - g.x) * 0.5;
    const el = g.souris ? Math.max(5, Math.min(85, g.v.e + (e.clientY - g.y) * 0.4)) : g.v.e;
    setVue({ a, e: el });
  };
  const haut = () => { drag.current = null; };
  const clavier = e => {
    const m = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key];
    if (!m) return;
    e.preventDefault();
    setVue(v => ({ a: v.a + m[0], e: Math.max(5, Math.min(85, v.e + m[1])) }));
  };

  return (
    <figure className="v3d">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={titre ? `Vue 3D : ${titre}` : 'Vue 3D'} tabIndex={0}
        onPointerDown={bas} onPointerMove={bouge} onPointerUp={haut} onPointerCancel={haut} onKeyDown={clavier}>
        <ellipse cx={W / 2} cy={H - 26} rx={W * 0.36} ry={14} className="v3dsol" />
        {rendu.items.map((it, i) => it.k === 'f'
          ? <polygon key={i} points={it.pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')} fill={it.fill} fillOpacity={it.op} stroke="#000" strokeOpacity={0.18 * it.op} strokeWidth="0.7" strokeLinejoin="round" />
          : <g key={i} opacity={it.op}>
              <line x1={it.a[0]} y1={it.a[1]} x2={it.b[0]} y2={it.b[1]} stroke={teinte(it.c, 0.6)} strokeWidth={it.w + 2} strokeLinecap="round" strokeDasharray={it.dash ? '6 6' : undefined} />
              <line x1={it.a[0]} y1={it.a[1]} x2={it.b[0]} y2={it.b[1]} stroke={it.c} strokeWidth={it.w} strokeLinecap="round" strokeDasharray={it.dash ? '6 6' : undefined} />
              {it.f && flux && <line className="v3dflux" x1={it.a[0]} y1={it.a[1]} x2={it.b[0]} y2={it.b[1]} strokeWidth={Math.max(1.5, it.w / 2.5)} />}
            </g>)}
        {rendu.etiq.map(e => (
          <g key={e.i} className="v3detq">
            <circle cx={e.x} cy={e.y} r="2.6" />
            {Math.hypot(e.tx - e.x, e.ty + 4 - e.y) > 14 && <line x1={e.x} y1={e.y} x2={e.tx} y2={e.ty + (e.ty < e.y ? 3 : -12)} />}
            <text x={e.tx} y={e.ty} textAnchor="middle">{e.l}</text>
          </g>
        ))}
      </svg>
      <figcaption>
        <span>Glisse pour tourner la vue{scene.note ? ' · ' + scene.note : ''}</span>
        <span className="v3dbtn">
          <button type="button" className="ghost sm" onClick={() => setVue(v => ({ ...v, a: v.a - 45 }))} aria-label="Tourner à gauche">⟲</button>
          <button type="button" className="ghost sm" onClick={() => setVue(v => ({ ...v, a: v.a + 45 }))} aria-label="Tourner à droite">⟳</button>
          <button type="button" className="ghost sm" onClick={() => setVue(DEP)}>Vue de départ</button>
          <button type="button" className="ghost sm" aria-pressed={flux} onClick={() => setFlux(!flux)}>Flux</button>
        </span>
      </figcaption>
    </figure>
  );
}
