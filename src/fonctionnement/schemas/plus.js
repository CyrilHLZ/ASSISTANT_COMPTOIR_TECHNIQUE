// Schémas des fiches à structure complète (fiches/*.js)
import { B, C, T, E, F, K, din, module3d, rail } from './outils.js';

export default {
  vasesan: {
    v3d: { pieces: [
      C(0, 0, 0, 3, 7, K.blanc, { o: 0.35, l: 'Vase sanitaire', la: [0, 0, 7.4] }),
      C(0, 0, 3.4, 2.9, 0.2, '#212529', { l: 'Membrane alimentaire', la: [2, 0, 3.6] }),
      C(0, 0, 3.6, 2.8, 3.3, '#e7f5ff', { o: 0.4, l: 'Air (prégonflage)', la: [-1, 0, 5.5] }),
      C(0, 0, 0.1, 2.8, 3.2, K.ef, { o: 0.45, l: 'Eau froide', la: [-1, 0, 1.5] }),
      C(0, 0, 7, 0.3, 0.8, K.noir, { l: 'Valve', la: [0, 0, 8] }),
      T([[0, 0, 0], [0, 0, -3], [-8, 0, -3], [8, 0, -3]], K.ef, 4, { f: true, l: 'Arrivée vers le ballon', la: [6, 0, -3] })
    ] },
    cab: { titre: 'Vase d\'expansion sanitaire sur l\'arrivée du chauffe-eau', el: [
      E('VA', 20, 40, 70, 40, 'Vanne', { _a: [0, 20], _b: [70, 20] }),
      E('RP', 120, 40, 80, 40, 'Réducteur\n3 bar', { _a: [0, 20], _b: [80, 20] }),
      E('VS', 260, 130, 70, 60, 'Vase\nsanitaire', { _a: [35, 0] }),
      E('GS', 360, 40, 80, 40, 'Groupe de\nsécurité', { _a: [0, 20], _b: [80, 20], _e: [40, 40] }),
      E('CE', 480, 20, 90, 110, 'Chauffe-eau', { _f: [0, 40], _c: [0, 90] }),
      E('EV', 370, 160, 60, 30, 'Évacuation', { _a: [30, 0] })
    ], f: [
      F([0, 60], 'VA._a', 'ef'), F('VA._b', 'RP._a', 'ef'), F('RP._b', 'GS._a', 'ef'), F([295, 60], 'VS._a', 'ef'),
      F('GS._b', 'CE._f', 'ef', { h: true }), F('GS._e', 'EV._a', 'ev'), F('CE._c', [600, 110], 'ec', { v: [[470, 110], [470, 210], [600, 210]] })
    ], note: 'Le vase se place entre le groupe de sécurité et le ballon (ou juste avant le groupe selon la notice). Prégonflage = pression du réducteur.' }
  },

  disjdiff: {
    v3d: { pieces: [
      rail(-0.5, 5),
      ...module3d(0, 2, K.blanc, 'Disjoncteur différentiel'),
      B(2.4, -0.5, 2, 0.6, 0.6, 0.6, '#fab005', { l: 'Bouton test', la: [2.7, -0.5, 1.2] }),
      C(1.8, 3.2, 3, 1.2, 0.8, K.noir, { l: 'Tore différentiel', la: [1.8, 3.2, 1.6] }),
      T([[1, 3, 9], [1, 3, 13]], K.n, 3, 'Neutre'), T([[2.6, 3, 9], [2.6, 3, 13]], K.ph, 3, 'Phase'),
      T([[1, 3, 0], [1, 3, -4]], K.n, 3), T([[2.6, 3, 0], [2.6, 3, -4]], K.ph, 3, { f: true, l: 'Vers le circuit', la: [2.6, 3, -4.6] })
    ] },
    cab: { titre: 'Disjoncteur différentiel protégeant un circuit', el: [
      E('DD', 40, 40, 90, 70, 'Disj. diff.\n30 mA 20 A', din(90, 70)),
      E('P1', 200, 150, 60, 40, 'Prise', { N: [15, 0], L: [30, 0], T: [45, 0] }),
      E('P2', 300, 150, 60, 40, 'Prise', { N: [15, 0], L: [30, 0], T: [45, 0] }),
      E('TE', 400, 100, 40, 40, 'Terre', { _a: [20, 0] }, 'terre')
    ], f: [
      F([60, 0], 'DD.N', 'n'), F([90, 0], 'DD.L', 'ph'),
      F('DD.L~', 'P1.L', 'ph', { m: 125 }), F('DD.N~', 'P1.N', 'n', { m: 135 }),
      F('P1.L', 'P2.L', 'ph', { m: 125 }), F('P1.N', 'P2.N', 'n', { m: 135 }),
      F('P2.T', 'TE._a', 'pe', { m: 90 }), F('P1.T', 'P2.T', 'pe', { m: 142 })
    ], note: 'Un seul module assure la protection contre les surcharges, les courts-circuits et les fuites à la terre de ce circuit.' }
  },

  disjmoteur: {
    v3d: { pieces: [
      rail(-0.5, 6),
      ...module3d(0, 3, K.fonce, 'Disjoncteur moteur'),
      C(2.7, -0.5, 5.5, 0.8, 0.4, K.noir, { ax: 'y', l: 'Molette de réglage', la: [2.7, -0.5, 7] }),
      T([[1, 3, 0], [1, 3, -6]], K.ph, 3), T([[2.7, 3, 0], [2.7, 3, -6]], K.noir, 3), T([[4.4, 3, 0], [4.4, 3, -6]], K.gris, 3),
      C(2.7, 3, -10, 3, 4, K.bleu, { ax: 'y', l: 'Moteur triphasé', la: [2.7, 3, -13.5] })
    ] },
    cab: { titre: 'Disjoncteur moteur sur un moteur triphasé', el: [
      E('DM', 60, 40, 140, 70, 'Disjoncteur moteur\n(réglé sur In)', { 1: [30, 0], 3: [70, 0], 5: [110, 0], 2: [30, 70], 4: [70, 70], 6: [110, 70] }),
      E('MO', 100, 170, 60, 60, 'Moteur', { U: [10, 0], V: [30, 0], W: [50, 0], _t: [60, 30] }, 'm'),
      E('TE', 260, 200, 40, 40, 'Terre', { _a: [20, 0] }, 'terre')
    ], f: [
      F([90, 0], 'DM.1', 'ph'), F([130, 0], 'DM.3', 'ph'), F([170, 0], 'DM.5', 'ph'),
      F('DM.2', 'MO.U', 'ph'), F('DM.4', 'MO.V', 'ph'), F('DM.6', 'MO.W', 'ph'),
      F('MO._t', 'TE._a', 'pe', { h: true })
    ], note: 'Le thermique se règle sur l\'intensité nominale lue sur la plaque du moteur. L1, L2, L3 en haut, moteur en bas.' }
  },

  minuterie: {
    v3d: { pieces: [
      rail(-0.5, 4),
      ...module3d(0, 1, K.blanc, 'Minuterie'),
      C(0.9, -0.5, 6, 0.5, 0.4, K.noir, { ax: 'y', l: 'Réglage de durée', la: [0.9, -0.5, 7.4] }),
      B(-6, 2, 8, 2.5, 1, 3.5, K.blanc, 'Poussoir étage 1'), B(-6, 2, -4, 2.5, 1, 3.5, K.blanc, 'Poussoir étage 2'),
      T([[-4.8, 2.5, 8], [-4.8, 2.5, 3], [0, 3, 3]], '#9c36b5', 2.5, { f: true }), T([[-4.8, 2.5, -0.5], [-4.8, 2.5, 3]], '#9c36b5', 2.5),
      C(6, 3, -4, 1.5, 1.5, '#ffe066', { l: 'Éclairage de l\'escalier' }), T([[0.9, 3, 0], [0.9, 3, -3], [5, 3, -3]], '#9c36b5', 3, { f: true })
    ] },
    cab: { titre: 'Minuterie d\'escalier (3 fils)', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n10 A', din()),
      E('B1', 140, 120, 50, 40, 'BP 1', { _a: [25, 0], _b: [25, 40] }, 'bouton'),
      E('B2', 210, 120, 50, 40, 'BP 2', { _a: [25, 0], _b: [25, 40] }, 'bouton'),
      E('MI', 130, 210, 160, 70, 'Minuterie', { L: [20, 0], 3: [80, 0], N: [20, 70], S: [140, 70] }),
      E('LA', 260, 330, 50, 50, 'Lampes', { _l: [25, 0], _n: [0, 25] }, 'lampe')
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'B1._a', 'ph', { m: 100 }), F('DJ.L~', 'B2._a', 'ph', { m: 100 }), F('DJ.L~', 'MI.L', 'ph', { m: 100 }),
      F('B1._b', 'MI.3', 'rl'), F('B2._b', 'MI.3', 'rl', { m: 185 }),
      F('MI.S', 'LA._l', 'rl'), F('MI.N', [40, 300], 'n', { v: [[150, 300]] }), F('DJ.N~', 'LA._n', 'n', { v: [[40, 355]] })
    ], note: 'Un appui sur n\'importe quel poussoir lance la temporisation. Les poussoirs sont tous en parallèle.' }
  },

  crepusculaire: {
    v3d: { pieces: [
      rail(-0.5, 4),
      ...module3d(0, 2, K.blanc, 'Interrupteur crépusculaire'),
      C(9, 3, 6, 1, 1.4, K.blanc, { l: 'Cellule extérieure', la: [9, 3, 8] }),
      T([[9, 3, 6], [9, 3, 4], [2, 3, 4]], K.noir, 1.5, 'Câble de cellule'),
      C(-6, 3, -4, 1.5, 1.5, '#ffe066', { l: 'Éclairage extérieur' }), T([[1, 3, 0], [1, 3, -3], [-5, 3, -3]], '#9c36b5', 3, { f: true })
    ] },
    cab: { titre: 'Interrupteur crépusculaire', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n10 A', din()),
      E('CR', 160, 120, 140, 70, 'Crépusculaire', { L: [20, 0], N: [50, 0], c1: [100, 0], c2: [120, 0], S: [80, 70] }),
      E('CE', 330, 20, 60, 40, 'Cellule', { a: [20, 40], b: [40, 40] }),
      E('LA', 210, 250, 50, 50, 'Lampe', { _l: [25, 0], _n: [0, 25] }, 'lampe')
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'CR.L', 'ph', { m: 100 }), F('DJ.N~', 'CR.N', 'n', { m: 105 }),
      F('CE.a', 'CR.c1', 'cmd', { m: 90 }), F('CE.b', 'CR.c2', 'cmd', { m: 95 }),
      F('CR.S', 'LA._l', 'rl'), F('DJ.N~', 'LA._n', 'n', { v: [[40, 275]] })
    ], note: 'La cellule se place dehors, à l\'abri de l\'éclairage commandé. Un interrupteur horaire en série coupe en pleine nuit.' }
  },

  transfo: {
    v3d: { pieces: [
      rail(-0.5, 8),
      B(0, 0, 0, 7, 6.5, 9, K.blanc, { o: 0.35, l: 'Transformateur modulaire', la: [3.5, 3, 9.6] }),
      B(1.2, 1.5, 1.5, 4.6, 3.5, 6, K.alu, { l: 'Noyau magnétique', la: [3.5, 1.5, 7.8] }),
      C(2.2, 3.2, 2.5, 1, 4, K.cuivre, { l: 'Primaire 230 V', la: [1.2, 3.2, 1.6] }),
      C(4.8, 3.2, 2.5, 1, 4, '#e67700', { l: 'Secondaire 24 V', la: [5.8, 3.2, 1.6] })
    ] },
    cab: { titre: 'Transformateur 230 V / 24 V pour une commande', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n2 A', din()),
      E('TR', 20, 140, 160, 70, 'Transformateur\n230 / 24 V', { L: [30, 0], N: [60, 0], a: [110, 70], b: [140, 70] }),
      E('TH', 250, 250, 80, 50, 'Thermostat\n24 V', { a: [20, 0], b: [60, 0] }),
      E('VA', 250, 140, 90, 50, 'Moteur de\nvanne 24 V', { a: [20, 50], b: [70, 50] })
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'TR.L', 'ph', { m: 110 }), F('DJ.N~', 'TR.N', 'n', { m: 120 }),
      F('TR.a', 'TH.a', 'cmd', { m: 230 }), F('TH.b', 'VA.b', 'cmd', { m: 225 }), F('TR.b', 'VA.a', 'cmd', { m: 220 })
    ], note: 'La puissance (en VA) doit couvrir tous les appareils alimentés. Attention : 24 V alternatif ou continu selon l\'appareil.' }
  },

  aquastat: {
    v3d: { pieces: [
      T([[-10, 0, 0], [10, 0, 0]], K.dep, 6, { f: true, l: 'Départ plancher', la: [-8, 0, 1.2] }),
      B(-1.5, -1.2, 0.6, 3, 2.4, 3, K.blanc, { l: 'Aquastat d\'applique', la: [0, -1.2, 4.2] }),
      B(-2, -0.3, -0.7, 4, 0.6, 1.4, K.noir, { l: 'Collier de serrage' }),
      C(6, 0, -2, 2, 4, K.vert, { ax: 'x', l: 'Circulateur' }),
      T([[0, 1.2, 2], [0, 4, 2], [6, 4, 2], [6, 2, 2]], K.ph, 2, 'Alimentation coupée en surchauffe')
    ] },
    cab: { titre: 'Aquastat de sécurité du plancher chauffant', el: [
      E('RG', 20, 20, 140, 60, 'Régulation\n(sortie circulateur)', { L: [30, 60], N: [90, 60] }),
      E('AQ', 150, 130, 90, 50, 'Aquastat\n≈ 50 °C', { a: [20, 0], b: [70, 50] }),
      E('CI', 210, 240, 60, 60, 'Circulateur', { _l: [30, 0], _n: [0, 30] }, 'm')
    ], f: [
      F('RG.L', 'AQ.a', 'ph', { m: 105 }), F('AQ.b', 'CI._l', 'ph'),
      F('RG.N', 'CI._n', 'n', { v: [[110, 270]] })
    ], note: 'Le contact de l\'aquastat est en série avec l\'alimentation du circulateur : si l\'eau dépasse la consigne, le plancher n\'est plus alimenté.' }
  },

  vanne2v: {
    v3d: { pieces: [
      T([[-9, 0, 0], [9, 0, 0]], K.dep, 6, { f: true, l: 'Départ de la zone', la: [-7, 0, 1.2] }),
      B(-1.5, -1.5, -1.5, 3, 3, 3, K.laiton, { l: 'Corps 2 voies', la: [0, -1.5, -2] }),
      B(-1.6, -1.6, 1.5, 3.2, 3.2, 3.5, K.blanc, { l: 'Moteur', la: [0, 0, 5.6] }),
      B(1.6, -0.3, 3, 1.2, 0.6, 0.4, K.noir, { l: 'Levier manuel', la: [3, 0, 3.6] })
    ] },
    cab: { titre: 'Vanne de zone et commande du générateur', el: [
      E('TH', 20, 120, 90, 50, 'Thermostat\nzone', { L: [20, 0], S: [70, 0] }),
      E('VZ', 160, 200, 130, 70, 'Vanne de zone\nmotorisée', { M: [20, 0], N: [50, 70], FC1: [90, 70], FC2: [120, 70] }),
      E('GE', 330, 300, 120, 60, 'Générateur\n(entrée demande)', { a: [30, 0], b: [90, 0] })
    ], f: [
      F([40, 20], 'TH.L', 'ph'), F('TH.S', 'VZ.M', 'rl', { m: 100 }), F('VZ.N', [210, 340], 'n'),
      F('VZ.FC1', 'GE.a', 'cmd', { m: 285 }), F('VZ.FC2', 'GE.b', 'cmd', { m: 280 })
    ], note: 'Le contact sec de fin de course (FC) ne se ferme que vanne ouverte : le générateur ne démarre que si une zone est ouverte.' }
  },

  ballontampon: {
    v3d: { pieces: [
      C(0, 0, 0, 3, 10, K.blanc, { o: 0.3, l: 'Ballon tampon', la: [0, 0, 10.6] }),
      C(0, 0, 6.5, 2.8, 3.4, K.rouge, { o: 0.35, l: 'Eau chaude (haut)', la: [-1.5, 0, 8] }),
      C(0, 0, 0.2, 2.8, 3.2, K.bleu, { o: 0.35, l: 'Eau refroidie (bas)', la: [-1.5, 0, 1.5] }),
      T([[-9, 0, 8], [-3, 0, 8]], K.dep, 4, { f: true, l: 'Du générateur', la: [-8, 0, 9] }),
      T([[-3, 0, 2], [-9, 0, 2]], K.ret, 4, { f: true, l: 'Vers le générateur', la: [-8, 0, 1] }),
      T([[3, 0, 8], [9, 0, 8]], K.dep, 4, { f: true, l: 'Vers les émetteurs', la: [8, 0, 9] }),
      T([[9, 0, 2], [3, 0, 2]], K.ret, 4, { f: true, l: 'Retour des émetteurs', la: [8, 0, 1] })
    ] },
    cab: { titre: 'Ballon tampon entre générateur et émetteurs', el: [
      E('GE', 20, 40, 100, 100, 'Générateur', { _d: [100, 20], _r: [100, 80] }),
      E('C1', 150, 45, 50, 30, 'Circ. 1', { a: [0, 15], b: [50, 15] }),
      E('BT', 240, 20, 90, 140, 'Ballon\ntampon', { d1: [0, 40], r1: [0, 100], d2: [90, 40], r2: [90, 100] }),
      E('C2', 370, 45, 50, 30, 'Circ. 2', { a: [0, 15], b: [50, 15] }),
      E('EM', 460, 40, 100, 100, 'Émetteurs', { _d: [0, 20], _r: [0, 80] })
    ], f: [
      F('GE._d', 'C1.a', 'dep', { h: true }), F('C1.b', 'BT.d1', 'dep', { h: true }), F('BT.r1', 'GE._r', 'ret', { h: true }),
      F('BT.d2', 'C2.a', 'dep', { h: true }), F('C2.b', 'EM._d', 'dep', { h: true }), F('EM._r', 'BT.r2', 'ret', { h: true })
    ], note: 'Deux circuits indépendants : le générateur charge le ballon, les émetteurs y puisent. Raccordement exact selon la notice du fabricant.' }
  },

  nourrice: {
    v3d: { pieces: [
      B(-8, -1, -1, 16, 2, 2, K.laiton, { l: 'Collecteur', la: [0, -1, 1.6] }),
      ...[-6, -2, 2, 6].map(x => C(x, 0, -1, 0.5, 1.4, '#e03131', { ax: 'z' })),
      ...[-6, -2, 2, 6].map((x, i) => T([[x, 0, -1], [x, 0, -6]], K.ef, 3, i === 0 ? { f: true, l: 'Vers chaque point d\'eau', la: [x, 0, -6.6] } : { f: true })),
      T([[-14, 0, 0], [-8, 0, 0]], K.ef, 5, { f: true, l: 'Arrivée générale', la: [-13, 0, 1] })
    ] },
    cab: { titre: 'Distribution par collecteur', el: [
      E('CO', 20, 20, 70, 40, 'Compteur', { _a: [0, 20], _b: [70, 20] }),
      E('RP', 120, 20, 80, 40, 'Réducteur', { _a: [0, 20], _b: [80, 20] }),
      E('CL', 240, 20, 300, 40, 'Collecteur avec vannes', { _e: [0, 20], a: [40, 40], b: [110, 40], c: [180, 40], d: [250, 40] }),
      E('P1', 250, 130, 60, 36, 'Évier', { _a: [30, 0] }), E('P2', 320, 130, 60, 36, 'Lavabo', { _a: [30, 0] }),
      E('P3', 390, 130, 60, 36, 'WC', { _a: [30, 0] }), E('P4', 460, 130, 60, 36, 'Lave-\nlinge', { _a: [30, 0] })
    ], f: [
      F([0, 40], 'CO._a', 'ef'), F('CO._b', 'RP._a', 'ef'), F('RP._b', 'CL._e', 'ef'),
      F('CL.a', 'P1._a', 'ef'), F('CL.b', 'P2._a', 'ef'), F('CL.c', 'P3._a', 'ef'), F('CL.d', 'P4._a', 'ef')
    ], note: 'Un tube sans raccord intermédiaire par point d\'eau. Même principe sur l\'eau chaude, à partir du chauffe-eau.' }
  },

  boucleecs: {
    v3d: { pieces: [
      C(-8, 0, 0, 2.5, 8, K.blanc, { o: 0.4, l: 'Ballon', la: [-8, 0, 8.6] }),
      T([[-8, 0, 8], [-8, 0, 10], [8, 0, 10], [8, 0, 3]], K.ec, 4, { f: true, l: 'Eau chaude', la: [0, 0, 11] }),
      T([[8, 0, 3], [8, 0, 1], [-4, 0, 1], [-5.5, 0, 1]], '#f783ac', 3, { f: true, l: 'Retour de boucle', la: [2, 0, 0] }),
      C(-3, 0, 1, 1, 1.6, K.vert, { ax: 'x', l: 'Circulateur sanitaire', la: [-3, 0, -0.8] }),
      B(2, -1, 9, 1.5, 2, 1.5, K.laiton, 'Robinet'), B(6, -1, 9, 1.5, 2, 1.5, K.laiton, 'Robinet')
    ] },
    cab: { titre: 'Bouclage d\'eau chaude sanitaire', el: [
      E('BA', 20, 40, 90, 130, 'Ballon', { _c: [90, 20], _r: [90, 110] }),
      E('P1', 220, 90, 60, 36, 'Lavabo', { _a: [30, 0] }), E('P2', 320, 90, 60, 36, 'Douche', { _a: [30, 0] }), E('P3', 420, 90, 60, 36, 'Évier', { _a: [30, 0] }),
      E('CI', 230, 130, 60, 40, 'Circ.', { a: [60, 20], b: [0, 20] }),
      E('CA', 330, 130, 60, 40, 'Clapet', { a: [60, 20], b: [0, 20] })
    ], f: [
      F('BA._c', [520, 60], 'ec', { h: true }), F([250, 60], 'P1._a', 'ec'), F([350, 60], 'P2._a', 'ec'), F([450, 60], 'P3._a', 'ec'),
      F([520, 60], 'CA.a', 'ec', { v: [[520, 150]] }), F('CA.b', 'CI.a', 'ec', { h: true }), F('CI.b', 'BA._r', 'ec', { h: true })
    ], note: 'La boucle ramène l\'eau chaude au ballon. Toute la boucle doit rester au-dessus de 50 °C et être calorifugée.' }
  },

  ondhybride: {
    v3d: { pieces: [
      B(-12, -1, 6, 8, 0.5, 5, '#1c3d5a', { l: 'Panneaux', la: [-8, -1, 11.6] }),
      B(-2, 0, 2, 5, 2, 7, K.blanc, { l: 'Onduleur hybride', la: [0.5, 0, 9.6] }),
      B(6, 0, 0, 5, 3, 6, K.fonce, { l: 'Batterie', la: [8.5, 0, 6.6] }),
      B(-2, 0, -7, 5, 1.5, 6, K.blanc, { l: 'Tableau', la: [0.5, 0, -7.6] }),
      T([[-8, -1, 6], [-8, 1, 5], [-2, 1, 5]], K.rouge, 2.5, { f: true, l: 'Continu (panneaux)' }),
      T([[3, 1, 4], [6, 1, 3]], K.rouge, 2.5, { f: true, l: 'Charge / décharge', la: [5, 1, 5] }),
      T([[0.5, 1, 2], [0.5, 1, -1]], K.ph, 3, { f: true, l: 'Alternatif', la: [1.5, 1, 0.5] })
    ] },
    cab: { titre: 'Onduleur hybride avec batterie et sortie secourue', el: [
      E('PV', 20, 20, 110, 60, 'Panneaux', { '+': [30, 60], '-': [80, 60] }),
      E('CD', 20, 130, 110, 50, 'Coffret DC', { 'e+': [30, 0], 'e-': [80, 0], 's+': [30, 50], 's-': [80, 50] }),
      E('ON', 20, 240, 280, 70, 'Onduleur hybride', { 'pv+': [30, 0], 'pv-': [80, 0], 'b+': [180, 0], 'b-': [230, 0], AC: [60, 70], EPS: [200, 70] }),
      E('BA', 180, 130, 110, 50, 'Batterie', { '+': [20, 50], '-': [70, 50] }),
      E('CA', 40, 370, 100, 50, 'Coffret AC\n→ tableau', { _a: [40, 0] }),
      E('SE', 180, 370, 100, 50, 'Circuits\nsecourus', { _a: [40, 0] })
    ], f: [
      F('PV.+', 'CD.e+', 'dcp'), F('PV.-', 'CD.e-', 'dcm'), F('CD.s+', 'ON.pv+', 'dcp'), F('CD.s-', 'ON.pv-', 'dcm'),
      F('BA.+', 'ON.b+', 'dcp'), F('BA.-', 'ON.b-', 'dcm'),
      F('ON.AC', 'CA._a', 'ph'), F('ON.EPS', 'SE._a', 'ph')
    ], note: 'Le compteur d\'énergie au point de raccordement (non dessiné) indique à l\'onduleur quand charger ou décharger la batterie.' }
  },

  gache: {
    v3d: { pieces: [
      B(-1, -6, -6, 1.2, 12, 14, K.bois, { o: 0.5, l: 'Porte', la: [-0.4, -6, 8.6] }),
      B(0.5, 4, 0, 1.6, 2.5, 6, K.alu, { l: 'Gâche électrique', la: [1.3, 5, 6.6] }),
      B(-0.6, 3, 2.5, 1.2, 1.6, 1, K.laiton, { l: 'Pêne', la: [-0.6, 3, 1.5] }),
      B(6, 2, 3, 2.5, 1, 4, K.noir, { l: 'Lecteur de badge', la: [7.2, 2, 7.6] }),
      T([[7.2, 2.5, 3], [7.2, 2.5, -2], [1.3, 5, -2], [1.3, 5, 0]], K.noir, 2, { f: true, l: 'Commande 12 V', la: [5, 4, -2.6] })
    ] },
    cab: { titre: 'Contrôle d\'accès : lecteur, gâche et bouton de sortie', el: [
      E('AL', 20, 20, 120, 60, 'Alimentation\n12 V secourue', { '+': [90, 60], '-': [30, 60] }),
      E('LE', 220, 20, 120, 60, 'Lecteur /\nclavier', { '+': [20, 60], '-': [50, 60], R: [100, 60] }),
      E('BS', 400, 20, 70, 50, 'Bouton\nde sortie', { a: [20, 50], b: [50, 50] }, 'bouton'),
      E('GA', 180, 190, 120, 60, 'Gâche 12 V', { '+': [90, 0], '-': [30, 0] })
    ], f: [
      F('AL.+', 'LE.+', 'dcp', { m: 100 }), F('AL.-', 'LE.-', 'dcm', { m: 115 }),
      F('LE.R', 'GA.+', 'cmd', { m: 140 }), F('BS.a', 'GA.+', 'cmd', { m: 140 }), F('BS.b', 'AL.+', 'dcp', { m: 100 }),
      F('GA.-', 'AL.-', 'dcm', { m: 165 })
    ], note: 'Le lecteur ou le bouton de sortie alimente la gâche. Ventouse : même principe mais en coupure (à rupture), avec bris de glace.' }
  },

  switchpoe: {
    v3d: { pieces: [
      B(-6, 0, 0, 12, 4, 1.8, K.fonce, { l: 'Switch PoE', la: [0, 0, 2.4] }),
      ...[-4, -1.5, 1, 3.5].map(x => B(x, -0.1, 0.5, 1, 0.2, 0.8, '#fab005')),
      B(-12, 0, 0, 4, 3, 1.5, K.blanc, { l: 'Box / NVR', la: [-10, 0, 2] }),
      T([[-8, 1.5, 0.7], [-6, 1.5, 0.7]], '#0ea5e9', 2),
      ...[[-4, -8], [-1.5, 0], [1, 8], [3.5, 14]].map(([x, X], i) => T([[x + 0.5, 0, 0.9], [x + 0.5, -6, 0.9], [X, -10, 4]], '#0ea5e9', 2, i === 0 ? { f: true, l: 'Données + alimentation', la: [x, -6, 1.6] } : { f: true })),
      ...[-8, 0, 8, 14].map(X => C(X, -10, 4, 1, 2.2, K.blanc, { ax: 'y', l: 'Caméra' }))
    ] },
    cab: { titre: 'Réseau de caméras en PoE', el: [
      E('BX', 20, 20, 100, 50, 'Box internet', { _a: [100, 25] }),
      E('NV', 170, 20, 110, 50, 'Enregistreur\n(NVR)', { _a: [0, 25], _b: [55, 50] }),
      E('SW', 120, 120, 270, 50, 'Switch PoE', { up: [105, 0], p1: [30, 50], p2: [100, 50], p3: [170, 50], p4: [240, 50] }),
      E('C1', 120, 230, 60, 40, 'Caméra 1', { _a: [30, 0] }), E('C2', 190, 230, 60, 40, 'Caméra 2', { _a: [30, 0] }),
      E('C3', 260, 230, 60, 40, 'Caméra 3', { _a: [30, 0] }), E('C4', 330, 230, 60, 40, 'Caméra 4', { _a: [30, 0] })
    ], f: [
      F('BX._a', 'NV._a', 'bus', { h: true }), F('NV._b', 'SW.up', 'bus'),
      F('SW.p1', 'C1._a', 'bus'), F('SW.p2', 'C2._a', 'bus'), F('SW.p3', 'C3._a', 'bus'), F('SW.p4', 'C4._a', 'bus')
    ], note: 'Un câble catégorie 6 par caméra, 100 m maximum. Vérifier que la somme des consommations reste sous le budget PoE.' }
  }
};
