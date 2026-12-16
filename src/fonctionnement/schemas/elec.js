import { B, C, T, P, E, Z, F, K, din, module3d, rail } from './outils.js';

// Électricité : vues 3D et schémas de câblage

export default {
  disjoncteur: {
    v3d: { pieces: [
      B(0, 0, 0, 4, 7, 10, K.blanc, { o: 0.25, l: 'Boîtier', la: [2, 7, 10.3] }),
      B(1.4, -0.9, 7, 1.2, 0.9, 2, K.noir, 'Manette'),
      B(0.9, 1.4, 2.2, 0.35, 0.35, 4, '#c08457', { l: 'Bilame : surcharge', la: [1, 1.5, 4.2] }),
      C(2.9, 2.4, 4.8, 0.7, 2.4, K.cuivre, { l: 'Bobine : court-circuit', la: [2.9, 2.4, 7.4] }),
      B(1.1, 4.3, 0.8, 2.2, 2.2, 2.6, K.fonce, { l: 'Chambre de coupure', la: [2.2, 5.4, 2] }),
      T([[1.2, 3.5, 10], [1.1, 1.6, 6.2], [1.1, 1.6, 2.2], [2.9, 2.4, 4.8], [2.9, 2.4, 7.2], [2.2, 4.3, 3.4], [1.2, 3.5, 0]], '#e8590c', 2, { f: true }),
      C(1.2, 3.5, 10, 0.45, 0.8, K.alu), C(1.2, 3.5, -0.8, 0.45, 0.8, K.alu),
      T([[1.2, 3.5, 14], [1.2, 3.5, 10.8]], K.ph, 5, { f: true, l: 'Arrivée (phase)' }),
      T([[1.2, 3.5, -0.8], [1.2, 3.5, -4]], K.ph, 5, { f: true, l: 'Départ vers le circuit', la: [1.2, 3.5, -4] })
    ] },
    cab: { titre: 'Câblage d\'un circuit prises protégé par un disjoncteur 20 A', el: [
      Z('z', 0, 10, 170, 210, 'Tableau'),
      E('ID', 20, 30, 80, 60, 'Interrupteur\ndiff. 30 mA', din()),
      E('DJ', 20, 140, 80, 60, 'Disjoncteur\n20 A', din()),
      E('BT', 200, 40, 130, 20, 'Barrette de terre', { _t: [110, 20], _p: [20, 20] }),
      E('T', 300, 80, 20, 24, 'Prise de terre', {}, 'terre'),
      E('P', 140, 250, 100, 60, 'Prise 16 A', { N: [30, 0], L: [55, 0], PE: [80, 0] })
    ], f: [
      F([40, -20], 'ID.N', 'n', 'N'), F([70, -20], 'ID.L', 'ph', 'L'),
      F('ID.N~', 'DJ.N', 'n'), F('ID.L~', 'DJ.L', 'ph'),
      F('DJ.N~', 'P.N', 'n', { m: 236 }), F('DJ.L~', 'P.L', 'ph', { m: 222 }),
      F('BT._t', [310, 80], 'pe'), F('BT._p', 'P.PE', 'pe', { l: '2,5 mm²' })
    ], note: 'Prises 16 A : 2,5 mm² sur 20 A ; éclairage : 1,5 mm² sur 16 A (10 A conseillé pour les fils fins).' }
  },

  differentiel: {
    v3d: { pieces: [
      B(0, 0, 0, 7, 6, 10, K.blanc, { o: 0.22, l: 'Boîtier 2 modules', la: [3.5, 6, 10.3] }),
      C(3.5, 1.6, 4.5, 1.7, 1.1, '#5c7cfa', { ax: 'y', o: 0.75, l: 'Tore', la: [3.5, 2.2, 6.4] }),
      T([[2.8, 2.2, 11.5], [2.8, 2.2, -1.5]], K.ph, 4, { f: true, l: 'Phase aller', la: [2.8, 2.2, 9] }),
      T([[4.2, 2.2, -1.5], [4.2, 2.2, 11.5]], K.n, 4, { f: true, l: 'Neutre retour', la: [4.2, 2.2, 1] }),
      T([[3.5, 2.7, 6.1], [5.7, 4, 6.6]], K.cuivre, 2),
      B(4.9, 3.6, 6.4, 1.7, 1.7, 1.7, K.gris, 'Relais'),
      B(5.4, -0.5, 1.4, 1.1, 0.6, 1.1, K.orange, 'Bouton test'),
      B(1.1, -0.7, 6.6, 1.3, 0.8, 1.8, K.noir, 'Manette')
    ], note: 'aller = retour : rien ne se passe' },
    cab: { titre: 'Un interrupteur différentiel en tête de rangée', el: [
      Z('z', 0, 10, 440, 230, 'Rangée du tableau'),
      E('ID', 20, 30, 80, 60, 'Interrupteur\ndiff. 30 mA', din()),
      E('D1', 140, 140, 80, 60, '16 A\nÉclairage', din()),
      E('D2', 240, 140, 80, 60, '20 A\nPrises', din()),
      E('D3', 340, 140, 80, 60, '20 A\nLave-linge', din())
    ], f: [
      F([40, -20], 'ID.N', 'n', 'N'), F([70, -20], 'ID.L', 'ph', 'L'),
      ...['D1', 'D2', 'D3'].flatMap(d => [F('ID.N~', d + '.N', 'n', { m: 112 }), F('ID.L~', d + '.L', 'ph', { m: 124 })])
    ], note: 'Le peigne relie le bas de l\'interrupteur différentiel au haut des disjoncteurs. Le nombre de circuits par interrupteur différentiel est limité par la norme (selon son calibre et le type de circuits).' }
  },

  parafoudre: {
    v3d: { pieces: [
      rail(-0.5, 16),
      ...module3d(0, 1, K.blanc, 'Disjoncteur dédié'),
      B(2.1, 0, 0, 5.2, 6.5, 9, K.blanc, 'Parafoudre type 2'),
      B(2.5, -0.6, 1.4, 2, 0.6, 5.6, K.fonce, { l: 'Cartouche', la: [3.5, -0.6, 1.2] }),
      B(4.9, -0.6, 1.4, 2, 0.6, 5.6, K.fonce),
      B(3.1, -0.8, 7.2, 0.8, 0.3, 0.8, K.vert, 'Voyant'),
      ...module3d(8.5, 2, K.blanc, 'Interrupteur diff.'),
      T([[4.7, 3, 0], [4.7, 3, -3], [14, 3, -3], [14, 3, -5]], K.pe, 4, { l: 'Terre : le plus court possible', la: [9, 3, -3] }),
      B(11.5, 1.5, -6.2, 5, 3, 1.2, K.laiton, 'Barrette de terre'),
      T([[0.9, 3, 12], [0.9, 3, 9]], K.ph, 4, { f: true }),
      T([[0.9, 3, 9.5], [0.9, 3, 10.5], [3.5, 3, 10.5], [3.5, 3, 9]], K.ph, 3)
    ] },
    cab: { titre: 'Parafoudre en tête de l\'installation', el: [
      E('AG', 20, 20, 100, 60, 'Disjoncteur\nde branchement', din(100, 60)),
      E('DP', 200, 120, 80, 60, 'Disjoncteur\ndu parafoudre', din()),
      E('PF', 200, 230, 80, 60, 'Parafoudre', { N: [20, 0], L: [50, 0], PE: [40, 60] }),
      E('ID', 20, 160, 80, 60, 'Interrupteurs\ndifférentiels', din()),
      E('BT', 180, 340, 120, 20, 'Barrette de terre', { _a: [40, 0], _t: [15, 20] }),
      E('T', 185, 380, 20, 24, 'Prise de terre', {}, 'terre')
    ], f: [
      F([40, -10], 'AG.N', 'n'), F([70, -10], 'AG.L', 'ph'),
      F('AG.N~', 'ID.N', 'n'), F('AG.L~', 'ID.L', 'ph'),
      F('AG.N~', 'DP.N', 'n', { m: 100 }), F('AG.L~', 'DP.L', 'ph', { m: 108 }),
      F('DP.N~', 'PF.N', 'n'), F('DP.L~', 'PF.L', 'ph'),
      F('PF.PE', 'BT._a', 'pe'), F('BT._t', [195, 380], 'pe')
    ], note: 'Règle des 50 cm : la longueur totale des fils du parafoudre (phase, neutre et terre) doit rester sous 50 cm.' }
  },

  contacteur: {
    v3d: { pieces: [
      rail(-0.5, 9),
      B(0, 0, 0, 3.5, 6.5, 9, K.blanc, { o: 0.3, l: 'Contacteur jour/nuit', la: [1.75, 3, 9.6] }),
      C(1.75, 3.2, 1.2, 1.1, 2.6, K.cuivre, { l: 'Bobine (A1-A2)', la: [1.75, 3.2, 1.6] }),
      B(0.8, 2.2, 4.6, 1.9, 2, 0.8, K.gris, { l: 'Noyau mobile', la: [1.75, 3.2, 5.4] }),
      B(0.6, 2.6, 6.2, 2.3, 0.4, 0.4, K.laiton, { l: 'Contacts de puissance', la: [1.75, 2.6, 6.8] }),
      B(0.9, -0.6, 7.2, 1.7, 0.6, 1, K.noir, { l: 'Auto / 0 / Marche', la: [1.75, -0.6, 8.6] }),
      ...module3d(4, 1, K.blanc, 'Disjoncteur 20 A'),
      T([[1, 3, 9], [1, 3, 11.5]], K.ph, 3, { f: true }), T([[2.5, 3, 9], [2.5, 3, 11.5]], K.n, 3),
      T([[1, 3, 0], [1, 3, -3]], K.ph, 3, { f: true, l: 'vers le cumulus', la: [1, 3, -3] })
    ] },
    cab: { titre: 'Cumulus en heures creuses avec contacteur', el: [
      E('DC', 20, 20, 80, 60, 'Disj. 2 A\ncommande', din()),
      E('DP', 140, 20, 80, 60, 'Disj. 20 A\npuissance', din()),
      E('LK', 300, 20, 110, 60, 'Compteur\ncontact HC', { C1: [20, 60], C2: [80, 60] }),
      E('KM', 140, 150, 150, 80, 'Contacteur\nheures creuses', { 1: [20, 0], 3: [50, 0], A1: [120, 0], 2: [20, 80], 4: [50, 80], A2: [120, 80] }),
      E('CU', 140, 300, 110, 70, 'Résistance\ndu cumulus', { N: [20, 0], L: [50, 0], PE: [90, 0] }, 'r'),
      E('BT', 300, 250, 100, 20, 'Terre', { _a: [20, 20] })
    ], f: [
      F([40, 0], 'DC.N', 'n'), F([70, 0], 'DC.L', 'ph'), F([160, 0], 'DP.N', 'n'), F([190, 0], 'DP.L', 'ph'),
      F('DP.N~', 'KM.1', 'n'), F('DP.L~', 'KM.3', 'ph'),
      F('KM.2', 'CU.N', 'n'), F('KM.4', 'CU.L', 'ph'),
      F('DC.L~', 'LK.C1', 'rl', { m: 112 }), F('LK.C2', 'KM.A1', 'rl', { m: 128 }),
      F('KM.A2', [40, 250], 'n', { v: [[260, 250]] }), F('DC.N~', [40, 250], 'n'),
      F('BT._a', 'CU.PE', 'pe', { m: 286 })
    ], note: 'Le compteur ferme son contact en heures creuses : la bobine attire le noyau et les contacts alimentent le cumulus. Marche forcée : chauffe tout de suite.' }
  },

  telerupteur: {
    v3d: { pieces: [
      rail(-0.5, 6),
      B(0, 0, 0, 1.7, 6.5, 9, K.blanc, { o: 0.3, l: 'Télérupteur', la: [0.85, 3, 9.6] }),
      C(0.85, 3.5, 1.5, 0.7, 2.5, K.cuivre, { l: 'Bobine', la: [0.85, 3.5, 2.2] }),
      C(0.85, 2, 5.4, 1, 0.6, K.gris, { ax: 'y', l: 'Roue à cliquet', la: [0.85, 2, 6.8] }),
      B(0.3, 4.5, 6.4, 1.1, 0.4, 0.4, K.laiton, { l: 'Contact', la: [0.85, 4.5, 7] }),
      B(0.4, -0.6, 7.4, 0.9, 0.6, 1, K.noir, { l: 'Commande manuelle', la: [0.85, -0.6, 8.6] }),
      B(-6, 2, 10, 2.5, 1, 3.5, K.blanc, 'Bouton poussoir 1'),
      B(-6, 2, -5, 2.5, 1, 3.5, K.blanc, 'Bouton poussoir 2'),
      T([[-4.8, 2.5, 10], [-4.8, 2.5, 4], [0, 3, 4]], K.ph, 2.5, { f: true }),
      T([[-4.8, 2.5, -1.5], [-4.8, 2.5, 4]], K.ph, 2.5),
      T([[0.85, 3, 0], [0.85, 3, -3], [5, 3, -3]], '#9c36b5', 3, { f: true, l: 'Retour lampe', la: [4, 3, -3] }),
      C(6.5, 3, -4.5, 1.5, 1.5, '#ffe066', { l: 'Lampes' })
    ] },
    cab: { titre: 'Télérupteur avec deux boutons poussoirs', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n10 A', din()),
      E('B1', 110, 120, 50, 40, 'BP 1', { _a: [25, 0], _b: [25, 40] }, 'bouton'),
      E('B2', 180, 120, 50, 40, 'BP 2', { _a: [25, 0], _b: [25, 40] }, 'bouton'),
      E('TL', 110, 210, 170, 70, 'Télérupteur', { A1: [25, 0], 1: [140, 0], A2: [25, 70], 2: [140, 70] }),
      E('LA', 225, 330, 50, 50, 'Lampes', { _l: [25, 0], _n: [0, 25] }, 'lampe')
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'B1._a', 'ph', { m: 100 }), F('DJ.L~', 'B2._a', 'ph', { m: 100 }), F('DJ.L~', 'TL.1', 'ph', { m: 100 }),
      F('B1._b', 'TL.A1', 'rl'), F('B2._b', 'TL.A1', 'rl', { m: 185 }),
      F('TL.2', 'LA._l', 'rl'),
      F('TL.A2', [40, 300], 'n', { v: [[135, 300]] }),
      F('DJ.N~', 'LA._n', 'n', { v: [[40, 355]] })
    ], note: 'Chaque impulsion sur un bouton fait tourner la roue d\'un cran : le contact s\'ouvre ou se ferme. On ajoute autant de boutons que voulu, tous en parallèle.' }
  },

  delesteur: {
    v3d: { pieces: [
      rail(-0.5, 12),
      ...module3d(0, 2, K.blanc, 'Disjoncteur de branchement'),
      C(1.8, 3, -3, 1.2, 0.8, K.noir, { l: 'Tore de mesure', la: [1.8, 3, -2] }),
      T([[1.8, 3, 0], [1.8, 3, -7]], K.ph, 4, { f: true }),
      B(5, 0, 0, 5.3, 6.5, 9, K.blanc, 'Délesteur 3 voies'),
      B(5.6, -0.5, 6.4, 4, 0.5, 1.6, '#212529', { l: 'Afficheur', la: [7.6, -0.5, 6] }),
      T([[1.8, 3, -3], [1.8, 3, -4.5], [7.6, 3, -4.5], [7.6, 3, 0]], K.noir, 1.5),
      T([[6, 3, 9], [6, 3, 12], [16, 3, 12]], '#495057', 2.5, { l: 'Fil pilote voie 1' }),
      T([[7.6, 3, 9], [7.6, 3, 13.5], [16, 3, 13.5]], '#495057', 2.5),
      T([[9.2, 3, 9], [9.2, 3, 15], [16, 3, 15]], '#495057', 2.5)
    ] },
    cab: { titre: 'Délesteur sur trois voies de fil pilote', el: [
      E('AG', 20, 20, 100, 60, 'Disjoncteur\nde branchement', din(100, 60)),
      E('TI', 55, 130, 50, 30, 'Tore', { _s: [50, 15] }),
      E('DL', 170, 110, 160, 80, 'Délesteur', { L: [30, 0], N: [60, 0], TI: [0, 35], V1: [30, 80], V2: [80, 80], V3: [130, 80] }),
      E('R1', 140, 260, 70, 40, 'Séjour', { fp: [35, 0] }),
      E('R2', 225, 260, 70, 40, 'Chambres', { fp: [35, 0] }),
      E('R3', 310, 260, 70, 40, 'Cumulus', { fp: [35, 0] })
    ], f: [
      F([40, 0], 'AG.N', 'n'), F([70, 0], 'AG.L', 'ph'),
      F('AG.L~', [70, 320], 'ph', { l: 'vers le tableau' }), F('AG.N~', [40, 320], 'n'),
      F('TI._s', 'DL.TI', 'cmd', { h: true }),
      F([200, 70], 'DL.L', 'ph', 'disj. 2 A'), F([230, 70], 'DL.N', 'n'),
      F('DL.V1', 'R1.fp', 'fp'), F('DL.V2', 'R2.fp', 'fp'), F('DL.V3', 'R3.fp', 'fp')
    ], note: 'Quand la consommation approche de la puissance de l\'abonnement, le délesteur coupe d\'abord la voie 1, puis la 2, puis la 3. Il les remet dès que ça redescend.' }
  },

  irve: {
    v3d: { pieces: [
      P([[-2, 4, 0], [18, 4, 0], [18, 4, 18], [-2, 4, 18]], K.mur),
      B(2, 1, 7, 6, 3, 8, '#e7f5ff', 'Borne murale (wallbox)'),
      B(3.5, 0.6, 11, 3, 0.5, 2.5, '#212529', { l: 'Voyants et badge', la: [5, 0.6, 10.5] }),
      C(5, 1, 6, 0.9, 1.5, K.noir, { ax: 'y' }),
      T([[5, 1, 6], [5, 0, 4], [6, -3, 2], [9, -6, 1]], K.noir, 4, { l: 'Câble type 2', la: [6, -3, 2] }),
      B(9, -9, 0, 6, 9, 4, K.bleu, { o: 0.9, l: 'Véhicule' }),
      B(12, 1, 10, 4, 2.5, 5, K.blanc, 'Tableau : différentiel + disjoncteur'),
      T([[14, 2.2, 10], [14, 2.2, 8], [8, 2.2, 8]], K.noir, 3.5, { f: true, l: '10 mm² (7,4 kW)', la: [11, 2.2, 8] })
    ] },
    cab: { titre: 'Borne de recharge 7,4 kW en monophasé', el: [
      E('AG', 20, 20, 100, 60, 'Disjoncteur\nde branchement', din(100, 60)),
      E('ID', 20, 140, 80, 60, 'Diff. 30 mA\ntype A ou F', din()),
      E('DJ', 20, 250, 80, 60, 'Disjoncteur\n40 A courbe C', din()),
      E('LK', 180, 20, 110, 60, 'Compteur\n(téléinfo)', { _i: [55, 60] }),
      E('BR', 170, 350, 130, 70, 'Borne 7,4 kW', { N: [20, 0], L: [50, 0], PE: [80, 0], TIC: [115, 0] }),
      E('BT', 300, 250, 100, 20, 'Terre', { _a: [20, 20] })
    ], f: [
      F([40, 0], 'AG.N', 'n'), F([70, 0], 'AG.L', 'ph'),
      F('AG.N~', 'ID.N', 'n'), F('AG.L~', 'ID.L', 'ph'), F('ID.N~', 'DJ.N', 'n'), F('ID.L~', 'DJ.L', 'ph'),
      F('DJ.N~', 'BR.N', 'n', { m: 330 }), F('DJ.L~', 'BR.L', 'ph', { m: 340 }),
      F('BT._a', 'BR.PE', 'pe', { m: 300 }),
      F('LK._i', 'BR.TIC', 'bus', { v: [[235, 110], [330, 110], [330, 330], [285, 330]], l: 'pilotage' })
    ], note: 'Circuit dédié en 10 mm² pour 7,4 kW (selon la longueur). Installateur qualifié IRVE obligatoire au-delà de 3,7 kW. Le pilotage par le compteur évite de dépasser l\'abonnement.' }
  },

  vaetvient: {
    v3d: { pieces: [
      P([[-2, 3, -2], [26, 3, -2], [26, 3, 14], [-2, 3, 14]], K.mur),
      B(0, 1.8, 4, 4, 1.2, 4, K.blanc, 'Interrupteur 1'),
      B(20, 1.8, 4, 4, 1.2, 4, K.blanc, 'Interrupteur 2'),
      T([[1.2, 2.5, 4], [1.2, 2.5, 1], [21.2, 2.5, 1], [21.2, 2.5, 4]], K.orange, 3, { f: true, l: 'Navette 1', la: [11, 2.5, 1] }),
      T([[2.8, 2.5, 4], [2.8, 2.5, 0], [22.8, 2.5, 0], [22.8, 2.5, 4]], '#f08c00', 3, { l: 'Navette 2', la: [16, 2.5, -0.6] }),
      T([[2, 2.5, 8], [2, 2.5, 12]], K.ph, 3, { f: true, l: 'Phase' }),
      T([[22, 2.5, 8], [22, 2.5, 11], [12, 2.5, 11], [12, 0, 13]], '#9c36b5', 3, { f: true, l: 'Retour lampe', la: [17, 2.5, 11] }),
      C(12, -1, 12.5, 1.6, 1.2, '#ffe066', 'Lampe')
    ] },
    cab: { titre: 'Va-et-vient : une lampe commandée de deux endroits', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n10 A', din()),
      E('V1', 130, 130, 80, 70, 'Va-et-vient 1', { 1: [15, 0], 2: [65, 0], C: [40, 70] }),
      E('V2', 280, 130, 80, 70, 'Va-et-vient 2', { 1: [15, 0], 2: [65, 0], C: [40, 70] }),
      E('LA', 380, 240, 50, 50, 'Lampe', { _l: [25, 0], _n: [25, 50] }, 'lampe')
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('V1.1', 'V2.1', 'na', { m: 105, l: 'navette' }), F('V1.2', 'V2.2', 'na', { m: 115 }),
      F('DJ.L~', 'V1.C', 'ph', { v: [[70, 230], [170, 230]] }),
      F('V2.C', 'LA._l', 'rl', { m: 220 }),
      F('DJ.N~', 'LA._n', 'n', { v: [[40, 320], [405, 320]] })
    ], note: 'La phase arrive sur le commun du premier interrupteur, les deux navettes relient les interrupteurs, le commun du second part vers la lampe. Au-delà de deux points de commande : télérupteur.' }
  },

  prise: {
    v3d: { pieces: [
      B(0, 1, 0, 8, 3, 8, K.blanc, { o: 0.5, l: 'Mécanisme', la: [4, 2.5, 8.2] }),
      B(-1, 0, -1, 10, 1, 10, K.blanc, { o: 0.85, l: 'Plaque', la: [-1, 0, 9] }),
      C(2.6, -0.1, 4, 0.5, 0.2, K.noir, { ax: 'y' }), C(5.4, -0.1, 4, 0.5, 0.2, K.noir, { ax: 'y' }),
      C(4, -0.4, 6.2, 0.3, 0.6, K.alu, { ax: 'y', l: 'Broche de terre', la: [4, -0.4, 7] }),
      B(2, 3.6, 1, 4, 0.8, 1.2, K.laiton, { l: 'Bornes à vis ou automatiques', la: [4, 4, 0.6] }),
      B(-1.5, 3, 3.5, 1.2, 1.2, 1, K.gris, { l: 'Griffes', la: [-1, 3.5, 3] }), B(8.3, 3, 3.5, 1.2, 1.2, 1, K.gris),
      T([[2.6, 4.4, 1.6], [2.6, 9, 1.6], [2.6, 9, -4]], K.ph, 3, { f: true, l: 'Phase', la: [2.6, 9, -3] }),
      T([[4, 4.4, 1.6], [4, 10, 1.6], [4, 10, -4]], K.n, 3, { l: 'Neutre', la: [4, 10, -4.5] }),
      T([[5.4, 4.4, 1.6], [5.4, 11, 1.6], [5.4, 11, -4]], K.pe, 3, { l: 'Terre', la: [5.4, 11, -5.5] }),
      C(4, 9, -4, 3.5, 12, K.alu, { o: 0.25, l: 'Boîte d\'encastrement', la: [4, 12.5, -2] })
    ] },
    cab: { titre: 'Circuit de prises 16 A en 2,5 mm²', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n20 A', din()),
      E('BT', 140, 30, 100, 20, 'Terre', { _a: [80, 20] }),
      E('P1', 120, 150, 100, 60, 'Prise 1', { N: [25, 0], L: [50, 0], PE: [75, 0], 'N~': [25, 60], 'L~': [50, 60], 'PE~': [75, 60] }),
      E('P2', 280, 150, 100, 60, 'Prise 2', { N: [25, 0], L: [50, 0], PE: [75, 0] })
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.N~', 'P1.N', 'n', { m: 110 }), F('DJ.L~', 'P1.L', 'ph', { m: 125 }), F('BT._a', 'P1.PE', 'pe'),
      F('P1.N~', 'P2.N', 'n', { m: 235 }), F('P1.L~', 'P2.L', 'ph', { m: 245 }), F('P1.PE~', 'P2.PE', 'pe', { m: 255 })
    ], note: 'Repiquage d\'une prise à l\'autre avec des bornes doubles. En 2,5 mm² sur 20 A : 12 prises maximum par circuit.' }
  },

  tableau: {
    v3d: { pieces: [
      P([[-1.5, 7, -3], [25, 7, -3], [25, 7, 17], [-1.5, 7, 17]], K.blanc),
      rail(0, 24),
      ...module3d(0, 2, '#e7f5ff', 'Diff. 30 mA type AC'),
      ...[3.8, 5.6, 7.4, 9.2].flatMap(x => module3d(x, 1, K.blanc)),
      ...module3d(11.5, 2, '#fff3bf', 'Diff. 30 mA type A'),
      ...[15.3, 17.1, 18.9].flatMap(x => module3d(x, 1, K.blanc)),
      B(0, 1.5, 9, 20.6, 1, 0.5, K.laiton, { l: 'Peigne', la: [7, 2, 9.5] }),
      B(0, -0.35, 9.6, 20.6, 0.3, 1.2, '#ffe066', { l: 'Étiquettes de repérage', la: [14, -0.3, 10.8] }),
      B(1, 3, 13, 6, 3, 1.4, K.bleu, 'Bornier de neutre'),
      B(13, 3, 13, 7, 3, 1.4, K.vert, 'Barrette de terre'),
      T([[2, 4, 17], [2, 4, 14.4]], K.n, 3), T([[16, 4, 17], [16, 4, 14.4]], K.pe, 3)
    ] },
    cab: { titre: 'Schéma unifilaire d\'un tableau (un trait = phase + neutre)', el: [
      E('AG', 160, 10, 150, 50, 'Disjoncteur de\nbranchement 500 mA', { _o: [75, 50] }),
      E('PF', 380, 70, 90, 40, 'Parafoudre', { _i: [0, 20] }),
      E('I1', 8, 140, 120, 46, 'Diff. 30 mA\ntype AC 40 A', { _i: [60, 0], _o: [60, 46] }),
      E('I2', 189, 140, 120, 46, 'Diff. 30 mA\ntype A 40 A', { _i: [60, 0], _o: [60, 46] }),
      E('I3', 375, 140, 120, 46, 'Diff. 30 mA\ntype A 40 A', { _i: [60, 0], _o: [60, 46] }),
      ...[['a', 0, 'Éclairage\n16 A'], ['b', 70, 'Prises\n20 A'], ['c', 140, 'Volets\n16 A']].map(([k, x, l]) => E('A' + k, x, 240, 64, 52, l, { _i: [32, 0] })),
      ...[['a', 215, 'Plaque\n32 A'], ['b', 285, 'Lave-\nlinge 20 A']].map(([k, x, l]) => E('B' + k, x, 240, 64, 52, l, { _i: [32, 0] })),
      ...[['a', 370, 'Cumulus\n20 A'], ['b', 440, 'Lave-\nvaisselle\n20 A']].map(([k, x, l]) => E('C' + k, x, 240, 70, 52, l, { _i: [35, 0] }))
    ], f: [
      F([235, -20], 'AG', 'ph'),
      ...['I1', 'I2', 'I3'].map(i => F('AG._o', i + '._i', 'ph', { m: 100 })),
      F('PF._i', [235, 90], 'ph', { h: true }),
      ...['Aa', 'Ab', 'Ac'].map(k => F('I1._o', k + '._i', 'ph', { m: 215 })),
      ...['Ba', 'Bb'].map(k => F('I2._o', k + '._i', 'ph', { m: 215 })),
      ...['Ca', 'Cb'].map(k => F('I3._o', k + '._i', 'ph', { m: 215 }))
    ], note: 'Type A pour la plaque de cuisson et le lave-linge (et le circuit de la borne de recharge s\'il y en a une). Prévoir 20 % de place libre dans le coffret.' }
  },

  programmateur: {
    v3d: { pieces: [
      rail(-0.5, 9),
      B(0, 0, 0, 3.5, 6.5, 9, K.blanc, 'Interrupteur horaire'),
      B(0.4, -0.4, 3.5, 2.7, 0.4, 3.6, '#212529', { l: 'Écran et touches', la: [1.75, -0.4, 3] }),
      ...module3d(4, 1, K.blanc, 'Disjoncteur'),
      T([[0.8, 3, 0], [0.8, 3, -3], [8, 3, -3]], '#9c36b5', 3, { f: true, l: 'Sortie commandée', la: [6, 3, -3] }),
      C(10, 3, -5, 2, 4, K.bleu, { l: 'Pompe ou éclairage' })
    ] },
    cab: { titre: 'Interrupteur horaire qui commande une charge', el: [
      E('DJ', 20, 20, 80, 60, 'Disjoncteur\n10 A', din()),
      E('PR', 150, 130, 140, 70, 'Interrupteur\nhoraire', { L: [20, 0], N: [50, 0], 1: [90, 0], 2: [120, 70] }),
      E('CH', 240, 260, 90, 60, 'Charge', { L: [30, 0], N: [60, 0] })
    ], f: [
      F([40, 0], 'DJ.N', 'n'), F([70, 0], 'DJ.L', 'ph'),
      F('DJ.L~', 'PR.L', 'ph', { m: 100 }), F('DJ.L~', 'PR.1', 'ph', { m: 100 }),
      F('DJ.N~', 'PR.N', 'n', { m: 112 }),
      F('PR.2', 'CH.L', 'rl', { m: 235 }),
      F('DJ.N~', 'CH.N', 'n', { v: [[40, 340], [300, 340]] })
    ], note: 'Au-delà du calibre du contact (souvent 16 A résistif, beaucoup moins pour des LED ou un moteur), on commande un contacteur.' }
  },

  terre: {
    v3d: { pieces: [
      P([[-4, -6, 0], [26, -6, 0], [26, 10, 0], [-4, 10, 0]], '#d8c3a5', { o: 0.7 }),
      C(0, 2, -16, 0.4, 16, K.cuivre, { l: 'Piquet de terre', la: [0, 2, -8] }),
      T([[0, 2, 0.2], [0, 2, 2], [6, 2, 2], [6, 2, 6]], K.pe, 3.5, { l: 'Conducteur de terre 25 mm²', la: [3, 2, 2] }),
      B(4.5, 1, 6, 3, 2, 2, K.laiton, 'Barrette de mesure'),
      T([[6, 2, 8], [6, 2, 12], [14, 2, 12], [14, 2, 14]], K.pe, 3.5),
      B(12, 1, 14, 5, 2, 2, K.vert, 'Borne principale de terre'),
      T([[16.5, 2, 15], [22, 2, 15], [22, 2, 9]], K.pe, 2.5, { l: 'Liaison équipotentielle', la: [21, 2, 15] }),
      C(22, -4, 8, 0.6, 12, K.cuivre, { ax: 'y', l: 'Canalisation d\'eau', la: [22, 4, 9] }),
      B(11, 1, 19, 7, 3, 7, K.blanc, { l: 'Tableau (barrette de terre)', la: [14.5, 2, 26] }),
      T([[14, 2, 16], [14, 2, 19]], K.pe, 3)
    ] },
    cab: { titre: 'Mise à la terre de l\'installation', el: [
      E('T', 30, 330, 24, 28, 'Piquet ou boucle\nen fond de fouille', {}, 'terre'),
      E('BM', 10, 230, 90, 34, 'Barrette\nde mesure', { _b: [32, 34], _h: [32, 0] }),
      E('BP', 10, 130, 90, 34, 'Borne principale\nde terre', { _b: [32, 34], _h: [32, 0], _r: [90, 17] }),
      E('TB', 10, 20, 90, 40, 'Barrette du\ntableau', { _b: [32, 40], _r: [90, 20] }),
      E('LE', 170, 130, 110, 34, 'Eau, gaz,\nchauffage', { _l: [0, 17] }),
      E('CI', 170, 20, 110, 40, 'Circuits\n(prises, appareils)', { _l: [0, 20] }),
      E('SDB', 170, 230, 110, 34, 'Liaison\nsalle de bain', { _l: [0, 17] })
    ], f: [
      F([42, 330], 'BM._b', 'pe', '25 mm² nu'), F('BM._h', 'BP._b', 'pe'), F('BP._h', 'TB._b', 'pe', '16 mm²'),
      F('BP._r', 'LE._l', 'pe', { h: true, l: '6 mm²' }), F('TB._r', 'CI._l', 'pe', { h: true }),
      F('BP._r', 'SDB._l', 'pe', { h: true, m: 135 })
    ], note: 'Résistance de terre : 100 Ω maximum en logement neuf avec un disjoncteur de branchement 500 mA (mesurée à la barrette ouverte). Valeurs et sections selon la norme : à vérifier sur le chantier.' }
  },

  coffretcom: {
    v3d: { pieces: [
      B(0, 2, 0, 16, 3, 22, K.blanc, { o: 0.35, l: 'Coffret de communication', la: [8, 3, 22.5] }),
      B(1, 2.5, 16, 5, 2, 4, '#fff3bf', 'Arrivée opérateur (DTIo)'),
      B(8, 2.5, 15, 7, 2.2, 5, '#212529', 'Box'),
      B(1, 2.5, 8, 14, 2, 4, K.gris, 'Brassage RJ45 grade 3'),
      B(1, 2.5, 2, 7, 2, 4, '#e7f5ff', 'Répartiteur TV'),
      B(9.5, 2.5, 2, 5.5, 2, 3.5, K.noir, 'Switch'),
      T([[11, 3, 15], [11, 3, 12]], K.bleu, 2.5, { f: true }), T([[12, 3, 5.5], [12, 3, 8]], K.bleu, 2.5, { f: true }),
      T([[3, 3, 8], [3, 3, -3], [-6, 3, -3]], K.bleu, 3, { f: true, l: 'Câble RJ45 vers chaque pièce', la: [-3, 3, -3] }),
      T([[4.5, 3, 2], [4.5, 3, -6], [-6, 3, -6]], K.noir, 3, { l: 'Coaxial TV', la: [-3, 3, -6] })
    ] },
    cab: { titre: 'Réseau de communication d\'un logement', el: [
      E('OP', 20, 20, 120, 46, 'Fibre ou cuivre\n(arrivée opérateur)', { _o: [60, 46] }),
      E('BX', 20, 110, 120, 46, 'Box', { _i: [60, 0], _o: [60, 46] }),
      E('SW', 20, 200, 120, 46, 'Brassage\n+ switch', { _i: [60, 0], _a: [120, 10], _b: [120, 23], _c: [120, 36] }),
      E('AN', 200, 20, 120, 46, 'Antenne TV', { _o: [60, 46] }),
      E('RT', 200, 110, 120, 46, 'Répartiteur TV', { _i: [60, 0], _o: [120, 23] }),
      E('S1', 260, 190, 110, 32, 'RJ45 séjour', { _l: [0, 16] }),
      E('S2', 260, 235, 110, 32, 'RJ45 chambre', { _l: [0, 16] }),
      E('S3', 260, 280, 110, 32, 'RJ45 bureau', { _l: [0, 16] })
    ], f: [
      F('OP._o', 'BX._i', 'bus'), F('BX._o', 'SW._i', 'bus'),
      F('SW._a', 'S1._l', 'bus', { h: true, m: 200 }), F('SW._b', 'S2._l', 'bus', { h: true, m: 215 }), F('SW._c', 'S3._l', 'bus', { h: true, m: 230 }),
      F('AN._o', 'RT._i', 'cmd'), F('RT._o', [400, 133], 'cmd', 'TV')
    ], note: 'En neuf : un coffret de communication par logement, au moins une prise RJ45 dans chaque pièce principale, câble grade 2TV ou grade 3TV.' }
  }
};
