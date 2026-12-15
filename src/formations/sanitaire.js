/* eslint-disable */
// Contenu de la formation (modules, quiz, calculateurs). Le déroulé (navigation, quiz, progression, examen)
// est géré par src/pages/Formations.jsx ; les calculateurs gardent leurs id et sont relancés à chaque saisie.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fr = (n, d = 0) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });

/* ======================= SCHÉMAS ======================= */
const SCH_VOL=`<svg class="sch" viewBox="0 0 760 250" role="img" aria-label="Volumes électriques d'une salle de bain vus de côté : volume 0 dans la baignoire, volume 1 au-dessus jusqu'à 2,25 m, volume 2 sur 60 cm autour, puis hors volume">
<rect x="0" y="0" width="760" height="250" fill="#fff"/>
<rect x="250" y="40" width="200" height="170" fill="#bae6fd" opacity=".55"/>
<rect x="450" y="40" width="60" height="170" fill="#fde68a" opacity=".6"/>
<rect x="510" y="40" width="230" height="170" fill="#f1f5f9"/>
<rect x="250" y="168" width="200" height="42" fill="#0284c7" opacity=".55"/>
<path d="M250 168v42h200v-42" fill="none" stroke="#111827" stroke-width="2"/>
<path d="M20 210h720" stroke="#111827" stroke-width="2"/>
<path d="M250 40v128M450 40v170M510 40v170" stroke="#111827" stroke-dasharray="5 4"/>
<path d="M235 40v170" stroke="#6b7280"/><path d="M230 40h10M230 210h10" stroke="#6b7280"/>
<text x="228" y="128" text-anchor="end" class="s">2,25 m</text>
<path d="M450 228h60" stroke="#6b7280"/><path d="M450 223v10M510 223v10" stroke="#6b7280"/><text x="480" y="244" text-anchor="middle" class="s">0,60 m</text>
<text x="350" y="194" text-anchor="middle" fill="#fff">Volume 0</text>
<text x="350" y="100" text-anchor="middle">Volume 1</text><text x="350" y="116" text-anchor="middle" class="s">au-dessus de la baignoire</text><text x="350" y="128" text-anchor="middle" class="s">ou du receveur</text>
<text x="480" y="100" text-anchor="middle">Vol. 2</text>
<text x="625" y="100" text-anchor="middle">Hors volume</text><text x="625" y="116" text-anchor="middle" class="s">prises 2P+T possibles</text><text x="625" y="128" text-anchor="middle" class="s">(protégées 30 mA)</text>
<text x="20" y="26" class="s">Vue de côté — schéma de principe (norme NF C 15-100, partie 7-701)</text>
</svg>`;
const SCH_EVAC=`<svg class="sch" viewBox="0 0 760 210" role="img" aria-label="Évacuation d'un lavabo : siphon avec garde d'eau, tube en pente vers la chute">
<rect width="760" height="210" fill="#fff"/>
<path d="M60 40h120v14H60z" fill="#e5e7eb" stroke="#111827"/><text x="120" y="32" text-anchor="middle">Lavabo</text>
<path d="M114 54v40a16 16 0 0 0 32 0V80" fill="none" stroke="#111827" stroke-width="10" stroke-linecap="round"/>
<path d="M114 64v30a16 16 0 0 0 32 0V84" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
<text x="168" y="118" class="s">garde d'eau ≥ 50 mm :</text><text x="168" y="130" class="s">bloque les odeurs</text>
<path d="M146 80h20L640 104" fill="none" stroke="#9ca3af" stroke-width="12" stroke-linecap="round"/>
<path class="sig" d="M150 80h16L636 103" fill="none" stroke="#0284c7" stroke-width="2.5"/>
<text x="400" y="80" text-anchor="middle">PVC Ø 32 ou 40 — pente 1 à 3 cm par mètre</text>
<rect x="640" y="20" width="34" height="180" fill="#d1d5db" stroke="#111827"/><text x="657" y="14" text-anchor="middle">Chute Ø 100</text>
<path d="M674 40h40" stroke="#111827"/><text x="716" y="44" class="s">ventilation</text><text x="716" y="56" class="s">en toiture</text>
</svg>`;

/* ======================= CONTENU ======================= */
const M=[
{id:"bases",t:"Les bases du sanitaire",sec:"Comprendre",html:`
<p class="kicker">Module 1</p><h2>Le rayon sanitaire en 5 familles</h2><p class="lead">Le sanitaire, c'est tout ce que le client voit dans sa salle de bain et ses WC : les appareils (céramique, receveur, baignoire), la robinetterie et ce qui est caché derrière (bâti-support, siphons, évacuations, étanchéité).</p>
<div class="grid2">
 <div class="box"><b>WC</b><small>Cuvette au sol ou suspendue, bâti-support, réservoir, mécanisme de chasse, abattant, broyeur.</small></div>
 <div class="box"><b>Lavabo et meuble</b><small>Lavabo sur colonne, vasque à poser ou à encastrer, plan-vasque, meuble, miroir, lave-mains.</small></div>
 <div class="box"><b>Douche</b><small>Receveur, douche à l'italienne, paroi, colonne ou barre de douche, siphon ou caniveau.</small></div>
 <div class="box"><b>Baignoire</b><small>Droite, d'angle, îlot, balnéo, avec tablier et pare-bain.</small></div>
 <div class="box"><b>Robinetterie</b><small>Mélangeur, mitigeur, thermostatique, cartouches, flexibles, douchettes.</small></div>
</div>
<h3>Les matériaux à connaître</h3>
<table><thead><tr><th>Matériau</th><th>Où</th><th>Points forts / limites</th></tr></thead><tbody>
<tr><td><b>Céramique (porcelaine vitrifiée)</b></td><td>WC, lavabo, vasque</td><td>Dure, ne raye pas, facile à nettoyer ; casse au choc</td></tr>
<tr><td><b>Acrylique</b></td><td>Baignoire, receveur</td><td>Léger, chaud au toucher, réparable ; se raye</td></tr>
<tr><td><b>Acier émaillé</b></td><td>Baignoire, receveur</td><td>Très résistant aux rayures, bon prix ; froid, bruyant, l'émail peut s'éclater</td></tr>
<tr><td><b>Fonte émaillée</b></td><td>Baignoire</td><td>Garde la chaleur, durable ; très lourde (vérifier le plancher)</td></tr>
<tr><td><b>Résine / minéral de synthèse</b></td><td>Receveur extraplat, plan-vasque</td><td>Recoupable sur mesure, aspect pierre, antidérapant</td></tr>
<tr><td><b>Verre trempé</b></td><td>Paroi de douche</td><td>Sécurité (se casse en petits morceaux) ; souvent 6 à 8 mm, traitement anticalcaire en option</td></tr>
</tbody></table>
<h3>Les 3 questions qui décident de tout</h3>
<ol><li><b>Remplacement à l'identique ou rénovation complète ?</b> À l'identique : relever les cotes et les raccordements de l'ancien appareil. Rénovation : on peut déplacer, suspendre, passer à l'italienne.</li>
<li><b>Où sont l'arrivée d'eau et l'évacuation ?</b> Position, diamètre, sortie au sol ou au mur : elles fixent ce qui se pose sans gros travaux.</li>
<li><b>Qui utilise la pièce ?</b> Enfants, personne âgée ou à mobilité réduite : hauteur de cuvette, douche sans ressaut, thermostatique, barres d'appui.</li></ol>`,
quiz:[["Quel matériau de baignoire est léger, chaud au toucher et réparable ?",["Fonte émaillée","Acrylique","Acier émaillé"],1,"L'acrylique se raye plus facilement mais se répare."],
["Pourquoi une paroi de douche est en verre trempé ?",["Pour l'isolation","Parce qu'il se casse en petits morceaux non coupants","Pour qu'il soit plus léger"],1,"C'est un verre de sécurité."],
["Un client remplace son WC à l'identique. Premier réflexe ?",["Lui vendre un suspendu","Relever les cotes et la sortie de l'ancien WC","Proposer un broyeur"],1,"Sortie horizontale ou verticale, entraxe, position de l'arrivée d'eau."],
["Receveur recoupable sur mesure, aspect pierre : matériau ?",["Résine / minéral de synthèse","Céramique","Acier"],0,"Il se recoupe à la scie avec le bon disque."]]},

{id:"wc",t:"WC, bâti-support et broyeur",sec:"Choisir",html:`
<p class="kicker">Module 2</p><h2>Choisir un WC</h2><p class="lead">La première question n'est pas le design mais la <b>sortie</b> : là où la cuvette se raccorde à l'évacuation.</p>
<table><thead><tr><th>Type</th><th>Pour qui</th><th>À vérifier</th></tr></thead><tbody>
<tr><td><b>WC au sol, sortie horizontale</b></td><td>Évacuation dans le mur derrière</td><td>Hauteur de la sortie, pipe droite ou coudée</td></tr>
<tr><td><b>WC au sol, sortie verticale</b></td><td>Évacuation dans le sol (maisons anciennes)</td><td>Distance entre le mur et l'axe de la sortie</td></tr>
<tr><td><b>Pack WC (cuvette + réservoir + mécanisme)</b></td><td>Remplacement simple</td><td>Sortie, arrivée d'eau à gauche, à droite ou au fond</td></tr>
<tr><td><b>WC suspendu + bâti-support</b></td><td>Rénovation, gain de place visuel, ménage facile</td><td>Mur porteur (bâti mural) ou non (bâti autoportant), épaisseur du coffrage</td></tr>
<tr><td><b>WC sans bride</b></td><td>Hygiène : pas de rebord où le calcaire et les bactéries s'accumulent</td><td>Se nettoie plus vite, argument fort en vente</td></tr>
<tr><td><b>WC broyeur</b></td><td>WC ajouté loin de la chute (sous-sol, combles, garage)</td><td>Voir l'encadré règles</td></tr>
</tbody></table>
<div class="grid2">
 <div class="box"><b>Bâti-support autoportant</b><small>Se fixe au sol et tient seul : se pose devant une cloison légère. C'est le plus vendu en rénovation.</small></div>
 <div class="box"><b>Bâti-support mural</b><small>Se fixe à un mur porteur (béton, parpaing, brique pleine) : moins épais.</small></div>
 <div class="box"><b>Chasse double commande 3 / 6 L</b><small>Petite chasse 3 L, grande 6 L. Un vieux réservoir consomme 9 à 12 L par chasse.</small></div>
 <div class="box"><b>Hauteur de cuvette</b><small>Environ 40 cm en standard ; « rehaussée » vers 45 à 50 cm pour les seniors et les personnes à mobilité réduite.</small></div>
</div>
<div class="warn"><b>Broyeur — les règles à rappeler :</b> il ne doit pas être le seul WC du logement quand un raccordement gravitaire est possible (règlement sanitaire départemental, à vérifier selon le département). Il demande une prise électrique dédiée hors volumes, protégée 30 mA, et une évacuation de petit diamètre (souvent 22, 32 ou 40 mm selon la notice) avec une pente régulière.</div>
<div class="key"><b>Questions réflexe :</b> « Votre évacuation sort dans le mur ou dans le sol ? » · « Le mur derrière est porteur ? » · « La chasse est-elle au-dessus (réservoir attenant) ou intégrée au bâti ? »</div>`,
quiz:[["Une maison ancienne a l'évacuation du WC dans le sol. Quelle sortie ?",["Horizontale","Verticale","Ça n'a pas d'importance"],1,"Sortie verticale : mesurer la distance mur-axe."],
["Bâti-support pour une cloison en plaque de plâtre ?",["Mural","Autoportant","Aucun bâti possible"],1,"L'autoportant se fixe au sol et tient seul."],
["Volume d'une chasse double commande actuelle ?",["3 / 6 L","9 / 12 L","1 / 2 L"],0,"Un vieux réservoir consomme 9 à 12 L par chasse."],
["Un broyeur peut-il être le seul WC si un raccordement gravitaire est possible ?",["Oui","Non"],1,"Il est réservé aux cas où le raccordement gravitaire n'est pas possible ou à un WC supplémentaire ; vérifier le règlement sanitaire local."]]},

{id:"lavabo",t:"Lavabo, vasque et meuble",sec:"Choisir",html:`
<p class="kicker">Module 3</p><h2>Le coin toilette</h2><p class="lead">Lavabo, vasque ou plan-vasque : le choix dépend de la place, du rangement voulu et de la robinetterie qui va dessus.</p>
<table><thead><tr><th>Produit</th><th>Usage</th><th>Robinetterie</th></tr></thead><tbody>
<tr><td><b>Lavabo sur colonne ou semi-colonne</b></td><td>Simple, cache le siphon, petit prix</td><td>Mitigeur sur trou de robinet</td></tr>
<tr><td><b>Vasque à poser</b></td><td>Posée sur un plan ou un meuble, effet design</td><td>Mitigeur <b>haut</b> (bec rehaussé) ou mural</td></tr>
<tr><td><b>Vasque à encastrer</b></td><td>Encastrée dans un plan</td><td>Mitigeur standard sur plan</td></tr>
<tr><td><b>Plan-vasque + meuble</b></td><td>Rangement, une ou deux vasques</td><td>Un mitigeur par vasque</td></tr>
<tr><td><b>Lave-mains</b></td><td>WC séparé, très petite largeur</td><td>Robinet eau froide ou petit mitigeur (+ chauffe-eau sous évier si eau chaude)</td></tr>
</tbody></table>
<h3>Ce qu'il faut pour le poser</h3>
<ul><li><b>Bonde</b> : avec trop-plein si la vasque en a un, sans trop-plein sinon ; « clic-clac » (à pousser) ou à tirette.</li>
<li><b>Siphon</b> Ø 32 mm, en laiton chromé s'il est visible, en PVC s'il est caché.</li>
<li><b>Flexibles</b> d'alimentation (souvent fournis avec le mitigeur), <b>robinets d'arrêt</b> sous le lavabo.</li>
<li><b>Fixation</b> : tiges filetées ou équerres adaptées au mur (cheville pour plaque de plâtre, chimique pour mur creux).</li></ul>
<div class="key"><b>Hauteur :</b> un plan de lavabo se place généralement entre 85 et 90 cm du sol fini. Avec une vasque à poser, retirer la hauteur de la vasque.</div>
<div class="warn"><b>Piège classique :</b> un mitigeur standard sur une vasque à poser. Le bec arrive trop bas : il faut un mitigeur rehaussé ou mural.</div>`,
quiz:[["Vasque à poser : quel mitigeur ?",["Standard","Rehaussé (bec haut) ou mural","Thermostatique de douche"],1,"Un mitigeur standard est trop bas pour une vasque à poser."],
["Diamètre courant d'un siphon de lavabo ?",["Ø 32 mm","Ø 100 mm","Ø 16 mm"],0,"Ø 40 mm pour douche, baignoire et évier."],
["La vasque n'a pas de trop-plein. La bonde…",["Avec trop-plein","Sans trop-plein","N'importe laquelle"],1,"Une bonde avec trop-plein laisserait passer l'eau par les trous latéraux."],
["Hauteur habituelle d'un plan de lavabo ?",["70 cm","85 à 90 cm","110 cm"],1,"Du sol fini au-dessus du plan."]]},

{id:"douche",t:"Douche et receveur",sec:"Choisir",html:`
<p class="kicker">Module 4</p><h2>La douche</h2><p class="lead">C'est aujourd'hui l'équipement le plus demandé en rénovation : beaucoup de clients remplacent leur baignoire par une douche plus accessible.</p>
<table><thead><tr><th>Solution</th><th>Pour qui</th><th>À retenir</th></tr></thead><tbody>
<tr><td><b>Receveur à poser / à encastrer</b></td><td>Remplacement simple</td><td>Hauteur du receveur = place pour le siphon dessous</td></tr>
<tr><td><b>Receveur extraplat</b></td><td>Look moderne, accès facile</td><td>Quelques cm d'épaisseur : siphon extraplat, parfois encastré dans la chape</td></tr>
<tr><td><b>Douche à l'italienne</b></td><td>Accessibilité, pas de ressaut</td><td>Sol en pente vers le siphon ou le caniveau + étanchéité obligatoire sous le carrelage (module 7)</td></tr>
<tr><td><b>Cabine intégrale</b></td><td>Pas de travaux de carrelage</td><td>Tout-en-un, mais moins durable et plus difficile à nettoyer</td></tr>
</tbody></table>
<h3>Dimensions courantes</h3>
<p>Carrés 80 × 80, 90 × 90 et 100 × 100 cm ; rectangles 120 × 80, 120 × 90, 140 × 90, 160 × 90 cm. Le confort commence vers 90 × 90 ; pour une douche sans porte (walk-in), compter au moins 120 cm de long.</p>
<h3>Évacuation et paroi</h3>
<ul><li><b>Siphon de douche</b> Ø 90 mm (le plus courant) avec sortie Ø 40 ; débit d'évacuation à vérifier face au débit de la tête de douche (une tête « pluie » a un gros débit).</li>
<li><b>Caniveau</b> : grille linéaire contre le mur, pente sur un seul sens, très utilisé en italienne.</li>
<li><b>Paroi</b> : fixe (walk-in), pivotante, coulissante (petit espace), pliante. Profilé de compensation pour rattraper un mur pas droit.</li></ul>
<div class="tip"><b>Vente complémentaire :</b> colonne ou barre de douche, thermostatique, joint silicone sanitaire anti-moisissure, tablette, siège rabattable, tapis antidérapant.</div>`,
quiz:[["Douche à l'italienne : ce qui est obligatoire sous le carrelage ?",["Un isolant thermique","Une étanchéité","Un plancher chauffant"],1,"SPEC ou SEL selon le support, avec bandes d'angle."],
["Diamètre courant d'un siphon de receveur ?",["Ø 90 mm","Ø 32 mm","Ø 150 mm"],0,"Sortie Ø 40 vers l'évacuation."],
["Petit espace, il faut une porte qui ne prenne pas de place à l'ouverture.",["Pivotante","Coulissante","Walk-in"],1,"La porte coulissante ne déborde pas dans la pièce."],
["Le mur n'est pas droit. Quel accessoire avec la paroi ?",["Un profilé de compensation","Un caniveau","Une bonde"],0,"Il rattrape le faux aplomb."]]},

{id:"bain",t:"Baignoire",sec:"Choisir",html:`
<p class="kicker">Module 5</p><h2>La baignoire</h2><p class="lead">Elle reste demandée par les familles avec jeunes enfants. Elle se vend avec ses accessoires : vidage, tablier, pare-bain, robinetterie.</p>
<table><thead><tr><th>Forme</th><th>Dimensions courantes</th><th>Remarque</th></tr></thead><tbody>
<tr><td><b>Droite</b></td><td>170 × 70 ou 180 × 80 cm (petite 160 × 70)</td><td>La plus vendue ; tablier frontal et latéral</td></tr>
<tr><td><b>D'angle / asymétrique</b></td><td>Environ 140 × 140 ou 160 × 100 cm</td><td>Gagne de la place dans un angle</td></tr>
<tr><td><b>Îlot</b></td><td>Selon modèle</td><td>Pose au milieu de la pièce : évacuation au sol et robinetterie sur pied</td></tr>
<tr><td><b>Bain-douche</b></td><td>Côté élargi</td><td>Un côté plus large pour se doucher, avec pare-bain</td></tr>
<tr><td><b>Balnéo</b></td><td>Selon modèle</td><td>Moteur : circuit dédié et protection 30 mA, trappe de visite obligatoire</td></tr>
</tbody></table>
<h3>À vendre avec</h3>
<ul><li><b>Vidage</b> : à câble (manette) ou automatique (clic-clac), avec trop-plein.</li>
<li><b>Pieds réglables</b> ou cadre, <b>tablier</b> (avec trappe de visite pour accéder au siphon).</li>
<li><b>Pare-bain</b> si on se douche dedans, <b>mitigeur bain-douche</b> ou thermostatique avec inverseur.</li>
<li><b>Joint d'étanchéité</b> baignoire / mur : bande d'étanchéité ou silicone sanitaire.</li></ul>
<div class="key"><b>Eau chaude :</b> une baignoire de 170 cm se remplit souvent avec 150 à 200 L d'eau mitigée. Vérifier que le chauffe-eau suit (outil « Eau chaude » des calculateurs).</div>
<div class="warn"><b>Poids :</b> une baignoire en fonte pleine d'eau, avec la personne, peut dépasser 300 kg : vérifier le plancher à l'étage.</div>`,
quiz:[["Dimensions de la baignoire droite la plus vendue ?",["170 × 70 cm","120 × 80 cm","200 × 100 cm"],0,"Ou 180 × 80 cm pour plus de confort."],
["Pourquoi une trappe de visite dans le tablier ?",["Pour la ventilation","Pour accéder au siphon et au vidage","Pour la décoration"],1,"Sans trappe, une fuite sous la baignoire oblige à casser."],
["Une baignoire balnéo demande…",["Une prise standard","Un circuit dédié protégé 30 mA","Rien de particulier"],1,"Selon la notice ; jamais de rallonge."],
["Le client se douche aussi dans la baignoire. Tu proposes…",["Un pare-bain et un mitigeur bain-douche","Une paroi coulissante de 120","Un caniveau"],0,"Le pare-bain évite les projections."]]},

{id:"robinet",t:"Robinetterie sanitaire",sec:"Choisir",html:`
<p class="kicker">Module 6</p><h2>Mélangeur, mitigeur, thermostatique</h2><p class="lead">Les trois familles se distinguent par la façon de régler la température.</p>
<table><thead><tr><th>Type</th><th>Fonctionnement</th><th>Pour qui</th></tr></thead><tbody>
<tr><td><b>Mélangeur</b></td><td>Deux têtes (chaud et froid) à régler séparément</td><td>Style rétro, petit prix ; moins économe</td></tr>
<tr><td><b>Mitigeur</b></td><td>Un seul levier : haut-bas = débit, gauche-droite = température. Cartouche céramique</td><td>Le standard ; versions avec butée de débit et de température (« C3 », économie d'eau)</td></tr>
<tr><td><b>Thermostatique</b></td><td>On choisit une température, il la garde même si la pression varie. Butée de sécurité à 38 °C</td><td>Enfants, seniors, douche : pas de coup de chaud ou de froid</td></tr>
<tr><td><b>Électronique</b></td><td>Détection ou bouton</td><td>Lieux publics, lave-mains, hygiène</td></tr>
</tbody></table>
<h3>Le classement ECAU (marque NF)</h3>
<table><thead><tr><th>Lettre</th><th>Signification</th></tr></thead><tbody>
<tr><td><b>E</b> — Écoulement</td><td>Classe de débit : plus le chiffre est bas, plus le débit est faible (économe)</td></tr>
<tr><td><b>C</b> — Confort</td><td>Précision du réglage et économie d'eau (C3 : butée et économie)</td></tr>
<tr><td><b>A</b> — Acoustique</td><td>Bruit : A3 est le plus silencieux</td></tr>
<tr><td><b>U</b> — Usure</td><td>Durée de vie de la cartouche : U3 est la plus résistante</td></tr>
</tbody></table>
<h3>Débits repères</h3>
<p>Lavabo économique : 5 à 6 L/min avec mousseur, environ 12 L/min sans. Douche économique : 6 à 9 L/min ; douche standard 12 à 15 L/min ; tête de douche « pluie » encore plus.</p>
<div class="key"><b>Encastré :</b> mitigeur ou thermostatique encastré = corps à poser dans le mur avant le carrelage + kit de finition. Vendre les deux, et vérifier la profondeur d'encastrement.</div>
<div class="tip"><b>Ventes complémentaires :</b> flexibles neufs, joints, téflon ou filasse + pâte, mousseurs économiques, douchette et flexible, barre de douche, cartouche de rechange de la bonne marque et du bon diamètre (souvent 35 ou 40 mm).</div>`,
quiz:[["Quel robinet garde la température même si quelqu'un tire la chasse ?",["Mélangeur","Mitigeur","Thermostatique"],2,"Il compense les variations de pression."],
["À quelle température se trouve la butée de sécurité d'un thermostatique ?",["28 °C","38 °C","60 °C"],1,"On peut la dépasser en appuyant sur le bouton."],
["Dans ECAU, le « A » signifie…",["Anticalcaire","Acoustique","Alimentation"],1,"A3 = le plus silencieux."],
["Le mitigeur fuit au bec, client avec facture de 2019. Tu proposes…",["Un mitigeur neuf systématiquement","La cartouche céramique de la bonne marque et du bon diamètre","Du téflon"],1,"Apporter l'ancienne cartouche pour comparer."]]},

{id:"evac",t:"Évacuations et siphons",sec:"Concevoir",html:`
<p class="kicker">Module 7</p><h2>Évacuer l'eau sans odeur</h2><p class="lead">Chaque appareil a son siphon (garde d'eau qui bloque les odeurs), puis une évacuation en pente vers la chute.</p>
${SCH_EVAC}
<table><thead><tr><th>Appareil</th><th>Évacuation PVC (diamètre extérieur)</th></tr></thead><tbody>
<tr><td>Lavabo, lave-mains, bidet</td><td>Ø 32 mm</td></tr>
<tr><td>Douche, baignoire, évier, lave-linge</td><td>Ø 40 mm</td></tr>
<tr><td>Plusieurs appareils sur un même tube</td><td>Ø 40 ou 50 mm selon la longueur et le nombre</td></tr>
<tr><td>WC (gravitaire)</td><td>Ø 100 mm (pipe Ø 100 ou Ø 90 / 93 / 107 selon le WC)</td></tr>
<tr><td>Broyeur</td><td>Selon notice (souvent 22, 32 ou 40 mm)</td></tr>
</tbody></table>
<div class="key"><b>Pente :</b> 1 à 3 cm par mètre (1 à 3 %). Trop faible : les dépôts bouchent. Trop forte : l'eau part trop vite, les matières restent et le siphon peut se vider.</div>
<ul><li><b>Garde d'eau :</b> au moins 50 mm dans la plupart des siphons.</li>
<li><b>Glouglou, odeurs, siphon qui se vide</b> : défaut de ventilation de la chute → aérateur à membrane (clapet d'admission d'air) en bout de colonne si la ventilation en toiture n'est pas possible.</li>
<li><b>Raccords :</b> colle PVC (nettoyant + colle) ou joints à lèvres ; manchons, coudes à 45° plutôt qu'à 90° pour éviter les bouchons.</li>
<li><b>Colliers</b> tous les 50 cm à 1 m environ sur l'horizontal, pour éviter les contre-pentes.</li></ul>
<div class="src">Référence : DTU 60.11 (règles de calcul des installations de plomberie sanitaire). Les valeurs ci-dessus sont des repères courants ; la notice et le DTU font foi.</div>`,
quiz:[["Évacuation d'une douche ?",["Ø 32 mm","Ø 40 mm","Ø 100 mm"],1,"Comme la baignoire et l'évier."],
["Pente d'une évacuation ?",["0 cm / m","1 à 3 cm par mètre","10 cm par mètre"],1,"Trop forte, les matières restent ; trop faible, ça bouche."],
["Le siphon du lavabo se vide et ça sent mauvais quand on vide la baignoire. Cause probable ?",["Chute mal ventilée","Pression trop forte","Robinet mal réglé"],0,"Solution courante : aérateur à membrane si pas de ventilation en toiture."],
["Pourquoi préférer deux coudes à 45° à un coude à 90° ?",["Moins cher","Moins de risque de bouchon","Plus joli"],1,"L'eau et les matières circulent mieux."]]},

{id:"etanch",t:"Étanchéité et ventilation",sec:"Concevoir",html:`
<p class="kicker">Module 8</p><h2>Une salle de bain qui dure</h2><p class="lead">Les sinistres viennent rarement de l'appareil lui-même : ce sont les infiltrations sous le carrelage et l'humidité qui font les dégâts.</p>
<table><thead><tr><th>Produit</th><th>Où</th><th>À retenir</th></tr></thead><tbody>
<tr><td><b>SPEC</b> (système de protection à l'eau sous carrelage)</td><td>Murs et sols de douche sur support sensible à l'eau (plaque de plâtre, bois)</td><td>Résine ou natte à appliquer avant le carrelage</td></tr>
<tr><td><b>SEL</b> (système d'étanchéité liquide)</td><td>Sols de douche à l'italienne, planchers</td><td>Plus exigeant que le SPEC ; en étage, souvent obligatoire</td></tr>
<tr><td><b>Bandes et angles d'étanchéité</b></td><td>Angles mur / sol, tour du receveur ou de la baignoire</td><td>Les angles sont les points faibles : toujours renforcer</td></tr>
<tr><td><b>Manchettes</b></td><td>Traversées de tuyaux et de robinets</td><td>Collées dans le SPEC autour de chaque sortie</td></tr>
<tr><td><b>Plaque de plâtre hydrofuge (H1, verte)</b></td><td>Cloisons de salle de bain</td><td>Résiste à l'humidité mais n'est <b>pas</b> étanche : SPEC en zone de douche</td></tr>
<tr><td><b>Silicone sanitaire</b></td><td>Joints entre appareil et mur</td><td>Antimoisissure ; nettoyer et dégraisser avant, ne pas peindre</td></tr>
</tbody></table>
<div class="warn"><b>Douche à l'italienne :</b> le système d'étanchéité doit être choisi selon le support (chape, dalle, plancher bois) et poser suivant l'avis technique du fabricant. Au comptoir, vendre le système complet d'une même marque : primaire, résine ou natte, bandes, angles, manchettes, siphon compatible.</div>
<h3>Ventilation</h3>
<p>Une salle de bain doit être ventilée (bouche d'extraction VMC, voir la formation Chauffage) : sans renouvellement d'air, condensation, moisissures et joints noirs. Bouche d'extraction en hauteur, entrée d'air par le bas de porte (détalonnage).</p>`,
quiz:[["La plaque hydrofuge (verte) est-elle étanche ?",["Oui","Non : elle résiste à l'humidité mais il faut un SPEC en zone de douche"],1,"Ne pas confondre hydrofuge et étanche."],
["Quels sont les points faibles d'une étanchéité ?",["Le milieu des murs","Les angles et les traversées de tuyaux","Le plafond"],1,"Bandes, angles et manchettes à chaque fois."],
["Joints noirs et moisissures partout. Première cause à chercher ?",["Pression d'eau","Manque de ventilation","Mauvais mitigeur"],1,"Vérifier la bouche VMC et l'entrée d'air."],
["Pour une douche à l'italienne, tu vends…",["Un système d'étanchéité complet de la même marque","Juste du silicone","Une plaque hydrofuge seule"],0,"Primaire, résine ou natte, bandes, angles, manchettes, siphon compatible."]]},

{id:"normes",t:"Électricité et accessibilité",sec:"Concevoir",maj:"novembre 2026",verif:["Volumes de la salle de bain pour une douche à l'italienne (NF C 15-100 version 2024)"],html:`
<p class="kicker">Module 9</p><h2>Les règles à connaître</h2><p class="lead">Dans une salle de bain, l'eau et l'électricité se rencontrent : la norme NF C 15-100 découpe la pièce en volumes.</p>
${SCH_VOL}
<table><thead><tr><th>Volume</th><th>Où</th><th>Ce qui est permis (repères)</th></tr></thead><tbody>
<tr><td><b>0</b></td><td>Intérieur de la baignoire ou du receveur</td><td>Uniquement TBTS 12 V, IPX7</td></tr>
<tr><td><b>1</b></td><td>Au-dessus, jusqu'à 2,25 m</td><td>TBTS 12 V ; certains appareils fixes prévus pour (chauffe-eau, voir notice), IPX4</td></tr>
<tr><td><b>2</b></td><td>60 cm autour du volume 1</td><td>Luminaires et chauffage classe II IPX4, prise rasoir à transformateur</td></tr>
<tr><td><b>Hors volume</b></td><td>Au-delà</td><td>Prises 2P+T, appareils classe I</td></tr>
</tbody></table>
<div class="warn">Tous les circuits de la salle de bain sont protégés par un différentiel 30 mA. Douche à l'italienne : les dimensions des volumes changent selon la position de la pomme de douche et les parois. Vérifier dans un guide NF C 15-100 à jour (version 2024 obligatoire depuis 2025) avant de répondre au client.</div>
<h3>Accessibilité (repères pour personne à mobilité réduite)</h3>
<ul><li><b>Espace de rotation</b> Ø 1,50 m dans la pièce ; espace libre de 0,80 × 1,30 m à côté de la cuvette.</li>
<li><b>Cuvette</b> entre 45 et 50 cm de haut, <b>barre d'appui</b> horizontale entre 70 et 80 cm du sol.</li>
<li><b>Lavabo</b> à 85 cm maximum, avec un vide de 70 cm sous la vasque pour passer les genoux (siphon déporté).</li>
<li><b>Douche</b> de plain-pied (sans ressaut ou presque), siège rabattable, barre de maintien, thermostatique, robinetterie à levier.</li></ul>
<div class="src">Repères tirés de la réglementation accessibilité des logements ; à vérifier selon le type de bâtiment.</div>`,
quiz:[["Dans le volume 0 (dans la baignoire), on peut avoir…",["Une prise 2P+T","Uniquement de la TBTS 12 V IPX7","Un radiateur classe I"],1,"Le volume le plus contraint."],
["Hauteur du volume 1 ?",["1,50 m","2,25 m","3 m"],1,"Au-dessus de la baignoire ou du receveur."],
["Où peut-on poser une prise 2P+T ?",["Volume 1","Volume 2","Hors volume"],2,"Toujours protégée par un différentiel 30 mA."],
["Hauteur de cuvette pour une personne à mobilité réduite ?",["35 cm","45 à 50 cm","60 cm"],1,"Avec un espace libre de 0,80 × 1,30 m à côté."]]},

{id:"cuisine",t:"Évier et cuisine",sec:"Choisir",html:`
<p class="kicker">Module</p><h2>L'évier et son raccordement</h2><p class="lead">Évier, robinet et vidage se vendent ensemble ; les machines se branchent sous l'évier.</p>
<div class="grid2">
 <div class="box"><b>Évier</b><small>Inox (robuste, économique), granit / composite (aspect, résistant aux rayures), céramique ; 1 bac + égouttoir, 2 bacs, ou sous-plan (plan pierre ou quartz).</small></div>
 <div class="box"><b>Mitigeur</b><small>Bec haut orientable ou douchette extractible ; flexibles M10 ou 15 × 21. Avec un petit chauffe-eau sous évier à écoulement libre : robinet basse pression obligatoire.</small></div>
 <div class="box"><b>Vidage</b><small>Bonde à panier Ø 90, trop-plein, siphon Ø 40 avec un ou deux piquages machine (lave-vaisselle, lave-linge).</small></div>
 <div class="box"><b>Machines</b><small>Robinet de machine à laver avec clapet anti-retour (NF EN 1717) ; tuyau de vidange en col de cygne.</small></div>
</div>
<div class="key"><b>Liste de comptoir :</b> évier, mitigeur, vidage complet, siphon à piquage, 2 robinets d'arrêt équerre, flexibles, robinet de machine, silicone sanitaire, tube PVC Ø 40.</div>
<div class="tip"><b>Côté électricité :</b> 6 prises en cuisine dont 4 au-dessus du plan de travail, circuits dédiés 20 A pour lave-vaisselle et four, 32 A pour la plaque ; aucune prise sous l'évier.</div>`,
quiz:[["Diamètre de bonde standard d'un évier ?",["Ø 60","Ø 90","Ø 120"],1,"La bonde à panier Ø 90 est le standard."],
["Petit chauffe-eau sous évier à écoulement libre : quel robinet ?",["Mitigeur classique","Robinet basse pression"],1,"Un mitigeur classique mettrait la cuve sous pression."],
["Que doit avoir un robinet de machine à laver ?",["Un clapet anti-retour","Un réducteur de pression","Un limiteur de débit"],0,"Protection du réseau d'eau potable (NF EN 1717)."]]},
{id:"comptoir",t:"Au comptoir : pannes et vente",sec:"Conseiller",html:`
<p class="kicker">Module 10</p><h2>Les situations du quotidien</h2><p class="lead">Les pannes que les clients décrivent au comptoir et ce qu'il faut leur vendre pour repartir avec tout.</p>
<h3>Pannes → solutions</h3>
<table><thead><tr><th>Symptôme</th><th>Cause probable</th><th>Solution / produit</th></tr></thead><tbody>
<tr><td>Le WC coule en permanence dans la cuvette</td><td>Joint de clapet du mécanisme de chasse usé ou entartré</td><td>Joint de clapet ou mécanisme complet (relever la marque et le diamètre)</td></tr>
<tr><td>Le réservoir se remplit sans s'arrêter / déborde par le trop-plein</td><td>Robinet flotteur défaillant</td><td>Robinet flotteur (alimentation latérale ou par le dessous)</td></tr>
<tr><td>Le réservoir se remplit très lentement</td><td>Filtre du robinet flotteur ou robinet d'arrêt entartrés</td><td>Nettoyer le filtre, robinet d'arrêt neuf</td></tr>
<tr><td>Fuite au pied du WC</td><td>Pipe ou joint de sortie abîmé</td><td>Pipe neuve (droite, coudée, excentrée), joint à lèvres</td></tr>
<tr><td>Le mitigeur goutte au bec</td><td>Cartouche usée</td><td>Cartouche de même marque et diamètre (apporter l'ancienne)</td></tr>
<tr><td>Eau chaude puis froide sous la douche</td><td>Pression qui varie, mitigeur simple</td><td>Mitigeur thermostatique ; clapets anti-retour à vérifier</td></tr>
<tr><td>Douchette qui crache, faible débit</td><td>Calcaire dans les buses ou le flexible</td><td>Détartrant, douchette neuve, flexible</td></tr>
<tr><td>Écoulement lent du lavabo</td><td>Cheveux, savon dans la bonde ou le siphon</td><td>Démonter et nettoyer le siphon, ventouse, furet</td></tr>
<tr><td>Odeurs d'égout</td><td>Siphon vide (pas utilisé, mal ventilé) ou joint de bonde</td><td>Remplir, aérateur à membrane, joint de bonde</td></tr>
<tr><td>Joints noirs autour de la baignoire</td><td>Moisissures, humidité</td><td>Retirer, nettoyer, silicone sanitaire antimoisissure ; vérifier la VMC</td></tr>
<tr><td>Le broyeur tourne sans arrêt ou se déclenche seul</td><td>Clapet anti-retour ou membrane, fuite de la chasse</td><td>Réparer la chasse ; kit de réparation de la marque</td></tr>
</tbody></table>
<h3>Ventes complémentaires</h3>
<table><thead><tr><th>Produit vendu</th><th>À proposer avec</th></tr></thead><tbody>
<tr><td>Pack WC</td><td>Pipe, joint, kit de fixation au sol, robinet d'arrêt, flexible, abattant (si pas fourni), silicone</td></tr>
<tr><td>WC suspendu</td><td>Bâti-support, plaque de commande, plaque de plâtre hydrofuge, kit d'isolation phonique, abattant</td></tr>
<tr><td>Lavabo / vasque</td><td>Mitigeur (rehaussé si vasque à poser), bonde, siphon, flexibles, robinets d'arrêt, fixations</td></tr>
<tr><td>Receveur</td><td>Siphon (extraplat si besoin), paroi, colonne ou barre de douche, étanchéité, silicone</td></tr>
<tr><td>Douche à l'italienne</td><td>Système d'étanchéité complet, siphon de sol ou caniveau, paroi fixe</td></tr>
<tr><td>Baignoire</td><td>Vidage, pieds, tablier + trappe de visite, pare-bain, mitigeur bain-douche, bande d'étanchéité</td></tr>
<tr><td>Tout raccordement</td><td>Téflon ou filasse + pâte, joints fibre, clé à lavabo, mousseurs économiques</td></tr>
</tbody></table>`,
quiz:[["Le WC coule en permanence dans la cuvette. Pièce probable ?",["Robinet flotteur","Joint de clapet du mécanisme de chasse","Pipe de WC"],1,"Si l'eau sort par le trop-plein, c'est plutôt le robinet flotteur."],
["Fuite au pied du WC. Tu proposes…",["Une cartouche","Une pipe et un joint neufs","Un abattant"],1,"Pipe droite, coudée ou excentrée selon la sortie."],
["Avec un WC suspendu, tu vends aussi…",["Bâti-support, plaque de commande, plaque hydrofuge, isolation phonique","Un caniveau","Un pare-bain"],0,"Sans oublier l'abattant s'il n'est pas fourni."],
["Écoulement lent du lavabo. Premier geste conseillé ?",["Changer le lavabo","Démonter et nettoyer le siphon","Ajouter un aérateur"],1,"Puis ventouse ou furet si besoin."]]}
];
const GLO=[["Abattant","Siège et couvercle du WC ; frein de chute (« soft close ») en option"],["Aérateur à membrane","Clapet qui laisse entrer l'air dans la chute pour éviter le désiphonnage"],["Bâti-support","Cadre caché qui porte un WC suspendu et son réservoir ; autoportant ou mural"],["Bonde","Pièce d'écoulement au fond du lavabo ou du receveur ; avec ou sans trop-plein"],["Caniveau","Grille d'évacuation linéaire pour douche à l'italienne"],["Cartouche","Cœur du mitigeur qui règle débit et température ; se change"],["Chute","Tuyau vertical Ø 100 qui collecte les évacuations vers l'égout"],["ECAU","Classement NF des robinets : écoulement, confort, acoustique, usure"],["Garde d'eau","Eau restant dans le siphon qui bloque les odeurs (≥ 50 mm)"],["IPX4 / IPX7","Indice de protection contre l'eau : projections / immersion"],["Italienne","Douche de plain-pied, sol en pente, sans receveur visible"],["Mitigeur","Robinet à un seul levier (débit et température)"],["Mousseur","Embout du bec qui mélange air et eau : moins de débit, même confort"],["Pipe","Raccord entre la sortie du WC et l'évacuation"],["Robinet flotteur","Remplit le réservoir et se ferme au bon niveau"],["SEL","Système d'étanchéité liquide (sols de douche, planchers)"],["SPEC","Système de protection à l'eau sous carrelage"],["Siphon","Coude qui garde de l'eau pour bloquer les odeurs"],["TBTS","Très basse tension de sécurité (12 V), seule permise en volume 0"],["Thermostatique","Robinet qui garde la température choisie, butée à 38 °C"],["Trop-plein","Orifice qui évite le débordement d'un lavabo ou d'une baignoire"],["Volumes","Zones 0, 1, 2 de la salle de bain dans la NF C 15-100"]];
const SOURCES=[["Téréva, rayon Sanitaire (gammes, prix et disponibilités)","https://www.tereva.fr/"],["DTU 60.11 — règles de calcul des installations de plomberie sanitaire (AFNOR)","https://www.boutique.afnor.org/"],["NF C 15-100, partie 7-701 — locaux contenant une baignoire ou une douche","https://www.promotelec.com/"],["Marque NF Robinetterie sanitaire et classement ECAU (CSTB)","https://evaluation.cstb.fr/"]];

/* Banque de l'examen final : questions de cas pratiques, en plus des quiz des modules (tirage au hasard) */
const EXAM=[
["Évacuation du WC qui sort dans le sol : quel WC ?",["Sortie horizontale","Sortie verticale"],1,"Mesurer aussi la distance entre le mur et l'axe de la sortie."],
["WC suspendu devant une cloison légère : quel bâti-support ?",["Mural","Autoportant"],1,"L'autoportant se fixe au sol et tient seul."],
["Vasque à poser avec un mitigeur standard : quel problème ?",["Aucun","Le bec arrive trop bas : mitigeur rehaussé ou mural"],1,"Piège classique du rayon."],
["Diamètre du siphon de douche le plus courant ?",["Ø 32 mm","Ø 90 mm","Ø 150 mm"],1,"Siphon Ø 90 avec sortie Ø 40."],
["Longueur minimale conseillée pour une douche sans porte (walk-in) ?",["80 cm","100 cm","120 cm"],2,"Au moins 120 cm pour ne pas éclabousser."],
["Butée de sécurité d'un mitigeur thermostatique ?",["30 °C","38 °C","50 °C"],1,"On la dépasse volontairement en appuyant sur le bouton."],
["Classement ECAU : que signifie A3 ?",["Le plus silencieux","Le débit le plus fort","La cartouche la plus solide"],0,"A pour acoustique : A3 est le plus silencieux."],
["Évacuation PVC d'une baignoire ?",["Ø 32","Ø 40","Ø 100"],1,"Douche, baignoire, évier, lave-linge : Ø 40."],
["La plaque de plâtre hydrofuge (H1, verte) suffit-elle en zone de douche ?",["Oui","Non : il faut un SPEC sous le carrelage"],1,"Elle résiste à l'humidité mais n'est pas étanche."],
["Baignoire balnéo : que prévoir côté électricité ?",["Une prise sous la baignoire","Circuit dédié, 30 mA, trappe de visite","Rien"],1,"Moteur : circuit dédié et protection 30 mA."],
["Volumes d'une chasse double commande moderne ?",["3 / 6 L","6 / 12 L","9 / 12 L"],0,"Un vieux réservoir consomme 9 à 12 L par chasse."],
["Hauteur habituelle d'un plan de lavabo ?",["70 à 75 cm","85 à 90 cm","100 à 110 cm"],1,"Avec une vasque à poser, retirer la hauteur de la vasque."],
["Glouglous et siphons qui se vident : quelle solution si la ventilation en toiture est impossible ?",["Un siphon plus gros","Un aérateur à membrane en bout de colonne","Plus de pente"],1,"Défaut de ventilation de la chute."],
["Client âgé qui veut remplacer sa baignoire : quoi proposer ?",["Baignoire d'angle","Douche extraplate ou à l'italienne, thermostatique, barre d'appui, siège","Cabine intégrale uniquement"],1,"Accessibilité : pas de ressaut, pas de coup de chaud."]
];

const EXTRA=[{id:"calc",t:"Calculateurs et outils",sec:"Pratiquer"},{id:"exam",t:"Examen final",sec:"Valider"},{id:"glossaire",t:"Glossaire et sources",sec:"Valider"}];
const ALL=[...M,...EXTRA];

/* ======================= OUTILS ======================= */
function calcHTML(){return `
<section class="card"><p class="kicker">Outil 1</p><h2>Choisir le WC</h2><p class="lead">Réponds aux questions du client : l'outil propose le type de WC et la liste à préparer.</p>
<div class="calc">
 <label>Projet<select id="w_p"><option value="id">Remplacement à l'identique</option><option value="reno">Rénovation (on peut changer)</option><option value="add">WC supplémentaire</option></select></label>
 <label>Évacuation existante<select id="w_e"><option value="h">Dans le mur (horizontale)</option><option value="v">Dans le sol (verticale)</option><option value="none">Loin de la chute / aucune</option></select></label>
 <label>Mur derrière<select id="w_m"><option value="p">Porteur (béton, parpaing)</option><option value="c">Cloison légère</option></select></label>
 <label>Utilisateur<select id="w_u"><option value="std">Standard</option><option value="pmr">Senior / mobilité réduite</option></select></label>
</div><div class="res" id="r1"></div><div class="reco" id="r1t"></div></section>
<section class="card"><p class="kicker">Outil 2</p><h2>Pente d'une évacuation</h2>
<div class="calc">
 <label>Appareil<select id="e_a"><option value="32">Lavabo / lave-mains / bidet</option><option value="40">Douche / baignoire / évier</option><option value="100">WC gravitaire</option></select></label>
 <label>Longueur du tube (m)<input type="number" id="e_l" value="3" min="0.1" step="0.1"></label>
 <label>Hauteur disponible (cm)<input type="number" id="e_h" value="5" min="0" step="0.5"></label>
</div><div class="res" id="r2"></div><div class="reco" id="r2t"></div></section>
<section class="card"><p class="kicker">Outil 3</p><h2>Eau chaude : douche ou bain</h2><p class="lead">Combien d'eau chaude du ballon consomme le client ? L'eau mitigée est un mélange d'eau chaude et d'eau froide.</p>
<div class="calc">
 <label>Usage<select id="c_u"><option value="d">Douche</option><option value="b">Bain</option></select></label>
 <label>Débit de la douche (L/min)<input type="number" id="c_q" value="12" min="1" step="0.5"></label>
 <label>Durée de la douche (min)<input type="number" id="c_t" value="6" min="1"></label>
 <label>Volume du bain (L)<input type="number" id="c_v" value="170" min="50" step="10"></label>
 <label>Température voulue (°C)<input type="number" id="c_m" value="38" min="25" max="45"></label>
 <label>Eau du ballon (°C)<input type="number" id="c_c" value="55" min="45" max="70"></label>
 <label>Eau froide (°C)<input type="number" id="c_f" value="12" min="2" max="25"></label>
 <label>Usages par jour<input type="number" id="c_n" value="4" min="1"></label>
</div><div class="res" id="r3"></div><div class="reco" id="r3t"></div></section>
<section class="card"><p class="kicker">Outil 4</p><h2>Économies avec une robinetterie économe</h2>
<div class="calc">
 <label>Débit actuel (L/min)<input type="number" id="s_a" value="15" min="1" step="0.5"></label>
 <label>Débit après (L/min)<input type="number" id="s_b" value="8" min="1" step="0.5"></label>
 <label>Minutes par jour (foyer)<input type="number" id="s_m" value="25" min="1"></label>
 <label>Prix de l'eau (€/m³)<input type="number" id="s_p" value="4.3" min="0" step="0.1"></label>
</div><div class="res" id="r4"></div><p class="lead" style="margin-top:10px;font-size:13px">Prix de l'eau à adapter à la facture du client ; l'économie d'énergie sur l'eau chaude s'ajoute.</p></section>`;}
const v=id=>parseFloat(String($(id).value).replace(",","."))||0;
const R=(b,l,c="")=>`<div class="${c}"><b>${b}</b><span>${l}</span></div>`;
function calcRun(){
 if(!$("r1"))return;
 /* WC */
 const p=$("w_p").value,e=$("w_e").value,mur=$("w_m").value,pmr=$("w_u").value==="pmr";
 let type,bati="—",list=[];
 if(e==="none"){type="WC broyeur";list=["prise dédiée hors volumes protégée 30 mA","tube d'évacuation au diamètre de la notice","clapet anti-retour si fourni à part"];}
 else if(p==="id"){type=e==="v"?"Pack WC au sol, sortie verticale":"Pack WC au sol, sortie horizontale";list=["pipe adaptée","joint","kit de fixation au sol","robinet d'arrêt","flexible","silicone"];}
 else{type="WC suspendu + bâti-support";bati=mur==="p"?"Mural":"Autoportant";list=["plaque de commande","plaque de plâtre hydrofuge","kit d'isolation phonique","pipe ou manchon fourni","abattant si pas fourni"];if(e==="v")list.push("coude pour reprendre l'évacuation au sol dans le bâti");}
 if(pmr)list.push("cuvette rehaussée 45–50 cm (ou bâti réglé en hauteur)","barre d'appui");
 $("r1").innerHTML=R(type,"conseil",e==="none"?"ko":"ok")+R(bati,"bâti-support")+R(pmr?"45–50 cm":"≈ 40 cm","hauteur de cuvette");
 $("r1t").innerHTML=`<b>À préparer :</b> ${esc(list.join(", "))}.${e==="none"?"<br><b>Attention :</b> le broyeur ne doit pas être le seul WC si un raccordement gravitaire est possible (règlement sanitaire local).":""}${p==="add"&&e!=="none"?"<br>WC supplémentaire raccordable à la chute : préférer le gravitaire au broyeur.":""}`;
 /* évacuation */
 const d=+$("e_a").value,L=v("e_l"),H=v("e_h"),need=L*1,max=L*3,pct=L?H/L:0;
 const ok=pct>=1&&pct<=3;
 $("r2").innerHTML=R("Ø "+d+" mm","diamètre PVC")+R(fr(need,1)+" à "+fr(max,1)+" cm","dénivelé à prévoir (1 à 3 cm/m)")+R(fr(pct,1)+" cm/m",ok?"pente possible : conforme":pct<1?"pente trop faible":"pente trop forte",ok?"ok":"ko");
 $("r2t").innerHTML=ok?"<b>OK :</b> pose possible en "+fr(pct,1)+" % ; colliers tous les 50 cm à 1 m, coudes à 45° de préférence.":pct<1?"<b>Pente insuffisante :</b> rehausser l'appareil (receveur à poser, socle), rapprocher la chute, ou pour un WC éloigné, passer à un broyeur.":"<b>Pente trop forte :</b> poser le tube à 2 cm/m et rattraper la hauteur par une chute verticale (deux coudes à 45°).";
 /* eau chaude */
 const bain=$("c_u").value==="b",Vmix=bain?v("c_v"):v("c_q")*v("c_t"),Tm=v("c_m"),Tc=v("c_c"),Tf=v("c_f"),n=Math.max(1,Math.round(v("c_n")));
 const frac=Tc>Tf?Math.min(1,Math.max(0,(Tm-Tf)/(Tc-Tf))):1,Vc=Vmix*frac,day=Vc*n;
 const ball=[75,100,150,200,250,300].find(x=>x>=day*0.9)||300;
 $("r3").innerHTML=R(fr(Vmix)+" L","eau mitigée par usage")+R(fr(Vc)+" L","eau chaude du ballon par usage")+R(fr(day)+" L","eau chaude par jour")+R(day>300?"> 300 L":ball+" L","ballon repère",day>300?"ko":"ok");
 $("r3t").innerHTML=`<b>Calcul :</b> part d'eau chaude = (${fr(Tm)} − ${fr(Tf)}) ÷ (${fr(Tc)} − ${fr(Tf)}) = ${fr(frac*100)} %. Repère indicatif pour des usages successifs avec une chauffe en heures creuses ; affiner avec le chapitre chauffe-eau de la formation Chauffage.`;
 /* économies */
 const a=v("s_a"),b=v("s_b"),mn=v("s_m"),pr=v("s_p"),litres=Math.max(0,a-b)*mn*365;
 $("r4").innerHTML=R(fr(litres/1000,1)+" m³","eau économisée par an","ok")+R(fr(litres/1000*pr)+" €","sur la facture d'eau / an","ok")+R(a?fr((1-b/a)*100)+" %":"—","de débit en moins");
}

function gloHTML(){return `<section class="card"><p class="kicker">Référence</p><h2>Glossaire</h2><div class="glo">${GLO.map(([a,b])=>`<div><b>${esc(a)}</b> — ${esc(b)}</div>`).join("")}</div></section>
<section class="card"><h2>Normes et sources</h2><p class="src">Références : DTU 60.11 (plomberie sanitaire), NF C 15-100 partie 7-701 (salles d'eau), marque NF robinetterie (classement ECAU), réglementation accessibilité. Les valeurs du cours sont des repères de comptoir : la notice du fabricant, l'avis technique et la norme en vigueur font foi.</p><ul class="src">${SOURCES.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></section>`;}

const badge = pct => ({ titre: "Expert sanitaire comptoir", texte: `Score de ${pct} % : tu maîtrises les WC, la douche, le bain, le lavabo, la robinetterie, les évacuations, l'étanchéité, la norme et le conseil client.` });
const entete = { titre: "Formation sanitaire et salle de bain", sous: "Devenir l'expert sanitaire du comptoir · WC, douche, bain, lavabo, robinetterie · cours du 20 novembre 2026", logo: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 21V8a4 4 0 0 1 8 0\"/><path d=\"M9 8h6\"/><path d=\"M10 12v.01M13 12v.01M16 12v.01M11.5 15v.01M14.5 15v.01M13 18v.01\"/></svg>" };

export { M, EXAM, EXTRA, ALL, calcHTML, calcRun, gloHTML, badge, entete };
