/* =====================================================================
   PANNES ET MESURES — diagnostic par la mesure
   Chaque fiche : fam (famille), cats (sous-catégories de l'assistant
   liées), t (panne), tools (matériel), safe (sécurité), steps (méthode),
   ref ([mesure, valeur normale, si ce n'est pas le cas]), calc (calcul
   intégré, facultatif), prod (produits si un élément est défectueux),
   pro (quand passer la main à un professionnel).
   Repères de comptoir : la notice du fabricant fait toujours foi.
   ===================================================================== */
const PN_FAM=[["tout","Toutes","list"],["elec","Électricité","zap"],["ccv","Chauffage, clim, eau chaude","rad"],["plomb","Plomberie","pipe"],["pv","Photovoltaïque","sun"],["connect","Maison connectée","rss"]];
const PN_F=(n,d=1)=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:d});
const PN_E10={"45":0.0096,"55":0.0142,"60":0.0168,"65":0.0195,"70":0.0224,"80":0.0287};

const PN_QUICK=[
 ["Tension phase-neutre","230 V (207 à 253 V)","Électricité"],
 ["Isolement d'un circuit (500 V DC)","≥ 0,5 MΩ minimum, souvent plusieurs dizaines de MΩ","Électricité"],
 ["Résistance de la prise de terre","≤ 100 Ω conseillé avec un différentiel 30 mA","Électricité"],
 ["Continuité des conducteurs de protection","≤ 2 Ω","Électricité"],
 ["Fuite permanente sur un différentiel 30 mA","< 9 mA (30 % de la sensibilité)","Électricité"],
 ["Résistance d'un appareil chauffant","R = U² / P (2 400 W → 22 Ω)","Électricité"],
 ["Pression d'un circuit de chauffage à froid","1 à 1,5 bar (hauteur / 10 + 0,5)","Chauffage"],
 ["Montée de pression à chaud","+ 0,3 à + 0,5 bar","Chauffage"],
 ["Écart départ / retour","Chaudière 10 à 20 °C · PAC 5 °C environ","Chauffage"],
 ["Écart reprise / soufflage d'une clim en froid","8 à 15 °C","Climatisation"],
 ["Eau chaude au ballon","55 à 60 °C","Eau chaude"],
 ["Eau chaude en salle de bain","50 °C maximum au robinet","Eau chaude"],
 ["Pression d'eau au robinet","1,5 à 3 bar ; réducteur au-delà de 3 bar","Plomberie"],
 ["Débit d'un robinet (sans mousseur éco)","≈ 12 l/min (0,20 l/s)","Plomberie"],
 ["Pile CR2032","3,0 à 3,2 V neuve ; à changer sous 2,8 V","Maison connectée"],
 ["Batterie plomb 12 V au repos","12,6 V pleine · 12,2 V à moitié · < 11,8 V vide","Maison connectée"]
];

const DIAG=[
/* ---------------- ÉLECTRICITÉ ---------------- */
{id:"ce",fam:"ccv",cats:["ecs"],t:"Chauffe-eau électrique : l'eau reste froide",
 tools:["Multimètre CAT III","VAT"],
 safe:"Couper le disjoncteur du chauffe-eau, vérifier l'absence de tension à la VAT avant d'ouvrir le capot.",
 steps:["Mettre le contacteur jour / nuit en marche forcée : on doit lire 230 V à l'arrivée du thermostat. Rien → contacteur, disjoncteur ou câble.","Thermostat : bouton de sécurité réarmé, la continuité entre ses bornes doit être proche de 0 Ω à froid.","Résistance : débrancher ses fils et mesurer à l'ohmmètre entre ses deux bornes.","Isolement : mesurer entre une borne de la résistance et la cuve (masse)."],
 ref:[["Résistance","R = 230² / P (voir le calcul)","OL ou infini : résistance coupée · près de 0 Ω : court-circuit"],["Thermostat à froid","≈ 0 Ω","Ouvert : sécurité déclenchée (la réarmer une fois) ou thermostat HS"],["Résistance / cuve","Plusieurs MΩ","Bas ou 0 : résistance percée, elle fait sauter le différentiel"]],
 calc:{f:[["p","Puissance (W)",2400,100],["ph","Alimentation",[["mono","Monophasé 230 V"],["tri","Triphasé (3 éléments en étoile)"]],"mono"]],run:(n,s)=>{const tri=s("ph")==="tri",P=tri?n("p")/3:n("p"),R=230*230/P;return `<b>${PN_F(R)} Ω</b> attendus${tri?" par élément":""} (de ${PN_F(R*0.9)} à ${PN_F(R*1.1)} Ω)`;}},
 prod:["Résistance stéatite","Thermostat de remplacement","Contacteur jour/nuit","Anode","Joint"],
 pro:"Si la cuve fuit ou est rouillée : remplacement du chauffe-eau."},
{id:"rad",fam:"elec",cats:["chauffage","regul"],t:"Radiateur électrique : ne chauffe pas ou chauffe tout le temps",
 tools:["Multimètre CAT III","VAT"],
 safe:"Mesures de tension sous tension : pointes de touche protégées, gants si accès difficile.",
 steps:["Tension entre phase et neutre à la sortie de câble : 230 V attendus.","Fil pilote (noir ou gris) : mesurer la tension entre le fil pilote et le neutre, en alternatif.","Résistance de l'élément chauffant, hors tension et débranché : R = 230² / P."],
 ref:[["Fil pilote / neutre : 0 V","Ordre Confort","Le radiateur doit chauffer jusqu'à sa consigne"],["Fil pilote / neutre : ≈ 230 V","Ordre Éco (consigne − 3,5 °C)","S'il reste en éco : vérifier la programmation ou la centrale"],["Fil pilote / neutre : ≈ 115 V","Hors-gel ou délestage (demi-alternance)","Le multimètre ne voit pas le sens : regarder la centrale ou le délesteur"],["Élément chauffant","R = 230² / P (1 500 W → 35 Ω)","Coupé : radiateur de remplacement à puissance équivalente"]],
 calc:{f:[["p","Puissance du radiateur (W)",1500,250]],run:n=>`<b>${PN_F(230*230/n("p"))} Ω</b> attendus pour l'élément · intensité ${PN_F(n("p")/230)} A`},
 prod:["Module fil pilote connecté","Centrale de programmation fil pilote","Radiateur de remplacement à puissance équivalente","Thermostat"]},
{id:"diff",fam:"elec",cats:["prot","appareillage","cables","eclairage"],t:"Le différentiel saute",
 tools:["Contrôleur d'isolement","Pince ampèremétrique de fuite","VAT"],
 safe:"Test d'isolement circuit consigné (disjoncteur coupé, VAT). Débrancher les appareils électroniques : 500 V DC peut les abîmer.",
 steps:["Couper tous les disjoncteurs sous le différentiel, le réarmer, puis remonter les circuits un par un : celui qui fait sauter est le circuit en défaut.","Sur ce circuit, débrancher les appareils un par un pour savoir si c'est un appareil ou la ligne.","Ligne : contrôleur d'isolement 500 V DC entre phase + neutre reliés et la terre.","Si ça saute « au hasard » : pince de fuite sur l'ensemble du différentiel pour mesurer la fuite permanente."],
 ref:[["Isolement d'un circuit","≥ 0,5 MΩ (en pratique plusieurs dizaines de MΩ)","< 0,5 MΩ : défaut. Couper la ligne en tronçons (boîtes extérieures, salle de bain) pour le localiser"],["Entre 0,5 et 1 MΩ","Conforme mais faible","Humidité probable : boîte étanche, presse-étoupe, gel"],["Fuite permanente sur un 30 mA","< 9 mA","Au-delà : déclenchements intempestifs. Répartir les circuits sur un autre différentiel"],["Bouton test","Le différentiel déclenche","Ne déclenche pas : différentiel à remplacer"]],
 prod:["Contrôleur d'isolement (prêt / vente)","Pince ampèremétrique de mesure","Interrupteur différentiel type A / F","Boîte de dérivation étanche","Gel isolant"],
 pro:"Défaut sur la ligne encastrée ou dans le tableau : électricien."},
{id:"tens",fam:"elec",cats:["appareillage","cables","eclairage","prot"],t:"Prise qui chauffe, lumière qui baisse, appareil qui coupe",
 tools:["Multimètre CAT III","Pince ampèremétrique","Thermomètre infrarouge"],
 safe:"Mesures sous tension avec pointes de touche protégées. Une prise noircie se change, elle ne se répare pas.",
 steps:["Tension phase-neutre à vide, puis avec l'appareil en marche.","Courant consommé à la pince ampèremétrique, à comparer au calibre du disjoncteur et à la section.","Température de la prise ou de la borne au thermomètre infrarouge."],
 ref:[["Tension à vide","230 V (207 à 253 V)","Hors plage : problème réseau, appeler le fournisseur d'électricité"],["Tension en charge","Baisse de quelques volts seulement","Grosse chute : borne desserrée, câble trop long ou trop fin (calcul de chute de tension)"],["Neutre / terre","Quelques volts","Plus de 10 V : neutre mal serré ou coupé, à faire vérifier vite"],["Prise ou borne","Tiède au plus","Chaude : resserrer au couple, changer la prise ; 16 A maxi en continu sur une prise"]],
 prod:["Prise neuve","Bornes à levier","Tournevis de serrage dynamométrique pour les bornes du tableau","Prise renforcée (type Green'up ou équivalent)"]},
{id:"terre",fam:"elec",cats:["prot","cables"],t:"Contrôler la terre",
 tools:["Contrôleur de terre (ou multifonction)","Multimètre"],
 safe:"Mesure de terre installation coupée au disjoncteur de branchement, barrette de terre ouverte (sauf méthode de boucle).",
 steps:["Résistance de la prise de terre au contrôleur de terre.","Continuité entre la barrette de terre et chaque prise, et les liaisons équipotentielles (salle de bain, canalisations)."],
 ref:[["Prise de terre","≤ 100 Ω conseillé","Plus haut : piquet supplémentaire ou boucle à fond de fouille ; maxi théorique 1 666 Ω avec 30 mA (50 V / 0,03 A)"],["Continuité des conducteurs de protection","≤ 2 Ω","Plus : borne de terre desserrée ou conducteur coupé"]],
 prod:["Contrôleur d'isolement","Bornes de connexion"],pro:"Mise à la terre neuve : électricien, attestation Consuel si besoin."},
{id:"cond",fam:"ccv",cats:["clim","pacaa","pac","vmc"],t:"Moteur qui grogne sans tourner (ventilateur, pompe, volet)",
 tools:["Multimètre avec fonction capacité","Pince ampèremétrique"],
 safe:"Hors tension, puis décharger le condensateur (résistance ou outil isolé) avant de le toucher. Unité extérieure de clim ou de PAC : professionnel.",
 steps:["Relever la valeur marquée sur le condensateur (µF) et sa tension.","Mesurer la capacité, condensateur débranché.","Comparer à la valeur marquée (voir le calcul)."],
 ref:[["Capacité mesurée","Valeur marquée ± 5 %","Plus de 10 % en dessous, ou boîtier gonflé : condensateur à remplacer à la même valeur et même tension"],["Courant du moteur","Valeur de la plaque","Bien au-dessus : moteur ou roulement bloqué"]],
 calc:{f:[["c","Valeur marquée (µF)",2.5,0.5]],run:n=>`Bon entre <b>${PN_F(n("c")*0.95,2)} et ${PN_F(n("c")*1.05,2)} µF</b> · à remplacer sous ${PN_F(n("c")*0.9,2)} µF`},
 prod:["Condensateur"]},
{id:"vol",fam:"connect",cats:["voletco"],t:"Volet roulant motorisé qui ne bouge plus",
 tools:["Multimètre CAT III","VAT"],
 safe:"Couper le circuit avant de démonter l'inverseur.",
 steps:["Appuyer sur montée puis descente en mesurant entre le neutre (bleu) et chaque fil de commande (noir, marron).","Si plusieurs manœuvres viennent d'être faites : attendre 15 à 20 minutes (protection thermique du moteur).","Volet radio : contrôler la pile de la télécommande."],
 ref:[["Tension sur montée ou descente","230 V pendant l'appui","0 V : inverseur, récepteur ou câble en cause, pas le moteur"],["230 V présents mais rien ne bouge","—","Moteur en sécurité thermique, bloqué (tablier gelé, lame coincée) ou HS"],["Pile CR2032","≥ 2,8 V","En dessous : pile à changer"]],
 prod:["Inverseur de volet","Récepteur volet Somfy pour moteur filaire","Moteur tubulaire","Piles CR2032 / lithium"]},
{id:"pile",fam:"connect",cats:["domobox","portailco","eclco","voletco","priseco"],t:"Pile ou batterie : bonne ou à changer ?",
 tools:["Multimètre"],safe:"Mesurer au repos, appareil débranché depuis quelques heures pour une batterie.",
 steps:["Mesurer la tension aux bornes, en continu (V=).","Comparer aux valeurs du tableau."],
 ref:[["Pile bouton CR2032","3,0 à 3,2 V","Sous 2,8 V : à changer"],["Pile alcaline 1,5 V (LR6)","1,5 à 1,6 V","Sous 1,2 V : à changer"],["Batterie plomb 12 V (portail, alarme)","12,6 à 12,8 V pleine","12,2 V ≈ 50 % · sous 11,8 V : déchargée ou usée"]],
 prod:["Piles CR2032 / lithium","Batterie de secours"]},
/* ---------------- CHAUFFAGE / CLIM ---------------- */
{id:"pres",fam:"ccv",cats:["chauffage","pac","plancher"],t:"Pression du chauffage qui chute ou qui monte",
 tools:["Manomètre (ou celui de la chaudière)","Pompe à vélo avec manomètre"],
 safe:"Chaudière coupée et circuit froid pour contrôler le vase. Ne jamais boucher une soupape qui coule.",
 steps:["Lire la pression à froid, puis à chaud après 30 minutes de chauffe.","Vase d'expansion : isoler ou vidanger le côté eau, puis mesurer la pression d'air à la valve.","Appuyer sur la valve : de l'eau qui sort = membrane percée."],
 ref:[["Pression à froid","Hauteur / 10 + 0,5 bar (souvent 1 à 1,5 bar)","Elle baisse jour après jour : fuite (radiateur, raccord, soupape)"],["Écart froid / chaud","+ 0,3 à + 0,5 bar","Monte vers 2,5 à 3 bar et la soupape coule : vase dégonflé ou HS"],["Pression d'air du vase (côté eau vide)","Hauteur / 10 + 0,3 bar","Basse : regonfler · eau à la valve : vase à remplacer"]],
 calc:{f:[["h","Hauteur entre le vase et le radiateur le plus haut (m)",5,0.5]],run:n=>{const g=n("h")/10+0.3;return `Gonflage du vase : <b>${PN_F(g)} bar</b> · pression à froid : <b>${PN_F(g+0.2)} à ${PN_F(g+0.4)} bar</b>`;}},
 prod:["Vase d'expansion","Soupape 3 bar","Manomètre","Kit de remplissage"]},
{id:"radeau",fam:"ccv",cats:["chauffage","pac","plancher"],t:"Radiateurs à eau froids ou tièdes",
 tools:["Thermomètre à contact ou infrarouge","Clé de purge"],
 safe:"Purger chaudière ou circulateur à l'arrêt, puis refaire la pression.",
 steps:["Toucher ou mesurer le haut et le bas du radiateur.","Mesurer la température du départ et du retour à la chaudière ou à la PAC.","Faire la même chose sur le radiateur à problème (entrée / sortie)."],
 ref:[["Haut froid, bas chaud","—","Air : purger, puis refaire la pression"],["Bas froid, haut chaud","—","Boues : désembouage + pot à boues magnétique"],["Écart départ / retour","Chaudière 10 à 20 °C · PAC ≈ 5 °C · plancher ≈ 5 °C","Écart trop grand : débit insuffisant (circulateur, filtre, vannes). Trop petit sur une PAC : réglage du débit"],["Un seul radiateur froid","—","Tête thermostatique : pointeau collé (le débloquer) ou té de réglage fermé"]],
 prod:["Purgeur automatique","Clé de purge","Tête thermostatique","Pot à boues magnétique","Produit de désembouage"]},
{id:"clim",fam:"ccv",cats:["clim","pacaa"],t:"Climatisation qui refroidit mal",
 tools:["Thermomètre","Pince ampèremétrique"],
 safe:"Seul un professionnel avec attestation de capacité peut intervenir sur le fluide frigorigène.",
 steps:["Mode froid, ventilation maxi, après 15 minutes de marche.","Mesurer la température de l'air aspiré (reprise) et de l'air soufflé.","Nettoyer les filtres et recommencer."],
 ref:[["Écart reprise / soufflage","8 à 15 °C","Moins de 6 °C après nettoyage des filtres : contrôle de charge par un frigoriste"],["Filtres","Propres","Encrassés : nettoyer ou remplacer, batterie au spray"],["Condensats","Écoulent","Fuite à l'unité intérieure : évacuation bouchée ou pompe HS"]],
 prod:["Filtres de rechange","Spray nettoyant batterie","Pompe de relevage des condensats si pas d'écoulement naturel"],
 pro:"Fuite de fluide, givrage, compresseur qui ne démarre pas : frigoriste."},
{id:"ctn",fam:"ccv",cats:["pac","pacaa","clim","ecs","chauffage","plancher"],t:"Sonde de température (CTN) : bonne ou HS ?",
 tools:["Multimètre","Thermomètre"],
 safe:"Sonde débranchée de la carte, appareil hors tension.",
 steps:["Relever la valeur de la sonde dans la notice (souvent 10 kΩ à 25 °C).","Mesurer la résistance et la température à l'endroit de la sonde.","Comparer avec le calcul : une CTN baisse quand la température monte."],
 ref:[["Résistance","Proche du calcul (± 5 %)","OL : sonde coupée · près de 0 Ω : court-circuit · très éloignée : sonde dérivée"]],
 calc:{f:[["r","Valeur à 25 °C (kΩ)",10,1],["b","Coefficient B (notice, souvent 3 950)",3950,50],["t","Température mesurée (°C)",20,1]],run:n=>{const R=n("r")*Math.exp(n("b")*(1/(n("t")+273.15)-1/298.15));return `<b>${PN_F(R,2)} kΩ</b> attendus à ${PN_F(n("t"))} °C`;}},
 prod:["Sondes, filtres à tamis, désemboueur magnétique"]},
{id:"ecs",fam:"ccv",cats:["ecs"],t:"Eau chaude pas assez chaude ou épuisée trop vite",
 tools:["Thermomètre"],
 safe:"Au-delà de 50 °C au robinet de salle de bain : risque de brûlure (limite réglementaire).",
 steps:["Laisser couler 1 minute au robinet le plus proche du ballon et mesurer.","Comparer au temps de chauffe calculé (le ballon a-t-il eu le temps ?).","Tiède partout avec un ballon chaud : chercher un mitigeur qui mélange (thermostatique ou cartouche HS)."],
 ref:[["Au plus près du ballon","55 à 60 °C","Moins : thermostat, résistance, ou heures creuses trop courtes"],["Robinet de salle de bain","≤ 50 °C","Plus : mitigeur thermostatique ou limiteur"],["Groupe de sécurité","Coule un peu pendant la chauffe","Coule tout le temps : groupe à changer, ou pression trop forte (réducteur)"]],
 calc:{f:[["v","Volume du ballon (L)",200,10],["tf","Eau froide (°C)",15,1],["tc","Consigne (°C)",60,1],["p","Puissance (W)",2400,100]],run:n=>{const kwh=n("v")*(n("tc")-n("tf"))*1.163/1000,h=kwh*1000/n("p");return `Chauffe complète : <b>${PN_F(h)} h</b> (${PN_F(kwh)} kWh) · ${h<=8?"tient dans 8 h creuses":"dépasse 8 h creuses : puissance ou programmation à revoir"}`;}},
 prod:["Thermostat de remplacement","Résistance stéatite","Mitigeur thermostatique sous lavabo","Cartouche thermostatique","Groupe de sécurité","Réducteur de pression"]},
/* ---------------- PLOMBERIE ---------------- */
{id:"debit",fam:"plomb",cats:["alim","robinet","douche","traitement"],t:"Peu de pression ou de débit au robinet",
 tools:["Manomètre à visser (raccord machine à laver)","Seau gradué et chronomètre"],
 safe:"—",
 steps:["Visser le manomètre sur le robinet de la machine à laver, robinets fermés : pression statique.","Remplir un seau de volume connu et chronométrer (calcul ci-dessous).","Un seul robinet faible : mousseur, cartouche ou flexible. Tous les robinets : arrivée, filtre ou réducteur."],
 ref:[["Pression statique","1,5 à 3 bar","Sous 1 bar : réseau faible ou réducteur mal réglé · au-delà de 3 bar : réducteur conseillé"],["Débit d'un robinet","≈ 12 l/min (0,20 l/s), baignoire ≈ 20 l/min","Mousseur éco : 5 à 8 l/min normal. Nettement moins : mousseur entartré, filtre à tamis colmaté"]],
 calc:{f:[["l","Volume recueilli (L)",10,1],["s","Temps (secondes)",50,1],["a","Point d'eau",[["0.20","Lavabo, évier, douche (0,20 l/s)"],["0.33","Baignoire (0,33 l/s)"],["0.12","WC (0,12 l/s)"]],"0.20"]],run:(n,s)=>{const q=n("l")/Math.max(1,n("s")),ref=+s("a"),pc=q/ref*100;return `<b>${PN_F(q*60)} l/min</b> (${PN_F(q,2)} l/s) · ${PN_F(pc,0)} % du débit de base ${pc>=80?"→ correct":"→ faible, chercher l'obstacle"}`;}},
 prod:["Mousseurs","Filtre à tamis lavable","Réducteur de pression","Manomètre","Cartouche céramique","Flexibles"]},
/* ---------------- PHOTOVOLTAÏQUE ---------------- */
{id:"pv",fam:"pv",cats:["pv","onduleur"],t:"Production solaire faible ou onduleur en défaut",
 tools:["Multimètre CAT III 1 000 V DC","Pince ampèremétrique DC"],
 safe:"Le courant continu ne se coupe pas tant qu'il y a du soleil : jamais de connecteur MC4 débranché en charge. Mesures réservées à l'installateur habilité.",
 steps:["Lire le code de l'onduleur (voir les codes erreur dans la fiche Photovoltaïque).","Sectionneur DC ouvert, mesurer la tension à vide de chaque chaîne.","Comparer au calcul : n panneaux × tension à vide d'un panneau, corrigée de la température."],
 ref:[["Tension à vide de la chaîne","Proche du calcul (± 5 %)","Il manque environ la tension d'un panneau : panneau, diode ou connecteur défaillant · 0 V : circuit ouvert (MC4, câble)"],["Deux chaînes identiques","Même tension","Écart : comparer panneau par panneau"],["Défaut d'isolement à l'onduleur","—","Connecteur humide ou câble abîmé : installateur"]],
 calc:{f:[["n","Panneaux dans la chaîne",10,1],["v","Tension à vide d'un panneau (Voc, V)",49.5,0.1],["c","Coefficient (%/°C, fiche technique)",-0.28,0.01],["t","Température des cellules (°C)",15,1]],run:n=>{const u=n("n")*n("v")*(1+n("c")/100*(n("t")-25));return `<b>${PN_F(u,0)} V</b> attendus à ${PN_F(n("t"))} °C (de ${PN_F(u*0.95,0)} à ${PN_F(u*1.05,0)} V)`;}},
 prod:["Connecteurs MC4 (même marque)","Pince à sertir MC4","Micro-onduleur de remplacement"],
 pro:"Toute intervention sur la partie courant continu : installateur photovoltaïque."}
];

/* ---------- Vue ---------- */
function pnCalc(d){
 if(!d.calc) return "";
 const fl=([k,label,def,step])=>Array.isArray(def)?`<label class="qf" for="pn-${d.id}-${k}"><span>${esc(label)}</span><select id="pn-${d.id}-${k}" data-pn="${d.id}" name="${k}">${def.map(([v,l])=>`<option value="${v}"${v===step?" selected":""}>${esc(l)}</option>`).join("")}</select></label>`
  :`<label class="qf" for="pn-${d.id}-${k}"><span>${esc(label)}</span><input type="number" step="${step||1}" id="pn-${d.id}-${k}" data-pn="${d.id}" name="${k}" value="${def}"></label>`;
 return `<div class="pncalc"><p class="sub" style="margin:0 0 6px">Valeur attendue</p><div class="qfields">${d.calc.f.map(fl).join("")}</div><p class="pnres" id="pnr-${d.id}" aria-live="polite"></p></div>`;
}
function pnCard(d,open){
 const fam=PN_FAM.find(f=>f[0]===d.fam);
 return `<details class="pnc" data-pnid="${d.id}" data-pnfam="${d.fam}" data-pncats="${d.cats.join(" ")}" data-pns="${esc(norm(d.t+" "+d.steps.join(" ")+" "+d.ref.map(r=>r.join(" ")).join(" ")+" "+d.prod.join(" ")))}"${open?" open":""}>
  <summary>${I(fam?fam[2]:"wrench")}<span>${esc(d.t)}<small>${esc(fam?fam[1]:"")} · ${d.ref.length} mesure${d.ref.length>1?"s":""}</small></span></summary>
  <div class="pnbody">
   <p class="pnline"><b>Matériel :</b> ${d.tools.map(t=>tvA(t)).join(" · ")}</p>
   ${d.safe&&d.safe!=="—"?`<div class="alert">${I("alert")}<span><b>Sécurité :</b> ${esc(d.safe)}</span></div>`:""}
   <p class="sub" style="margin:12px 0 4px">Méthode</p><ol class="pnsteps">${d.steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>
   <div style="overflow-x:auto"><table class="rtable pntab"><thead><tr><th>Mesure</th><th>Normal</th><th>Sinon</th></tr></thead><tbody>${d.ref.map(([a,b,c])=>`<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join("")}</tbody></table></div>
   ${pnCalc(d)}
   ${d.prod.length?`<p class="sub" style="margin:12px 0 6px">Si un élément est défectueux</p><div class="prodline">${d.prod.map(x=>tvA(x,"tvchip")).join("")}</div>`:""}
   ${d.pro?`<p class="pnpro">${I("helmet")}<span><b>Au professionnel :</b> ${esc(d.pro)}</span></p>`:""}
  </div></details>`;
}
function pannesView(){
 const f=state.pnf||"tout",c=state.pnc||"";
 const cn=c&&typeof CATS!=="undefined"&&CATS[c]?CATS[c].name:"";
 return `<div class="cphead"><button type="button" class="ghost sm" data-view="${c?"fiche":"catalogue"}">${I("back")}<span>${c?"Retour à la fiche":"Catalogue"}</span></button><div><h1>Pannes et mesures</h1><p class="qhint" style="margin:0">Quoi mesurer, avec quel appareil, quelle valeur est normale et que faire sinon. Repères de comptoir : la notice du fabricant fait foi.</p></div></div>
 <section class="card"><div class="chips" role="group" aria-label="Famille">${PN_FAM.map(([k,l,ic])=>`<button type="button" class="chip" data-pnf="${k}" aria-pressed="${!c&&f===k}">${I(ic)}${esc(l)}</button>`).join("")}</div>
  <input type="search" id="pnq" class="glq" placeholder="Chercher une panne ou une mesure (ex. différentiel, pression, sonde, pile…)" value="${esc(state.pnq||"")}" style="margin-top:10px" autocomplete="off">
  ${cn?`<p class="qhint" style="margin:8px 0 0">Filtré pour la fiche <b>${esc(cn)}</b> · <button type="button" class="ghost sm" data-pnf="tout">Tout voir</button></p>`:""}
  <p class="qhint" id="pnn" style="margin:6px 0 0"></p></section>
 <div id="pnlist">${DIAG.map(d=>pnCard(d)).join("")}</div>
 <section class="card"><h2 class="cardtitle">Valeurs de référence</h2><div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Mesure</th><th>Valeur normale</th><th>Domaine</th></tr></thead><tbody>${PN_QUICK.map(([a,b,d])=>`<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td><td>${esc(d)}</td></tr>`).join("")}</tbody></table></div><p class="qhint" style="margin:8px 0 0">Sources : NF C 15-100 (isolement, terre, continuité), NF DTU 60.11 (débits de base), arrêté du 30 novembre 2005 (50 °C en salle de bain), notices fabricants.</p></section>`;
}
function pnRun(id){
 const d=DIAG.find(x=>x.id===id),o=$("pnr-"+id);if(!d||!d.calc||!o)return;
 const el=k=>$(`pn-${id}-${k}`),n=k=>{const e=el(k);return e?parseFloat(String(e.value).replace(",","."))||0:0;},s=k=>{const e=el(k);return e?e.value:"";};
 try{o.innerHTML=d.calc.run(n,s);}catch(e){o.textContent="Valeur à vérifier.";}
}
function pnFilter(){
 const f=state.pnf||"tout",c=state.pnc||"",q=$("pnq"),v=q?norm(q.value.trim()):"",ws=v.split(/\s+/).filter(Boolean);let k=0;
 document.querySelectorAll("#pnlist .pnc").forEach(x=>{const ok=(c?x.dataset.pncats.split(" ").includes(c):(f==="tout"||x.dataset.pnfam===f))&&ws.every(w=>x.dataset.pns.includes(w));x.hidden=!ok;if(ok){k++;if((v||c)&&k===1)x.open=true;}});
 const nn=$("pnn");if(nn)nn.textContent=k?`${k} fiche${k>1?"s":""}`:"Aucune fiche : essaie un autre mot.";
}
function pannesBind(){
 DIAG.forEach(d=>pnRun(d.id));
 const q=$("pnq");if(q)q.addEventListener("input",()=>{state.pnq=q.value;pnFilter();});
 pnFilter();
}
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.pn;if(k)pnRun(k);});
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.pn;if(k)pnRun(k);});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button[data-pnf],button[data-pnopen]");if(!b)return;
 if(b.dataset.pnf){state.pnf=b.dataset.pnf;state.pnc="";render();return;}
 state.view="pannes";state.pnc=b.dataset.pnopen;state.pnq="";render();window.scrollTo({top:0});});
const pnLink=cat=>DIAG.some(d=>d.cats.includes(cat))?`<button type="button" class="ghost sm pnlink" data-pnopen="${cat}">${I("meter")}<span>Mesures à faire pour diagnostiquer</span></button>`:"";

/* ---------- Nouveaux calculs pour la Boîte à outils ---------- */
const PN_XK=[
 ["xe1","Résistance attendue d'un appareil chauffant","zap",[["p","Puissance (W)",2000,100],["u","Tension",[["230","230 V"],["400","400 V"]],"230"]],(n,s)=>{const U=+s("u"),R=U*U/n("p");
  return `<div class="xk-res">${XT(PN_F(R)+" Ω","résistance attendue","ok")+XT(PN_F(R*0.9)+" à "+PN_F(R*1.1)+" Ω","plage acceptable")+XT(PN_F(n("p")/U)+" A","intensité")}</div><p class="xk-p">Hors tension, fils débranchés. OL = élément coupé ; près de 0 Ω = court-circuit.</p>`;},"R = U² / P. Triphasé en étoile : chaque élément fait P / 3 sous 230 V."],
 ["xe2","Borne : temps de recharge","plug",[["b","Batterie du véhicule (kWh)",50],["d","Charge au départ (%)",20,5],["a","Charge à l'arrivée (%)",80,5],["k","Point de charge",[["2.3","Prise classique 2,3 kW"],["3.7","Prise renforcée 3,7 kW"],["7.4","Borne mono 7,4 kW"],["11","Borne tri 11 kW"],["22","Borne tri 22 kW"]],"7.4"],["o","Chargeur embarqué du véhicule (kW)",11,0.1]],(n,s)=>{
  const kw=Math.min(+s("k"),n("o")||+s("k")),e=n("b")*Math.max(0,n("a")-n("d"))/100,h=e/(kw*0.9),lim=n("o")&&n("o")<+s("k");
  return `<div class="xk-res">${XT(PN_F(e)+" kWh","énergie à charger")+XT(PN_F(kw)+" kW","puissance réelle")+XT(Math.floor(h)+" h "+String(Math.round((h%1)*60)).padStart(2,"0"),"durée estimée","ok")}</div>${lim?`<p class="xk-p"><b>Le véhicule limite la charge</b> à ${PN_F(n("o"))} kW : une borne plus puissante n'ira pas plus vite.</p>`:""}`;},"Rendement ≈ 90 %. Au-delà de 3,7 kW : installateur IRVE qualifié."],
 ["xv1","Vase d'expansion de chauffage","rad",[["v","Volume d'eau de l'installation (L)",150,10],["t","Température maxi de l'eau",[["45","45 °C (plancher, PAC basse temp.)"],["55","55 °C"],["70","70 °C"],["80","80 °C (ancienne chaudière)"]],"70"],["h","Hauteur au-dessus du vase (m)",5,0.5],["ps","Tarage de la soupape (bar)",3,0.5]],(n,s)=>{
  const e=PN_E10[s("t")],ve=n("v")*e,pi=n("h")/10+0.3,pf=n("ps")-0.5;if(pf<=pi)return `<p class="xk-p">Hauteur trop grande pour cette soupape : étude.</p>`;
  const vn=ve*(pf+1)/(pf-pi),std=[8,12,18,25,35,50,80,100].find(x=>x>=vn);
  return `<div class="xk-res">${XT(PN_F(ve)+" L","dilatation de l'eau")+XT(PN_F(pi)+" bar","gonflage du vase")+XT(PN_F(vn)+" L","volume minimal")+XT(std?std+" L":"> 100 L","vase conseillé","ok")}</div><p class="xk-p">Remplir à froid à ${PN_F(pi+0.2)} à ${PN_F(pi+0.4)} bar. Vérifier le vase déjà intégré à la chaudière avant d'en ajouter un.</p>`;},"V vase = V eau × e × (Pf + 1) / (Pf − Pi). À défaut de volume connu : ordre de grandeur 10 L par kW en radiateurs, 20 L par kW en plancher."],
 ["xv2","Vase d'expansion sanitaire (ballon)","drop",[["v","Volume du ballon (L)",200,10],["t","Consigne",[["55","55 °C"],["60","60 °C"],["65","65 °C"],["70","70 °C"]],"60"],["p","Pression du réseau après réducteur (bar)",3,0.5],["g","Tarage du groupe de sécurité (bar)",7,0.5]],(n,s)=>{
  const e=PN_E10[s("t")],ve=n("v")*e,pi=Math.max(0.5,n("p")-0.2),pf=n("g")-0.5;if(pf<=pi)return `<p class="xk-p">Pression du réseau trop forte : réducteur de pression d'abord.</p>`;
  const vn=ve*(pf+1)/(pf-pi),std=[5,8,12,18,25,35,50].find(x=>x>=vn);
  return `<div class="xk-res">${XT(PN_F(ve)+" L","dilatation de l'eau")+XT(PN_F(pi)+" bar","gonflage du vase")+XT(std?std+" L":"> 50 L","vase sanitaire conseillé","ok")}</div><p class="xk-p">Vase à membrane alimentaire uniquement. Il évite que le groupe de sécurité coule à chaque chauffe.</p>`;},"Gonflage = pression du réseau − 0,2 bar."],
 ["xv3","Chauffe-eau : temps de chauffe","drop",[["v","Volume (L)",200,10],["tf","Eau froide (°C)",15,1],["tc","Consigne (°C)",60,1],["p","Puissance (W)",2400,100]],(n)=>{
  const kwh=n("v")*(n("tc")-n("tf"))*1.163/1000,h=kwh*1000/Math.max(1,n("p")),p8=kwh*1000/8;
  return `<div class="xk-res">${XT(PN_F(kwh)+" kWh","énergie pour une chauffe")+XT(PN_F(h)+" h","durée de chauffe",h<=8?"ok":"ko")+XT(PN_F(p8,0)+" W","puissance pour 8 h creuses")}</div>`;},"E (kWh) = V × ΔT × 1,163 / 1 000."],
 ["xp1","Débit mesuré au seau","drop",[["l","Volume recueilli (L)",10,1],["s","Temps (s)",50,1]],(n)=>{const q=n("l")/Math.max(1,n("s"));
  return `<div class="xk-res">${XT(PN_F(q*60)+" l/min","débit","ok")+XT(PN_F(q,2)+" l/s","débit")+XT(PN_F(q/0.2*100,0)+" %","d'un débit de base 0,20 l/s")}</div>`;},"Débits de base (NF DTU 60.11) : lavabo, évier, douche 0,20 l/s ; baignoire 0,33 l/s ; WC 0,12 l/s."]
];
function pnAddCalcs(XK,XK_CATS){
 PN_XK.forEach(x=>{if(!XK.some(z=>z[0]===x[0]))XK.push(x);});
 const add=(cat,ids)=>{const c=XK_CATS.find(z=>z[0]===cat);if(c)ids.forEach(i=>{if(!c[4].includes(i))c[4].push(i);});};
 add("elec",["xe1","xe2"]);add("ccv",["xv1","xv2","xv3"]);add("plomb",["xp1","xv2"]);
}
