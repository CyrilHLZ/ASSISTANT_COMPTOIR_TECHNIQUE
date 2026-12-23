import { SYMBOLE } from './symboles.js';

/** Dessin d'un symbole de schéma électrique (voir symboles.js). titre : texte lu par les lecteurs d'écran, sinon décoratif. */
export default function Symbole({ id, titre }) {
  const s = SYMBOLE[id];
  if (!s) return null;
  return (
    <svg className="qzsvg" viewBox="-4 -4 88 68" role={titre ? 'img' : undefined} aria-label={titre} aria-hidden={titre ? undefined : true}
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {s.d.map(([f, ...a], k) => {
        if (f === 'l') return <line key={k} x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]} />;
        if (f === 'g') return <line key={k} x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]} strokeWidth="6" strokeLinecap="butt" />;
        if (f === 'd') return <line key={k} x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]} strokeDasharray="3 3" strokeWidth="1.8" />;
        if (f === 'c') return <circle key={k} cx={a[0]} cy={a[1]} r={a[2]} />;
        if (f === 'r') return <rect key={k} x={a[0]} y={a[1]} width={a[2]} height={a[3]} />;
        if (f === 'p') return <path key={k} d={a[0]} />;
        if (f === 't') return <text key={k} x={a[0]} y={a[1]} fill="currentColor" stroke="none" fontSize="14" fontWeight="700" textAnchor="middle">{a[2]}</text>;
        return null;
      })}
    </svg>
  );
}
