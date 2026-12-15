/* eslint-disable */
// Contenu de la formation (modules, quiz, calculateurs). Le déroulé (navigation, quiz, progression, examen)
// est géré par src/pages/Formations.jsx ; les calculateurs gardent leurs id et sont relancés à chaque saisie.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fr = (n, d = 0) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });

/* ======================= CONTENU ======================= */
const M=[
{id:"bases",t:"Les bases : U, I, P, sections",sec:"Comprendre",html:`
<p class="kicker">Module 1</p><h2>Parler juste d'électricité</h2><p class="lead">Trois grandeurs et une table section / calibre suffisent pour répondre à 80 % des questions du comptoir.</p>
<div class="grid2">
 <div class="box"><b>Tension — U (V)</b><small>230 V en monophasé (phase / neutre), 400 V entre phases en triphasé.</small></div>
 <div class="box"><b>Intensité — I (A)</b><small>Le courant qui circule ; c'est lui qui chauffe les câbles et que le disjoncteur surveille.</small></div>
 <div class="box"><b>Puissance — P (W)</b><small>P = U × I en monophasé résistif : 3 680 W ÷ 230 V = 16 A.</small></div>
 <div class="box"><b>Section (mm²)</b><small>Plus le courant est fort, plus la section augmente ; le disjoncteur protège le câble, pas l'appareil.</small></div>
</div>
<h3>Section et calibre en logement (NF C 15-100, disjoncteurs)</h3>
<table><thead><tr><th>Section cuivre</th><th>Disjoncteur maxi</th><th>Usages courants</th></tr></thead><tbody>
<tr><td>1,5 mm²</td><td class="num">16 A</td><td>Éclairage (8 points), prises (8 socles), volets, chauffage ≤ 3 500 W</td></tr>
<tr><td>2,5 mm²</td><td class="num">20 A</td><td>Prises (12 socles), lave-linge, lave-vaisselle, four, chauffe-eau, chauffage ≤ 4 500 W</td></tr>
<tr><td>4 mm²</td><td class="num">25 A</td><td>Chauffage ≤ 5 750 W</td></tr>
<tr><td>6 mm²</td><td class="num">32 A</td><td>Plaque de cuisson, borne 7,4 kW, chauffage ≤ 7 250 W</td></tr></tbody></table>
<div class="warn"><b>Erreur classique :</b> mettre un disjoncteur plus gros « parce que ça saute ». Le câble n'est plus protégé : risque d'incendie.</div>`,
quiz:[["Un appareil de 3 680 W en 230 V consomme…",["8 A","16 A","32 A"],1,"I = P ÷ U = 3 680 ÷ 230 = 16 A."],
["Calibre maxi d'un disjoncteur sur du 2,5 mm² en logement ?",["16 A","20 A","32 A"],1,"2,5 mm² → 20 A maximum."],
["Le disjoncteur protège…",["L'appareil","Le câble","Le compteur"],1,"Il coupe avant que le câble ne chauffe trop."],
["Plaque de cuisson de 7 200 W en monophasé : quel circuit ?",["2,5 mm² / 20 A","6 mm² / 32 A","1,5 mm² / 16 A"],1,"7 200 ÷ 230 ≈ 31 A : circuit 6 mm² protégé en 32 A."]]},
{id:"tableau",t:"Le tableau électrique",sec:"Comprendre",maj:"décembre 2026",verif:["Évolutions de la NF C 15-100 (version 2024, obligatoire depuis 2025) sur les différentiels et le tableau"],html:`
<p class="kicker">Module 2</p><h2>Tableau, différentiels, GTL</h2>
<div class="grid2">
 <div class="box"><b>AGCP</b><small>Disjoncteur de branchement (500 mA en général) : coupure générale, réglé selon l'abonnement.</small></div>
 <div class="box"><b>Interrupteur différentiel 30 mA</b><small>Protège les personnes. 8 circuits maximum par différentiel, au moins 2 par logement.</small></div>
 <div class="box"><b>Types de différentiel</b><small>AC : circuits courants. A : plaque, lave-linge, recharge. F : PAC, appareils à variateur (révision 2024). B : borne de recharge sans détection 6 mA DC.</small></div>
 <div class="box"><b>GTL et réserve</b><small>Tableau dans la gaine technique logement ; 20 % de place libre ; organes de commande entre 1,00 et 1,80 m (0,75 à 1,30 m en logement PMR).</small></div>
</div>
<div class="key"><b>Répartir pour la continuité de service :</b> éclairages et prises d'une même pièce sur deux différentiels différents ; fil pilote et radiateurs qu'il commande sur le même différentiel.</div>
<div class="tip"><b>Parafoudre :</b> à proposer systématiquement (zones orageuses, PAC, PV, électronique) ; avec son disjoncteur de déconnexion.</div>`,
quiz:[["Combien de circuits maximum par interrupteur différentiel 30 mA ?",["4","8","12"],1,"8 circuits maximum."],
["Quel type de différentiel pour une plaque de cuisson ?",["AC","A","Aucun"],1,"Plaque, lave-linge et recharge : type A minimum."],
["Hauteur des organes de commande du tableau ?",["0,50 à 1,00 m","1,00 à 1,80 m","2,00 m et plus"],1,"0,75 à 1,30 m en logement accessible PMR."]]},
{id:"differentiels",t:"Différentiels : types et répartition",sec:"Comprendre",maj:"décembre 2026",verif:["Types de différentiel exigés par la NF C 15-100 (version 2024) selon les circuits","Notices des PAC, bornes et onduleurs (type A, F ou B)"],html:`
<p class="kicker">Module 3</p><h2>Choisir et répartir les différentiels</h2><p class="lead">Le différentiel protège les personnes : il compare le courant qui part et celui qui revient. S'il manque plus de 30 mA, c'est qu'il fuit à la terre… peut-être à travers quelqu'un.</p>
<div class="grid2">
 <div class="box"><b>Interrupteur différentiel (ID)</b><small>Protège contre les fuites à la terre uniquement. Il ne protège pas contre les surcharges : il faut des disjoncteurs divisionnaires en aval.</small></div>
 <div class="box"><b>Disjoncteur différentiel (DD)</b><small>Fait les deux sur un seul circuit : différentiel + disjoncteur. Pratique pour un circuit isolé (annexe, borne, PAC).</small></div>
 <div class="box"><b>30 mA</b><small>Protection des personnes : tous les circuits d'un logement sont en aval d'un différentiel 30 mA.</small></div>
 <div class="box"><b>300 / 500 mA</b><small>Différentiel du disjoncteur de branchement (AGCP) ; avec la prise de terre, il protège contre les défauts d'isolement et l'incendie.</small></div>
</div>
<h3>Quel type pour quel appareil ?</h3>
<table><thead><tr><th>Type</th><th>Détecte</th><th>Pour</th></tr></thead><tbody>
<tr><td>AC</td><td>Fuites en courant alternatif</td><td>Éclairage, prises et circuits sans électronique de puissance</td></tr>
<tr><td>A</td><td>AC + courant redressé (électronique monophasée)</td><td>Plaque de cuisson, lave-linge, recharge de véhicule (si la borne le permet)</td></tr>
<tr><td>F</td><td>A + fréquences mélangées (variateurs de vitesse)</td><td>PAC et climatisations inverter, appareils à moteur à variateur</td></tr>
<tr><td>B</td><td>F + courant continu lisse</td><td>Borne de recharge sans détection 6 mA DC, électronique triphasée</td></tr></tbody></table>
<p>Chaque type couvre le précédent : un type F fait tout ce que fait un type A. <b>La notice de l'appareil fait foi.</b></p>
<div class="key"><b>Répartir :</b> 8 circuits maximum par interrupteur différentiel 30 mA. Éclairage et prises d'une même pièce sur deux différentiels différents, pour ne pas se retrouver dans le noir quand un appareil fuit. Le calibre de l'ID (25, 40 ou 63 A) se choisit selon les circuits en aval : 40 A est le cas courant. L'outil Tableau de l'appli fait la répartition.</div>
<div class="tip"><b>Déclenchements intempestifs :</b> trop d'appareils électroniques sur le même différentiel (leurs petites fuites s'additionnent), type inadapté (AC devant une PAC), humidité. Solutions : répartir les circuits, passer en type A ou F, ou un différentiel « haute immunité » (Hpi, SI selon les marques).</div>
<div class="warn">Bouton test : à appuyer une fois par mois environ. Un différentiel qui ne déclenche pas au test est à remplacer.</div>`,
quiz:[["Un interrupteur différentiel protège-t-il contre les surcharges ?",["Oui","Non, il faut des disjoncteurs en aval"],1,"L'ID ne surveille que la fuite à la terre ; le disjoncteur divisionnaire protège le câble."],
["PAC air/eau inverter monophasée, notice muette : quel différentiel conseiller ?",["Type AC","Type F (A au minimum)","Aucun"],1,"Le variateur de vitesse produit des fuites à fréquences mélangées : type F recommandé."],
["Qu'ajoute le type B par rapport au type F ?",["La détection du courant continu lisse","Une sensibilité de 300 mA","Une protection contre la foudre"],0,"Type B : borne sans détection 6 mA DC, électronique triphasée."],
["Vieille installation, le différentiel saute sans raison depuis l'ajout d'une box, d'une TV et d'un ordinateur. Première piste ?",["Augmenter l'abonnement","Répartir ces appareils sur un autre différentiel ou passer en haute immunité","Mettre un disjoncteur plus gros"],1,"Les petites fuites des alimentations électroniques s'additionnent sur le même différentiel."]]},
{id:"circuits",t:"Circuits et équipement minimal",sec:"Concevoir",html:`
<p class="kicker">Module 4</p><h2>Concevoir les circuits d'un logement</h2>
<table><thead><tr><th>Circuit</th><th>Section / calibre</th><th>Règle</th></tr></thead><tbody>
<tr><td>Éclairage</td><td>1,5 mm² / 16 A</td><td>8 points lumineux maxi (une prise commandée compte pour un point)</td></tr>
<tr><td>Prises 16 A</td><td>2,5 mm² / 20 A (ou 1,5 / 16 A)</td><td>12 socles maxi (8 en 1,5 mm²) ; une prise double compte 2 socles</td></tr>
<tr><td>Cuisine</td><td>2,5 mm² / 20 A</td><td>6 prises dont 4 au-dessus du plan de travail, sur un circuit dédié</td></tr>
<tr><td>Plaque</td><td>6 mm² / 32 A</td><td>Sortie de câble, différentiel type A</td></tr>
<tr><td>Lave-linge, lave-vaisselle, four</td><td>2,5 mm² / 20 A</td><td>Un circuit chacun</td></tr>
<tr><td>Chauffe-eau</td><td>2,5 mm² / 20 A</td><td>Contacteur jour / nuit (sauf thermodynamique : alimentation permanente)</td></tr>
<tr><td>VMC</td><td>1,5 mm² / 2 A</td><td>Circuit dédié, jamais coupé</td></tr></tbody></table>
<h3>Équipement minimal (neuf ou rénovation totale)</h3>
<p>Séjour : 1 socle par tranche de 4 m², 5 minimum. Chambre : 3 socles. Cuisine : 6 socles. Autres pièces de plus de 4 m² : 1 socle. Un point lumineux par pièce. Une prise RJ45 par pièce principale (2 dans le séjour).</p>
<div class="tip"><b>Neuf :</b> appareillage fixé par vis (pas de griffes), boîte DCL au plafond, gaines ICTA, prises à éclips.</div>`,
quiz:[["Combien de points lumineux maxi par circuit d'éclairage ?",["6","8","12"],1,"8 points maximum."],
["Séjour de 28 m² : combien de socles mini ?",["5","7","10"],1,"28 ÷ 4 = 7 socles."],
["Une prise double compte pour…",["1 socle","2 socles"],1,"Chaque socle compte."]]},
{id:"sections",t:"Sections, câbles et chute de tension",sec:"Concevoir",html:`
<p class="kicker">Module 5</p><h2>Le bon câble, à la bonne section</h2><p class="lead">La section dépend du courant… et de la longueur. Au-delà de 20 à 30 m, c'est souvent la chute de tension qui décide.</p>
<h3>La chute de tension</h3>
<p>Un câble long et fin « mange » une partie de la tension : l'appareil reçoit moins de 230 V, chauffe moins, démarre mal (moteurs, PAC), et le câble s'échauffe.</p>
<table><thead><tr><th>Circuit</th><th>Chute maxi (alimentation par le réseau public)</th></tr></thead><tbody>
<tr><td>Éclairage</td><td class="num">3 %, soit ≈ 6,9 V</td></tr>
<tr><td>Autres usages</td><td class="num">5 %, soit ≈ 11,5 V</td></tr></tbody></table>
<div class="key"><b>Formule du comptoir (monophasé, cuivre) :</b> ΔU (V) ≈ 2 × 0,0225 × longueur (m) × intensité (A) ÷ section (mm²).<br>Exemple : annexe à 50 m, circuit 20 A. En 2,5 mm² : 2 × 0,0225 × 50 × 20 ÷ 2,5 = 18 V, soit 7,8 % → trop. En 6 mm² : 7,5 V, soit 3,3 % → bon. L'outil « Chute de tension » des calculateurs fait le calcul.</div>
<h3>Quel câble pour quelle pose ?</h3>
<table><thead><tr><th>Câble</th><th>Description</th><th>Pose</th></tr></thead><tbody>
<tr><td>H07V-U / H07V-R</td><td>Fil rigide isolé, un seul conducteur</td><td>Toujours sous conduit (ICTA, IRL) ou goulotte, jamais nu dans le mur</td></tr>
<tr><td>H07V-K</td><td>Fil souple</td><td>Câblage du tableau, sous conduit</td></tr>
<tr><td>U-1000 R2V</td><td>Câble rigide multiconducteur (3G, 5G…)</td><td>Apparent, encastré, ou enterré sous fourreau</td></tr>
<tr><td>H07RN-F</td><td>Câble souple caoutchouc</td><td>Extérieur, prolongateurs, chantier, raccordement d'appareils mobiles</td></tr></tbody></table>
<div class="grid2">
 <div class="box"><b>Couleurs</b><small>Vert-jaune : uniquement la terre. Bleu : uniquement le neutre. Phase : marron, noir, rouge… jamais bleu ni vert-jaune.</small></div>
 <div class="box"><b>Câble enterré</b><small>U-1000 R2V dans un fourreau TPC rouge, à 50 cm de profondeur au moins (85 cm sous une voie carrossable), grillage avertisseur rouge environ 20 cm au-dessus.</small></div>
</div>
<div class="warn">Ne jamais augmenter le calibre du disjoncteur pour compenser une chute de tension : on augmente la section du câble.</div>`,
quiz:[["Chute de tension maximale pour un circuit de prises ?",["3 %","5 %","10 %"],1,"3 % pour l'éclairage, 5 % pour les autres usages."],
["Quel conducteur peut être bleu ?",["La phase","Le neutre uniquement","La terre"],1,"Bleu réservé au neutre, vert-jaune réservé à la terre."],
["Alimenter un abri de jardin par une tranchée : quel câble ?",["H07V-U directement dans la terre","U-1000 R2V sous fourreau TPC rouge","Prolongateur H07RN-F posé au sol"],1,"Câble R2V sous fourreau, 50 cm de profondeur, grillage avertisseur."],
["Peut-on noyer du fil H07V-U dans le plâtre sans conduit ?",["Oui","Non, toujours sous conduit"],1,"Le fil H07V n'a qu'une isolation : conduit ICTA ou IRL obligatoire."]]},
{id:"dimtableau",t:"Dimensionner le tableau",sec:"Concevoir",html:`
<p class="kicker">Module 6</p><h2>Combien de rangées ?</h2><p class="lead">Un tableau se compte en modules : la largeur standard d'un appareil modulaire, environ 18 mm.</p>
<table><thead><tr><th>Appareil</th><th>Largeur courante</th></tr></thead><tbody>
<tr><td>Disjoncteur phase + neutre</td><td class="num">1 module</td></tr>
<tr><td>Interrupteur différentiel</td><td class="num">2 modules</td></tr>
<tr><td>Contacteur heures creuses, télérupteur</td><td class="num">1 module</td></tr>
<tr><td>Parafoudre avec sa protection</td><td class="num">2 à 4 modules selon le modèle</td></tr>
<tr><td>Délesteur, gestionnaire d'énergie, programmateur</td><td class="num">Selon la notice</td></tr></tbody></table>
<div class="key"><b>La méthode :</b> compter les modules, ajouter au moins 20 % de réserve (obligatoire), puis arrondir à la rangée supérieure (13 modules par rangée sur la plupart des coffrets).<br>Exemple : 16 disjoncteurs (16) + 3 interrupteurs différentiels (6) + contacteur (1) + parafoudre (2) = 25 modules ; + 20 % = 30 ; → coffret 3 rangées de 13 modules (39).</div>
<div class="grid2">
 <div class="box"><b>Ordre de câblage</b><small>Disjoncteur de branchement → parafoudre → interrupteurs différentiels → disjoncteurs divisionnaires. Les circuits les plus chargés au plus près de l'arrivée.</small></div>
 <div class="box"><b>Peignes</b><small>Peignes d'alimentation horizontaux par rangée et verticaux entre rangées : câblage propre et serrage fiable. Même marque que les appareils.</small></div>
 <div class="box"><b>GTL</b><small>Gaine technique logement : environ 60 cm de large et 20 cm de profondeur, du sol au plafond ; elle accueille le tableau et le coffret de communication.</small></div>
 <div class="box"><b>Repérage</b><small>Chaque disjoncteur étiqueté avec le circuit qu'il protège ; schéma laissé dans le tableau.</small></div>
</div>
<div class="tip">L'outil <b>Tableau</b> de l'appli calcule les circuits, les différentiels et le nombre de rangées à partir des pièces du logement.</div>`,
quiz:[["Réserve minimale à prévoir dans un tableau neuf ?",["10 %","20 %","50 %"],1,"Au moins 20 % d'emplacements libres pour les ajouts futurs."],
["Combien de modules occupe un interrupteur différentiel courant ?",["1","2","4"],1,"2 modules en général (1 pour un disjoncteur phase + neutre)."],
["40 modules utilisés avec la réserve, coffret de 13 modules par rangée : combien de rangées ?",["3","4","5"],1,"40 ÷ 13 = 3,1 → 4 rangées."],
["Où se place le parafoudre ?",["En bout de rangée, après les disjoncteurs","En tête, juste après le disjoncteur de branchement"],1,"Il protège toute l'installation : en tête de tableau."]]},
{id:"sdb",t:"Salle de bain : les volumes",sec:"Concevoir",html:`
<p class="kicker">Module 7</p><h2>Électricité de la salle de bain (partie 7-701)</h2>
<table><thead><tr><th>Volume</th><th>Où</th><th>Admis</th></tr></thead><tbody>
<tr><td>0</td><td>Intérieur de la baignoire ou du receveur</td><td>TBTS 12 V CA (30 V CC), IPX7</td></tr>
<tr><td>1</td><td>Au-dessus du volume 0 jusqu'à 2,25 m</td><td>TBTS 12 V ; chauffe-eau à accumulation si impossible ailleurs</td></tr>
<tr><td>2</td><td>0,60 m autour du volume 1</td><td>Classe II IPX4 (luminaire, sèche-serviettes, extracteur) ; prise rasoir à transformateur de séparation</td></tr>
<tr><td>Hors volumes</td><td>Au-delà</td><td>Prises 16 A, interrupteurs</td></tr></tbody></table>
<div class="key"><b>Douche sans receveur :</b> le volume 1 s'étend sur 1,20 m autour de la sortie d'eau fixe.</div>
<div class="warn"><b>Toujours :</b> 30 mA sur tous les circuits de la pièce, liaison équipotentielle supplémentaire des parties métalliques ; transformateur TBTS hors volumes 0, 1 et 2.</div>`,
quiz:[["Peut-on poser une prise 16 A en volume 2 ?",["Oui","Non, seulement une prise rasoir à transformateur de séparation"],1,"Les prises 16 A sont hors volumes."],
["Sèche-serviettes en volume 2 : quelle classe ?",["Classe I","Classe II"],1,"Classe II, IPX4 minimum."],
["Spot au-dessus de la douche (volume 1) ?",["230 V classe II","TBTS 12 V"],1,"Volume 1 : TBTS 12 V, transformateur hors volumes."]]},
{id:"terre",t:"Terre et liaisons",sec:"Installer",html:`
<p class="kicker">Module 8</p><h2>Mise à la terre</h2>
<div class="grid2">
 <div class="box"><b>Prise de terre</b><small>Neuf : boucle en cuivre nu 25 mm² en fond de fouille. Existant : piquet(s) de 2 m minimum.</small></div>
 <div class="box"><b>Conducteur de terre</b><small>16 mm² cuivre isolé (25 mm² s'il est nu et enterré), jusqu'à la barrette de coupure puis la borne principale.</small></div>
 <div class="box"><b>Liaison équipotentielle principale</b><small>6 mm² minimum : canalisations d'eau, de gaz, de chauffage à l'entrée du bâtiment.</small></div>
 <div class="box"><b>Résistance</b><small>R ≤ 50 V ÷ IΔn du différentiel de tête : 100 Ω avec 500 mA.</small></div>
</div>
<div class="tip"><b>Sol sec ou rocheux :</b> plusieurs piquets espacés d'au moins leur longueur, reliés en cuivre nu 25 mm².</div>`,
quiz:[["Résistance de terre maxi avec un disjoncteur de branchement 500 mA ?",["10 Ω","100 Ω","1 000 Ω"],1,"50 V ÷ 0,5 A = 100 Ω."],
["Section du conducteur de terre isolé ?",["6 mm²","16 mm²","2,5 mm²"],1,"16 mm² cuivre isolé."],
["À quoi sert la barrette de coupure ?",["À mesurer la terre","À couper le courant"],0,"Elle isole la prise de terre pour la mesurer."]]},
{id:"eclairage",t:"Éclairage : commandes et LED",sec:"Installer",html:`
<p class="kicker">Module 9</p><h2>Commander et choisir l'éclairage</h2>
<table><thead><tr><th>Besoin</th><th>Solution</th></tr></thead><tbody>
<tr><td>1 point de commande</td><td>Simple allumage</td></tr>
<tr><td>2 points (couloir, chambre)</td><td>Va-et-vient</td></tr>
<tr><td>3 points et plus</td><td>Télérupteur + boutons-poussoirs (ou commande sans fil)</td></tr>
<tr><td>Passage, garage, extérieur</td><td>Détecteur de présence ou de mouvement</td></tr>
<tr><td>Cage d'escalier, parties communes</td><td>Minuterie + boutons-poussoirs lumineux</td></tr>
<tr><td>Ambiance</td><td>Variateur compatible avec les lampes</td></tr></tbody></table>
<h3>Les LED</h3>
<div class="grid2">
 <div class="box"><b>Lumens, pas watts</b><small>On compare les lampes en lumens (lm). Une LED fait environ 100 lm par watt : une LED de 8 W remplace une ancienne ampoule de 60 W.</small></div>
 <div class="box"><b>Température de couleur</b><small>2 700 K blanc chaud (séjour, chambre), 4 000 K blanc neutre (cuisine, bureau, garage), 6 500 K blanc froid (atelier).</small></div>
 <div class="box"><b>IRC</b><small>Indice de rendu des couleurs : 80 minimum, 90 et plus pour le miroir de salle de bain ou la cuisine.</small></div>
 <div class="box"><b>Extérieur</b><small>IP44 minimum sous abri exposé à la pluie, IP65 face aux jets d'eau, IP67/68 pour les spots encastrés au sol.</small></div>
</div>
<div class="key"><b>Variation :</b> lampe marquée « dimmable » + variateur compatible LED (coupure en fin de phase en général) ; respecter la puissance minimale du variateur. Une LED qui scintille ou luit éteinte = variateur ou interrupteur sans neutre : compensateur ou produit avec neutre.</div>
<div class="tip"><b>Neuf :</b> chaque point lumineux au plafond ou en applique se termine par une boîte DCL. Spots encastrés dans un plafond isolé : capot de protection adapté pour ne pas écraser l'isolant ni faire chauffer le spot.</div>`,
quiz:[["Un couloir avec 4 points de commande : quelle solution ?",["Deux va-et-vient","Télérupteur + boutons-poussoirs","Simple allumage"],1,"Au-delà de 2 points : télérupteur."],
["La LED reste légèrement allumée quand l'interrupteur connecté est éteint. Pourquoi ?",["Ampoule défectueuse","Commande sans neutre : il faut un compensateur","Disjoncteur trop petit"],1,"Le petit courant de veille d'un produit sans neutre suffit à faire luire une LED."],
["Quelle teinte pour un salon chaleureux ?",["2 700 K","4 000 K","6 500 K"],0,"2 700 K = blanc chaud."],
["Applique sous un auvent, exposée à la pluie : indice minimum ?",["IP20","IP44","IP68"],1,"IP44 : protégée contre les projections d'eau."]]},
{id:"securite",t:"Sécurité : détecteurs, alarme, interphone",sec:"Conseiller",html:`
<p class="kicker">Module 10</p><h2>Sécurité des personnes et des biens</h2>
<div class="grid2">
 <div class="box"><b>Détecteur de fumée (DAAF)</b><small>Obligatoire dans tout logement (loi du 9 mars 2010), NF EN 14604, au plafond du couloir des chambres ; 1 par niveau en maison à étage. Pile 10 ans conseillée.</small></div>
 <div class="box"><b>Détecteur de CO</b><small>NF EN 50291, conseillé près d'une chaudière, d'un poêle ou d'une cheminée.</small></div>
 <div class="box"><b>Alarme</b><small>Radio (rénovation) ou filaire (neuf) ; NF&amp;A2P si l'assureur l'exige ; sirène extérieure limitée à 3 minutes.</small></div>
 <div class="box"><b>Interphone / visiophone</b><small>2 fils (alimentation + son + image sur une paire), Wi-Fi ou radio ; gâche 12 V, contact sec vers le portail.</small></div>
</div>
<div class="key"><b>Vente complémentaire :</b> détecteurs interconnectables pour les grandes maisons, détecteur de CO avec chaque appareil à combustion, fourreau TPC + grillage pour un visiophone au portail.</div>`,
quiz:[["Norme d'un détecteur de fumée vendu en France ?",["NF EN 14604","NF C 15-100","NF EN 1717"],0,"NF EN 14604, obligatoire."],
["Où placer le détecteur de fumée ?",["Dans la cuisine","Au plafond du couloir des chambres","Au ras du sol"],1,"La fumée monte ; loin de la cuisine et de la salle de bain."],
["Visiophone 2 fils : que passe-t-il sur les 2 fils ?",["Seulement l'alimentation","Alimentation, son et image"],1,"C'est tout l'intérêt de la technologie 2 fils."],
["Maison sur deux niveaux : combien de détecteurs de fumée au minimum conseillés ?",["1 pour toute la maison","1 par niveau","1 par pièce"],1,"Un par niveau, au plafond du dégagement des chambres."]]},
{id:"irve",t:"Recharge de véhicule électrique",sec:"Conseiller",maj:"décembre 2026",verif:["Seuil de qualification IRVE (3,7 kW)","Aides à l'installation d'une borne (crédit d'impôt, prime Advenir)"],html:`
<p class="kicker">Module 11</p><h2>Prise renforcée et borne</h2>
<table><thead><tr><th>Solution</th><th>Puissance</th><th>Circuit</th></tr></thead><tbody>
<tr><td>Prise renforcée</td><td>≈ 3,7 kW</td><td>2,5 mm² / 20 A dédié</td></tr>
<tr><td>Borne monophasée</td><td>7,4 kW</td><td>32 A, souvent 6 mm² (selon notice et longueur)</td></tr>
<tr><td>Borne triphasée</td><td>11 kW</td><td>4P 20 A, câble 5G selon notice</td></tr></tbody></table>
<div class="key"><b>Différentiel dédié :</b> type B, ou type A / F si la borne intègre la détection de courant continu 6 mA (voir la notice).</div>
<div class="warn">Au-delà de 3,7 kW, installation par un installateur qualifié IRVE. Vérifier l'abonnement et prévoir le pilotage / délestage.</div>`,
quiz:[["Borne avec détection 6 mA DC intégrée : quel différentiel ?",["Type AC","Type A ou F","Aucun"],1,"Sans détection intégrée : type B."],
["Puissance d'une prise renforcée ?",["≈ 3,7 kW","≈ 11 kW","≈ 22 kW"],0,"Recharge lente, sans qualification IRVE."],
["Au-delà de quelle puissance la borne doit-elle être posée par un installateur qualifié IRVE ?",["2,3 kW","3,7 kW","22 kW"],1,"Au-delà de 3,7 kW : qualification IRVE obligatoire."]]},
{id:"vdi",t:"Courants faibles et réseau",sec:"Conseiller",html:`
<p class="kicker">Module 12</p><h2>Coffret de communication et RJ45</h2>
<div class="grid2">
 <div class="box"><b>Grade 2TV</b><small>Câble cat. 6, 1 Gbit/s, TV TNT sur RJ45 : minimum en neuf.</small></div>
 <div class="box"><b>Grade 3TV</b><small>Câble cat. 6a, 10 Gbit/s, TV satellite sur RJ45.</small></div>
 <div class="box"><b>Câblage en étoile</b><small>Une ligne par prise depuis le coffret, 90 m de câble fixe maxi + 10 m de cordons.</small></div>
 <div class="box"><b>Séparation</b><small>Courants faibles dans des gaines séparées du 230 V.</small></div>
</div>`,
quiz:[["Câble minimum pour un Grade 2TV ?",["Cat. 5e","Cat. 6","Coaxial"],1,"Cat. 6 minimum."],
["Longueur maxi d'un lien RJ45 fixe ?",["50 m","90 m (+ 10 m de cordons)","300 m"],1,"Au-delà, switch intermédiaire ou fibre."],
["Le client veut la TV satellite sur ses prises RJ45 : quel grade ?",["Grade 1","Grade 2TV","Grade 3TV"],2,"Grade 3TV, câble cat. 6a."]]},
{id:"consuel",t:"Consuel, diagnostic et rénovation",sec:"Conseiller",maj:"décembre 2026",verif:["Cas où l'attestation de conformité Consuel est exigée","Durées de validité du diagnostic électricité (vente, location)"],html:`
<p class="kicker">Module 13</p><h2>Conformité : ce que le client doit savoir</h2>
<h3>L'attestation de conformité (Consuel)</h3>
<p>Le Consuel vise l'attestation de conformité que remplit l'installateur ; sans elle, le gestionnaire de réseau ne met pas l'installation sous tension.</p>
<table><thead><tr><th>Situation</th><th>Attestation visée par le Consuel</th></tr></thead><tbody>
<tr><td>Construction neuve, nouveau raccordement</td><td>Obligatoire</td></tr>
<tr><td>Rénovation totale avec coupure de l'alimentation par le gestionnaire de réseau</td><td>Obligatoire</td></tr>
<tr><td>Installation de production (photovoltaïque)</td><td>Obligatoire</td></tr>
<tr><td>Rénovation partielle sans coupure du réseau</td><td>Pas d'attestation, mais les parties refaites doivent respecter la norme en vigueur</td></tr></tbody></table>
<p>Couleurs des attestations : jaune (logement réalisé par un professionnel), bleue (logement réalisé par un particulier), verte (locaux non résidentiels), violette (installations de production).</p>
<h3>Le diagnostic électricité</h3>
<div class="grid2">
 <div class="box"><b>Quand ?</b><small>Vente ou location d'un logement dont l'installation a plus de 15 ans.</small></div>
 <div class="box"><b>Validité</b><small>3 ans pour une vente, 6 ans pour une location. Réalisé par un diagnostiqueur certifié.</small></div>
</div>
<div class="key"><b>Mise en sécurité d'une installation ancienne, les points prioritaires :</b> disjoncteur de branchement accessible ; prise de terre et différentiel 30 mA ; protection adaptée à la section de chaque circuit ; liaisons équipotentielles et règles de la salle de bain ; plus aucune partie sous tension accessible (bornes, fils dénudés, matériel cassé ou vétuste).</div>
<div class="warn">Au comptoir, on vend le matériel et on explique la règle ; on ne délivre pas d'attestation et on ne garantit pas une conformité à la place de l'installateur.</div>`,
quiz:[["Diagnostic électricité pour vendre une maison de 1995 : durée de validité ?",["1 an","3 ans","10 ans"],1,"3 ans pour une vente, 6 ans pour une location."],
["Quand l'attestation Consuel est-elle obligatoire ?",["Pour remplacer une prise","Pour une construction neuve ou une rénovation totale avec coupure du réseau","Jamais"],1,"Ainsi que pour une installation photovoltaïque."],
["À partir de quel âge d'installation le diagnostic est-il exigé à la vente ?",["5 ans","15 ans","30 ans"],1,"Plus de 15 ans."],
["Rénovation de la cuisine seule, sans coupure Enedis : quelle règle pour les circuits refaits ?",["Aucune","Ils doivent respecter la norme en vigueur"],1,"Pas d'attestation, mais la partie refaite suit la NF C 15-100 actuelle."]]},
{id:"comptoir",t:"Au comptoir : pannes et sécurité",sec:"Conseiller",html:`
<p class="kicker">Module 14</p><h2>Diagnostiquer « ça disjoncte »</h2>
<table><thead><tr><th>Ce qui saute</th><th>Cause probable</th><th>Piste</th></tr></thead><tbody>
<tr><td>Disjoncteur divisionnaire</td><td>Surcharge ou court-circuit sur ce circuit</td><td>Débrancher, répartir les appareils, chercher le court-circuit</td></tr>
<tr><td>Interrupteur différentiel</td><td>Fuite à la terre (humidité, appareil en défaut)</td><td>Débrancher tout, réenclencher, rebrancher un par un</td></tr>
<tr><td>Disjoncteur de branchement</td><td>Dépassement de l'abonnement ou défaut général</td><td>Délestage, vérifier la puissance souscrite</td></tr></tbody></table>
<div class="warn"><b>Avant toute intervention :</b> couper, condamner, vérifier l'absence de tension (VAT). Ne jamais conseiller à un particulier d'intervenir sous tension.</div>`,
quiz:[["Le différentiel saute quand il pleut. Cause probable ?",["Surcharge","Défaut d'isolement (eau dans un boîtier extérieur)","Abonnement trop faible"],1,"Un différentiel détecte une fuite à la terre."],
["Avant d'intervenir sur un circuit ?",["Couper et vérifier l'absence de tension","Mettre des gants seulement"],0,"Consignation et VAT."],
["Le disjoncteur général saute quand le four, le lave-linge et le chauffe-eau tournent ensemble. Que proposer ?",["Un disjoncteur divisionnaire plus gros","Un délesteur ou une puissance souscrite plus élevée","Un différentiel type B"],1,"La puissance souscrite est dépassée : délester ou augmenter l'abonnement."],
["Un client veut passer son circuit 1,5 mm² de 16 A à 20 A « parce que ça saute ». Ta réponse ?",["D'accord, c'est plus pratique","Refuser : le câble ne serait plus protégé ; répartir les appareils ou tirer du 2,5 mm²"],1,"Le calibre est fixé par la section du câble."]]}
];
const GLO=[["AGCP","Appareil général de commande et de protection (disjoncteur de branchement)"],["Classe II","Double isolation, sans raccordement à la terre (symbole double carré)"],["DAAF","Détecteur avertisseur autonome de fumée"],["DCL","Dispositif de connexion pour luminaire"],["GTL","Gaine technique logement : tableau, coffret de communication"],["ID","Interrupteur différentiel 30 mA"],["IP","Indice de protection contre les corps solides et l'eau (IPX4 : projections)"],["IRVE","Infrastructure de recharge de véhicule électrique"],["LEP","Liaison équipotentielle principale"],["TBTS","Très basse tension de sécurité (12 V CA en salle de bain)"],["VAT","Vérification d'absence de tension"],["Consuel","Organisme qui vise l'attestation de conformité avant la mise sous tension"],["DD","Disjoncteur différentiel : différentiel et disjoncteur sur un seul circuit"],["ΔU","Chute de tension le long d'un câble : 3 % maxi en éclairage, 5 % pour les autres usages"],["IRC","Indice de rendu des couleurs d'une lampe (80 minimum)"],["Télérupteur","Relais qui allume ou éteint à chaque impulsion d'un bouton-poussoir (3 points de commande et plus)"],["Type F","Différentiel pour appareils à variateur de vitesse (PAC, clim inverter)"],["U-1000 R2V","Câble rigide multiconducteur, pose apparente, encastrée ou enterrée sous fourreau"]];
const SOURCES=[["Legrand — guide NF C 15-100","https://www.legrand.fr/sites/default/files/mm216017_guide_norme_nfc-15100_decembre2016_0.pdf"],["Schneider Electric — sous-main NF C 15-100 2024","https://download.schneider-electric.com/doc/ZZ8078/ZZ8078_Sous-main_NFC15-100_FR_2024.pdf"],["Legrand — type de différentiel","https://www.legrand.fr/pro/questions-frequentes/quel-type-de-differentiel-dois-je-utiliser-sur-mon-installation-electrique"],["Service-public — détecteur de fumée","https://www.service-public.fr/particuliers/vosdroits/F19950"],["Consuel — attestation de conformité","https://www.consuel.com/"],["Service-public — diagnostic électricité","https://www.service-public.fr/particuliers/vosdroits/F17262"],["Téréva — rayon Électricité","https://www.tereva.fr/C-150870-electricite"]];

/* Banque de l'examen final : questions de cas pratiques, en plus des quiz des modules (tirage au hasard) */
const EXAM=[
["Un client veut 2 radiateurs de 1 500 W et un de 1 000 W sur le même circuit. Quel circuit ?",["1,5 mm² / 16 A","2,5 mm² / 20 A","6 mm² / 32 A"],1,"4 000 W : jusqu'à 4 500 W en 2,5 mm² / 20 A."],
["Cuisine neuve : combien de prises au-dessus du plan de travail, au minimum ?",["2","4","6"],1,"6 prises dans la cuisine, dont 4 au-dessus du plan de travail."],
["Séjour de 18 m² : combien de socles au minimum ?",["4","5","6"],1,"1 par tranche de 4 m², mais 5 au minimum."],
["Mesure de terre : 150 Ω avec un disjoncteur de branchement 500 mA. Verdict ?",["Conforme","Trop élevée : 100 Ω maximum, ajouter des piquets","Sans importance"],1,"50 V ÷ 0,5 A = 100 Ω maximum."],
["Longueur minimale d'un piquet de terre ?",["50 cm","1 m","2 m"],2,"Piquet de 2 m minimum, plusieurs si le sol est sec."],
["Quel circuit pour une VMC ?",["Sur le circuit éclairage","Circuit dédié 1,5 mm² protégé en 2 A","Sur une prise"],1,"Circuit dédié, jamais coupé."],
["Chauffe-eau électrique en volume 1 de la salle de bain : est-ce admis ?",["Jamais","Oui, un chauffe-eau à accumulation si impossible ailleurs","Oui, sans condition"],1,"Admis seulement s'il n'y a pas d'autre emplacement."],
["Le différentiel saute dès que le lave-vaisselle chauffe. Piste la plus probable ?",["Abonnement trop faible","Défaut d'isolement de l'appareil (résistance)","Disjoncteur trop petit"],1,"Un différentiel détecte une fuite à la terre : l'appareil est en cause."],
["Borne de recharge 7,4 kW sans détection 6 mA DC intégrée : quel différentiel ?",["Type AC","Type A","Type B"],2,"Sans détection DC intégrée : type B."],
["Tableau : 32 modules utilisés. Avec la réserve de 20 %, combien de rangées de 13 modules ?",["3","4","5"],0,"32 × 1,2 = 38,4 → 39 modules = 3 rangées de 13."],
["Garage à 40 m du tableau, circuit prises 20 A en 2,5 mm² : la chute de tension est d'environ…",["2 %","6 %","15 %"],1,"2 × 0,0225 × 40 × 20 ÷ 2,5 = 14,4 V ≈ 6,3 % : trop, passer en 6 mm²."],
["Diagnostic électricité pour louer un appartement : validité ?",["3 ans","6 ans","10 ans"],1,"6 ans pour une location, 3 ans pour une vente."],
["Disjoncteur différentiel ou interrupteur différentiel pour une annexe isolée avec un seul circuit ?",["Disjoncteur différentiel","Interrupteur différentiel seul"],0,"Le DD protège à la fois les personnes et le câble sur un circuit unique."],
["Sèche-serviettes en volume 2 : comment le raccorder ?",["Sur une prise 16 A","Sur une sortie de câble, appareil classe II","Directement au tableau sans protection"],1,"Sortie de câble, classe II, 30 mA."]
];

const EXTRA=[{id:"calc",t:"Calculateurs",sec:"Pratiquer"},{id:"exam",t:"Examen final",sec:"Valider"},{id:"glossaire",t:"Glossaire et sources",sec:"Valider"}];
const ALL=[...M,...EXTRA];

/* ======================= OUTILS ======================= */
function calcHTML(){return `
<section class="card"><p class="kicker">Outil 1</p><h2>Section et calibre d'un circuit de chauffage</h2>
<div class="calc">
 <label>Puissance totale du circuit (W)<input type="number" id="c_w" value="3000" min="100" step="100"></label>
 <label>Type<select id="c_t"><option value="rad">Radiateurs (fil pilote)</option><option value="pre">Plancher chauffant électrique</option></select></label>
</div><div class="res" id="r1"></div></section>
<section class="card"><p class="kicker">Outil 2</p><h2>Chute de tension (monophasé)</h2>
<div class="calc">
 <label>Intensité (A)<input type="number" id="d_i" value="32" min="1"></label>
 <label>Longueur du câble (m)<input type="number" id="d_l" value="25" min="1"></label>
 <label>Section (mm²)<select id="d_s"><option>1.5</option><option>2.5</option><option>4</option><option selected>6</option><option>10</option><option>16</option></select></label>
 <label>Circuit<select id="d_u"><option value="3">Éclairage (3 % maxi)</option><option value="5" selected>Autres usages (5 % maxi)</option></select></label>
</div><div class="res" id="r2"></div><p class="lead" style="margin-top:10px;font-size:13px">ΔU = 2 × ρ × L × I ÷ S, cuivre ρ ≈ 0,0225 Ω·mm²/m (repère simplifié, cos φ = 1).</p></section>
<section class="card"><p class="kicker">Outil 3</p><h2>Prises minimales d'un logement</h2>
<div class="calc">
 <label>Surface du séjour (m²)<input type="number" id="p_s" value="30" min="1"></label>
 <label>Chambres<input type="number" id="p_c" value="3" min="0"></label>
 <label>Autres pièces de plus de 4 m²<input type="number" id="p_a" value="2" min="0"></label>
</div><div class="res" id="r3"></div></section>
<section class="card"><p class="kicker">Outil 4</p><h2>Résistance de terre maximale</h2>
<div class="calc"><label>Différentiel de tête (mA)<select id="t_d"><option>30</option><option>300</option><option selected>500</option></select></label></div>
<div class="res" id="r4"></div></section>`;}
const v=id=>parseFloat(String($(id).value).replace(",","."))||0;
const R=(b,l,c="")=>`<div class="${c}"><b>${b}</b><span>${l}</span></div>`;
function calcRun(){
 if(!$("r1"))return;
 const w=v("c_w"),pre=$("c_t").value==="pre";
 const T=pre?[[1700,"1,5 mm²","16 A"],[3400,"2,5 mm²","20 A"],[4200,"4 mm²","25 A"],[5400,"6 mm²","32 A"]]:[[3500,"1,5 mm²","16 A"],[4500,"2,5 mm²","20 A"],[5750,"4 mm²","25 A"],[7250,"6 mm²","32 A"]];
 const t=T.find(x=>w<=x[0]);
 $("r1").innerHTML=t?R(t[1],"section","ok")+R(t[2],"disjoncteur courbe C")+R(fr(w)+" W","jusqu'à "+fr(t[0])+" W"):R("Trop puissant","répartir sur plusieurs circuits","ko")+R(fr(Math.ceil(w/T[1][0])),"circuits en 2,5 mm² / 20 A");
 const S=parseFloat($("d_s").value),du=2*0.0225*v("d_l")*v("d_i")/S,pc=du/230*100,mx=+$("d_u").value;
 $("r2").innerHTML=R(fr(du,1)+" V","chute de tension")+R(fr(pc,1)+" %","soit",pc<=mx?"ok":"ko")+R(pc<=mx?"OK":"Section à augmenter","limite "+mx+" %",pc<=mx?"ok":"ko");
 const sej=Math.max(5,Math.ceil(v("p_s")/4)),ch=Math.round(v("p_c"))*3,au=Math.round(v("p_a"));
 $("r3").innerHTML=R(String(sej),"socles séjour (1 / 4 m², 5 mini)")+R(String(ch),"socles chambres (3 chacune)")+R("6","cuisine (dont 4 sur le plan)")+R(String(sej+ch+6+au),"socles au total","ok")+R(String(Math.ceil((sej+ch+au)/12)+1),"circuits prises mini (12 socles + cuisine)");
 const d=+$("t_d").value;
 $("r4").innerHTML=R(fr(50/(d/1000))+" Ω","résistance maxi","ok")+R("50 V ÷ "+fr(d/1000,2)+" A","calcul")+R("< 30 Ω","valeur confortable visée");
}

function gloHTML(){return `<section class="card"><p class="kicker">Référence</p><h2>Glossaire</h2><div class="glo">${GLO.map(([a,b])=>`<div><b>${esc(a)}</b> — ${esc(b)}</div>`).join("")}</div></section>
<section class="card"><h2>Normes et sources</h2><p class="src">Références : NF C 15-100 (révision 2024), loi du 9 mars 2010 (détecteurs de fumée), NF EN 14604. Les notices fabricants font foi ; à revérifier sur le texte de la norme avant de le citer.</p><ul class="src">${SOURCES.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></section>`;}

const badge = pct => ({ titre: "Expert électricité comptoir", texte: `Score de ${pct} % : tu maîtrises les sections et calibres, les différentiels, le dimensionnement du tableau, les circuits et les chutes de tension, la salle de bain, la terre, l'éclairage, la sécurité, la recharge, le réseau et la conformité.` });
const entete = { titre: "Formation électricité", sous: "Devenir l'expert électricité du comptoir · NF C 15-100 · catalogue Téréva", logo: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 2 3 14h9l-1 8 10-12h-9z\"/></svg>" };

export { M, EXAM, EXTRA, ALL, calcHTML, calcRun, gloHTML, badge, entete };
