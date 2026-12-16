import { B, C, T, P, E, F, K, din } from './outils.js';

// Éclairage et domotique
const plafond = P([[-2, -4, 8], [18, -4, 8], [18, 10, 8], [-2, 10, 8]], '#f1f3f5');

export default {
  led: {
    v3d: { pieces: [
      C(0, 0, 0, 3, 0.6, K.alu, { l: 'Dissipateur (alu)', la: [3.2, 0, 0.3] }),
      ...[[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2], [0, 0]].map(([x, y], i) => B(x - 0.4, y - 0.4, 0.6, 0.8, 0.8, 0.3, '#ffe066', i ? {} : { l: 'Puces LED', la: [0, 0, 1.2] })),
      C(0, 0, 0.9, 2.9, 0.3, K.blanc, { o: 0.35, l: 'Diffuseur', la: [-2.5, 0, 1.4] }),
      B(-2, -1, -3.2, 4, 2, 2, K.blanc, { l: 'Driver (alimentation)', la: [0, -1, -3.4] }),
      T([[0, 0, -1.2], [0, 0, 0]], K.dcp, 2.5, { f: true, l: 'Courant continu régulé', la: [1.6, 0, -0.6] }),
      T([[-1, 0, -5.5], [-1, 0, -3.2]], K.ph, 2.5, { f: true, l: '230 V', la: [-1, 0, -5.5] }),
      T([[1, 0, -5.5], [1, 0, -3.2]], K.n, 2.5)
    ] },
    cab: { titre: 'Spots LED avec variateur', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n10 A', din()),
      E('VA', 140, 120, 100, 50, 'Variateur\ncompatible LED', { L: [25, 0], S: [75, 50] }),
      ...[0, 1, 2].map(i => E('S' + i, 260 + i * 90, 230, 50, 50, 'Spot ' + (i + 1), { _l: [25, 0], _n: [25, 50] }, 'lampe'))
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'VA.L', 'ph', { m: 100 }),
      ...[0, 1, 2].map(i => F('VA.S', 'S' + i + '._l', 'rl', { m: 200 })),
      ...[0, 1, 2].map(i => F('DJ.N~', 'S' + i + '._n', 'n', { v: [[40, 320], [285 + i * 90, 320]] }))
    ], note: 'Spots notés « dimmable » et variateur avec une puissance minimale assez basse pour les LED. Sinon : scintillement ou bourdonnement.' }
  },

  detecteur: {
    v3d: { pieces: [
      plafond,
      C(8, 3, 7.4, 1.2, 0.6, K.blanc, { l: 'Détecteur infrarouge', la: [8, 3, 8.3] }),
      P([[8, 3, 7.3], [1, -4, 0.1], [15, -4, 0.1], [15, 9, 0.1], [1, 9, 0.1]], '#ffe066', { av: true, o: 0.22, l: 'Zone de détection', la: [12, 6, 0.2] }),
      C(3, 7, 7.6, 1, 0.4, '#fff3bf', { l: 'Éclairage', la: [3, 7, 8.1] }),
      B(7.5, -1, 0, 1, 1, 4.5, '#495057', { l: 'Personne qui passe', la: [8, -0.5, 4.8] }),
      T([[8, 3, 7.4], [3, 7, 7.6]], '#9c36b5', 2, { f: true })
    ] },
    cab: { titre: 'Détecteur à la place d\'un interrupteur', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n10 A', din()),
      E('DE', 150, 120, 130, 60, 'Détecteur\n(L, N, sortie)', { L: [30, 0], N: [65, 0], S: [100, 60] }),
      E('LA', 220, 230, 50, 50, 'Éclairage', { _l: [25, 0], _n: [0, 25] }, 'lampe')
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'DE.L', 'ph', { m: 100 }), F('DJ.N~', 'DE.N', 'n', { m: 108 }),
      F('DE.S', 'LA._l', 'rl', { m: 205 }), F('DJ.N~', 'LA._n', 'n', { v: [[40, 255]] })
    ], note: 'Les détecteurs « 3 fils » demandent un neutre dans la boîte. Les modèles « 2 fils » se posent sans neutre mais imposent une puissance minimale.' }
  },

  domotique: {
    v3d: { pieces: [
      P([[-2, 10, 0], [22, 10, 0], [22, 10, 10], [-2, 10, 10]], K.mur),
      B(9, 7, 3, 3, 2, 1.2, K.blanc, 'Box domotique'),
      B(0, 9, 4, 2, 0.6, 2, K.blanc, { l: 'Micromodule (volet)', la: [1, 9, 6.2] }),
      B(18, 9, 4, 2, 0.6, 2, K.blanc, { l: 'Micromodule (éclairage)', la: [19, 9, 6.2] }),
      B(4, 9, 8, 1.6, 0.6, 1.6, K.blanc, { l: 'Capteur (temp., ouverture)', la: [4.8, 9, 9.8] }),
      B(14, 9, 8, 2, 0.6, 1.6, K.blanc, { l: 'Thermostat connecté', la: [15, 9, 9.8] }),
      B(9.6, 2, 0, 1.4, 0.4, 2.6, '#343a40', { l: 'Téléphone, voix', la: [10.3, 2, 2.8] }),
      ...[[1, 9, 5], [19, 9, 5], [4.8, 9, 8.8], [15, 9, 8.8], [10.3, 2, 2]].map(p => T([[10.5, 8, 4.2], p], '#0ea5e9', 1.6, { d: true, f: true }))
    ] },
    cab: { titre: 'Une box domotique et ses équipements', el: [
      E('BX', 200, 120, 140, 70, 'Box domotique\n(Zigbee, Z-Wave, Wi-Fi)', { _a: [0, 20], _b: [0, 50], _c: [140, 20], _d: [140, 50], _e: [70, 0], _f: [70, 70] }),
      E('M1', 10, 70, 120, 46, 'Micromodule\nvolet', { _a: [120, 23] }),
      E('M2', 10, 170, 120, 46, 'Micromodule\néclairage', { _a: [120, 23] }),
      E('CA', 410, 70, 120, 46, 'Capteurs', { _a: [0, 23] }),
      E('TH', 410, 170, 120, 46, 'Thermostat', { _a: [0, 23] }),
      E('IN', 200, 20, 140, 46, 'Internet, appli', { _a: [70, 46] }),
      E('IT', 200, 250, 140, 46, 'Interrupteurs\nsans fil', { _a: [70, 0] })
    ], f: [
      F('M1._a', 'BX._a', 'bus', { h: true }), F('M2._a', 'BX._b', 'bus', { h: true }),
      F('CA._a', 'BX._c', 'bus', { h: true }), F('TH._a', 'BX._d', 'bus', { h: true }),
      F('IN._a', 'BX._e', 'bus'), F('IT._a', 'BX._f', 'bus')
    ], note: 'Un seul protocole pour tout, si possible (ou une box multi-protocole). Le micromodule se loge derrière l\'interrupteur existant : on garde l\'appareillage du client.' }
  },

  variateur: {
    v3d: { pieces: [
      P([[-2, 3, -3], [12, 3, -3], [12, 3, 10], [-2, 3, 10]], K.mur),
      B(0, 1.6, 2, 5, 1.4, 5, K.blanc, 'Variateur'),
      C(2.5, 1.5, 4.5, 1.2, 0.6, K.alu, { ax: 'y', l: 'Bouton rotatif', la: [2.5, 0.9, 5.8] }),
      T([[1, 2.4, 2], [1, 2.4, -2]], K.ph, 2.5, { f: true, l: 'Phase', la: [1, 2.4, -2] }),
      T([[4, 2.4, 7], [4, 2.4, 9], [9, 2.4, 9]], '#9c36b5', 2.5, { f: true, l: 'Vers les lampes', la: [7, 2.4, 9] }),
      C(10, 1, 8.4, 1.4, 1, '#ffe066', { o: 0.75, l: 'LED dimmable', la: [10, 1, 9.6] })
    ] },
    cab: { titre: 'Variateur en remplacement d\'un interrupteur', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n10 A', din()),
      E('VA', 150, 120, 120, 60, 'Variateur', { L: [30, 0], N: [70, 0], S: [100, 60] }),
      E('LA', 230, 230, 50, 50, 'LED', { _l: [25, 0], _n: [0, 25] }, 'lampe')
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'VA.L', 'ph', { m: 100 }), F('DJ.N~', 'VA.N', 'n', { m: 108, l: 'si modèle avec neutre' }),
      F('VA.S', 'LA._l', 'rl'), F('DJ.N~', 'LA._n', 'n', { v: [[40, 255]] })
    ], note: 'Sans neutre, le variateur passe un petit courant à travers les lampes : avec peu de LED, elles peuvent luire éteintes. Solution : modèle avec neutre ou compensateur.' }
  },

  voletroulant: {
    v3d: { pieces: [
      P([[-2, 2, -1], [16, 2, -1], [16, 2, 14], [-2, 2, 14]], K.mur),
      B(0, -0.5, 10, 14, 2.5, 2.6, K.blanc, { o: 0.35, l: 'Coffre', la: [7, 0.7, 12.8] }),
      C(0.5, 0.75, 11.3, 0.8, 13, K.alu, { ax: 'x', l: 'Axe d\'enroulement', la: [9, 0.75, 12.2] }),
      C(0.5, 0.75, 11.3, 0.6, 4, '#1971c2', { ax: 'x', l: 'Moteur tubulaire', la: [2.5, 0.75, 10.5] }),
      B(0.5, 0.4, 3, 13, 0.3, 7, '#dee2e6', { l: 'Tablier (lames)', la: [7, 0.4, 5] }),
      ...[3.7, 4.4, 5.1, 5.8, 6.5, 7.2, 7.9, 8.6, 9.3].map(z => T([[0.5, 0.35, z], [13.5, 0.35, z]], '#adb5bd', 1)),
      B(-0.4, 0.2, 0, 0.9, 0.8, 10, '#ced4da', { l: 'Coulisse', la: [0, 0.6, 1] }), B(13.5, 0.2, 0, 0.9, 0.8, 10, '#ced4da'),
      B(15, 1.6, 5, 1.2, 0.4, 2, K.blanc, { l: 'Inverseur', la: [15.6, 1.6, 7.2] }),
      T([[15.6, 1.8, 7], [15.6, 1.8, 11.3], [14, 1.8, 11.3]], K.ph, 2.5, { f: true })
    ] },
    cab: { titre: 'Volet roulant filaire avec inverseur', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n16 A', din()),
      E('IN', 150, 120, 120, 60, 'Inverseur\n(montée / descente)', { L: [30, 0], M: [40, 60], D: [90, 60] }),
      E('MO', 140, 250, 160, 70, 'Moteur tubulaire', { N: [20, 0], M: [60, 0], D: [100, 0], PE: [140, 0] }),
      E('BT', 340, 120, 80, 20, 'Terre', { _a: [40, 20] })
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'IN.L', 'ph', { m: 100 }),
      F('IN.M', 'MO.M', 'mt', { m: 215, l: 'montée' }), F('IN.D', 'MO.D', 'ds', { m: 230, l: 'descente' }),
      F('DJ.N~', 'MO.N', 'n', { v: [[40, 235], [160, 235]] }), F('BT._a', 'MO.PE', 'pe', { m: 200 })
    ], note: 'Fils du moteur : bleu = neutre, marron et noir = montée et descente (inverser s\'il va dans le mauvais sens), vert-jaune = terre. Un inverseur par volet : jamais deux moteurs en parallèle sans module de centralisation.' }
  }
};
