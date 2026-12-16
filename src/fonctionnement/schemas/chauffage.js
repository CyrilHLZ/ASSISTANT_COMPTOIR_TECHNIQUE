import { B, C, T, P, E, F, K, din } from './outils.js';

// Chauffage et PAC : vues 3D et schémas hydrauliques
const radiateur3d = (x, y, z, l = 8, h = 5, o) => [
  B(x, y, z, l, 0.8, h, K.blanc, o),
  ...Array.from({ length: Math.floor(l / 0.8) }, (_, i) => B(x + 0.15 + i * 0.8, y - 0.15, z + 0.3, 0.5, 0.15, h - 0.6, '#dee2e6'))
];

export default {
  pacae: {
    v3d: { pieces: [
      P([[10, -6, 0], [10, 8, 0], [10, 8, 16], [10, -6, 16]], K.mur),
      B(0, 0, 0, 8, 3.5, 7, K.gris, 'Unité extérieure'),
      C(3.6, -0.15, 3.5, 2.6, 0.2, K.fonce, { ax: 'y', l: 'Ventilateur', la: [3.6, -0.2, 6] }),
      B(0.2, 3.3, 0.5, 7.6, 0.3, 6, '#868e96', { l: 'Évaporateur (ailettes)', la: [4, 3.5, 7.5] }),
      B(6.3, 0.8, 0.5, 1.4, 1.4, 2.4, K.noir, { l: 'Compresseur', la: [7, 0.8, 2.8] }),
      T([[8, 1.5, 5], [12, 1.5, 5], [12, 1.5, 7]], K.fl, 4, { f: true, l: 'Liaisons frigorifiques ou eau', la: [9.5, 1.5, 5] }),
      T([[8, 2.5, 4], [14, 2.5, 4], [14, 2.5, 7]], K.fl, 3),
      B(11.5, 0.5, 7, 4, 3, 7, K.blanc, 'Module hydraulique'),
      T([[12.5, 0.5, 9], [12.5, -4, 9], [17, -4, 9], [17, -4, 6]], K.dep, 3.5, { f: true, l: 'Départ', la: [15, -4, 9] }),
      T([[17, -5, 2], [12.5, -5, 2], [12.5, 0.5, 7.2]], K.ret, 3.5, { f: true, l: 'Retour', la: [14, -5, 2] }),
      ...radiateur3d(16, -5.4, 1.5, 7, 4.5, 'Radiateurs ou plancher'),
      C(21, 3, 0, 2.2, 10, K.blanc, 'Ballon d\'eau chaude'),
      T([[15.5, 2, 8], [21, 2, 8], [21, 2, 6]], K.dep, 2.5, { f: true })
    ] },
    cab: { titre: 'Raccordement d\'une PAC air/eau', el: [
      E('UE', 10, 40, 110, 70, 'Unité\nextérieure', { _a: [110, 25], _b: [110, 50] }),
      E('MH', 220, 30, 120, 90, 'Module\nhydraulique', { _a: [0, 25], _b: [0, 50], _d: [120, 20], _r: [120, 70], _e: [40, 90], _s: [80, 90] }),
      E('RA', 430, 20, 110, 80, 'Radiateurs\nou plancher', { _d: [0, 30], _r: [0, 70] }),
      E('BA', 220, 190, 120, 80, 'Ballon\neau chaude', { _e: [40, 0], _s: [80, 0], _f: [0, 60], _c: [120, 30] }),
      E('DJ', 10, 200, 100, 60, 'Disjoncteur\nde la PAC', { _o: [50, 0] })
    ], f: [
      F('UE._a', 'MH._a', 'fl', { l: 'cuivre ou eau' }), F('UE._b', 'MH._b', 'fl'),
      F('MH._d', 'RA._d', 'dep', { h: true, l: 'départ' }), F('RA._r', 'MH._r', 'ret', { h: true, m: 400, l: 'retour' }),
      F('MH._e', 'BA._e', 'dep'), F('BA._s', 'MH._s', 'ret'),
      F([150, 250], 'BA._f', 'ef', 'eau froide'), F('BA._c', [470, 220], 'ec', 'eau chaude'),
      F('DJ._o', [60, 110], 'ph')
    ], note: 'En split, le fluide frigorigène circule jusqu\'au module : liaisons posées par un frigoriste certifié. En monobloc, seule l\'eau entre dans la maison.' }
  },

  chaudiere: {
    v3d: { pieces: [
      P([[-3, 6, -6], [12, 6, -6], [12, 6, 16], [-3, 6, 16]], K.mur),
      B(0, 0, 0, 8, 5.5, 12, K.blanc, { o: 0.3, l: 'Chaudière à condensation', la: [4, 3, 12.3] }),
      C(4, 3, 8, 1.4, 2, '#ced4da', { l: 'Échangeur', la: [4, 3, 10] }),
      B(2.8, 2, 6, 2.4, 2, 1.4, K.orange, { l: 'Brûleur', la: [4, 3, 6.6] }),
      C(4, 3, 3.5, 1, 1.4, K.noir, { ax: 'y', l: 'Ventilateur', la: [3, 3, 4.5] }),
      C(6.6, 2.2, 1.2, 0.6, 1.4, '#1971c2', { ax: 'x', l: 'Circulateur', la: [7, 2.2, 1] }),
      C(4, 3, 12, 0.9, 6, K.alu, { ax: 'y', o: 1, la: [4, 6, 13], l: 'Ventouse' }),
      ...[[1.2, K.gaz, 'Gaz'], [2.6, K.dep, 'Départ'], [4, K.ef, 'Eau froide'], [5.4, K.ec, 'Eau chaude'], [6.8, K.ret, 'Retour']].map(([x, c, l]) => T([[x, 3, 0], [x, 3, -5]], c, 4, { f: true, l, la: [x, 3, -5] })),
      T([[7.6, 4.5, 0], [7.6, 4.5, -3], [10, 4.5, -5]], K.ev, 3, { l: 'Condensats', la: [10, 4.5, -5] })
    ] },
    cab: { titre: 'Raccordements sous une chaudière gaz à condensation', el: [
      E('CH', 60, 10, 380, 90, 'Chaudière à condensation', { _g: [40, 90], _d: [110, 90], _f: [180, 90], _c: [250, 90], _r: [320, 90], _v: [360, 90], _t: [190, 0] }),
      E('RG', 75, 150, 50, 30, 'Robinet', { _a: [25, 0], _b: [25, 30] }),
      E('SI', 400, 150, 60, 30, 'Siphon', { _a: [20, 0], _b: [30, 30] })
    ], f: [
      F([100, 260], 'RG._b', 'gaz', 'gaz'), F('RG._a', 'CH._g', 'gaz'),
      F('CH._d', [170, 260], 'dep', 'départ'), F([380, 260], 'CH._r', 'ret'),
      F([240, 260], 'CH._f', 'ef', 'EF'), F('CH._c', [310, 260], 'ec', 'EC'),
      F('CH._v', 'SI._a', 'ev'), F('SI._b', [430, 260], 'ev'),
      F('CH._t', [250, -40], 'fum', 'ventouse : air neuf et fumées')
    ], note: 'Les condensats sont acides : évacuation en PVC avec siphon. Le robinet gaz reste accessible. Ordre des raccords variable selon les marques : suivre le gabarit de la notice.' }
  },

  cet: {
    v3d: { pieces: [
      C(0, 0, 0, 3, 14, K.blanc, { o: 0.35, l: 'Cuve 200 à 300 L', la: [0, 0, 7] }),
      T(Array.from({ length: 13 }, (_, i) => [3.05 * Math.cos(i * 1.2), 3.05 * Math.sin(i * 1.2), 2 + i * 0.6]), K.cuivre, 2.5, { f: true, l: 'Condenseur autour de la cuve', la: [3, 0, 6] }),
      C(0, 0, 1.5, 0.4, 3, K.rouge, { l: 'Appoint électrique', la: [0, 0, 3] }),
      B(-3, -3, 14, 6, 6, 3.6, K.gris, { o: 0.9, l: 'Pompe à chaleur', la: [0, -3, 17.8] }),
      B(-2.6, -1, 14.4, 1.4, 1.4, 1.8, K.noir, { l: 'Compresseur', la: [-1.9, -0.3, 16] }),
      B(0.2, -2.7, 14.4, 2.5, 0.3, 2.8, '#868e96', { l: 'Évaporateur', la: [1.4, -2.7, 15] }),
      C(-1.5, 0, 17.6, 0.9, 3.5, K.alu, { l: 'Air aspiré', la: [-1.5, 0, 21] }),
      C(1.5, 0, 17.6, 0.9, 3.5, K.alu, { l: 'Air rejeté (froid)', la: [1.5, 0, 21] }),
      T([[-1.5, -3, 0.8], [-1.5, -6, 0.8]], K.ef, 4, { f: true, l: 'Eau froide', la: [-1.5, -6, 0.8] }),
      T([[1.5, -3, 12], [1.5, -6, 12]], K.ec, 4, { f: true, l: 'Eau chaude', la: [1.5, -6, 12] })
    ] },
    cab: { titre: 'Raccordement d\'un chauffe-eau thermodynamique', el: [
      E('BA', 180, 60, 140, 200, 'Chauffe-eau\nthermodynamique', { _f: [30, 200], _c: [110, 0], _v: [140, 180], _a: [40, 0], _r: [100, 0] }),
      E('GS', 140, 300, 90, 40, 'Groupe de\nsécurité', { _i: [45, 40], _o: [70, 0], _s: [0, 20] }),
      E('SI', 60, 300, 50, 40, 'Siphon', { _a: [50, 20], _b: [25, 40] }),
      E('RD', 140, 380, 90, 36, 'Réducteur\n3 bar', { _i: [45, 36], _o: [45, 0] })
    ], f: [
      F([185, 460], 'RD._i', 'ef', 'eau froide'), F('RD._o', 'GS._i', 'ef'), F('GS._o', 'BA._f', 'ef'),
      F('BA._c', [290, 10], 'ec', 'eau chaude'),
      F('GS._s', 'SI._a', 'ev', { h: true }), F('SI._b', [85, 420], 'ev'),
      F('BA._v', [400, 240], 'ev', 'condensats'),
      F([220, -20], 'BA._a', 'an', 'air aspiré'), F('BA._r', [280, -20], 'av', 'air rejeté')
    ], note: 'Le groupe de sécurité est obligatoire (soupape 7 bar). En gainé, l\'air peut être pris dehors et rejeté dehors pour ne pas refroidir le local.' }
  },

  radiateureau: {
    v3d: { pieces: [
      P([[-2, 2, -3], [14, 2, -3], [14, 2, 9], [-2, 2, 9]], K.mur),
      ...radiateur3d(0, 0.5, 0, 12, 6, 'Radiateur à eau'),
      B(-0.3, 0.8, 6.4, 0.6, 0.6, 0.6, K.alu, { l: 'Purgeur', la: [0, 1.1, 7] }),
      C(12.6, 1, 4.8, 0.6, 1.8, K.blanc, { l: 'Robinet thermostatique', la: [12.6, 1, 6.8] }),
      C(12.6, 1, 0.4, 0.45, 0.8, K.laiton, { ax: 'x', l: 'Coude de réglage', la: [12.6, 1, 0] }),
      T([[12, 1, 5], [13.6, 1, 5], [13.6, 1, -3]], K.dep, 4, { f: true, l: 'Départ chaud', la: [13.6, 1, -1] }),
      T([[14.6, 1, -3], [14.6, 1, 0.8], [12, 1, 0.8]], K.ret, 4, { f: true, l: 'Retour', la: [15, 1, -2.5] })
    ] },
    cab: { titre: 'Radiateurs en bitube', el: [
      E('CH', 10, 130, 100, 70, 'Chaudière\nou PAC', { _d: [100, 20], _r: [100, 55] }),
      E('R1', 190, 20, 120, 50, 'Radiateur 1', { _d: [0, 15], _r: [120, 40] }),
      E('R2', 360, 20, 120, 50, 'Radiateur 2', { _d: [0, 15], _r: [120, 40] })
    ], f: [
      F('CH._d', 'R1._d', 'dep', { h: true, m: 150, l: 'départ' }), F('CH._d', 'R2._d', 'dep', { v: [[150, 150], [150, 105], [340, 105], [340, 35]] }),
      F('R1._r', [330, 185], 'ret', { m: 330, h: true }), F('R2._r', 'CH._r', 'ret', { v: [[500, 60], [500, 185], [110, 185]] })
    ], note: 'En bitube, chaque radiateur reçoit l\'eau chaude du départ et renvoie son eau sur le retour : tous chauffent à la même température. Équilibrer avec les coudes de réglage.' }
  },

  plancher: {
    v3d: { pieces: [
      B(0, 0, 0, 16, 12, 1.2, '#ffd8a8', { l: 'Isolant', la: [16, 0, 0.6] }),
      B(0, 0, 1.2, 16, 12, 0.3, '#e9ecef', { o: 0.7, l: 'Film et bande périphérique', la: [16, 12, 1.5] }),
      T([[1, 1, 1.6], [15, 1, 1.6], [15, 3, 1.6], [1, 3, 1.6], [1, 5, 1.6], [15, 5, 1.6], [15, 7, 1.6], [1, 7, 1.6], [1, 9, 1.6], [15, 9, 1.6], [15, 11, 1.6], [-2, 11, 1.6]], K.dep, 4, { f: true, l: 'Tube en serpentin', la: [8, 5, 1.6] }),
      B(0, 6, 1.8, 16, 6, 1.6, '#ced4da', { o: 0.5, l: 'Chape', la: [8, 9, 3.4] }),
      B(-6, -2, 0, 3.5, 2, 6, K.blanc, { o: 0.6, l: 'Collecteur', la: [-4.2, -1, 6] }),
      T([[1, 1, 1.6], [-3, 1, 1.6], [-3, -1, 3]], K.dep, 3), T([[-2, 11, 1.6], [-5, 11, 1.6], [-5, -1, 2]], K.ret, 3, { l: 'Retour', la: [-5, 6, 1.6] })
    ] },
    cab: { titre: 'Plancher chauffant : collecteur et boucles', el: [
      E('GE', 10, 120, 100, 70, 'Générateur', { _d: [100, 20], _r: [100, 55] }),
      E('V3', 150, 60, 80, 50, 'Vanne\n3 voies', { _a: [0, 25], _b: [40, 50], _c: [80, 25] }),
      E('CI', 270, 60, 60, 50, 'Circu-\nlateur', { _a: [0, 25], _b: [60, 25] }),
      E('CD', 370, 30, 60, 170, 'Coll.\ndépart', { _a: [0, 55], b1: [60, 40], b2: [60, 90], b3: [60, 140] }),
      E('CR', 370, 230, 60, 60, 'Coll.\nretour', { _a: [0, 30], _b: [60, 30] }),
      E('B1', 480, 25, 90, 30, 'Boucle séjour', { _a: [0, 15], _b: [90, 15] }),
      E('B2', 480, 75, 90, 30, 'Boucle cuisine', { _a: [0, 15], _b: [90, 15] }),
      E('B3', 480, 125, 90, 30, 'Boucle chambre', { _a: [0, 15], _b: [90, 15] })
    ], f: [
      F('GE._d', 'V3._a', 'dep', { h: true }), F('V3._c', 'CI._a', 'dep'), F('CI._b', 'CD._a', 'dep', { h: true }),
      F('CD.b1', 'B1._a', 'dep', { h: true }), F('CD.b2', 'B2._a', 'dep', { h: true }), F('CD.b3', 'B3._a', 'dep', { h: true }),
      ...['B1', 'B2', 'B3'].map(b => F(b + '._b', 'CR._b', 'ret', { v: [[600, { B1: 40, B2: 90, B3: 140 }[b]], [600, 260]] })),
      F('CR._a', 'GE._r', 'ret', { v: [[190, 260], [190, 175]] }), F([190, 175], 'V3._b', 'ret')
    ], note: 'La vanne 3 voies mélange le départ avec un peu de retour pour envoyer 30 à 40 °C dans le plancher. Une boucle fait 100 à 120 m maximum.' }
  },

  thermostat: {
    v3d: { pieces: [
      P([[-2, 3, -1], [22, 3, -1], [22, 3, 12], [-2, 3, 12]], K.mur),
      B(0, 2, 5, 3, 0.8, 4, K.blanc, 'Thermostat d\'ambiance'),
      B(0.4, 1.9, 6.6, 2.2, 0.15, 1.8, '#212529', { l: 'Écran', la: [1.5, 1.9, 6] }),
      T([[1.5, 1.5, 9.5], [6, 0, 11], [12, 0, 11], [15.5, 1.2, 9]], '#0ea5e9', 2, { d: true, f: true, l: 'Ordre radio ou filaire', la: [9, 0, 11] }),
      B(13, 0.5, 0, 6, 2.5, 9, K.blanc, 'Chaudière ou PAC'),
      B(13.8, 0.3, 6.5, 2, 0.3, 1.2, '#868e96', { l: 'Récepteur', la: [14.8, 0.3, 6] }),
      B(21, 2.5, 7, 1.6, 0.6, 1.6, K.blanc, { l: 'Sonde extérieure', la: [21.8, 2.8, 9] })
    ] },
    cab: { titre: 'Thermostat filaire sur la chaudière', el: [
      E('TH', 20, 20, 120, 70, 'Thermostat\nd\'ambiance', { C: [30, 70], NO: [90, 70] }),
      E('CH', 20, 170, 260, 80, 'Chaudière : bornier « thermostat »', { TA1: [50, 0], TA2: [110, 0], SE1: [190, 0], SE2: [230, 0] }),
      E('SE', 180, 30, 90, 40, 'Sonde\nextérieure', { _a: [30, 40], _b: [60, 40] })
    ], f: [
      F('TH.C', 'CH.TA1', 'cmd'), F('TH.NO', 'CH.TA2', 'cmd', { m: 130 }),
      F('SE._a', 'CH.SE1', 'cmd', { m: 110 }), F('SE._b', 'CH.SE2', 'cmd', { m: 120 })
    ], note: 'Contact sec : le thermostat ferme un contact, la chaudière démarre. Avant de brancher, retirer le pont présent sur le bornier. Un thermostat radio a un récepteur câblé au même endroit.' }
  },

  robinetthermo: {
    v3d: { pieces: [
      C(0, 0, 0, 0.8, 4, K.laiton, { ax: 'x', l: 'Corps de robinet', la: [2, 0, 0.8] }),
      C(2, 0, 0.8, 0.5, 1.2, K.alu, { l: 'Pointeau et ressort', la: [2, 0, 2] }),
      C(2, 0, 2, 1.3, 3.8, K.blanc, { o: 0.35, l: 'Tête thermostatique', la: [2, 0, 6.2] }),
      C(2, 0, 2.6, 0.7, 2.4, '#ffe066', { l: 'Bulbe (cire ou liquide)', la: [2, 0, 3.8] }),
      T([[-3, 0, 0], [0, 0, 0]], K.dep, 6, { f: true, l: 'Arrivée chaude', la: [-3, 0, 0] }),
      T([[4, 0, 0], [7, 0, 0]], K.dep, 6, { f: true, l: 'Vers le radiateur', la: [7, 0, 0] })
    ] },
    cab: { titre: 'Robinet thermostatique et coude de réglage', el: [
      E('RT', 30, 30, 100, 50, 'Robinet\nthermostatique', { _a: [0, 25], _b: [100, 25] }),
      E('RA', 170, 30, 200, 90, 'Radiateur', { _a: [0, 25], _b: [200, 70] }),
      E('CR', 400, 120, 100, 50, 'Coude de\nréglage', { _a: [0, 25], _b: [50, 50] })
    ], f: [
      F([-20, 55], 'RT._a', 'dep', 'départ'), F('RT._b', 'RA._a', 'dep'),
      F('RA._b', 'CR._a', 'ret', { h: true, m: 385 }), F('CR._b', [450, 220], 'ret', 'retour')
    ], note: 'La tête se monte sur le départ (en haut). Elle ne se pose pas dans la pièce du thermostat d\'ambiance, sinon les deux régulations se contrarient.' }
  },

  circulateur: {
    v3d: { pieces: [
      C(-6, 0, 0, 0.9, 4, K.ret, { ax: 'x' }),
      B(-2, -1.2, -1.2, 4, 2.4, 2.4, '#1971c2', { l: 'Corps de pompe (volute)', la: [0, -1.2, -1.5] }),
      C(0, 1.2, 0, 1.6, 4, '#1c7ed6', { ax: 'y', l: 'Moteur à rotor noyé', la: [0, 3, 1.6] }),
      B(-1.4, 5.2, -1.4, 2.8, 1.2, 2.8, K.noir, { l: 'Électronique et réglage', la: [0, 6, 1.6] }),
      C(2, 0, 0, 0.9, 4, K.ret, { ax: 'x' }),
      T([[-8, 0, 0], [-6, 0, 0]], K.ret, 8, { f: true, l: 'Aspiration', la: [-7, 0, 1.2] }),
      T([[6, 0, 0], [8, 0, 0]], K.ret, 8, { f: true, l: 'Refoulement', la: [7, 0, 1.2] })
    ] },
    cab: { titre: 'Circulateur entre deux vannes d\'isolement', el: [
      E('V1', 40, 40, 60, 40, 'Vanne', { _a: [0, 20], _b: [60, 20] }),
      E('CI', 160, 25, 100, 70, 'Circulateur', { _a: [0, 35], _b: [100, 35], L: [30, 70], N: [70, 70] }),
      E('V2', 320, 40, 60, 40, 'Vanne', { _a: [0, 20], _b: [60, 20] }),
      E('DJ', 160, 160, 100, 50, 'Alimentation\n230 V', { L: [30, 0], N: [70, 0] })
    ], f: [
      F([-20, 60], 'V1._a', 'ret', 'retour'), F('V1._b', 'CI._a', 'ret'), F('CI._b', 'V2._a', 'ret'), F('V2._b', [440, 60], 'ret', 'vers le générateur'),
      F('DJ.L', 'CI.L', 'ph'), F('DJ.N', 'CI.N', 'n')
    ], note: 'La flèche sur le corps indique le sens de l\'eau. Axe du moteur toujours horizontal. Les vannes permettent de changer la pompe sans vidanger.' }
  },

  radiateur: {
    v3d: { pieces: [
      P([[-2, 2, -6], [16, 2, -6], [16, 2, 10], [-2, 2, 10]], K.mur),
      B(0, 0.3, 0, 12, 1.6, 6, K.blanc, 'Radiateur à inertie'),
      B(1, 0.2, 1, 10, 0.2, 4, '#dee2e6', { l: 'Corps de chauffe', la: [6, 0.2, 3] }),
      B(10.4, 0.1, 4.6, 1.2, 0.2, 1, K.noir, { l: 'Thermostat', la: [11, 0.1, 5.8] }),
      B(13, 1.4, -3, 2, 0.6, 2, K.blanc, { l: 'Boîte de sortie de câble', la: [14, 1.4, -3.4] }),
      T([[11.5, 1, 0], [11.5, 1, -2], [13.4, 1.5, -2]], K.ph, 2.5, { f: true, l: 'Phase', la: [12, 1, -1.5] }),
      T([[11, 1, 0], [11, 1, -2.5], [13.8, 1.5, -2.5]], K.n, 2.5),
      T([[10.5, 1, 0], [10.5, 1, -3], [14.2, 1.5, -3]], '#495057', 2.5, { l: 'Fil pilote', la: [10, 1, -3.5] })
    ] },
    cab: { titre: 'Radiateurs électriques avec fil pilote', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n20 A', din()),
      E('PR', 150, 20, 120, 60, 'Programmateur\nou gestionnaire', { FP: [60, 60] }),
      E('R1', 60, 170, 110, 60, 'Radiateur 1', { N: [20, 0], L: [50, 0], FP: [85, 0], 'N~': [20, 60], 'L~': [50, 60] }),
      E('R2', 260, 170, 110, 60, 'Radiateur 2', { N: [20, 0], L: [50, 0], FP: [85, 0] })
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.N~', 'R1.N', 'n', { m: 130 }), F('DJ.L~', 'R1.L', 'ph', { m: 120 }),
      F('R1.N~', 'R2.N', 'n', { v: [[80, 260], [280, 260]] }), F('R1.L~', 'R2.L', 'ph', { v: [[110, 250], [310, 250]] }),
      F('PR.FP', 'R1.FP', 'fp', { m: 110 }), F('PR.FP', 'R2.FP', 'fp', { m: 110, l: 'fil pilote' })
    ], note: 'Radiateurs en classe II : pas de terre, trois fils (phase, neutre, fil pilote). Le fil pilote ne doit jamais toucher le neutre : il porte des ordres en 230 V.' }
  },

  poele: {
    v3d: { pieces: [
      B(0, 0, 0, 6, 6, 10, '#495057', { o: 0.4, l: 'Poêle', la: [3, 3, 10.2] }),
      B(0.8, 3, 6, 4.4, 2.8, 3.8, K.bois, { l: 'Réservoir de granulés', la: [3, 4.4, 9.8] }),
      T([[3, 3.5, 6], [3, 2.5, 4.5]], K.alu, 5, { f: true, l: 'Vis sans fin', la: [3.5, 3, 5.5] }),
      B(2, 1, 2.8, 2, 2, 1.2, K.orange, { l: 'Creuset (flamme)', la: [3, 1, 3.6] }),
      B(0.6, -0.1, 2, 4.8, 0.2, 4.5, K.verre, { o: 0.6, l: 'Vitre', la: [1, -0.1, 6.5] }),
      C(3, 5.2, 1, 0.9, 0.8, K.noir, { ax: 'y', l: 'Extracteur de fumées', la: [3, 6, 1.5] }),
      T([[3, 6, 1], [3, 8, 1], [3, 8, 16]], K.ev, 7, { f: true, l: 'Conduit de fumée', la: [3, 8, 14] }),
      T([[0, 3, 1], [-3, 3, 1]], K.air, 5, { f: true, l: 'Air de combustion', la: [-3, 3, 1] }),
      T([[3, 0, 9], [3, -3, 9]], K.rouge, 4, { f: true, l: 'Air chaud', la: [3, -3, 9] })
    ] },
    cab: { titre: 'Raccordements d\'un poêle à granulés', el: [
      E('PO', 120, 80, 160, 120, 'Poêle\nà granulés', { _f: [130, 0], _a: [30, 120], _e: [160, 100], _c: [0, 50] }),
      E('PR', 340, 160, 100, 46, 'Prise 230 V', { _a: [0, 20] })
    ], f: [
      F('PO._f', [250, -10], 'fum', 'conduit ou ventouse'), F([30, 230], 'PO._a', 'an', { v: [[150, 230]], l: 'air extérieur' }),
      F('PO._e', 'PR._a', 'ph', { h: true }), F('PO._c', [20, 130], 'av', 'chaleur dans la pièce')
    ], note: 'Le poêle a besoin d\'électricité : en cas de coupure, il s\'arrête (onduleur conseillé). Raccordement des fumées selon le DTU et la notice, ramonage obligatoire.' }
  },

  vasexp: {
    v3d: { pieces: [
      C(0, 0, 0, 3, 7, K.rouge, { o: 0.35, l: 'Vase d\'expansion', la: [0, 0, 7.4] }),
      C(0, 0, 3.4, 2.9, 0.2, '#212529', { l: 'Membrane', la: [2, 0, 3.6] }),
      C(0, 0, 3.6, 2.8, 3.3, '#e7f5ff', { o: 0.4, l: 'Air (précharge)', la: [-1, 0, 5.5] }),
      C(0, 0, 0.1, 2.8, 3.2, K.bleu, { o: 0.45, l: 'Eau du chauffage', la: [-1, 0, 1.5] }),
      C(0, 0, 7, 0.3, 0.8, K.noir, { l: 'Valve de gonflage', la: [0, 0, 8] }),
      T([[0, 0, 0], [0, 0, -3], [6, 0, -3]], K.ret, 4, { f: true, l: 'Raccord au retour', la: [4, 0, -3] })
    ] },
    cab: { titre: 'Vase d\'expansion et sécurité sur le circuit', el: [
      E('GE', 20, 40, 110, 70, 'Chaudière\nou PAC', { _d: [110, 20], _r: [110, 55] }),
      E('SO', 190, 130, 70, 36, 'Soupape\n3 bar', { _a: [35, 0] }),
      E('MA', 290, 130, 70, 36, 'Mano-\nmètre', { _a: [35, 0] }),
      E('VE', 400, 120, 80, 70, 'Vase', { _a: [40, 0] }),
      E('EM', 480, 30, 90, 50, 'Émetteurs', { _d: [0, 15], _r: [0, 40] })
    ], f: [
      F('GE._d', 'EM._d', 'dep', { v: [[150, 60], [150, 45], [480, 45]] }), F('EM._r', 'GE._r', 'ret', { v: [[440, 70], [440, 95], [130, 95]] }),
      F([225, 95], 'SO._a', 'ret'), F([325, 95], 'MA._a', 'ret'), F([440, 95], 'VE._a', 'ret')
    ], note: 'Précharge à vérifier circuit vidé (souvent 1 à 1,5 bar). Pression à froid de l\'installation : 1 à 1,5 bar en maison.' }
  },

  vanne3v: {
    v3d: { pieces: [
      B(-1.5, -1.5, -1.5, 3, 3, 3, K.laiton, { l: 'Corps 3 voies', la: [0, -1.5, -1.8] }),
      C(0, 0, 1.5, 1.4, 3, K.noir, { l: 'Moteur', la: [0, 0, 4.5] }),
      T([[-7, 0, 0], [-1.5, 0, 0]], K.dep, 7, { f: true, l: 'Eau chaude du générateur', la: [-6, 0, 0.8] }),
      T([[0, 6, 0], [0, 1.5, 0]], K.ret, 7, { f: true, l: 'Retour mélangé', la: [0, 6, 0.8] }),
      T([[1.5, 0, 0], [7, 0, 0]], '#f08c00', 7, { f: true, l: 'Départ tempéré', la: [6, 0, 0.8] }),
      C(5, 0, 0.6, 0.4, 1.4, K.alu, { l: 'Sonde de départ', la: [5, 0, 2.2] })
    ] },
    cab: { titre: 'Vanne 3 voies mélangeuse', el: [
      E('GE', 20, 40, 100, 80, 'Générateur', { _d: [100, 20], _r: [100, 65] }),
      E('V3', 190, 20, 70, 60, 'V3V', { A: [0, 20], B: [35, 60], AB: [70, 20] }),
      E('CI', 300, 20, 70, 40, 'Circ.', { _a: [0, 20], _b: [70, 20] }),
      E('PL', 420, 20, 100, 120, 'Plancher', { _d: [0, 20], _r: [0, 100] })
    ], f: [
      F('GE._d', 'V3.A', 'dep', { h: true }), F('V3.AB', 'CI._a', 'dep'), F('CI._b', 'PL._d', 'dep'),
      F('PL._r', 'GE._r', 'ret', { v: [[225, 120], [120, 120], [120, 105]] }), F([225, 120], 'V3.B', 'ret')
    ], note: 'A : eau chaude, B : retour, AB : mélange. La régulation ouvre plus la voie A quand il fait froid dehors.' }
  },

  filtremag: {
    v3d: { pieces: [
      C(0, 0, 0, 2, 7, K.blanc, { o: 0.35, l: 'Corps du filtre', la: [0, 0, 7.3] }),
      C(0, 0, 0.6, 0.45, 6, '#495057', { l: 'Barreau aimanté', la: [0, 0, 6.8] }),
      C(0, 0, 0.1, 1.9, 1.4, '#5c3d1e', { o: 0.7, l: 'Boues', la: [-1.5, 0, 1] }),
      T([[-6, 0, 5], [-2, 0, 5]], K.ret, 6, { f: true, l: 'Retour sale', la: [-5, 0, 5.8] }),
      T([[2, 0, 5], [6, 0, 5]], K.ret, 6, { f: true, l: 'Vers la chaudière', la: [5, 0, 5.8] }),
      C(0, 0, -1.6, 0.4, 1.6, K.laiton, { l: 'Vidange', la: [0, 0, -1.8] })
    ] },
    cab: { titre: 'Filtre magnétique sur le retour', el: [
      E('EM', 20, 20, 120, 60, 'Radiateurs', { _r: [120, 45], _d: [120, 15] }),
      E('FM', 200, 100, 90, 60, 'Filtre\nmagnétique', { _a: [0, 30], _b: [90, 30] }),
      E('GE', 360, 20, 120, 140, 'Chaudière\nou PAC', { _r: [0, 110], _d: [0, 30] })
    ], f: [
      F('GE._d', 'EM._d', 'dep', { h: true, l: 'départ' }),
      F('EM._r', 'FM._a', 'ret', { h: true, m: 170 }), F('FM._b', 'GE._r', 'ret', { h: true, m: 320 })
    ], note: 'Toujours sur le retour, juste avant le générateur, avec des vannes pour l\'isoler pendant le nettoyage.' }
  }
};
