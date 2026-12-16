import { B, C, T, P, E, F, K, din } from './outils.js';

// Photovoltaïque
const toit = [P([[-2, -1, 6], [22, -1, 6], [22, 9, 12], [-2, 9, 12]], '#c92a2a', { o: 0.55 })];
// Panneau incliné sur le toit (pente 6/10)
const panneau = (x, l, o) => {
  const z0 = 6.4, dy = 8, dz = 4.8;
  return [
    P([[x, 0, z0], [x + l, 0, z0], [x + l, dy, z0 + dz], [x, dy, z0 + dz]], '#1c3d6e', { av: true, ...o }),
    ...[0.33, 0.66].map(k => T([[x, dy * k, z0 + dz * k + 0.05], [x + l, dy * k, z0 + dz * k + 0.05]], '#adb5bd', 1))
  ];
};

export default {
  panneau: {
    v3d: { pieces: [
      ...toit,
      ...panneau(0, 5.5, { l: 'Panneau', la: [2.7, 4, 9] }), ...panneau(6, 5.5), ...panneau(12, 5.5),
      T([[5.5, 4, 8.8], [6, 4, 8.8]], K.dcp, 2.5), T([[11.5, 4, 8.8], [12, 4, 8.8]], K.dcp, 2.5, { l: 'Connecteurs MC4', la: [11.8, 4, 9.6] }),
      T([[17.5, 2, 7.6], [20, 2, 7], [20, -3, 2], [20, -3, -2]], K.dcp, 3, { f: true, l: 'Courant continu vers l\'onduleur', la: [20, -3, 1] }),
      T([[0, 2, 7.6], [-1, 2, 7], [-1, -3, 2], [-1, -3, -2]], K.dcm, 3)
    ], note: 'les panneaux sont en série' },
    cab: { titre: 'Panneaux en série (une chaîne)', el: [
      E('P1', 20, 40, 90, 60, 'Panneau 1', { '+': [75, 60], '−': [15, 60] }),
      E('P2', 150, 40, 90, 60, 'Panneau 2', { '+': [75, 60], '−': [15, 60] }),
      E('P3', 280, 40, 90, 60, 'Panneau 3', { '+': [75, 60], '−': [15, 60] }),
      E('ON', 140, 170, 120, 60, 'Onduleur\n(entrée DC)', { '+': [90, 0], '−': [30, 0] })
    ], f: [
      F('P1.+', 'P2.−', 'dcp', { m: 118 }), F('P2.+', 'P3.−', 'dcp', { m: 118 }),
      F('P3.+', 'ON.+', 'dcp', { v: [[355, 140], [230, 140]] }), F('P1.−', 'ON.−', 'dcm', { v: [[35, 140], [170, 140]] })
    ], note: 'En série, les tensions s\'additionnent : une chaîne monte à plusieurs centaines de volts en continu. Connecteurs de même marque, jamais débranchés en charge.' }
  },

  onduleur: {
    v3d: { pieces: [
      P([[-3, 3, -6], [16, 3, -6], [16, 3, 12], [-3, 3, 12]], K.mur),
      B(0, 0.5, 2, 7, 2.5, 8, K.blanc, 'Onduleur'),
      B(1, 0.4, 7, 5, 0.2, 2, '#212529', { l: 'Écran et supervision', la: [3.5, 0.4, 6.6] }),
      B(-0.5, 0.4, 3, 0.5, 2, 4, '#868e96', { l: 'Ailettes de refroidissement', la: [-0.3, 1, 2.4] }),
      T([[2, 1.5, 2], [2, 1.5, -4]], K.dcp, 3, { f: true, l: 'Entrée DC (panneaux)', la: [2, 1.5, -4] }),
      T([[3, 1.5, 2], [3, 1.5, -4]], K.dcm, 3),
      B(9, 0.5, 4, 5, 2, 5, K.blanc, 'Coffret AC (protections)'),
      T([[5.5, 1.5, 2], [5.5, 1.5, 0], [11.5, 1.5, 0], [11.5, 1.5, 4]], K.ph, 3, { f: true, l: 'Sortie 230 V', la: [8.5, 1.5, 0] }),
      T([[11.5, 1.5, 9], [11.5, 1.5, 12]], K.ph, 3, { f: true, l: 'Vers le tableau', la: [11.5, 1.5, 12] })
    ] },
    cab: { titre: 'De la toiture au tableau', el: [
      E('PV', 10, 20, 120, 50, 'Panneaux', { '+': [90, 50], '−': [30, 50] }),
      E('CD', 10, 120, 120, 50, 'Coffret DC\n(sectionneur)', { '+': [90, 0], '−': [30, 0], '+~': [90, 50], '−~': [30, 50] }),
      E('ON', 10, 220, 120, 60, 'Onduleur', { '+': [90, 0], '−': [30, 0], L: [120, 20], N: [120, 45] }),
      E('CA', 200, 210, 120, 80, 'Coffret AC\n(diff. + disj.)', { L: [0, 30], N: [0, 55], 'L~': [120, 30], 'N~': [120, 55] }),
      E('TB', 390, 210, 110, 80, 'Tableau\nou compteur', { L: [0, 30], N: [0, 55] })
    ], f: [
      F('PV.+', 'CD.+', 'dcp'), F('PV.−', 'CD.−', 'dcm'), F('CD.+~', 'ON.+', 'dcp'), F('CD.−~', 'ON.−', 'dcm'),
      F('ON.L', 'CA.L', 'ph', { h: true }), F('ON.N', 'CA.N', 'n', { h: true }),
      F('CA.L~', 'TB.L', 'ph'), F('CA.N~', 'TB.N', 'n')
    ], note: 'Côté continu : coffret DC avec sectionneur (et parafoudre selon le cas). Côté alternatif : coffret AC avec protection différentielle et disjoncteur, avant le raccordement au tableau.' }
  },

  routeur: {
    v3d: { pieces: [
      B(0, 0, 0, 3.6, 6.5, 9, K.blanc, 'Routeur solaire'),
      B(0.4, -0.3, 5, 2.8, 0.3, 2.4, '#212529', { l: 'Afficheur', la: [1.8, -0.3, 4.6] }),
      C(-5, 3, 4, 1.3, 0.8, K.noir, { ax: 'x', l: 'Pince de mesure', la: [-4.6, 3, 5.5] }),
      T([[-8, 3, 4], [-2, 3, 4]], K.ph, 4, { f: true, l: 'Arrivée générale', la: [-8, 3, 4.8] }),
      T([[-4.6, 3, 2.7], [-4.6, 3, 1], [0, 3, 1]], K.noir, 1.5),
      C(9, 3, -4, 2.4, 9, K.blanc, { o: 0.5, l: 'Chauffe-eau', la: [9, 3, 5] }),
      C(9, 3, -3.6, 0.3, 4, K.rouge, { l: 'Résistance', la: [9, 3, 0.4] }),
      T([[3.6, 3, 2], [9, 3, 2], [9, 3, 0.4]], K.ph, 3, { f: true, l: 'Surplus', la: [6.5, 3, 2] })
    ] },
    cab: { titre: 'Routeur solaire sur le chauffe-eau', el: [
      E('CO', 10, 20, 110, 50, 'Compteur\n(réseau)', { _a: [55, 50] }),
      E('PI', 30, 110, 70, 30, 'Pince', { _s: [70, 15] }),
      E('TB', 10, 190, 110, 50, 'Tableau', { _a: [55, 0], _b: [110, 25] }),
      E('RO', 190, 90, 130, 70, 'Routeur', { M: [0, 30], L: [30, 70], S: [100, 70] }),
      E('CU', 210, 230, 100, 70, 'Résistance\ndu chauffe-eau', { L: [80, 0], N: [20, 0] }, 'r'),
      E('ON', 400, 190, 110, 50, 'Onduleur PV', { _a: [0, 25] })
    ], f: [
      F('CO._a', 'TB._a', 'ph'), F('PI._s', 'RO.M', 'cmd', { h: true }),
      F('TB._b', 'RO.L', 'ph', { h: true, m: 220 }), F('RO.S', 'CU.L', 'rl', { l: 'surplus dosé' }),
      F('ON._a', 'TB._b', 'ph', { v: [[360, 215], [360, 280], [140, 280], [140, 215]] })
    ], note: 'La pince se pose sur la phase générale, flèche dans le bon sens. Le contacteur heures creuses reste en place pour la marche forcée.' }
  },

  batterie: {
    v3d: { pieces: [
      P([[-3, 4, -1], [18, 4, -1], [18, 4, 14], [-3, 4, 14]], K.mur),
      B(0, 1, 0, 6, 2.6, 10, K.blanc, { o: 0.4, l: 'Batterie', la: [3, 2.3, 10.3] }),
      ...[0.5, 3, 5.5].map((z, i) => B(0.5, 1.4, z, 5, 1.8, 2, '#2b8a3e', i ? {} : { l: 'Modules LFP', la: [3, 1.4, 1] })),
      B(0.5, 1.4, 8, 5, 1.8, 1.4, K.noir, { l: 'BMS', la: [3, 1.4, 9.6] }),
      B(9, 1, 3, 6, 2.5, 7, K.blanc, 'Onduleur hybride'),
      T([[6, 2.2, 6], [9, 2.2, 6]], K.dcp, 3, { f: true, l: 'Charge et décharge', la: [7.5, 2.2, 7] }),
      T([[12, 2.2, 3], [12, 2.2, -1], [16, 2.2, -1]], K.ph, 3, { f: true, l: 'Logement', la: [15, 2.2, -1] })
    ] },
    cab: { titre: 'Batterie avec onduleur hybride', el: [
      E('PV', 20, 20, 110, 46, 'Panneaux', { _a: [55, 46] }),
      E('ON', 170, 100, 140, 80, 'Onduleur\nhybride', { _a: [0, 20], _b: [0, 60], _c: [140, 25], _d: [70, 80] }),
      E('BA', 20, 160, 110, 60, 'Batterie\n+ BMS', { _a: [110, 20] }),
      E('TB', 380, 100, 110, 60, 'Tableau', { _a: [0, 25] }),
      E('SE', 200, 240, 110, 46, 'Circuits secourus', { _a: [70, 0] })
    ], f: [
      F('PV._a', 'ON._a', 'dcp', { v: [[75, 120]] }), F('BA._a', 'ON._b', 'dcp', { h: true }),
      F('ON._c', 'TB._a', 'ph', { h: true }), F('ON._d', 'SE._a', 'ph', { l: 'secours' })
    ], note: 'Le mode secours alimente seulement les circuits branchés sur la sortie dédiée. Batterie dans un local tempéré et ventilé.' }
  },

  microond: {
    v3d: { pieces: [
      ...toit,
      ...panneau(0, 5.5, { l: 'Panneau', la: [2.7, 4, 9] }), ...panneau(6, 5.5), ...panneau(12, 5.5),
      ...[2.7, 8.7, 14.7].map((x, i) => B(x - 1, 3, 7.3, 2, 1.6, 0.6, K.noir, i ? {} : { l: 'Micro-onduleur', la: [x, 3.8, 6.9] })),
      T([[1.7, 3.8, 7.2], [19, 3.8, 7.2]], K.ph, 3, { f: true, l: 'Câble AC 230 V', la: [17, 3.8, 7.2] }),
      T([[19, 3.8, 7.2], [20, 3.8, 6], [20, -3, 1], [20, -3, -2]], K.ph, 3, { f: true, l: 'Vers le coffret AC', la: [20, -3, -1] })
    ] },
    cab: { titre: 'Micro-onduleurs en chaîne AC', el: [
      ...[0, 1, 2].map(i => E('P' + i, 20 + i * 150, 20, 100, 40, 'Panneau ' + (i + 1), { _a: [50, 40] })),
      ...[0, 1, 2].map(i => E('M' + i, 20 + i * 150, 100, 100, 40, 'Micro-\nonduleur', { _a: [50, 0], _b: [50, 40] })),
      E('CA', 160, 220, 120, 50, 'Coffret AC', { _a: [60, 0], _b: [120, 25] }),
      E('PA', 360, 220, 120, 50, 'Passerelle', { _a: [0, 25] })
    ], f: [
      ...[0, 1, 2].map(i => F('P' + i + '._a', 'M' + i + '._a', 'dcp')),
      ...[0, 1, 2].map(i => F('M' + i + '._b', 'CA._a', 'ph', { m: 180 })),
      F('CA._b', 'PA._a', 'bus', 'suivi')
    ], note: 'Chaque panneau a son micro-onduleur : seul du 230 V circule sur le toit. Respecter le nombre maximum de micro-onduleurs par ligne.' }
  }
};
