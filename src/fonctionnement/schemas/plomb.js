import { B, C, T, P, E, F, K, din } from './outils.js';

// Plomberie et eau chaude
const cuve = (o) => C(0, 0, 0, 3, 12, K.blanc, { o: 0.3, ...o });

export default {
  cumulus: {
    v3d: { pieces: [
      cuve({ l: 'Cuve émaillée', la: [0, 0, 12.3] }),
      C(0, 0, 9, 2.9, 2.9, K.ec, { o: 0.35, l: 'Eau chaude (en haut)', la: [-2, 0, 10.5] }),
      C(0, 0, 0.2, 2.9, 3, K.ef, { o: 0.35, l: 'Eau froide (en bas)', la: [-2, 0, 1.5] }),
      C(0.8, 0, 0.2, 0.35, 4.5, K.rouge, { l: 'Résistance', la: [0.8, 0, 4.7] }),
      C(-0.8, 0, 0.2, 0.25, 3.5, '#868e96', { l: 'Anode', la: [-0.8, 0, 3.7] }),
      B(1.5, -3, 0.5, 1.4, 0.4, 1.4, K.noir, { l: 'Thermostat', la: [2.2, -3, 2.1] }),
      T([[-1, 0, 0.5], [-1, 0, -3], [-4, 0, -3]], K.ef, 4, { f: true, l: 'Arrivée eau froide', la: [-4, 0, -3] }),
      T([[1, 0.5, 11], [1, 0.5, -3], [4, 0.5, -3]], K.ec, 4, { f: true, l: 'Sortie eau chaude (tube plongeur)', la: [4, 0.5, -3] })
    ] },
    cab: { titre: 'Raccordement d\'un chauffe-eau électrique', el: [
      E('CU', 180, 20, 140, 170, 'Chauffe-eau', { _f: [30, 170], _c: [110, 170], L: [140, 40], N: [140, 70], PE: [140, 100] }),
      E('DI', 140, 230, 70, 30, 'Raccord\ndiélectrique', { _a: [40, 0], _b: [40, 30] }),
      E('DI2', 270, 230, 70, 30, 'Raccord\ndiélectrique', { _a: [20, 0], _b: [20, 30] }),
      E('GS', 140, 300, 80, 40, 'Groupe de\nsécurité', { _a: [40, 0], _b: [40, 40], _s: [0, 20] }),
      E('SI', 40, 300, 60, 40, 'Siphon', { _a: [60, 20], _b: [30, 40] }),
      E('KM', 420, 40, 110, 110, 'Contacteur\nHC et disj.\n20 A', { L: [0, 20], N: [0, 50], PE: [0, 80] })
    ], f: [
      F([180, 420], 'GS._b', 'ef', 'eau froide'), F('GS._a', 'DI._b', 'ef'), F('DI._a', 'CU._f', 'ef'),
      F('CU._c', 'DI2._a', 'ec'), F('DI2._b', [290, 420], 'ec', 'eau chaude'),
      F('GS._s', 'SI._a', 'ev', { h: true }), F('SI._b', [70, 420], 'ev'),
      F('KM.L', 'CU.L', 'ph', { h: true }), F('KM.N', 'CU.N', 'n', { h: true }), F('KM.PE', 'CU.PE', 'pe', { h: true })
    ], note: 'Le groupe de sécurité (7 bar) est obligatoire sur l\'eau froide, sans aucune vanne entre lui et le chauffe-eau. Raccords diélectriques sur les tubes cuivre.' }
  },

  groupesecu: {
    v3d: { pieces: [
      B(-1.5, -1.5, 0, 3, 3, 5, K.laiton, { l: 'Corps', la: [0, -1.5, 2.5] }),
      C(0, 0, 5, 1.1, 1.6, K.rouge, { l: 'Soupape 7 bar (manette)', la: [0, 0, 6.6] }),
      C(-1.5, 0, 1.2, 0.8, 2, K.bleu, { ax: 'x', l: 'Robinet d\'arrêt', la: [-3, 0, 2.2] }),
      C(0, 0, -2.5, 1.2, 2.5, K.blanc, { o: 0.6, l: 'Entonnoir et siphon', la: [2, 0, -1.2] }),
      T([[0, 0, -2.5], [0, 0, -6]], K.ev, 5, { f: true, l: 'Vers l\'égout', la: [0, 0, -6] }),
      T([[0, 0, 8], [0, 0, 11]], K.ef, 5, { f: true, l: 'Vers le chauffe-eau', la: [0, 0, 11] }),
      T([[-7, 0, 1.2], [-3, 0, 1.2]], K.ef, 5, { f: true, l: 'Eau froide', la: [-7, 0, 1.2] })
    ] },
    cab: { titre: 'Place du groupe de sécurité', el: [
      E('RE', 20, 220, 90, 40, 'Réducteur\n3 bar', { _i: [0, 20], _a: [90, 20] }),
      E('GS', 170, 200, 100, 80, 'Groupe de\nsécurité', { _a: [0, 40], _b: [50, 0], _c: [50, 80] }),
      E('CU', 160, 20, 120, 120, 'Chauffe-eau', { _a: [60, 120] }),
      E('SI', 195, 320, 50, 40, 'Siphon', { _a: [25, 0], _b: [25, 40] })
    ], f: [
      F([-40, 240], 'RE._i', 'ef', 'eau froide'), F('RE._a', 'GS._a', 'ef', { h: true }),
      F('GS._b', 'CU._a', 'ef', 'aucune vanne ici'), F('GS._c', 'SI._a', 'ev'), F('SI._b', [220, 410], 'ev', 'égout')
    ], note: 'La soupape s\'ouvre quand la pression dépasse 7 bar : quelques gouttes en chauffe sont normales. Manœuvrer la manette une fois par mois.' }
  },

  reducteur: {
    v3d: { pieces: [
      T([[-8, 0, 0], [-2, 0, 0]], K.ef, 7, { f: true, l: 'Réseau (5 à 10 bar)', la: [-7, 0, 1] }),
      B(-2, -1.6, -1.6, 4, 3.2, 3.2, K.laiton, { o: 0.6, l: 'Corps', la: [0, -1.6, -1.9] }),
      C(0, 0, 1.6, 1.6, 3.5, K.alu, { l: 'Cloche et ressort', la: [0, 0, 5.1] }),
      C(0, 0, 1.4, 1.5, 0.2, '#212529', { l: 'Membrane', la: [1.6, 0, 1.6] }),
      C(0, 0, 5.1, 0.4, 1.2, K.noir, { l: 'Vis de réglage', la: [0, 0, 6.6] }),
      C(0, -1.6, 0.6, 0.8, 0.6, K.blanc, { ax: 'y', l: 'Manomètre', la: [0, -2.2, 1.5] }),
      T([[2, 0, 0], [8, 0, 0]], K.ef, 7, { f: true, l: 'Maison (3 bar)', la: [7, 0, 1] })
    ] },
    cab: { titre: 'Arrivée d\'eau dans la maison', el: [
      E('CO', 20, 60, 80, 40, 'Compteur', { _a: [0, 20], _b: [80, 20] }),
      E('VA', 130, 60, 60, 40, 'Vanne', { _a: [0, 20], _b: [60, 20] }),
      E('FI', 220, 60, 70, 40, 'Filtre', { _a: [0, 20], _b: [70, 20] }),
      E('RD', 320, 55, 90, 50, 'Réducteur', { _a: [0, 25], _b: [90, 25] }),
      E('MA', 440, 60, 90, 40, 'Maison', { _a: [0, 20] })
    ], f: [
      F([-30, 80], 'CO._a', 'ef', 'réseau'), F('CO._b', 'VA._a', 'ef'), F('VA._b', 'FI._a', 'ef'), F('FI._b', 'RD._a', 'ef'), F('RD._b', 'MA._a', 'ef', '3 bar')
    ], note: 'Le filtre se met avant le réducteur pour le protéger. Pression conseillée dans la maison : 3 bar.' }
  },

  adoucisseur: {
    v3d: { pieces: [
      C(0, 0, 0, 1.6, 11, '#1971c2', { o: 0.4, l: 'Bouteille de résine', la: [0, 0, 11.3] }),
      ...Array.from({ length: 18 }, (_, i) => C(Math.cos(i) * 0.8, Math.sin(i * 1.7) * 0.8, 1 + (i % 9) * 0.9, 0.25, 0.25, '#ffd43b')),
      B(-1.6, -1.6, 11, 3.2, 3.2, 1.6, K.noir, { l: 'Vanne et programmateur', la: [0, -1.6, 12.6] }),
      B(3, -2.5, 0, 5, 5, 8, K.blanc, { o: 0.4, l: 'Bac à sel', la: [5.5, 0, 8.3] }),
      B(3.2, -2.3, 0.2, 4.6, 4.6, 3, '#f8f9fa', { l: 'Saumure', la: [5.5, 0, 3.2] }),
      T([[-5, 0, 11.5], [-1.6, 0, 11.5]], K.ef, 5, { f: true, l: 'Eau dure', la: [-4, 0, 12.3] }),
      T([[1.6, 0.6, 12], [3, 0.6, 14], [8, 0.6, 14]], K.ef, 5, { f: true, l: 'Eau adoucie', la: [7, 0.6, 14.8] }),
      T([[-1, 1.6, 11.5], [-1, 4, 11.5], [-1, 4, -1]], K.ev, 3, { l: 'Égout (régénération)', la: [-1, 4, 2] })
    ] },
    cab: { titre: 'Pose d\'un adoucisseur avec by-pass', el: [
      E('CO', 10, 100, 80, 40, 'Compteur\net clapet', { _a: [0, 20], _b: [80, 20] }),
      E('BP', 150, 80, 110, 80, 'By-pass\n(3 vannes)', { _a: [0, 40], _b: [110, 40], _c: [30, 80], _d: [80, 80] }),
      E('AD', 150, 210, 110, 70, 'Adoucisseur', { _a: [30, 0], _b: [80, 0], _e: [110, 50] }),
      E('JA', 320, 20, 110, 40, 'Robinet\njardin (dure)', { _a: [0, 20] }),
      E('MA', 330, 100, 100, 40, 'Maison', { _a: [0, 20] }),
      E('EG', 330, 240, 80, 40, 'Égout', { _a: [0, 20] })
    ], f: [
      F([-30, 120], 'CO._a', 'ef'), F('CO._b', 'BP._a', 'ef'), F('BP._c', 'AD._a', 'ef'), F('AD._b', 'BP._d', 'ef'),
      F('BP._b', 'MA._a', 'ef', 'eau adoucie'), F('CO._b', 'JA._a', 'ef', { v: [[110, 120], [110, 40]] }),
      F('AD._e', 'EG._a', 'ev', { h: true })
    ], note: 'Le robinet du jardin et l\'eau de boisson (cuisine) peuvent rester en eau non adoucie. Dureté résiduelle conseillée : 8 à 15 °f. Le by-pass permet l\'entretien sans couper l\'eau.' }
  },

  disconnecteur: {
    v3d: { pieces: [
      T([[-8, 0, 0], [-2.5, 0, 0]], K.ef, 6, { f: true, l: 'Réseau public', la: [-7, 0, 1] }),
      B(-2.5, -1.6, -1.6, 5, 3.2, 3.2, K.laiton, { o: 0.5, l: 'Disconnecteur BA', la: [0, -1.6, 1.8] }),
      C(-1.4, 0, -1, 0.8, 1.8, '#868e96', { ax: 'x', l: 'Clapet amont', la: [-1.4, 0, 0.6] }),
      C(0.4, 0, -1, 0.8, 1.8, '#868e96', { ax: 'x', l: 'Clapet aval', la: [1.4, 0, 0.6] }),
      C(0, 0, -4.6, 1.2, 3, K.blanc, { o: 0.6, l: 'Décharge à l\'égout', la: [2, 0, -3.5] }),
      T([[2.5, 0, 0], [8, 0, 0]], K.ef, 6, { f: true, l: 'Installation à risque', la: [7, 0, 1] })
    ] },
    cab: { titre: 'Protection du réseau d\'eau potable', el: [
      E('RE', 10, 60, 90, 40, 'Réseau\npublic', { _a: [90, 20] }),
      E('DI', 150, 50, 120, 60, 'Disconnecteur\n(type BA)', { _a: [0, 30], _b: [120, 30], _c: [60, 60] }),
      E('IN', 320, 50, 130, 60, 'Chauffage, arrosage,\neau de pluie', { _a: [0, 30] }),
      E('EG', 180, 160, 60, 36, 'Égout', { _a: [30, 0] })
    ], f: [
      F('RE._a', 'DI._a', 'ef'), F('DI._b', 'IN._a', 'ef'), F('DI._c', 'EG._a', 'ev', 'décharge')
    ], note: 'Si la pression du réseau baisse, le disconnecteur vide la zone intermédiaire à l\'égout : l\'eau de l\'installation ne peut pas revenir vers le réseau. Contrôle annuel obligatoire pour le type BA.' }
  },

  relevage: {
    v3d: { pieces: [
      P([[-6, -6, 0], [14, -6, 0], [14, 8, 0], [-6, 8, 0]], K.sol),
      C(0, 0, -7, 3, 7, K.gris, { o: 0.35, l: 'Cuve', la: [0, 0, 0.3] }),
      C(0, 0, -6.8, 1.2, 2.5, '#1971c2', { l: 'Pompe', la: [0, 0, -4.3] }),
      C(1.8, 0, -4, 0.5, 0.8, K.orange, { l: 'Flotteur', la: [2.2, 0, -3] }),
      C(0, 0, -6.8, 2.8, 3, K.bleu, { o: 0.3 }),
      T([[0, 0, -4.3], [0, 0, 4], [4, 0, 6], [10, 0, 6]], K.ev, 4, { f: true, l: 'Refoulement + clapet', la: [3, 0, 5.5] }),
      T([[-8, 0, -2], [-3, 0, -2]], K.ev, 6, { f: true, l: 'Eaux usées (sous-sol)', la: [-7, 0, -1.2] })
    ] },
    cab: { titre: 'Poste de relevage', el: [
      E('AP', 10, 40, 110, 50, 'Lave-linge,\ndouche (sous-sol)', { _a: [110, 25] }),
      E('PR', 170, 100, 130, 110, 'Cuve + pompe\n+ flotteur', { _a: [0, 15], _b: [100, 0], L: [40, 110], N: [70, 110], PE: [100, 110] }),
      E('CA', 200, 20, 70, 36, 'Clapet', { _a: [70, 18], _b: [30, 36] }),
      E('EG', 340, 20, 100, 36, 'Égout', { _a: [0, 18] }),
      E('DJ', 170, 260, 130, 40, 'Prise ou disj. 30 mA', { L: [40, 0], N: [70, 0], PE: [100, 0] })
    ], f: [
      F('AP._a', 'PR._a', 'ev', { h: true, m: 150 }), F('PR._b', 'CA._b', 'ev', { v: [[270, 70], [230, 70]] }), F('CA._a', 'EG._a', 'ev', 'col de cygne'),
      F('DJ.L', 'PR.L', 'ph'), F('DJ.N', 'PR.N', 'n'), F('DJ.PE', 'PR.PE', 'pe')
    ], note: 'Le refoulement monte plus haut que le niveau de l\'égout (col de cygne) avant de redescendre. Le clapet empêche l\'eau de revenir dans la cuve.' }
  },

  broyeur: {
    v3d: { pieces: [
      P([[-4, 6, 0], [18, 6, 0], [18, 6, 12], [-4, 6, 12]], K.mur),
      B(0, -2, 0, 4, 6, 4, K.blanc, 'WC'),
      B(5, 2, 0, 6, 3, 4, K.blanc, { o: 0.4, l: 'Broyeur', la: [8, 3.5, 4.3] }),
      C(8, 3.5, 0.3, 1.2, 0.6, K.alu, { l: 'Couteaux', la: [6.5, 3.5, 1] }),
      C(8, 3.5, 0.9, 0.9, 2, '#1971c2', { l: 'Moteur', la: [9.5, 3.5, 2.5] }),
      B(6, 4.8, 2.5, 1, 0.6, 1, K.noir, { l: 'Pressostat', la: [6.5, 4.8, 3.6] }),
      T([[4, 2, 1], [5, 2.5, 1]], K.ev, 7, { f: true }),
      T([[10, 3.5, 3.5], [10, 3.5, 10], [17, 3.5, 10]], K.ev, 3.5, { f: true, l: 'Évacuation Ø 32 à 40', la: [14, 3.5, 10] })
    ] },
    cab: { titre: 'WC avec sanibroyeur', el: [
      E('WC', 20, 120, 90, 70, 'WC', { _a: [90, 45] }),
      E('LV', 20, 30, 90, 40, 'Lavabo', { _a: [90, 20] }),
      E('BR', 160, 110, 130, 80, 'Broyeur', { _a: [0, 55], _b: [0, 20], _c: [100, 0], L: [40, 80], N: [70, 80], PE: [100, 80] }),
      E('EG', 360, 20, 100, 36, 'Évacuation', { _a: [0, 18] }),
      E('PR', 160, 240, 130, 40, 'Prise 30 mA dédiée', { L: [40, 0], N: [70, 0], PE: [100, 0] })
    ], f: [
      F('WC._a', 'BR._a', 'ev'), F('LV._a', 'BR._b', 'ev', { h: true, m: 135 }), F('BR._c', 'EG._a', 'ev', { v: [[260, 38]] }),
      F('PR.L', 'BR.L', 'ph'), F('PR.N', 'BR.N', 'n'), F('PR.PE', 'BR.PE', 'pe')
    ], note: 'Solution de dépannage quand on ne peut pas rejoindre l\'évacuation par gravité. Un WC broyeur ne doit pas être le seul WC du logement (règlement sanitaire).' }
  },

  mitigeurthermo: {
    v3d: { pieces: [
      C(-4, 0, 0, 1.3, 8, K.alu, { ax: 'x', l: 'Corps du mitigeur', la: [0, 0, 1.4] }),
      C(-5.2, 0, 0, 1.4, 1.2, K.alu, { ax: 'x', l: 'Bouton débit', la: [-5, 0, 1.6] }),
      C(4, 0, 0, 1.4, 1.2, K.alu, { ax: 'x', l: 'Bouton 38 °C (butée)', la: [5, 0, 1.6] }),
      C(-1, 0, 0, 0.8, 3, '#ffd43b', { ax: 'x', o: 0.9, l: 'Cartouche thermostatique', la: [0.5, 0, -1] }),
      T([[-3, 2.5, -1], [-3, 0, -1]], K.ec, 4, { f: true, l: 'Eau chaude', la: [-3, 3, -1.5] }),
      T([[3, 2.5, -1], [3, 0, -1]], K.ef, 4, { f: true, l: 'Eau froide', la: [3, 3, -1.5] }),
      T([[0, 0, -1.3], [0, 0, -5]], '#f08c00', 5, { f: true, l: 'Vers la douche (38 °C)', la: [0, 0, -5] })
    ] },
    cab: { titre: 'Raccordement d\'un mitigeur thermostatique', el: [
      E('MI', 120, 100, 200, 60, 'Mitigeur thermostatique', { _c: [30, 0], _f: [170, 0], _o: [100, 60] }),
      E('PO', 170, 220, 100, 40, 'Douchette', { _a: [50, 0] })
    ], f: [
      F([150, 20], 'MI._c', 'ec', 'eau chaude à gauche'), F([290, 20], 'MI._f', 'ef', 'eau froide à droite'), F('MI._o', 'PO._a', 'mi', 'mélange')
    ], note: 'Eau chaude à gauche, froide à droite. Clapets anti-retour intégrés : à nettoyer si la température varie. Raccords excentrés pour rattraper l\'entraxe (150 mm).' }
  },

  chasse: {
    v3d: { pieces: [
      B(0, 0, 6, 8, 3.5, 6, K.blanc, { o: 0.3, l: 'Réservoir', la: [4, 1.75, 12.3] }),
      B(0.2, 0.2, 6.2, 7.6, 3.1, 3.5, K.bleu, { o: 0.3 }),
      C(1.5, 1.75, 6.2, 0.35, 5.2, K.alu, { l: 'Robinet flotteur', la: [1.5, 1.75, 11.6] }),
      C(1.5, 1.75, 8.6, 0.8, 1.2, K.orange, { l: 'Flotteur', la: [0.5, 1.75, 9.4] }),
      C(5, 1.75, 6, 1.1, 0.4, '#212529', { l: 'Joint de soupape', la: [6.6, 1.75, 6.4] }),
      C(5, 1.75, 6.4, 0.9, 4.5, K.blanc, { o: 0.9, l: 'Mécanisme de chasse', la: [5, 1.75, 11] }),
      B(4.2, 1.2, 12, 1.6, 1.1, 0.4, '#868e96', { l: 'Bouton 3 / 6 L', la: [5, 1.75, 12.8] }),
      B(1, -1, 0, 6, 5.5, 5.5, K.blanc, { o: 0.9, l: 'Cuvette', la: [4, 1, 3] }),
      T([[-3, 1.75, 7], [1.5, 1.75, 7]], K.ef, 3, { f: true, l: 'Arrivée d\'eau', la: [-3, 1.75, 7.8] })
    ] },
    cab: { titre: 'Alimentation et fonctionnement d\'une chasse', el: [
      E('RA', 30, 120, 70, 36, 'Robinet\nd\'arrêt', { _a: [35, 36], _b: [70, 18] }),
      E('RF', 140, 30, 110, 140, 'Robinet\nflotteur', { _a: [0, 108] }),
      E('ME', 280, 30, 110, 140, 'Mécanisme\nde chasse', { _b: [55, 140] }),
      E('CU', 230, 220, 110, 50, 'Cuvette', { _a: [55, 0] })
    ], f: [
      F([65, 230], 'RA._a', 'ef', 'eau froide'), F('RA._b', 'RF._a', 'ef', { h: true }), F('ME._b', 'CU._a', 'ev', 'chasse 3 ou 6 L')
    ], note: 'Si l\'eau coule en continu dans la cuvette : joint de soupape ou flotteur trop haut (l\'eau part par le trop-plein).' }
  },

  bati: {
    v3d: { pieces: [
      P([[-3, 5, -1], [11, 5, -1], [11, 5, 15], [-3, 5, 15]], K.mur),
      B(0, 2, 0, 0.4, 2, 14, '#868e96'), B(7.6, 2, 0, 0.4, 2, 14, '#868e96', { l: 'Châssis réglable', la: [7.8, 3, 14] }),
      B(0.4, 2, 0, 7.2, 2, 0.5, '#868e96'),
      B(1, 2.2, 8, 6, 2, 5, '#e9ecef', { o: 0.8, l: 'Réservoir encastré', la: [4, 3, 13] }),
      C(2.4, 2.1, 4.5, 0.3, 2, K.alu, { ax: 'y', l: 'Tiges de fixation', la: [2.4, 2, 5.2] }), C(5.6, 2.1, 4.5, 0.3, 2, K.alu, { ax: 'y' }),
      C(4, 2.5, 2, 1, 2.5, K.blanc, { ax: 'y', l: 'Pipe d\'évacuation Ø 90/100', la: [4, 4, 1] }),
      B(1.5, -4, 3, 5, 6, 3.5, K.blanc, { o: 0.85, l: 'Cuvette suspendue', la: [4, -2, 6.5] }),
      B(2.5, 1.6, 9.5, 3, 0.3, 2, '#495057', { l: 'Plaque de commande', la: [4, 1.6, 9] })
    ] },
    cab: { titre: 'Raccordements d\'un bâti-support', el: [
      E('BA', 150, 20, 160, 200, 'Bâti-support', { _a: [30, 40], _b: [80, 200] }),
      E('RA', 30, 40, 70, 40, 'Robinet\nd\'arrêt', { _a: [70, 20], _b: [35, 40] }),
      E('PL', 190, 60, 80, 50, 'Plaque', {}),
      E('EV', 180, 260, 100, 40, 'Chute Ø 100', { _a: [50, 0] })
    ], f: [
      F([65, 140], 'RA._b', 'ef', 'eau froide'), F('RA._a', 'BA._a', 'ef', { h: true }), F('BA._b', 'EV._a', 'ev', { v: [[230, 240]] })
    ], note: 'Fixer le bâti au sol et au mur (ou autoportant). Le robinet d\'arrêt est accessible par la trappe de la plaque de commande.' }
  },

  surpresseur: {
    v3d: { pieces: [
      C(0, 0, 0, 2.6, 6, K.rouge, { l: 'Réservoir à membrane', la: [0, 0, 6] }),
      C(-4, 0, 6.5, 1.4, 6, '#1971c2', { ax: 'x', l: 'Pompe', la: [-1, 0, 8] }),
      B(-1.6, -1, 8.4, 1.6, 1, 1.4, K.noir, { l: 'Pressostat', la: [-0.8, -1, 9.8] }),
      C(2.6, -1.2, 8, 0.8, 0.3, K.blanc, { ax: 'y', l: 'Manomètre', la: [2.6, -1.2, 9] }),
      T([[-9, 0, 6.5], [-5.5, 0, 6.5]], K.ef, 5, { f: true, l: 'Aspiration (puits, cuve)', la: [-8, 0, 7.4] }),
      T([[2, 0, 6.5], [7, 0, 6.5]], K.ef, 5, { f: true, l: 'Vers la maison', la: [6, 0, 7.4] }),
      T([[0, 0, 6], [0, 0, 6.5]], K.ef, 4)
    ] },
    cab: { titre: 'Surpresseur sur un puits ou une cuve', el: [
      E('PU', 10, 200, 90, 60, 'Puits\nou cuve', { _a: [45, 0] }),
      E('CR', 30, 150, 50, 30, 'Clapet', { _a: [25, 0], _b: [25, 30] }),
      E('PO', 140, 50, 110, 60, 'Pompe', { _a: [0, 30], _b: [110, 30], L: [30, 60], N: [70, 60] }),
      E('RE', 290, 120, 80, 70, 'Réservoir', { _a: [40, 0] }),
      E('PS', 290, 20, 80, 40, 'Pressostat', { _a: [40, 40] }),
      E('MA', 420, 60, 90, 40, 'Maison', { _a: [0, 20] }),
      E('DJ', 140, 180, 110, 40, 'Disj. 30 mA', { L: [30, 0], N: [70, 0] })
    ], f: [
      F('PU._a', 'CR._b', 'ef'), F('CR._a', 'PO._a', 'ef', { v: [[55, 80]] }), F('PO._b', 'MA._a', 'ef'),
      F([330, 80], 'RE._a', 'ef'), F([330, 80], 'PS._a', 'ef'),
      F('DJ.L', 'PO.L', 'ph'), F('DJ.N', 'PO.N', 'n')
    ], note: 'Aspiration de 7 à 8 m au maximum en surface ; au-delà, pompe immergée. Le réservoir se regonfle à 0,2 bar sous la pression de démarrage.' }
  },

  recup: {
    v3d: { pieces: [
      P([[-8, -8, 0], [14, -8, 0], [14, 8, 0], [-8, 8, 0]], '#c3a985', { o: 0.7 }),
      C(0, 0, -8, 4, 7, K.vert, { o: 0.45, l: 'Cuve enterrée', la: [0, 0, -1] }),
      C(0, 0, -7.8, 3.9, 4, K.bleu, { o: 0.35 }),
      C(1.5, 0, -7.6, 0.7, 2, K.noir, { l: 'Pompe immergée', la: [1.5, 0, -5.6] }),
      B(-9, -1, 0, 1, 2, 12, '#adb5bd', { l: 'Descente de gouttière', la: [-8.5, 0, 12] }),
      B(-8.5, -1, 1, 2, 2, 2, K.noir, { l: 'Filtre', la: [-7.5, 0, 3] }),
      T([[-7.5, 0, 1], [-7.5, 0, -2], [-3, 0, -2]], K.ef, 4, { f: true }),
      T([[1.5, 0, -5.6], [1.5, 0, 0.5], [10, 0, 0.5], [10, 0, 4]], '#7950f2', 3.5, { f: true, l: 'Eau non potable : WC, jardin', la: [7, 0, 0.5] }),
      T([[3.5, 0, -2], [12, 0, -2]], K.ev, 4, { l: 'Trop-plein', la: [11, 0, -2] })
    ] },
    cab: { titre: 'Récupération de l\'eau de pluie', el: [
      E('TO', 10, 20, 100, 40, 'Toiture', { _a: [50, 40] }),
      E('FI', 20, 100, 80, 40, 'Filtre', { _a: [40, 0], _b: [40, 40] }),
      E('CU', 10, 180, 100, 90, 'Cuve', { _a: [50, 0], _b: [100, 30], _c: [100, 70] }),
      E('UT', 220, 150, 120, 50, 'WC, lave-linge,\narrosage', { _a: [0, 15], _b: [60, 0] }),
      E('AP', 220, 40, 120, 50, 'Appoint réseau\n(surverse totale)', { _a: [60, 50] }),
      E('TP', 220, 240, 120, 40, 'Trop-plein', { _a: [0, 20] })
    ], f: [
      F('TO._a', 'FI._a', 'ev'), F('FI._b', 'CU._a', 'ev'),
      F('CU._b', 'UT._a', 'pl', { h: true, l: 'pompe' }), F('AP._a', 'UT._b', 'ef', { v: [[280, 90]] }),
      F('CU._c', 'TP._a', 'ev', { h: true })
    ], note: 'Le réseau d\'eau de pluie est séparé de l\'eau potable, repéré et signalé « eau non potable ». L\'appoint du réseau se fait par surverse avec un espace d\'air, jamais en raccord direct.' }
  },

  filtre: {
    v3d: { pieces: [
      B(-2, -1.6, 6, 4, 3.2, 1.8, K.blanc, { l: 'Tête', la: [0, -1.6, 7.8] }),
      C(0, 0, 0, 1.8, 6, K.verre, { o: 0.35, l: 'Bol transparent', la: [-1.8, 0, 3] }),
      C(0, 0, 0.6, 1, 5, '#f8f9fa', { o: 0.9, l: 'Cartouche', la: [1.5, 0, 3.6] }),
      C(0, 0, -0.8, 0.35, 0.8, K.laiton, { l: 'Purge', la: [0, 0, -1] }),
      T([[-7, 0, 7], [-2, 0, 7]], K.ef, 6, { f: true, l: 'Eau avec impuretés', la: [-6, 0, 7.8] }),
      T([[2, 0, 7], [7, 0, 7]], K.ef, 6, { f: true, l: 'Eau filtrée', la: [6, 0, 7.8] })
    ] },
    cab: { titre: 'Place du filtre à l\'arrivée d\'eau', el: [
      E('CO', 20, 60, 80, 40, 'Compteur', { _i: [0, 20], _a: [80, 20] }),
      E('FI', 150, 55, 90, 50, 'Filtre', { _a: [0, 25], _b: [90, 25] }),
      E('RD', 290, 55, 90, 50, 'Réducteur', { _a: [0, 25], _b: [90, 25] }),
      E('MA', 430, 60, 90, 40, 'Maison', { _a: [0, 20] })
    ], f: [
      F([-30, 80], 'CO._i', 'ef', 'réseau'), F('CO._a', 'FI._a', 'ef'), F('FI._b', 'RD._a', 'ef'), F('RD._b', 'MA._a', 'ef')
    ], note: 'Un filtre colmaté fait baisser la pression dans toute la maison : surveiller le bol.' }
  }
};
