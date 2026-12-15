/* eslint-disable */
// Contenu de la formation (modules, quiz, calculateurs). Le déroulé (navigation, quiz, progression, examen)
// est géré par src/pages/Formations.jsx ; les calculateurs gardent leurs id et sont relancés à chaque saisie.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fr = (n, d = 0) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });

/* ======================= CONTENU ======================= */
const M=[
{id:"bases",t:"Les bases : W, Wc, kWh",sec:"Comprendre",html:`
<p class="kicker">Module 1</p><h2>Les bases à maîtriser</h2><p class="lead">Trois unités suffisent pour parler juste avec un client.</p>
<div class="grid2">
 <div class="box"><b>Wc / kWc — watt-crête</b><small>Puissance d'un panneau dans les conditions de test (1 000 W/m², 25 °C). C'est la « taille » de l'installation : 10 panneaux de 450 Wc = 4,5 kWc.</small></div>
 <div class="box"><b>kWh — énergie</b><small>Ce que l'installation produit sur une durée, et ce qui est facturé. On ne convertit pas des kWc en kWh : on multiplie par le productible du lieu.</small></div>
 <div class="box"><b>Productible — kWh/kWc/an</b><small>Ce qu'1 kWc produit en un an à un endroit donné. En France, 900 à 1 400 kWh/kWc selon la région. Repère Deux-Sèvres plein sud : ≈ 1 100 à 1 250 kWh/kWc.</small></div>
</div>
<div class="key"><b>La formule du comptoir :</b> production annuelle (kWh) ≈ puissance (kWc) × productible (kWh/kWc). Exemple à Niort : 6 kWc × 1 200 ≈ 7 200 kWh/an.</div>
<h3>Ce qui fait varier la production</h3>
<table><thead><tr><th>Facteur</th><th>Repère</th></tr></thead><tbody>
<tr><td>Orientation</td><td>Sud = 100 % · sud-est / sud-ouest ≈ 95 % · est ou ouest ≈ 80 à 85 % · nord : à éviter</td></tr>
<tr><td>Inclinaison</td><td>Optimum 30 à 35° ; toit plat incliné à 10-15° : perte modérée ; vertical (garde-corps) ≈ 70 %</td></tr>
<tr><td>Ombrage</td><td>Une ombre sur un panneau d'une chaîne (string) fait chuter toute la chaîne ; micro-onduleurs ou optimiseurs limitent la perte au seul panneau</td></tr>
<tr><td>Température</td><td>Un panneau perd ≈ 0,3 à 0,4 % de puissance par °C au-dessus de 25 °C : il produit mieux par une journée froide et claire</td></tr>
<tr><td>Saison</td><td>En été, un 6 kWc peut produire 30 à 35 kWh par jour ; en décembre, 4 à 8 fois moins</td></tr>
</tbody></table>
<h3>Autoconsommation et autoproduction : ne pas confondre</h3>
<div class="grid2"><div class="box"><b>Taux d'autoconsommation</b><small>Part de la production consommée sur place. 100 % = rien n'est injecté sur le réseau.</small></div><div class="box"><b>Taux d'autoproduction (autonomie)</b><small>Part de la consommation couverte par le solaire. Sans batterie, souvent 25 à 40 % pour une maison.</small></div></div>
<div class="tip">À dire au client : « vos panneaux couvrent vos besoins de journée ; le soir et l'hiver, vous continuez d'acheter au réseau, sauf batterie ».</div>`,
quiz:[["Un client a 12 panneaux de 425 Wc. Quelle est sa puissance ?",["4,25 kWc","5,1 kWc","12 kWh"],1,"12 × 425 Wc = 5 100 Wc = 5,1 kWc. Le kWh est une énergie, pas une puissance."],
["À Niort, combien produit environ une installation de 3 kWc plein sud par an ?",["≈ 1 200 kWh","≈ 3 600 kWh","≈ 9 000 kWh"],1,"3 kWc × ≈ 1 200 kWh/kWc ≈ 3 600 kWh par an."]]},

{id:"panneaux",t:"Les panneaux",sec:"Comprendre",maj:"novembre 2026",verif:["Seuil « bas carbone » des modules (530 kg éq. CO₂/kWc)", "Technologie standard du marché"],html:`
<p class="kicker">Module 2 · Téréva : Panneau photovoltaïque</p><h2>Les panneaux</h2><p class="lead">Savoir lire une fiche technique et expliquer les technologies.</p>
<h3>Technologies actuelles</h3>
<table><thead><tr><th>Technologie</th><th>À retenir</th></tr></thead><tbody>
<tr><td><b>Monocristallin TOPCon (type N)</b></td><td>Le standard du marché en 2026 : bon rendement (≈ 22 %), faible perte à la chaleur, bonne tenue dans le temps</td></tr>
<tr><td><b>Hétérojonction (HJT)</b></td><td>Très bon coefficient de température, idéal pour les toits chauds ; souvent plus cher</td></tr>
<tr><td><b>Contacts arrière (IBC / back contact)</b></td><td>Face avant sans rubans : plus esthétique, rendement le plus élevé</td></tr>
<tr><td><b>PERC (type P)</b></td><td>Génération précédente, encore en stock, moins performante</td></tr>
<tr><td><b>Bifacial (verre-verre)</b></td><td>Produit aussi par l'arrière : intéressant au sol, sur pergola ou sur toit blanc ; peu d'intérêt posé à plat sur des tuiles</td></tr>
<tr><td><b>Demi-cellules (half-cut)</b></td><td>Cellules coupées en deux : moins de pertes, meilleure tolérance à l'ombre partielle</td></tr>
<tr><td><b>Full black</b></td><td>Cadre et fond noirs : choix esthétique, souvent exigé en secteur protégé</td></tr>
</tbody></table>
<h3>Lire la fiche technique</h3>
<div class="grid2">
 <div class="box"><b>Pmax (Wc)</b><small>Puissance crête, avec une tolérance positive (0 / +5 W).</small></div>
 <div class="box"><b>Voc et Isc</b><small>Tension à vide et courant de court-circuit : servent à vérifier l'onduleur (tension maximale, courant d'entrée).</small></div>
 <div class="box"><b>Vmp et Imp</b><small>Tension et courant au point de puissance maximale : doivent tomber dans la plage MPPT de l'onduleur.</small></div>
 <div class="box"><b>Coefficients de température</b><small>Pmax ≈ −0,30 %/°C (TOPCon) ; Voc ≈ −0,25 %/°C : par grand froid la tension monte, c'est le cas à vérifier.</small></div>
 <div class="box"><b>Garanties</b><small>Produit (12 à 30 ans) et performance (≥ 80 à 89 % de la puissance après 25 à 30 ans).</small></div>
 <div class="box"><b>Dimensions et poids</b><small>Un panneau de 425-450 Wc fait environ 1,7 × 1,13 m (≈ 2 m²) et pèse ≈ 21 kg : compter ≈ 4,5 à 5 m² par kWc avec les espacements.</small></div>
</div>
<div class="key"><b>Normes produits à vérifier :</b> NF EN / IEC 61215 (performance) et 61730 (sécurité). Pour la TVA à 5,5 %, les modules doivent aussi figurer sur la liste des modules éligibles « bas carbone » (bilan carbone &lt; 530 kg éq. CO₂/kWc, plus des seuils argent, plomb et cadmium).</div>
<div class="tip">Conseil comptoir : garder le même modèle et la même série sur une chaîne. Mélanger des puissances différentes sur un même MPPT aligne toute la chaîne sur le panneau le plus faible.</div>`,
quiz:[["Pourquoi vérifie-t-on la tension à vide (Voc) au froid ?",["Parce que la tension baisse au froid","Parce que la tension monte au froid et peut dépasser le maximum de l'onduleur","Parce que le courant double"],1,"Le coefficient de Voc est négatif : quand la température baisse, la tension augmente. Par −10 °C, une chaîne peut dépasser la tension maximale admissible de l'onduleur."],
["Quelle condition panneau faut-il pour la TVA à 5,5 % ?",["Panneaux fabriqués en France","Modules éligibles bas carbone (< 530 kg éq. CO₂/kWc)","Panneaux bifaciaux"],1,"L'arrêté du 8 septembre 2025 fixe des seuils : bilan carbone inférieur à 530 kg éq. CO₂/kWc, plus des seuils sur l'argent, le plomb et le cadmium."]]},

{id:"onduleurs",t:"Onduleurs et micro-onduleurs",sec:"Comprendre",html:`
<p class="kicker">Module 3 · Téréva : Onduleur photovoltaïque</p><h2>Onduleurs, micro-onduleurs, optimiseurs</h2><p class="lead">Le choix de la conversion est la vraie question technique du projet.</p>
<table><thead><tr><th>Solution</th><th>Pour qui</th><th>Points forts</th><th>Limites</th></tr></thead><tbody>
<tr><td><b>Onduleur string (central)</b></td><td>Toit dégagé, une ou deux orientations</td><td>Prix, un seul appareil, rendement élevé</td><td>Sensible à l'ombre ; câblage DC haute tension jusqu'à l'onduleur</td></tr>
<tr><td><b>Onduleur hybride</b></td><td>Projet avec batterie (maintenant ou plus tard)</td><td>Gère panneaux + batterie, mode secours possible</td><td>Plus cher ; batterie compatible obligatoire (même marque souvent)</td></tr>
<tr><td><b>Micro-onduleurs</b></td><td>Ombrages, plusieurs pans, petites installations, kits</td><td>Chaque panneau indépendant, pas de haute tension DC, suivi panneau par panneau</td><td>Plus cher au kWc, matériel sur le toit</td></tr>
<tr><td><b>Onduleur + optimiseurs</b></td><td>Ombrages partiels avec onduleur central</td><td>Optimisation panneau par panneau, arrêt rapide</td><td>Deux matériels de la même marque</td></tr>
</tbody></table>
<h3>Les notions à connaître</h3>
<ul>
<li><b>MPPT</b> : le « chercheur de puissance maximale ». Deux MPPT permettent deux orientations (est + ouest) sur un seul onduleur.</li>
<li><b>Ratio DC/AC</b> : on peut poser un peu plus de panneaux que la puissance de l'onduleur (ratio 1,0 à 1,2) ; l'onduleur écrête alors légèrement aux heures de pointe.</li>
<li><b>Monophasé ou triphasé</b> : l'onduleur suit le compteur. En monophasé, la puissance injectée est limitée (repère : environ 6 kVA, à confirmer avec Enedis) ; au-delà, triphasé.</li>
<li><b>Découplage</b> : l'onduleur s'arrête de lui-même si le réseau disparaît (protection des agents Enedis). Conformité NF EN 50549-1 / VDE 0126-1-1 à vérifier sur la fiche.</li>
<li><b>Supervision</b> : passerelle Wi-Fi ou Ethernet ; sans elle, on ne voit pas les pannes.</li>
</ul>
<div class="key">Règle simple : <b>toit dégagé + budget serré → string</b> ; <b>ombre ou plusieurs pans → micro-onduleurs ou optimiseurs</b> ; <b>batterie → hybride</b>.</div>`,
quiz:[["Un client a une cheminée qui fait de l'ombre l'après-midi sur 2 panneaux. Que proposer ?",["Un onduleur string sans option","Des micro-onduleurs ou des optimiseurs","Des panneaux plus puissants"],1,"Avec une ombre partielle, chaque panneau doit produire indépendamment : micro-onduleurs ou optimiseurs."],
["À quoi servent deux MPPT sur un onduleur ?",["À brancher deux batteries","À raccorder deux chaînes d'orientation ou de longueur différentes","À doubler la puissance"],1,"Chaque MPPT suit sa propre chaîne : on peut combiner un pan est et un pan ouest sur le même onduleur."]]},

{id:"dc",t:"Câble, connectique et coffret DC",sec:"Installer",html:`
<p class="kicker">Module 4 · Téréva : Câble et connectique · Coffret photovoltaïque</p><h2>Le côté courant continu (DC)</h2><p class="lead">C'est la partie qui cause les incendies quand elle est mal faite.</p>
<div class="warn"><b>Le courant continu ne s'éteint pas tout seul.</b> Sous le soleil, une chaîne produit plusieurs centaines de volts. Ouvrir un connecteur en charge crée un arc électrique qui peut durer et mettre le feu : on coupe toujours au sectionneur DC d'abord.</div>
<h3>Le câble</h3>
<ul><li><b>Câble solaire H1Z2Z2-K</b> (norme NF EN 50618) : double isolation, résistant aux UV et à l'ozone, 1 500 V DC.</li><li>Sections courantes : <b>4 mm²</b> pour les chaînes courtes, <b>6 mm²</b> pour les longueurs importantes.</li><li>Rouge pour le +, noir pour le −, et toujours repérés.</li><li>Poser le + et le − côte à côte pour réduire la boucle (moins de surtensions induites par la foudre).</li></ul>
<h3>Les connecteurs MC4</h3>
<div class="warn"><b>Erreur n° 1 du métier :</b> mélanger deux marques de connecteurs « compatibles MC4 ». La norme NF EN 62852 n'autorise l'accouplement que de connecteurs du même fabricant et du même modèle. Le Consuel le contrôle, et c'est une cause classique d'échauffement et de défaut d'isolement.</div>
<ul><li>Sertir avec la pince adaptée au modèle (pas à la pince universelle).</li><li>Prévoir des connecteurs du même fabricant que ceux montés d'origine sur les panneaux, ou changer les deux côtés.</li><li>Outil de déconnexion : ne jamais tirer sur les câbles.</li></ul>
<h3>Le coffret DC (installations avec onduleur string ou hybride)</h3>
<table><thead><tr><th>Composant</th><th>Rôle</th></tr></thead><tbody>
<tr><td>Interrupteur-sectionneur DC</td><td>Couper la chaîne en charge, avant toute intervention ; tension et courant DC adaptés</td></tr>
<tr><td>Parafoudre DC (type 2)</td><td>Protéger l'onduleur des surtensions ; tension Ucpv supérieure à la Voc maximale de la chaîne</td></tr>
<tr><td>Fusibles gPV</td><td>Nécessaires en général à partir de 3 chaînes en parallèle (retour de courant d'une chaîne en défaut)</td></tr>
</tbody></table>
<div class="tip">Avec des micro-onduleurs, le DC reste sous chaque panneau (quelques dizaines de volts) : pas de coffret DC, et c'est un argument sécurité.</div>`,
quiz:[["Un client veut raccorder un connecteur Stäubli à un connecteur d'une autre marque « compatible MC4 ». Que répondre ?",["Aucun problème, ils sont compatibles","Non : il faut deux connecteurs du même fabricant et du même modèle","Oui si on ajoute du ruban isolant"],1,"La NF EN 62852 impose l'accouplement de connecteurs identiques. Le mélange est refusé par le Consuel et provoque des échauffements."],
["Pourquoi un sectionneur DC est-il obligatoire avec un onduleur string ?",["Pour mesurer la production","Parce qu'on ne peut pas ouvrir un connecteur DC en charge sans risque d'arc","Pour faire joli"],1,"Le courant continu entretient l'arc : il faut un organe de coupure conçu pour couper le DC en charge."]]},

{id:"ac",t:"Côté AC et tableau",sec:"Installer",maj:"novembre 2026",verif:["Référentiels NF C 15-100 (série 2024), UTE C 15-712-1 et XP C 15-712-3"],html:`
<p class="kicker">Module 5 · Téréva : Coffret photovoltaïque</p><h2>Le côté courant alternatif (AC)</h2><p class="lead">De la sortie de l'onduleur jusqu'au tableau et au compteur.</p>
<svg class="sch" viewBox="0 0 868 200" role="img" aria-label="Schéma de principe : panneaux, coffret DC, onduleur, coffret AC, tableau, compteur"><rect x="14" y="50" width="120" height="64" rx="8" fill="#e3f2fd" stroke="#111827" stroke-width="1.5"/><text x="74.0" y="72" text-anchor="middle">Panneaux</text><text x="74.0" y="89" text-anchor="middle" class="s">H1Z2Z2-K</text><text x="74.0" y="103" text-anchor="middle" class="s">+ MC4</text><path d="M134 82h24" stroke="#111827" stroke-width="1.6"/><rect x="158" y="50" width="120" height="64" rx="8" fill="#fff3e0" stroke="#111827" stroke-width="1.5"/><text x="218.0" y="72" text-anchor="middle">Coffret DC</text><text x="218.0" y="89" text-anchor="middle" class="s">sectionneur</text><text x="218.0" y="103" text-anchor="middle" class="s">+ parafoudre DC</text><path d="M278 82h24" stroke="#111827" stroke-width="1.6"/><rect x="302" y="50" width="120" height="64" rx="8" fill="#ede7f6" stroke="#111827" stroke-width="1.5"/><text x="362.0" y="72" text-anchor="middle">Onduleur</text><text x="362.0" y="89" text-anchor="middle" class="s">DC → AC</text><text x="362.0" y="103" text-anchor="middle" class="s">230 / 400 V</text><path d="M422 82h24" stroke="#111827" stroke-width="1.6"/><rect x="446" y="50" width="120" height="64" rx="8" fill="#e8f5e9" stroke="#111827" stroke-width="1.5"/><text x="506.0" y="72" text-anchor="middle">Coffret AC</text><text x="506.0" y="89" text-anchor="middle" class="s">disj. + diff.</text><text x="506.0" y="103" text-anchor="middle" class="s">+ parafoudre AC</text><path d="M566 82h24" stroke="#111827" stroke-width="1.6"/><rect x="590" y="50" width="120" height="64" rx="8" fill="#f5f5f5" stroke="#111827" stroke-width="1.5"/><text x="650.0" y="72" text-anchor="middle">Tableau</text><text x="650.0" y="89" text-anchor="middle" class="s">disjoncteur</text><text x="650.0" y="103" text-anchor="middle" class="s">dédié</text><path d="M710 82h24" stroke="#111827" stroke-width="1.6"/><rect x="734" y="50" width="120" height="64" rx="8" fill="#fffde7" stroke="#111827" stroke-width="1.5"/><text x="794.0" y="72" text-anchor="middle">Linky</text><text x="794.0" y="89" text-anchor="middle" class="s">réseau</text><text x="794.0" y="103" text-anchor="middle" class="s">Enedis</text><path d="M362.0 114v28" stroke="#111827" stroke-width="1.6"/><rect x="312" y="142" width="100" height="44" rx="8" fill="#e0f7fa" stroke="#111827" stroke-width="1.5"/><text x="362.0" y="161" text-anchor="middle">Batterie</text><text x="362.0" y="176" text-anchor="middle" class="s">si onduleur hybride</text><rect x="14" y="22" width="344.0" height="18" rx="9" fill="#fff7ed"/><text x="188.0" y="35" text-anchor="middle" class="s">courant continu (DC)</text><rect x="366.0" y="22" width="488.0" height="18" rx="9" fill="#eff6ff"/><text x="608.0" y="35" text-anchor="middle" class="s">courant alternatif (AC)</text></svg>
<h3>Le coffret AC</h3>
<ul>
<li><b>Disjoncteur</b> : calibre selon le courant de sortie maximal de l'onduleur (notice).</li>
<li><b>Interrupteur différentiel 30 mA</b> : <b>le type est fixé par la notice de l'onduleur</b>. Type A dans la plupart des cas (onduleur avec surveillance interne des fuites DC) ; type B si la notice l'exige. Un type AC est une erreur fréquente.</li>
<li><b>Parafoudre AC</b> : exigé selon la configuration (longueur de câble, parafoudre au tableau, zone) — à vérifier dans le guide UTE C 15-712-1.</li>
<li><b>Câble AC</b> U1000 R2V : section choisie pour une <b>chute de tension faible (repère : ≤ 1 %)</b>, sinon l'onduleur voit une tension trop haute et se coupe aux heures ensoleillées.</li>
</ul>
<h3>Et aussi</h3>
<ul><li><b>Liaison équipotentielle</b> des rails et cadres à la terre (cuivre vert-jaune 6 mm² minimum).</li><li><b>Étiquetage</b> réglementaire : coffrets, tableau, compteur, et indication de la présence d'une installation PV pour les secours.</li><li><b>Référentiels</b> : NF C 15-100 (série 2024, applicable depuis septembre 2025) et guide UTE C 15-712-1 ; norme XP C 15-712-3 si batterie.</li></ul>`,
quiz:[["Quel différentiel mettre sur le circuit d'un onduleur ?",["Toujours un type AC","Le type indiqué par la notice de l'onduleur (souvent A, parfois B)","Aucun différentiel"],1,"Le fabricant indique le type compatible avec son onduleur. Le type AC n'est pas adapté."],
["L'onduleur se coupe à midi par beau temps avec un code « surtension réseau ». Première vérification au comptoir ?",["La couleur des panneaux","La section et la longueur du câble AC (chute de tension)","La batterie"],1,"Un câble AC trop fin fait monter la tension vue par l'onduleur : on vise une chute de tension d'environ 1 % au maximum."]]},

{id:"montage",t:"Systèmes de montage",sec:"Installer",html:`
<p class="kicker">Module 6 · Téréva : Système de montage photovoltaïque</p><h2>Fixer les panneaux</h2><p class="lead">Le bon système dépend du support ; c'est là que se jouent l'étanchéité et la tenue au vent.</p>
<table><thead><tr><th>Support</th><th>Système</th><th>Points de vigilance</th></tr></thead><tbody>
<tr><td>Tuiles mécaniques / canal</td><td>Crochets de toit inox réglables + rails aluminium + pinces</td><td>Ne pas faire porter le crochet sur la tuile ; meuler la tuile du dessus pour le passage</td></tr>
<tr><td>Ardoises</td><td>Crochets ardoise + plaques d'étanchéité (abergements)</td><td>Remplacer les ardoises touchées, garantir l'étanchéité de chaque crochet</td></tr>
<tr><td>Bac acier</td><td>Brides / pontets fixés sur les ondes hautes + vis autoperceuses avec joint EPDM</td><td>Épaisseur de tôle et entraxe des pannes à vérifier</td></tr>
<tr><td>Fibro-ciment</td><td>Fixations traversantes spécifiques</td><td>Plaques anciennes : risque amiante, intervention encadrée</td></tr>
<tr><td>Toit terrasse</td><td>Supports triangulés ou bacs lestés, 10 à 15°</td><td>Charge admissible de la toiture, pas de perçage de l'étanchéité, lestage selon le vent</td></tr>
<tr><td>Sol, abri, carport</td><td>Structure au sol (pieux, lest) ou ombrière</td><td>Câble enterré sous TPC rouge + grillage avertisseur</td></tr>
</tbody></table>
<div class="grid2">
 <div class="box"><b>Surimposition</b><small>Les panneaux sont posés au-dessus de la couverture existante. La solution standard aujourd'hui : simple, étanche, bien ventilée (les panneaux chauffent moins).</small></div>
 <div class="box"><b>Intégration au bâti</b><small>Les panneaux remplacent la couverture. Plus esthétique, mais l'étanchéité repose sur le système : réservée aux procédés avec avis technique.</small></div>
</div>
<div class="key">La structure est calculée pour la <b>neige et le vent</b> du lieu (zones des Eurocodes) : c'est le fabricant du système qui donne l'espacement des crochets. On ne l'improvise pas.</div>
<div class="warn"><b>Travail en hauteur :</b> harnais + ligne de vie ou échafaudage. La chute de toiture est le premier risque grave sur un chantier PV.</div>`,
quiz:[["Pour un toit en bac acier, quelles fixations ?",["Crochets tuile","Brides ou pontets sur les ondes hautes avec vis à joint EPDM","Lests béton"],1,"Sur bac acier, on fixe sur les ondes hautes avec des vis autoperceuses munies de joints EPDM."],
["Qui détermine l'espacement des crochets ?",["Le vendeur à l'œil","Le fabricant du système, selon les zones de neige et de vent","Le client"],1,"Le calepinage et l'espacement viennent de l'étude du fabricant de fixation selon les Eurocodes."]]},

{id:"pilotage",t:"Batterie, routeur, EMS",sec:"Rentabiliser",maj:"novembre 2026",verif:["Tarif du surplus et prix du kWh acheté au réseau", "Conditions du gestionnaire d'énergie pour la TVA à 5,5 %", "TVA d'une batterie vendue dans le même lot"],html:`
<p class="kicker">Module 7 · Téréva : Domotique et supervision</p><h2>Consommer sa production</h2><p class="lead">Depuis juin 2026, c'est le cœur de la rentabilité.</p>
<div class="key">Le surplus est racheté <b>1,1 c€/kWh HT</b> alors qu'un kWh acheté au réseau coûte de l'ordre de 20 c€ TTC : <b>un kWh consommé sur place vaut 10 à 20 fois plus qu'un kWh revendu</b>. Tout l'enjeu est de déplacer les consommations vers le milieu de journée.</div>
<table><thead><tr><th>Solution</th><th>Principe</th><th>Pour qui</th></tr></thead><tbody>
<tr><td><b>Routeur solaire</b></td><td>Mesure le surplus et l'envoie progressivement dans la résistance du chauffe-eau</td><td>Tout client avec un chauffe-eau électrique : la solution la plus rentable</td></tr>
<tr><td><b>Gestionnaire d'énergie (EMS)</b></td><td>Pilote automatiquement plusieurs usages (eau chaude, chauffage, recharge VE, électroménager)</td><td>Obligatoire pour la TVA à 5,5 % : il doit piloter au moins 2 usages en continu</td></tr>
<tr><td><b>Batterie lithium LFP</b></td><td>Stocke le surplus de midi pour le soir ; ≈ 6 000 cycles</td><td>Gros consommateurs du soir ; dimensionner sur la consommation du soir, pas sur la production</td></tr>
<tr><td><b>Recharge VE pilotée</b></td><td>La borne module la charge selon la production</td><td>Véhicule présent en journée (télétravail, retraités)</td></tr>
<tr><td><b>Programmation</b></td><td>Lave-linge, lave-vaisselle, PAC décalés entre 11 h et 16 h</td><td>Tout le monde : gratuit</td></tr>
</tbody></table>
<div class="warn">Batterie : si elle est vendue et facturée dans le même lot que les panneaux, <b>tout le lot passe à 20 % de TVA</b>. Vendue séparément, chaque élément garde son taux.</div>
<div class="tip">La pince ou le tore de mesure (routeur, EMS, batterie) se pose sur la phase générale, flèche orientée vers le réseau : une pince inversée explique la plupart des « ça ne marche pas ».</div>`,
quiz:[["Quelle est la première solution à proposer à un client qui a un chauffe-eau électrique ?",["Une batterie","Un routeur solaire","Plus de panneaux"],1,"Le routeur envoie le surplus dans le chauffe-eau : c'est l'investissement le plus rentable."],
["Pour la TVA à 5,5 %, que doit faire le gestionnaire d'énergie ?",["Afficher la production","Piloter en continu au moins deux usages électriques","Programmer une heure de démarrage"],1,"La doctrine fiscale exige un pilotage autonome et continu d'au moins deux usages ; une simple programmation horaire ne suffit pas."]]},

{id:"regle",t:"Réglementation et démarches 2026",sec:"Rentabiliser",maj:"novembre 2026",verif:["Tarif d'achat du surplus et date de l'arrêté", "Prime à l'autoconsommation et accès à la vente totale", "Conditions de la TVA à 5,5 % (≤ 9 kWc, bas carbone, gestionnaire d'énergie, batterie, qualification)", "Démarches : déclaration préalable, raccordement Enedis, Consuel, contrat EDF OA"],html:`
<p class="kicker">Module 8</p><h2>Ce qui a changé et ce qu'il faut faire</h2><p class="lead">Règles en vigueur en novembre 2026.</p>
<h3>Tarif d'achat et primes (arrêté S21 modifié le 1er juin 2026)</h3>
<table><tbody>
<tr><th>Tarif du surplus</th><td><b>1,1 c€/kWh HT</b>, tarif unique jusqu'à 100 kWc, contrat de 20 ans indexé de 2 % par an — pour les demandes complètes de raccordement déposées depuis le 5 juin 2026</td></tr>
<tr><th>Prime à l'autoconsommation</th><td><b>Supprimée</b> pour les nouvelles demandes (elle était de 80 €/kWc juste avant)</td></tr>
<tr><th>Vente totale</th><td>Plus ouverte aux installations de <b>9 kWc ou moins</b></td></tr>
<tr><th>Installations plus anciennes</th><td>Gardent le tarif et la prime de leur contrat</td></tr>
</tbody></table>
<h3>TVA (≤ 9 kWc, logement)</h3>
<p><b>5,5 %</b> si toutes les conditions sont réunies, sinon <b>20 %</b> :</p>
<ul><li>puissance ≤ 9 kWc, posée sur un logement (calcul par opération) ;</li><li>modules éligibles « bas carbone » (référence exacte sur le devis) ;</li><li>gestionnaire d'énergie pilotant au moins 2 usages, vendu dans la même offre ;</li><li>pas de batterie facturée dans le même lot ;</li><li>pose par un installateur titulaire d'une certification ou qualification en cours de validité (depuis la loi de finances 2026).</li></ul>
<h3>Les démarches</h3>
<table><thead><tr><th>Étape</th><th>Quand</th></tr></thead><tbody>
<tr><td>1. Déclaration préalable en mairie (Cerfa 13703)</td><td>Pour la pose en toiture, ≈ 1 mois d'instruction (plus avec l'avis de l'architecte des bâtiments de France en secteur protégé)</td></tr>
<tr><td>2. Demande de raccordement Enedis (vente du surplus) ou convention CACSI (autoconsommation sans vente)</td><td>Sur le portail Enedis ; c'est la date de la demande complète qui fixe le tarif</td></tr>
<tr><td>3. Attestation de conformité visée par le Consuel</td><td>Avant la mise en service ; référentiel NF C 15-100 + UTE C 15-712-1</td></tr>
<tr><td>4. Contrat d'achat EDF OA</td><td>Pour la vente du surplus</td></tr>
</tbody></table>
<h3>Kits plug &amp; play</h3>
<ul><li>Vente et possession libres ; <b>déclaration CACSI à Enedis obligatoire quelle que soit la puissance</b> (gratuite).</li><li>La NF C 15-100 n'admet pas le branchement d'un générateur sur une prise de courant ordinaire : circuit dédié et raccordement prévu par le fabricant, kit conforme à la NF EN 50549-1.</li><li>Déclaration en mairie selon la pose (hauteur, secteur protégé, façade).</li></ul>`,
quiz:[["Depuis le 5 juin 2026, à combien est racheté le surplus d'une nouvelle installation ?",["10 c€/kWh","4 c€/kWh","1,1 c€/kWh HT"],2,"L'arrêté du 1er juin 2026 fixe un tarif unique de 1,1 c€/kWh HT, indexé de 2 % par an sur 20 ans."],
["Un client achète panneaux + batterie dans le même devis. Quelle TVA ?",["5,5 % sur tout","20 % sur tout le lot","5,5 % sur les panneaux, 20 % sur la batterie"],1,"Si la batterie est fournie et facturée dans le même lot, l'ensemble bascule à 20 %."]]},

{id:"comptoir",t:"Au comptoir : vendre juste",sec:"Pratiquer",maj:"novembre 2026",verif:["TVA d'une batterie vendue avec les panneaux", "Argumentaire lié au tarif de rachat"],html:`
<p class="kicker">Module 9 · Les 8 familles Téréva</p><h2>Au comptoir</h2><p class="lead">Les questions, la liste de matériel et les erreurs à éviter.</p>
<h3>Les 7 questions à poser</h3>
<ol><li>Quel projet : autoconsommation avec vente du surplus, sans vente, ou petit kit ?</li><li>Consommation annuelle (facture) et part consommée en journée ?</li><li>Support : tuiles, ardoises, bac acier, toit plat, sol ?</li><li>Orientation, inclinaison, ombrages (cheminée, arbre, voisin) ?</li><li>Compteur mono ou triphasé, distance toiture → tableau ?</li><li>Usages pilotables : chauffe-eau électrique, voiture, PAC ?</li><li>Batterie maintenant ou plus tard (onduleur hybride à prévoir) ?</li></ol>
<h3>La liste par famille Téréva</h3>
<table><thead><tr><th>Famille</th><th>À ne pas oublier</th></tr></thead><tbody>
<tr><td>Kit photovoltaïque</td><td>Vérifier ce qui est réellement inclus (fixations ? passerelle ? coffrets ?)</td></tr>
<tr><td>Panneau photovoltaïque</td><td>Même modèle sur une chaîne ; éligibilité bas carbone si TVA 5,5 %</td></tr>
<tr><td>Onduleur photovoltaïque</td><td>Mono / tri, plage MPPT, Voc max au froid, micro-onduleurs : câble de bus + bouchons</td></tr>
<tr><td>Coffret photovoltaïque</td><td>Coffret DC (sauf micro), coffret AC, disjoncteur au tableau, étiquettes</td></tr>
<tr><td>Câble et connectique</td><td>H1Z2Z2-K 4 ou 6 mm², MC4 du même fabricant, câble AC pour ≤ 1 % de chute, gaines</td></tr>
<tr><td>Système de montage</td><td>Crochets adaptés au support, rails, éclisses, pinces milieu / extrémité, terre des rails</td></tr>
<tr><td>Domotique et supervision</td><td>Passerelle, routeur ou EMS, pince de mesure, CPL si Wi-Fi faible</td></tr>
<tr><td>Outillage et EPI</td><td>Pince à sertir MC4, outil de déconnexion, multimètre 1 000 V DC, gants classe 0, harnais</td></tr>
</tbody></table>
<h3>Les 8 erreurs qui reviennent</h3>
<ul><li>MC4 de marques différentes accouplés.</li><li>Différentiel type AC sur l'onduleur.</li><li>Câble AC trop fin → coupures en surtension.</li><li>Pas de liaison équipotentielle des rails.</li><li>Tension de chaîne au froid non vérifiée.</li><li>Tore de mesure inversé (routeur, batterie, EMS).</li><li>Kit plug &amp; play sur une prise multiple ou une rallonge.</li><li>Batterie dans le même lot → TVA à 20 % sur tout.</li></ul>
<div class="tip">Argumentaire 2026 en une phrase : « On ne pose plus des panneaux pour revendre, on les pose pour ne plus acheter : on dimensionne sur votre consommation de journée et on pilote le chauffe-eau. »</div>`,
quiz:[["Un client commande des micro-onduleurs. Quel élément ne faut-il pas lui vendre ?",["Le câble de bus AC","Le coffret DC avec sectionneur et parafoudre DC","Le coffret AC"],1,"Avec des micro-onduleurs, la conversion se fait sous chaque panneau : pas de coffret DC."],
["Quelle phrase résume le mieux le conseil en 2026 ?",["Mettez le maximum de panneaux pour revendre","Dimensionnez sur la consommation de journée et pilotez les usages","Prenez toujours une batterie"],1,"Avec un rachat à 1,1 c€/kWh, la valeur vient de l'autoconsommation."]]},

{id:"depannage",t:"Dépannage",sec:"Pratiquer",html:`
<p class="kicker">Module 10</p><h2>Dépanner par téléphone</h2><p class="lead">Les symptômes les plus fréquents et le produit à proposer.</p>
<table><thead><tr><th>Symptôme</th><th>Cause probable</th><th>Action / produit</th></tr></thead><tbody>
<tr><td>Production nulle</td><td>Disjoncteur AC déclenché, sectionneur DC ouvert, onduleur en défaut</td><td>Réarmer dans l'ordre (AC puis DC selon notice) ; si ça ressaute, installateur</td></tr>
<tr><td>Défaut d'isolement le matin</td><td>Humidité dans un connecteur, MC4 mélangés, câble abîmé</td><td>Connecteurs neufs identiques, pince à sertir, câble H1Z2Z2-K</td></tr>
<tr><td>Coupures à midi</td><td>Tension réseau haute, câble AC sous-dimensionné</td><td>Câble AC de section supérieure ; signaler à Enedis si tout le quartier</td></tr>
<tr><td>Différentiel qui saute</td><td>Type inadapté, trop de micro-onduleurs sur un 30 mA</td><td>Différentiel du type exigé, répartir les circuits</td></tr>
<tr><td>Production faible</td><td>Ombre, salissure, panneau ou micro-onduleur HS</td><td>Monitoring panneau par panneau, nettoyage à l'eau claire, garantie</td></tr>
<tr><td>Routeur inactif</td><td>Pince mal placée ou inversée, ballon déjà chaud, contacteur J/N sur 0</td><td>Repositionner la pince, contacteur en auto</td></tr>
<tr><td>Batterie vide le soir</td><td>Mode mal réglé, local trop froid, tore inversé</td><td>Mode autoconsommation, local hors gel</td></tr>
<tr><td>Plus de suivi</td><td>Box changée, passerelle débranchée</td><td>Reconfigurer le Wi-Fi, CPL ou câble Ethernet</td></tr>
</tbody></table>
<div class="warn">Au téléphone : on ne fait jamais ouvrir un connecteur DC ni démonter un coffret à un particulier. Réarmer un disjoncteur oui, le reste c'est l'installateur.</div>`,
quiz:[["Défaut d'isolement qui apparaît le matin et disparaît l'après-midi : cause la plus probable ?",["Onduleur trop petit","Humidité dans un connecteur ou un câble","Panneaux sales"],1,"L'humidité de la rosée fait baisser l'isolement ; quand ça sèche, le défaut disparaît."],
["Que peut-on demander à un particulier de faire seul ?",["Ouvrir un connecteur MC4","Réarmer un disjoncteur","Démonter le coffret DC"],1,"Réarmer un disjoncteur est sans danger ; toute intervention côté DC relève de l'installateur."]]}
];
const GLO=[["AGCP","Disjoncteur de branchement (abonné)"],["CACSI","Convention d'autoconsommation sans injection (Enedis)"],["Consuel","Organisme qui vise l'attestation de conformité électrique"],["DP","Déclaration préalable de travaux en mairie"],["EDF OA","EDF Obligation d'Achat : achète le surplus"],["EMS","Gestionnaire d'énergie qui pilote les usages"],["H1Z2Z2-K","Câble solaire DC double isolation (NF EN 50618)"],["IAB / ISB","Intégration (simplifiée) au bâti"],["kWc","Puissance crête aux conditions de test"],["LFP","Lithium fer phosphate : chimie de batterie la plus sûre"],["MC4","Connecteur DC standard ; accoupler le même fabricant"],["MPPT","Suiveur du point de puissance maximale"],["Productible","kWh produits par kWc et par an à un endroit"],["S21","Arrêté tarifaire de l'obligation d'achat"],["String","Chaîne de panneaux en série"],["Ucpv","Tension maximale de service d'un parafoudre DC"],["Voc / Isc","Tension à vide / courant de court-circuit"],["Vmp / Imp","Tension / courant au point de puissance max"]];
const SOURCES=[["Arrêté S21 modifié, nouveau tarif unique","https://www.photovoltaique.info/fr/actualites/detail/arrete-s21-detail-des-modifications-et-nouveau-tarif-unique/"],["Tarif du surplus et fin de la prime (juin 2026)","https://www.les-energies-renouvelables.eu/article/actualites/energies/solaire-la-fin-des-aides-a-la-revente-voici-le-nouveau-calcul-1035/"],["Conditions de la TVA à 5,5 %","https://selectra.info/energie/actualites/marche/panneaux-solaires-tva-5-5-conditions-devis"],["Attestation Consuel et référentiels (UTE C 15-712-1, XP C 15-712-3)","https://www.photovoltaique.info/fr/realiser-une-installation/regles-conception-mise-en-oeuvre/normes-electriques-applicables-aux-systemes-pv/attestation-consuel-et-rapport-de-controle/"],["Normes produits (connecteurs NF EN 62852, modules)","https://www.photovoltaique.info/fr/realiser-une-installation/regles-conception-mise-en-oeuvre/normes-electriques-applicables-aux-systemes-pv/normes-produits/"],["Kits plug & play : CACSI et NF C 15-100","https://www.potentielsolaire.com/reglementation-kit-balcon"],["Productible à Niort","https://www.potentielsolaire.com/villes/panneaux-solaires-niort"],["Catalogue photovoltaïque Téréva","https://www.tereva.fr/C-402628-photovoltaique"]];

/* Banque de l'examen final : questions de cas pratiques, en plus des quiz des modules (tirage au hasard) */
const EXAM=[
["8 panneaux de 450 Wc : puissance de l'installation ?",["450 W","3,6 kWc","8 kWc"],1,"8 × 450 Wc = 3 600 Wc."],
["4 kWc plein sud à Niort (≈ 1 200 kWh/kWc) : production annuelle ?",["≈ 1 200 kWh","≈ 4 800 kWh","≈ 12 000 kWh"],1,"Puissance × productible = 4 × 1 200."],
["Toit est + ouest sur un seul onduleur string : que faut-il ?",["Un onduleur à 2 MPPT","Deux compteurs","Rien de particulier"],0,"Un MPPT par orientation (ou micro-onduleurs)."],
["Le client veut raccorder des connecteurs « compatibles MC4 » d'une autre marque. Ta réponse ?",["Aucun problème","Non : même fabricant et même modèle de chaque côté"],1,"NF EN 62852 ; le Consuel le contrôle."],
["Quel câble pour le côté continu ?",["U-1000 R2V","H1Z2Z2-K","H07V-U"],1,"Câble solaire double isolation, résistant aux UV, 1 500 V DC."],
["À partir de combien de chaînes en parallèle faut-il en général des fusibles gPV ?",["1","3","10"],1,"Pour éviter le retour de courant dans une chaîne en défaut."],
["L'onduleur se coupe les midis ensoleillés. Piste ?",["Panneaux sales","Tension réseau haute ou câble AC trop fin","Onduleur trop puissant"],1,"Câble AC de section supérieure (chute ≤ 1 %)."],
["Le routeur solaire n'envoie rien dans le chauffe-eau. Premier contrôle ?",["Le sens et la position de la pince de mesure","La marque des panneaux","Le différentiel"],0,"Pince sur la phase générale, flèche vers le réseau."],
["Sur quoi dimensionner une batterie ?",["Sur la production de juin","Sur la consommation du soir","Sur la puissance de l'onduleur"],1,"Elle stocke le surplus de midi pour le soir."],
["Différentiel de type AC pour un onduleur : qu'en penser ?",["C'est l'idéal","Erreur fréquente : type A ou B selon la notice"],1,"Le type est fixé par la notice de l'onduleur."],
["Perte de puissance d'un panneau par degré au-dessus de 25 °C ?",["≈ 0,3 à 0,4 %","≈ 3 %","Aucune"],0,"Il produit mieux par une journée froide et claire."],
["Section de la liaison équipotentielle des rails et cadres ?",["1,5 mm²","6 mm² minimum","25 mm²"],1,"Cuivre vert-jaune 6 mm² minimum."],
["Pose la plus courante sur une toiture en tuiles aujourd'hui ?",["Intégration au bâti","Surimposition"],1,"Simple, étanche, bien ventilée."],
["Sans batterie, quelle part de sa consommation une maison couvre-t-elle souvent ?",["5 à 10 %","25 à 40 %","90 à 100 %"],1,"Taux d'autoproduction courant sans batterie."],
["Kit solaire plug & play : quelle démarche auprès d'Enedis ?",["Aucune sous 1 kWc","Déclaration CACSI, quelle que soit la puissance"],1,"Gratuite, mais obligatoire."],
["Peut-on brancher un kit plug & play sur une prise de courant ordinaire selon la NF C 15-100 ?",["Oui","Non : circuit dédié et raccordement prévu par le fabricant"],1,"La norme n'admet pas un générateur sur une prise ordinaire."],
["Installation en micro-onduleurs : faut-il un coffret DC ?",["Oui, toujours","Non : le continu reste sous chaque panneau"],1,"C'est aussi un argument sécurité."],
["Avant d'intervenir côté continu, que coupe-t-on en premier ?",["On débranche un connecteur MC4","On ouvre le sectionneur DC"],1,"Ouvrir un connecteur en charge crée un arc qui peut mettre le feu."],
["Ratio courant entre la puissance des panneaux et celle de l'onduleur ?",["0,5","1,0 à 1,2","2"],1,"L'onduleur écrête légèrement aux heures de pointe."],
["Panneaux de puissances différentes sur un même MPPT : conséquence ?",["Aucune","Toute la chaîne s'aligne sur le panneau le plus faible"],1,"Même modèle et même série sur une chaîne."],
["Où un panneau bifacial est-il intéressant ?",["Posé à plat sur des tuiles","Au sol, sur pergola ou sur un toit blanc"],1,"Il produit aussi par l'arrière grâce à la lumière réfléchie."],
["Depuis juin 2026, un kWh consommé sur place vaut, par rapport à un kWh revendu…",["Autant","10 à 20 fois plus"],1,"Surplus à 1,1 c€ HT contre environ 20 c€ TTC acheté au réseau."],
["Production nulle, rien d'anormal visible : que faire faire au client ?",["Ouvrir le coffret DC","Réarmer dans l'ordre de la notice ; si ça ressaute, appeler l'installateur"],1,"On ne fait jamais ouvrir un connecteur DC à un particulier."]
];

const EXTRA=[{id:"calc",t:"Calculateurs",sec:"Pratiquer"},{id:"exam",t:"Examen final",sec:"Valider"},{id:"glossaire",t:"Glossaire et sources",sec:"Valider"}];
const ALL=[...M,...EXTRA];

/* ======================= CALCULATEURS ======================= */
function calcHTML(){return `
<section class="card"><p class="kicker">Outil 1</p><h2>Dimensionnement et rentabilité</h2><p class="lead">Estimation rapide pour une maison ; les valeurs par défaut sont des repères à adapter.</p>
<div class="calc">
 <label>Consommation annuelle (kWh)<input type="number" id="c_conso" value="6000" min="0" step="100"></label>
 <label>Part consommée en journée (%)<input type="number" id="c_jour" value="35" min="0" max="100"></label>
 <label>Puissance installée (kWc)<input type="number" id="c_kwc" value="4.5" min="0" step="0.1"></label>
 <label>Productible (kWh/kWc/an)<input type="number" id="c_prod" value="1200" min="500" step="10"></label>
 <label>Pilotage<select id="c_pil"><option value="0">Aucun</option><option value="1" selected>Routeur ou EMS</option><option value="2">Batterie + routeur</option></select></label>
 <label>Prix du kWh acheté (€ TTC)<input type="number" id="c_prix" value="0.20" step="0.01"></label>
 <label>Coût de l'installation (€ TTC)<input type="number" id="c_cout" value="9000" step="100"></label>
</div>
<div class="res" id="r1"></div>
<p class="lead" style="margin-top:10px;font-size:13px">Méthode : l'autoconsommation est plafonnée par la consommation de journée, augmentée par le pilotage (routeur/EMS ≈ +15 % de la consommation, batterie ≈ +25 %). Surplus valorisé à 0,011 €/kWh. Repère indicatif, pas une étude.</p></section>
<section class="card"><p class="kicker">Outil 2</p><h2>Tension d'une chaîne au froid</h2><p class="lead">Vérifier qu'une chaîne ne dépasse pas la tension maximale de l'onduleur par grand froid.</p>
<div class="calc">
 <label>Voc d'un panneau (V)<input type="number" id="s_voc" value="38.9" step="0.1"></label>
 <label>Vmp d'un panneau (V)<input type="number" id="s_vmp" value="32.4" step="0.1"></label>
 <label>Coefficient Voc (%/°C)<input type="number" id="s_k" value="-0.25" step="0.01"></label>
 <label>Température minimale (°C)<input type="number" id="s_t" value="-10"></label>
 <label>Température cellule en été (°C)<input type="number" id="s_tc" value="70"></label>
 <label>Panneaux en série<input type="number" id="s_n" value="12" min="1"></label>
 <label>Tension max onduleur (V)<input type="number" id="s_vmax" value="600"></label>
 <label>Plage MPPT min (V)<input type="number" id="s_mmin" value="90"></label>
 <label>Plage MPPT max (V)<input type="number" id="s_mmax" value="560"></label>
</div>
<div class="res" id="r2"></div></section>
<section class="card"><p class="kicker">Outil 3</p><h2>Chute de tension du câble AC</h2><p class="lead">Entre l'onduleur et le tableau ; viser 1 % au maximum.</p>
<div class="calc">
 <label>Puissance de l'onduleur (W)<input type="number" id="a_p" value="4600" step="100"></label>
 <label>Réseau<select id="a_ph"><option value="mono">Monophasé 230 V</option><option value="tri">Triphasé 400 V</option></select></label>
 <label>Longueur (m, aller simple)<input type="number" id="a_l" value="25"></label>
 <label>Section (mm²)<select id="a_s"><option>2.5</option><option selected>4</option><option>6</option><option>10</option><option>16</option></select></label>
</div>
<div class="res" id="r3"></div><p class="lead" style="margin-top:10px;font-size:13px">ΔU = b × ρ × L × I / S, cuivre ρ ≈ 0,0225 Ω·mm²/m en service, b = 2 en monophasé, √3 en triphasé.</p></section>`;}
const v=id=>parseFloat(String($(id).value).replace(",","."))||0;
const R=(b,l,c="")=>`<div class="${c}"><b>${b}</b><span>${l}</span></div>`;
function calcRun(){
 if(!$("r1"))return;
 const conso=v("c_conso"),jour=v("c_jour")/100,kwc=v("c_kwc"),prod=kwc*v("c_prod"),pil=+$("c_pil").value,prix=v("c_prix"),cout=v("c_cout");
 const cap=conso*(jour+[0,0.15,0.25][pil]),auto=Math.min(prod*0.95,cap),surplus=Math.max(0,prod-auto),gain=auto*prix+surplus*0.011,ret=gain>0?cout/gain:0;
 $("r1").innerHTML=R(fr(prod)+" kWh","production annuelle")+R(fr(auto)+" kWh","autoconsommés ("+fr(prod?auto/prod*100:0)+" %)")+R(fr(conso?auto/conso*100:0)+" %","de la consommation couverte")+R(fr(surplus)+" kWh","injectés (≈ "+fr(surplus*0.011)+" €/an)")+R(fr(gain)+" €","gain annuel estimé")+R(ret?fr(ret,1)+" ans":"—","retour sur investissement",ret&&ret<=15?"ok":"ko");
 const voc=v("s_voc"),vmp=v("s_vmp"),k=v("s_k")/100,n=v("s_n");const vcold=n*voc*(1+k*(v("s_t")-25)),vhot=n*vmp*(1+k*(v("s_tc")-25)),vmax=v("s_vmax");
 $("r2").innerHTML=R(fr(vcold,0)+" V","Voc de la chaîne à "+fr(v("s_t"))+" °C",vcold<vmax?"ok":"ko")+R(vcold<vmax?"Conforme":"Trop de panneaux","face aux "+fr(vmax)+" V de l'onduleur",vcold<vmax?"ok":"ko")+R(fr(vhot,0)+" V","Vmp de la chaîne en été",vhot>=v("s_mmin")&&n*vmp<=v("s_mmax")?"ok":"ko")+R(fr(Math.floor(vmax/(voc*(1+k*(v("s_t")-25)))))+" max","panneaux en série possibles");
 const P=v("a_p"),tri=$("a_ph").value==="tri",U=tri?400:230,I=tri?P/(Math.sqrt(3)*U):P/U,du=(tri?Math.sqrt(3):2)*0.0225*v("a_l")*I/v("a_s"),pc=du/U*100;
 $("r3").innerHTML=R(fr(I,1)+" A","courant de sortie")+R(fr(du,2)+" V","chute de tension")+R(fr(pc,2)+" %",pc<=1?"conforme au repère de 1 %":"trop élevé : section supérieure",pc<=1?"ok":"ko");
}

function gloHTML(){return `<section class="card"><p class="kicker">Référence</p><h2>Glossaire</h2><div class="glo">${GLO.map(([a,b])=>`<div><b>${esc(a)}</b> — ${esc(b)}</div>`).join("")}</div></section>
<section class="card"><h2>Sources</h2><p class="src">Règles et chiffres vérifiés le 18 novembre 2026. Les tarifs d'achat et la fiscalité évoluent : revérifier avant un devis. Les normes (NF C 15-100, guide UTE C 15-712-1) et les notices fabricants font foi.</p><ul class="src">${SOURCES.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></section>`;}

const badge = pct => ({ titre: "Expert photovoltaïque comptoir", texte: `Score de ${pct} % : tu maîtrises les composants, la sécurité DC, la réglementation 2026 et le conseil client.` });
const entete = { titre: "Formation photovoltaïque", sous: "Devenir l'expert PV du comptoir · règles en vigueur en novembre 2026", logo: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>" };

export { M, EXAM, EXTRA, ALL, calcHTML, calcRun, gloHTML, badge, entete };
