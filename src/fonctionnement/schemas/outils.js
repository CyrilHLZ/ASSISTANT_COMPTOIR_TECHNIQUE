// Raccourcis pour écrire les schémas.
// 3D : B pavé, C cylindre, T tuyau ou câble, P plaque ; le dernier argument est une étiquette (texte) ou des options.
const opt = o => (typeof o === 'string' ? { l: o } : o || {});
export const B = (x, y, z, l, p, h, c, o) => ({ b: [x, y, z, l, p, h], c, ...opt(o) });
export const C = (x, y, z, r, h, c, o) => ({ cy: [x, y, z, r, h], c, ...opt(o) });
export const T = (pts, c, w = 5, o) => ({ t: pts, c, w, ...opt(o) });
export const P = (pts, c, o) => ({ p: pts, c, ...opt(o) });

// Câblage : E élément, F fil
export const E = (id, x, y, w, h, l, b, k) => ({ id, x, y, w, h, l, b, k });
export const Z = (id, x, y, w, h, l) => ({ id, x, y, w, h, l, k: 'zone' });
export const F = (d, a, t, o) => ({ d, a, t, ...opt(o) });

// Couleurs
export const K = {
  blanc: '#f1f3f5', gris: '#adb5bd', fonce: '#495057', noir: '#343a40', cuivre: '#b87333', laiton: '#c9a227',
  ph: '#8d5524', n: '#1c6fd1', pe: '#2f9e44', ec: '#e03131', ef: '#1c7ed6', dep: '#f76707', ret: '#4c6ef5',
  ev: '#868e96', gaz: '#e8b100', fl: '#b8622b', air: '#15aabf', vic: '#a9774a', mur: '#e9ecef', sol: '#dee2e6',
  vert: '#40c057', orange: '#f59f00', rouge: '#e03131', bleu: '#339af0', bois: '#c2a27a', verre: '#a5d8ff', alu: '#ced4da'
};

// Bornes d'un appareil modulaire : N et L en haut, N~ et L~ en bas
export const din = (w = 80, h = 60) => ({ N: [20, 0], L: [50, 0], 'N~': [20, h], 'L~': [50, h] });
// Module DIN en 3D (largeur en modules de 1,8)
export const module3d = (x, mods, c, l, o = {}) => [
  B(x, 0, 0, 1.8 * mods - 0.1, 6.5, 9, c || K.blanc, { l, ...o }),
  B(x + 0.9 * mods - 0.5, -0.5, 4.8, 1, 0.6, 1.6, K.noir)
];
export const rail = (x0, x1) => B(x0, 5.5, 3.6, x1 - x0, 1.2, 1.8, K.alu);
