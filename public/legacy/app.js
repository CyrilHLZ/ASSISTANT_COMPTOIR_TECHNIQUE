
/* ======================= DONNÉES ======================= */
const R = (n, s) => Math.round(n / s) * s;
/* ===== CHAUFFAGE ÉLECTRIQUE : types d'appareils et calcul par pièce ===== */
const HPIECES=[["sejour","Séjour"],["chambre","Chambre"],["sdb","Salle de bain"],["cuisine","Cuisine"],["entree","Entrée / couloir"],["bureau","Bureau"],["wc","WC / cellier"],["garage","Garage / atelier"]];
const HT={
 rayonnant:{s:"Panneau rayonnant",t:"Panneau rayonnant programmable",why:"Chauffe vite par rayonnement : le meilleur compromis prix / confort, idéal pour une pièce peu occupée."},
 fluide:{s:"Inertie fluide",t:"Radiateur à inertie fluide",why:"Chaleur douce et homogène pour une pièce occupée tous les jours."},
 seche:{s:"Inertie sèche (céramique, fonte)",t:"Radiateur à inertie sèche (céramique, fonte)",why:"Le meilleur confort : la chaleur est stockée puis restituée, sans à-coups."},
 sechesv:{s:"Sèche-serviettes",t:"Sèche-serviettes électrique",why:"Chauffe la salle de bain et sèche le linge ; la soufflerie donne une montée en température rapide le matin.",prod:["Modèle avec soufflerie si la pièce doit chauffer vite","Appareil classe II, indice IP adapté au volume"]},
 convecteur:{s:"Convecteur",t:"Convecteur électrique",why:"Le moins cher à l'achat mais le moins confortable (air chaud qui monte, air sec, consommation plus élevée) : à réserver aux locaux peu occupés.",notes:["Pour une pièce de vie, proposer plutôt un panneau rayonnant pour un petit écart de prix."]},
 plinthe:{s:"Plinthe chauffante",t:"Plinthe chauffante électrique",why:"Très basse : se pose sous une baie vitrée ou le long d'un mur quand la place manque en hauteur.",notes:["Vérifier la puissance par mètre et la longueur disponible."]},
 soufflant:{s:"Soufflant d'appoint",t:"Radiateur soufflant / céramique mural",why:"Montée en température en quelques minutes : appoint de salle de bain ou de petite pièce, pas un chauffage principal."},
 accu:{s:"À accumulation",t:"Radiateur à accumulation",why:"Stocke la chaleur la nuit en heures creuses et la restitue le jour : intéressant avec un contrat heures creuses et une pièce occupée en journée.",notes:["Appareil lourd (briques réfractaires) : vérifier la fixation ou le sol. Puissance installée plus élevée que le besoin, car la charge se fait en quelques heures : voir la notice."]},
 plafond:{s:"Plafond rayonnant / infrarouge",t:"Plafond rayonnant ou panneau infrarouge",why:"Chauffage invisible par le plafond (film sous plaque de plâtre, surtout en neuf) ou panneau infrarouge discret au mur ou au plafond.",notes:["Plafond rayonnant : pose avant les plaques de plâtre, raccordement par boîte, thermostat par pièce (voir notice)."]}
};
const HMULTI=()=>(state.rooms||[]).some(R=>+R.s>0);
function hPick(p,usage,budget){
 if(p==="sdb") return "sechesv";
 if(p==="garage"||p==="wc") return "rayonnant";
 if(usage==="occas"||p==="entree") return "rayonnant";
 return budget==="eco"?"rayonnant":budget==="prem"?"seche":"fluide";
}
function hRoom(R,a){
 const coef={bonne:25,moyenne:35,faible:45}[a.iso]||35, haut=+a.haut||2.5, vol=(+R.s||0)*haut;
 let P=vol*coef; if(R.p==="sdb") P*=1.15;
 const type=R.t&&R.t!=="auto"?R.t:(R.p!=="sdb"&&a.type&&a.type!=="auto"?a.type:hPick(R.p,a.usage,a.budget));
 const sizes=type==="sechesv"?[500,750,1000,1250,1500,1750,2000]:[500,750,1000,1250,1500,1750,2000];
 const n=Math.max(1,Math.ceil(P/2000)), each=sizes.find(s=>s>=P/n)||2000;
 return {P,n,each,type,coef,vol};
}
function chauffSection(w){
  if(w<=3500) return "1,5 mm² + disjoncteur 16 A (≤ 3 500 W)";
  if(w<=4500) return "2,5 mm² + disjoncteur 20 A (≤ 4 500 W)";
  if(w<=5750) return "4 mm² + disjoncteur 25 A (≤ 5 750 W)";
  if(w<=7250) return "6 mm² + disjoncteur 32 A (≤ 7 250 W)";
  return "répartir sur plusieurs circuits (2,5 mm² / 20 A par tranche de 4 500 W)";
}

/* Liaisons frigorifiques : diamètres usuels selon la puissance de l'unité (repères catalogue, la notice fait foi) */
function LIAI(kw){
 if(kw<=4.3) return {d:"1/4\" – 3/8\"",mm:"Ø 6,35 / 9,52 mm"};
 if(kw<=5.5) return {d:"1/4\" – 1/2\"",mm:"Ø 6,35 / 12,7 mm"};
 if(kw<=7.1) return {d:"1/4\" ou 3/8\" – 5/8\"",mm:"Ø 6,35 ou 9,52 / 15,88 mm"};
 return {d:"3/8\" – 5/8\" ou plus",mm:"selon notice"};
}
const LIAI_REP="Repère : jusqu'à ≈ 4 kW → 1/4\" – 3/8\" ; ≈ 4,2 à 5,3 kW → 1/4\" – 1/2\" ; ≈ 6,5 à 7 kW → 1/4\" ou 3/8\" – 5/8\" (liquide – gaz). Longueur maxi et charge complémentaire : selon notice (souvent 15 à 30 m par unité).";
const CATS = {
 pac: {
  name: "PAC air/eau",
  questions: [
   {id:"besoin", q:"Quel est le besoin ?", opts:[["chauf","Chauffage seul"],["chaufecs","Chauffage + eau chaude"],["chaufclim","Chauffage + rafraîchir"]]},
   {id:"emet", q:"Quels émetteurs dans le logement ?", hint:"Ce qui distribue la chaleur aujourd'hui.", opts:[["ht","Radiateurs fonte / acier (chaudière ancienne)"],["bt","Radiateurs basse température"],["plancher","Plancher chauffant eau"],["aucun","Aucun réseau d'eau (convecteurs)"]]},
   {id:"surf", q:"Surface chauffée ?", opts:[["s80","< 80 m²"],["s130","80–130 m²"],["s200","130–200 m²"],["s250","> 200 m²"]]},
   {id:"iso", q:"Isolation du logement ?", opts:[["bonne","Bonne (récent, rénové)"],["moyenne","Moyenne"],["faible","Faible (ancien, peu isolé)"]]},
   {id:"energie", q:"Énergie actuelle ?", opts:[["fioul","Fioul"],["gaz","Gaz"],["elec","Électrique"],["bois","Bois / autre"],["neuf","Sans chauffage (construction neuve, extension)"]]},
   {id:"compteur", q:"Compteur électrique ?", opts:[["mono","Monophasé"],["tri","Triphasé"],["nsp","Ne sait pas"]]},
   {id:"ext", q:"Emplacement de l'unité extérieure ?", opts:[["ok","Jardin, sans contrainte"],["mitoyen","Proche des voisins (bruit)"],["non","Pas de place dehors"]]}
  ],
  example:{besoin:"chaufecs",emet:"ht",surf:"s130",iso:"moyenne",energie:"fioul",compteur:"mono",ext:"mitoyen"},
  rec(a){
   const coef={bonne:50,moyenne:70,faible:100}[a.iso]||70;
   const surf=+a.surf_n||{s80:70,s130:105,s200:165,s250:230}[a.surf]||105;
   const SB=a.surf_n?[+a.surf_n*0.95,+a.surf_n]:{s80:[50,80],s130:[80,130],s200:[130,200],s250:[200,260]}[a.surf]||[80,130];
   const kw=surf*coef/1000, lo=Math.max(3,R(SB[0]*coef/1000,0.5)), hi=R(SB[1]*coef/1000*1.05,0.5);
   let title, why, notes=[], warns=[], prod=[];
   if(a.besoin==="clim"||a.emet==="aucun"){
     title="PAC air/air (climatisation réversible)";
     why="Pas de réseau d'eau chaude : la PAC air/eau n'a rien à alimenter. Ouvrir la fiche « PAC air/air » pour choisir mono-split, multi-split ou gainable.";
     prod.push(a.surf==="s80"?"Mono-split ou multi-split 2 à 3 unités intérieures":"Multi-split ou gainable (combles accessibles)");
     if(a.besoin==="chaufecs") notes.push("La PAC air/air ne produit pas d'eau chaude : prévoir un chauffe-eau thermodynamique à part.");
   } else if(a.emet==="ht"){
     if(a.energie==="gaz"){title="PAC hybride (PAC + chaudière gaz à condensation)";why="Les radiateurs anciens demandent une eau très chaude par grand froid : la chaudière prend le relais quand la PAC n'est plus rentable.";}
     else {title="PAC air/eau haute température";why="Départ d'eau à 65–70 °C pour garder les radiateurs existants sans les changer.";}
     prod.push("Bi-bloc ou monobloc selon la distance entre unités");
   } else {
     title="PAC air/eau basse température";
     why=a.emet==="plancher"?"Le plancher chauffant est l'émetteur idéal : eau à 30–35 °C, meilleur rendement (COP).":"Radiateurs basse température : eau à 45 °C environ, bon rendement.";
     if(a.emet==="plancher"&&a.besoin==="chaufclim") notes.push("Modèle réversible possible : rafraîchissement doux par le plancher (pas une vraie clim).");
     prod.push("Bi-bloc ou monobloc selon la distance entre unités");
   }
   if(a.besoin==="chaufecs"&&a.emet!=="aucun") prod.push("Version « duo » avec ballon d'eau chaude intégré (180–230 L) ou ballon séparé");
   if(a.besoin==="chaufclim"&&a.emet==="ht") notes.push("Le rafraîchissement n'est pas possible par des radiateurs : ajouter un split air/air dans les pièces de vie.");
   if(kw>12&&a.compteur!=="tri") warns.push("Puissance élevée : en monophasé, vérifier l'intensité maximale dans la notice ; le triphasé est souvent préférable au-delà de 12 à 14 kW.");
   if(a.compteur==="nsp") notes.push("Faire vérifier le compteur (mono ou tri) et l'abonnement en kVA avant de chiffrer.");
   if(a.ext==="mitoyen") notes.push("Choisir un modèle à faible niveau sonore, poser des plots anti-vibratiles, ne pas souffler vers le voisin.");
   if(a.ext==="non") warns.push("Pas d'unité extérieure possible : regarder les PAC à installer à l'intérieur avec gaines d'air, ou la géothermie si terrain ; à valider avec l'installateur.");
   if(a.energie==="neuf"){
     notes.push("Construction neuve : pas de réseau existant. Choisir les émetteurs avec l'étude thermique : le plancher chauffant eau donne le meilleur rendement, sinon radiateurs basse température.");
     warns.push("RE2020 : la puissance et le type de PAC sont fixés par l'étude thermique du constructeur ; l'estimation ci-dessous n'est qu'un ordre de grandeur.");
   }
   if(a.energie==="fioul") notes.push("Remplacement d'une chaudière fioul : des aides existent souvent (conditions à vérifier), uniquement avec un installateur RGE QualiPAC.");
   notes.push("La puissance exacte se fixe avec une étude thermique de l'installateur.");
   return {title,why,
     kv:[["Puissance estimée",`${lo} à ${hi} kW`],["Base de calcul",a.surf_n?`${a.surf_n} m² × ${coef} W/m²`:`${SB[0]} à ${SB[1]} m² × ${coef} W/m² (fourchette de la tranche)`],["Alimentation",a.compteur==="tri"?"Triphasé":"Monophasé (à confirmer)"]],
     prod,
     elec:["Section et calibre : ceux de la notice (intensité max de l'unité extérieure)","Disjoncteur courbe C (D si demandé par le fabricant)","Différentiel 30 mA type F recommandé par la norme 2024 (variateur de vitesse), type A au minimum","Interrupteur-sectionneur près de l'unité extérieure","Parafoudre supplémentaire conseillé si l'unité est à plus de 10 m du tableau",(a.compteur==="tri"?"Câble U1000 R2V 5G (3 phases + neutre + terre) en triphasé":"Câble U1000 R2V 3G (phase + neutre + terre) en monophasé")+" — section selon le calibre de la notice : 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm², 40 A → 10 mm² (à augmenter si la longueur dépasse environ 30 m, voir l'outil chute de tension)","Câble enterré : sous fourreau TPC rouge + grillage avertisseur","Appoint électrique sur un circuit séparé"],
     notes,warns};
  },
  problems:[
   {t:"La PAC ne démarre pas / écran éteint",tags:["Ne fonctionne pas"],ask:["L'écran de la commande est-il allumé ?","Le disjoncteur de la PAC est-il enclenché ?","Y a-t-il eu une coupure de courant ou un orage ?","Est-ce en heure de pointe / délestage ?"],
    causes:[["Alimentation coupée","Disjoncteur PAC, interrupteur-sectionneur extérieur","Réenclencher ; s'il ressaute, voir « La PAC fait disjoncter »"],["Délestage ou contact heures pleines","Délesteur, gestionnaire d'énergie, option Tempo/EJP","Vérifier le câblage du contact de délestage, attendre la fin de la période"],["Fusible de la carte électronique","Fusible sur la carte de l'unité","Fusible de remplacement à la bonne valeur (référence fabricant)"],["Défaut de communication","Code erreur sur la commande","Contrôle du câble bus entre unités par l'installateur"]],prod:["Fusible carte (référence exacte)","Interrupteur-sectionneur","Parafoudre si orage récent"]},
   {t:"Code erreur affiché",tags:["Code erreur"],ask:["Quel code exact s'affiche ?","Marque et modèle (plaque signalétique) ?","Depuis quand ? Après une coupure ?"],
    causes:[["Sonde de température défaillante","Code « sonde » dans la notice","Sonde de remplacement d'origine"],["Défaut de communication entre unités","Câble bus, connexions","Resserrer, contrôler le câble (installateur)"],["Haute ou basse pression","Code pression","Installateur avec attestation fluide : fuite, débit, filtre"],["Débit d'eau insuffisant","Filtre à tamis, vanne fermée, pression du circuit","Nettoyer le filtre, remettre en pression (1–1,5 bar)"]],prod:["Sondes, filtres à tamis, désemboueur magnétique"]},
   {t:"La maison reste froide / chauffe mal",tags:["Performance"],ask:["Toutes les pièces ou certaines seulement ?","Quelle température extérieure ?","Le réglage (courbe de chauffe) a-t-il été modifié ?","L'appoint électrique est-il activé ?"],
    causes:[["Courbe de chauffe trop basse","Réglage dans le menu installateur","Remonter la pente / le décalage progressivement"],["Filtre ou circuit embouée","Filtre à tamis, radiateurs froids en bas","Nettoyage du filtre, désembouage, pot à boue"],["Appoint électrique désactivé ou HS","Menu appoint, disjoncteur de l'appoint","Réactiver ; tester la résistance d'appoint"],["Givrage de l'unité extérieure","Unité blanche de givre en permanence","Voir « L'unité extérieure gèle »"],["PAC sous-dimensionnée","Comparer puissance PAC / besoin","Étude thermique, appoint ou hybride"]],prod:["Pot à boue / désemboueur","Produit de désembouage","Thermostat d'ambiance"]},
   {t:"L'unité extérieure gèle / reste couverte de glace",tags:["Performance","Eau / fuite"],ask:["La glace part-elle au bout de quelques minutes (dégivrage normal) ?","L'eau des condensats s'évacue-t-elle ?","L'unité est-elle posée au sol, sous un toit qui goutte ?"],
    causes:[["Évacuation des condensats gelée ou bouchée","Bac et tuyau d'évacuation","Cordon chauffant de bac, rehausse de l'unité, évacuation libre"],["Dégivrage défaillant","Sonde de dégivrage, code erreur","Sonde ou carte (installateur)"],["Manque de fluide frigorigène","Performances en baisse, givre partiel","Recherche de fuite : installateur avec attestation"],["Emplacement exposé","Neige, gouttière, vent dominant","Support mural ou socle, auvent"]],prod:["Cordon chauffant","Supports muraux / socles","Plots anti-vibratiles"]},
   {t:"La PAC fait disjoncter",tags:["Disjoncte"],ask:["Disjoncteur ou différentiel ?","Au démarrage du compresseur ou au hasard ?","Quand il pleut ?","Le différentiel est-il de type AC ?"],
    causes:[["Différentiel inadapté (type AC)","Type gravé sur l'appareil","Passer en type A ou F selon la notice"],["Calibre ou courbe inadaptés","Comparer à la notice","Disjoncteur conforme (parfois courbe D)"],["Défaut d'isolement","Humidité dans le bornier, câble abîmé","Contrôle d'isolement, presse-étoupes, boîtier étanche"],["Résistance d'appoint en fuite","Test de la résistance","Remplacer la résistance d'appoint"]],prod:["Interrupteur différentiel type A / F","Disjoncteur courbe C ou D","Boîtier étanche, presse-étoupes"]},
   {t:"Bruit ou vibrations",tags:["Bruit"],ask:["Bruit de l'unité extérieure ou intérieure ?","Vibration, sifflement ou claquement ?","Depuis l'installation ou récent ?"],
    causes:[["Vibrations transmises au mur ou au sol","Fixation rigide","Plots ou silentblocs anti-vibratiles, flexibles"],["Ventilateur encrassé ou abîmé","Feuilles, pale cassée","Nettoyage, pale de remplacement"],["Air dans le circuit d'eau","Bruit d'écoulement","Purger les radiateurs et la PAC"]],prod:["Plots anti-vibratiles","Purgeurs automatiques"]},
   {t:"Facture d'électricité trop élevée",tags:["Performance"],ask:["Consigne de température réglée à combien ?","L'appoint électrique se déclenche-t-il souvent ?","Production d'eau chaude à quelle température ?"],
    causes:[["Appoint électrique trop sollicité","Compteur d'énergie de la PAC, réglage du seuil","Abaisser le point de bascule, vérifier le dimensionnement"],["Consigne ou courbe trop haute","Réglages","Abaisser par paliers de 1 °C"],["Eau chaude réglée trop chaude","Consigne ECS","55 °C suffit, cycle anti-légionelle programmé"]],prod:["Thermostat programmable","Gestionnaire d'énergie"]}
  ]
 },

 chauffage: {
  name: "Chauffage électrique",
  questions:[
   {id:"projet",q:"Projet ?",hint:"Sans chauffage : maison neuve, extension, pièce créée ou aménagée (combles, garage). Pour toute la maison, utiliser la carte « Plusieurs pièces » sous la recommandation.",opts:[["renov","Remplacement d'un radiateur existant"],["neuf","Sans chauffage (neuf, extension, création)"]]},
   {id:"piece",q:"Quelle pièce ?",opts:HPIECES.map(([k,l])=>[k,l])},
   {id:"surf",q:"Surface de la pièce ?",opts:[["8","≈ 8 m²"],["12","≈ 12 m²"],["16","≈ 16 m²"],["25","≈ 25 m²"],["35","≈ 35 m²"]]},
   {id:"haut",q:"Hauteur sous plafond ?",opts:[["2.5","2,50 m"],["2.8","2,80 m"],["3.2","3 m et plus"]]},
   {id:"iso",q:"Isolation ?",opts:[["bonne","Bonne"],["moyenne","Moyenne"],["faible","Faible"]]},
   {id:"usage",q:"Utilisation ?",opts:[["perm","Pièce occupée tous les jours"],["occas","Occasionnelle (chambre d'amis)"]]},
   {id:"budget",q:"Budget par appareil ?",opts:[["eco","Économique"],["mid","Intermédiaire"],["prem","Haut de gamme"]]},
   {id:"type",q:"Type d'appareil ?",hint:"« Conseil auto » : l'assistant choisit selon la pièce, l'usage et le budget.",opts:[["auto","Conseil auto"],...Object.entries(HT).map(([k,v])=>[k,v.s])]},
   {id:"pilot",q:"Pilotage souhaité ?",opts:[["local","Simple (sur l'appareil)"],["fp","Programmation centralisée (fil pilote)"],["connect","Connecté (smartphone)"]]}
  ],
  example:{projet:"renov",piece:"sejour",surf:"25",haut:"2.5",iso:"moyenne",usage:"perm",budget:"mid",type:"auto",pilot:"fp"},
  rec(a){
   if(HMULTI()) return hMultiRec(a);
   const R0=hRoom({p:a.piece,s:+a.surf,t:a.type||"auto"},a), H=HT[R0.type], P=R0.P, n=R0.n, each=R0.each, coef=R0.coef, vol=R0.vol;
   let title=H.t,why=H.why,prod=[...(H.prod||[])],notes=[...(H.notes||[])],warns=[...(H.warns||[])];
   if(a.piece==="sdb"){warns.push("Volumes de salle de bain : rien en volumes 0 et 1 (sauf TBTS), appareil classe II en volume 2, raccordement sur sortie de câble.");if(R0.type!=="sechesv")notes.push("Salle de bain : le sèche-serviettes reste le plus adapté (chauffe et sèche le linge).");}
   if(a.type==="auto"&&a.usage==="occas"&&a.budget==="prem"&&a.piece!=="sdb") notes.push("En haut de gamme, un radiateur à inertie reste possible mais se justifie moins pour un usage occasionnel.");
   if(n>1) notes.push(`Puissance totale élevée : répartir sur ${n} appareils, de préférence sous les fenêtres.`);
   if(a.projet==="neuf"){
     prod.push(`Circuit complet à créer : disjoncteur, câble 4 conducteurs (phase, neutre, terre, fil pilote), sortie de câble par appareil`);
     notes.push("Création : prévoir le fil pilote dans chaque circuit même si le client ne programme pas tout de suite : il pourra ajouter une centrale ou un module connecté sans tirer de câble.");
     notes.push("Raccordement par sortie de câble (pas de prise), circuits regroupés selon la puissance totale par circuit (voir partie électrique).");
     warns.push("Construction neuve soumise à la RE2020 : le système de chauffage est fixé par l'étude thermique du constructeur. Vérifier qu'elle prévoit bien des émetteurs électriques directs avant de vendre (souvent associés à une PAC ou à un poêle). Extension ou aménagement : vérifier les exigences applicables selon la surface.");
   } else {
     notes.push("Remplacement : réutiliser la sortie de câble existante. Vérifier la section du câble et le calibre du disjoncteur avant de mettre un appareil plus puissant.");
     notes.push("Ancien convecteur sans fil pilote : vérifier si un fil noir ou gris est présent dans la boîte avant de proposer la programmation centralisée.");
   }
   if(a.pilot==="fp") prod.push("Centrale de programmation fil pilote (6 ordres)");
   if(a.pilot==="connect") prod.push("Radiateur connecté ou module fil pilote connecté");
   const tot=n*each;
   return {title,why,n,
    kv:[["Volume",`${vol.toFixed(1).replace(".",",")} m³`],["Besoin estimé",`≈ ${Math.round(P)} W (${coef} W/m³)`],["Conseil",`${n} × ${each} W`],["Projet",a.projet==="neuf"?"Création (circuit complet)":"Remplacement"]],
    prod,
    elec:["Raccordement sur sortie de câble, jamais sur une prise","Circuit par puissance (NF C 15-100) : "+chauffSection(tot),"Fil pilote sur le même disjoncteur et le même différentiel","Différentiel 30 mA type AC ou A",...(R0.type==="accu"?["Accumulation : alimentation et signal heures creuses selon la notice (contacteur jour / nuit)"]:[])],
    notes,warns};
  },
  problems:[
   {t:"Le radiateur ne chauffe pas",tags:["Ne fonctionne pas"],ask:["Le voyant de l'appareil est-il allumé ?","Le disjoncteur du circuit est-il enclenché ?","Les autres radiateurs fonctionnent-ils ?","Une programmation est-elle en place ?"],
    causes:[["Disjoncteur du circuit déclenché","Tableau électrique","Réenclencher ; s'il ressaute, voir « Ça disjoncte »"],["Radiateur en mode hors-gel par le fil pilote","Centrale de programmation, mode de l'appareil","Repasser en confort, vérifier les plages horaires"],["Sécurité thermique déclenchée","Appareil couvert (linge), surchauffe","Dégager l'appareil, couper/remettre l'alimentation"],["Thermostat ou carte HS","Tension présente mais pas de chauffe","Remplacement de l'appareil (souvent plus rentable)"]],prod:["Radiateur de remplacement à puissance équivalente","Boîtier de sortie de câble"]},
   {t:"Le radiateur ne suit pas la programmation",tags:["Programmation"],ask:["Le radiateur est-il raccordé avec un fil pilote (noir ou gris) ?","Quelle centrale ou quel programmateur ?","Le problème touche-t-il tous les radiateurs ?"],
    causes:[["Fil pilote non raccordé","Fil noir/gris isolé dans la boîte","Raccorder au fil pilote de la centrale"],["Radiateur réglé en mode local","Menu de l'appareil","Passer l'appareil en mode « programmation / fil pilote »"],["Centrale de programmation HS ou mal réglée","Tester un ordre éco ou hors-gel","Remplacer la centrale"],["Fil pilote sur un autre disjoncteur ou différentiel","Tableau","Le remettre sur la même protection que l'alimentation"]],prod:["Centrale de programmation fil pilote","Module fil pilote connecté"]},
   {t:"Le radiateur chauffe en permanence",tags:["Programmation","Performance"],ask:["Même avec une consigne basse ?","Le fil pilote est-il raccordé ?"],
    causes:[["Fil pilote coupé = ordre confort","Continuité du fil pilote","Rétablir la liaison"],["Thermostat bloqué","Appareil ne régule plus","Remplacer l'appareil"],["Appareil sous-dimensionné","Tourne à fond sans atteindre la consigne","Puissance supérieure ou appareil supplémentaire"]],prod:["Radiateur adapté au volume"]},
   {t:"Ça disjoncte quand les radiateurs chauffent",tags:["Disjoncte"],ask:["Disjoncteur du circuit ou disjoncteur général ?","Combien de radiateurs et quelle puissance sur ce circuit ?","Quelle section de câble ?"],
    causes:[["Circuit surchargé","Somme des puissances > calibre","Répartir sur un circuit supplémentaire (1,5 mm² / 16 A ≤ 3 500 W)"],["Abonnement dépassé (disjoncteur général)","Puissance totale en hiver","Délesteur ou augmentation des kVA"],["Radiateur en défaut","Débrancher un par un","Remplacer l'appareil fautif"]],prod:["Délesteur","Disjoncteur divisionnaire","Câble et gaine pour circuit supplémentaire"]},
   {t:"Odeur de brûlé ou de poussière",tags:["Sécurité"],safety:true,ask:["Première mise en chauffe de l'année ?","Odeur de plastique ou traces noires au raccordement ?"],
    causes:[["Poussière accumulée (première chauffe)","Disparaît en quelques heures","Aspirer l'appareil, aérer"],["Raccordement qui chauffe","Traces noires, plastique fondu","Couper immédiatement le circuit, faire intervenir un électricien"]],prod:["Boîtier de sortie de câble","Bornes de connexion"]},
   {t:"La soufflerie du sèche-serviettes ne marche pas",tags:["Ne fonctionne pas"],ask:["La partie chauffante fonctionne-t-elle ?","Le bouton boost réagit-il ?"],
    causes:[["Sécurité thermique de la soufflerie","Filtre encrassé","Nettoyer le filtre, attendre le refroidissement"],["Moteur de soufflerie HS","Aucun bruit au boost","Pièce détachée ou remplacement"]],prod:["Filtre / soufflerie de remplacement"]}
  ]
 },

 ecs: {
  name: "Chauffe-eau",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["renov","Remplacement d'un chauffe-eau"],["neuf","Sans chauffe-eau (neuf, extension, création)"]]},
   {id:"role",q:"Rôle du chauffe-eau ?",hint:"Appoint : un point d'eau loin du ballon principal attend longtemps l'eau chaude (cuisine, lave-mains, atelier, studio).",opts:[["princ","Chauffe-eau principal"],["appoint","Ballon d'appoint (petit ballon 10 à 30 L)"],["inst","Appoint instantané (sans réserve)"]]},
   {id:"pers",q:"Nombre de personnes ?",opts:[["p12","1 à 2"],["p34","3 à 4"],["p5","5 et plus"]]},
   {id:"type",q:"Type souhaité ?",opts:[["elec","Électrique classique"],["thermo","Thermodynamique (économique)"]]},
   {id:"place",q:"Emplacement ?",opts:[["vert","Vertical mural"],["hori","Horizontal (faible hauteur)"],["sol","Au sol (local technique)"],["evier","Sous évier (point d'eau isolé)"]]},
   {id:"eau",q:"Eau calcaire ?",opts:[["oui","Oui"],["non","Non / ne sait pas"]]},
   {id:"hc",q:"Heures creuses ?",opts:[["oui","Oui"],["non","Non"]]},
   {id:"local",q:"Pour un thermodynamique : local disponible ?",hint:"Ignorer si chauffe-eau classique.",opts:[["grand","Local non chauffé de 20 m³ et plus"],["petit","Petit local (gaines vers l'extérieur)"],["aucun","Pas de local adapté"]]}
  ],
  example:{projet:"renov",role:"princ",pers:"p34",type:"elec",place:"vert",eau:"oui",hc:"oui",local:"grand"},
  rec(a){
   if(a.role==="inst") return {title:"Chauffe-eau électrique instantané (sans réserve)",why:"Chauffe l'eau au passage, seulement quand on ouvre le robinet : pas de réserve, pas de pertes, encombrement réduit sous l'évier ou le lavabo.",
    kv:[["Usage","Lave-mains, évier d'appoint, point d'eau isolé"],["Puissance","Selon débit voulu (souvent 3,5 à 6,5 kW en monophasé, voir notice)"],["Alimentation","Circuit dédié selon la puissance"]],
    prod:["Chauffe-eau instantané sous ou sur évier","Version basse pression (sortie libre) ou sous pression selon le robinet"],
    elec:["Circuit dédié : section et calibre selon la puissance de la notice (ex. 3,5 kW ≈ 16 A, 5,5 kW ≈ 25 A, 6,5 kW ≈ 32 A)","Différentiel 30 mA","Vérifier que l'abonnement (kVA) supporte cet appel de puissance"],
    notes:["Débit limité : convient à un lavabo ou un évier, pas à une douche (sauf modèles forte puissance, souvent en triphasé).","Pas de réserve d'eau chaude : pas de groupe de sécurité de ballon, raccordement selon la notice."],warns:[]};
   if(a.role==="appoint") a={...a,place:"evier",type:"elec"};
   let cap={p12:"75 à 150 L",p34:"150 à 250 L",p5:"250 L et plus"}[a.pers];
   let title,why,prod=[],notes=[],warns=[];
   if(a.place==="evier"){title="Petit chauffe-eau sous évier";cap="10 à 30 L";why="Pour un point d'eau éloigné du ballon principal (cuisine, lave-mains).";}
   else if(a.type==="thermo"){
     title="Chauffe-eau thermodynamique (CET)";why="Une petite PAC chauffe l'eau : 2 à 3 fois moins de consommation qu'un électrique classique.";
     cap={p12:"150 à 200 L",p34:"200 à 250 L",p5:"270 L et plus"}[a.pers];
     if(a.local==="grand") notes.push("Local non chauffé suffisant : modèle sur air ambiant.");
     else if(a.local==="petit") notes.push("Petit local : modèle sur air extérieur avec gaines (vérifier les longueurs maxi).");
     else warns.push("Sans local adapté, prévoir un modèle split (unité extérieure) ou rester sur un électrique classique.");
     prod.push("Gaines isolées et grilles si raccordement sur l'extérieur");
   } else {
     title="Chauffe-eau électrique "+(a.eau==="oui"?"à résistance stéatite":"à résistance blindée ou stéatite");
     why=a.eau==="oui"?"Eau calcaire : la résistance stéatite, sous fourreau, s'entartre moins et se change sans vidanger.":"La résistance blindée suffit en eau douce ; la stéatite dure plus longtemps.";
   }
   if(a.place==="hori"&&a.place!=="evier") prod.push("Modèle horizontal (vérifier le sens de raccordement)");
   if(a.place==="sol") prod.push("Modèle sur socle");
   if(a.eau==="oui"&&a.place!=="evier") prod.push("Anode ACI (sans entretien) recommandée");
   if(a.hc==="oui"&&a.place!=="evier"&&a.type!=="thermo") prod.push("Contacteur jour/nuit heures creuses");
   if(a.hc==="oui"&&a.type==="thermo"&&a.place!=="evier") notes.push("Thermodynamique : alimentation permanente (pas de contacteur jour/nuit) ; la programmation heures creuses se fait dans l'appareil ou par son entrée signal HC (voir notice).");
   if(a.role==="appoint"){title="Ballon d'eau chaude d'appoint";why="Petit ballon placé près du point d'eau éloigné (cuisine, lave-mains, atelier) : l'eau chaude arrive tout de suite sans attendre celle du ballon principal.";cap="10 à 30 L (15 L pour un évier, 10 L pour un lave-mains, 30 L pour un petit studio)";prod.push("Modèle sous évier ou sur évier selon la place","Groupe de sécurité adapté aux petits chauffe-eau (sous évier)");notes.push("Le ballon d'appoint est raccordé sur l'eau froide ; le ballon principal ne l'alimente pas.");}
   if(a.projet==="neuf"){
     notes.push("Création : tout est à prévoir — circuit électrique dédié, arrivée d'eau froide, départ d'eau chaude, évacuation du groupe de sécurité vers les eaux usées.");
     if(a.place!=="evier") warns.push("Construction neuve (RE2020) : la production d'eau chaude fait partie de l'étude thermique. Vérifier le type prévu (souvent thermodynamique) avant de vendre.");
   } else if(a.place!=="evier"){
     notes.push("Remplacement : relever le diamètre, la hauteur et l'entraxe des raccords de l'ancien ballon. Groupe de sécurité neuf à chaque remplacement. Vérifier que le circuit existant est bien en 2,5 mm² / 20 A.");
     if(a.type==="thermo") notes.push("Passage d'un électrique à un thermodynamique : le CET est plus haut et plus lourd, il lui faut un local adapté et une évacuation des condensats.");
   }
   return {title,why,
    kv:[["Capacité conseillée",cap],["Alimentation",a.place==="evier"?"Prise ou circuit selon puissance":"Circuit dédié 2,5 mm² / 20 A"],["Pilotage",a.type==="thermo"&&a.place!=="evier"?"Alimentation permanente"+(a.hc==="oui"?" (HC programmées dans l'appareil)":""):a.hc==="oui"?"Heures creuses (contacteur)":"Permanent"]],
    prod,
    elec:["Circuit dédié 2,5 mm² + disjoncteur 20 A (chauffe-eau non instantané, monophasé)",a.type==="thermo"&&a.place!=="evier"?"Thermodynamique : alimentation permanente, sans contacteur jour/nuit (signal HC éventuel sur l'entrée prévue, voir notice)":"Contacteur heures creuses ; son circuit de commande (asservissement tarifaire) : 1,5 mm² + disjoncteur 2 A","Différentiel 30 mA","Côté plomberie : groupe de sécurité obligatoire, réducteur de pression au-delà de 3 bar"],
    notes,warns};
  },
  problems:[
   {t:"Plus d'eau chaude du tout",tags:["Ne fonctionne pas"],ask:["Le contacteur heures creuses est-il sur Auto ?","Le disjoncteur du chauffe-eau est-il enclenché ?","Depuis quand ? Après une coupure ?"],
    causes:[["Contacteur sur Arrêt ou HS","Passer en marche forcée","Remettre sur Auto ; remplacer le contacteur s'il ne colle plus"],["Sécurité thermique déclenchée","Bouton de réarmement sur le thermostat","Réarmer (hors tension) ; si ça recommence, thermostat à changer"],["Résistance HS","Test de continuité au multimètre","Résistance de remplacement (même référence, même type)"],["Thermostat HS","Pas de coupure/fermeture au réglage","Thermostat de remplacement"]],prod:["Contacteur jour/nuit","Thermostat","Résistance + joint"]},
   {t:"L'eau est tiède",tags:["Performance"],ask:["Le problème arrive-t-il en fin de douche (ballon vide) ?","Le thermostat a-t-il été réglé ?","L'eau est-elle calcaire ?"],
    causes:[["Thermostat réglé trop bas","Réglage","Remonter à 55–60 °C"],["Entartrage","Eau calcaire, ballon ancien","Détartrage, résistance stéatite"],["Résistance triphasée partiellement HS","Mesure de chaque élément","Remplacer la résistance"],["Ballon trop petit","Comparer la capacité au foyer","Ballon plus grand"],["Mitigeur ou robinet qui mélange","Eau froide qui passe dans l'eau chaude","Cartouche de mitigeur, clapet anti-retour"]],prod:["Résistance stéatite","Thermostat","Produit détartrant"]},
   {t:"Le chauffe-eau fait sauter le différentiel",tags:["Disjoncte"],ask:["Au moment du passage en heures creuses ?","Différentiel ou disjoncteur ?"],
    causes:[["Résistance en fuite à la masse","Contrôle d'isolement","Remplacer la résistance (et le joint)"],["Humidité dans le capot","Traces d'eau, fuite","Réparer la fuite, sécher, joint neuf"]],prod:["Résistance + joint","Contrôleur d'isolement (prêt / vente)"]},
   {t:"Le groupe de sécurité goutte",tags:["Eau / fuite"],ask:["Quelques gouttes pendant la chauffe ou un écoulement continu ?","Pression de l'eau du réseau ?"],
    causes:[["Dilatation normale","Gouttes uniquement pendant la chauffe","Normal ; raccorder à un siphon"],["Pression du réseau trop forte","Plus de 3 bar","Réducteur de pression"],["Groupe de sécurité entartré","Écoulement continu","Manœuvrer la soupape chaque mois ; remplacer le groupe"]],prod:["Groupe de sécurité","Réducteur de pression","Siphon de groupe"]},
   {t:"Bruit, sifflement, crépitement",tags:["Bruit"],ask:["Pendant la chauffe ?","Eau calcaire ?"],
    causes:[["Calcaire sur la résistance","Crépitement pendant la chauffe","Détartrage, résistance stéatite"]],prod:["Résistance stéatite","Anode"]},
   {t:"Eau qui sent mauvais ou colorée",tags:["Eau / fuite"],ask:["Odeur d'œuf pourri ?","Eau rouille ?","Anode ACI : voyant vert ou rouge ?"],
    causes:[["Anode magnésium usée","Ballon ancien jamais entretenu","Remplacer l'anode"],["Anode ACI non alimentée","Chauffe-eau coupé longtemps, voyant rouge","Laisser l'ACI sous tension en permanence"],["Corrosion de la cuve","Eau rouille","Remplacement du chauffe-eau"]],prod:["Anode magnésium","Anode ACI"]},
   {t:"Chauffe-eau thermodynamique peu efficace ou en défaut",tags:["Performance","Code erreur"],ask:["Code erreur affiché ?","Température du local ?","Filtre à air nettoyé quand ?"],
    causes:[["Filtre à air encrassé","Filtre","Nettoyer le filtre"],["Local trop froid ou trop petit","Température < limite de la notice","Raccordement en gaines, appoint électrique"],["Évacuation des condensats bouchée","Eau autour de l'appareil","Déboucher l'évacuation"]],prod:["Filtre","Gaines isolées"]}
  ]
 },

 vmc: {
  name: "VMC",
  questions:[
   {id:"log",q:"Type de logement ?",opts:[["maison","Maison"],["appart","Appartement"]]},
   {id:"projet",q:"Projet ?",opts:[["neuf","Construction neuve"],["renov","Rénovation / remplacement"]]},
   {id:"obj",q:"Priorité du client ?",opts:[["prix","Prix"],["eco","Économies de chauffage"],["air","Qualité d'air maximale"]]},
   {id:"humides",q:"Pièces humides ?",opts:[["p3","Cuisine + 1 SdB + 1 WC"],["p4","Cuisine + 1 SdB + 2 WC"],["p5","Cuisine + 2 SdB + WC"]]},
   {id:"combles",q:"Combles accessibles ?",opts:[["oui","Oui"],["non","Non"]]},
   {id:"pp",q:"Pièces principales (séjour + chambres) ?",opts:[["1","1"],["2","2"],["3","3"],["4","4"],["5","5"],["6","6 et +"]]}
  ],
  example:{log:"maison",projet:"renov",obj:"eco",humides:"p4",combles:"oui",pp:"4"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.obj==="air"&&a.log==="maison"&&a.combles==="oui"){title="VMC double flux";why="Insuffle de l'air neuf filtré et récupère la chaleur de l'air extrait grâce à l'échangeur.";prod.push("Échangeur haut rendement, by-pass été","Gaines isolées, bouches d'insufflation dans les pièces de vie");notes.push("Demande un logement étanche à l'air ; filtres à changer 1 à 2 fois par an.");}
   else if(a.obj==="prix"){title="VMC simple flux autoréglable";why="Débit constant, la solution la plus simple et la moins chère.";}
   else {title=a.projet==="neuf"||a.obj==="eco"?"VMC simple flux hygroréglable B":"VMC simple flux hygroréglable A";why="Les débits s'adaptent à l'humidité : moins d'air chaud perdu, donc des économies de chauffage.";if(title.endsWith("B"))notes.push("Hygro B : entrées d'air hygroréglables aussi dans les pièces sèches.");}
   if(a.obj==="air"&&a.log==="appart") warns.push("Double flux en appartement : souvent difficile (place, rejets). L'hygro B est le bon compromis.");
   if(a.combles==="non") notes.push("Sans combles accessibles : groupe compact en placard ou faux plafond, vérifier l'accès pour l'entretien.");
   const b={p3:"Cuisine + 1 SdB + 1 WC",p4:"Cuisine + 1 SdB + 2 WC",p5:"Cuisine + 2 SdB + 1 WC"}[a.humides];
   prod.push("Kit complet (groupe + bouches + gaines) adapté à : "+b);
   return {title,why,
    kv:(()=>{const i=Math.min(6,Math.max(1,+a.pp||3))-1;return [["Bouches d'extraction",b],["Cuisine (pointe)",[75,90,105,120,135,135][i]+" m³/h"],["Salle de bains",[15,15,30,30,30,30][i]+" m³/h"],["WC unique",[15,15,15,30,30,30][i]+" m³/h"],["Débit total mini",[35,60,75,90,105,120][i]+" m³/h"]];})(),
    prod,
    elec:["Débits réglementaires : arrêté du 24 mars 1982 (selon le nombre de pièces principales)","Hotte motorisée jamais raccordée à la VMC","Circuit spécialisé 1,5 mm² + disjoncteur 2 A (jusqu'à 16 A si la notice le demande)","Commande grande vitesse en cuisine (interrupteur ou cordelette)","La VMC tourne en permanence : pas d'interrupteur d'arrêt","Différentiel 30 mA","Parafoudre recommandé par la norme 2024 pour les circuits alimentés en permanence"],
    notes,warns};
  },
  problems:[
   {t:"La VMC ne tourne plus",tags:["Ne fonctionne pas"],ask:["Le disjoncteur 2 A est-il enclenché ?","Bruit de bourdonnement sans rotation ?","Âge de l'appareil ?"],
    causes:[["Disjoncteur 2 A déclenché","Tableau","Réenclencher ; s'il ressaute, moteur en défaut"],["Condensateur de démarrage HS","Le moteur bourdonne sans tourner","Condensateur de même valeur (µF)"],["Moteur grillé","Aucun bruit, tension présente","Groupe VMC de remplacement"]],prod:["Groupe VMC","Condensateur"]},
   {t:"La VMC est bruyante",tags:["Bruit"],ask:["Bruit dans les combles ou aux bouches ?","Sifflement ou vibration ?"],
    causes:[["Caisson posé directement sur le plancher","Vibrations","Suspente ou plots anti-vibratiles"],["Bouches encrassées","Sifflement","Nettoyage des bouches"],["Gaines écrasées ou non isolées","Gaine pliée","Gaine isolée neuve, tracé tendu"],["Roulements du moteur usés","Bruit de frottement","Remplacement du groupe"]],prod:["Gaine isolée","Bouches","Suspentes / plots"]},
   {t:"Humidité, condensation, moisissures",tags:["Performance","Eau / fuite"],ask:["La VMC tourne-t-elle en permanence ?","Les entrées d'air des fenêtres sont-elles bouchées ?","Les portes ont-elles un espace sous elles (détalonnage) ?"],
    causes:[["VMC coupée par l'occupant","Interrupteur ajouté","Supprimer l'interrupteur d'arrêt"],["Entrées d'air bouchées","Fenêtres, mortaises","Déboucher ou poser des entrées d'air"],["Bouches encrassées","Graisse, poussière","Nettoyer ou remplacer les bouches"],["Portes non détalonnées","Pas de passage d'air","Détalonner les portes (≈ 1 cm)"]],prod:["Entrées d'air","Bouches hygroréglables","Absorbeur d'humidité (dépannage)"]},
   {t:"Mauvaises odeurs ou refoulement",tags:["Performance"],ask:["Odeur dans quelle pièce ?","Par vent fort ?"],
    causes:[["Gaine percée ou déboîtée dans les combles","Inspection des gaines","Gaine et colliers neufs"],["Sortie de toit mal placée ou sans clapet","Refoulement par vent","Chapeau de toiture, clapet anti-retour"]],prod:["Sortie de toiture","Clapet anti-retour","Colliers"]},
   {t:"Double flux : air soufflé froid",tags:["Performance"],ask:["Quand les filtres ont-ils été changés ?","Le by-pass est-il en mode été ?"],
    causes:[["Filtres encrassés","Filtres","Remplacer les filtres"],["By-pass bloqué ouvert","Menu, saison","Repasser en mode hiver / auto"],["Échangeur givré","Grand froid","Vérifier la fonction antigel (préchauffage)"]],prod:["Filtres de rechange","Batterie de préchauffage"]}
  ]
 },

 pv: {
  name: "Photovoltaïque",
  questions:[
   {id:"obj",q:"Objectif ?",opts:[["auto","Autoconsommation + vente du surplus"],["totale","Autoconsommation totale (sans vente)"],["kit","Petit kit à brancher (plug & play)"],["revente","Revente totale (> 9 kWc)"]]},
   {id:"conso",q:"Consommation annuelle ?",opts:[["c1","< 4 000 kWh"],["c2","4 000 à 8 000 kWh"],["c3","> 8 000 kWh"]]},
   {id:"toit",q:"Support de pose ?",opts:[["tuile","Tuiles"],["ardoise","Ardoises"],["bac","Bac acier / fibro-ciment"],["plat","Toit terrasse"],["sol","Au sol, abri, carport"]]},
   {id:"orient",q:"Orientation ?",opts:[["sud","Sud, sud-est, sud-ouest"],["eo","Est-ouest"],["nord","Nord"]]},
   {id:"ombre",q:"Ombrages ?",opts:[["non","Aucun"],["part","Partiels (cheminée, arbre)"],["fort","Importants"]]},
   {id:"pilot",q:"Usage à piloter en journée ?",opts:[["ecs","Chauffe-eau électrique"],["ve","Véhicule électrique"],["pac","PAC / clim"],["aucun","Aucun"]]},
   {id:"batt",q:"Batterie souhaitée ?",opts:[["non","Non"],["oui","Oui"]]},
   {id:"compteur",q:"Compteur ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]}
  ],
  example:{obj:"auto",conso:"c2",toit:"tuile",orient:"sud",ombre:"part",pilot:"ecs",batt:"non",compteur:"mono"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[]; let kwc;
   const kit=a.obj==="kit";
   if(kit){title="Kit solaire plug & play";why="1 ou 2 panneaux avec micro-onduleur, raccordés sur un circuit dédié : pour effacer la consommation de fond de la maison (box, frigo, veilles) sans gros chantier.";kwc="0,4 à 0,8 kWc";
     notes.push("Déclaration CACSI à Enedis obligatoire quelle que soit la puissance (gratuite, en ligne).");
     warns.push("La NF C 15-100 n'admet pas le branchement d'un générateur sur une prise de courant ordinaire : prévoir un circuit dédié avec un socle adapté, et un kit conforme à la NF EN 50549-1.");}
   else{
     kwc=a.obj==="revente"?"au-delà de 9 kWc, selon la toiture":{c1:"≈ 3 kWc",c2:"≈ 4,5 à 6 kWc",c3:"≈ 6 à 9 kWc"}[a.conso];
     const micro=a.ombre!=="non"||a.orient==="eo";
     title=micro?"Installation avec micro-onduleurs (ou optimiseurs)":a.batt==="oui"?"Installation avec onduleur hybride + batterie":"Installation avec onduleur central (string)";
     why=micro?"Avec des ombrages ou deux orientations, chaque panneau produit indépendamment : un panneau à l'ombre ne fait pas chuter les autres.":a.batt==="oui"?"L'onduleur hybride gère panneaux et batterie dans un seul appareil : le surplus de midi est stocké pour le soir.":"Toit dégagé et bien orienté : l'onduleur central est la solution la plus économique.";
     if(micro) prod.push("Micro-onduleurs (ou onduleur + optimiseurs)"); else prod.push(a.batt==="oui"?"Onduleur hybride + coffret DC":"Onduleur string + coffret DC (sectionneur, parafoudre DC)");
     if(a.batt==="oui") prod.push("Batterie lithium LFP compatible avec l'onduleur (capacité ≈ consommation du soir)");
     prod.push(a.pilot==="ecs"?"Routeur solaire ou gestionnaire d'énergie (EMS) pour le chauffe-eau":a.pilot==="ve"?"Borne de recharge pilotable sur la production solaire":a.pilot==="pac"?"Gestionnaire d'énergie (EMS) pilotant la PAC":"Gestionnaire d'énergie (EMS) : 2 usages pilotés exigés pour la TVA à 5,5 %");
     if(a.compteur==="mono"&&a.conso==="c3") warns.push("En monophasé, la puissance d'injection est limitée (environ 6 kVA) : au-delà, le triphasé est généralement exigé. À vérifier auprès d'Enedis.");
     if(a.obj==="revente") warns.push("Depuis le 5 juin 2026, la revente totale n'est plus ouverte aux installations de 9 kWc ou moins.");
     notes.push("Depuis le 5 juin 2026 : surplus racheté 1,1 c€/kWh HT (contrat EDF OA 20 ans, indexé 2 %/an) et plus de prime à l'autoconsommation. Le kWh consommé sur place vaut 10 à 20 fois plus que le kWh revendu : tout se joue sur l'autoconsommation.");
     notes.push("TVA 5,5 % si ≤ 9 kWc, modules bas carbone éligibles, gestionnaire d'énergie pilotant au moins 2 usages, pas de batterie facturée dans le même lot et pose par un installateur qualifié ; sinon 20 %.");
     notes.push(a.obj==="totale"?"Démarches : déclaration préalable en mairie, convention CACSI (Enedis), attestation de conformité.":"Démarches : déclaration préalable en mairie, demande de raccordement Enedis, attestation Consuel, contrat d'achat EDF OA.");
   }
   if(a.orient==="nord") warns.push("Toit orienté nord : production faible, installation déconseillée (chercher un autre pan, un abri, le sol).");
   if(a.ombre==="fort") warns.push("Ombrages importants : faire une étude d'ombrage avant tout chiffrage.");
   const nbp=kit?1:Math.ceil((a.obj==="revente"?12:{c1:3,c2:5,c3:7.5}[a.conso]||3)/0.5);
   if(a.toit==="bac") warns.push("Bac acier : vérifier l'épaisseur de la tôle et l'entraxe des pannes (fixations spécifiques, vis autoperceuses + joint EPDM).");
   if(a.toit==="plat") notes.push("Toit terrasse : supports lestés inclinés 10 à 15°, vérifier la charge admissible et l'étanchéité (pas de perçage).");
   const fix={tuile:"Crochets de toit réglables + rails",ardoise:"Crochets ardoise + plaques d'étanchéité",bac:"Brides / pontets bac acier",plat:"Supports lestés inclinés",sol:"Structure au sol ou carport"}[a.toit];
   return {title,why,
    n:nbp,
    kv:[["Puissance conseillée",kwc],...(kit?[]:[["Panneaux (repère 500 Wc)",`≈ ${nbp} panneaux`]]),["Production attendue",kit?"≈ 450 à 900 kWh/an":"≈ 1 100 à 1 250 kWh par kWc et par an (Deux-Sèvres, plein sud)"],["Fixation",fix||"Selon support"],["Orientation",{sud:"Favorable",eo:"Correcte (production étalée)",nord:"Défavorable"}[a.orient]],["Raccordement",a.compteur==="tri"?"Triphasé":"Monophasé"]],
    prod,
    elec:["Côté DC : câble solaire H1Z2Z2-K 4 ou 6 mm², connecteurs MC4 de même marque et même modèle des deux côtés","Coffret DC : interrupteur-sectionneur + parafoudre DC (sauf micro-onduleurs : câblage DC limité aux panneaux)","Coffret AC : disjoncteur + différentiel (type selon la notice de l'onduleur) + parafoudre AC si exigé","Liaison équipotentielle des structures (cuivre vert-jaune 6 mm² minimum)","Étiquetage photovoltaïque (coffrets, tableau, compteur)","Référentiels : NF C 15-100 et guide UTE C 15-712-1 (XP C 15-712-3 avec batterie)"],
    notes,warns};
  },
  problems:[
   {t:"Production nulle",tags:["Ne fonctionne pas"],ask:["L'onduleur est-il allumé, quel voyant ?","Le disjoncteur AC du coffret est-il enclenché ?","Le sectionneur DC est-il fermé ?"],
    causes:[["Disjoncteur AC déclenché","Coffret AC","Réenclencher ; s'il ressaute, contrôle par l'installateur"],["Sectionneur DC ouvert","Coffret DC","Refermer le sectionneur"],["Tension réseau hors limites","Code onduleur « grid »","Attendre ; si répété, voir « L'onduleur se coupe »"],["Onduleur HS","Écran éteint, tout est alimenté","SAV fabricant (garantie)"]],prod:["Disjoncteur AC","Interrupteur-sectionneur DC"]},
   {t:"Défaut d'isolement (souvent le matin)",tags:["Code erreur","Eau / fuite"],ask:["Le défaut disparaît-il dans la journée ?","Connecteurs ou câbles visibles abîmés ?"],
    causes:[["Humidité dans un connecteur MC4","Défaut le matin, disparaît quand ça sèche","Connecteurs neufs de même marque, sertis correctement"],["Connecteurs de marques différentes","MC4 « compatibles » mélangés","Remplacer par une paire identique (même fabricant, même modèle)"],["Câble abîmé (rongeur, frottement)","Inspection sous les panneaux","Remplacer le tronçon, protéger le câble"]],prod:["Connecteurs MC4 (même marque)","Câble solaire H1Z2Z2-K","Pince à sertir MC4"]},
   {t:"Production plus faible que prévu",tags:["Performance"],ask:["Monitoring : un panneau produit-il moins que les autres ?","Ombre nouvelle (arbre qui a poussé) ?","Panneaux sales ?"],
    causes:[["Ombrage","Comparer les heures de production","Élagage, optimiseurs ou micro-onduleurs"],["Encrassement","Poussière, mousse, fientes","Nettoyage à l'eau claire"],["Micro-onduleur ou panneau HS","Monitoring panneau par panneau","Remplacement sous garantie"],["Onduleur bridé (écrêtage)","Courbe plate à midi","Normal si onduleur sous-dimensionné volontairement ; sinon vérifier la limitation d'injection"]],prod:["Micro-onduleur de remplacement","Optimiseur"]},
   {t:"L'onduleur se coupe aux heures ensoleillées",tags:["Performance","Code erreur"],ask:["Vers midi, quand il fait beau ?","Code surtension réseau ?"],
    causes:[["Tension du réseau trop haute","Code surtension, plusieurs voisins équipés","Vérifier la section du câble AC (chute de tension), contacter Enedis"],["Câble AC sous-dimensionné","Longueur onduleur-tableau","Section supérieure"]],prod:["Câble AC de section supérieure"]},
   {t:"Le différentiel du circuit PV déclenche",tags:["Disjoncte","Code erreur"],ask:["Quel type de différentiel (AC, A, F, B) ?","Déclenche-t-il par temps humide ?"],
    causes:[["Type de différentiel inadapté","Différentiel AC sur un onduleur qui demande A ou B","Mettre le type exigé par la notice de l'onduleur"],["Courant de fuite cumulé","Plusieurs micro-onduleurs sur un 30 mA","Respecter le nombre maximal par circuit (notice), répartir"],["Défaut d'isolement côté DC","Code isolement sur l'onduleur","Voir « Défaut d'isolement »"]],prod:["Interrupteur différentiel type A ou B","Disjoncteur différentiel"]},
   {t:"La batterie ne se charge pas ou se vide la nuit",tags:["Performance","Ne fonctionne pas"],ask:["Mode de fonctionnement réglé (autoconsommation, secours) ?","Température du local ?"],
    causes:[["Mode mal réglé","Priorité injection ou charge réseau","Repasser en mode autoconsommation"],["Local trop froid ou trop chaud","Garage non isolé","Batterie LFP : charge limitée sous 0 °C, déplacer ou isoler"],["Tore de mesure mal posé","Mesure inversée, flux incohérents","Repositionner la sonde (sens de la flèche vers le réseau)"]],prod:["Tore / compteur de mesure","Câble de communication batterie"]},
   {t:"Le routeur ne chauffe pas le chauffe-eau",tags:["Ne fonctionne pas","Performance"],ask:["Le contacteur heures creuses est-il en position auto ?","Le thermostat du ballon est-il déjà satisfait ?"],
    causes:[["Sonde de courant mal placée","Mesure sur le mauvais câble ou à l'envers","Placer la pince sur la phase générale, flèche dans le bon sens"],["Ballon déjà chaud","Thermostat ouvert","Normal : le routeur ne peut rien envoyer"],["Contacteur J/N forcé en arrêt","Position 0","Mettre en auto ; vérifier le câblage routeur / contacteur"]],prod:["Routeur solaire","Pince ampèremétrique de mesure","Contacteur jour/nuit"]},
   {t:"Le monitoring ne remonte plus",tags:["Ne fonctionne pas"],ask:["La box internet a-t-elle changé ?","La passerelle est-elle allumée ?"],
    causes:[["Wi-Fi modifié","Nouvelle box ou nouveau mot de passe","Reconfigurer la passerelle"],["Passerelle débranchée","Prise, CPL","Rebrancher, câble Ethernet"]],prod:["Adaptateur CPL"]}
  ]
 },

 onduleur: {
  name: "Onduleurs",
  questions:[
   {id:"usage",q:"Type d'installation ?",opts:[["solaire","Raccordée au réseau"],["isole","Site isolé (sans réseau)"]]},
   {id:"projet",q:"Projet ?",opts:[["neuf","Nouvelle installation"],["remp","Remplacement d'un onduleur"],["ajout","Ajout d'une batterie"]]},
   {id:"kwc",q:"Puissance des panneaux ?",opts:[["k3","≤ 3 kWc"],["k6","3 à 6 kWc"],["k9","6 à 9 kWc"],["k36","> 9 kWc"]]},
   {id:"pans",q:"Nombre de pans de toit ?",opts:[["1","Un seul"],["2","Deux (est-ouest…)"],["3","Trois ou plus"]]},
   {id:"ombre",q:"Ombrages ?",opts:[["non","Aucun"],["part","Partiels (cheminée, arbre)"],["fort","Importants"]]},
   {id:"batt",q:"Batterie ?",opts:[["non","Non"],["plus","Peut-être plus tard"],["oui","Oui, maintenant"]]},
   {id:"compteur",q:"Compteur ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]},
  ],
  example:{usage:"solaire",projet:"neuf",kwc:"k6",pans:"2",ombre:"part",batt:"plus",compteur:"mono"},
  rec(a){
   let title,why,kv=[],prod=[],elec=[],notes=[],warns=[];
   const kw={k3:"≈ 3 kVA",k6:"3,6 à 6 kVA",k9:"6 à 9 kVA",k36:"> 9 kVA"}[a.kwc]||"selon panneaux";
   if(a.usage==="isole"){
    title="Onduleur-chargeur autonome (site isolé) avec régulateur MPPT et batterie";
    why="Sans réseau, c'est l'onduleur qui fabrique le 230 V à partir de la batterie : il charge la batterie avec les panneaux (régulateur MPPT) et, souvent, avec un groupe électrogène d'appoint.";
    kv=[["Puissance onduleur","selon la plus forte charge simultanée (souvent 3 à 5 kVA)"],["Tension batterie","48 V conseillé (24 V pour les petits sites)"],["Batterie","Lithium LFP : 2 à 3 jours d'autonomie visés"],["Appoint","Groupe électrogène sur l'entrée AC du chargeur"]];
    prod=["Onduleur-chargeur sinus pur avec régulateur MPPT intégré (ou régulateur séparé)","Batterie LFP 48 V + système de gestion (BMS) communicant","Coffret batterie : fusible ou disjoncteur DC à fort pouvoir de coupure","Groupe électrogène (option)"];
    elec=["Câbles batterie de grosse section (souvent 35 à 70 mm²), les plus courts possible","Coffret DC panneaux : sectionneur + parafoudre DC","Distribution AC comme un tableau classique (différentiel 30 mA, schéma de liaison à la terre à définir)","Référentiels : NF C 15-100 et guide UTE C 15-712-2 (installations non raccordées au réseau)"];
    notes=["Faire le bilan des consommations jour par jour (W × heures) : c'est lui qui fixe la batterie, puis les panneaux."];
    warns=["Pas de raccordement Enedis, donc pas de vente du surplus.","Courants batterie très élevés : protection DC dimensionnée au plus près de la batterie."];
    return {title,why,kv,prod,elec,notes,warns};
   }
   const battNow=a.batt==="oui"||a.projet==="ajout",battLater=a.batt==="plus";
   let type;
   if(a.projet==="ajout") type="ac";
   else if(a.ombre==="fort"||a.pans==="3") type=battNow||battLater?"microac":"micro";
   else if(battNow||battLater) type="hyb";
   else if(a.ombre==="part") type=a.kwc==="k3"?"micro":"opti";
   else type="string";
   const D={
    string:["Onduleur string (central)","Toit dégagé : un seul onduleur pour toute l'installation, la solution la plus économique et la plus simple à maintenir."],
    opti:["Onduleur string + optimiseurs sur les panneaux ombragés","L'ombre partielle ne pénalise plus toute la chaîne : on n'optimise que les panneaux concernés et on garde un onduleur central."],
    micro:["Micro-onduleurs","Chaque panneau a son propre onduleur : idéal avec de l'ombre ou plusieurs pans, et pas de haute tension continue dans la maison."],
    microac:["Micro-onduleurs + batterie couplée en AC","Avec beaucoup d'ombre ou de pans, les micro-onduleurs restent le meilleur choix ; la batterie s'ajoute côté alternatif avec son propre convertisseur."],
    hyb:["Onduleur hybride (prêt pour la batterie)","Il gère les panneaux et la batterie dans un seul appareil : la batterie se branche maintenant ou plus tard, sans changer d'onduleur."],
    ac:["Batterie couplée en AC (avec son propre onduleur)","Elle s'ajoute à n'importe quelle installation existante, sans toucher aux panneaux ni à l'onduleur en place."]
   }[type];
   title=D[0];why=D[1];
   kv=[["Puissance onduleur",kw+" (ratio panneaux / onduleur 1,0 à 1,2)"],["Entrées MPPT",a.pans==="1"?"1 suffit":a.pans==="2"?"2 (une par pan)":"Micro-onduleurs ou 3 MPPT"],["Raccordement",a.compteur==="tri"?"Triphasé":"Monophasé"],["Batterie",battNow?"Oui":battLater?"Prévue plus tard":"Non"]];
   const P={string:["Onduleur string mono ou triphasé","Coffret DC (sectionneur + parafoudre) et coffret AC"],opti:["Onduleur string compatible optimiseurs (même marque)","Optimiseurs (1 par panneau ombragé, ou tous les panneaux selon la marque)","Coffret DC et coffret AC"],micro:["Micro-onduleurs (1, 2 ou 4 panneaux par micro selon modèle)","Câble de bus AC + bouchons, passerelle de supervision","Coffret AC"],microac:["Micro-onduleurs + passerelle","Batterie AC couplée (convertisseur intégré) + compteur ou tore de mesure","Coffret AC"],hyb:["Onduleur hybride mono ou triphasé","Batterie LFP compatible avec l'onduleur (même marque le plus souvent)"+(battNow?"":" — plus tard"),"Compteur ou tore de mesure au tableau","Coffret DC et coffret AC"],ac:["Batterie AC couplée avec son convertisseur","Compteur ou tore de mesure sur l'arrivée générale","Coffret AC + disjoncteur dédié au tableau"]}[type];
   prod=P;
   elec=["Différentiel 30 mA du type exigé par la notice (A le plus souvent, B si demandé)","Disjoncteur dédié au tableau selon le courant de sortie maximal","Câble AC dimensionné pour ≤ 1 % de chute de tension",...(type==="micro"||type==="microac"||type==="ac"?[]:["Côté DC : câble H1Z2Z2-K, MC4 identiques, sectionneur + parafoudre DC"]),"Découplage conforme NF EN 50549-1 (vérifier sur la fiche)"];
   if(type==="string"||type==="opti"||type==="hyb") notes.push("Vérifier la tension de chaîne au froid : Voc × nombre de panneaux × correction (≈ +9 % à −10 °C) doit rester sous la tension maximale de l'onduleur, et la Vmp d'été dans la plage MPPT (calculateur dans la formation photovoltaïque).");
   if(a.projet==="remp") notes.push("Remplacement : relever la puissance, les chaînes (nombre de panneaux, Voc), mono ou tri et la supervision. Garder la même puissance de sortie évite de modifier le contrat de raccordement.");
   if(a.projet==="ajout") notes.push("Si l'onduleur en place est hybride, la batterie se branche directement côté DC (même marque) : plus efficace qu'un couplage AC.");
   if(battNow) notes.push("TVA : une batterie facturée dans le même lot que des panneaux fait passer l'ensemble à 20 %.");
   if(a.compteur==="mono"&&(a.kwc==="k9"||a.kwc==="k36")) warns.push("Au-delà d'environ 6 kVA, le triphasé est en général exigé par Enedis : à vérifier avant de choisir un onduleur monophasé.");
   if(a.kwc==="k36") notes.push("Au-delà de 9 kWc : pas de TVA à 5,5 %, et étude de raccordement Enedis plus poussée.");
   return {title,why,kv,prod,elec,notes,warns};
  },
  problems:[
   {t:"Code défaut d'isolement (Riso)",tags:["Code erreur","Eau / fuite"],ask:["Le matin seulement ?","Connecteurs MC4 de marques différentes ?"],causes:[["Humidité dans un connecteur","Disparaît quand ça sèche","Connecteurs neufs identiques, bien sertis"],["Câble DC abîmé","Inspection sous les panneaux","Remplacer le tronçon"]],prod:["Connecteurs MC4 (même marque)","Câble solaire H1Z2Z2-K"]},
   {t:"Code surtension réseau (Grid overvoltage)",tags:["Code erreur","Performance"],ask:["Aux heures ensoleillées ?","Longueur et section du câble AC ?"],causes:[["Câble AC trop fin ou trop long","Chute de tension > 1 %","Section supérieure"],["Tension du quartier haute","Plusieurs voisins équipés","Signaler à Enedis"]],prod:["Câble AC de section supérieure"]},
   {t:"Onduleur éteint, écran noir",tags:["Ne fonctionne pas"],ask:["Disjoncteur AC enclenché ?","Sectionneur DC fermé ?","Il fait jour ?"],causes:[["Pas d'alimentation AC","Disjoncteur du coffret ou du tableau","Réenclencher"],["Pas de DC","Sectionneur ouvert, nuit","Refermer, attendre le jour"],["Onduleur HS","Tout est alimenté","Garantie fabricant (souvent 10 à 12 ans)"]],prod:["Onduleur de remplacement"]},
   {t:"Ventilateur bruyant ou onduleur qui chauffe",tags:["Bruit","Performance"],ask:["Local fermé, combles, plein soleil ?"],causes:[["Local trop chaud","Combles non ventilés","Déplacer ou ventiler : l'onduleur réduit sa puissance quand il chauffe"],["Ventilateur encrassé","Poussière","Nettoyage, SAV"]],prod:[]}
   
  ]
 },

 prot: {
  name: "Protections & tableau",
  questions:[
   {id:"circ",q:"Quel circuit protéger ?",opts:[["ecl","Éclairage"],["prises","Prises"],["plaque","Plaque de cuisson"],["ll","Lave-linge"],["four","Four / lave-vaisselle"],["ce","Chauffe-eau"],["vmc","VMC"],["rad","Radiateurs"],["plancher","Plancher chauffant élec."],["volets","Volets roulants"],["congel","Congélateur"],["pac","PAC / clim"],["irve","Prise de recharge VE"],["ext","Circuit extérieur"]]},
   {id:"long",q:"Longueur du câble ?",opts:[["court","Moins de 30 m"],["long","Plus de 30 m"]]},
   {id:"neuf",q:"Le circuit existe déjà ?",opts:[["neuf","Circuit neuf"],["exist","Existant (remplacement)"]]}
  ],
  example:{circ:"plaque",long:"court",neuf:"neuf"},
  rec(a){
   const T={
    ecl:["1,5 mm²","16 A (10 A possible)","C","AC ou A","8 points lumineux maximum par circuit ; au moins 2 circuits d'éclairage dans un logement de plus de 35 m²"],
    prises:["1,5 mm² ou 2,5 mm²","16 A (1,5 mm²) / 20 A (2,5 mm²)","C","AC ou A","8 prises maximum en 1,5 mm² / 16 A ; 12 prises maximum en 2,5 mm² / 20 A. Cuisine : circuit dédié de 6 prises maximum en 2,5 mm² / 20 A"],
    plaque:["6 mm²","32 A","C","A (obligatoire)","Circuit spécialisé, sortie de câble 32 A"],
    ll:["2,5 mm²","20 A","C","A (obligatoire)","Circuit spécialisé, prise 16 A dédiée"],
    four:["2,5 mm²","20 A","C","AC ou A","Circuit spécialisé, un par appareil"],
    ce:["2,5 mm²","20 A","C","AC ou A","Circuit spécialisé + circuit de commande du contacteur 1,5 mm² / 2 A"],
    vmc:["1,5 mm²","2 A (jusqu'à 16 A selon notice)","C","AC ou A","Circuit spécialisé, jamais coupé ; parafoudre recommandé (circuit permanent)"],
    rad:["1,5 / 2,5 / 4 / 6 mm²","16 / 20 / 25 / 32 A","C","AC ou A","≤ 3 500 W : 1,5 mm² / 16 A ; ≤ 4 500 W : 2,5 mm² / 20 A ; ≤ 5 750 W : 4 mm² / 25 A ; ≤ 7 250 W : 6 mm² / 32 A"],
    plancher:["1,5 / 2,5 / 4 / 6 mm²","16 / 20 / 25 / 32 A","C","AC ou A","≤ 1 700 W : 1,5 mm² / 16 A ; ≤ 3 400 W : 2,5 mm² / 20 A ; ≤ 4 200 W : 4 mm² / 25 A ; ≤ 5 400 W : 6 mm² / 32 A"],
    volets:["1,5 mm²","16 A","C","AC ou A","Un circuit pour l'ensemble des volets (conseillé : répartir sur 2 circuits)"],
    congel:["2,5 mm²","20 A","C","F recommandé","Circuit spécialisé ; le type F évite les coupures intempestives"],
    pac:["Selon notice","Selon notice","C (D si demandé)","F recommandé (A minimum)","Interrupteur-sectionneur près de l'unité ; parafoudre supplémentaire si à plus de 10 m du tableau"],
    irve:["2,5 mm² (prise renforcée)","20 A","C","B, ou A / F si la borne détecte 6 mA DC","Circuit dédié avec son propre différentiel (partie 7-722)"],
    ext:["2,5 mm² (prises)","20 A","C","AC ou A, 30 mA","Câble U1000 R2V sous TPC rouge si enterré, matériel IP44 minimum ; un point d'éclairage au-dessus de chaque accès"]
   }[a.circ];
   const names={ecl:"Éclairage",prises:"Prises",plaque:"Plaque de cuisson",ll:"Lave-linge",four:"Four / lave-vaisselle",ce:"Chauffe-eau",vmc:"VMC",rad:"Radiateurs",plancher:"Plancher chauffant",volets:"Volets roulants",congel:"Congélateur",pac:"PAC / clim",irve:"Prise de recharge VE",ext:"Circuit extérieur"};
   const notes=[],warns=[];
   if(a.long==="long") warns.push("Plus de 30 m : vérifier la chute de tension (3 % éclairage, 5 % autres) ; monter d'une section si nécessaire, sans changer le calibre.");
   if(a.neuf==="exist") notes.push("Remplacement : le calibre dépend de la section du câble déjà en place. Ne jamais monter le calibre sur un câble existant.");
   notes.push("Un différentiel 30 mA protège les personnes ; il faut toujours des disjoncteurs en aval pour protéger les câbles.");
   return {title:`Circuit ${names[a.circ]}`,why:T[4],
    kv:[["Section",T[0]],["Disjoncteur",T[1]],["Courbe",T[2]],["Différentiel 30 mA",T[3]]],
    prod:[],
    elec:["Au moins 2 interrupteurs différentiels 30 mA par logement, dont 1 de type A","8 circuits maximum par interrupteur différentiel","1 disjoncteur par circuit, 1 circuit par disjoncteur","Courbe C : usage domestique général ; B : grandes longueurs ; D : forts courants d'appel","Parafoudre obligatoire avec un paratonnerre et dans certaines zones selon l'alimentation (aérienne / enterrée)"],
    notes,warns};
  },
  problems:[
   {t:"Le différentiel saute au hasard",tags:["Disjoncte"],ask:["À quelle occasion (machine à laver, chauffe-eau, nuit) ?","Combien de circuits sur ce différentiel ?","Type AC ou A ?"],
    causes:[["Appareil avec une fuite (chauffe-eau, lave-linge, four)","Débrancher les appareils un par un","Réparer ou remplacer l'appareil fautif"],["Trop de circuits sur un même différentiel","Plus de 8 circuits","Ajouter un différentiel, répartir"],["Type inadapté aux appareils électroniques","Type AC avec PAC, plaque, lave-linge","Type A ou F selon les appareils"],["Différentiel fatigué","Ancien, saute même sans charge","Remplacer"]],prod:["Interrupteur différentiel 30 mA type A","Différentiel type F","Peigne d'alimentation"]},
   {t:"Le différentiel saute quand il pleut",tags:["Disjoncte","Eau / fuite"],ask:["Y a-t-il des prises ou luminaires dehors ?","Une PAC ou un portail motorisé ?"],
    causes:[["Prise ou luminaire extérieur pris par l'humidité","Couper les circuits extérieurs","Matériel IP44 minimum, boîtiers étanches"],["Boîte de dérivation enterrée ou humide","Inspection","Boîte étanche, gel isolant"],["Câble extérieur abîmé","Contrôle d'isolement","Câble U1000 R2V neuf sous fourreau"]],prod:["Prise / boîtier IP44-IP55","Boîte de dérivation étanche","Gel isolant"]},
   {t:"Un disjoncteur divisionnaire saute",tags:["Disjoncte"],ask:["Immédiatement au réenclenchement (court-circuit) ou au bout d'un moment (surcharge) ?","Quels appareils branchés ?"],
    causes:[["Surcharge","Trop d'appareils puissants sur le circuit","Circuit spécialisé supplémentaire"],["Court-circuit","Saute immédiatement","Débrancher tout, chercher l'appareil ou le câble en cause"],["Disjoncteur fatigué","Saute sans raison","Remplacer à calibre identique"]],prod:["Disjoncteur divisionnaire","Câble pour circuit supplémentaire"]},
   {t:"Le disjoncteur général saute",tags:["Disjoncte"],ask:["Quand plusieurs gros appareils tournent ensemble ?","Abonnement en kVA ?"],
    causes:[["Abonnement dépassé","Puissance appelée > kVA","Délesteur, gestionnaire d'énergie ou augmenter l'abonnement"],["Défaut d'isolement important","Saute même avec peu d'appareils","Faire contrôler l'installation"]],prod:["Délesteur","Gestionnaire d'énergie"]},
   {t:"Le différentiel ne se réarme pas",tags:["Disjoncte","Ne fonctionne pas"],ask:["Tous les disjoncteurs en dessous sont-ils baissés ?"],
    causes:[["Défaut permanent sur un circuit","Baisser tous les disjoncteurs, réarmer le différentiel, remonter un par un","Le circuit qui fait sauter est en cause : débrancher ses appareils"],["Différentiel HS","Ne se réarme pas même tout baissé","Remplacer le différentiel"]],prod:["Interrupteur différentiel"]},
   {t:"Un disjoncteur ou une prise chauffe / sent le brûlé",tags:["Sécurité"],safety:true,ask:["Traces noires, plastique fondu ?","Appareil puissant branché dessus en permanence ?"],
    causes:[["Mauvais serrage","Borne qui chauffe","Couper le circuit et faire resserrer par un électricien"],["Surcharge permanente (radiateur sur prise, multiprise)","Usage","Circuit spécialisé, supprimer la multiprise"]],prod:["Disjoncteur neuf","Prise neuve"]},
   {t:"Les LED clignotent ou grésillent",tags:["Performance"],ask:["Avec un variateur ?","Interrupteur à voyant lumineux ?","Même éteintes, une faible lueur ?"],
    causes:[["Variateur incompatible","Lampe non « dimmable »","Lampe dimmable ou variateur compatible LED"],["Interrupteur à voyant","Lueur éteinte","Interrupteur sans voyant ou condensateur de compensation"],["Neutre mal serré","Plusieurs lampes touchées","Contrôle des connexions"]],prod:["Variateur LED","Lampes dimmables","Interrupteur sans voyant"]}
  ]
 },

 irve: {
  name: "Borne de recharge",
  questions:[
   {id:"km",q:"Kilomètres par jour ?",opts:[["k1","< 50 km"],["k2","50 à 100 km"],["k3","> 100 km"]]},
   {id:"compteur",q:"Compteur ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]},
   {id:"pv",q:"Panneaux solaires ?",opts:[["non","Non"],["oui","Oui"]]},
   {id:"lieu",q:"Lieu ?",opts:[["garage","Garage"],["ext","Extérieur"]]}
  ],
  example:{km:"k2",compteur:"mono",pv:"non",lieu:"garage"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[],p;
   if(a.km==="k1"){title="Prise renforcée 3,7 kW";p="3,7 kW";why="Pour moins de 50 km par jour, une nuit sur une prise renforcée suffit largement.";prod.push("Prise renforcée (type Green'up ou équivalent)");}
   else if(a.compteur==="tri"&&a.km==="k3"){title="Borne 11 kW triphasée";p="11 kW";why="Gros rouleurs en triphasé : recharge complète en quelques heures (si le véhicule accepte 11 kW).";}
   else {title="Borne 7,4 kW monophasée";p="7,4 kW";why="Le standard en maison : environ 40 km récupérés par heure de charge.";}
   if(a.compteur==="mono"&&a.km==="k3") notes.push("En monophasé, 7,4 kW est le maximum ; le 11 ou 22 kW demande le triphasé.");
   if(a.pv==="oui") prod.push("Borne avec pilotage solaire (recharge sur le surplus)");
   prod.push("Gestion de la puissance / délestage pour ne pas dépasser l'abonnement");
   if(a.lieu==="ext") prod.push("Borne et câble adaptés à l'extérieur (IP54 et plus, IK)");
   if(p!=="3,7 kW") warns.push("Au-delà de 3,7 kW, l'installation doit être faite par un installateur qualifié IRVE.");
   return {title,why,
    kv:[["Puissance",p],["Compteur",a.compteur==="tri"?"Triphasé":"Monophasé"],["Pilotage solaire",a.pv==="oui"?"Oui":"Non"]],
    prod,
    elec:[p==="3,7 kW"?"Circuit dédié 2,5 mm² + disjoncteur 20 A":(p==="11 kW"?"Circuit dédié triphasé R2V 5G selon la notice de la borne (16 A par phase : souvent 5G2,5 / 20 A, 5G4 ou 5G6 si la longueur l'impose)":"Circuit dédié selon la notice de la borne (7,4 kW mono : 32 A, souvent 6 mm² minimum)"),"Différentiel 30 mA dédié : type B, ou type A (ou F) si la borne intègre la détection de courant continu 6 mA (NF C 15-100, partie 7-722 ; voir notice)","Vérifier l'abonnement en kVA, prévoir le délestage"],
    notes,warns};
  },
  problems:[
   {t:"La recharge ne démarre pas",tags:["Ne fonctionne pas"],ask:["Voyant de la borne ?","Le véhicule a-t-il une charge programmée ?","Badge ou application nécessaire ?"],
    causes:[["Charge programmée dans le véhicule","Menu du véhicule","Désactiver la programmation"],["Défaut de terre détecté","Voyant défaut","Faire contrôler la prise de terre"],["Câble mal enclenché","Verrouillage","Rebrancher, tester un autre câble"]],prod:["Câble de recharge"]},
   {t:"La borne fait disjoncter",tags:["Disjoncte"],ask:["Disjoncteur général ou protection de la borne ?","Pendant que d'autres appareils tournent ?"],
    causes:[["Abonnement dépassé","Disjoncteur général","Délestage ou baisse de la puissance de charge"],["Différentiel inadapté","Type AC","Type A ou B selon la notice"]],prod:["Différentiel type A / B","Délesteur"]},
   {t:"Recharge plus lente que prévu",tags:["Performance"],ask:["Puissance réglée dans la borne ?","Chargeur embarqué du véhicule ?"],
    causes:[["Puissance bridée par le délestage","Réglages","Ajuster le délestage"],["Chargeur embarqué du véhicule limité","Fiche du véhicule","Normal : le véhicule fixe le maximum"],["Borne triphasée sur véhicule monophasé","Fiche du véhicule","Normal : charge limitée à une phase"]],prod:[]}
  ]
 }
,

 pacaa: {
  name: "PAC air/air",
  questions:[
   {id:"usage",q:"Rôle de la PAC air/air ?",opts:[["princ","Chauffage principal (+ rafraîchir l'été)"],["appoint","Appoint / mi-saison + clim"]]},
   {id:"pieces",q:"Combien de pièces à équiper ?",hint:"Une unité intérieure par pièce fermée ; un séjour ouvert sur la cuisine compte pour une pièce.",opts:[["1","1 pièce (ou séjour ouvert)"],["2","2 pièces"],["3","3 pièces"],["4","4 pièces"],["5","5 pièces et plus"]]},
   {id:"surf",q:"Surface totale des pièces équipées ?",hint:"Sert à dimensionner chaque unité intérieure et l'unité extérieure.",opts:[["s40","< 40 m²"],["s70","40 à 70 m²"],["s100","70 à 100 m²"],["s140","100 à 140 m²"],["s180","> 140 m²"]]},
   {id:"iso",q:"Isolation du logement ?",opts:[["bonne","Bonne (récent, rénové)"],["moyenne","Moyenne"],["faible","Faible (ancien, peu isolé)"]]},
   {id:"pose",q:"Type d'unités intérieures ?",opts:[["mural","Murales (le plus courant)"],["console","Consoles au sol (sous fenêtre)"],["combles","Combles accessibles (gainable possible)"]]},
   {id:"existant",q:"Chauffage actuel ?",opts:[["conv","Convecteurs / radiateurs électriques"],["chaud","Chaudière gaz ou fioul"],["poele","Poêle (bois, granulés)"],["neuf","Aucun (construction, extension)"]]},
   {id:"ecs",q:"Eau chaude aujourd'hui ?",hint:"La PAC air/air ne produit pas d'eau chaude.",opts:[["cumulus","Cumulus électrique"],["chaud","Produite par la chaudière"],["thermo","Chauffe-eau thermodynamique"],["aucune","Rien (neuf)"]]},
   {id:"foyer",q:"Personnes au foyer ?",opts:[["f2","1 à 2"],["f4","3 à 4"],["f5","5 et plus"]]},
   {id:"compteur",q:"Compteur électrique ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]}
  ],
  example:{usage:"princ",pieces:"3",surf:"s70",iso:"moyenne",pose:"mural",existant:"conv",ecs:"cumulus",foyer:"f4",compteur:"mono"},
  rec(a){
   const coef={bonne:50,moyenne:70,faible:100}[a.iso]||70, surf=+a.surf_n||{s40:30,s70:55,s100:85,s140:120,s180:160}[a.surf]||55, n=+a.pieces_n||+a.pieces||1;
   const kw=surf*coef/1000, per=kw/n, sizes=[2,2.5,3.5,5,7], each=sizes.find(s=>s>=per)||7, f=x=>String(R(x,0.5)).replace(".",",");
   let title,why,prod=[],notes=[],warns=[];
   if(a.pose==="combles"&&n>=3){title="PAC air/air gainable";why="Une seule unité cachée dans les combles chauffe et rafraîchit toutes les pièces par des gaines et des grilles : invisible, homogène, une seule unité extérieure.";prod.push("Unité gainable + unité extérieure","Gaines isolées, plénum, grilles de soufflage et de reprise","Zonage par pièce (registres motorisés) en option");}
   else if(n===1){title="Mono-split réversible";why="Une unité intérieure et une unité extérieure : la solution la plus simple et la plus efficace pour une pièce ou un séjour ouvert.";prod.push(a.pose==="console"?"Unité console au sol":"Unité murale");}
   else if(n<=4){title=`Multi-split réversible ${n} sorties`;why=`Une seule unité extérieure pour ${n} unités intérieures, une par pièce : chaque pièce a sa propre consigne.`;prod.push(`Unité extérieure multi-split ${n} sorties (≈ ${f(Math.max(kw,4))} kW)`,`${n} unités intérieures ${a.pose==="console"?"consoles":"murales"} de ≈ ${String(each).replace(".",",")} kW`);}
   if(n>=5&&!(a.pose==="combles")){title="Deux multi-splits ou gainable";why="Au-delà de 5 pièces, une seule unité extérieure ne suffit plus : on répartit sur deux multi-splits, ou on passe au gainable si les combles le permettent.";prod.push("2 unités extérieures multi-split","Unités intérieures, une par pièce");}
   notes.push("Mono ou multi-split : c'est le nombre de pièces fermées qui décide. La surface sert à choisir la puissance de chaque unité intérieure (pièce par pièce) et celle de l'unité extérieure.");
   // Ancien chauffage
   if(a.existant==="conv"){notes.push("Garder les convecteurs : utile en appoint par grand froid et dans les pièces sans unité intérieure (chambres, couloir). Dans la salle de bain, un sèche-serviettes reste nécessaire : on n'y pose pas de split.");}
   else if(a.existant==="chaud"){warns.push("Chaudière : si elle fait aussi l'eau chaude, on ne peut pas la déposer sans prévoir une autre production d'eau chaude.");notes.push("Garder la chaudière et les radiateurs en relève par grand froid, ou la déposer. Dans ce cas, il faut un chauffe-eau et un sèche-serviettes dans la salle de bain. Avec des radiateurs à eau, regarder aussi la PAC air/eau, qui les réutilise.");}
   else if(a.existant==="poele"){notes.push("Le poêle peut rester en complément dans le séjour : la PAC couvre surtout les autres pièces et la mi-saison.");}
   else {notes.push("En construction neuve (RE2020), le système de chauffage se décide avec l'étude thermique.");}
   if(a.usage==="princ"&&a.existant!=="neuf") notes.push("En chauffage principal, la chaleur ne passe pas d'une pièce fermée à l'autre : chaque pièce de vie occupée doit avoir son unité, sinon garder l'ancien chauffage dans les pièces non couvertes.");
   // Eau chaude
   const vol={f2:"150 à 200 L",f4:"200 à 250 L",f5:"250 à 300 L"}[a.foyer]||"200 L";
   if(a.ecs==="chaud") warns.push(`Eau chaude à prévoir si la chaudière est déposée : un chauffe-eau thermodynamique de ${vol} est la solution la plus économe ; un cumulus électrique est moins cher à l'achat.`);
   else if(a.ecs==="cumulus") notes.push(`Eau chaude : garder le cumulus s'il est récent. S'il est ancien, un chauffe-eau thermodynamique de ${vol} consomme environ 3 fois moins (vente complémentaire).`);
   else if(a.ecs==="aucune") notes.push(`Eau chaude à prévoir à part : un chauffe-eau thermodynamique de ${vol} est la solution la plus économe.`);
   notes.push("Les aides publiques sont plus limitées pour l'air/air que pour l'air/eau : à vérifier au cas par cas.");
   warns.push("La mise en service et toute intervention sur le fluide frigorigène demandent un professionnel avec attestation de capacité, y compris pour les kits à raccords rapides pré-chargés (règlement UE 2024/573).");
   const gainL=a.pose==="combles"&&n>=3, L=gainL?LIAI(kw):LIAI(each), liai=`${L.d} (${L.mm})${gainL||n===1?"":" par unité intérieure"}`;
   prod.push(`Liaisons frigorifiques isolées : ${liai}. ${LIAI_REP}`);
   notes.push("Mise en service (frigoriste avec attestation de capacité) : essai d'étanchéité à l'azote sec à la pression de la notice, tirage au vide jusqu'à moins de 500 microns (≈ 0,7 mbar) puis tenue du vide, dudgeons serrés à la clé dynamométrique (couples de la notice), condensats en pente d'au moins 1 % ou pompe de relevage.");
   return {title,why,n:a.pose==="combles"&&n>=3?1:n,liai,
    kv:[["Puissance totale estimée",`≈ ${f(kw)} kW`],["Liaisons frigorifiques",liai],["Par unité intérieure",a.pose==="combles"&&n>=3?"1 gainable":`≈ ${String(each).replace(".",",")} kW × ${n}`],["Base de calcul",`${surf} m² × ${coef} W/m²`]],
    prod,
    elec:[(a.compteur==="tri"?"Câble U1000 R2V 5G (3 phases + neutre + terre)":"Câble U1000 R2V 3G (phase + neutre + terre)")+" vers l'unité extérieure — section selon le calibre de la notice : 16 A → 1,5 mm², 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm²","Disjoncteur dédié courbe C (calibre selon notice)","Différentiel 30 mA type F recommandé (variateur de vitesse), type A au minimum","Interrupteur-sectionneur près de l'unité extérieure","Câble de liaison entre unités : souvent 4G1,5 (selon notice), un par unité intérieure"],
    notes,warns};
  },
  problems:[
   {t:"Code erreur affiché ou voyant qui clignote",tags:["Code erreur","Ne fonctionne pas"],ask:["Quelle marque et quel modèle (étiquette de l'unité intérieure) ?","Quel code exactement (photo ou vidéo des clignotements) ?","Le code revient-il après une coupure au disjoncteur ?","Monosplit ou multi-split ? Installation récente ?"],
    causes:[
     ["Lire le code avant tout","Choisir la marque dans « Codes erreur par marque » au-dessus. Atlantic / Fujitsu sans afficheur : OPERATION = 1er chiffre, TIMER = 2e chiffre (ex. 1 + 1 = code 11). Filmer pour recompter","Couper au disjoncteur 5 à 10 min, relancer une seule fois. Si le code revient : chercher le code dans la notice du modèle (les codes changent selon les gammes)"],
     ["Communication unité intérieure ↔ extérieure — Daikin U4, Mitsubishi E6 / E7, Atlantic-Fujitsu 11","Câble 4G1,5 : bornes 1-2-3 bien serrées, même repère aux deux bouts, en multi-split sortie A vers l'unité A ; domino ou boîte humide, câble abîmé ; tension d'alimentation","Refaire ou resserrer la liaison, remplacer un tronçon douteux par un câble neuf d'un seul tenant. Si tout est bon : carte électronique (technicien)"],
     ["Protection antigel / surchauffe de l'échangeur intérieur — Daikin A5, Mitsubishi P6","Filtres encrassés, grille obstruée, ventilateur intérieur lent","Nettoyer les filtres, dégager l'aspiration et le soufflage, laisser dégeler. Si le code revient : débit d'air ou fluide (frigoriste)"],
     ["Condensats / pompe de relevage — Mitsubishi P4 / P5, Atlantic-Fujitsu 53","Bac plein, flotteur coincé, tuyau bouché ou en contre-pente","Déboucher, nettoyer le bac et le flotteur ; pompe bruyante ou bloquée : remplacer la pompe"],
     ["Ventilateur — Daikin A6 (intérieur) / E7 (extérieur), Atlantic-Fujitsu 51 (intérieur) / 97 (extérieur)","Hélice ou turbine bloquée, feuilles ou neige dans l'unité extérieure, bruit de frottement","Dégager et nettoyer ; si le moteur ne tourne pas : moteur ou carte (technicien)"],
     ["Pression ou température du circuit frigorifique — Daikin E3, Mitsubishi U1 (haute pression) / U2 (refoulement, manque de fluide), Atlantic-Fujitsu A4 (haute pression) / A1 (refoulement)","Unité extérieure en plein soleil, encrassée ou encerclée (mur, haie, bâche), batterie bouchée","Dégager au moins 50 cm autour, nettoyer la batterie. Ne pas relancer en boucle : si le code revient, frigoriste (attestation de capacité)"],
     ["Compresseur bloqué ou surintensité — Daikin E5 / E6, Mitsubishi UF, Atlantic-Fujitsu 94 / 95","Disjoncteur qui saute au démarrage du compresseur, tension faible","Ne pas insister ; frigoriste (compresseur, condensateur ou module inverter)"],
     ["Vanne 4 voies — Daikin EA, Atlantic-Fujitsu 99 : ne passe plus du froid au chaud","Souffle froid en mode chaud alors que l'unité extérieure tourne","Technicien (bobine ou vanne 4 voies)"],
     ["Sonde de température — Daikin C4 / C9 / H9 / J3 / J6, Mitsubishi P1 / P2 / P9, Atlantic-Fujitsu 41 / 71 à 76","Code qui apparaît puis disparaît, températures incohérentes","Reset ; si le code revient : sonde ou connecteur à remplacer (technicien)"],
     ["Manque de fluide — Daikin U0, Atlantic-Fujitsu A5 (basse pression)","Performance en baisse, givre sur les raccords","Frigoriste : recherche de fuite et recharge"]],
    prod:["Câble 4G1,5 de liaison","Bornes de connexion","Boîte de dérivation étanche","Pompe de relevage","Spray nettoyant batterie"]},
   {t:"Ne démarre pas / rien ne s'allume",tags:["Ne fonctionne pas"],ask:["Le voyant de l'unité intérieure est-il allumé ?","Disjoncteur et sectionneur de l'unité extérieure enclenchés ?","La télécommande affiche-t-elle quelque chose ?","Coupure de courant ou orage récent ?"],
    causes:[["Alimentation coupée","Disjoncteur au tableau, sectionneur près de l'unité extérieure, différentiel","Réenclencher ; s'il ressaute, voir « Fait disjoncter »"],["Télécommande","Piles, écran, bouton de marche forcée sur l'unité intérieure","Piles neuves ; tester avec le bouton de l'unité ; télécommande d'origine ou universelle"],["Temporisation de démarrage","Après un arrêt, le compresseur attend quelques minutes avant de redémarrer (protection)","Normal : attendre 3 à 5 minutes avant de conclure à une panne"],["Programmation ou mode absence","Minuterie, mode hors-gel, verrouillage enfant, appli","Désactiver la minuterie ou le mode, vérifier l'appli"],["Carte électronique après un orage","Plus aucun voyant malgré l'alimentation","Technicien ; proposer un parafoudre au tableau"]],prod:["Télécommande universelle clim","Parafoudre","Interrupteur-sectionneur"]},
   {t:"Souffle froid ou ne souffle pas au démarrage en mode chaud",tags:["Performance"],ask:["Depuis combien de minutes est-elle allumée ?","L'unité extérieure fume-t-elle ou ruisselle-t-elle ?","Quel mode est affiché (auto, chaud, déshumidification) ?"],
    causes:[["Préchauffage (anti-air froid)","Le ventilateur intérieur attend que l'échangeur soit chaud","Normal : 2 à 5 minutes après la mise en marche"],["Dégivrage en cours","Unité extérieure qui fume (vapeur) et ruisselle, voyant de dégivrage","Normal : 5 à 10 minutes, le chauffage reprend seul"],["Mauvais mode","Mode auto, froid ou déshumidification","Mode chaud (soleil), consigne au-dessus de la température de la pièce"],["Conflit de mode en multi-split","Une autre unité de la maison est en mode froid ou déshumidification","Toutes les unités d'un multi-split doivent être dans le même mode (chaud OU froid)"]],prod:[]},
   {t:"Chauffe mal / pièce qui n'atteint pas la consigne",tags:["Performance"],ask:["Température extérieure ?","Filtres nettoyés quand ?","La pièce a-t-elle sa propre unité, porte fermée ?","Le problème est-il récent ou depuis l'installation ?"],
    causes:[["Filtres ou grilles encrassés","Filtres de l'unité intérieure, meuble ou rideau devant","Nettoyer les filtres (tous les mois en saison)"],["Unité extérieure obstruée","Feuilles, neige, bâche, mur trop proche","Dégager l'unité, la surélever sur un socle si elle se prend dans la neige"],["Grand froid","La puissance baisse quand il gèle fort ; dégivrages fréquents","Normal en dessous d'environ −5 °C sur un modèle standard : garder un appoint ou choisir un modèle grand froid"],["Pas d'unité dans la pièce","L'air chaud ne passe pas d'une pièce fermée à l'autre","Ajouter une unité (sortie libre du multi-split) ou garder un radiateur"],["Sous-dimensionnement","Puissance de l'unité face à la surface et à l'isolation","Unité plus puissante, appoint"],["Manque de fluide (fuite)","Performance qui baisse d'année en année, givre anormal sur les raccords","Recherche de fuite par un frigoriste"]],prod:["Socle ou supports surélevés","Convecteur d'appoint"]},
   {t:"Ne refroidit pas assez",tags:["Performance"],ask:["Mode froid bien sélectionné ?","Filtres nettoyés ?","L'unité extérieure tourne-t-elle ?"],
    causes:[["Mauvais mode ou consigne","Télécommande : mode froid (flocon), consigne 24–26 °C","Corriger le mode et la consigne"],["Filtres encrassés","Filtres de l'unité intérieure","Nettoyer"],["Unité extérieure en plein soleil ou encrassée","Batterie sale, recoin sans circulation d'air","Nettoyer la batterie, dégager, pare-soleil ventilé à distance"],["Pièce trop exposée","Baies au sud, sous toiture","Protections solaires, unité plus puissante"],["Manque de fluide","Givre sur les tuyaux, performance en baisse","Frigoriste"]],prod:["Spray nettoyant batterie","Filtres"]},
   {t:"Givre ou glace sur l'unité extérieure",tags:["Performance","Eau / fuite"],ask:["Fine couche blanche ou bloc de glace ?","Disparaît-elle après quelques minutes ?","L'eau s'écoule-t-elle sous l'unité ?"],
    causes:[["Givre léger","Fine couche qui disparaît au dégivrage","Normal par temps froid et humide"],["Bac à condensats gelé","Glace qui monte depuis le bas, pas de résistance de bac","Cordon ou résistance chauffante de bac, évacuation hors gel ; ne jamais casser la glace"],["Unité posée au sol ou dans la neige","Eau de dégivrage qui regèle sous l'unité","Socle surélevé, gravier drainant sous l'unité"],["Dégivrage défaillant ou manque de fluide","Bloc de glace qui grossit, chauffage qui baisse","Couper et appeler un frigoriste"]],prod:["Cordon chauffant","Socle anti-vibratile surélevé"]},
   {t:"Eau qui coule de l'unité intérieure",tags:["Eau / fuite"],ask:["Goutte à goutte ou écoulement ?","En froid ou en chaud ?","Pompe de relevage installée ?"],
    causes:[["Évacuation des condensats bouchée","Tuyau, bac, poussières ou algues","Déboucher, nettoyer le bac"],["Pente insuffisante","Tuyau qui remonte ou fait un ventre","Reprendre la pente ou poser une pompe de relevage"],["Pompe de relevage HS","Pas de bruit de pompe, flotteur bloqué","Nettoyer le flotteur ou remplacer la pompe"],["Filtres encrassés","L'échangeur gèle puis fond d'un coup","Nettoyer les filtres"],["Unité pas de niveau","Bac qui déborde d'un côté","Remettre l'unité de niveau"]],prod:["Pompe de relevage","Tuyau de condensats","Pastilles anti-algues"]},
   {t:"Vapeur ou fumée blanche",tags:["Performance"],ask:["Elle sort de l'unité extérieure ou intérieure ?","En mode chaud ou froid ?"],
    causes:[["Unité extérieure en dégivrage","Vapeur pendant quelques minutes en hiver, ventilateur arrêté","Normal"],["Brume au soufflage intérieur en froid","Air humide refroidi brusquement","Normal ; si l'efficacité baisse, vérifier filtres et fluide"],["Fumée avec odeur de brûlé","Odeur, bruit anormal","Couper immédiatement au disjoncteur et appeler un technicien"]],prod:[]},
   {t:"Mauvaise odeur",tags:["Performance"],ask:["Odeur de moisi, de poussière ou de brûlé ?","Dernier nettoyage ?"],
    causes:[["Filtres et batterie encrassés","Moisissures visibles","Nettoyage, spray désinfectant pour batterie"],["Bac à condensats stagnant","Eau croupie","Nettoyer, vérifier l'écoulement"],["Poussière brûlée au premier chauffage","Odeur à la reprise en automne","Normal, disparaît après quelques heures"]],prod:["Spray nettoyant désinfectant","Filtres"]},
   {t:"Bruit anormal",tags:["Bruit"],ask:["Bruit à l'intérieur ou à l'extérieur ?","Craquements, sifflement, vibration ou frottement ?"],
    causes:[["Craquements","Dilatation des plastiques au changement de mode","Normal"],["Écoulement ou sifflement de fluide","Glouglou au démarrage ou au dégivrage","Normal"],["Vibration de l'unité extérieure","Plots usés, unité qui touche le mur, liaisons qui vibrent","Plots anti-vibratiles, fixer les liaisons"],["Ventilateur qui frotte","Feuilles, glace, hélice déformée","Dégager ; hélice ou moteur à remplacer (technicien)"]],prod:["Plots anti-vibratiles"]},
   {t:"Fait disjoncter",tags:["Disjoncte"],ask:["Disjoncteur ou différentiel ?","Au démarrage, en continu ou par temps de pluie ?"],
    causes:[["Différentiel sensible (variateur de vitesse)","Différentiel type AC, ou partagé avec d'autres circuits","Différentiel 30 mA type F dédié (recommandé par la norme 2024)"],["Humidité","Bornier de l'unité extérieure, boîte de dérivation non étanche","Sécher, boîte étanche IP55, presse-étoupes"],["Disjoncteur sous-calibré","Calibre inférieur à celui de la notice","Calibre et section de la notice"],["Défaut compresseur ou carte","Saute au démarrage du compresseur","Ne pas réarmer en boucle : technicien"]],prod:["Interrupteur différentiel type F","Boîte de dérivation étanche"]}
  ]
 },
 clim: {
  name: "Climatisation",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["premier","Première installation (pas de clim)"],["remp","Remplacement d'une clim existante"]]},
   {id:"pieces",q:"Combien de pièces à climatiser ?",opts:[["p1","1 pièce"],["p3","2 à 3 pièces"],["maison","Toute la maison"]]},
   {id:"surf",q:"Surface par pièce ?",opts:[["20","≤ 20 m²"],["30","20 à 35 m²"],["45","> 35 m²"]]},
   {id:"expo",q:"Exposition ?",opts:[["normale","Normale"],["chaude","Plein sud, sous toiture, grandes baies"]]},
   {id:"usage",q:"Usage ?",opts:[["froid","Rafraîchir surtout"],["rev","Rafraîchir et chauffer"]]},
   {id:"ext",q:"Unité extérieure possible ?",opts:[["oui","Oui, mur ou sol"],["combles","Oui, et combles accessibles"],["non","Non (copropriété, façade protégée)"]]}
  ],
  example:{projet:"premier",pieces:"p3",surf:"20",expo:"chaude",usage:"rev",ext:"oui"},
  rec(a){
   const coef=a.expo==="chaude"?130:100, n={p1:1,p3:3,maison:4}[a.pieces];
   const kwp=(+a.surf)*coef/1000, sizes=[2,2.5,3.5,5,7], each=sizes.find(s=>s>=kwp)||7;
   let title,why,prod=[],notes=[],warns=[];
   if(a.ext==="non"){title="Climatiseur sans unité extérieure";why="Monobloc mural avec deux percements en façade : la seule solution fixe quand l'unité extérieure est interdite. Moins puissant et plus bruyant qu'un split.";notes.push("Le climatiseur mobile reste une solution de dépannage (rendement faible, gaine par la fenêtre).");}
   else if(a.pieces==="maison"&&a.ext==="combles"){title="Climatisation gainable";why="Une unité cachée dans les combles distribue l'air par des gaines et des grilles : invisible et homogène.";prod.push("Gaines isolées, grilles de soufflage et de reprise","Thermostat ou zonage par pièce");}
   else if(a.pieces==="p1"){title="Mono-split mural réversible";why="Une unité intérieure et une unité extérieure : la solution la plus simple et la plus efficace pour une pièce.";}
   else {title="Multi-split réversible";why="Une seule unité extérieure pour plusieurs unités intérieures, une par pièce.";prod.push(`Unité extérieure multi-split ${Math.min(n,5)} sorties`);}
   if(a.ext!=="non"){const g=a.pieces==="maison"&&a.ext==="combles",L=LIAI(g?each*n:each);prod.push(`Liaisons frigorifiques isolées : ${L.d} (${L.mm})${g||n===1?"":" par unité intérieure"}. ${LIAI_REP}`);}
   prod.push("Goulotte, support mural ou socle","Pompe de relevage des condensats si pas d'écoulement naturel");
   if(a.usage==="rev") notes.push("Réversible : chauffe aussi en mi-saison, avec un très bon rendement.");
   if(a.projet==="remp"){notes.push("Remplacement : l'ancien fluide doit être récupéré par un frigoriste avant dépose. Les liaisons frigorifiques existantes ne sont réutilisables que si diamètres, état et compatibilité avec le nouveau fluide (R32) sont validés par le frigoriste, avec nettoyage ; sinon liaisons neuves.");notes.push("Circuit électrique existant : le réutiliser seulement si calibre et section correspondent à la notice du nouvel appareil, et si le différentiel est de type F ou A.");}
   else notes.push("Première installation : circuit électrique dédié à créer depuis le tableau, percement de mur et évacuation des condensats à prévoir.");
   if(a.ext!=="non") warns.push("La mise en service et toute intervention sur le fluide frigorigène demandent un professionnel avec attestation de capacité, y compris pour les kits à raccords rapides pré-chargés (règlement UE 2024/573).");
   notes.push("Mise en service (frigoriste avec attestation de capacité) : essai d'étanchéité à l'azote sec à la pression de la notice, tirage au vide jusqu'à moins de 500 microns (≈ 0,7 mbar) puis tenue du vide, dudgeons serrés à la clé dynamométrique (couples de la notice), condensats en pente d'au moins 1 % ou pompe de relevage.");
   return {title,why,
    liai:(()=>{const g=a.pieces==="maison"&&a.ext==="combles",L=LIAI(g?each*n:each);return a.ext==="non"?"":`${L.d} (${L.mm})${g||n===1?"":" par unité intérieure"}`;})(),
    kv:[["Puissance froid par pièce",`≈ ${String(each).replace(".",",")} kW`],["Base",`${a.surf} m² × ${coef} W/m²`],["Nombre d'unités intérieures",String(a.ext==="combles"&&a.pieces==="maison"?"1 gainable":n)]],
    prod,
    elec:["Alimentation : section et calibre de la notice (souvent 2,5 mm² / 16 à 20 A)","Différentiel 30 mA type F recommandé (variateur de vitesse), type A au minimum","Interrupteur-sectionneur près de l'unité extérieure","Câble de liaison entre unités selon la notice"],
    notes,warns};
  },
  problems:[
   {t:"La clim ne refroidit pas",tags:["Performance"],ask:["Mode froid bien sélectionné (pas ventilation ou déshumidification) ?","Filtres nettoyés quand ?","L'unité extérieure tourne-t-elle ?"],
    causes:[["Mauvais mode ou consigne","Télécommande","Mode froid, consigne 24–26 °C"],["Filtres encrassés","Filtres de l'unité intérieure","Nettoyer les filtres (tous les mois en saison)"],["Unité extérieure à l'arrêt","Ventilateur immobile","Voir « Ne démarre pas / code erreur »"],["Manque de fluide","Givre sur les tuyaux, performances en baisse","Recherche de fuite par un frigoriste"],["Clim sous-dimensionnée","Pièce très exposée","Unité plus puissante, protections solaires"]],prod:["Nettoyant batterie","Filtres de rechange"]},
   {t:"De l'eau coule de l'unité intérieure",tags:["Eau / fuite"],ask:["Goutte à goutte ou écoulement ?","Pompe de relevage installée ?"],
    causes:[["Évacuation des condensats bouchée","Tuyau, bac","Déboucher, nettoyer le bac"],["Pente insuffisante","Tuyau qui remonte","Reprendre la pente ou poser une pompe de relevage"],["Pompe de relevage HS","Pas de bruit de pompe","Remplacer la pompe"]],prod:["Pompe de relevage","Tuyau de condensats"]},
   {t:"Mauvaise odeur au démarrage",tags:["Performance"],ask:["Odeur de moisi ?","Dernier nettoyage ?"],
    causes:[["Filtres et batterie encrassés","Moisissures visibles","Nettoyage, spray désinfectant pour batterie"],["Bac à condensats stagnant","Eau croupie","Nettoyer, vérifier l'écoulement"]],prod:["Spray nettoyant désinfectant","Filtres"]},
   {t:"La télécommande ne répond plus",tags:["Ne fonctionne pas"],ask:["Piles changées ?","Le voyant de l'unité réagit-il ?"],
    causes:[["Piles usées","Écran de la télécommande","Piles neuves"],["Capteur infrarouge masqué","Obstacle, soleil direct","Dégager, tester de près"],["Télécommande HS","Bouton de secours sur l'unité","Télécommande universelle ou d'origine"]],prod:["Télécommande universelle clim"]},
   {t:"Ne démarre pas / code erreur",tags:["Ne fonctionne pas","Code erreur"],ask:["Quel code clignote ?","Marque et modèle ?","Disjoncteur enclenché ?"],
    causes:[["Alimentation coupée","Disjoncteur, sectionneur","Réenclencher"],["Défaut de communication","Code de liaison","Contrôle du câble entre unités"],["Sécurité haute pression","Unité extérieure en plein soleil, encrassée","Nettoyer la batterie extérieure, dégager l'air"]],prod:["Interrupteur-sectionneur"]}
  ]
 },

 plancher: {
  name: "Plancher chauffant élec.",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["neuf","Neuf (sous chape)"],["renov","Rénovation (sur sol existant)"]]},
   {id:"rev",q:"Revêtement de sol ?",opts:[["carrelage","Carrelage"],["parquet","Parquet / stratifié"],["souple","Vinyle / sol souple"]]},
   {id:"usage",q:"Usage ?",opts:[["principal","Chauffage principal"],["confort","Confort (sol chaud, salle de bain)"]]},
   {id:"surf",q:"Surface à couvrir ?",hint:"Surface chauffée réelle (hors meubles fixes, cuisine équipée, baignoire…). Pour toute une maison, compter la somme des pièces équipées.",opts:[["5","≈ 5 m²"],["10","≈ 10 m²"],["20","≈ 20 m²"],["40","≈ 40 m²"],["60","≈ 60 m²"],["80","≈ 80 m²"],["120","≈ 120 m²"],["180","≈ 180 m²"],["250","≈ 250 m²"]]}
  ],
  example:{projet:"renov",rev:"carrelage",usage:"confort",surf:"5"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[]; let wm2;
   if(a.projet==="neuf"){title="Plancher rayonnant électrique sous chape";why="Câbles ou trames posés sur un isolant puis noyés dans la chape : invisible et très confortable.";wm2=a.usage==="principal"?"selon étude (souvent ≈ 100 W/m²)":"100 à 150 W/m²";prod.push("Isolant sous chape","Câbles ou trames chauffantes");}
   else if(a.rev==="carrelage"){title="Trame chauffante fine sous carrelage";why="Natte de quelques millimètres collée sous le carrelage : idéale en rénovation, sans casser la chape.";wm2="150 à 200 W/m²";prod.push("Natte chauffante","Primaire et colle compatibles");}
   else {title="Film chauffant sous parquet ou sol souple";why="Film très fin sous un parquet flottant ou un sol souple compatible chauffage au sol.";wm2="60 à 80 W/m²";warns.push("Parquet : température de surface limitée (environ 27–28 °C). Vérifier que le revêtement est compatible chauffage au sol.");prod.push("Film chauffant","Sous-couche compatible");}
   prod.push("Thermostat avec sonde de sol (obligatoire pour limiter la température)");
   notes.push("Mesurer la résistance et l'isolement avant et après la pose, et photographier le plan de pose.");
   if(a.usage==="confort") notes.push("En usage confort, le plancher ne remplace pas le chauffage principal de la pièce.");
   const S=+a.surf||0, wn=a.projet==="neuf"?(a.usage==="principal"?100:125):a.rev==="carrelage"?150:70, PT=Math.round(S*wn/50)*50;
   const plc=w=>w<=1700?"1,5 mm² / 16 A":w<=3400?"2,5 mm² / 20 A":w<=4200?"4 mm² / 25 A":w<=5400?"6 mm² / 32 A":null;
   const nc=Math.max(1,Math.ceil(PT/5400));
   if(S>40){notes.push(`Grande surface : une zone par pièce, chacune avec son thermostat et sa sonde de sol, et au moins ${nc} circuit${nc>1?"s":""} (5 400 W maximum par circuit en 6 mm² / 32 A ; plus simple : un circuit par pièce).`);warns.push(`Puissance totale ≈ ${PT.toLocaleString("fr-FR")} W : la comparer à l'abonnement (kVA) avec les autres usages ; prévoir un délesteur ou un abonnement adapté.`);}
   if(S>=120&&a.projet==="neuf") warns.push("Maison entière en neuf : la puissance par pièce se fixe avec l'étude thermique (RE2020) et le plan de calepinage du fabricant.");
   return {title,why,
    kv:[["Puissance surfacique",wm2],["Surface",`${a.surf} m²`],["Puissance totale estimée",`≈ ${PT.toLocaleString("fr-FR")} W (${wn} W/m²)`],["Circuits",plc(PT)?`1 circuit ${plc(PT)}`:`${nc} circuits minimum (un par pièce conseillé)`],["Revêtement",{carrelage:"Carrelage",parquet:"Parquet / stratifié",souple:"Sol souple"}[a.rev]]],
    prod,
    elec:["Circuit dédié selon la puissance totale (NF C 15-100) : ≤ 1 700 W → 1,5 mm² / 16 A ; ≤ 3 400 W → 2,5 mm² / 20 A ; ≤ 4 200 W → 4 mm² / 25 A ; ≤ 5 400 W → 6 mm² / 32 A","Différentiel 30 mA","Salle de bain : grille ou tresse de masse reliée à la terre","Thermostat avec sonde de sol sur le même circuit"],
    notes,warns};
  },
  problems:[
   {t:"Le plancher ne chauffe plus",tags:["Ne fonctionne pas"],ask:["Le thermostat est-il allumé ?","Un message d'erreur de sonde ?","Travaux récents (perçage, carrelage cassé) ?"],
    causes:[["Thermostat HS ou mal réglé","Écran, consigne","Remplacer le thermostat"],["Sonde de sol HS","Code erreur sonde, mesure de la sonde","Remplacer la sonde (gaine prévue à la pose)"],["Câble chauffant coupé","Résistance infinie au multimètre","Localisation du défaut par un pro, réparation par manchon"]],prod:["Thermostat avec sonde","Sonde de sol","Kit de réparation"]},
   {t:"Ça fait disjoncter",tags:["Disjoncte"],ask:["Différentiel ou disjoncteur ?","Depuis des travaux ou un dégât des eaux ?"],
    causes:[["Défaut d'isolement du câble","Contrôle d'isolement","Localisation et réparation par un pro"],["Circuit sous-dimensionné","Puissance totale / calibre","Circuit adapté à la puissance"]],prod:["Contrôleur d'isolement"]},
   {t:"Le sol est trop chaud",tags:["Performance","Sécurité"],ask:["Thermostat avec sonde de sol ?","Limite de température réglée ?"],
    causes:[["Pas de limitation par sonde de sol","Thermostat d'ambiance seul","Thermostat avec sonde de sol et limite réglée"],["Sonde mal placée","Plan de pose","Régler la limite plus bas"]],prod:["Thermostat avec sonde de sol"]},
   {t:"Une partie seulement chauffe",tags:["Performance"],ask:["Plusieurs nattes ou trames raccordées ?","Meubles posés sur la zone ?"],
    causes:[["Une natte non raccordée ou coupée","Résistance de chaque natte","Reprendre le raccordement ou réparer"],["Zone sous un meuble","Surchauffe locale, sécurité","Ne pas couvrir la zone chauffée"]],prod:[]}
  ]
 },

 plancheau: {
  name: "Plancher chauffant eau",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["neuf","Neuf (sous chape)"],["renov","Rénovation (faible épaisseur)"]]},
   {id:"gen",q:"Générateur ?",opts:[["pac","PAC air/eau ou géothermie"],["cond","Chaudière à condensation"],["ht","Chaudière haute température / bois"]]},
   {id:"usage",q:"Usage ?",opts:[["chauf","Chauffage"],["rafr","Chauffage + rafraîchissement"]]},
   {id:"surf",q:"Surface à chauffer ?",hint:"Surface au sol réellement chauffée (hors placards, cuisine équipée, baignoire).",opts:[["20","≈ 20 m²"],["40","≈ 40 m²"],["60","≈ 60 m²"],["90","≈ 90 m²"],["120","≈ 120 m²"],["160","≈ 160 m²"]]},
   {id:"pieces",q:"Pièces avec thermostat ?",opts:[["1","1"],["3","2 à 3"],["5","4 à 5"],["7","6 à 7"],["9","8 et plus"]]},
   {id:"pas",q:"Pas de pose ?",hint:"Écart entre deux tubes. 10 cm en salle de bain et le long des baies, 15 cm en général.",opts:[["10","10 cm (besoin fort)"],["15","15 cm (courant)"],["20","20 cm (bien isolé)"]]}
  ],
  example:{projet:"neuf",gen:"pac",usage:"chauf",surf:"90",pieces:"5",pas:"15"},
  rec(a){
   const S=+a.surf||60, pas=+a.pas||15, mm2=Math.round(100/pas*10)/10, np=+a.pieces||1, ren=a.projet==="renov";
   const d=ren?12:16, Lmax=ren?80:100, lt=Math.ceil(S*100/pas*1.1), nb=Math.max(np,Math.ceil(lt/Lmax),Math.ceil(S/(ren?12:18)));
   const notes=[],warns=[],prod=[];
   const title=ren?`Plancher chauffant faible épaisseur · ${nb} boucles`:`Plancher chauffant sous chape · ${nb} boucles`;
   const why=ren?"Système mince collé ou posé sur le sol existant, tube de petit diamètre : peu de surépaisseur, montée en température plus rapide.":"Tubes posés sur un isolant puis noyés dans la chape : chaleur douce à basse température, idéal avec une PAC ou une chaudière à condensation.";
   prod.push(ren?"Système plancher faible épaisseur (plaques + tube Ø 10 à 12 mm)":"Isolant de plancher chauffant (dalle à plots ou lisse + agrafes)","Tube PER-BAO (barrière anti-oxygène) ou multicouche Ø "+d,"Collecteur "+nb+" départs avec débitmètres","Thermostat par pièce + têtes électrothermiques");
   if(a.gen==="ht"){prod.push("Module de régulation : vanne mélangeuse 3 voies + circulateur");warns.push("Chaudière haute température ou bois : vanne mélangeuse et thermostat de sécurité (aquastat) qui coupe le circulateur en cas d'eau trop chaude, obligatoires pour protéger le plancher.");}
   if(a.usage==="rafr"){prod.push("Sonde de point de rosée + régulation chaud / froid");warns.push("Rafraîchissement : départ d'eau limité (≈ 18 °C minimum) et sonde de point de rosée pour éviter la condensation sur le sol. On rafraîchit de quelques degrés, ce n'est pas une climatisation.");}
   notes.push(`Longueur de tube ≈ ${lt} m (${String(mm2).replace(".",",")} m par m² au pas de ${pas} cm, plus 10 % pour les amenées) ; ${Lmax} m maximum par boucle en Ø ${d}.`);
   notes.push("Une boucle ne traverse pas un joint de fractionnement ; une pièce = une ou plusieurs boucles, jamais une boucle pour deux pièces avec des thermostats différents.");
   notes.push("Avant la chape : essai de pression du réseau (valeur et durée de la notice), réseau laissé en pression pendant le coulage. Première mise en chauffe progressive, après séchage, suivant le protocole du fabricant.");
   if(!ren)notes.push("Chape au-dessus des tubes : environ 5 cm en chape ciment (moins en chape fluide, selon l'avis technique). Bande périphérique contre tous les murs.");
   return {title,why,
    kv:[["Tube",`PER-BAO ou multicouche Ø ${d}`],["Pas de pose",`${pas} cm · ≈ ${String(mm2).replace(".",",")} m/m²`],["Longueur de tube",`≈ ${lt} m`],["Boucles / départs",String(nb)],["Eau au départ","30 à 45 °C (basse température)"],["Sol","28 °C maximum en surface"]],
    prod,
    elec:["Plancher chauffant à eau : NF DTU 65.14","Température de surface du sol : 28 °C maximum en pièce de vie","Équilibrage : régler les débitmètres boucle par boucle selon les longueurs"],
    notes,warns};
  },
  problems:[
   {t:"Une pièce ne chauffe pas",tags:["Ne fonctionne pas","Performance"],ask:["Le thermostat de la pièce demande-t-il de la chaleur ?","Le débitmètre de la boucle bouge-t-il ?","Les autres pièces chauffent-elles ?"],causes:[["Tête électrothermique HS ou bloquée","Pas de chaleur au départ du collecteur","Remplacer la tête ; vérifier le thermostat"],["Débitmètre fermé ou bouché","Débit à 0 sur la boucle","Ouvrir, nettoyer, rééquilibrer"],["Air dans la boucle","Bruit, débit faible","Purger boucle par boucle"]],prod:["Tête électrothermique","Débitmètre","Purgeur"]},
   {t:"Le sol est tiède partout",tags:["Performance"],ask:["Température d'eau au départ ?","Courbe de chauffe réglée ?"],causes:[["Eau de départ trop froide","Courbe de chauffe basse","Régler la courbe (sans dépasser 28 °C au sol)"],["Débit insuffisant","Circulateur, filtre","Contrôler le circulateur et nettoyer le filtre"],["Boues dans les tubes (vieux tube sans BAO)","Eau noire à la purge","Désembouage + inhibiteur"]],prod:["Produit de désembouage","Inhibiteur"]},
   {t:"Fuite au collecteur",tags:["Eau / fuite"],ask:["Où exactement : raccord, vanne, purgeur ?"],causes:[["Raccord d'adaptateur desserré","Goutte sur l'écrou","Resserrer ou changer l'adaptateur (bon Ø de tube)"],["Joint de vanne ou de débitmètre","Goutte sur la tête","Changer le joint ou la pièce"]],prod:["Adaptateurs de collecteur","Joints"]}
  ]
 },

 eclairage: {
  name: "Éclairage",
  questions:[
   {id:"piece",q:"Quelle pièce ?",opts:[["sejour","Séjour / chambre"],["cuisine","Cuisine"],["sdb","Salle de bain"],["bureau","Bureau / atelier"],["couloir","Couloir / entrée"],["garage","Garage"],["ext","Extérieur"]]},
   {id:"surf",q:"Surface ?",opts:[["6","≈ 6 m²"],["12","≈ 12 m²"],["20","≈ 20 m²"],["35","≈ 35 m²"]]},
   {id:"type",q:"Type d'éclairage ?",opts:[["spots","Spots encastrés"],["plafonnier","Plafonnier / suspension"],["ruban","Ruban LED"],["pcmd","Prise commandée (lampadaire, lampe d'appoint)"],["projecteur","Projecteur / applique extérieure"]]},
   {id:"var",q:"Variation ?",opts:[["non","Non"],["oui","Oui (variateur)"]]},
   {id:"detect",q:"Allumage automatique ?",opts:[["non","Non"],["oui","Oui (détecteur)"]]}
  ],
  example:{piece:"cuisine",surf:"12",type:"spots",var:"non",detect:"non"},
  rec(a){
   const lux={sejour:200,cuisine:400,sdb:300,bureau:500,couloir:100,garage:300,ext:50}[a.piece];
   const lm=lux*(+a.surf), K={sejour:"2 700 K (blanc chaud)",cuisine:"3 000 à 4 000 K",sdb:"3 000 à 4 000 K",bureau:"4 000 K (blanc neutre)",couloir:"2 700 à 3 000 K",garage:"4 000 à 6 500 K",ext:"2 700 à 3 000 K"}[a.piece];
   let title,why,prod=[],notes=[],warns=[]; let qty;
   if(a.type==="spots"){qty=Math.max(1,Math.ceil(lm/450));title=`${qty} spots LED encastrés (≈ 450 lm chacun)`;why="Lumière répartie et discrète ; l'espacement donne un éclairage homogène.";prod.push("Spots compatibles isolant (« BBC » ou capot de protection)","Lampes GU10 ou spots LED intégrés");}
   else if(a.type==="ruban"){const m=Math.ceil(Math.sqrt(+a.surf)*2);title=`Ruban LED ≈ ${m} m`;why="Éclairage d'ambiance ou d'appoint (plan de travail, corniche, meuble).";prod.push(`Alimentation 24 V ≈ ${Math.ceil(m*10*1.2)} W (ruban 10 W/m + 20 % de marge)`,"Profilé aluminium avec diffuseur");notes.push("Au-delà de 5 m, alimenter le ruban par les deux bouts pour éviter la baisse de luminosité.");}
   else if(a.type==="projecteur"){title="Projecteur ou applique LED extérieure";why="Pour l'extérieur, choisir l'étanchéité et la résistance aux chocs.";prod.push("Indice IP44 minimum (IP65 si exposé à la pluie battante)","IK08 et plus si accessible");}
   else if(a.type==="pcmd"){title="Prise commandée par interrupteur";why="Le lampadaire branché dessus s'allume depuis l'interrupteur de l'entrée. Pour la norme, elle compte comme un point d'éclairage.";prod.push("Prise 2P+T 16 A repérée « commandée »","Lampadaire ou lampe d'appoint au choix du client");if(a.piece==="sdb")warns.push("Salle de bain : prise hors volumes 0, 1 et 2.");}
   else {title="Plafonnier ou suspension LED";why="Un point lumineux central, à compléter si besoin par un éclairage d'appoint.";if(lm>3000)notes.push("Besoin important : compléter par des appliques ou des spots.");}
   if(a.piece==="sdb") warns.push("Salle de bain : respecter les volumes (TBTS 12 V en volume 0, IP adapté et classe II en volumes 1 et 2).");
   if(a.var==="oui") prod.push("Variateur compatible LED + lampes « dimmables »");
   if(a.detect==="oui") prod.push(a.piece==="ext"?"Détecteur de mouvement extérieur IP55":"Détecteur de présence plafond (3 fils si possible, neutre nécessaire)");
   return {title,why,n:qty||1,
    kv:[["Flux lumineux total",`≈ ${lm.toLocaleString("fr-FR")} lm`],["Base",`${lux} lux × ${a.surf} m²`],["Couleur conseillée",K],["IRC","80 minimum, 90 en cuisine et salle de bain"]],
    prod,
    elec:["Circuit éclairage 1,5 mm² + disjoncteur 16 A (ou 10 A), 8 points lumineux maximum","Point lumineux : boîte DCL obligatoire en neuf","Extérieur : un point d'éclairage au-dessus de chaque accès","Différentiel 30 mA","Variateur : vérifier la charge minimale (faible avec les LED)","Ruban LED : alimentation 12/24 V hors volume humide"],
    notes,warns};
  },
  problems:[
   {t:"Les LED clignotent ou restent faiblement allumées",tags:["Performance"],ask:["Interrupteur à voyant lumineux ?","Variateur sur le circuit ?"],
    causes:[["Interrupteur à voyant","Lueur une fois éteint","Interrupteur sans voyant ou compensateur"],["Variateur incompatible","Lampes non dimmables","Variateur LED ou lampes dimmables"],["Phase et neutre inversés à l'interrupteur","Mesure","Couper la phase, pas le neutre"]],prod:["Compensateur LED","Variateur LED"]},
   {t:"Les lampes grillent souvent",tags:["Performance"],ask:["Spots encastrés fermés ?","Toujours le même point lumineux ?"],
    causes:[["Surchauffe dans un spot fermé ou sous isolant","Spot sans ventilation","Spot BBC ventilé, lampe adaptée"],["Mauvais contact dans la douille","Douille noircie","Changer la douille"],["Surtensions","Plusieurs appareils touchés","Parafoudre au tableau"]],prod:["Douilles","Spots BBC","Parafoudre"]},
   {t:"Le ruban LED éclaire moins au bout",tags:["Performance"],ask:["Longueur du ruban ?","Tension 12 ou 24 V ?"],
    causes:[["Chute de tension","Ruban long en 12 V","Alimenter par les deux bouts, passer en 24 V"],["Alimentation sous-dimensionnée","Puissance de l'alimentation","Alimentation + 20 % de marge"]],prod:["Alimentation 24 V","Connecteurs de ruban"]},
   {t:"Le détecteur reste allumé ou s'allume seul",tags:["Programmation"],ask:["Détecteur intérieur ou extérieur ?","Proche d'une source de chaleur ou de branches ?"],
    causes:[["Sensibilité trop élevée","Réglage","Baisser la sensibilité, réduire la portée"],["Source de chaleur ou mouvement parasite","Radiateur, arbres, rue","Réorienter, masquer une partie de la lentille"],["Temporisation longue","Réglage","Réduire la durée"]],prod:["Détecteur réglable"]},
   {t:"La lumière ne s'allume plus (boutons poussoirs)",tags:["Ne fonctionne pas"],ask:["Télérupteur ou minuterie au tableau ?","Bruit de déclic quand on appuie ?"],
    causes:[["Télérupteur HS","Pas de déclic","Remplacer le télérupteur"],["Bouton poussoir bloqué","Claquements répétés","Remplacer le bouton"],["Minuterie HS","Mode manuel au tableau","Remplacer la minuterie"]],prod:["Télérupteur","Minuterie","Bouton poussoir"]}
  ]
 },

 appareillage: {
  name: "Prises & interrupteurs",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["prise","Prise de courant"],["simple","Allumer depuis 1 endroit"],["vv","Allumer depuis 2 endroits"],["multi","Allumer depuis 3 endroits ou plus"],["pcmd","Prise commandée par un interrupteur"],["volet","Commande de volet roulant"]]},
   {id:"section",q:"Pour les prises : section du circuit ?",hint:"Ignorer pour les interrupteurs et volets.",opts:[["25","2,5 mm² · 20 A (12 socles max)"],["15","1,5 mm² · 16 A (8 socles max)"]]},
   {id:"meca",q:"Pour les prises : type de mécanisme ?",hint:"Ignorer pour les interrupteurs et volets.",opts:[["multi","Mécanismes doubles / triples d'un bloc"],["unit","Mécanismes 1 prise + plaques multipostes"]]},
   {id:"pose",q:"Pose ?",opts:[["encastre","Encastrée"],["saillie","En saillie (apparente)"]]},
   {id:"support",q:"Support ?",opts:[["placo","Cloison placo"],["macon","Brique, béton, pierre"]]},
   {id:"lieu",q:"Lieu ?",opts:[["sec","Pièce sèche"],["sdb","Salle de bain"],["ext","Extérieur, garage humide"]]},
   {id:"gamme",q:"Gamme ?",opts:[["eco","Économique"],["design","Design / finitions"]]}
  ],
  example:{besoin:"prise",section:"25",meca:"multi",pose:"encastre",support:"placo",lieu:"sec",gamme:"eco"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   const T={prise:["Prise 2P+T 16 A","Avec éclips de protection (obligatoire) ; bornes automatiques pour un câblage rapide."],simple:["Interrupteur simple allumage","Coupe la phase vers le point lumineux."],vv:["2 interrupteurs va-et-vient","Les deux interrupteurs sont reliés par deux fils de navette."],multi:["Télérupteur + boutons poussoirs","Au-delà de 2 points de commande, le télérupteur au tableau est le plus simple ; autant de boutons que de points."],pcmd:["Interrupteur + prise commandée","La prise est alimentée par le retour de l'interrupteur : le lampadaire s'allume depuis l'entrée. Elle se raccorde sur le circuit éclairage et compte comme un point d'éclairage."],volet:["Interrupteur de volet roulant (montée / stop / descente)","Inverseur à verrouillage pour ne jamais envoyer montée et descente en même temps."]}[a.besoin];
   title=T[0];why=T[1];
   if(a.besoin==="prise"){const Q=qOf("appareillage"),soc=Q.S+2*Q.D+3*Q.T,max=a.section==="15"?8:12,nc=Math.max(1,Math.ceil(soc/max));title=`${Q.S+Q.D+Q.T} emplacements de prises · ${soc} socles`;why=(a.meca==="unit"?"Mécanismes 1 prise assemblés sous plaques multipostes. ":"Prises doubles et triples d'un bloc (pose plus rapide). ")+`${Q.S} simple${Q.S>1?"s":""}, ${Q.D} double${Q.D>1?"s":""}, ${Q.T} triple${Q.T>1?"s":""}. Une double compte pour 2 socles, une triple pour 3 : il faut ${nc} circuit${nc>1?"s":""} en ${a.section==="15"?"1,5 mm² / 16 A":"2,5 mm² / 20 A"}.`;}
   if(a.pose==="encastre") prod.push(a.support==="placo"?"Boîte d'encastrement à griffes pour cloison creuse (Ø 67 mm, profondeur 40 ou 50 mm)":"Boîte à sceller (Ø 67 mm)");
   else prod.push("Appareillage en saillie avec boîtier","Moulure ou goulotte pour le câble");
   if(a.lieu==="ext"){prod.push("Gamme étanche à clapet IP44 minimum (IP55 si exposée à la pluie, IK08 si exposée aux chocs)");notes.push("Prise extérieure : circuit protégé par un différentiel 30 mA ; une prise suffit le plus souvent, à 1 m du sol environ, à l'abri si possible.");warns.push("Câble enterré vers un abri ou un jardin : U1000 R2V sous gaine TPC rouge, à 50 cm de profondeur au moins avec grillage avertisseur rouge.");if(a.besoin==="prise"){const Q=qOf("appareillage"),n=Q.S+Q.D+Q.T,sc=Q.S+2*Q.D+3*Q.T;title=`${n} prise${n>1?"s":""} extérieure${n>1?"s":""} étanche${n>1?"s":""} · ${sc} socle${sc>1?"s":""}`;}}
   if(a.lieu==="sdb") warns.push("Salle de bain : prises hors volumes 0, 1 et 2 (sauf prise rasoir à transformateur en volume 2).");
   if(a.besoin==="multi") prod.push("Télérupteur modulaire au tableau");
   if(a.besoin==="prise") notes.push("Cuisine : 6 prises minimum dont 4 au-dessus du plan de travail. Prise USB intégrée possible.");
   prod.push(a.gamme==="design"?"Gamme design : mécanisme + enjoliveur + plaque (vendus séparément)":"Gamme économique complète (mécanisme + plaque)");
   return {title,why,
    kv:[["Pose",a.pose==="encastre"?"Encastrée":"En saillie"],["Support",a.support==="placo"?"Placo":"Maçonnerie"],["Lieu",{sec:"Pièce sèche",sdb:"Salle de bain",ext:"Extérieur / humide"}[a.lieu]]],
    prod,
    elec:[a.besoin==="prise"?"Circuit prises : 8 socles max en 1,5 mm² / 16 A, 12 socles max en 2,5 mm² / 20 A — chaque socle compte (double = 2, triple = 3)":"Circuit éclairage 1,5 mm² / 16 A","Appareillage fixé par vis : la fixation à griffes dans la boîte est interdite en neuf",...(a.besoin==="prise"?["Prises doubles / triples d'un bloc : vérifier la boîte demandée par le fabricant (multipostes entraxe 71 mm ou boîte spécifique)"]:[]),"On coupe toujours la phase, jamais le neutre","Hauteur des commandes : entre 0,90 et 1,30 m (accessibilité, logement neuf)"],
    notes,warns};
  },
  problems:[
   {t:"Le va-et-vient ne fonctionne que dans une position",tags:["Ne fonctionne pas"],ask:["Installation neuve ou ancienne ?","Ça marche depuis un seul interrupteur ?"],
    causes:[["Navettes et phase mal raccordées","Borne commune (L) mal identifiée","Phase sur le commun du 1er, retour lampe sur le commun du 2nd, navettes entre les deux"]],prod:["Interrupteurs va-et-vient"]},
   {t:"Le télérupteur claque ou ne commute plus",tags:["Ne fonctionne pas","Bruit"],ask:["Claquements en continu ?","Plus de déclic du tout ?"],
    causes:[["Bouton poussoir bloqué enfoncé","Claquements répétés","Remplacer le bouton"],["Bouton lumineux incompatible","Collages, claquements","Boutons sans voyant ou télérupteur compatible"],["Bobine HS","Aucun déclic","Remplacer le télérupteur"]],prod:["Télérupteur","Bouton poussoir"]},
   {t:"La prise est lâche, noircie ou chauffe",tags:["Sécurité"],safety:true,ask:["Traces noires ?","Appareil puissant branché dessus ?"],
    causes:[["Contacts usés, mauvais serrage","Prise qui ne tient plus la fiche","Couper le circuit, remplacer la prise"],["Surcharge (radiateur, multiprise)","Usage","Circuit spécialisé"]],prod:["Prise 2P+T neuve"]},
   {t:"L'interrupteur ne commande plus la lumière",tags:["Ne fonctionne pas"],ask:["Lampe testée ailleurs ?","Disjoncteur éclairage enclenché ?"],
    causes:[["Lampe HS","Tester une autre lampe","Remplacer la lampe"],["Mécanisme d'interrupteur HS","Continuité","Remplacer le mécanisme"],["Fil desserré","Ouvrir hors tension","Resserrer, bornes automatiques"]],prod:["Mécanisme d'interrupteur","Bornes de connexion"]},
   {t:"Le volet roulant ne répond plus",tags:["Ne fonctionne pas"],ask:["Moteur filaire ou radio ?","Un bruit de moteur ?"],
    causes:[["Sécurité thermique du moteur","Après plusieurs manœuvres","Attendre 20 minutes"],["Inverseur HS","Continuité","Remplacer l'inverseur"],["Moteur HS","Aucun bruit, tension présente","Moteur de remplacement (installateur)"]],prod:["Inverseur de volet","Moteur tubulaire"]}
  ]
 },

 eclco: {
  name: "Éclairage connecté",
  questions:[
   {id:"install",q:"Que veut faire le client ?",opts:[["remplacer","Rendre un interrupteur existant connecté"],["ajouter","Ajouter un point de commande (va-et-vient sans fil)"],["centraliser","Tout éteindre d'un geste, scénarios"]]},
   {id:"neutre",q:"Le neutre arrive-t-il dans la boîte de l'interrupteur ?",hint:"Fil bleu derrière l'interrupteur. Souvent absent dans les installations anciennes : demander une photo du câblage.",opts:[["oui","Oui"],["non","Non"],["nsp","Ne sait pas"]]},
   {id:"charge",q:"Type d'éclairage ?",opts:[["led","LED (ampoules, spots)"],["ledfaible","Petite LED (moins de 10 W au total)"],["halo","Halogène / incandescence"],["ruban","Ruban LED avec alimentation"]]},
   {id:"varia",q:"Variation souhaitée ?",opts:[["non","Non, marche / arrêt"],["oui","Oui, variation"]]},
   {id:"eco",q:"Écosystème déjà en place ?",hint:"La marque de la box ou de l'appli fixe le protocole : on ne mélange pas sans passerelle.",opts:[["aucun","Aucun"],["legrand","Legrand with Netatmo (Home + Control)"],["deltadore","Delta Dore (Tydom, Tyxia)"],["somfy","Somfy"],["autre","Autre (Hager, Schneider Wiser…)"]]},
   {id:"pilot",q:"Pilotage voulu ?",opts:[["local","Local seulement (sans box)"],["appli","Smartphone et voix (avec box)"]]}
  ],
  example:{install:"remplacer",neutre:"nsp",charge:"led",varia:"non",eco:"aucun",pilot:"appli"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   const dd=a.eco==="deltadore"||(a.eco==="aucun"&&a.install==="ajouter");
   const lg=a.eco==="legrand"||(a.eco==="aucun"&&a.install!=="ajouter");
   if(a.eco==="somfy"){title="Récepteur d'éclairage compatible Somfy";why="Le client a déjà une box Somfy : on reste dans son protocole pour tout piloter depuis la même appli.";prod.push("Récepteur éclairage Somfy (micromodule)","Point de commande sans fil Somfy");}
   else if(a.eco==="autre"){title="Micromodule de la marque du client";why="Rester sur le protocole de la box existante (Hager, Schneider Wiser…) ; sinon vérifier la compatibilité Matter ou passer par une passerelle.";prod.push("Micromodule éclairage de la même marque que la box");}
   else if(dd){
     title=a.install==="ajouter"?(a.neutre==="oui"?"Pack va-et-vient Tyxia 501 avec neutre (Delta Dore)":"Émetteur Tyxia 2600 + récepteur éclairage Delta Dore"):"Récepteur éclairage Tyxia (Delta Dore) derrière l'interrupteur";
     why=a.install==="ajouter"?"Crée un va-et-vient à partir d'un interrupteur existant, sans saignée : l'émetteur sur pile se colle au mur, le récepteur coupe la lampe.":"Le récepteur radio X3D se loge derrière l'interrupteur et garde le retour d'état dans l'appli Tydom.";
     prod.push(a.install==="ajouter"?"Pack Tyxia 501 (émetteur 2600 + récepteur 5610) ou émetteur Tyxia 2600 seul":"Récepteur éclairage Tyxia (marche / arrêt ou variation)");
     if(a.pilot==="appli") prod.push("Box Tydom Home pour l'appli et la voix");
   } else {
     title=a.install==="centraliser"?"Pack de démarrage Legrand with Netatmo + commande sans fil":"Interrupteur connecté Céliane / dooxie with Netatmo";
     why=a.install==="centraliser"?"La commande « Départ » éteint toutes les lumières et ferme les volets d'un geste ; l'appli Home + Control gère les scénarios.":"Remplace l'interrupteur existant : commande locale, à distance par l'appli Home + Control ou par la voix.";
     prod.push(a.pilot==="appli"?"Pack de démarrage with Netatmo (module Control + interrupteur connecté)":"Interrupteur connecté with Netatmo","Commande sans fil (va-et-vient, commande générale)");
     if(a.charge==="ledfaible"||a.neutre!=="oui") prod.push("Compensateur LED (livré avec certains interrupteurs, pour LED de 5 à 10 W)");
   }
   if(a.neutre==="non") warns.push("Pas de neutre : prendre un produit « sans neutre ». Avec des LED de faible puissance, prévoir un compensateur pour éviter le scintillement.");
   if(a.neutre==="nsp") notes.push("Neutre inconnu : faire démonter l'interrupteur (couper au tableau) et regarder si un fil bleu est présent avant de vendre.");
   if(a.varia==="oui") notes.push("Variation : ampoules marquées « dimmables » obligatoires, et récepteur variateur (pas un simple marche / arrêt).");
   if(a.charge==="ruban") notes.push("Ruban LED : le module commande le 230 V de l'alimentation du ruban. Pour varier, alimentation et module doivent être compatibles.");
   if(a.charge==="halo") notes.push("Halogène : vérifier la puissance maximale du récepteur (notice) et proposer le passage en LED.");
   if(a.pilot==="local") notes.push("Sans box : commande locale et sans fil seulement, pas d'appli, pas de scénarios. La box peut s'ajouter plus tard dans la même marque.");
   return {title,why,
    kv:[["Neutre",{oui:"Présent",non:"Absent : produit sans neutre",nsp:"À vérifier"}[a.neutre]],["Éclairage",{led:"LED",ledfaible:"LED faible puissance",halo:"Halogène",ruban:"Ruban LED"}[a.charge]],["Commande",a.varia==="oui"?"Variation":"Marche / arrêt"],["Pilotage",a.pilot==="appli"?"Appli + voix (box)":"Local"]],
    prod,
    elec:["Circuit éclairage : 1,5 mm², disjoncteur 16 A maximum, 8 points lumineux par circuit (NF C 15-100)","Micromodule : boîte d'encastrement profonde pour loger le module derrière l'appareillage","Couper le circuit au tableau avant toute intervention","Respecter les puissances mini et maxi du récepteur (notice)"],
    notes,warns};
  },
  problems:[
   {t:"La LED clignote ou reste faiblement allumée",tags:["Performance"],ask:["Le produit est-il « sans neutre » ?","Puissance totale des ampoules ?","Depuis la pose du module ?"],
    causes:[["Charge trop faible pour un produit sans neutre","Moins de 5 à 10 W de LED","Ajouter un compensateur LED, ou passer en produit avec neutre"],["Ampoule de mauvaise qualité","Essai avec une autre ampoule","Ampoule LED de marque"]],prod:["Compensateur LED","Ampoules LED dimmables"]},
   {t:"La variation grésille ou saute",tags:["Performance"],ask:["Les ampoules sont-elles dimmables ?","Module marche / arrêt ou variateur ?"],
    causes:[["Ampoule non dimmable","Logo absent sur l'emballage","Ampoules dimmables"],["Puissance mini du variateur non atteinte","Notice du récepteur","Ajouter une ampoule ou un compensateur"]],prod:["Ampoules LED dimmables","Récepteur variateur"]},
   {t:"Plus de réponse dans l'appli, mais l'interrupteur marche",tags:["Ne fonctionne pas"],ask:["Nouvelle box Internet ou nouveau mot de passe Wi-Fi ?","La box domotique est-elle allumée ?"],
    causes:[["Box domotique hors ligne","Voyant de la box","Redémarrer la box, vérifier le câble RJ45 ou le Wi-Fi"],["Box Internet changée","Changement d'opérateur","Reconfigurer la passerelle dans l'appli"]],prod:["Câble RJ45","Répéteur Wi-Fi"]},
   {t:"Impossible d'appairer le module",tags:["Ne fonctionne pas"],ask:["Même marque que la box ?","Le module a-t-il déjà été appairé ailleurs ?"],
    causes:[["Protocole différent","Marque du module ≠ marque de la box","Prendre la gamme de la box"],["Module déjà associé","Ancienne installation","Remise à zéro du module (notice)"]],prod:[]},
   {t:"La commande sans fil ne marche qu'à courte distance",tags:["Performance"],ask:["Quand la pile a-t-elle été changée ?","Murs en béton, métal entre les deux ?"],
    causes:[["Pile faible","Voyant faible ou absent","Pile neuve (souvent CR2032 ou lithium)"],["Obstacles","Béton armé, tableau métallique","Rapprocher, ajouter un produit secteur qui relaie (réseau maillé)"]],prod:["Piles CR2032 / lithium"]}
  ]
 },

 priseco: {
  name: "Prises connectées",
  questions:[
   {id:"appareil",q:"Qu'est-ce qui sera piloté ?",opts:[["prise","Appareil sur prise (lampe, box, électroménager)"],["radiateur","Radiateur en sortie de câble"],["ce","Chauffe-eau"],["ext","Prise extérieure (jardin, terrasse)"]]},
   {id:"pose",q:"Pose souhaitée ?",opts:[["encastre","Encastrée (remplace une prise murale)"],["mobile","Prise mobile (à brancher)"]]},
   {id:"mesure",q:"Suivre la consommation ?",opts:[["oui","Oui"],["non","Non"]]},
   {id:"eco",q:"Écosystème déjà en place ?",opts:[["aucun","Aucun"],["legrand","Legrand with Netatmo"],["deltadore","Delta Dore"],["autre","Autre"]]}
  ],
  example:{appareil:"prise",pose:"encastre",mesure:"oui",eco:"aucun"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.appareil==="radiateur"){title="Sortie de câble connectée fil pilote";why="Remplace la sortie de câble du radiateur : pilotage par l'appli (confort, éco, hors-gel) sans changer d'appareil.";prod.push("Sortie de câble connectée fil pilote 3 000 W (Legrand)");notes.push("Le radiateur doit avoir un fil pilote (noir ou gris). Puissance du radiateur ≤ 3 000 W.");}
   else if(a.appareil==="ce"){title="Pilotage du chauffe-eau par contacteur ou gestionnaire";why="Le chauffe-eau reste sur son circuit dédié et sa sortie de câble ; on pilote par contacteur heures creuses ou gestionnaire d'énergie connecté.";prod.push("Contacteur jour / nuit","Gestionnaire d'énergie connecté (ou routeur solaire)");warns.push("Ne jamais brancher un chauffe-eau sur une prise, même connectée : circuit dédié 2,5 mm² / 20 A et sortie de câble.");}
   else if(a.appareil==="ext"){title="Prise extérieure étanche pilotée";why="Pour l'éclairage de jardin ou une pompe : prise étanche commandée par un module connecté.";prod.push("Prise étanche (Plexo ou équivalent, IP adapté à l'extérieur)","Module connecté dans une boîte à l'intérieur ou prise connectée de la marque");notes.push("Circuit extérieur protégé par différentiel 30 mA ; câble enterré sous fourreau TPC rouge.");}
   else if(a.pose==="mobile"){title="Prise mobile connectée";why="Se branche sur une prise existante, sans travaux : idéal pour une lampe, une box ou un petit appareil.";prod.push(a.eco==="deltadore"?"Prise connectée Delta Dore":"Prise mobile connectée Céliane with Netatmo (Legrand)");}
   else {title="Prise de courant connectée encastrée 16 A";why="Remplace une prise murale : marche / arrêt à distance, programmation, et mesure de la consommation selon le modèle.";prod.push(a.eco==="deltadore"?"Prise connectée Delta Dore (gamme de la box)":"Prise connectée Céliane ou dooxie with Netatmo 16 A (Legrand)","Enjoliveur et plaque de la même gamme");if(a.eco!=="legrand"&&a.eco!=="deltadore")prod.push("Pack de démarrage with Netatmo si le client n'a pas de box");}
   if(a.mesure==="oui"&&a.appareil==="prise") notes.push("Mesure : les prises with Netatmo indiquent la consommation de l'appareil branché dans l'appli.");
   if(a.eco==="autre") notes.push("Rester dans la marque de la box du client ou vérifier la compatibilité Matter.");
   return {title,why,
    kv:[["Usage",{prise:"Appareil sur prise",radiateur:"Radiateur (fil pilote)",ce:"Chauffe-eau",ext:"Extérieur"}[a.appareil]],["Charge maxi",a.appareil==="radiateur"?"3 000 W":a.appareil==="ce"?"Circuit dédié 20 A":"16 A · 3 680 W"],["Mesure",a.mesure==="oui"?"Oui":"Non"]],
    prod,
    elec:["Prises 16 A : 1,5 mm² / 16 A (8 prises maxi) ou 2,5 mm² / 20 A (12 prises maxi)","Une prise connectée 16 A supporte au plus 3 680 W","Gros électroménager : sur son circuit dédié, avec une prise connectée annoncée compatible par le fabricant","Différentiel 30 mA"],
    notes,warns};
  },
  problems:[
   {t:"La prise connectée coupe toute seule",tags:["Disjoncte"],ask:["Quel appareil est branché ?","Puissance de l'appareil ?"],
    causes:[["Surcharge (plus de 16 A)","Plaque de l'appareil","Brancher l'appareil sur un circuit dédié"],["Programmation active","Plages horaires dans l'appli","Vérifier les automatisations"]],prod:[]},
   {t:"La prise ne répond plus à l'appli",tags:["Ne fonctionne pas"],ask:["La box domotique est-elle en ligne ?","Le bouton local de la prise fonctionne-t-il ?"],
    causes:[["Box hors ligne","Voyant de la box","Redémarrer, vérifier la connexion Internet"],["Prise trop loin","Distance, murs","Ajouter un produit secteur qui relaie"]],prod:["Répéteur"]},
   {t:"Le radiateur ne suit pas la sortie de câble connectée",tags:["Programmation"],ask:["Le fil pilote est-il raccordé ?","Le radiateur est-il en mode programmation ?"],
    causes:[["Fil pilote non raccordé","Fil noir ou gris isolé","Raccorder le fil pilote"],["Radiateur en mode local","Menu de l'appareil","Passer en mode « fil pilote »"]],prod:[]}
  ]
 },

 voletco: {
  name: "Volets roulants connectés",
  questions:[
   {id:"moteur",q:"Type de moteur ?",hint:"Inter montée / descente filaire = moteur filaire. Télécommande d'origine = moteur radio déjà intégré.",opts:[["filaire","Filaire 3 ou 4 fils (inter montée / descente)"],["rts","Radio Somfy RTS"],["io","Radio Somfy io"],["autre","Autre radio d'origine"],["nsp","Ne sait pas"]]},
   {id:"couple",q:"Courant ou couple du moteur ?",hint:"Sur l'étiquette du moteur ou dans la notice.",opts:[["c30","Jusqu'à 30 Nm (1 A maxi)"],["c80","30 à 80 Nm (2 A maxi)"],["nsp","Ne sait pas"]]},
   {id:"nb",q:"Combien de volets ?",opts:[["1","1"],["3","2 à 4"],["6","5 et plus"]]},
   {id:"cmd",q:"Commande voulue ?",opts:[["indiv","Individuelle (un point de commande par volet)"],["centr","Centralisée (tout fermer d'un geste)"],["appli","Smartphone, voix, horaires"]]},
   {id:"eco",q:"Écosystème déjà en place ?",opts:[["aucun","Aucun"],["legrand","Legrand with Netatmo"],["deltadore","Delta Dore"],["somfy","Somfy"]]},
   {id:"fumee",q:"Ouverture automatique en cas de fumée ?",opts:[["non","Non"],["oui","Oui"]]}
  ],
  example:{moteur:"filaire",couple:"c30",nb:"3",cmd:"appli",eco:"aucun",fumee:"non"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   const rcp=a.couple==="c30"?"Tyxia 5630 (1 A, 30 Nm)":"Tyxia 5730 (2 A, 80 Nm)";
   if(a.moteur==="rts"||a.moteur==="io"||a.moteur==="autre"){
     title=a.moteur==="autre"?"Rester sur la marque du moteur radio":"Rester sur la gamme Somfy "+(a.moteur==="io"?"io":"RTS");
     why="Le moteur a déjà sa radio : un récepteur filaire (Tyxia, Yokis, dooxie) ne peut pas le commander. On ajoute des points de commande et la box de la même marque.";
     prod.push(a.moteur==="io"?"Point de commande io supplémentaire":a.moteur==="rts"?"Point de commande RTS supplémentaire":"Télécommande de la marque du moteur","Box de la marque pour l'appli");
     if(a.moteur==="rts") notes.push("RTS est unidirectionnel : pas de retour de position dans l'appli. io renvoie la position du volet.");
     warns.push("Le prêt-à-poser dooxie de Legrand n'est pas compatible avec les volets à commande radio.");
   } else if(a.eco==="legrand"||(a.eco==="aucun"&&a.cmd==="centr"&&a.nb!=="1")){
     title=a.cmd==="appli"?"Commandes de volet connectées with Netatmo (Legrand)":"Prêt-à-poser : centraliser les volets (dooxie, Legrand)";
     why="Commande montée / descente / stop locale, centralisation sans tirer de fils, et pilotage par l'appli Home + Control avec le pack de démarrage.";
     prod.push("Commande de volet connectée with Netatmo (1 par volet)","Commande sans fil de centralisation (pile CR2032)");
     if(a.cmd==="appli") prod.push("Pack de démarrage with Netatmo (module Control)");
     notes.push("Compatible avec les volets à butée mécanique ou électronique.");
   } else if(a.eco==="somfy"){
     title="Récepteur ou moteur Somfy compatible avec la box";why="Le client a une box Somfy : rester dans son protocole pour garder une seule appli.";prod.push("Récepteur volet Somfy pour moteur filaire");
   } else {
     title=a.nb!=="1"&&a.cmd!=="indiv"?"Pack volets roulants connectés Tyxia 642 (Delta Dore)":"Récepteur volet roulant "+rcp;
     why="Récepteur radio X3D derrière l'interrupteur : commande individuelle ou par groupe, retour d'état de la position et 2 positions favorites.";
     prod.push("Récepteur "+rcp+" (1 par volet)");
     if(a.cmd==="centr"||a.cmd==="appli") prod.push("Télécommande Tyxia 1700, 5 canaux");
     if(a.cmd==="appli") prod.push("Box Tydom Home pour l'appli et la voix");
     if(a.cmd==="indiv"&&a.eco==="aucun") notes.push("Commande locale sans radio : récepteur filaire Tyxia 3730 (jusqu'à 2 A, inter ou bouton-poussoir). Autre option : pack prêt-à-poser Yokis (MVR500ER + TLM1T45), centralisable par fil pilote.");
   }
   if(a.couple==="nsp"&&a.moteur==="filaire") warns.push("Courant moteur inconnu : relever l'étiquette, ou prendre le récepteur 2 A (80 Nm), qui couvre aussi les petits moteurs.");
   if(a.moteur==="nsp") warns.push("Identifier le moteur avant de vendre : inter filaire montée / descente ou télécommande d'origine ? Marque et étiquette du moteur ?");
   if(a.fumee==="oui") prod.push("Pack Tyxia 642 + détecteur de fumée Delta Dore compatible : les volets s'ouvrent en cas de fumée");
   return {title,why,
    kv:[["Moteur",{filaire:"Filaire",rts:"Somfy RTS",io:"Somfy io",autre:"Radio d'origine",nsp:"À identifier"}[a.moteur]],["Récepteur",a.moteur==="filaire"?rcp:"Selon marque du moteur"],["Volets",{"1":"1","3":"2 à 4","6":"5 et plus"}[a.nb]],["Commande",{indiv:"Individuelle",centr:"Centralisée",appli:"Appli + voix"}[a.cmd]]],
    prod,
    elec:["Circuit volets : 1,5 mm², disjoncteur 16 A, un circuit dédié pour l'ensemble (2 circuits conseillés)","Moteur 4 fils : phase montée, phase descente, neutre, terre","Récepteur choisi selon le courant du moteur (1 A ≈ 30 Nm, 2 A ≈ 80 Nm sur la gamme Tyxia)","Ne jamais relier deux inters filaires sur un même moteur sans module prévu : risque d'envoyer montée et descente en même temps"],
    notes,warns};
  },
  problems:[
   {t:"Le volet part dans le mauvais sens",tags:["Programmation"],ask:["Juste après la pose du module ?","Tous les volets ou un seul ?"],
    causes:[["Fils montée et descente inversés","Raccordement du récepteur","Inverser les deux phases moteur ou le sens dans l'appli"]],prod:[]},
   {t:"Le volet s'arrête avant la fin de course",tags:["Performance"],ask:["Volet récent ou ancien ?","Courant du moteur ?"],
    causes:[["Fins de course mal réglées","Réglage du moteur","Régler les fins de course (outil de réglage)"],["Récepteur sous-dimensionné","Courant moteur > courant du récepteur","Récepteur 2 A (80 Nm)"],["Tablier qui frotte ou gèle","Coulisses","Nettoyer les coulisses"]],prod:["Récepteur 80 Nm","Outil de réglage fin de course"]},
   {t:"Le volet ne répond plus à l'appli",tags:["Ne fonctionne pas"],ask:["L'inter local marche-t-il ?","La box est-elle en ligne ?"],
    causes:[["Box hors ligne","Voyant de la box","Redémarrer, vérifier Internet"],["Portée radio insuffisante","Distance, murs","Rapprocher ou ajouter un relais"]],prod:["Répéteur"]},
   {t:"Le volet ne répond plus du tout",tags:["Ne fonctionne pas"],ask:["Disjoncteur des volets enclenché ?","Après un orage ou une coupure ?"],
    causes:[["Disjoncteur déclenché","Tableau","Réenclencher"],["Sécurité thermique du moteur","Après plusieurs manœuvres de suite","Attendre 15 à 20 minutes"],["Pile de la télécommande vide","Voyant","Pile neuve"]],prod:["Piles"]},
   {t:"Volet radio Somfy qui ne réagit pas au récepteur filaire",tags:["Ne fonctionne pas"],ask:["Le moteur a-t-il une télécommande d'origine ?"],
    causes:[["Moteur radio intégré","Télécommande RTS ou io","Revenir à une commande de la marque du moteur"]],prod:[]}
  ]
 },

 domobox: {
  name: "Box et automatisations",
  questions:[
   {id:"usages",q:"Que veut automatiser le client ?",opts:[["volets","Volets et éclairage"],["chauffage","Chauffage et énergie"],["securite","Sécurité (alarme, caméras, détecteurs)"],["tout","Toute la maison"]]},
   {id:"eco",q:"Écosystème déjà en place ?",opts:[["aucun","Aucun"],["legrand","Legrand with Netatmo"],["deltadore","Delta Dore"],["somfy","Somfy"],["autre","Autre"]]},
   {id:"logement",q:"Logement ?",opts:[["neuf","Neuf ou grosse rénovation"],["renov","Rénovation sans travaux"]]},
   {id:"scenario",q:"Scénario prioritaire ?",opts:[["depart","Départ : tout éteindre, tout fermer"],["soleil","Volets selon soleil ou horaires"],["presence","Simulation de présence"],["energie","Heures creuses ou surplus solaire"],["fumee","Sécurité fumée"]]},
   {id:"internet",q:"Box Internet à proximité ?",opts:[["oui","Oui"],["non","Non, Wi-Fi faible"]]}
  ],
  example:{usages:"tout",eco:"aucun",logement:"renov",scenario:"depart",internet:"oui"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.eco==="deltadore"||(a.eco==="aucun"&&(a.usages==="securite"||a.usages==="tout"))){title="Box domotique Tydom Home (Delta Dore)";why="Couvre la protection des biens, le confort thermique, les ouvrants, l'éclairage et l'affichage des consommations, depuis le smartphone ou la voix.";prod.push("Box Tydom Home","Produits radio X3D : récepteurs Tyxia, détecteurs, thermostats Delta Dore");}
   else if(a.eco==="legrand"||(a.eco==="aucun"&&a.usages==="volets")){title="Pack de démarrage Legrand with Netatmo";why="Le module Control et l'appli Home + Control pilotent éclairage, prises et volets, avec des automatisations à conditions multiples (météo, production solaire…).";prod.push("Pack de démarrage with Netatmo","Commande « Départ » sans fil");}
   else if(a.eco==="somfy"){title="Box Somfy";why="Le client a des moteurs Somfy : la box de la marque garde tout dans une seule appli.";prod.push("Box Somfy compatible io / RTS");}
   else if(a.usages==="chauffage"){title="Gestionnaire d'énergie connecté (Schneider Wiser ou équivalent)";why="Pilote chauffage, eau chaude et délestage, et affiche la consommation par poste.";prod.push("Gestionnaire d'énergie connecté","Modules fil pilote ou thermostats compatibles");}
   else {title="Passerelle de la marque déjà installée";why="Rester sur le protocole existant, ou vérifier la compatibilité Matter avant d'ajouter une autre marque.";prod.push("Passerelle de la marque du client");}
   const S={depart:["Commande « Départ » : tout éteindre, fermer les volets, baisser le chauffage","Récepteurs éclairage et volets"],soleil:["Automatisme horaire ou astronomique (lever / coucher du soleil)","Récepteurs volets"],presence:["Mode vacances : allumages aléatoires le soir","Récepteurs éclairage"],energie:["Gestionnaire d'énergie : lancer chauffe-eau ou appareils en heures creuses ou sur surplus","Sortie de câble ou prise connectée"],fumee:["Détecteur de fumée compatible relié à la box","Pack volets Tyxia 642 : ouverture en cas de fumée"]}[a.scenario];
   prod.push(...S);
   if(a.internet==="non") notes.push("Box domotique raccordée en RJ45 sur la box Internet de préférence ; sinon un répéteur ou un CPL.");
   if(a.logement==="neuf") notes.push("Neuf : placer la box dans le coffret de communication (GTL), prévoir RJ45 et 20 % de place libre au tableau.");
   notes.push("Une automatisation = un déclencheur (heure, soleil, capteur, géolocalisation, bouton, voix) + une condition facultative + des actions.");
   if(a.eco==="aucun") notes.push("Choisir une seule marque de box pour toute la maison : on ne mélange pas les protocoles sans passerelle.");
   return {title,why,
    kv:[["Usages",{volets:"Volets + éclairage",chauffage:"Chauffage + énergie",securite:"Sécurité",tout:"Toute la maison"}[a.usages]],["Scénario",{depart:"Départ",soleil:"Soleil / horaires",presence:"Présence simulée",energie:"Énergie",fumee:"Fumée"}[a.scenario]],["Liaison",a.internet==="oui"?"RJ45 sur la box Internet":"Répéteur ou CPL"]],
    prod,
    elec:["Box : sur prise ou dans le coffret de communication, liaison RJ45 à la box Internet conseillée","Coffret de communication et prises RJ45 obligatoires en neuf (NF C 15-100)","Tableau : garder au moins 20 % d'emplacements libres","Tous les produits doivent parler le protocole de la box (X3D, Zigbee, io…)"],
    notes,warns};
  },
  problems:[
   {t:"La box est hors ligne",tags:["Ne fonctionne pas"],ask:["Box Internet changée ?","Voyant de la box domotique ?"],
    causes:[["Coupure Internet ou box Internet changée","Voyant, appli","Redémarrer les deux box, reconfigurer la liaison"],["Câble RJ45 débranché","Câble","Rebrancher ou remplacer le câble"]],prod:["Câble RJ45"]},
   {t:"Le scénario ne se déclenche pas",tags:["Programmation"],ask:["Déclencheur horaire, soleil ou géolocalisation ?","Le téléphone a-t-il l'autorisation de localisation ?"],
    causes:[["Heure ou fuseau mal réglé","Réglages de la box","Corriger, activer l'heure automatique"],["Géolocalisation bloquée","Réglages du téléphone","Autoriser la localisation « toujours » pour l'appli"],["Condition jamais remplie","Règle trop stricte","Simplifier la condition"]],prod:[]},
   {t:"Un produit n'apparaît pas dans l'appli",tags:["Ne fonctionne pas"],ask:["Même marque que la box ?","Produit à portée ?"],
    causes:[["Protocole différent","Marque","Produit de la gamme de la box"],["Appairage non terminé","Mode association","Relancer l'association (notice), remise à zéro si besoin"]],prod:[]}
  ]
 },

 portailco: {
  name: "Portail et garage connectés",
  questions:[
   {id:"exist",q:"Le portail est-il déjà motorisé ?",opts:[["oui","Oui, motorisé"],["non","Non, à motoriser"]]},
   {id:"type",q:"Type ?",opts:[["coul","Portail coulissant"],["batt","Portail battant"],["garage","Porte de garage"]]},
   {id:"dim",q:"Dimensions et poids ?",opts:[["petit","Standard (battant ≤ 2,5 m et 300 kg par vantail, coulissant ≤ 400 kg)"],["grand","Grand ou lourd"]]},
   {id:"pilot",q:"Pilotage voulu ?",opts:[["telec","Télécommande seule"],["appli","Smartphone à distance"],["domo","Intégré à la box domotique"]]}
  ],
  example:{exist:"oui",type:"batt",dim:"petit",pilot:"domo"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.exist==="oui"){
     if(a.pilot==="telec"){title="Télécommande supplémentaire de la marque de l'automatisme";why="Le client veut juste une commande de plus : relever la marque et la fréquence de l'automatisme.";prod.push("Télécommande compatible (même marque, même fréquence)");}
     else {title="Micromodule à contact sec (ex. Hager TRM694G)";why="Envoie une impulsion d'ouverture à l'automatisme existant : le portail devient pilotable depuis la box ou l'appli.";prod.push("Micromodule émetteur / récepteur contact sec (1 sortie 4 A libre de potentiel)",a.pilot==="domo"?"Box de la même marque que le micromodule":"Passerelle de la marque");notes.push("Automatisme Came Connect Line : pilotage à distance par la passerelle CONNECT GW (GSM, Wi-Fi ou LAN).");}
   } else if(a.type==="coul"){title=a.dim==="petit"?"Kit Came BXV400 Connect Line 24 V":"Kit Came BXV600 Connect Line 24 V";why=a.dim==="petit"?"Portail coulissant jusqu'à 14 m et 400 kg ; connexion cloud, ouverture piéton, ralentissement en fin de course.":"Portail coulissant jusqu'à 18 m et 600 kg ; connexion cloud, ouverture piéton.";prod.push("Kit complet : automatisme, 2 télécommandes, photocellules selon composition");}
   else if(a.type==="batt"){title=a.dim==="petit"?"Kit Came AXI Connect Line 24 V (vis sans fin)":"Kit Came AX030K01 24 V";why=a.dim==="petit"?"2 battants jusqu'à 2,5 m et 300 kg par vantail ; passerelle CONNECT GW pour le pilotage à distance.":"2 battants jusqu'à 3 m ou 500 kg par vantail ; photocellules et clignotant fournis.";prod.push("Kit complet avec armoire de commande et télécommandes");if(a.dim==="grand"&&a.pilot!=="telec")prod.push("Micromodule contact sec pour le pilotage connecté");}
   else {title="Automatisme de porte de garage + module contact sec";why="Motorisation de la porte, puis micromodule pour l'ouvrir depuis l'appli.";prod.push("Automatisme porte basculante ou sectionnelle","Micromodule contact sec");}
   if(a.pilot!=="telec") notes.push("Prévoir la couverture Wi-Fi ou GSM au niveau du portail selon la passerelle.");
   return {title,why,
    kv:[["Portail",{coul:"Coulissant",batt:"Battant",garage:"Garage"}[a.type]],["Existant",a.exist==="oui"?"Déjà motorisé":"À motoriser"],["Pilotage",{telec:"Télécommande",appli:"Appli",domo:"Box domotique"}[a.pilot]]],
    prod,
    elec:["Alimentation de l'automatisme : circuit et protection selon la notice, différentiel 30 mA","Câble enterré sous fourreau TPC rouge avec grillage avertisseur","Contact sec : sortie libre de potentiel, jamais de 230 V sur l'entrée de commande de l'automatisme","Sécurités (photocellules, clignotant) : installer celles prévues par le fabricant"],
    notes,warns};
  },
  problems:[
   {t:"Le portail ne réagit plus à l'appli",tags:["Ne fonctionne pas"],ask:["La télécommande marche-t-elle ?","Passerelle en ligne ?"],
    causes:[["Passerelle hors ligne","Voyant, Wi-Fi au portail","Redémarrer, rapprocher ou répéteur"],["Contact sec mal raccordé","Bornes de l'armoire","Contrôler le raccordement (notice)"]],prod:["Répéteur Wi-Fi"]},
   {t:"Le portail s'arrête et repart",tags:["Performance","Sécurité"],ask:["Photocellules propres et alignées ?","Obstacle, végétation ?"],
    causes:[["Photocellules sales ou désalignées","Voyant des cellules","Nettoyer, réaligner"],["Détection d'obstacle trop sensible","Réglage de l'armoire","Réglage par l'installateur"]],prod:["Photocellules"]},
   {t:"La télécommande ne porte plus",tags:["Performance"],ask:["Pile changée quand ?"],
    causes:[["Pile faible","Voyant faible","Pile neuve"],["Antenne débranchée","Antenne de l'armoire","Reconnecter l'antenne"]],prod:["Piles","Antenne"]}
  ]
 },

 regul: {
  name: "Régulation & domotique",
  questions:[
   {id:"equip",q:"Que veut piloter le client ?",opts:[["rad","Radiateurs électriques"],["pac","PAC ou chaudière"],["ce","Chauffe-eau"],["global","Toute la maison (consommation)"]]},
   {id:"filpilote",q:"Fil pilote câblé (pour les radiateurs) ?",opts:[["oui","Oui"],["non","Non / ne sait pas"]]},
   {id:"tech",q:"Technologie souhaitée ?",opts:[["filaire","Filaire"],["radio","Radio (sans travaux)"],["connect","Connecté (smartphone)"]]},
   {id:"obj",q:"Objectif principal ?",opts:[["eco","Économies"],["confort","Confort"],["delest","Éviter que ça disjoncte"],["suivi","Suivre la consommation"]]},
   {id:"pv",q:"Panneaux solaires ?",opts:[["non","Non"],["oui","Oui"]]}
  ],
  example:{equip:"rad",filpilote:"oui",tech:"connect",obj:"eco",pv:"non"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.obj==="delest"){title="Délesteur ou gestionnaire d'énergie";why="Coupe temporairement le chauffage quand un gros appareil démarre, pour rester sous l'abonnement.";prod.push("Délesteur 1 à 3 voies (modulaire)","Ou gestionnaire d'énergie avec délestage par fil pilote");}
   else if(a.equip==="rad"){
     if(a.filpilote==="oui"){title=a.tech==="connect"?"Gestionnaire d'énergie connecté (fil pilote)":"Centrale de programmation fil pilote";why="Programme toutes les zones depuis le tableau par le fil pilote déjà câblé.";}
     else {title=a.tech==="filaire"?"Câbler un fil pilote + centrale de programmation":"Modules radio fil pilote ou radiateurs connectés";why="Sans fil pilote, on pilote chaque radiateur par radio, sans travaux.";}
   } else if(a.equip==="pac"){title="Thermostat d'ambiance programmable";why="Commande la PAC ou la chaudière selon la température réelle de la pièce.";prod.push(a.tech==="filaire"?"Thermostat filaire (contact sec)":a.tech==="radio"?"Thermostat radio avec récepteur":"Thermostat connecté compatible avec la marque (vérifier la compatibilité)");}
   else if(a.equip==="ce"){title=a.pv==="oui"?"Routeur solaire pour chauffe-eau":"Contacteur heures creuses (ou programmateur)";why=a.pv==="oui"?"Envoie le surplus des panneaux dans le chauffe-eau au lieu de le revendre.":"Chauffe l'eau pendant les heures creuses, au tarif le plus bas.";}
   else {title="Gestionnaire d'énergie avec lecture du compteur";why="Mesure la consommation par poste et pilote chauffage, eau chaude et délestage.";prod.push("Module de lecture du compteur (prise téléinformation)","Tores de mesure par circuit");}
   if(a.pv==="oui"&&a.equip!=="ce") notes.push("Avec des panneaux : penser au routeur solaire pour le chauffe-eau et au pilotage des gros appareils sur le surplus.");
   if(a.tech==="connect") notes.push("Vérifier la couverture Wi-Fi à l'emplacement du boîtier.");
   if(a.equip==="pac")notes.push("Compatibilité avant de vendre un thermostat : contact sec (marche/arrêt) = universel ; OpenTherm = modulation sur de nombreuses chaudières (vérifier la notice) ; eBUS = protocole Vaillant / Saunier Duval (thermostats de la marque) ; Frisquet, De Dietrich, Atlantic : souvent leurs propres thermostats radio. Toujours vérifier la liste de compatibilité du fabricant.");
   return {title,why,
    kv:[["Équipement",{rad:"Radiateurs électriques",pac:"PAC / chaudière",ce:"Chauffe-eau",global:"Toute la maison"}[a.equip]],["Technologie",{filaire:"Filaire",radio:"Radio",connect:"Connecté"}[a.tech]],["Objectif",{eco:"Économies",confort:"Confort",delest:"Délestage",suivi:"Suivi de consommation"}[a.obj]]],
    prod,
    elec:["Fil pilote sur le même disjoncteur et le même différentiel que le radiateur","Modules au tableau : prévoir la place (modules de 17,5 mm)","Thermostat de chaudière/PAC : raccordement sur le contact prévu (notice)"],
    notes,warns};
  },
  problems:[
   {t:"Le thermostat ne commande plus la chaudière ou la PAC",tags:["Ne fonctionne pas","Programmation"],ask:["Thermostat radio : piles changées ?","Le voyant du récepteur s'allume-t-il ?"],
    causes:[["Piles usées","Écran faible","Piles neuves"],["Perte d'appairage radio","Voyant du récepteur","Refaire l'appairage (notice)"],["Contact mal raccordé","Bornier de la chaudière","Contrôler le raccordement"]],prod:["Piles","Thermostat de remplacement"]},
   {t:"Le module connecté se déconnecte",tags:["Ne fonctionne pas"],ask:["Nouvelle box ou nouveau mot de passe ?","Distance à la box ?"],
    causes:[["Wi-Fi modifié","Changement de box","Reconfigurer le module"],["Signal trop faible","Distance, murs","Répéteur Wi-Fi"]],prod:["Répéteur Wi-Fi"]},
   {t:"Le délestage coupe le chauffage trop souvent",tags:["Performance"],ask:["Quel abonnement ?","Quels appareils tournent en même temps ?"],
    causes:[["Seuil réglé trop bas","Réglage du délesteur","Ajuster au calibre du disjoncteur général"],["Abonnement trop juste","Consommation réelle","Augmenter les kVA"]],prod:["Délesteur réglable"]},
   {t:"La programmation est décalée d'une heure",tags:["Programmation"],ask:["Depuis le changement d'heure ?"],
    causes:[["Pas de passage automatique à l'heure d'été/hiver","Menu horloge","Régler l'heure, activer le changement automatique"],["Pile de sauvegarde HS","Heure perdue après coupure","Remplacer la pile ou l'appareil"]],prod:[]}
  ]
 },

 cables: {
  name: "Câbles & conduits",
  questions:[
   {id:"usage",q:"Pour quoi faire ?",opts:[["encastre","Circuit encastré (cloisons, murs)"],["apparent","Circuit apparent (garage, cave)"],["enterre","Câble enterré (abri, portail, PAC)"],["annexe","Alimenter un bâtiment annexe"],["souple","Raccorder un appareil mobile (RNF)"],["reseau","Réseau RJ45 (courants faibles)"]]},
   {id:"amp",q:"Protection du circuit ?",opts:[["16","16 A"],["20","20 A"],["32","32 A"],["40","40 A et plus"]]},
   {id:"long",q:"Longueur ?",opts:[["court","< 20 m"],["moyen","20 à 50 m"],["long","> 50 m"]]},
   {id:"phase",q:"Alimentation ?",opts:[["mono","Monophasé"],["tri","Triphasé"]]}
  ],
  example:{usage:"enterre",amp:"20",long:"moyen",phase:"mono"},
  rec(a){
   if(a.usage==="reseau") return {title:"Câble réseau Grade 2TV (cat. 6, F/UTP) ou Grade 3TV (cat. 6a, F/FTP)",why:"Une ligne par prise, en étoile depuis le coffret de communication, dans une gaine séparée des câbles électriques.",normTitle:"Règles",
     kv:[["Grade 2TV","cat. 6 · 1 Gbit/s"],["Grade 3TV","cat. 6a · 10 Gbit/s"],["Longueur max","100 m par lien"]],
     prod:["Câble rigide (monobrin) en couronne","Gaine ICTA Ø 20 dédiée","Prises RJ45 et cordons de la même catégorie"],
     elec:["U/UTP = sans blindage ; F/UTP (FTP) = feuillard global ; U/FTP (STP) = écran par paire ; S/FTP = tresse + écran par paire","Courants faibles séparés des courants forts","Marquage de catégorie et de blindage imprimé sur la gaine"],notes:[],warns:[]};
   const S=[1.5,2.5,4,6,10,16,25], base={16:0,20:1,32:3,40:4}[a.amp];
   let up=a.long==="long"?(+a.amp>=32?2:1):a.long==="moyen"&&+a.amp>=32?1:0;
   const sec=S[Math.min(S.length-1,base+up)], g=(a.phase==="tri"?"5G":"3G")+String(sec).replace(".",",");
   let title,why,prod=[],notes=[],warns=[];
   if(a.usage==="encastre"){title=`Fils H07V-U sous gaine ICTA, ou câble R2V ${g}`;why="En cloison : fils sous conduit ICTA (repérage par couleurs), ou câble R2V directement en passage protégé.";prod.push("Gaine ICTA Ø "+gaineFor(sec,a.phase==="tri"?5:3)+" ("+(a.phase==="tri"?"5":"3")+" fils de "+String(sec).replace(".",",")+" mm²)","Boîtes d'encastrement et de dérivation");}
   else if(a.usage==="apparent"){title=`Câble R2V ${g} sous tube IRL ou moulure`;why="Pose apparente protégée contre les chocs.";prod.push("Tube IRL + colliers","Ou goulotte / moulure");}
   else if(a.usage==="enterre"){title=`Câble U1000 R2V ${g} sous fourreau TPC rouge`;why="Le câble enterré passe toujours dans un fourreau rouge, avec un grillage avertisseur au-dessus.";prod.push("Fourreau TPC rouge","Grillage avertisseur rouge (≈ 20 cm au-dessus)","Boîtes de jonction étanches si besoin");warns.push("Profondeur : environ 50 cm (85 cm sous une voie carrossable).");}
   else if(a.usage==="annexe"){title=`Câble U1000 R2V ${g} + tableau divisionnaire`;why="Un bâtiment annexe reçoit son propre petit tableau avec différentiel 30 mA.";prod.push("Fourreau TPC rouge + grillage avertisseur","Coffret divisionnaire, différentiel 30 mA, disjoncteurs");notes.push("Prévoir une prise de terre locale si le bâtiment est éloigné (à valider par l'électricien).");}
   else {title=`Câble souple H07RN-F ${g}`;why="Câble caoutchouc souple, résistant à l'extérieur et aux chantiers (H05VV-F pour l'intérieur léger).";}
   if(up) notes.push(`Section augmentée à cause de la longueur (chute de tension). Le disjoncteur reste à ${a.amp} A.`);
   notes.push("Estimation de comptoir : la section exacte se valide par un calcul de chute de tension (3 % éclairage, 5 % autres).");
   return {title,why,
    kv:[["Section conseillée",`${String(sec).replace(".",",")} mm²`],["Référence",g],["Protection",`${a.amp} A`]],
    prod,
    elec:["Désignation « 3G2,5 » : 3 conducteurs, G = avec vert-jaune (X = sans), 2,5 mm²","Couleurs : vert-jaune = terre, bleu = neutre, autre couleur = phase","Ne jamais monter le calibre du disjoncteur sur un câble existant","Gaine ICTA : Ø 16 pour 3 fils de 1,5 mm², Ø 20 pour 3 fils de 2,5 mm², Ø 25 pour 3 fils de 6 mm² (règle du tiers de la section)"],
    notes,warns};
  },
  problems:[
   {t:"Le câble ou la gaine chauffe",tags:["Sécurité"],safety:true,ask:["Quelle section et quel disjoncteur ?","Appareil puissant sur ce circuit ?"],
    causes:[["Section trop faible pour le calibre","Comparer section / disjoncteur","Couper le circuit, remettre un disjoncteur adapté ou tirer un câble plus gros"],["Mauvaise connexion","Échauffement localisé (boîte)","Refaire la connexion avec des bornes adaptées"]],prod:["Bornes de connexion","Câble de section adaptée"]},
   {t:"Impossible de passer les fils dans la gaine",tags:["Performance"],ask:["Diamètre de la gaine ?","Combien de fils déjà dedans ?"],
    causes:[["Gaine trop remplie","Nombre et section des fils","Gaine plus grosse (Ø 25 mm) ou seconde gaine"],["Gaine écrasée ou coudée","Tire-fils bloqué","Tire-fils + lubrifiant, ou repasser une gaine"]],prod:["Tire-fils","Lubrifiant de tirage","Gaine ICTA Ø 25"]},
   {t:"Coupure sur un câble enterré",tags:["Ne fonctionne pas","Disjoncte"],ask:["Travaux de jardin récents ?","Fourreau présent ?"],
    causes:[["Câble sectionné (bêche, racines)","Plus de tension au bout, différentiel qui saute","Remplacer le tronçon, jonction étanche"],["Câble posé sans fourreau","Câble abîmé","Repasser sous fourreau TPC"]],prod:["Kit de jonction étanche","Fourreau TPC"]},
   {t:"Connexions qui se desserrent",tags:["Sécurité"],safety:true,ask:["Dominos à vis ?","Fils souples dans des bornes automatiques ?"],
    causes:[["Dominos desserrés","Traces de chauffe","Bornes automatiques ou à levier"],["Fil souple sans embout","Brins écrasés","Embouts de câblage, bornes à levier"]],prod:["Bornes à levier","Embouts de câblage"]}
  ]
 }
};
const ORDER=["pac","clim","chauffage","plancher","ecs","vmc","pv","irve","prot","appareillage","cables","eclairage","regul"];
/* ===== ÉQUIPEMENT COMPLÉMENTAIRE : kit complet ou au détail =====
   Chaque ligne : [désignation, quantité, statut] ; statut N = obligatoire (norme / sécurité), C = conseillé, O = option */
/* Diamètre de gaine ICTA : nombre maximal de fils H07V par diamètre (tableau fabricant, règle du tiers) */
function S_OF(a){const S=[1.5,2.5,4,6,10,16,25],base={16:0,20:1,32:3,40:4}[a.amp];const up=a.long==="long"?(+a.amp>=32?2:1):a.long==="moyen"&&+a.amp>=32?1:0;return S[Math.min(S.length-1,base+up)];}
const ICTA_FILL={"1.5":[[16,3],[20,6],[25,10]],"2.5":[[16,2],[20,4],[25,7],[32,10]],"4":[[16,1],[20,3],[25,5],[32,10]],"6":[[16,1],[20,2],[25,3],[32,6]],"10":[[20,1],[25,1],[32,4]],"16":[[20,1],[32,3]]};
function gaineFor(sec,n=3){const t=ICTA_FILL[String(sec).replace(",",".")]||ICTA_FILL["2.5"];const f=t.find(([d,max])=>max>=n);return f?f[0]:32;}
/* Groupe « circuit » standard : disjoncteur + différentiel + conducteurs + gaine + boîtes */
function circuitGroup({cal,sec,diff="AC ou A",fils=true,cond="3G",label="Circuit électrique (si création)",ext=false}){
  const g=gaineFor(sec,cond==="5G"?5:3);
  return [label,[
    ["Disjoncteur divisionnaire "+cal+" courbe C","1","N"],
    ["Interrupteur différentiel 30 mA type "+diff+" (si plus de place sur un différentiel existant)","1","C"],
    fils?["Fils H07V-U "+sec+" mm² : rouge ou marron (phase), bleu (neutre), vert-jaune (terre)","3 × longueur","N"]:["Câble U1000 R2V "+cond+sec,"longueur + 10 %","N"],
    ext?["Fourreau TPC rouge (enterré) ou tube IRL (apparent)","longueur","N"]:["Gaine ICTA Ø "+g+" ("+(cond==="5G"?"5":"3")+" fils de "+sec+" mm²)"+(fils?" — obligatoire pour les fils H07V":""),"longueur",fils?"N":"C"],
    ["Boîtes d'encastrement / de dérivation","selon besoin","N"],
    ["Bornes de connexion à levier","1 lot","C"],
    ["Étiquette de repérage du circuit au tableau","1","C"]
  ]];
}
const KITS={
 pac(a){const bb=a.emet!=="aucun"&&a.besoin!=="clim";return{
  kit:{t:bb?(a.besoin==="chaufecs"?"Pack PAC air/eau duo (unité extérieure + module hydraulique avec ballon ECS)":"Pack PAC air/eau (unité extérieure + module hydraulique)"):"Pack climatisation réversible air/air (unités + télécommandes)",
       inc:["Unité extérieure","Module intérieur / unités intérieures","Commande ou thermostat d'origine"]},
  groups:[
   ["Électricité",[["Disjoncteur courbe C ou D, calibre selon notice","1","N"],["Interrupteur différentiel 30 mA type F (A au minimum)","1","N"],["Interrupteur-sectionneur extérieur IP65","1","N"],[(a.compteur==="tri"?"Câble U1000 R2V 5G (3 phases + neutre + terre)":"Câble U1000 R2V 3G (phase + neutre + terre)")+" — alimentation, section selon le calibre : 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm², 40 A → 10 mm²","longueur + 10 %","N"],["Câble de liaison / bus entre unités (type selon notice)","longueur","N"],["Gaine ICTA (Ø 20 pour 3 fils de 2,5 mm², Ø 25 pour 3 fils de 6 mm²) ou goulotte pour le passage intérieur","longueur","N"],["Fourreau TPC rouge + grillage avertisseur si enterré","longueur","C"],["Disjoncteur dédié pour l'appoint électrique","1","C"],["Parafoudre (supplémentaire si unité à plus de 10 m du tableau)","1","C"]]],
   ...(bb?[["Hydraulique",[["Flexibles anti-vibratiles départ / retour","2","N"],["Vannes d'isolement","2","N"],["Filtre à tamis ou pot à boue magnétique","1","C"],["Vase d'expansion (si non intégré)","1","C"],...(a.energie==="neuf"?[["Émetteurs à créer : plancher chauffant eau (collecteurs, tubes) ou radiateurs basse température","selon étude","N"],["Inhibiteur de corrosion (réseau neuf)","1","C"]]:[["Désembouant (réseau existant)","1","N"],["Inhibiteur de corrosion","1","N"]]),["Disconnecteur de remplissage CA (obligatoire NF EN 1717)","1","N"]]]]:[["Frigorifique",[["Liaisons frigorifiques cuivre isolées (diamètres selon puissance)","longueur","N"],["Goulotte de finition + coudes + traversée de mur","longueur","C"]]]]),
   ["Pose",[["Socle au sol ou supports muraux","1","N"],["Plots anti-vibratiles","4","C"],["Évacuation des condensats (tuyau, cordon chauffant si zone froide)","1","C"],["Thermostat d'ambiance (filaire, radio ou connecté)","1","O"]]]
  ]};},
 pacaa(a,r){const n=+a.pieces||1,gain=a.pose==="combles"&&n>=3,ecsN=a.ecs==="chaud"?"N":a.ecs==="aucune"?"N":a.ecs==="cumulus"?"O":"—";return{
  kit:{t:gain?"Pack gainable (unité gainable + unité extérieure)":n===1?"Kit mono-split réversible":`Pack multi-split ${n} sorties`,inc:["Unité(s) intérieure(s) + télécommande(s)","Unité extérieure"]},
  groups:[
   ["Électricité",[["Disjoncteur dédié courbe C (calibre selon notice)","1","N"],["Interrupteur différentiel 30 mA type F (A au minimum)","1","N"],["Interrupteur-sectionneur extérieur","1","N"],[(a.compteur==="tri"?"Câble U1000 R2V 5G (3 phases + neutre + terre)":"Câble U1000 R2V 3G (phase + neutre + terre)")+" — alimentation, section selon le calibre : 16 A → 1,5 mm², 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm²","longueur + 10 %","N"],["Câble de liaison entre unités (souvent 4G1,5, selon notice)",gain?"1":"1 par unité intérieure","N"],["Gaine ICTA Ø 20 ou goulotte en apparent","longueur","N"]]],
   ["Frigorifique et condensats",[["Liaisons cuivre isolées "+(r&&r.liai?r.liai:"(diamètres selon notice)"),gain?"1":"1 par unité intérieure","N"],["Tuyau d'évacuation des condensats","longueur","N"],["Pompe de relevage (si pas d'écoulement naturel)","1 par unité","C"]]],
   ...(gain?[["Réseau d'air",[["Plénum de soufflage","1","N"],["Gaines isolées Ø 160 / 200",`${n} départs`,"N"],["Grilles de soufflage",String(n),"N"],["Grille de reprise","1","N"],["Zonage (registres motorisés + thermostats)","1","O"]]]]:[]),
   ["Eau chaude",[["Chauffe-eau thermodynamique "+({f2:"150–200 L",f4:"200–250 L",f5:"250–300 L"}[a.foyer]||"200 L"),ecsN==="—"?"—":"1",ecsN==="—"?"O":ecsN],["Groupe de sécurité + raccords diélectriques",ecsN==="—"?"—":"1",ecsN==="—"?"O":ecsN]]],
   ["Ancien chauffage",[["Sèche-serviettes (salle de bain)",a.existant==="conv"||a.existant==="poele"?"—":"1","C"],["Programmateur fil pilote pour les convecteurs gardés",a.existant==="conv"?"1":"—","O"]]],
   ["Pose et finition",[["Supports muraux / socle + plots anti-vibratiles","1","N"],["Goulotte + angles + traversée de mur","longueur","C"],["Mastic / bouchon de traversée","1","C"]]]
  ]};},
 clim(a,r){const multi=a.pieces!=="p1",LD=r&&r.liai?r.liai:"1/4 – 3/8 ou 1/4 – 1/2 selon puissance";return{
  kit:{t:a.ext==="non"?"Climatiseur monobloc sans unité extérieure + kit de traversée de mur":multi?"Pack multi-split (unité extérieure + unités intérieures)":"Kit mono-split (liaisons pré-chargées à raccords rapides si disponible ; mise en service par un professionnel avec attestation de capacité)",inc:["Unité(s) intérieure(s) + télécommande(s)","Unité extérieure","Liaisons pré-chargées (kit prêt à poser uniquement)"]},
  groups:[
   [a.projet==="remp"?"Électricité (circuit existant à vérifier)":"Électricité (création)",[["Disjoncteur dédié (calibre selon notice)","1",a.projet==="remp"?"O":"N"],["Interrupteur différentiel 30 mA type F (A au minimum)","1",a.projet==="remp"?"C":"N"],["Interrupteur-sectionneur extérieur","1","N"],["Câble U1000 R2V 3G (phase + neutre + terre) — alimentation, section selon le calibre : 16 A → 1,5 mm², 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm² (5G en triphasé)","longueur + 10 %",a.projet==="remp"?"O":"N"],["Câble de liaison entre unités (souvent 4G1,5, selon notice)","longueur","N"],["Gaine ICTA Ø 20 (3 fils de 2,5 mm² ; Ø 25 en 4 ou 6 mm²) ou goulotte en apparent","longueur","N"],["Boîte de dérivation étanche","1","C"]]],
   ["Frigorifique et condensats",[[a.projet==="remp"?"Liaisons cuivre isolées neuves "+LD+" (si les anciennes ne sont pas validées par le frigoriste)":"Liaisons cuivre isolées "+LD,multi?"1 par unité intérieure":"1",a.projet==="remp"?"C":"N"],["Tuyau d'évacuation des condensats","longueur","N"],["Pompe de relevage (si pas d'écoulement naturel)","1 par unité","C"]]],
   ["Pose et finition",[["Support mural ou socle + plots anti-vibratiles","1","N"],["Goulotte + angles + traversée de mur","longueur","C"],["Mastic / bouchon de traversée","1","C"]]]
  ]};},
 chauffage(a,r){if(HMULTI())return hMultiKit(a);return{
  kit:{t:"Radiateur livré avec son support mural",inc:["Radiateur","Support / gabarit de fixation","Câble d'alimentation intégré (3 fils + fil pilote)"]},
  groups:[
   ["Raccordement",[["Boîtier de sortie de câble + couvercle","1 par radiateur","N"],...(a.projet==="neuf"?[["Boîte d'encastrement pour la sortie de câble (placo ou maçonnerie)","1 par radiateur","N"]]:[["Plaque de finition / cache si l'ancien appareil laissait des traces ou des trous","1","O"]]),["Bornes de connexion (à levier)","1 lot","C"],["Chevilles adaptées (métalliques à expansion pour placo)","1 lot","N"]]],
   [a.projet==="neuf"?"Circuit (création)":"Circuit (seulement si ajout ou si le circuit existant ne convient pas)",[["Disjoncteur divisionnaire selon la puissance du circuit","1",a.projet==="neuf"?"N":"O"],["Câble R2V 4G1,5 / 4G2,5 (phase, neutre, terre, fil pilote) ou fils H07V sous ICTA","longueur",a.projet==="neuf"?"N":"O"],["Gaine ICTA Ø 20 (4 fils de 1,5 ou 2,5 mm² : phase, neutre, terre, fil pilote) — obligatoire si fils H07V","longueur",a.projet==="neuf"?"N":"O"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1",a.projet==="neuf"?"C":"O"],["Étiquette de repérage du circuit","1",a.projet==="neuf"?"N":"O"]]],
   ["Pilotage",[["Centrale de programmation fil pilote",a.pilot==="fp"?"1":"—",a.pilot==="fp"?"C":"O"],["Module fil pilote connecté",a.pilot==="connect"?"1":"—",a.pilot==="connect"?"C":"O"],["Délesteur","1","O"]]]
  ]};},
 plancheau(a,r){const S=+a.surf||60,pas=+a.pas||15,ren=a.projet==="renov",d=ren?12:16,lt=Math.ceil(S*100/pas*1.1),nb=+((r&&r.kv||[]).find(x=>x[0]==="Boucles / départs")||[0,1])[1]||1,np=+a.pieces||1;return{
  kit:{t:`Kit plancher chauffant ${ren?"faible épaisseur":"sous chape"} (isolant, tube, collecteur ${nb} départs)`,inc:["Isolant ou plaques","Tube PER-BAO","Collecteur avec débitmètres","Bande périphérique"]},
  groups:[
   ["Sol",[[ren?"Plaques de plancher chauffant faible épaisseur":"Isolant de plancher chauffant (dalle à plots)",String(Math.ceil(S*1.05)),"N"],["Bande périphérique",String(Math.ceil(Math.sqrt(S)*4*1.2)),"N"],...(ren?[]:[["Film polyéthylène",String(Math.ceil(S*1.1)),"C"],["Adjuvant pour chape de plancher chauffant","1","C"]])]],
   ["Réseau",[[`Tube PER-BAO ou multicouche Ø ${d}`,String(lt),"N"],[`Collecteur ${nb} départs avec débitmètres et vannes`,"1","N"],["Coffret de collecteur","1","C"],[`Adaptateurs de collecteur Ø ${d}`,String(nb*2),"N"],["Guide-tubes (courbes)",String(nb*2),"C"],["Purgeurs + vannes de remplissage / vidange","1","N"]]],
   ["Régulation",[["Thermostat d'ambiance (filaire ou radio)",String(np),"N"],["Tête électrothermique",String(nb),"N"],["Boîtier de connexion des têtes",np>1?"1":"—",np>1?"N":"O"],...(a.gen==="ht"?[["Vanne mélangeuse 3 voies + moteur + circulateur","1","N"],["Thermostat de sécurité (aquastat) sur le départ","1","N"]]:[]),...(a.usage==="rafr"?[["Sonde de point de rosée","1","N"]]:[])]],
   ["Mise en service",[["Pompe d'essai de pression + manomètre","prêt ou vente","C"],["Inhibiteur de corrosion pour circuit de chauffage","1","C"]]]
  ]};},
 plancher(a){return{
  kit:{t:a.projet==="neuf"?"Kit plancher rayonnant (câble ou trame + thermostat + sonde)":a.rev==="carrelage"?"Kit natte chauffante + thermostat avec sonde de sol":"Kit film chauffant + thermostat avec sonde de sol",inc:["Élément chauffant à la surface voulue","Thermostat avec sonde de sol","Notice + fiche de mesures"]},
  groups:[
   ["Sol",[[a.projet==="neuf"?"Isolant sous chape":"Primaire d'accrochage","selon m²","N"],[a.rev==="carrelage"?"Colle flexible compatible plancher chauffant":"Sous-couche compatible plancher chauffant","selon m²","N"],["Gaine ICTA Ø 16 pour la sonde de sol (remplaçable)","1","N"]]],
   ["Électricité",[["Disjoncteur selon puissance (≤ 1 700 W : 16 A en 1,5 mm² ; ≤ 3 400 W : 25 A en 2,5 mm²…)","1","N"],["Câble d'alimentation de section adaptée","longueur","N"],["Gaine ICTA pour l'alimentation du thermostat : Ø 16 en 1,5 mm², Ø 20 en 2,5 mm², Ø 25 en 4 ou 6 mm²","longueur","N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"],["Boîte de raccordement du câble froid","1","N"],["Salle de bain : grille ou tresse de masse reliée à la terre","1","N"]]],
   ["Contrôle",[["Mesure de résistance et d'isolement avant / après pose (contrôleur d'isolement)","prêt ou vente","C"]]]
  ]};},
 ecs(a){
  if(a.role==="inst"||a.role==="appoint"){const inst=a.role==="inst";return{
   kit:{t:inst?"Chauffe-eau instantané + raccords":"Petit chauffe-eau d'appoint + groupe de sécurité sous évier",inc:inst?["Chauffe-eau instantané","Raccords"]:["Chauffe-eau 10 à 30 L","Fixations"]},
   groups:[
    ["Plomberie",[...(inst?[]:[["Groupe de sécurité spécial petit chauffe-eau (sous évier)","1","N"]]),["Flexibles de raccordement","2","N"],["Robinet d'arrêt (eau froide)","1","C"],["Raccords diélectriques",inst?"—":"2",inst?"O":"C"]]],
    ["Électricité",[[inst?"Circuit dédié selon la puissance de la notice (disjoncteur + câble)":"Prise 2P+T 16 A ou sortie de câble selon la notice","1","N"],["Câble selon la puissance","longueur",inst?"N":"O"],["Différentiel 30 mA (si plus de place sur un différentiel existant)","1","O"]]],
    ["Pose",[["Fixations murales adaptées au support","1","N"]]]
   ]};}
  const cet=a.type==="thermo"&&a.place!=="evier";return{
  kit:{t:cet?"Chauffe-eau thermodynamique + kit de raccordement":"Chauffe-eau + kit de raccordement (groupe de sécurité, raccords diélectriques)",inc:["Chauffe-eau","Groupe de sécurité","Raccords diélectriques"]},
  groups:[
   ["Plomberie",[["Groupe de sécurité NF (obligatoire)","1","N"],["Siphon d'évacuation du groupe de sécurité","1","N"],["Raccords diélectriques (manchons)","2","N"],["Réducteur de pression (si plus de 3 bar)","1","C"],["Flexibles ou tubes de raccordement","2","N"],["Vanne d'arrêt","1","C"]]],
   ...(a.projet==="neuf"?[["Eau (création)",[["Alimentation eau froide + départ eau chaude (PER ou multicouche) + raccords","longueur","N"],["Évacuation du groupe de sécurité raccordée aux eaux usées (siphon + PVC Ø 32)","1","N"]]]]:[["Dépose",[["Tuyau de vidange de l'ancien ballon","1","C"]]]]),
   [a.projet==="neuf"?"Électricité (création)":"Électricité (circuit existant à vérifier)",[["Disjoncteur divisionnaire 20 A courbe C","1",a.projet==="neuf"?"N":"O"],["Câble U1000 R2V 3G2,5 (ou fils H07V-U 2,5 mm²)","longueur",a.projet==="neuf"?"N":"O"],["Gaine ICTA Ø 20 (3 fils de 2,5 mm²) — obligatoire si fils H07V","longueur",a.projet==="neuf"?"N":"O"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1",a.projet==="neuf"?"C":"O"],...(cet?[]:[["Contacteur jour / nuit (heures creuses)",a.hc==="oui"?"1":"—",a.hc==="oui"?(a.projet==="neuf"?"N":"C"):"O"],["Disjoncteur 2 A pour la commande du contacteur",a.hc==="oui"?"1":"—",a.hc==="oui"?(a.projet==="neuf"?"N":"C"):"O"]]),["Boîtier de sortie de câble","1",a.projet==="neuf"?"N":"C"]]],
   ["Pose",[[a.place==="sol"?"Socle ou trépied":"Étrier / fixations murales adaptées au support","1","N"],...(cet?[["Gaines isolées Ø 160 + grilles (si raccordé à l'extérieur)","selon longueur","C"],["Évacuation des condensats","1","N"]]:[]),["Anode ou résistance de rechange","1","O"]]],
   ["Appoint",[["Petit ballon d'appoint 10 à 30 L pour un point d'eau éloigné","1","O"],["Chauffe-eau instantané sous évier (sans réserve)","1","O"]]]
  ]};},
 vmc(a){const dbl=a.obj==="air"&&a.log==="maison"&&a.combles==="oui";const pp=Math.min(6,Math.max(1,+a.pp||3)),nbx={p3:3,p4:4,p5:4}[a.humides]||3;return{
  kit:{t:dbl?"Kit VMC double flux (caisson + bouches + gaines isolées)":"Kit VMC complet (groupe + bouches cuisine / SdB / WC + manchettes)",inc:["Groupe d'extraction"+(dbl?" avec échangeur":""),"Bouches d'extraction"+(dbl?" et d'insufflation":""),"Manchettes / manchons de bouche","Gaines (selon kit)"]},
  groups:[
   ["Réseau d'air",[["Gaine souple isolée Ø 80 (bouches SdB / WC)","selon longueurs","N"],["Gaine souple isolée Ø 125 (bouche cuisine)","selon longueur","N"],["Gaine plate ou rigide PVC (passages étroits : faux plafond, plancher)","selon besoin","O"],["Colliers de serrage + ruban adhésif aluminium","1 lot","N"],["Sortie de toiture ou chapeau de rejet + gaine de rejet isolée","1","N"],["Suspentes / kit de suspension du groupe","1","C"]]],
   ...(dbl?[["Insufflation",[["Bouches d'insufflation (séjour + chambres)",String(pp+1),"N"],["Gaine isolée Ø 80 / Ø 90 (insufflation)","longueur","N"],["Gaines isolées Ø 160 prise d'air neuf + rejet","longueur","N"],["Bouchons d'obturation des entrées d'air existantes",String(pp+1),"C"]]]]:
     [["Entrées d'air",[["Entrées d'air "+(a.obj==="prix"?"autoréglables":"hygroréglables")+" (pièces principales : 2 au séjour, 1 par chambre)",String(pp+1),"N"],["Manchons acoustiques (zone bruyante)","selon besoin","O"]]]]),
   ["Extraction",[["Bouches d'extraction "+(a.obj==="prix"?"autoréglables":"hygroréglables")+" (cuisine, SdB, WC) — si non fournies avec le groupe",String(nbx),"C"],["Manchettes / manchons de bouche",String(nbx),"C"]]],
   ["Électricité",[["Disjoncteur 2 A (circuit spécialisé)","1","N"],["Câble R2V 3G1,5 (alimentation du groupe)","longueur","N"],["Câble 4G1,5 pour la commande grande vitesse","longueur","C"],["Gaine ICTA Ø 16 (Ø 20 si 4 fils pour la commande 2 vitesses) — descente vers l'interrupteur","longueur","N"],["Boîte d'encastrement pour l'interrupteur","1","N"],["Boîte de dérivation (combles)","1","C"],["Interrupteur VMC 2 vitesses (ou cordelette / temporisé)","1","C"],["Parafoudre (circuit permanent)","1","O"]]],
   ...(dbl?[["Double flux",[["Filtres de rechange","1 jeu","C"],["Évacuation des condensats + siphon","1","N"],["Silencieux / pièges à son","2","O"]]]]:[])
  ]};},
 pv(a,r,Q){const kit=a.obj==="kit";const N=(Q&&Q.N)||1,cro=String(2*N+2),rails=String(Math.ceil(N*2*1.15/4.2)),pm=String(2*N);const micro=a.ombre!=="non"||a.orient==="eo";const hyb=!micro&&a.batt==="oui";
  const fix={
   tuile:[["Crochets de toit inox réglables (≈ 1 tous les 1,2 m, selon l'étude au vent et à la neige)",cro,"N"],["Rails aluminium 4,2 m (2 rails par rangée) + éclisses de jonction",rails,"N"],["Pinces milieu",pm,"N"],["Pinces d'extrémité (4 par rangée)","4","N"],["Tuiles de remplacement / ardoisier pour les tuiles cassées","quelques unités","C"]],
   ardoise:[["Crochets ardoise + plaques d'étanchéité (abergements)",cro,"N"],["Rails aluminium 4,2 m + éclisses",rails,"N"],["Pinces milieu",pm,"N"],["Pinces d'extrémité (4 par rangée)","4","N"]],
   bac:[["Brides ou pontets pour bac acier (selon profil de tôle)",cro,"N"],["Vis autoperceuses + rondelles EPDM","1 lot","N"],["Mini-rails (2 par panneau)",String(2*N),"N"],["Pinces milieu",pm,"N"],["Pinces d'extrémité (4 par rangée)","4","N"]],
   plat:[["Supports triangulés ou bacs lestés inclinés 10 à 15°","1 par panneau","N"],["Lests (béton) selon note de calcul au vent","selon étude","N"],["Tapis de protection de l'étanchéité","1 par appui","N"]],
   sol:[["Structure au sol (pieux ou lestée) ou kit carport / abri","1","N"],["Gaine TPC rouge + grillage avertisseur pour la tranchée","longueur","N"]]
  }[a.toit||"tuile"];
  return{
  kit:{t:kit?"Kit plug & play (panneaux + micro-onduleur + câble + support)":"Kit solaire complet (panneaux + "+(micro?"micro-onduleurs":hyb?"onduleur hybride + batterie":"onduleur")+" + fixation + supervision)",inc:kit?["Panneau(x)","Micro-onduleur","Câble AC avec connecteur","Support"]:["Panneaux","Micro-onduleurs ou onduleur","Système de fixation","Passerelle de suivi (selon kit)"]},
  groups:kit?[
   ["Raccordement",[["Circuit dédié 2,5 mm² / 20 A avec différentiel 30 mA (pas de prise ordinaire partagée)","1","N"],["Socle de raccordement adapté au kit (notice fabricant)","1","N"],["Support (sol, balcon, mur) + fixations","1","N"]]],
   ["Domotique et supervision",[["Prise ou compteur connecté pour suivre la production","1","O"]]]
  ]:[
   ["Panneau et onduleur",[["Panneaux (même modèle, même série) — vérifier l'éligibilité bas carbone pour la TVA 5,5 %","1 par panneau","N"],[micro?"Micro-onduleurs (1 pour 1, 2 ou 4 panneaux selon modèle)":hyb?"Onduleur hybride (monophasé ou triphasé selon compteur)":"Onduleur string (puissance ≈ 0,8 à 1 × la puissance crête)",micro?"1 par panneau":"1","N"],...(micro?[["Câble de bus AC du fabricant + bouchons et outils de déconnexion","longueur","N"]]:[]),...(a.batt==="oui"?[["Batterie lithium LFP compatible (capacité ≈ consommation du soir)","1","N"],["Câble de communication batterie / onduleur","1","N"]]:[])]],
   ["Système de montage",[...fix,["Câble cuivre vert-jaune 6 mm² + cosses pour la liaison équipotentielle des structures","longueur","N"]]],
   ["Câble et connectique",[...(micro?[]:[["Câble solaire H1Z2Z2-K 4 ou 6 mm² rouge + noir (double isolation, UV)","longueur","N"]]),["Connecteurs MC4 mâle / femelle — même fabricant et même modèle que ceux des panneaux","1 lot","N"],["Câble AC U1000 R2V (section selon intensité et longueur, chute de tension ≤ 1 % conseillée)","longueur","N"],["Gaine ICTA / fourreau TPC / goulotte + traversée de toiture étanche","longueur","N"],["Colliers UV inox ou clips de câble sous panneaux","1 lot","C"]]],
   ["Coffret photovoltaïque",[...(micro?[]:[["Coffret DC : interrupteur-sectionneur DC + parafoudre DC (fusibles si plus de 2 chaînes en parallèle)","1","N"]]),["Coffret AC : disjoncteur + différentiel 30 mA (type selon notice : A ou B) + parafoudre AC si exigé","1","N"],["Disjoncteur dédié au tableau (calibre selon l'onduleur)","1","N"],["Étiquettes de signalisation photovoltaïque (coffrets, tableau, compteur, coupure pompiers)","1 lot","N"]]],
   ["Domotique et supervision",[["Passerelle de supervision (Wi-Fi / Ethernet) ou compteur de production","1","C"],["Gestionnaire d'énergie (EMS) pilotant au moins 2 usages — obligatoire pour la TVA 5,5 %","1",a.pilot==="aucun"?"C":"N"],...(a.pilot==="ecs"?[["Routeur solaire pour le chauffe-eau + pince de mesure","1","N"]]:[]),...(a.pilot==="ve"?[["Borne de recharge pilotable « solaire » + délestage","1","C"]]:[]),["Adaptateur CPL si le Wi-Fi n'atteint pas l'onduleur","1","O"]]],
   ["Outillage et EPI",[["Pince à sertir MC4 + outil de déconnexion","1","C"],["Multimètre / pince 1 000 V DC (CAT III), contrôleur d'isolement","1","C"],["Gants isolants classe 0 (1 500 V DC) + écran facial","1","C"],["Harnais antichute + ligne de vie ou échafaudage (travail en hauteur)","1","N"]]]
  ]};},
 onduleur(a,r){
  if(a.usage==="isole")return{kit:{t:"Kit site isolé (onduleur-chargeur + régulateur MPPT + batterie)",inc:["Onduleur-chargeur","Régulateur MPPT (intégré ou séparé)","Batterie LFP + BMS"]},groups:[
   ["Batterie",[["Câbles batterie de grosse section + cosses serties","2","N"],["Fusible ou disjoncteur DC à fort pouvoir de coupure au plus près de la batterie","1","N"],["Shunt / moniteur de batterie","1","C"]]],
   ["Côté panneaux",[["Câble solaire H1Z2Z2-K + MC4 identiques","longueur","N"],["Coffret DC : sectionneur + parafoudre DC","1","N"]]],
   ["Côté AC",[["Tableau de distribution avec différentiel 30 mA","1","N"],["Groupe électrogène d'appoint + inverseur","1","O"]]]]};
  const micro=/Micro/i.test(r.title),ac=/couplée en AC/i.test(r.title),opti=/optimiseurs/i.test(r.title),hyb=/hybride/i.test(r.title);
  return{kit:{t:r.title,inc:micro?["Micro-onduleurs","Câble de bus AC","Passerelle de supervision"]:ac?["Batterie avec convertisseur","Tore ou compteur de mesure"]:["Onduleur","Carte de communication Wi-Fi / Ethernet"]},groups:[
   ...(micro||ac?[]:[["Côté DC",[["Coffret DC : interrupteur-sectionneur + parafoudre DC","1","N"],["Connecteurs MC4 identiques à ceux des panneaux","1 lot","N"],["Câble solaire H1Z2Z2-K 4 ou 6 mm²","longueur","N"],...(opti?[["Optimiseurs (même marque que l'onduleur)","selon panneaux","N"]]:[])]]]),
   ...(micro?[["Côté micro-onduleurs",[["Câble de bus AC du fabricant + bouchons d'extrémité","longueur","N"],["Outil de déconnexion du bus","1","C"],["Boîte de jonction étanche en sortie de toiture","1","N"]]]]:[]),
   ["Côté AC",[["Coffret AC : disjoncteur + différentiel 30 mA (type selon notice) + parafoudre AC si exigé","1","N"],["Disjoncteur dédié au tableau","1","N"],["Câble AC U1000 R2V (≤ 1 % de chute de tension)","longueur","N"],["Étiquettes de signalisation photovoltaïque","1 lot","N"]]],
   ["Batterie et mesure",[...(hyb||ac||/batterie/i.test(r.title)?[["Batterie LFP compatible (même marque que l'onduleur le plus souvent)","1",a.batt==="oui"||a.projet==="ajout"?"N":"O"],["Câble de communication batterie / onduleur","1",a.batt==="oui"||a.projet==="ajout"?"N":"O"]]:[]),["Compteur ou tore de mesure sur l'arrivée générale","1",hyb||ac?"N":"C"],["Passerelle / clé Wi-Fi de supervision","1","C"]]]
  ]};},
 irve(a){const prise=a.km==="k1",tri11=!prise&&a.compteur==="tri"&&a.km==="k3";return{
  kit:{t:prise?"Kit prise renforcée 3,7 kW (prise + support)":"Borne murale + pied de fixation (option)",inc:[prise?"Prise renforcée":"Borne","Support mural"]},
  groups:[
   ["Électricité",[[prise?"Disjoncteur 20 A courbe C":tri11?"Disjoncteur 4P 20 A courbe C (selon notice)":"Disjoncteur 32 A courbe C (selon notice)","1","N"],[prise?"Câble R2V 3G2,5":tri11?"Câble R2V 5G (section selon notice et longueur)":"Câble R2V 3G6 (3G10 si grande longueur)","longueur","N"],["Interrupteur différentiel 30 mA dédié : type B, ou type A / F si la borne intègre la détection 6 mA DC (voir notice)","1","N"],["Gestionnaire de puissance / délesteur","1","C"],["Parafoudre","1","O"]]],
   ["Pose",[[a.lieu==="ext"?"Fourreau TPC rouge (enterré) + grillage avertisseur":(prise?"Gaine ICTA Ø 20 (3 fils de 2,5 mm²)":tri11?"Gaine ICTA Ø 32 (câble 5G)":"Gaine ICTA Ø 25 (3 fils de 6 mm²)")+" en encastré, ou tube IRL en apparent","longueur","N"],["Boîte de dérivation / de raccordement","1","C"],["Pied de fixation",a.lieu==="ext"?"1":"—",a.lieu==="ext"?"C":"O"],["Câble de recharge type 2 (si non attaché)","1","O"]]]
  ]};},
 prot(a,r){const KV=Object.fromEntries((r&&r.kv)||[]),cal=KV["Disjoncteur"]||"",sec=(KV["Section"]||"").replace(/\s*mm²/,""),dty=((KV["Différentiel 30 mA"]||"").match(/^[A-Z]+/)||["A"])[0],gn={"1,5":"16","2,5":"20","4":"25","6":"25","10":"32"}[sec]||"20";const map={plaque:"Sortie de câble 32 A",ll:"Prise 16 A dédiée (étiquetée)",four:"Prise 16 A dédiée ou sortie de câble",ce:"Contacteur jour / nuit + sortie de câble",vmc:"Boîtier de raccordement VMC",rad:"Sorties de câble",plancher:"Thermostat avec sonde de sol",volets:"Inverseurs de volet",congel:"Prise 16 A dédiée",pac:"Interrupteur-sectionneur extérieur",irve:"Prise renforcée ou borne",ext:"Prises et boîtiers IP44 / IP55",ecl:"Boîtes DCL",prises:"Prises 2P+T 16 A"};return{
  kit:{t:"Tableau pré-équipé / pré-câblé (rangées + différentiels + peignes)",inc:["Coffret 13 modules par rangée","Interrupteurs différentiels 30 mA","Disjoncteurs","Peignes et bornier de terre"]},
  groups:[
   ["Au tableau",[[cal?`Disjoncteur divisionnaire ${cal} courbe ${KV["Courbe"]||"C"}`:"Disjoncteur divisionnaire","1","N"],[`Interrupteur différentiel 30 mA type ${dty} (si plus de place sur l'existant)`,"1","C"],["Peigne d'alimentation","1","C"],["Obturateurs + étiquettes de repérage","1 lot","C"],["Parafoudre (selon zone et alimentation)","1","O"]]],
   ["Circuit",[[sec?`Câble R2V 3G${sec} ou fils H07V-U ${sec} mm² (phase, neutre, terre)`:"Câble ou fils de la section indiquée","longueur + 10 %","N"],[`Gaine ICTA Ø ${gn}`,"longueur","N"],["Boîtes d'encastrement / de dérivation","selon besoin","N"],["Bornes de connexion à levier","1 lot","C"]]],
   ["Terminal",[[map[a.circ],"selon besoin","N"]]]
  ]};},
 appareillage(a,r,Q){
  Q=Q||qOf("appareillage");
  const B=a.besoin, enc=a.pose==="encastre", ext=a.lieu==="ext";
  const boite=enc?(a.support==="placo"?"Boîte d'encastrement à griffes Ø 67 (prof. 40 ou 50)":"Boîte à sceller Ø 67 + plâtre"):"Boîtier saillie";
  const gaine=n=>enc?["Gaine ICTA Ø "+(n<=3?16:20)+" ("+n+" fils de 1,5 mm²)","longueur","N"]:["Moulure ou goulotte","longueur","N"];
  const autre="couleur libre sauf bleu et vert-jaune (ex. orange, violet)";
  const P="Phase : fil H07V-U 1,5 mm² rouge (ou marron, noir)", N="Neutre : fil H07V-U 1,5 mm² bleu", T="Terre : fil H07V-U 1,5 mm² vert-jaune";
  const ret="Retour lampe : fil H07V-U 1,5 mm², "+autre;
  const lampe=["Côté point lumineux",[[ret+" — de l'interrupteur au point lumineux","longueur","N"],[N+" — du tableau au point lumineux","longueur","N"],[T+" — du tableau au point lumineux","longueur","N"],gaine(3),["Boîte DCL de plafond + douille / fiche DCL","1 par point","N"]]];
  const tableau=(cal,txt)=>["Au tableau (si nouveau circuit)",[["Disjoncteur divisionnaire "+cal+" courbe C — "+txt,"1","N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"],["Étiquette de repérage","1","C"]]];
  const fin=["Raccordement",[["Bornes de connexion à levier","1 lot","C"],["Boîte de dérivation (si les fils se rejoignent hors des boîtes d'appareillage)","selon tracé","C"],...(ext?[["Appareillage étanche IP44 / IP55","selon besoin","N"]]:[])]];
  let kit,groups;
  if(B==="prise"){
   const S=Q.S,D=Q.D,T3=Q.T,soc=S+2*D+3*T3,pts=S+D+T3,s25=(a.section||"25")==="25",max=s25?12:8,nc=Math.max(1,Math.ceil(soc/max)),sec=s25?"2,5":"1,5";
   const b1=enc?(a.support==="placo"?"Boîte d'encastrement 1 poste Ø 67 à griffes (placo)":"Boîte à sceller 1 poste Ø 67"):"Boîtier saillie 1 poste";
   const bm=n=>enc?(a.support==="placo"?`Boîte d'encastrement ${n} postes horizontale, entraxe 71 mm (placo)`:`Boîte à sceller ${n} postes, entraxe 71 mm`):`Boîtier saillie ${n} postes`;
   kit={t:a.meca==="unit"?"Prises 2P+T : mécanismes 1 prise + plaques 1, 2 et 3 postes":"Prises 2P+T simples, doubles et triples d'un bloc",inc:["Mécanismes 2P+T à éclips","Plaques de finition","Boîtes adaptées"]};
   groups=[[`Prises (${pts} emplacements · ${soc} socles)`,[
      [b1,S,"N"],[bm(2),D,"N"],[bm(3),T3,"N"],
      ...(a.meca==="unit"?[
       ["Mécanisme prise 2P+T 16 A à éclips (1 prise, fixation par vis)",soc,"N"],
       ["Plaque de finition 1 poste",S,"N"],["Plaque de finition 2 postes",D,"N"],["Plaque de finition 3 postes",T3,"N"]]
      :[
       ["Prise simple 2P+T 16 A à éclips (mécanisme + plaque)",S,"N"],
       ["Prise double 2P+T 16 A — mécanisme double d'un bloc (+ plaque si non fournie)",D,"N"],
       ["Prise triple 2P+T 16 A — mécanisme triple d'un bloc (+ plaque si non fournie)",T3,"N"]])]],
     [`Fils (${nc} circuit${nc>1?"s":""} en ${sec} mm²)`,[
      [`Phase : fil H07V-U ${sec} mm² rouge (ou marron, noir)`,"longueur","N"],[`Neutre : fil H07V-U ${sec} mm² bleu`,"longueur","N"],[`Terre : fil H07V-U ${sec} mm² vert-jaune`,"longueur","N"],
      enc?[`Gaine ICTA Ø ${s25?20:16} (3 fils de ${sec} mm²)`,"longueur","N"]:["Moulure ou goulotte","longueur","N"]]],
     ["Au tableau",[[`Disjoncteur divisionnaire ${s25?"20":"16"} A courbe C (${max} socles max par circuit)`,nc,"N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"],["Étiquette de repérage du circuit",nc,"C"]]],fin];
  } else if(B==="simple"){
   kit={t:"Interrupteur simple allumage (mécanisme + plaque)",inc:["Interrupteur","Plaque"]};
   groups=[["Côté interrupteur",[[boite,"1","N"],["Interrupteur simple allumage","1","N"],[P+" — du tableau à l'interrupteur","longueur","N"],[ret+" — de l'interrupteur au point lumineux","longueur","N"],gaine(2)]],
     ["Côté point lumineux",lampe[1].slice(1)],tableau("16 A","circuit éclairage, 8 points max"),fin];
  } else if(B==="vv"){
   kit={t:"Kit va-et-vient (2 interrupteurs va-et-vient + plaques)",inc:["2 interrupteurs va-et-vient","2 plaques"]};
   groups=[["Interrupteur n° 1",[[boite,"1","N"],["Interrupteur va-et-vient","1","N"],[P+" — du tableau à l'interrupteur n° 1","longueur","N"]]],
     ["Entre les deux interrupteurs",[["Navette 1 : fil H07V-U 1,5 mm², "+autre,"longueur","N"],["Navette 2 : fil H07V-U 1,5 mm², autre couleur que la navette 1","longueur","N"],gaine(3)]],
     ["Interrupteur n° 2",[[boite,"1","N"],["Interrupteur va-et-vient","1","N"],[ret+" — de l'interrupteur n° 2 au point lumineux","longueur","N"]]],
     ["Côté point lumineux",lampe[1].slice(1)],tableau("16 A","circuit éclairage"),fin];
  } else if(B==="multi"){
   kit={t:"Kit télérupteur (télérupteur modulaire + boutons poussoirs)",inc:["Télérupteur modulaire","Boutons poussoirs","Plaques"]};
   groups=[["Au tableau",[["Télérupteur modulaire (bobine 230 V)","1","N"],["Disjoncteur divisionnaire 16 A courbe C — circuit éclairage","1","N"],["Interrupteur différentiel 30 mA (si plus de place)","1","C"]]],
     ["Commande (boutons poussoirs)",[[boite,"1 par bouton","N"],["Bouton poussoir (sans voyant, ou télérupteur compatible voyants)","3 et plus","N"],["Alimentation des boutons : fil H07V-U 1,5 mm² rouge — du tableau à chaque bouton","longueur","N"],["Fil de commande : fil H07V-U 1,5 mm², "+autre+" — de chaque bouton à la bobine du télérupteur","longueur","N"],enc?["Gaine ICTA Ø 16 (2 fils par bouton)","longueur","N"]:["Moulure ou goulotte","longueur","N"]]],
     ["Côté point lumineux",[[ret+" — du contact du télérupteur au point lumineux","longueur","N"],...lampe[1].slice(1)]],fin];
  } else if(B==="pcmd"){
   kit={t:"Interrupteur + prise 2P+T commandée (mécanismes + plaques)",inc:["Interrupteur simple allumage","Prise 2P+T à éclips","Plaques"]};
   groups=[["Côté interrupteur",[[boite,"1","N"],["Interrupteur simple allumage","1","N"],[P+" — du tableau à l'interrupteur","longueur","N"],["Retour : fil H07V-U 1,5 mm², "+autre+" — de l'interrupteur à la borne phase de la prise","longueur","N"],gaine(2)]],
     ["Côté prise commandée",[[boite,"1","N"],["Prise 2P+T 16 A à éclips","1","N"],[N+" — du tableau à la prise","longueur","N"],[T+" — du tableau à la prise","longueur","N"],gaine(3),["Repère « prise commandée » (pastille ou étiquette)","1","C"]]],
     tableau("16 A","circuit éclairage, 8 points max (la prise commandée compte pour un point)"),fin];
  } else {
   kit={t:"Interrupteur de volet roulant (montée / stop / descente)",inc:["Inverseur à verrouillage","Plaque"]};
   groups=[["Côté interrupteur",[[boite,"1","N"],["Inverseur de volet (montée / stop / descente)","1","N"],[P+" — du tableau à l'inverseur","longueur","N"]]],
     ["Vers le moteur (4 fils)",[["Montée : fil H07V-U 1,5 mm², "+autre,"longueur","N"],["Descente : fil H07V-U 1,5 mm², autre couleur","longueur","N"],[N+" — du tableau au moteur","longueur","N"],[T+" — du tableau au moteur","longueur","N"],enc?["Gaine ICTA Ø 20 (4 fils de 1,5 mm²)","longueur","N"]:["Moulure ou goulotte","longueur","N"],["Boîte de raccordement près du coffre de volet","1","N"]]],
     tableau("16 A","circuit volets roulants"),fin];
  }
  return {kit,groups};
 },
 cables(a){return{
  kit:{t:"Couronne de câble à la bonne longueur + fourreau",inc:["Câble (couronne de 25, 50 ou 100 m)","Fourreau ou gaine assortie"]},
  groups:[
   ["Protection du câble",[[a.usage==="enterre"||a.usage==="annexe"?"Fourreau TPC rouge":a.usage==="apparent"?"Tube IRL + colliers":"Gaine ICTA Ø "+gaineFor(S_OF(a),a.phase==="tri"?5:3)+" ("+(a.phase==="tri"?"5":"3")+" fils de "+String(S_OF(a)).replace(".",",")+" mm²)","longueur","N"],["Grillage avertisseur rouge",a.usage==="enterre"||a.usage==="annexe"?"longueur":"—",a.usage==="enterre"||a.usage==="annexe"?"N":"O"]]],
   ["Au tableau",[["Disjoncteur divisionnaire "+a.amp+" A courbe C","1","N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"]]],
   ["Raccordement",[["Boîtes de jonction ou de dérivation (étanches dehors)","selon besoin","N"],["Presse-étoupes","selon besoin","C"],["Embouts de câblage pour fils souples","1 lot","C"],["Bornes à levier","1 lot","C"]]],
   ["Outillage",[["Tire-fils + lubrifiant de tirage","1","O"],["Étiquettes de repérage","1 lot","O"]]],
   ...(a.usage==="annexe"?[["Bâtiment annexe",[["Coffret divisionnaire","1","N"],["Interrupteur différentiel 30 mA + disjoncteurs","1 lot","N"],["Piquet de terre + câble de terre (si prise de terre locale)","1","C"]]]]:[])
  ]};},
 eclairage(a){
  const sdb=a.piece==="sdb", ext=a.piece==="ext", t=a.type;
  const lum={spots:"Spots LED encastrés",plafonnier:"Plafonnier / suspension LED",ruban:"Ruban LED",pcmd:"Prise 2P+T 16 A commandée",projecteur:"Projecteur / applique LED extérieure"}[t];
  const ip=sdb?" — IP44 minimum, classe II (au-dessus de la baignoire / douche : uniquement du matériel TBTS 12 V autorisé en volume 1)":ext?" — IP44 minimum (IP65 si exposé), IK08 si accessible":"";
  const groups=[
   ["Luminaire",[
     [lum+ip,t==="spots"?"1 par spot":"1 par point","N"],
     ...(t==="spots"?[["Lampes GU10 LED (ou spots à LED intégrées)","1 par spot","N"],["Capot / cloche de protection (spots sous isolant)","1 par spot","C"],["Scie cloche au diamètre des spots","1","O"]]:[]),
     ...(t==="spots"&&sdb?[["Spots TBTS 12 V + transformateur de sécurité (si spots au-dessus de la douche)","selon besoin","C"]]:[]),
     ...(t==="plafonnier"?[["Boîte DCL de plafond + douille / fiche DCL","1","N"],["Lampe LED (si plafonnier sans LED intégrée)","selon modèle","C"]]:[]),
     ...(t==="ruban"?[["Alimentation 24 V (puissance du ruban + 20 %), placée hors volumes humides","1","N"],["Profilé aluminium + diffuseur","longueur","C"],["Connecteurs de ruban","1 lot","C"],["Ruban IP65 (si salle de bain ou extérieur)",sdb||ext?"longueur":"—",sdb||ext?"N":"O"]]:[]),
     ...(t==="projecteur"?[["Boîte de dérivation étanche IP55","1","N"],["Presse-étoupe","1","C"]]:[]),
     ...(t==="pcmd"?[["Boîte d'encastrement pour la prise","1","N"],["Repère « prise commandée » (pastille ou étiquette)","1","C"]]:[])
   ]],
   ["Commande",[
     [a.detect==="oui"?(ext?"Détecteur de mouvement extérieur IP55":"Détecteur de présence (3 fils, neutre nécessaire)"):"Interrupteur simple allumage (va-et-vient si 2 points)","1","N"],
     ["Boîte d'encastrement pour l'interrupteur"+(sdb?" (placée hors volumes 0, 1 et 2)":""),"1","N"],
     ["Variateur compatible LED",a.var==="oui"?"1":"—",a.var==="oui"?"N":"O"]
   ]],
   ...(ext?[circuitGroup({cal:"16 A",sec:"1,5",fils:false,ext,label:"Circuit éclairage (si création, 8 points maximum)"})]:[
    ["Fils (fil par fil)",[
     ["Phase : fil H07V-U 1,5 mm² rouge (ou marron, noir) — du tableau à l'interrupteur","longueur","N"],
     ["Retour : fil H07V-U 1,5 mm², couleur libre sauf bleu et vert-jaune (ex. orange, violet) — de l'interrupteur "+(t==="pcmd"?"à la borne phase de la prise":"au point lumineux"),"longueur","N"],
     ["Neutre : fil H07V-U 1,5 mm² bleu — du tableau "+(t==="pcmd"?"à la prise":"au point lumineux"),"longueur","N"],
     ["Terre : fil H07V-U 1,5 mm² vert-jaune — du tableau "+(t==="pcmd"?"à la prise":"au point lumineux"),"longueur","N"],
     ["Gaine ICTA Ø 16 côté interrupteur (2 fils : phase + retour)","longueur","N"],
     ["Gaine ICTA Ø 16 côté "+(t==="pcmd"?"prise":"point lumineux")+" (3 fils : retour + neutre + terre)","longueur","N"],
     ["Boîtes de dérivation (si besoin)","selon tracé","C"],["Bornes de connexion à levier","1 lot","C"]]],
    ["Au tableau (si nouveau circuit)",[["Disjoncteur divisionnaire 16 A courbe C — circuit éclairage, 8 points max (une prise commandée compte pour un point)","1","N"],["Interrupteur différentiel 30 mA (si plus de place sur un différentiel existant)","1","C"],["Étiquette de repérage du circuit","1","C"]]]
   ])
  ];
  if(sdb) groups.push(["Salle de bain",[["Différentiel 30 mA en amont (obligatoire)","vérifier","N"],["Liaison équipotentielle locale (vérifier qu'elle existe)","vérifier","C"]]]);
  return{kit:{t:t==="pcmd"?"Interrupteur + prise 2P+T (mécanismes + plaques)":t==="spots"?"Kit spots (spot + douille GU10 + lampe LED)":t==="ruban"?"Kit ruban LED (ruban + alimentation + télécommande)":t==="projecteur"?"Projecteur LED complet":"Plafonnier LED complet"+(sdb?" IP44":""),inc:t==="ruban"?["Ruban","Alimentation","Variateur / télécommande"]:["Luminaire(s)","Lampes ou LED intégrées"]},groups};
 },
 eclco(a){return{
  kit:{t:a.install==="ajouter"?"Pack va-et-vient sans fil (émetteur + récepteur)":"Pack de démarrage connecté (box + interrupteur)",inc:["Émetteur ou interrupteur connecté","Récepteur / micromodule","Box selon pack"]},
  groups:[
   ["Commande",[["Interrupteur connecté ou émetteur sans fil","1 par point","N"],["Récepteur / micromodule éclairage","1 par circuit","N"],["Box domotique",a.pilot==="appli"?"1":"—",a.pilot==="appli"?"N":"O"]]],
   ["Pose",[["Boîte d'encastrement profonde","1","C"],["Bornes de connexion automatiques","1 lot","C"],["Compensateur LED",a.neutre!=="oui"||a.charge==="ledfaible"?"1":"—",a.neutre!=="oui"||a.charge==="ledfaible"?"N":"O"],["Enjoliveur + plaque de la gamme","1 par point","C"]]],
   ["Éclairage",[["Ampoules LED dimmables",a.varia==="oui"?"selon points":"—",a.varia==="oui"?"N":"O"],["Piles de rechange (CR2032 / lithium)","1","O"]]]
  ]};},
 priseco(a){return{
  kit:{t:"Pack prises connectées",inc:["Prises connectées","Box selon pack"]},
  groups:[
   ["Produit",[[a.appareil==="radiateur"?"Sortie de câble connectée fil pilote":a.pose==="mobile"?"Prise mobile connectée":"Prise connectée encastrée 16 A","1","N"],["Enjoliveur + plaque de la gamme",a.pose==="encastre"&&a.appareil==="prise"?"1":"—",a.pose==="encastre"&&a.appareil==="prise"?"N":"O"],["Box / pack de démarrage",a.eco==="aucun"?"1":"—",a.eco==="aucun"?"C":"O"]]],
   ["Pose",[["Boîte d'encastrement profonde",a.pose==="encastre"?"1":"—","C"],["Bornes de connexion","1 lot","C"],["Prise étanche + boîte étanche",a.appareil==="ext"?"1":"—",a.appareil==="ext"?"N":"O"],["Fourreau TPC rouge + grillage avertisseur",a.appareil==="ext"?"longueur":"—",a.appareil==="ext"?"C":"O"]]]
  ]};},
 voletco(a){const filaire=a.moteur==="filaire";return{
  kit:{t:"Pack volets roulants connectés (récepteurs + télécommande)",inc:["Récepteurs volets","Télécommande multicanal","Box selon pack"]},
  groups:[
   ["Commande",[["Récepteur volet (selon courant moteur)",filaire?"1 par volet":"—",filaire?"N":"O"],["Télécommande multicanal (Tyxia 1700, 5 canaux)",a.cmd!=="indiv"?"1":"—",a.cmd!=="indiv"?"C":"O"],["Box domotique",a.cmd==="appli"?"1":"—",a.cmd==="appli"?"N":"O"],["Détecteur de fumée compatible",a.fumee==="oui"?"1":"—",a.fumee==="oui"?"N":"O"]]],
   ["Câblage",[["Câble 4 conducteurs (montée, descente, neutre, terre)",filaire?"longueur":"—",filaire?"C":"O"],["Gaine ICTA Ø 16","longueur","C"],["Bornes de connexion automatiques","1 lot","C"],["Boîte d'encastrement profonde","1 par volet","C"]]],
   ["Au tableau",[["Disjoncteur 16 A circuit volets","1","C"]]]
  ]};},
 domobox(a){return{
  kit:{t:"Pack de démarrage domotique (box + premiers produits)",inc:["Box","Commande Départ","Récepteurs selon pack"]},
  groups:[
   ["Box",[["Box domotique de la marque choisie","1","N"],["Câble RJ45",a.internet==="oui"?"1":"—","C"],["Répéteur Wi-Fi ou CPL",a.internet==="non"?"1":"—",a.internet==="non"?"C":"O"]]],
   ["Scénarios",[["Commande « Départ » sans fil",a.scenario==="depart"?"1":"—",a.scenario==="depart"?"N":"O"],["Récepteurs éclairage","selon pièces",a.usages!=="chauffage"?"C":"O"],["Récepteurs volets","selon volets",a.usages==="volets"||a.usages==="tout"?"C":"O"],["Détecteur de fumée compatible",a.scenario==="fumee"||a.usages==="securite"?"1":"—",a.scenario==="fumee"?"N":"O"],["Gestionnaire d'énergie",a.scenario==="energie"||a.usages==="chauffage"?"1":"—",a.scenario==="energie"?"N":"O"]]]
  ]};},
 portailco(a){return{
  kit:{t:a.exist==="oui"?"Module de pilotage connecté (contact sec)":"Kit automatisme complet (moteurs, armoire, télécommandes, sécurités)",inc:a.exist==="oui"?["Micromodule contact sec"]:["Motoréducteurs","Armoire de commande","Télécommandes","Photocellules","Clignotant"]},
  groups:[
   ["Pilotage",[["Micromodule contact sec",a.exist==="oui"&&a.pilot!=="telec"?"1":"—",a.exist==="oui"&&a.pilot!=="telec"?"N":"O"],["Passerelle connectée (ex. Came CONNECT GW)",a.pilot!=="telec"?"1":"—","O"],["Télécommande supplémentaire","1","O"]]],
   ["Sécurité et câblage",[["Photocellules",a.exist==="non"?"1 paire":"—",a.exist==="non"?"N":"O"],["Clignotant",a.exist==="non"?"1":"—",a.exist==="non"?"N":"O"],["Câble R2V + fourreau TPC rouge + grillage avertisseur","longueur",a.exist==="non"?"N":"O"]]]
  ]};},
 regul(a){return{
  kit:{t:"Pack gestionnaire d'énergie (boîtier + modules + capteurs)",inc:["Boîtier ou centrale","Modules de sortie","Capteurs / tores selon pack"]},
  groups:[
   ["Au tableau",[["Disjoncteur 2 A (circuit de pilotage : fil pilote, gestionnaire)","1","N"],["Tores de mesure par circuit",a.obj==="suivi"||a.equip==="global"?"selon circuits":"—",a.obj==="suivi"||a.equip==="global"?"C":"O"],["Délesteur",a.obj==="delest"?"1":"—",a.obj==="delest"?"N":"O"]]],
   ["Câblage",[["Fil pilote H07V 1,5 mm² (noir ou gris)",a.filpilote==="non"&&a.tech==="filaire"?"longueur":"—",a.filpilote==="non"&&a.tech==="filaire"?"N":"O"],["Gaine ICTA Ø 16 pour le fil pilote / le câble TIC","longueur",a.filpilote==="non"&&a.tech==="filaire"?"N":"C"],["Câble téléinformation (TIC) depuis le compteur","longueur","C"]]],
   ["Équipements",[["Modules radio fil pilote","1 par radiateur",a.equip==="rad"&&a.filpilote==="non"&&a.tech!=="filaire"?"N":"O"],["Thermostat + récepteur",a.equip==="pac"?"1":"—",a.equip==="pac"?"N":"O"],["Routeur solaire",a.pv==="oui"?"1":"—",a.pv==="oui"?"C":"O"],["Répéteur Wi-Fi",a.tech==="connect"?"1":"—","O"]]]
  ]};}
};

/* ======================= NOUVELLES CATÉGORIES : sanitaire, plomberie, outillage, droguerie, EPI, pièces ======================= */
const STD_SUB={N:"N",C:"C",O:"O"};
Object.assign(CATS,{

 /* ---------- SANITAIRE ---------- */
 robinet:{
  name:"Robinetterie",
  questions:[
   {id:"poste",q:"Pour quel poste ?",opts:[["lavabo","Lavabo / vasque"],["evier","Évier de cuisine"],["douche","Douche"],["bain","Baignoire / bain-douche"]]},
   {id:"type",q:"Type de commande ?",opts:[["meca","Mitigeur mécanique"],["thermo","Mitigeur thermostatique"],["melangeur","Mélangeur 2 manettes"]]},
   {id:"pose",q:"Pose ?",opts:[["plage","Sur plage / monotrou"],["mural","Mural (entraxe 150 mm)"],["encastre","Encastré (corps dans le mur)"]]},
   {id:"pression",q:"Pression d'eau connue ?",opts:[["normale","Normale (≤ 3 bar)"],["forte","Forte (> 3 bar, coups de bélier)"],["faible","Faible (chauffe-eau gravitaire, étage)"]]},
   {id:"public",q:"Utilisateurs ?",opts:[["std","Standard"],["enfants","Enfants / personnes âgées"]]}
  ],
  example:{poste:"douche",type:"thermo",pose:"mural",pression:"forte",public:"enfants"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   const nom={lavabo:"lavabo",evier:"évier",douche:"douche",bain:"bain-douche"}[a.poste];
   title=({meca:"Mitigeur mécanique",thermo:"Mitigeur thermostatique",melangeur:"Mélangeur"})[a.type]+" "+nom+(a.pose==="encastre"?" encastré":a.pose==="mural"?" mural":"");
   why=a.type==="thermo"?"La température reste stable même si la pression varie, avec une butée de sécurité à 38 °C contre les brûlures.":a.type==="meca"?"Une seule manette pour le débit et la température : simple et économique.":"Deux manettes séparées : look rétro, mais réglage moins précis.";
   if(a.public==="enfants"&&a.type!=="thermo") warns.push("Avec des enfants ou des personnes âgées, conseiller un thermostatique (butée 38 °C) : risque de brûlure.");
   if(a.pression==="forte") prod.push("Réducteur de pression sur l'arrivée générale (repère : 3 bar au robinet)");
   if(a.pression==="faible"&&a.type==="thermo") warns.push("Pression faible : vérifier la pression minimale du thermostatique dans la notice (souvent ≥ 0,5 à 1 bar).");
   if(a.pose==="encastre") notes.push("Encastré : le corps se pose avant le carrelage ; prévoir l'accès pour l'entretien.");
   if(a.poste==="douche"||a.poste==="bain") prod.push("Ensemble de douche (barre, flexible, douchette) ou colonne de douche");
   if(a.poste==="evier") prod.push("Douchette extractible en option");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Poste",nom],["Pose",{plage:"Sur plage",mural:"Mural entraxe 150",encastre:"Encastré"}[a.pose]],["Commande",{meca:"Mécanique",thermo:"Thermostatique",melangeur:"2 manettes"}[a.type]]],
    prod,
    elec:["Robinetterie sanitaire : marquage NF (classement de débit et d'acoustique) conseillé","Pression au robinet : repère 3 bar (DTU 60.1) — au-delà, réducteur de pression","Eau chaude avec mitigeurs thermostatiques et bouclage : clapet anti-retour EA (NF EN 1717)","Rinçage des canalisations avant la pose (les débris abîment les cartouches)"],
    notes,warns};
  },
  problems:[
   {t:"Le robinet goutte",tags:["Eau / fuite"],ask:["Mitigeur ou mélangeur ?","La fuite vient du bec ou du corps ?"],
    causes:[["Cartouche usée (mitigeur)","Gouttes au bec manette fermée","Cartouche de même diamètre (souvent 35 ou 40 mm)"],["Clapet / joint usé (mélangeur)","Fuite au bec","Clapet ou tête de robinet"],["Joint torique du bec","Fuite à la base du bec","Kit de joints"]],prod:["Cartouche céramique","Tête / clapets","Kit de joints"]},
   {t:"Plus d'eau chaude au mitigeur thermostatique",tags:["Ne fonctionne pas","Performance"],ask:["Les autres robinets ont-ils de l'eau chaude ?","Filtres d'entrée nettoyés ?"],
    causes:[["Filtres d'entrée entartrés","Débit faible","Nettoyer les filtres"],["Clapets anti-retour bloqués","Mélange eau chaude / froide","Nettoyer ou remplacer"],["Cartouche thermostatique entartrée","Température instable","Cartouche thermostatique de remplacement"]],prod:["Cartouche thermostatique","Clapets anti-retour","Détartrant"]},
   {t:"Débit faible",tags:["Performance"],ask:["Sur un seul robinet ?","Eau calcaire ?"],
    causes:[["Mousseur entartré","Jet irrégulier","Détartrer ou changer le mousseur"],["Flexible écrasé","Contrôle","Flexible neuf"],["Vanne d'arrêt mal ouverte","Vanne","Ouvrir à fond"]],prod:["Mousseurs","Flexibles","Détartrant"]},
   {t:"Coups de bélier",tags:["Bruit"],ask:["À la fermeture rapide ?","Pression mesurée ?"],
    causes:[["Pression trop forte","Manomètre","Réducteur de pression"],["Tuyau mal fixé","Vibrations","Colliers"],["Fermeture brutale","Mitigeur, électrovanne","Antibélier près de l'appareil"]],prod:["Réducteur de pression","Antibélier","Manomètre"]}
  ]
 },

 wc:{
  name:"WC & bâti-support",
  questions:[
   {id:"type",q:"Type de WC ?",opts:[["pose","WC à poser (pack)"],["suspendu","WC suspendu"],["broyeur","WC avec broyeur"]]},
   {id:"evac",q:"Évacuation existante ?",opts:[["sol","Sortie au sol"],["mur","Sortie horizontale (murale)"],["loin","Pas d'évacuation Ø 100 proche"]]},
   {id:"cloison",q:"Pour un suspendu : support ?",hint:"Ignorer si WC à poser.",opts:[["porteur","Mur porteur"],["placo","Cloison légère / placo"],["autoportant","Pose autoportante (au sol)"]]},
   {id:"pmr",q:"Accessibilité ?",opts:[["non","Standard"],["oui","Personne à mobilité réduite"]]}
  ],
  example:{type:"suspendu",evac:"mur",cloison:"placo",pmr:"non"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.type==="broyeur"||a.evac==="loin"){title="WC avec broyeur (sanibroyeur)";why="Permet d'installer un WC loin de la chute : évacuation en petit diamètre, même en montée.";prod.push("Broyeur adapté (WC seul ou WC + lavabo / douche)");warns.push("Broyeur : alimentation électrique avec terre, hors volumes de la salle d'eau ; suivre la notice pour la prise ou le circuit.");}
   else if(a.type==="suspendu"){title=a.cloison==="autoportant"?"Bâti-support autoportant + WC suspendu":"Bâti-support + WC suspendu";why="Cuvette suspendue, réservoir caché : sol dégagé et nettoyage facile.";prod.push("Bâti-support (autoportant si la cloison ne porte pas)","Plaque de commande double touche","Cuvette suspendue + abattant");if(a.cloison==="placo")warns.push("Cloison placo : choisir un bâti autoportant, fixé au sol, et doubler en plaques hydrofuges.");}
   else {title="Pack WC à poser "+(a.evac==="sol"?"sortie verticale":"sortie horizontale");why="La solution la plus simple en remplacement : cuvette, réservoir et mécanisme livrés ensemble.";}
   if(a.pmr==="oui") notes.push("PMR : cuvette surélevée (assise ≈ 45–50 cm), barre d'appui, espace de manœuvre.");
   notes.push("Double chasse 3 / 6 L pour économiser l'eau.");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Évacuation",a.type==="broyeur"||a.evac==="loin"?"Petit diamètre (selon broyeur)":"PVC Ø 100"],["Sortie",{sol:"Verticale",mur:"Horizontale",loin:"À créer"}[a.evac]],["Accessibilité",a.pmr==="oui"?"PMR":"Standard"]],
    prod,
    elec:["Évacuation WC : PVC Ø 100 (DTU 60.11)","Pente des évacuations : 1 à 3 % (1 à 3 cm par mètre)","Alimentation : robinet d'arrêt et flexible dédiés","Broyeur : alimentation avec terre, hors volumes ; respecter la notice"],
    notes,warns};
  },
  problems:[
   {t:"La chasse coule en permanence",tags:["Eau / fuite"],ask:["L'eau coule dans la cuvette ou remplit sans arrêt ?"],
    causes:[["Joint de mécanisme de chasse usé","Filet d'eau dans la cuvette","Joint ou mécanisme de chasse"],["Robinet flotteur défaillant","Niveau trop haut, trop-plein","Robinet flotteur neuf"]],prod:["Mécanisme de chasse","Robinet flotteur","Joints"]},
   {t:"Fuite au pied du WC",tags:["Eau / fuite"],ask:["Pendant la chasse ou en permanence ?"],
    causes:[["Pipe de raccordement mal emboîtée","Fuite pendant la chasse","Pipe ou manchon neuf"],["Joint réservoir / cuvette","Gouttes sous le réservoir","Joint de réservoir"]],prod:["Pipe WC","Joint réservoir"]},
   {t:"Le broyeur se met en route tout seul",tags:["Ne fonctionne pas","Bruit"],ask:["Une chasse fuit-elle ?","Démarre-t-il la nuit ?"],
    causes:[["Fuite de chasse","Filet d'eau dans la cuvette","Réparer la chasse"],["Clapet anti-retour HS","L'eau redescend","Clapet de remplacement"],["Membrane / pressostat","Démarrages répétés","Kit pressostat (référence fabricant)"]],prod:["Clapet anti-retour","Kit pressostat"]},
   {t:"WC qui se bouche souvent",tags:["Performance"],ask:["Longueur et pente de l'évacuation ?"],
    causes:[["Pente insuffisante","Mesure","Reprendre la pente (1 à 3 %)"],["Ventilation absente","Glouglous","Clapet aérateur ou ventilation primaire"]],prod:["Clapet aérateur","Furet"]}
  ]
 },

 douche:{
  name:"Douche & baignoire",
  questions:[
   {id:"type",q:"Type de douche ?",opts:[["receveur","Receveur + paroi"],["italienne","Douche à l'italienne (zéro ressaut)"],["baignoire","Baignoire"]]},
   {id:"support",q:"Support ?",opts:[["chape","Chape / dalle béton"],["bois","Plancher bois"]]},
   {id:"evac",q:"Évacuation ?",opts:[["sol","Dans le sol (siphon de sol possible)"],["mur","Horizontale (peu de hauteur)"]]},
   {id:"pmr",q:"Accessibilité ?",opts:[["non","Standard"],["oui","Accès de plain-pied souhaité"]]}
  ],
  example:{type:"italienne",support:"chape",evac:"sol",pmr:"oui"},
  rec(a){
   let title,why,prod=[],notes=[],warns=[];
   if(a.type==="italienne"){title="Douche de plain-pied (zéro ressaut) carrelée";why="Accès sans marche ; l'étanchéité sous carrelage est indispensable.";prod.push("Système d'étanchéité sous carrelage (SPEC résine ou natte)","Siphon de sol ou caniveau","Receveur à carreler ou forme de pente");if(a.support==="bois")warns.push("Plancher bois : non visé par les fiches de douche zéro ressaut ; privilégier un receveur extra-plat ou un système sous Avis Technique.");}
   else if(a.type==="receveur"){title="Receveur extra-plat + paroi de douche";why="Pose rapide et étanche ; l'extra-plat donne un accès presque de plain-pied.";prod.push("Receveur (céramique, résine ou acrylique)","Bonde Ø 90 adaptée au receveur","Paroi fixe ou porte");}
   else {title="Baignoire + vidage";why="Pour le bain ; prévoir un tablier et l'accès au vidage.";prod.push("Baignoire (acrylique ou acier)","Vidage avec trop-plein","Pieds réglables, tablier");}
   if(a.evac==="mur") notes.push("Évacuation horizontale : vérifier la hauteur disponible pour garder la pente (siphon extra-plat).");
   if(a.pmr==="oui"&&a.type!=="italienne") notes.push("Pour un accès de plain-pied, le receveur extra-plat posé au ras du sol est le compromis le plus simple.");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Évacuation",a.type==="baignoire"?"PVC Ø 40":"PVC Ø 40 (Ø 50 si grand débit)"],["Pente évacuation","1 à 3 %"],["Zone douche zéro ressaut","1,20 × 0,90 m mini"]],
    prod,
    elec:["Carrelage collé : NF DTU 52.2 ; colle C2 en zone humide","Le carrelage et les joints ne sont pas étanches : SPEC sous carrelage en zone exposée à l'eau","Douche zéro ressaut : pente ≥ 1 % dans l'espace douche, étanchéité (guide CSTB)","Évacuation douche / baignoire Ø 40 (DTU 60.11)","Électricité : volumes 0, 1, 2 de la NF C 15-100 autour de la douche"],
    notes,warns};
  },
  problems:[
   {t:"La douche s'évacue mal",tags:["Performance"],ask:["Bonde nettoyée ?","Eau qui stagne sur le carrelage ?"],
    causes:[["Bonde / siphon encrassé (cheveux)","Démontage du panier","Nettoyage, furet"],["Pente insuffisante","Niveau","Reprise de la forme de pente"],["Évacuation sous-dimensionnée","Diamètre","Ø 40 minimum"]],prod:["Furet","Déboucheur","Bonde"]},
   {t:"Infiltrations, joints noirs, carrelage qui sonne creux",tags:["Eau / fuite"],ask:["Étanchéité posée sous le carrelage ?","Joints silicone refaits quand ?"],
    causes:[["Joint silicone dégradé","Noircissement, décollement","Refaire le joint (mastic sanitaire anti-moisissure)"],["Pas de SPEC sous carrelage","Support humide","Reprise avec système d'étanchéité"]],prod:["Mastic sanitaire","Nettoyant anti-moisissure","Kit SPEC"]},
   {t:"Odeurs d'égout",tags:["Performance"],ask:["Douche peu utilisée ?"],
    causes:[["Siphon désamorcé","Siphon sec","Faire couler l'eau, siphon à garde d'eau"],["Ventilation de chute absente","Glouglous","Clapet aérateur"]],prod:["Clapet aérateur","Siphon"]}
  ]
 },

 /* ---------- PLOMBERIE ---------- */
 raccords:{
  name:"Raccords et passerelles",
  questions:[
   {id:"exist",q:"Tube existant ?",opts:[["cuivre","Cuivre"],["per","PER"],["multi","Multicouche"],["acier","Acier / fer (fileté)"],["pvc","PVC pression"],["plomb","Plomb"]]},
   {id:"neuf",q:"Tube à raccorder ?",opts:[["cuivre","Cuivre"],["per","PER"],["multi","Multicouche"],["meme","Le même matériau"]]},
   {id:"acces",q:"Le raccord restera…",opts:[["visible","Accessible / visible"],["encastre","Encastré (mur, dalle)"]]},
   {id:"outil",q:"Outillage du client ?",opts:[["aucun","Aucun outillage spécial"],["sertir","Sertisseuse"],["glisser","Pince à glissement"],["souder","Chalumeau"]]},
   {id:"usage",q:"Réseau ?",opts:[["san","Eau sanitaire"],["chauf","Chauffage"],["gaz","Gaz"]]}
  ],
  example:{exist:"cuivre",neuf:"multi",acces:"visible",outil:"aucun",usage:"san"},
  rec(a){
   const N=a.neuf==="meme"?a.exist:a.neuf,notes=[],warns=[],prod=[];
   const cu=a.exist==="cuivre"&&N==="cuivre",gazKO=a.usage==="gaz"&&(a.exist==="per"||N==="per"||a.exist==="pvc"||a.exist==="plomb");
   let mode=a.usage==="gaz"?(N==="multi"||a.exist==="multi"?"sertir":"souder"):a.outil==="souder"?(cu?"souder":a.acces==="encastre"?"sertir":"compression"):a.acces==="encastre"?(a.outil==="glisser"?"glisser":"sertir"):a.outil==="aucun"?"compression":a.outil;
   if(mode==="glisser"&&N!=="per"&&a.exist!=="per")mode=a.acces==="encastre"?"sertir":"compression";
   const M={compression:"à compression (olive ou bague)",sertir:"à sertir",glisser:"à glissement",souder:"à souder (brasure)"};
   const pass=a.exist!==N;
   let title=pass?`Raccord passerelle ${{cuivre:"cuivre",per:"PER",multi:"multicouche",acier:"acier fileté",pvc:"PVC pression",plomb:"plomb"}[a.exist]} / ${{cuivre:"cuivre",per:"PER",multi:"multicouche"}[N]||N} ${M[mode]}`:`Raccord ${{cuivre:"cuivre",per:"PER",multi:"multicouche",acier:"acier",pvc:"PVC",plomb:"plomb"}[N]} ${M[mode]}`;
   let why=mode==="compression"?"Se monte avec deux clés, sans outillage spécial, et se démonte : il doit rester accessible.":mode==="sertir"?"Étanche et rapide à la sertisseuse ; certains modèles sont admis en encastré selon leur avis technique.":mode==="glisser"?"La bague glisse sur le tube évasé : très fiable, encastrable selon le fabricant.":"Brasure capillaire : la référence sur le cuivre, obligatoire en gaz (brasure forte).";
   if(gazKO){title="Gaz : pas de PER, de PVC ni de plomb";why="Ces matériaux ne sont pas admis pour une installation de gaz intérieure. En gaz : cuivre brasé (brasure forte), acier fileté, ou multicouche gaz certifié avec ses raccords à sertir.";}
   prod.push(gazKO?"Tube cuivre + raccords à braser (brasure forte)":title);if(gazKO)prod.push("Ou multicouche gaz certifié : tube, raccords et mâchoires du même système");
   if(a.usage==="gaz"&&mode==="sertir")notes.push("Gaz en multicouche : uniquement un système certifié gaz (marquage jaune), raccords et mâchoires de la même marque.");
   if(mode==="souder"&&a.acces==="encastre")notes.push("Cuivre encastré : brasure capillaire admise (NF DTU 60.1), comme le sertissage ; tube sous fourreau dans les traversées.");
   if(a.outil==="souder"&&!cu&&a.usage!=="gaz")notes.push("La brasure ne se fait que cuivre sur cuivre : côté PER ou multicouche, raccord "+(a.acces==="encastre"?"à sertir":"à compression")+".");
   if(a.exist==="plomb")warns.push("Plomb : le remplacer jusqu'au compteur plutôt que d'y raccorder (eau destinée à la consommation humaine).");
   if(a.exist==="acier"&&(N==="cuivre"||N==="multi"))notes.push("Acier galvanisé et cuivre : placer le cuivre en aval (sens de l'eau) ou un raccord diélectrique pour éviter la corrosion.");
   if(a.exist==="pvc")notes.push("PVC pression : raccord à coller (décapant + colle) puis transition vers le métal par un raccord PVC / laiton fileté.");
   if(a.acces==="encastre"&&mode!=="souder")notes.push("Raccord encastré : à sertir ou à glissement seulement si l'avis technique du fabricant l'autorise ; brasure admise sur le cuivre. Jamais de compression ni de vissé noyé.");
   if(mode==="sertir")notes.push("Utiliser la mâchoire du profil prévu par le fabricant du raccord (TH, U, B en multicouche ; M ou V en cuivre).");
   if(N==="multi"||N==="per")prod.push("Ébavureur / calibreur adapté au diamètre");
   if(mode==="compression")prod.push("Olives laiton (cuivre) ou bagues et inserts (PER, multicouche)");
   if(a.usage==="gaz")warns.push("Gaz : raccords et brasure forte selon la réglementation ; intervention réservée à un professionnel qualifié.");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Mode de raccordement",gazKO?"Matériau non admis au gaz":M[mode]],["Accessibilité",a.acces==="encastre"?"Encastré : brasure (cuivre), sertir ou glissement agréé":"Visible : tous modes"],["Filetages courants","15×21 = 1/2\" · 20×27 = 3/4\" · 26×34 = 1\""],["Réseau",{san:"Eau sanitaire",chauf:"Chauffage",gaz:"Gaz"}[a.usage]]],
    prod,
    elec:["Correspondance cuivre (ext.) : 12, 14, 16, 18, 22, 28 mm ; PER : 12, 16, 20, 25 ; multicouche : 16, 20, 26, 32","Raccord vissé ou à compression : toujours accessible","Raccord à sertir : même marque et même profil de mâchoire que le fabricant","Matériaux au contact de l'eau potable avec attestation de conformité sanitaire (ACS)","NF DTU 60.1 (plomberie sanitaire) · NF DTU 65.10 (chauffage)"],
    notes,warns};
  },
  problems:[
   {t:"Raccord à compression qui suinte",tags:["Eau / fuite"],ask:["Olive neuve ?","Tube rayé ou ovalisé ?"],causes:[["Serrage insuffisant","Goutte lente","Resserrer d'un quart de tour"],["Olive réutilisée ou mal positionnée","Démontage récent","Olive neuve, tube coupé d'équerre"],["Tube ovalisé","Coupe à la pince","Recouper au coupe-tube"]],prod:["Olives laiton","Coupe-tube"]},
   {t:"Raccord à sertir qui fuit",tags:["Eau / fuite"],ask:["Mâchoire du bon profil ?","Tube ébavuré et inséré à fond ?"],causes:[["Profil de mâchoire inadapté","TH sur raccord U…","Refaire avec la bonne mâchoire"],["Tube pas inséré à fond","Contrôle par la fenêtre du raccord","Recouper, recalibrer, resertir un raccord neuf"],["Joint torique abîmé","Tube non ébavuré","Ébavurer, raccord neuf"]],prod:["Raccord à sertir neuf","Ébavureur / calibreur"]},
   {t:"Corrosion verte ou blanche sur un raccord",tags:["Eau / fuite"],ask:["Matériaux différents en contact ?"],causes:[["Couple galvanique (acier + cuivre)","Corrosion au raccord","Raccord diélectrique, cuivre en aval"],["Suintement ancien","Dépôt de tartre","Refaire l'étanchéité"]],prod:["Raccord diélectrique"]}
  ]
 },

 vannes:{
  name:"Vannes, collecteur et compteur",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["coupure","Couper l'eau (générale ou d'un appareil)"],["nourrice","Distribuer vers plusieurs pièces (nourrice)"],["compteur","Compter (compteur divisionnaire)"],["exterieur","Robinet extérieur"],["remplacement","Remplacer une vanne qui ne ferme plus"]]},
   {id:"diam",q:"Diamètre ?",opts:[["d12","15×21 (1/2\")"],["d34","20×27 (3/4\")"],["d1","26×34 (1\")"]]},
   {id:"nb",q:"Pour une nourrice : nombre de départs ?",show:a=>a.besoin==="nourrice",opts:[["4","4"],["6","6"],["8","8"]]},
   {id:"gel",q:"Exposé au gel ?",opts:[["non","Non"],["oui","Oui"]]}
  ],
  example:{besoin:"coupure",diam:"d34",nb:"6",gel:"non"},
  rec(a){
   const D={d12:"15×21 (1/2\")",d34:"20×27 (3/4\")",d1:"26×34 (1\")"}[a.diam];const notes=[],warns=[];
   const T={
    coupure:["Vanne 1/4 de tour à boisseau sphérique, passage intégral","Fermeture franche en un quart de tour, sans perte de charge ; à placer en tête d'installation et devant chaque appareil.",["Vanne 1/4 de tour "+D,"Robinets d'arrêt d'appareil (WC, lave-linge)"]],
    nourrice:[`Nourrice (collecteur) laiton ${a.nb} départs avec vannes`,"Chaque pièce a son propre tube depuis la nourrice : aucun raccord caché et une vanne par départ.",[`Collecteur ${a.nb} départs eau froide + ${a.nb} départs eau chaude`,"Vannes d'isolement par départ","Supports de collecteur","Étiquettes de repérage des départs"]],
    compteur:["Compteur d'eau divisionnaire (classe métrologique R)","Mesure la consommation d'un logement, d'une dépendance ou de l'arrosage.",["Compteur divisionnaire "+D,"Raccords de compteur + joints","Clapet anti-retour en aval"]],
    exterieur:[a.gel==="oui"?"Robinet de puisage incongelable (antigel)":"Robinet de puisage avec clapet anti-retour","Point d'eau extérieur protégé contre les retours d'eau polluée"+(a.gel==="oui"?" et contre le gel (fermeture à l'intérieur du mur).":"."),["Robinet de puisage "+(a.gel==="oui"?"incongelable":"à nez fileté"),"Disconnecteur d'extrémité / clapet anti-retour (HA)","Vanne de purge intérieure"]],
    remplacement:["Vanne 1/4 de tour de même diamètre","Une ancienne vanne à soupape grippée se remplace par une vanne 1/4 de tour, plus fiable.",["Vanne 1/4 de tour "+D,"Raccords ou mamelons adaptés","Filasse + pâte ou fil téflonné"]]
   }[a.besoin];
   if(a.besoin==="coupure")notes.push("Manœuvrer les vannes une à deux fois par an pour éviter le grippage.");
   if(a.besoin==="compteur")notes.push("Un compteur divisionnaire sert à répartir ou suivre ; le compteur général reste celui du distributeur d'eau.");
   if(a.gel==="oui"&&a.besoin!=="exterieur")warns.push("Zone exposée au gel : vidange ou calorifugeage, robinet de purge en point bas.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Diamètre",D],["Commande",a.besoin==="nourrice"?"Une vanne par départ":"Quart de tour"],["Gel",a.gel==="oui"?"À protéger":"Sans risque"]],
    prod:T[2],
    elec:["Une vanne d'arrêt générale accessible après le compteur","Une vanne d'isolement devant chaque appareil (NF DTU 60.1)","Vanne à boisseau sphérique : passage intégral pour ne pas réduire le débit","Point d'eau extérieur : protection anti-retour (NF EN 1717)"],notes,warns};
  },
  problems:[
   {t:"La vanne ne ferme plus complètement",tags:["Eau / fuite"],ask:["Vanne à soupape ou 1/4 de tour ?","Ancienne ?"],causes:[["Siège entartré (soupape)","Filet d'eau en position fermée","Remplacer par une vanne 1/4 de tour"],["Sphère rayée","Fuite au passage","Remplacer la vanne"]],prod:["Vanne 1/4 de tour"]},
   {t:"Fuite par la tige de la vanne",tags:["Eau / fuite"],ask:["Fuite à la manœuvre ?"],causes:[["Presse-étoupe desserré","Goutte sous la poignée","Resserrer l'écrou de presse-étoupe"],["Joint de tige usé","Fuite persistante","Remplacer la vanne"]],prod:["Vanne 1/4 de tour"]},
   {t:"Le robinet extérieur a gelé",tags:["Eau / fuite"],ask:["Purge faite à l'automne ?"],causes:[["Eau restée dans le robinet","Corps fendu","Robinet incongelable + purge intérieure"]],prod:["Robinet incongelable","Vanne de purge"]}
  ]
 },

 traitement:{
  name:"Traitement de l'eau",
  questions:[
   {id:"pb",q:"Problème du client ?",opts:[["calcaire","Calcaire (tartre)"],["particules","Sable, particules, eau trouble"],["gout","Goût de chlore, odeur"],["boisson","Eau de boisson de meilleure qualité"]]},
   {id:"th",q:"Dureté de l'eau (TH) ?",hint:"Indiquée sur la facture d'eau ou mesurée avec une bandelette.",opts:[["t15","< 15 °f (douce)"],["t25","15 à 30 °f"],["t35","30 à 40 °f"],["t45","> 40 °f (très dure)"]]},
   {id:"pers",q:"Nombre de personnes ?",opts:[["2","1 à 2"],["4","3 à 4"],["6","5 à 6"]]},
   {id:"place",q:"Place et évacuation près de l'arrivée d'eau ?",opts:[["oui","Oui (égout + prise électrique)"],["non","Non"]]}
  ],
  example:{pb:"calcaire",th:"t35",pers:"4",place:"oui"},
  rec(a){
   const TH={t15:12,t25:25,t35:35,t45:45}[a.th],P=+a.pers,notes=[],warns=[];
   if(a.pb==="calcaire"){
    if(TH<15)return {title:"Pas d'adoucisseur nécessaire",why:"Eau déjà douce : un adoucisseur n'apporterait rien et rendrait l'eau agressive pour les canalisations.",normTitle:"Règles et normes",kv:[["Dureté",`≈ ${TH} °f`],["Conseil","Filtre à tamis en tête"]],prod:["Filtre à tamis lavable"],elec:["Dureté conseillée en sortie d'adoucisseur : 8 à 15 °f"],notes:[],warns:[]};
    const th=P*0.15*4*(TH-12)/5,vol=[10,15,20,25,30,40].find(x=>x>=th)||40;
    if(a.place==="non")warns.push("Sans évacuation ni prise à proximité : l'adoucisseur à résine n'est pas possible ; proposer un traitement anticalcaire par polyphosphates (eau chaude) en attendant.");
    notes.push("Régler la vanne de mélange pour garder 8 à 15 °f : une eau trop douce attaque les canalisations.");
    notes.push("Conserver un robinet d'eau non adoucie pour la boisson (cuisine).");
    return {title:`Adoucisseur à résine ≈ ${vol} litres`,why:`Eau à ≈ ${TH} °f pour ${P} personnes : environ ${vol} L de résine pour une régénération tous les 3 à 4 jours.`,normTitle:"Règles et normes",
     kv:[["Dureté",`≈ ${TH} °f`],["Volume de résine",`≈ ${vol} L`],["Réglage en sortie","8 à 15 °f"],["Sel","Pastilles de sel adoucisseur"]],
     prod:["Adoucisseur "+vol+" L (vanne volumétrique)","Kit by-pass","Filtre à tamis en amont","Clapet anti-retour","Sel en pastilles","Kit de mesure de dureté"],
     elec:["Installation après le compteur et le réducteur de pression, avant la production d'eau chaude","Évacuation à l'égout avec garde d'air (rupture de charge) — NF EN 1717","Prise électrique proche, local hors gel","Désinfection de la résine à la mise en service et chaque année"],notes,warns};
   }
   const T={
    particules:["Filtre à tamis lavable (ou à cartouche sédiments 20-50 µm)","Arrête sable et particules en tête d'installation, avant le réducteur, l'adoucisseur et les appareils.",["Filtre à tamis 90-100 µm avec purge","Vannes d'isolement","Cartouches de rechange (si filtre à cartouche)"]],
    gout:["Filtre à charbon actif","Retient chlore, goûts et odeurs ; souvent en sous-évier pour l'eau de boisson.",["Porte-cartouche + cartouche charbon actif","Robinet d'eau filtrée dédié","Cartouches de rechange (tous les 6 mois environ)"]],
    boisson:["Osmoseur sous évier (ou filtre charbon actif)","L'osmose inverse retient l'essentiel des sels et polluants ; le charbon actif est plus simple pour le goût.",["Osmoseur sous évier + robinet dédié","Préfiltres de rechange","Raccord sur l'évacuation de l'évier"]]
   }[a.pb];
   if(a.pb==="boisson")notes.push("L'osmoseur rejette une partie de l'eau à l'égout et donne une eau très peu minéralisée.");
   notes.push("Changer les cartouches aux échéances : une cartouche saturée relargue ce qu'elle a retenu.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",kv:[["Problème",{particules:"Particules",gout:"Goût, odeur",boisson:"Eau de boisson"}[a.pb]],["Dureté",`≈ ${TH} °f`],["Entretien","Cartouches à échéance"]],prod:T[2],
    elec:["Matériels au contact de l'eau potable avec attestation de conformité sanitaire (ACS)","Filtre en tête : après le compteur, avant le réducteur de pression","Raccordement à l'égout avec garde d'air pour les appareils qui rejettent de l'eau"],notes,warns};
  },
  problems:[
   {t:"Eau toujours calcaire avec l'adoucisseur",tags:["Performance"],ask:["Sel dans le bac ?","By-pass ouvert ?"],causes:[["Bac vide ou voûte de sel","Sel collé en croûte","Casser la voûte, remettre du sel"],["By-pass ouvert","Position de la vanne","Fermer le by-pass"],["Vanne de mélange trop ouverte","Test de dureté en sortie","Régler à 8-15 °f"]],prod:["Sel en pastilles","Kit de mesure de dureté"]},
   {t:"Pression faible après le filtre",tags:["Performance"],ask:["Date du dernier lavage ou changement ?"],causes:[["Tamis ou cartouche colmaté","Manomètres amont / aval","Laver le tamis, changer la cartouche"]],prod:["Cartouche de rechange"]},
   {t:"Goût salé avec l'adoucisseur",tags:["Performance"],ask:["Régénération récente ?"],causes:[["Rinçage insuffisant","Juste après régénération","Contrôler la vanne, laisser couler"],["Injecteur ou vanne défectueux","Persistant","SAV adoucisseur"]],prod:[]}
  ]
 },

 gaz:{
  name:"Gaz",
  questions:[
   {id:"type",q:"Quel gaz ?",opts:[["butane","Butane (bouteille, intérieur)"],["propane","Propane (bouteille extérieure ou citerne)"],["naturel","Gaz naturel (réseau)"]]},
   {id:"besoin",q:"Besoin ?",opts:[["flexible","Tuyau / flexible d'appareil"],["detendeur","Détendeur"],["inverseur","Inverseur (2 bouteilles)"],["robinet","Robinet d'appareil"],["fuite","Odeur de gaz"]]},
   {id:"app",q:"Appareil ?",opts:[["cuisson","Cuisinière / plaque"],["chauffe","Chauffe-eau / chaudière"],["exterieur","Barbecue / plancha"]]}
  ],
  example:{type:"butane",besoin:"flexible",app:"cuisson"},
  rec(a){
   const notes=[],warns=[];
   if(a.besoin==="fuite")return {title:"Odeur de gaz : sécurité d'abord",why:"Ne rien allumer ni actionner d'interrupteur, fermer le robinet (bouteille ou compteur), aérer, sortir et appeler le numéro d'urgence gaz.",normTitle:"Conduite à tenir",
    kv:[["Urgence gaz naturel","0 800 47 33 33 (GRDF, appel gratuit)"],["Bouteille / citerne","Fermer le robinet, appeler le fournisseur"],["Recherche de fuite","Produit moussant, jamais de flamme"]],
    prod:["Bombe de détection de fuite (produit moussant)","Joints neufs pour le raccord concerné"],elec:["Fermer l'arrivée de gaz avant toute intervention","Contrôle par un professionnel du gaz avant remise en service"],notes:[],warns:["Au comptoir : ne pas guider une réparation au téléphone sur une fuite active."]};
   const P={butane:"28 mbar",propane:"37 mbar",naturel:"20 mbar (réseau)"}[a.type];
   const T={
    flexible:a.type==="naturel"?["Flexible gaz naturel inox sans date limite (embouts mécaniques)","Raccord vissé étanche, durée d'emploi illimitée : pas de date à surveiller.",["Flexible inox gaz naturel NF (longueur adaptée)","Joints neufs NF"]]:["Flexible inox butane / propane sans date limite (embouts mécaniques)","Embouts vissés et inox onduleux : plus de date de remplacement à surveiller, contrairement au tuyau caoutchouc.",["Flexible inox butane-propane NF (entrée détendeur, sortie G 1/2\")","Joints neufs NF"]],
    detendeur:a.type==="naturel"?["Pas de détendeur au domicile","Le gaz naturel arrive déjà détendu par le réseau : on ne pose pas de détendeur de bouteille.",["Robinet de commande d'appareil"]]:[`Détendeur ${a.type} ${P}`,"Ramène la pression de la bouteille à celle des appareils ; butane et propane n'ont pas la même pression.",[`Détendeur ${a.type} ${P} NF (adapté au robinet de bouteille)`,"Joint de détendeur neuf"]],
    inverseur:a.type==="butane"?["Inverseur : plutôt pour le propane","L'inverseur automatique s'utilise surtout avec deux bouteilles de propane à l'extérieur.",["Inverseur automatique propane 37 mbar","Lyres de raccordement"]]:["Inverseur automatique 2 bouteilles","Bascule sur la bouteille de réserve quand la première est vide : plus de coupure en pleine cuisson.",["Inverseur automatique "+P,"2 lyres de raccordement","Support mural"]],
    robinet:["Robinet de commande d'appareil à sécurité","Permet de couper le gaz de chaque appareil ; les modèles à obturation automatique ferment si le flexible se débranche.",["Robinet de commande gaz NF "+(a.type==="naturel"?"gaz naturel":"butane-propane"),"Joints neufs"]]
   }[a.besoin];
   if(a.type==="butane")notes.push("Le butane ne se vaporise plus au-dessous de 0 °C : bouteille à l'intérieur ; à l'extérieur, c'est le propane.");
   if(a.type==="propane")notes.push("Propane : bouteilles et citerne à l'extérieur, jamais en sous-sol.");
   if(a.besoin==="flexible")notes.push("Un tuyau caoutchouc porte « À remplacer avant… » : le changer avant la date ; un flexible inox onduleux porte « pas de date limite ».");
   warns.push("Toute modification de l'installation intérieure de gaz (canalisations, nouvel appareil raccordé en fixe) relève d'un professionnel du gaz.");
   if(a.app==="chauffe")warns.push("Chauffe-eau ou chaudière gaz : raccordement rigide et évacuation des fumées par un professionnel ; entretien annuel obligatoire pour la chaudière.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Gaz",{butane:"Butane",propane:"Propane",naturel:"Gaz naturel"}[a.type]],["Pression d'utilisation",P],["Appareil",{cuisson:"Cuisson",chauffe:"Chauffe-eau / chaudière",exterieur:"Barbecue / plancha"}[a.app]]],
    prod:T[2],
    elec:["Matériel marqué NF Gaz, adapté au gaz utilisé (un détendeur butane ne va pas sur du propane)","Flexible visible sur toute sa longueur, sans contact avec une paroi chaude","Joints neufs à chaque démontage","Recherche de fuite au produit moussant, jamais à la flamme"],notes,warns};
  },
  problems:[
   {t:"La chaudière gaz se met en sécurité (code affiché)",safety:1,tags:["Code erreur","Sécurité"],ask:["Quel code exactement (lettre + chiffres) ?","Quelle marque ?","Pression d'eau au manomètre ?","Odeur de gaz ?"],causes:[["Manque d'eau","Pression sous 0,8 à 1 bar","Remettre en pression à 1,5 bar environ, puis reset"],["Pas de gaz ou défaut d'allumage","Code d'allumage, robinet gaz fermé","Ouvrir le gaz, un seul reset ; sinon chauffagiste"],["Conduit ou condensats bouchés","Code fumées / ventilateur","Arrêt et contrôle par un pro"]],prod:["Clé de purge","Manomètre"]},
   {t:"Flamme jaune ou qui décroche",tags:["Performance"],ask:["Détendeur adapté au gaz ?","Brûleurs propres ?"],causes:[["Mauvais détendeur (butane sur propane)","Pression inadaptée","Détendeur adapté au gaz"],["Injecteurs non adaptés au gaz","Changement de gaz","Injecteurs du bon gaz (notice de l'appareil)"],["Brûleur encrassé","Chapeaux sales","Nettoyage"]],prod:["Détendeur adapté"]},
   {t:"Peu de gaz quand il fait froid",tags:["Performance"],ask:["Butane à l'extérieur ?"],causes:[["Butane qui ne se vaporise plus au froid","Bouteille dehors en hiver","Passer au propane à l'extérieur"]],prod:["Détendeur propane 37 mbar"]},
   {t:"Odeur de gaz",tags:["Eau / fuite"],ask:["Odeur forte ou légère ?"],causes:[["Fuite à un raccord","Produit moussant","Fermer, aérer, appeler l'urgence ou un professionnel"]],prod:["Bombe de détection de fuite","Joints neufs"]}
  ]
 },

 exterieur:{
  name:"Plomberie extérieure",
  questions:[
   {id:"besoin",q:"Projet ?",opts:[["pluie","Récupérer l'eau de pluie"],["videcave","Vider une cave / un regard (eaux claires)"],["arrosage","Arrosage"],["gouttiere","Gouttières et descentes"],["puisage","Robinet extérieur"]]},
   {id:"usage",q:"Pour la récupération : usages ?",show:a=>a.besoin==="pluie",opts:[["jardin","Jardin seulement"],["maison","Jardin + WC / lavage des sols"]]},
   {id:"toit",q:"Surface de toiture concernée ?",show:a=>a.besoin==="pluie"||a.besoin==="gouttiere",opts:[["t50","< 50 m²"],["t100","50 à 100 m²"],["t150","> 100 m²"]]},
   {id:"gel",q:"Région exposée au gel ?",opts:[["oui","Oui"],["non","Non"]]}
  ],
  example:{besoin:"pluie",usage:"jardin",toit:"t100",gel:"oui"},
  rec(a){
   const notes=[],warns=[];
   const S={t50:50,t100:100,t150:150}[a.toit]||100;
   const T={
    pluie:a.usage==="maison"?[`Cuve enterrée ≈ ${Math.round(S*0.04)} m³ + pompe + réseau séparé`,"Pour alimenter les WC ou le lavage des sols : cuve enterrée (eau fraîche, hors gel), pompe, filtre et un réseau entièrement séparé de l'eau potable.",["Cuve enterrée avec filtre","Pompe immergée ou surpresseur + manostat","Filtre à cartouche avant les WC","Plaques « Eau non potable » sur chaque robinet","Trop-plein vers l'exutoire"]]:[`Récupérateur ${S>80?"500 à 1 000":"300 à 500"} L au pied d'une descente`,"Pour le jardin : cuve aérienne avec collecteur filtrant sur la descente, simple et sans pompe.",["Récupérateur aérien + couvercle","Collecteur filtrant pour descente","Robinet de soutirage","Kit de liaison entre deux cuves"]],
    videcave:["Pompe de relevage eaux claires avec flotteur","Démarre seule quand l'eau monte ; dimensionnée sur le débit et la hauteur de refoulement.",["Pompe vide-cave avec flotteur","Tuyau de refoulement + clapet anti-retour","Raccords"]],
    arrosage:["Robinet extérieur + tuyau, raccords rapides et programmateur","Un programmateur sur le robinet évite l'oubli et arrose aux heures fraîches.",["Tuyau d'arrosage anti-vrille","Raccords rapides + nez de robinet","Programmateur d'arrosage","Clapet anti-retour sur le robinet"]],
    gouttiere:["Gouttière + descentes (zinc, PVC ou aluminium)","Le nombre et le diamètre des descentes dépendent de la surface de toiture et de la pente.",["Gouttière + crochets","Naissance (moignon) + descente","Coudes, colliers, dauphin en pied","Crapaudine (grille) à la naissance"]],
    puisage:[a.gel==="oui"?"Robinet de puisage incongelable":"Robinet de puisage à nez fileté","Robinet extérieur protégé contre les retours d'eau polluée"+(a.gel==="oui"?" et contre le gel.":"."),["Robinet de puisage","Clapet anti-retour / disconnecteur d'extrémité","Vanne de purge intérieure"]]
   }[a.besoin];
   if(a.besoin==="pluie"){warns.push("Jamais de raccordement entre le réseau d'eau de pluie et le réseau d'eau potable : réseaux séparés et repérés.");if(a.usage==="maison")notes.push("Usages intérieurs de l'eau de pluie : réglementés (WC, lavage des sols, sous conditions) ; déclaration en mairie.");}
   if(a.besoin==="videcave")notes.push("Choisir la pompe sur sa courbe : débit voulu (m³/h) à la hauteur de refoulement totale (m).");
   if(a.gel==="oui"&&a.besoin!=="gouttiere")notes.push("Hiver : fermer la vanne intérieure et purger le robinet extérieur.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Projet",{pluie:"Eau de pluie",videcave:"Vide-cave",arrosage:"Arrosage",gouttiere:"Gouttières",puisage:"Robinet extérieur"}[a.besoin]],...(a.besoin==="pluie"?[["Volume récupérable",`≈ ${Math.round(S*0.7)} L par 10 mm de pluie`]]:[]),["Gel",a.gel==="oui"?"À protéger":"Faible risque"]],
    prod:T[2],
    elec:["Point d'eau extérieur : protection anti-retour (NF EN 1717)","Eau de pluie : réseau séparé, repéré « eau non potable »","Gouttières : NF DTU 40.5 ; évacuation des eaux pluviales : NF DTU 60.11","Pompe : circuit électrique protégé par différentiel 30 mA"],notes,warns};
  },
  problems:[
   {t:"La pompe de relevage tourne sans arrêt",tags:["Ne fonctionne pas","Bruit"],ask:["Flotteur libre ?","Clapet anti-retour présent ?"],causes:[["Flotteur coincé en haut","Câble bloqué","Dégager le flotteur"],["Pas de clapet : l'eau redescend","Cycles courts","Ajouter un clapet anti-retour"]],prod:["Clapet anti-retour","Pompe avec flotteur"]},
   {t:"Gouttière qui déborde",tags:["Eau / fuite"],ask:["Feuilles dans la gouttière ?"],causes:[["Naissance bouchée","Feuilles, mousse","Nettoyer, poser une crapaudine"],["Descente sous-dimensionnée","Grande toiture","Ajouter une descente"]],prod:["Crapaudine","Descente supplémentaire"]},
   {t:"Eau de pluie qui sent mauvais",tags:["Performance"],ask:["Cuve à la lumière ?","Filtre entretenu ?"],causes:[["Dépôts organiques","Filtre non nettoyé","Nettoyer le filtre, vidanger la cuve"],["Lumière et chaleur (cuve aérienne)","Algues","Cuve opaque, à l'ombre"]],prod:["Collecteur filtrant"]}
  ]
 },

 etancheite:{
  name:"Étanchéité des raccords",
  questions:[
   {id:"raccord",q:"Type de raccord ?",opts:[["conique","Filetage métal sur métal (sans joint)"],["plat","Raccord à joint plat (écrou)"],["fini","Finition autour d'un sanitaire"]]},
   {id:"fluide",q:"Fluide ?",opts:[["ef","Eau froide"],["ec","Eau chaude / chauffage"],["gaz","Gaz"]]},
   {id:"demont",q:"Démontage futur ?",opts:[["oui","Doit rester démontable"],["non","Définitif"]]}
  ],
  example:{raccord:"conique",fluide:"ec",demont:"oui"},
  rec(a){
   const notes=[],warns=[];let T;
   if(a.raccord==="plat")T=[a.fluide==="gaz"?"Joint gaz NF neuf":a.fluide==="ec"?"Joint fibre (ou joint chauffage) neuf":"Joint caoutchouc ou fibre neuf","Sur un raccord à joint plat, c'est le joint qui étanche : pas de filasse ni de téflon sur le filetage.",[a.fluide==="gaz"?"Joints gaz NF au bon diamètre":"Assortiment de joints fibre / caoutchouc","Clé plate adaptée"]];
   else if(a.raccord==="fini")T=["Mastic silicone sanitaire anti-moisissure","Pour les joints de finition (baignoire, receveur, vasque) — jamais pour étancher un raccord.",["Silicone sanitaire blanc ou translucide","Lissoir","Nettoyant / dégraissant"]];
   else if(a.fluide==="gaz")T=["Ruban PTFE ou fil d'étanchéité certifiés gaz (NF EN 751)","Seuls les produits d'étanchéité certifiés pour le gaz conviennent sur un filetage gaz.",["Fil ou ruban d'étanchéité certifié gaz","Brosse métallique pour nettoyer le filetage"]];
   else if(a.demont==="non")T=["Résine anaérobie d'étanchéité pour filetages","Durcit en l'absence d'air dans le filetage : étanchéité définitive, très résistante.",["Résine d'étanchéité filetages (certifiée eau potable si sanitaire)","Nettoyant dégraissant"]];
   else T=[a.fluide==="ec"?"Filasse + pâte à joint (ou fil d'étanchéité)":"Fil d'étanchéité téflonné (ou filasse + pâte)","Restent démontables : la filasse avec pâte est la méthode classique, le fil téflonné est plus rapide et propre.",["Filasse de chanvre","Pâte à joint (certifiée eau potable)","Fil d'étanchéité téflonné"]];
   if(a.raccord==="conique")notes.push("Enrouler dans le sens du vissage, sans déborder sur la première spire.");
   if(a.raccord==="conique"&&a.fluide!=="gaz")notes.push("Un filetage cylindrique (G) étanche par un joint plat ; un filetage conique (R) étanche sur le filet avec filasse, fil ou résine.");
   if(a.fluide==="gaz")warns.push("Gaz : produits certifiés gaz uniquement, joints neufs à chaque démontage, contrôle d'étanchéité au produit moussant.");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Raccord",{conique:"Filetage sans joint",plat:"Joint plat",fini:"Finition sanitaire"}[a.raccord]],["Fluide",{ef:"Eau froide",ec:"Eau chaude / chauffage",gaz:"Gaz"}[a.fluide]],["Démontable",a.demont==="oui"?"Oui":"Non"]],
    prod:T[2],
    elec:["Produits au contact de l'eau potable : attestation de conformité sanitaire (ACS)","Gaz : produits d'étanchéité certifiés NF EN 751","Ne jamais cumuler joint plat et filasse sur le même raccord"],notes,warns};
  },
  problems:[
   {t:"Raccord fileté qui suinte",tags:["Eau / fuite"],ask:["Filasse, téflon ou résine ?","Raccord à joint plat ?"],causes:[["Pas assez de filasse ou trop de pâte","Goutte au filet","Refaire : filasse fine + pâte"],["Filasse sur un raccord à joint plat","Le joint ne porte pas","Retirer la filasse, joint neuf"],["Filetage abîmé","Filet écrasé","Remplacer la pièce"]],prod:["Filasse + pâte","Joints neufs"]},
   {t:"Joint silicone qui noircit",tags:["Performance"],ask:["Silicone sanitaire anti-moisissure ?"],causes:[["Moisissures","Pièce humide, joint ancien","Retirer, nettoyer, refaire au silicone sanitaire"]],prod:["Silicone sanitaire","Lissoir"]}
  ]
 },

 alim:{
  name:"Alimentation eau",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["neuf","Réseau neuf / rénovation complète"],["ajout","Ajout d'un point d'eau"],["repar","Réparation d'une fuite"]]},
   {id:"mat",q:"Matériau souhaité ?",opts:[["per","PER (gaine)"],["multi","Multicouche"],["cuivre","Cuivre"]]},
   {id:"pose",q:"Pose ?",opts:[["encastre","Encastré / en dalle"],["apparent","Apparent"]]},
   {id:"point",q:"Point à alimenter ?",opts:[["lavabo","Lavabo / WC"],["evier","Évier / douche / lave-linge"],["bain","Baignoire"],["general","Arrivée générale / chauffe-eau"]]}
  ],
  example:{projet:"ajout",mat:"multi",pose:"apparent",point:"evier"},
  rec(a){
   let prod=[],notes=[],warns=[];
   const d={lavabo:["12 × 1,1 (PER) / 12 × 1 (cuivre) / 16 (multicouche)","Ø intérieur 10 mm"],evier:["16 × 1,5 (PER) / 14 × 1 (cuivre) / 16 (multicouche)","Ø intérieur 12 mm"],bain:["16 × 1,5 (PER) / 16 × 1 (cuivre) / 20 (multicouche)","Ø intérieur 13 mm"],general:["20 à 25 mm","Arrivée générale"]}[a.point];
   const title={per:"Réseau PER",multi:"Réseau multicouche",cuivre:"Réseau cuivre"}[a.mat]+(a.projet==="neuf"?" en pieuvre (nourrice)":"");
   const why={per:"Souple, se pose en grande longueur sous gaine sans raccord intermédiaire : idéal en encastré.",multi:"Garde sa forme une fois cintré, raccords à sertir ou à glissement : idéal en apparent et en rénovation.",cuivre:"Durable et esthétique en apparent ; demande soudure ou brasure."}[a.mat];
   if(a.mat==="per"&&a.pose==="apparent") warns.push("PER en apparent : pas conseillé (aspect, dilatation, UV) ; préférer le multicouche ou le cuivre.");
   if(a.mat==="per"&&a.pose==="encastre") notes.push("PER encastré : toujours sous gaine (bleue eau froide, rouge eau chaude), sans raccord noyé.");
   if(a.projet==="neuf") prod.push("Nourrice (collecteur) eau froide + eau chaude avec vannes par départ");
   if(a.projet==="repar") prod.push("Raccord de réparation adapté au matériau existant");
   return {title,why,normTitle:"Règles et normes (DTU 60.1)",
    kv:[["Tube conseillé",d[0]],["Minimum DTU 60.1",d[1]],["Pose",a.pose==="encastre"?"Encastré sous gaine":"Apparent"]],
    prod,
    elec:["Diamètres intérieurs minimaux par appareil : NF DTU 60.1","Aucun raccord mécanique noyé dans la dalle ou le mur","Eau chaude et eau froide séparées et repérées (gaines rouge / bleue)","Pression au robinet : repère 3 bar — réducteur au-delà","Rinçage puis essai d'étanchéité avant fermeture des cloisons"],
    notes,warns};
  },
  problems:[
   {t:"Fuite sur un raccord",tags:["Eau / fuite"],ask:["Raccord à sertir, à compression ou soudé ?","Depuis la pose ou récente ?"],
    causes:[["Raccord à compression desserré","Goutte au raccord","Resserrer, olive neuve"],["Sertissage mal fait","Mâchoire non adaptée","Refaire avec la bonne mâchoire (profil TH, U…)"],["Soudure poreuse","Cuivre","Reprendre la soudure / brasure"]],prod:["Raccords","Olives","Raccord de réparation"]},
   {t:"Pression trop forte / bruits",tags:["Bruit","Performance"],ask:["Pression mesurée ?","Coups de bélier ?"],
    causes:[["Pas de réducteur de pression","Manomètre > 3 bar","Réducteur après le compteur"],["Réducteur déréglé ou HS","Pression variable","Régler ou remplacer"]],prod:["Réducteur de pression","Manomètre","Antibélier"]},
   {t:"Eau tiède qui met du temps à arriver",tags:["Performance"],ask:["Longueur entre chauffe-eau et robinet ?"],
    causes:[["Distance trop longue","Plusieurs mètres de tube","Calorifuger, rapprocher la production ou bouclage"],["Tube non isolé","Apparent en local froid","Manchon isolant"]],prod:["Manchon isolant","Petit chauffe-eau d'appoint"]}
  ]
 },

 evac:{
  name:"Évacuation PVC",
  questions:[
   {id:"app",q:"Appareil à raccorder ?",opts:[["lavabo","Lavabo / lave-mains"],["evier","Évier / douche / lave-linge"],["bain","Baignoire"],["wc","WC"],["groupe","Plusieurs appareils sur un même tuyau"]]},
   {id:"long",q:"Longueur jusqu'à la chute ?",opts:[["court","< 3 m"],["moyen","3 à 6 m"],["long","> 6 m"]]},
   {id:"vent",q:"Ventilation de la chute ?",opts:[["oui","Ventilation primaire en toiture"],["non","Non / ne sait pas"]]}
  ],
  example:{app:"evier",long:"moyen",vent:"non"},
  rec(a){
   const D={lavabo:32,evier:40,bain:40,wc:100,groupe:50}[a.app];
   let prod=[],notes=[],warns=[];
   const title=`Tube PVC Ø ${D} + raccords`;
   const why=a.app==="groupe"?"Plusieurs appareils sur un même tuyau : on passe au diamètre supérieur au plus gros appareil (DTU 60.11).":"Diamètre minimal pour cet appareil (DTU 60.11), posé avec une pente régulière.";
   if(a.long!=="court") notes.push("Longue distance : garder la pente (1 à 3 %) et prévoir un clapet aérateur si risque de désiphonage.");
   if(a.vent==="non") prod.push("Clapet aérateur (si pas de ventilation primaire)");
   if(a.app==="evier"||a.app==="lavabo") prod.push("Siphon (à culot démontable)");
   return {title,why,normTitle:"Règles et normes (DTU 60.11)",
    kv:[["Diamètre",`PVC Ø ${D}`],["Pente","1 à 3 cm par mètre"],["Longueur",{court:"< 3 m",moyen:"3 à 6 m",long:"> 6 m"}[a.long]]],
    prod,
    elec:["Diamètres minimaux : lavabo Ø 32, douche / évier / baignoire / lave-linge Ø 40, WC Ø 100 (DTU 60.11)","Pente : 1 cm par mètre minimum, 3 % maximum","Collage : décapant + colle PVC, emboîtement complet","Colliers tous les ≈ 10 diamètres en horizontal (repère courant)"],
    notes,warns};
  },
  problems:[
   {t:"Écoulement lent / bouché",tags:["Performance"],ask:["Un seul appareil ou plusieurs ?"],
    causes:[["Siphon encrassé","Démontage du culot","Nettoyage"],["Pente insuffisante ou contre-pente","Niveau","Reprendre la pente"],["Bouchon dans la canalisation","Plusieurs appareils lents","Furet, curage"]],prod:["Furet","Déboucheur","Siphon"]},
   {t:"Glouglous, siphon qui se vide, odeurs",tags:["Bruit","Performance"],ask:["Ventilation de chute présente ?"],
    causes:[["Désiphonage","Bruit à la vidange d'un autre appareil","Clapet aérateur"],["Siphon sec","Appareil peu utilisé","Faire couler l'eau"]],prod:["Clapet aérateur"]},
   {t:"Fuite sur un raccord PVC",tags:["Eau / fuite"],ask:["Raccord collé ou à joint ?"],
    causes:[["Collage raté (sans décapant, emboîtement partiel)","Suintement","Refaire le tronçon"],["Joint à lèvre mal positionné","Raccord à joint","Repositionner, lubrifier"]],prod:["Colle PVC + décapant","Manchons"]}
  ]
 },

 protec:{
  name:"Protection du réseau",
  questions:[
   {id:"besoin",q:"Besoin du client ?",opts:[["pression","Pression trop forte"],["calcaire","Eau très calcaire"],["remplissage","Remplissage du chauffage"],["arrosage","Arrosage / robinet extérieur"],["filtre","Sable, particules"]]},
   {id:"logement",q:"Logement ?",opts:[["maison","Maison"],["appart","Appartement"]]}
  ],
  example:{besoin:"remplissage",logement:"maison"},
  rec(a){
   const T={
    pression:["Réducteur de pression + manomètre","Abaisse la pression du réseau pour protéger robinets, flexibles et chauffe-eau.",["Réducteur de pression","Manomètre","Vannes d'isolement"]],
    calcaire:["Adoucisseur (ou traitement anticalcaire)","Réduit le tartre dans le chauffe-eau, les résistances et la robinetterie.",["Adoucisseur avec by-pass","Sel","Filtre en amont","Robinet d'eau non adoucie pour la boisson (conseillé)"]],
    remplissage:["Disconnecteur de remplissage (type CA)","Empêche l'eau du chauffage de repartir dans le réseau d'eau potable : obligatoire (NF EN 1717).",["Disconnecteur CA (chauffage < 70 kW)","Vannes amont / aval","Entonnoir de vidange raccordé à l'égout"]],
    arrosage:["Robinet extérieur avec clapet anti-retour","Évite le retour d'eau polluée (tuyau dans une flaque, engrais) vers le réseau.",["Robinet de puisage avec disconnecteur d'extrémité (HA)","Robinet de purge antigel"]],
    filtre:["Filtre à tamis en tête d'installation","Arrête sable et particules avant les appareils.",["Filtre à tamis lavable","Vannes d'isolement"]]
   }[a.besoin];
   const warns=a.besoin==="remplissage"?["Le disconnecteur doit rester accessible et son évacuation raccordée à l'égout par entonnoir."]:[];
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Besoin",{pression:"Pression",calcaire:"Calcaire",remplissage:"Remplissage chauffage",arrosage:"Arrosage",filtre:"Filtration"}[a.besoin]],["Norme",a.besoin==="remplissage"||a.besoin==="arrosage"?"NF EN 1717":"DTU 60.1"],["Logement",a.logement==="maison"?"Maison":"Appartement"]],
    prod:T[2],
    elec:["Protection anti-pollution du réseau d'eau potable : NF EN 1717 (choix du dispositif selon le risque)","Remplissage du chauffage : disconnecteur obligatoire (type CA en dessous de 70 kW, BA selon le risque)","Après le compteur : clapet anti-retour","Chauffe-eau : groupe de sécurité NF EN 1487"],
    notes:[],warns};
  },
  problems:[
   {t:"Le disconnecteur coule",tags:["Eau / fuite"],ask:["En continu ou pendant le remplissage ?"],
    causes:[["Impureté sur un clapet","Écoulement continu","Démonter, nettoyer (filtre amont)"],["Pression aval > amont","Pendant le fonctionnement","Vérifier la pression du chauffage"]],prod:["Cartouche de disconnecteur","Filtre"]},
   {t:"Pression qui monte la nuit",tags:["Performance"],ask:["Réducteur installé ?"],
    causes:[["Réducteur qui fuit (siège usé)","Pression qui remonte à débit nul","Remplacer le réducteur"],["Dilatation du chauffe-eau","Pendant la chauffe","Vase d'expansion sanitaire"]],prod:["Réducteur de pression","Vase d'expansion sanitaire"]},
   {t:"Adoucisseur : eau toujours calcaire",tags:["Performance"],ask:["Sel dans le bac ?","Régénérations programmées ?"],
    causes:[["Bac à sel vide ou voûte de sel","Bac","Remettre du sel, casser la voûte"],["By-pass ouvert","Vanne","Fermer le by-pass"],["Réglage de dureté","Test de dureté","Régler la vanne de mélange"]],prod:["Sel","Kit test de dureté"]}
  ]
 },

 /* ---------- OUTILLAGE ---------- */
 mesure:{
  name:"Mesure & contrôle électrique",
  questions:[
   {id:"besoin",q:"Que veut faire le client ?",opts:[["vat","Vérifier l'absence de tension avant d'intervenir"],["depan","Dépanner (tension, continuité, résistance)"],["courant","Mesurer un courant sans couper"],["isol","Chercher un défaut d'isolement / tester une installation"],["terre","Mesurer la prise de terre"]]},
   {id:"usage",q:"Utilisateur ?",opts:[["pro","Électricien / pro"],["part","Particulier"]]},
   {id:"site",q:"Où ?",opts:[["log","Logement, tableau divisionnaire"],["tete","Tête d'installation, extérieur, compteur"]]}
  ],
  example:{besoin:"vat",usage:"pro",site:"log"},
  rec(a){
   const T={vat:["Vérificateur d'absence de tension (VAT)","Seul appareil reconnu pour la vérification d'absence de tension avant intervention (consignation)."],
    depan:["Multimètre numérique","Tension, continuité, résistance : tester une résistance de chauffe-eau, un fusible, un câble."],
    courant:["Pince ampèremétrique","Mesure le courant consommé sans couper le circuit."],
    isol:["Contrôleur d'isolement (et testeur d'installation)","Trouve le défaut qui fait sauter un différentiel ; un testeur multifonction contrôle aussi différentiels et terre."],
    terre:["Telluromètre / testeur de boucle","Mesure la résistance de la prise de terre."]}[a.besoin];
   const cat=a.site==="tete"?"CAT IV":"CAT III";
   const prod=[], notes=[], warns=[];
   if(a.besoin==="vat") {prod.push("VAT bipolaire conforme EN 61243-3");notes.push("Vérifier le VAT sur une source connue avant et après la mesure.");}
   if(a.besoin!=="vat") warns.push("Un multimètre ou un testeur sans contact ne remplace pas un VAT pour la consignation.");
   if(a.usage==="part"&&a.besoin==="isol") notes.push("Le contrôle d'isolement s'adresse surtout aux professionnels (mise hors tension obligatoire).");
   prod.push("Cordons de mesure et pointes de touche de même catégorie");
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Catégorie de mesure",cat+" mini"],["Norme",a.besoin==="vat"?"EN 61243-3":"IEC / EN 61010"],["Utilisateur",a.usage==="pro"?"Professionnel":"Particulier"]],
    prod,
    elec:["VAT basse tension : EN 61243-3","Catégorie de mesure : CAT III dans le logement, CAT IV en tête d'installation et à l'extérieur","Consignation : séparer, condamner, identifier, vérifier l'absence de tension (VAT)","Les interventions nécessitent l'habilitation électrique adaptée"],
    notes,warns};
  },
  problems:[
   {t:"Le VAT ne s'allume pas / auto-test en défaut",tags:["Ne fonctionne pas","Sécurité"],safety:true,ask:["Piles changées ?","Chute récente ?"],
    causes:[["Piles faibles","Auto-test","Piles neuves, refaire l'auto-test"],["Appareil endommagé","Boîtier fissuré, cordon abîmé","Ne plus l'utiliser, le remplacer"]],prod:["Piles","VAT neuf"]},
   {t:"Mesures incohérentes au multimètre",tags:["Performance"],ask:["Calibre et position des cordons ?"],
    causes:[["Cordon dans la borne A (courant)","Mesure de tension impossible / fusible grillé","Cordon en borne V, changer le fusible interne"],["Piles faibles","Indicateur","Piles neuves"],["Cordons abîmés","Continuité des cordons","Cordons neufs"]],prod:["Cordons","Fusible de multimètre"]},
   {t:"La pince affiche zéro",tags:["Performance"],ask:["La pince entoure-t-elle un seul conducteur ?"],
    causes:[["Pince autour du câble complet (phase + neutre)","Les courants s'annulent","Entourer un seul conducteur"],["Calibre inadapté","Petit courant","Pince à petit calibre / position mA"]],prod:["Séparateur de ligne"]}
  ]
 },

 outils:{
  name:"Outillage électricien",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["main","Outillage à main (tournevis, pinces)"],["elecport","Électroportatif (perceuse, perforateur, rainureuse)"],["tirage","Tirage et préparation des câbles"],["caisse","Composer une caisse complète"]]},
   {id:"tension",q:"Travail à proximité de pièces sous tension ?",opts:[["oui","Oui / possible"],["non","Non, toujours consigné"]]},
   {id:"support",q:"Supports percés le plus souvent ?",opts:[["placo","Placo"],["beton","Béton, brique, pierre"]]}
  ],
  example:{besoin:"caisse",tension:"oui",support:"beton"},
  rec(a){
   const prod=[], notes=[], warns=[]; let title,why;
   if(a.besoin==="main"||a.besoin==="caisse"){prod.push("Tournevis isolés 1 000 V (plats, cruciformes, Pozidriv)","Pince universelle, coupante, à dénuder (isolées 1 000 V)","Tournevis de serrage dynamométrique pour les bornes du tableau");}
   if(a.besoin==="tirage"||a.besoin==="caisse"){prod.push("Tire-fils + lubrifiant","Dénudeur automatique, coupe-câble","Pince à sertir (embouts)");}
   if(a.besoin==="elecport"||a.besoin==="caisse"){prod.push(a.support==="beton"?"Perforateur SDS-plus + forets béton":"Perceuse-visseuse + forets","Scie cloche Ø 67 (boîtes) "+(a.support==="placo"?"placo":"béton / brique"),"Rainureuse ou saignée (avec aspiration)");}
   if(a.besoin==="caisse"){prod.push("VAT EN 61243-3","Niveau, mètre, cordeau / laser","Lampe frontale");}
   title={main:"Outillage à main isolé 1 000 V",elecport:"Électroportatif adapté au support",tirage:"Outillage de tirage et préparation",caisse:"Caisse complète d'électricien"}[a.besoin];
   why=a.tension==="oui"?"À proximité de pièces nues sous tension, seuls les outils isolés NF EN IEC 60900 protègent l'utilisateur.":"Même hors tension, les outils isolés sont la référence du métier.";
   if(a.support==="beton"&&a.besoin!=="main") warns.push("Saignées et perçages dans le béton : poussière de silice — aspiration + masque FFP2/FFP3.");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Outils isolés","1 000 V AC / 1 500 V DC"],["Norme","NF EN IEC 60900"],["Support","" + (a.support==="beton"?"Béton / brique":"Placo")]],
    prod,
    elec:["Outils isolés pour travaux au voisinage de la tension : NF EN IEC 60900 (1 000 V AC, 1 500 V DC), double triangle","Vérifier l'isolant avant chaque usage : un outil fendu ou abîmé est retiré","Serrage des bornes au couple indiqué par le fabricant","L'outillage ne remplace pas la consignation"],
    notes,warns};
  },
  problems:[
   {t:"Isolant d'un outil abîmé",tags:["Sécurité"],safety:true,ask:["Fissure, coupure, isolant décollé ?"],
    causes:[["Usure, chute, chaleur","Inspection visuelle","Retirer l'outil, le remplacer par un modèle 1 000 V"]],prod:["Outil isolé neuf"]},
   {t:"Le perforateur ne frappe plus",tags:["Ne fonctionne pas"],ask:["Mode perçage seul sélectionné ?","Foret SDS adapté ?"],
    causes:[["Mauvais mode","Sélecteur","Mode percussion"],["Charbons usés","Étincelles, perte de puissance","Charbons de remplacement"],["Graisse de foret absente","Emmanchement sec","Graisser l'emmanchement SDS"]],prod:["Charbons","Graisse SDS","Forets"]},
   {t:"Batterie d'outil qui ne tient plus",tags:["Performance"],ask:["Âge de la batterie ?"],
    causes:[["Batterie usée","Autonomie en baisse","Batterie neuve de même tension"],["Chargeur défectueux","Voyant de charge","Chargeur de remplacement"]],prod:["Batterie","Chargeur"]}
  ]
 },

 /* ---------- DROGUERIE, FIXATION ET CARRELAGE ---------- */
 fixation:{
  name:"Fixation & chevilles",
  questions:[
   {id:"support",q:"Support ?",opts:[["placo","Placo / cloison creuse"],["brique","Brique creuse"],["plein","Béton / brique pleine / pierre"],["bois","Bois"]]},
   {id:"charge",q:"Charge à fixer ?",opts:[["legere","Légère (cadre, applique, boîte)"],["moyenne","Moyenne (radiateur, étagère, meuble haut)"],["lourde","Lourde (chauffe-eau, bâti, unité de clim)"]]},
   {id:"ext",q:"Intérieur ou extérieur ?",opts:[["int","Intérieur"],["ext","Extérieur / humide"]]}
  ],
  example:{support:"placo",charge:"moyenne",ext:"int"},
  rec(a){
   const M={
    placo:{legere:"Cheville à expansion pour plaque de plâtre (type Molly) ou autoforeuse",moyenne:"Cheville métallique à expansion (type Molly) — ou fixation dans les montants / renfort",lourde:"Ne pas fixer sur le seul parement : renfort bois dans la cloison, bâti autoportant ou fixation au sol"},
    brique:{legere:"Cheville nylon universelle longue",moyenne:"Cheville longue pour corps creux ou scellement chimique avec tamis",lourde:"Scellement chimique avec tamis + tige filetée"},
    plein:{legere:"Cheville nylon à expansion",moyenne:"Cheville nylon à expansion ou cheville métallique",lourde:"Goujon d'ancrage ou scellement chimique"},
    bois:{legere:"Vis à bois directe",moyenne:"Vis à bois de diamètre adapté (avant-trou)",lourde:"Tire-fond ou boulons traversants"}
   }[a.support][a.charge];
   const warns=[],notes=[];
   if(a.support==="placo"&&a.charge!=="legere") warns.push("Respecter la charge admissible indiquée par le fabricant de chevilles (et l'ETE pour les ancrages).");
   if(a.charge==="lourde") notes.push("Charges lourdes (chauffe-eau, bâti) : suivre la notice de l'appareil et utiliser des ancrages avec Évaluation Technique Européenne (ETE).");
   if(a.ext==="ext") notes.push("Extérieur : visserie inox ou zinguée résistante à la corrosion.");
   return {title:M,why:"Le choix dépend d'abord du support, puis de la charge.",normTitle:"Règles et normes",
    kv:[["Support",{placo:"Plaque de plâtre",brique:"Brique creuse",plein:"Support plein",bois:"Bois"}[a.support]],["Charge",{legere:"Légère",moyenne:"Moyenne",lourde:"Lourde"}[a.charge]],["Visserie",a.ext==="ext"?"Inox / zinguée":"Acier zingué"]],
    prod:[a.support==="placo"?"Pince à expansion pour chevilles Molly":"Foret adapté au support (béton, brique, bois)","Vis de longueur adaptée (épaisseur à fixer + cheville)"],
    elec:["Ancrages structurels : choisir des chevilles avec Évaluation Technique Européenne (ETE)","Charge admissible : celle du fabricant, selon le support","Brique creuse : perçage sans percussion","Chauffe-eau, bâti, unité de clim : fixation selon la notice de l'appareil"],
    notes,warns};
  },
  problems:[
   {t:"La cheville tourne dans le trou",tags:["Performance"],ask:["Diamètre de foret ?","Perçage en percussion dans de la brique creuse ?"],
    causes:[["Trou trop large","Foret trop gros, percussion","Cheville plus grosse ou scellement chimique"],["Mauvaise cheville pour le support","Support creux","Cheville pour corps creux"]],prod:["Chevilles adaptées","Scellement chimique"]},
   {t:"Fixation qui s'arrache du placo",tags:["Sécurité"],safety:true,ask:["Poids de l'objet ?"],
    causes:[["Charge trop lourde pour la plaque","Poids > charge admissible","Renfort ou fixation au montant"]],prod:["Chevilles métalliques","Renfort bois"]}
  ]
 },

 carrelage:{
  name:"Colle, joint & étanchéité",
  questions:[
   {id:"lieu",q:"Où ?",opts:[["mursec","Mur intérieur sec"],["sdb","Salle de bain / douche"],["sol","Sol intérieur"],["ext","Extérieur / terrasse"]]},
   {id:"format",q:"Format des carreaux ?",opts:[["petit","Petit / moyen (< 60 cm)"],["grand","Grand format (≥ 60 cm)"]]},
   {id:"support",q:"Support ?",opts:[["neuf","Neuf (enduit, chape, plaque)"],["ancien","Ancien carrelage (rénovation)"],["chauffant","Plancher chauffant"]]}
  ],
  example:{lieu:"sdb",format:"grand",support:"ancien"},
  rec(a){
   const c2=a.format==="grand"||a.support!=="neuf"||a.lieu==="ext"||a.lieu==="sol";
   const prod=[], notes=[], warns=[];
   const title=c2?"Mortier-colle amélioré C2":"Mortier-colle C1";
   const why=c2?"Adhérence renforcée : nécessaire en rénovation sur ancien carrelage, en grand format, au sol chauffant ou en extérieur.":"Colle standard suffisante pour un mur intérieur sec en petit format.";
   if(a.lieu==="sdb") {prod.push("Système de protection à l'eau sous carrelage (SPEC) en zone douche","Bandes d'angle et manchettes d'étanchéité","Mastic sanitaire silicone anti-moisissure");warns.push("Le carreau, la colle et le joint ne sont pas étanches : SPEC obligatoire sur les zones exposées à l'eau.");}
   if(a.support==="ancien") prod.push("Primaire d'accrochage pour ancien carrelage");
   if(a.format==="grand") notes.push("Grand format : double encollage et peigne adapté.");
   prod.push(a.lieu==="ext"||a.lieu==="sdb"?"Joint hydrofuge (ou époxy en zone très exposée)":"Joint ciment standard","Croisillons / système de nivellement","Peigne cranté adapté au format");
   return {title,why,normTitle:"Règles et normes (DTU 52.2)",
    kv:[["Colle",c2?"C2 (améliorée)":"C1"],["Norme colle","NF EN 12004"],["Étanchéité",a.lieu==="sdb"?"SPEC requis":"Selon support"]],
    prod,
    elec:["Pose collée : NF DTU 52.2 (adéquation support / colle / carrelage)","Colles : NF EN 12004, classes C1 et C2 (améliorée)","Zones exposées à l'eau : SPEC (résine certifiée ou natte sous Avis Technique)","Douche zéro ressaut : pente ≥ 1 % et étanchéité dans l'espace douche"],
    notes,warns};
  },
  problems:[
   {t:"Carreaux qui sonnent creux ou se décollent",tags:["Performance"],ask:["Colle C1 ou C2 ?","Support ancien carrelage ?"],
    causes:[["Colle inadaptée (C1 sur support difficile)","Type de colle","Repose en C2 avec primaire"],["Encollage insuffisant","Peu de colle au dos","Double encollage"],["Pas de joint de fractionnement","Grandes surfaces","Prévoir les joints de fractionnement"]],prod:["Colle C2","Primaire"]},
   {t:"Joint silicone noirci",tags:["Eau / fuite"],ask:["Âge du joint ?"],
    causes:[["Moisissures","Taches noires","Retirer, nettoyer, refaire au mastic sanitaire anti-moisissure"]],prod:["Mastic sanitaire","Décolleur de silicone"]},
   {t:"Joints de carrelage qui se creusent",tags:["Performance"],ask:["Zone humide ?"],
    causes:[["Joint ciment poreux","Zone de douche","Joint hydrofuge ou époxy"]],prod:["Joint époxy","Grattoir à joints"]}
  ]
 },

 /* ---------- PROTECTION INDIVIDUELLE ---------- */
 epielec:{
  name:"EPI électricien",
  questions:[
   {id:"travail",q:"Type d'intervention ?",opts:[["consigne","Hors tension (après consignation)"],["voisinage","Au voisinage de pièces sous tension"],["manoeuvre","Manœuvres, remplacement de fusibles"]]},
   {id:"tension",q:"Tension ?",opts:[["bt","Basse tension (logement, ≤ 1 000 V)"],["tbt","Très basse tension seulement"]]},
   {id:"pv",q:"Photovoltaïque (courant continu) ?",opts:[["non","Non"],["oui","Oui"]]}
  ],
  example:{travail:"voisinage",tension:"bt",pv:"non"},
  rec(a){
   const prod=[],notes=[],warns=[];
   prod.push("Gants isolants classe 0 (1 000 V AC) + sous-gants coton + surgants cuir","Écran facial anti-UV / arc (EN 166)","VAT EN 61243-3","Outils isolés 1 000 V (NF EN IEC 60900)");
   if(a.travail==="consigne") prod.push("Kit de consignation : cadenas, condamnateur de disjoncteur, pancarte");
   if(a.travail!=="consigne") prod.push("Nappe isolante, tapis isolant");
   prod.push("Chaussures de sécurité EN ISO 20345 (isolantes EN 50321 en option)","Casque isolant EN 50365 si risque de contact tête");
   if(a.pv==="oui") notes.push("Photovoltaïque : les panneaux produisent dès qu'il y a de la lumière ; matériel et gants valables en courant continu (classe 0 : 1 500 V DC).");
   warns.push("Gants isolants : test à l'air et contrôle visuel avant chaque utilisation ; contrôle diélectrique périodique (6 ou 12 mois selon usage).");
   return {title:a.tension==="tbt"?"Kit de base (outils isolés + VAT)":"Kit EPI électricien basse tension",why:"Ce kit protège contre le contact direct et l'arc électrique ; il complète la consignation, il ne la remplace pas.",normTitle:"Règles et normes",
    kv:[["Gants isolants","Classe 0 · EN 60903"],["Écran facial","EN 166"],["VAT","EN 61243-3"]],
    prod,
    elec:["Gants isolants EN 60903 : classe 00 = 500 V AC, classe 0 = 1 000 V AC (1 500 V DC)","Outils isolés NF EN IEC 60900","Casque isolant EN 50365 ; chaussures isolantes EN 50321","Travaux électriques : habilitation électrique (NF C 18-510)"],
    notes,warns};
  },
  problems:[
   {t:"Gants isolants : comment les vérifier ?",tags:["Sécurité"],safety:true,ask:["Date du dernier contrôle diélectrique ?","Stockage à l'abri de la lumière et de la chaleur ?"],
    causes:[["Trou, coupure, gonflement","Test à l'air (gonfler et rouler le gant)","Gant percé : le jeter"],["Contrôle périodique dépassé","Date sur le gant / registre","Faire contrôler ou remplacer"]],prod:["Gants classe 0","Housse de rangement","Talc"]},
   {t:"Écran facial rayé ou fissuré",tags:["Sécurité"],ask:["Vision gênée ?"],
    causes:[["Usure","Rayures","Visière de remplacement"]],prod:["Visière de remplacement"]}
  ]
 },

 epichantier:{
  name:"EPI chantier",
  questions:[
   {id:"risque",q:"Risque principal ?",opts:[["general","Chantier général"],["poussiere","Poussière (saignées, ponçage, découpe)"],["bruit","Bruit (perforateur, meuleuse)"],["hauteur","Travail en hauteur"],["chimique","Produits chimiques (décapant, colle)"]]},
   {id:"sol",q:"Sol / conditions ?",opts:[["sec","Intérieur sec"],["humide","Extérieur, humide"]]}
  ],
  example:{risque:"poussiere",sol:"sec"},
  rec(a){
   const prod=["Chaussures de sécurité "+(a.sol==="humide"?"S3 (imperméables, anti-perforation)":"S1P (anti-perforation)")+" — EN ISO 20345","Lunettes de protection EN 166","Gants de manutention EN 388"];
   const notes=[],warns=[]; let title="Pack EPI chantier",why="Protection de base des pieds, des yeux et des mains.";
   if(a.risque==="poussiere"){title="Protection respiratoire + EPI de base";why="Les saignées et découpes dans le béton dégagent de la silice : masque filtrant et aspiration.";prod.unshift("Masque FFP2 (FFP3 pour silice / poussières fines) — EN 149");}
   if(a.risque==="bruit"){title="Protection auditive + EPI de base";why="Perforateur et meuleuse dépassent vite les seuils de bruit.";prod.unshift("Bouchons (EN 352-2) ou casque antibruit (EN 352-1)");}
   if(a.risque==="hauteur"){title="Protection antichute + EPI de base";why="Au-delà de la protection collective (garde-corps, PIRL), le harnais est relié à un point d'ancrage.";prod.unshift("Casque de chantier EN 397","Harnais antichute EN 361 + longe / antichute");warns.push("Le harnais suppose une formation et un point d'ancrage adapté.");}
   if(a.risque==="chimique"){title="Protection chimique + EPI de base";why="Gants et lunettes adaptés aux produits (voir la fiche de données de sécurité).";prod.unshift("Gants de protection chimique EN 374");}
   if(a.sol==="humide") prod.push("Vêtement haute visibilité EN ISO 20471 si circulation");
   return {title,why,normTitle:"Règles et normes",
    kv:[["Chaussures",a.sol==="humide"?"S3":"S1P"],["Yeux","EN 166"],["Mains","EN 388"]],
    prod,
    elec:["Chaussures de sécurité EN ISO 20345 (embout 200 J ; révision 2022 des marquages)","Casque de chantier EN 397 (chute d'objets) ≠ casquette anti-heurt EN 812","Masques filtrants EN 149 : FFP1, FFP2, FFP3","Protections auditives EN 352 ; gants EN 388 / EN 374 / EN 407"],
    notes,warns};
  },
  problems:[
   {t:"Masque FFP qui laisse passer l'air",tags:["Sécurité"],ask:["Barbe ?","Pince-nez ajusté ?"],
    causes:[["Mauvais ajustement","Test d'étanchéité à l'inspiration","Ajuster le pince-nez, autre taille"],["Masque saturé ou usage unique (NR) réutilisé","Respiration difficile","Masque neuf"]],prod:["Masques FFP2 / FFP3"]},
   {t:"Chaussures inconfortables",tags:["Performance"],ask:["Pointure et largeur ?"],
    causes:[["Embout trop étroit","Douleurs aux orteils","Modèle largeur adaptée, embout composite"]],prod:["Semelles de confort","Chaussures S1P / S3"]}
  ]
 },

 /* ---------- PIÈCES DÉTACHÉES ---------- */
 pdce:{
  name:"Pièces chauffe-eau & chauffage",
  questions:[
   {id:"appareil",q:"Appareil ?",opts:[["ce","Chauffe-eau électrique"],["chaud","Chaudière gaz"],["pac","Pompe à chaleur"],["rad","Radiateur électrique"]]},
   {id:"symptome",q:"Panne constatée ?",opts:[["pas","Ne chauffe plus"],["fuite","Fuit"],["disj","Fait disjoncter"],["code","Affiche un code erreur"]]},
   {id:"plaque",q:"Plaque signalétique relevée ?",opts:[["oui","Oui (marque, modèle, n° de série)"],["non","Non"]]}
  ],
  example:{appareil:"ce",symptome:"disj",plaque:"oui"},
  rec(a){
   const P={
    ce:{pas:["Thermostat + sécurité thermique","Résistance (blindée ou stéatite, même puissance)"],fuite:["Joint de résistance / de trappe","Groupe de sécurité"],disj:["Résistance (en fuite à la masse) + joint"],code:["Carte / thermostat électronique (modèles électroniques)"]},
    chaud:{pas:["Électrode d'allumage / d'ionisation","Carte électronique (après diagnostic)"],fuite:["Soupape de sécurité 3 bar","Joints, vase d'expansion"],disj:["Circulateur, carte (après diagnostic)"],code:["Pièce selon le code de la notice (sonde, pressostat, ventilateur)"]},
    pac:{pas:["Sonde, carte ou résistance d'appoint selon diagnostic"],fuite:["Joints hydrauliques, soupape"],disj:["Résistance d'appoint, condensateur"],code:["Pièce selon le code (sonde, capteur de pression, carte)"]},
    rad:{pas:["Thermostat / carte (souvent remplacement de l'appareil)"],fuite:["—"],disj:["Résistance / élément chauffant"],code:["Carte électronique"]}
   }[a.appareil][a.symptome];
   const warns=[],notes=[];
   if(a.plaque==="non") warns.push("Sans plaque signalétique (marque, modèle, n° de série), impossible de garantir la bonne pièce : la faire relever ou photographier.");
   if(a.appareil==="chaud"||a.appareil==="pac") warns.push("Gaz et fluide frigorigène : intervention réservée à un professionnel qualifié.");
   notes.push("Toujours vérifier la référence d'origine (code fabricant) ou l'équivalence universelle validée.");
   return {title:P[0],why:"Pièce la plus probable pour cette panne ; à confirmer par un diagnostic.",normTitle:"Règles et normes",
    kv:[["Appareil",{ce:"Chauffe-eau",chaud:"Chaudière gaz",pac:"PAC",rad:"Radiateur"}[a.appareil]],["Panne",{pas:"Ne chauffe plus",fuite:"Fuite",disj:"Disjoncte",code:"Code erreur"}[a.symptome]],["Référence",a.plaque==="oui"?"Plaque relevée":"À relever"]],
    prod:P,
    elec:["Identifier la pièce par la plaque signalétique et la vue éclatée du fabricant","Résistance : même puissance, même type, même tension","Joints toujours neufs au remontage","Chauffe-eau : groupe de sécurité NF EN 1487 ; chaudière : disconnecteur NF EN 1717"],
    notes,warns};
  },
  problems:[
   {t:"Le client n'a pas la référence",tags:["Performance"],ask:["Photo de la plaque signalétique ?","Photo de la pièce démontée ?"],
    causes:[["Plaque illisible","Photo","Chercher par numéro de série chez le fabricant, ou mesurer la pièce (diamètre, puissance)"]],prod:[]},
   {t:"La pièce neuve ne règle pas la panne",tags:["Ne fonctionne pas"],ask:["Diagnostic fait avant achat ?"],
    causes:[["Mauvais diagnostic","Autre composant en cause","Diagnostic méthodique (voir la fiche dépannage de l'appareil)"]],prod:[]}
  ]
 },

 pdsan:{
  name:"Pièces sanitaire & robinetterie",
  questions:[
   {id:"piece",q:"Que cherche le client ?",opts:[["cartouche","Cartouche de mitigeur"],["chasse","Mécanisme de chasse / flotteur"],["joint","Joints"],["flexible","Flexible / douchette"],["bonde","Bonde / siphon"]]},
   {id:"marque",q:"Marque connue ?",opts:[["oui","Oui"],["non","Non"]]}
  ],
  example:{piece:"cartouche",marque:"non"},
  rec(a){
   const T={cartouche:["Cartouche céramique","Mesurer le diamètre (souvent 35 ou 40 mm), la hauteur et compter les cannelures de la tige ; idéalement apporter l'ancienne."],
    chasse:["Mécanisme de chasse / robinet flotteur","Repérer la marque du réservoir et le type de commande (poussoir, tirette, double touche)."],
    joint:["Assortiment de joints","Apporter l'ancien joint ou mesurer diamètre intérieur, extérieur et épaisseur."],
    flexible:["Flexible de douche / d'alimentation","Longueur et raccords (15/21, 12/17, M10) ; anti-torsion conseillé."],
    bonde:["Bonde / siphon","Diamètre de la bonde (Ø 60, 90…) et de l'évacuation (Ø 32 / 40)."]}[a.piece];
   const warns=a.marque==="non"?["Sans marque, demander l'ancienne pièce : les cotes doivent être identiques."]:[];
   return {title:T[0],why:T[1],normTitle:"Règles et normes",
    kv:[["Pièce",T[0]],["Marque",a.marque==="oui"?"Connue":"Inconnue"],["Conseil","Apporter l'ancienne pièce"]],
    prod:[a.piece==="cartouche"?"Graisse silicone alimentaire":"Pâte à joint / ruban PTFE",a.piece==="chasse"?"Joint de mécanisme":"Joints de rechange"],
    elec:["Couper l'eau et vider la conduite avant démontage","Graisse silicone alimentaire pour les joints en contact avec l'eau potable","Rinçage après intervention"],
    notes:[],warns};
  },
  problems:[
   {t:"La cartouche neuve ne rentre pas",tags:["Performance"],ask:["Diamètre et hauteur comparés ?"],
    causes:[["Cotes différentes","Comparaison avec l'ancienne","Cartouche aux mêmes cotes, ou adaptateur"]],prod:["Cartouche aux bonnes cotes"]},
   {t:"Fuite après remplacement d'un joint",tags:["Eau / fuite"],ask:["Joint graissé, bien positionné ?"],
    causes:[["Joint pincé ou mauvaise dimension","Démontage","Joint aux bonnes cotes, graisse silicone"]],prod:["Joints","Graisse silicone"]}
  ]
 }
});

/* ---------- équipement complémentaire des nouvelles familles ---------- */
Object.assign(KITS,{
 robinet:a=>({kit:{t:"Mitigeur livré avec ses flexibles et raccords",inc:["Mitigeur","Flexibles (monotrou) ou raccords excentrés (mural)","Fixations"]},groups:[
  ["Raccordement",[["Robinets d'arrêt (sous lavabo / évier)","2","C"],["Flexibles inox (si non fournis)","2","N"],["Raccords excentrés + rosaces",a.pose==="mural"?"2":"—",a.pose==="mural"?"N":"O"],["Ruban PTFE / pâte d'étanchéité","1","C"]]],
  ["Selon le poste",[["Ensemble de douche (barre, flexible, douchette)",a.poste==="douche"||a.poste==="bain"?"1":"—",a.poste==="douche"||a.poste==="bain"?"C":"O"],["Bonde / vidage clic-clac",a.poste==="lavabo"?"1":"—",a.poste==="lavabo"?"C":"O"],["Réducteur de pression",a.pression==="forte"?"1":"—",a.pression==="forte"?"N":"O"]]]]}),
 wc:a=>({kit:{t:a.type==="suspendu"?"Pack bâti-support + cuvette suspendue + plaque de commande":"Pack WC complet (cuvette + réservoir + mécanisme + abattant)",inc:["Cuvette","Réservoir / bâti","Mécanisme","Abattant"]},groups:[
  ["Raccordement",[["Pipe ou manchon WC Ø 100","1","N"],["Robinet d'arrêt WC","1","N"],["Flexible d'alimentation WC","1","N"],["Kit de fixation au sol / au mur","1","N"],["Mastic sanitaire","1","C"]]],
  ["Selon l'installation",[["Plaques de plâtre hydrofuges (habillage du bâti)",a.type==="suspendu"?"selon surface":"—",a.type==="suspendu"?"N":"O"],["Broyeur + alimentation électrique avec terre",a.type==="broyeur"||a.evac==="loin"?"1":"—",a.type==="broyeur"||a.evac==="loin"?"N":"O"],["Barre d'appui",a.pmr==="oui"?"1":"—",a.pmr==="oui"?"C":"O"]]]]}),
 douche:a=>({kit:{t:a.type==="italienne"?"Kit receveur à carreler + siphon + étanchéité":a.type==="receveur"?"Receveur + bonde + paroi":"Baignoire + vidage + tablier",inc:a.type==="italienne"?["Receveur à carreler ou forme de pente","Siphon / caniveau","Kit d'étanchéité"]:["Receveur ou baignoire","Bonde / vidage"]},groups:[
  ["Étanchéité",[["SPEC (résine ou natte) + bandes d'angle",a.type==="baignoire"?"pourtour":"zone douche","N"],["Mastic sanitaire silicone anti-moisissure","1","N"]]],
  ["Évacuation",[["Tube PVC Ø 40 + raccords + colle","longueur","N"],["Siphon / bonde extra-plate (si peu de hauteur)",a.evac==="mur"?"1":"—",a.evac==="mur"?"C":"O"]]],
  ["Finition",[["Mitigeur ou colonne de douche","1","C"],["Colle carrelage C2 + joint hydrofuge",a.type==="italienne"?"selon surface":"—",a.type==="italienne"?"N":"O"]]]]}),
 raccords:a=>({kit:{t:"Lot raccords + accessoires de pose",inc:["Raccords","Bagues / olives","Outillage de préparation"]},groups:[
  ["Raccords",[["Raccord ou passerelle adapté aux deux tubes","selon besoin","N"],["Joints, olives ou bagues de rechange","1 lot","C"]]],
  ["Préparation",[["Coupe-tube","1","C"],["Ébavureur / calibreur",a.neuf==="cuivre"?"—":"1",a.neuf==="cuivre"?"O":"C"],["Filasse + pâte ou fil d'étanchéité (filetages)","1","C"]]]]}),
 vannes:a=>({kit:{t:a.besoin==="nourrice"?"Nourrice équipée (vannes + supports)":"Vanne + raccords d'adaptation",inc:["Vanne / collecteur","Raccords","Étanchéité"]},groups:[
  ["Matériel",[[a.besoin==="nourrice"?"Collecteur "+a.nb+" départs (1 eau froide + 1 eau chaude)":"Vanne / robinet choisi",a.besoin==="nourrice"?"2":"1","N"],["Raccords mâle-femelle / mamelons","selon besoin","C"],["Clapet anti-retour",a.besoin==="exterieur"||a.besoin==="compteur"?"1":"—",a.besoin==="exterieur"||a.besoin==="compteur"?"N":"O"]]],
  ["Pose",[["Filasse + pâte ou fil d'étanchéité","1","C"],["Joints plats neufs","1 lot","C"],["Calorifuge / robinet de purge",a.gel==="oui"?"1":"—",a.gel==="oui"?"C":"O"]]]]}),
 traitement:a=>({kit:{t:a.pb==="calcaire"?"Adoucisseur prêt à poser":"Filtre + cartouches",inc:["Appareil","Raccordement","Consommables"]},groups:[
  ["Appareil",[[a.pb==="calcaire"?"Adoucisseur (volume selon dureté)":a.pb==="particules"?"Filtre à tamis / cartouche":a.pb==="gout"?"Filtre charbon actif":"Osmoseur sous évier","1","N"],["Vannes d'isolement + by-pass","1 lot","N"]]],
  ["Consommables",[[a.pb==="calcaire"?"Sel en pastilles (sac 25 kg)":"Cartouches de rechange",a.pb==="calcaire"?"2":"2","C"],["Kit de mesure de dureté","1",a.pb==="calcaire"?"C":"O"],["Filtre à tamis en amont",a.pb==="calcaire"?"1":"—",a.pb==="calcaire"?"C":"O"]]]]}),
 gaz:a=>({kit:{t:"Raccordement d'appareil prêt à poser",inc:["Flexible / détendeur","Joints","Contrôle de fuite"]},groups:[
  ["Raccordement",[[a.type==="naturel"?"Flexible inox gaz naturel NF":"Flexible inox butane-propane NF","1","N"],[a.type==="naturel"?"—":"Détendeur "+a.type+(a.type==="butane"?" 28 mbar":" 37 mbar"),a.type==="naturel"?"—":"1",a.type==="naturel"?"O":"C"],["Joints gaz neufs","1 lot","N"]]],
  ["Sécurité",[["Bombe de détection de fuite","1","C"],["Robinet de commande à obturation automatique","1","C"],["Inverseur automatique",a.type==="propane"?"1":"—","O"]]]]}),
 exterieur:a=>({kit:{t:{pluie:"Kit récupération d'eau de pluie",videcave:"Pompe de relevage équipée",arrosage:"Kit arrosage",gouttiere:"Lot gouttière",puisage:"Robinet extérieur équipé"}[a.besoin],inc:["Matériel principal","Raccords","Protection"]},groups:[
  ["Matériel",[[{pluie:a.usage==="maison"?"Cuve enterrée + pompe":"Récupérateur aérien",videcave:"Pompe vide-cave avec flotteur",arrosage:"Tuyau + raccords rapides",gouttiere:"Gouttière + descente",puisage:"Robinet de puisage"}[a.besoin],"1","N"],[{pluie:"Collecteur filtrant",videcave:"Clapet anti-retour",arrosage:"Programmateur",gouttiere:"Crapaudine",puisage:"Clapet anti-retour HA"}[a.besoin],"1","C"]]],
  ["Compléments",[["Plaques « Eau non potable »",a.besoin==="pluie"&&a.usage==="maison"?"lot":"—",a.besoin==="pluie"&&a.usage==="maison"?"N":"O"],["Vanne de purge intérieure",a.gel==="oui"?"1":"—",a.gel==="oui"?"C":"O"],["Colliers / supports","selon besoin","C"]]]]}),
 etancheite:a=>({kit:{t:"Lot étanchéité",inc:["Produit d'étanchéité","Joints","Nettoyant"]},groups:[
  ["Étanchéité",[[a.raccord==="plat"?"Joints neufs au bon diamètre":a.raccord==="fini"?"Silicone sanitaire":a.fluide==="gaz"?"Fil / ruban certifié gaz":"Filasse + pâte ou fil téflonné","1","N"],["Brosse métallique / nettoyant","1","C"],["Lissoir",a.raccord==="fini"?"1":"—","O"]]]]}),
 alim:a=>({kit:{t:a.projet==="neuf"?"Kit nourrice + tubes + raccords":"Couronne de tube + raccords",inc:["Tube","Raccords","Fixations"]},groups:[
  ["Tube et raccords",[[{per:"PER sous gaine (bleue / rouge)",multi:"Multicouche",cuivre:"Cuivre"}[a.mat],"longueur + 10 %","N"],[{per:"Raccords à glissement ou à sertir PER",multi:"Raccords à sertir ou à glissement multicouche",cuivre:"Raccords à souder / à compression"}[a.mat],"selon plan","N"],["Colliers / clips de fixation","selon longueur","N"]]],
  ["Outillage",[[{per:"Pince à glissement ou sertisseuse",multi:"Sertisseuse + mâchoires au bon profil",cuivre:"Chalumeau, brasure, décapant"}[a.mat],"1","C"],["Coupe-tube / ébavureur","1","C"],["Cintreuse (multicouche, cuivre)",a.mat==="per"?"—":"1",a.mat==="per"?"O":"C"]]],
  ["Protection",[["Vanne d'arrêt par départ / nourrice",a.projet==="neuf"?"1 lot":"1","N"],["Manchon isolant (eau chaude, local froid)","longueur","C"]]]]}),
 evac:a=>({kit:{t:"Lot évacuation PVC (tube + raccords + colle)",inc:["Tube PVC","Coudes, tés","Colle + décapant"]},groups:[
  ["Évacuation",[["Tube PVC Ø "+{lavabo:32,evier:40,bain:40,wc:100,groupe:50}[a.app],"longueur + 10 %","N"],["Coudes 45° / 87°30, tés, manchons","selon tracé","N"],["Décapant PVC","1","N"],["Colle PVC","1","N"],["Colliers de fixation","selon longueur","N"]]],
  ["Accessoires",[["Siphon",a.app==="lavabo"||a.app==="evier"?"1":"—",a.app==="lavabo"||a.app==="evier"?"N":"O"],["Clapet aérateur",a.vent==="non"?"1":"—",a.vent==="non"?"C":"O"],["Bouchon de dégorgement / tampon de visite","1","C"]]]]}),
 protec:a=>({kit:{t:"Ensemble prêt à poser (organe + vannes)",inc:["Organe de protection","Vannes d'isolement"]},groups:[
  ["Installation",[["Vannes d'isolement amont / aval","2","N"],["Filtre à tamis en amont","1","C"],["Manomètre","1","C"],["Entonnoir de vidange raccordé à l'égout",a.besoin==="remplissage"?"1":"—",a.besoin==="remplissage"?"N":"O"],["By-pass (adoucisseur)",a.besoin==="calcaire"?"1":"—",a.besoin==="calcaire"?"N":"O"]]]]}),
 mesure:a=>({kit:{t:"Kit de mesure (appareil + cordons + housse)",inc:["Appareil","Cordons","Housse"]},groups:[
  ["Accessoires",[["Cordons et pointes de touche (CAT III / IV)","1 jeu","N"],["Piles de rechange","1","C"],["Housse de protection","1","C"],["Kit de consignation (cadenas, condamnateur)",a.besoin==="vat"?"1":"—",a.besoin==="vat"?"C":"O"]]]]}),
 outils:a=>({kit:{t:"Caisse d'électricien pré-composée (outils isolés 1 000 V)",inc:["Tournevis isolés","Pinces isolées","Dénudeur","Caisse"]},groups:[
  ["Sécurité",[["VAT EN 61243-3","1","N"],["Gants isolants classe 0",a.tension==="oui"?"1 paire":"—",a.tension==="oui"?"N":"O"],["Masque FFP2/FFP3 + lunettes (perçage, saignées)",a.support==="beton"?"1":"—",a.support==="beton"?"N":"O"]]],
  ["Consommables",[["Forets / scies cloches Ø 67",a.support==="beton"?"béton":"placo","C"],["Embouts de câblage","1 lot","C"],["Bornes à levier","1 lot","C"]]]]}),
 fixation:a=>({kit:{t:"Coffret de chevilles assorties + vis",inc:["Chevilles","Vis"]},groups:[
  ["Pose",[["Foret adapté ("+{placo:"métal / bois",brique:"brique, sans percussion",plein:"béton",bois:"bois"}[a.support]+")","1","N"],["Pince à expansion (chevilles Molly)",a.support==="placo"?"1":"—",a.support==="placo"?"N":"O"],["Scellement chimique + tamis + tige filetée",a.charge==="lourde"&&a.support!=="bois"&&a.support!=="placo"?"1":"—",a.charge==="lourde"&&a.support!=="bois"&&a.support!=="placo"?"N":"O"],["Renfort bois / bâti",a.charge==="lourde"&&a.support==="placo"?"1":"—",a.charge==="lourde"&&a.support==="placo"?"N":"O"]]]]}),
 carrelage:a=>({kit:{t:"Kit douche étanche (SPEC + bandes + colle)",inc:["Résine ou natte d'étanchéité","Bandes d'angle","Manchettes"]},groups:[
  ["Pose",[["Mortier-colle "+(a.format==="grand"||a.support!=="neuf"||a.lieu==="ext"||a.lieu==="sol"?"C2":"C1"),"selon surface","N"],["Primaire d'accrochage",a.support==="ancien"?"selon surface":"—",a.support==="ancien"?"N":"O"],["Peigne cranté adapté au format","1","C"],["Croisillons / nivellement","1 lot","C"]]],
  ["Joints et étanchéité",[["SPEC + bandes d'angle",a.lieu==="sdb"?"zone douche":"—",a.lieu==="sdb"?"N":"O"],["Joint "+(a.lieu==="sdb"||a.lieu==="ext"?"hydrofuge / époxy":"ciment"),"selon surface","N"],["Mastic sanitaire silicone",a.lieu==="sdb"?"1":"—",a.lieu==="sdb"?"N":"O"]]]]}),
 epielec:a=>({kit:{t:"Kit électricien BT (gants classe 0 + écran + VAT + outils isolés)",inc:["Gants isolants classe 0","Sous-gants","Écran facial","VAT","Mallette"]},groups:[
  ["Compléments",[["Surgants cuir (protection mécanique des gants isolants)","1 paire","N"],["Housse / boîte de rangement des gants","1","C"],["Kit de consignation (cadenas, condamnateur, pancarte)","1",a.travail==="consigne"?"N":"C"],["Nappe isolante",a.travail!=="consigne"?"1":"—",a.travail!=="consigne"?"C":"O"]]]]}),
 epichantier:a=>({kit:{t:"Pack EPI chantier (chaussures + lunettes + gants + masque)",inc:["Chaussures","Lunettes","Gants","Masques"]},groups:[
  ["Compléments",[["Masques FFP2 / FFP3 (boîte)",a.risque==="poussiere"?"1":"—",a.risque==="poussiere"?"N":"O"],["Bouchons / casque antibruit",a.risque==="bruit"?"1":"—",a.risque==="bruit"?"N":"O"],["Harnais + longe + casque",a.risque==="hauteur"?"1":"—",a.risque==="hauteur"?"N":"O"],["Gants chimiques EN 374",a.risque==="chimique"?"1":"—",a.risque==="chimique"?"N":"O"],["Gilet haute visibilité",a.sol==="humide"?"1":"—","O"]]]]}),
 pdce:a=>({kit:{t:"Kit de réparation fabricant (pièce + joints)",inc:["Pièce d'origine","Joints neufs"]},groups:[
  ["À prévoir",[["Joint neuf (trappe, résistance, raccords)","1","N"],["Graisse silicone / pâte à joint","1","C"],["Groupe de sécurité (si ancien ou entartré)",a.appareil==="ce"?"1":"—",a.appareil==="ce"?"C":"O"],["Anode de remplacement",a.appareil==="ce"?"1":"—","O"]]]]}),
 pdsan:a=>({kit:{t:"Kit de réparation (pièce + joints + graisse)",inc:["Pièce","Joints","Graisse silicone"]},groups:[
  ["À prévoir",[["Joints de rechange","1 lot","C"],["Graisse silicone alimentaire","1","C"],["Ruban PTFE","1","O"]]]]})
});

const ALLTAGS=["Ne fonctionne pas","Disjoncte","Performance","Bruit","Eau / fuite","Code erreur","Programmation","Sécurité"];

/* ======================= PRÉSENTATION ======================= */
const P={
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 zap:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
 fan:'<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7 2 0 3 2 1 4l-3 3"/><path d="M14 12c4 0 7 1 7 4 0 2-2 3-4 1l-3-3"/><path d="M12 14c0 4-1 7-4 7-2 0-3-2-1-4l3-3"/><path d="M10 12c-4 0-7-1-7-4 0-2 2-3 4-1l3 3"/>',
 snow:'<path d="M12 2v20"/><path d="m4.9 6.5 14.2 11"/><path d="m19.1 6.5-14.2 11"/><path d="m9 4 3 2 3-2"/><path d="m9 20 3-2 3 2"/>',
 rad:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14"/><path d="M11 5v14"/><path d="M15 5v14"/><path d="M5 22v-3"/><path d="M19 22v-3"/>',
 waves:'<path d="M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 18h18"/>',
 drop:'<path d="M12 2.7c3 4 6 7.3 6 11.3a6 6 0 0 1-12 0c0-4 3-7.3 6-11.3z"/>',
 wind:'<path d="M3 8h10a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 plug:'<path d="M9 2v6"/><path d="M15 2v6"/><path d="M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
 shield:'<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
 socket:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M10 10v4"/><path d="M14 10v4"/>',
 cable:'<path d="M4 3v6a3 3 0 0 0 3 3h10a3 3 0 0 1 3 3v6"/><path d="M2 3h4"/><path d="M18 21h4"/>',
 bulb:'<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
 sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
 chev:'<path d="m6 9 6 6 6-6"/>', chevr:'<path d="m9 6 6 6-6 6"/>', x:'<path d="M18 6 6 18M6 6l12 12"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
 box:'<path d="m21 8-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
 alert:'<path d="M12 3 2 21h20L12 3z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
 check:'<path d="M12 2 4 5v6c0 5 3.5 9 8 11 4.5-2 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
 dot:'<circle cx="12" cy="12" r="3"/>',
 vplay:'<path d="M7 4.5v15l12-7.5z"/>',vrec:'<circle cx="12" cy="12" r="6" fill="currentColor"/>',vdl:'<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
 valve:'<path d="M2 12h5M17 12h5"/><path d="M7 8v8l10-8v8z"/><path d="M12 12V6"/><path d="M9 6h6"/>',
 flame:'<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-3 3 0-3-2-5-3-7-1 4-4 6-4 13 0 4 3 7 7 7z"/>',
 rain:'<path d="M7 15a5 5 0 1 1 1-9.9A6 6 0 0 1 19 9a4 4 0 0 1-1 6"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
 pipe:'<path d="M4 20v-5a5 5 0 0 1 5-5h5V4"/><path d="M11 4h6"/><path d="M14 10h6v4"/>',
 rss:'<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
 helmet:'<path d="M2 18h20"/><path d="M4 18v-2a8 8 0 0 1 16 0v2"/><path d="M10 8V5h4v3"/>',
 spray:'<path d="M7 9h6v12H7z"/><path d="M8 9V6h4v3"/><path d="M16 4h.01M19 4h.01M19 7h.01M16 7h.01"/>',
 puzzle:'<path d="M9 4h3a2 2 0 1 1 4 0h3v5a2 2 0 1 0 0 4v5h-5a2 2 0 1 0-4 0H5v-5a2 2 0 1 1 0-4V4z"/>',
 back:'<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
 faucet:'<path d="M4 10h9a3 3 0 0 1 3 3v2"/><path d="M9 10V6"/><path d="M6 6h6"/><path d="M16 18v2"/>',
 toilet:'<path d="M6 3h6v7H6z"/><path d="M4 10h14a5 5 0 0 1-5 5H9l1 6h5l-1-6"/>',
 shower:'<path d="M4 21V8a4 4 0 0 1 8 0"/><path d="M9 8h6"/><path d="M10 12v.01M13 12v.01M16 12v.01M11.5 15v.01M14.5 15v.01M13 18v.01"/>',
 drain:'<path d="M4 3v8a4 4 0 0 0 4 4h12"/><path d="M8 3H2"/><path d="M20 12v6"/>',
 filter:'<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
 meter:'<rect x="6" y="2" width="12" height="20" rx="2"/><rect x="9" y="5" width="6" height="4"/><circle cx="12" cy="15" r="2.5"/>',
 screw:'<path d="M14 3l7 7-3 3-7-7z"/><path d="M11 6 3 14v7h7l8-8"/>',
 anchor:'<path d="M12 2v13"/><path d="M9 5l6 2M9 9l6 2M9 13l6 2"/><path d="M10 17h4l-2 5z"/>',
 trowel:'<path d="M3 21l7-7"/><path d="M10 14l8-8 3 3-8 8z"/>',
 glove:'<path d="M7 21v-8l-3-4 2-1 3 3V5a1.5 1.5 0 0 1 3 0v5V3.5a1.5 1.5 0 0 1 3 0V10V5a1.5 1.5 0 0 1 3 0v10a6 6 0 0 1-6 6z"/>',
 cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 grip:'<path d="M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01" stroke-width="3"/>',
 chevl:'<path d="m15 6-6 6 6 6"/>',
 first:'<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>',
 blinds:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 7h16M4 11h16M4 15h16"/>',
 home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
 gate:'<path d="M3 21V5M21 21V5M3 9h18M3 15h18M8 9v6M13 9v6M18 9v6"/>',
 move:'<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>'
};
const I=(n,cls="")=>`<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||P.dot}</svg>`;

const CATALOG=[
 {id:"sanitaire",name:"Sanitaire",c:"#3b9be0",i:"drop",subs:["robinet","wc","douche"]},
 {id:"plomberie",name:"Plomberie",c:"#43a047",i:"pipe",subs:["alim","raccords","vannes","evac","protec","traitement","gaz","exterieur","etancheite"]},
 {id:"ccv",name:"Chauffage, Climatisation, Ventilation",c:"#e0245e",i:"snow",subs:["pac","pacaa","clim","chauffage","plancher","plancheau","ecs","vmc"]},
 {id:"pv",name:"Photovoltaïque",c:"#f57c00",i:"sun",subs:["pv","onduleur"]},
 {id:"elec",name:"Électricité",c:"#a87a00",i:"zap",subs:["prot","appareillage","cables","eclairage","irve"]},
 {id:"connect",name:"Maison connectée",c:"#e64980",i:"rss",subs:["eclco","priseco","voletco","domobox","portailco","regul"]},
 {id:"outillage",name:"Outillage",c:"#8a8f98",i:"wrench",subs:["mesure","outils"]},
 {id:"droguerie",name:"Droguerie, Fixation et Carrelage",c:"#8d6e63",i:"spray",subs:["fixation","carrelage"]},
 {id:"epi",name:"Protection individuelle",c:"#9c8b7a",i:"helmet",subs:["epielec","epichantier"]},
 {id:"pieces",name:"Pièces détachées",c:"#ab47bc",i:"puzzle",subs:["pdce","pdsan"]}
];
const UNIV=CATALOG.filter(c=>c.subs.length).map(c=>[c.name,c.subs]);
const catOf=k=>(CATALOG.find(c=>c.subs.includes(k))||CATALOG[0]).id;
const catById=id=>CATALOG.find(c=>c.id===id);
const META={
 pac:{i:"fan",sub:"Air/eau · Hybride · Géothermie",key:"Différentiel type F",specs:[["Différentiel 30 mA","Type F recommandé"],["Disjoncteur","Selon notice (C ou D)"],["Alimentation","U1000 R2V"],["Coupure","Sectionneur extérieur"]]},
 pacaa:{i:"fan",sub:"Mono-split · Multi-split · Gainable",key:"Différentiel type F",specs:[["Différentiel 30 mA","Type F recommandé"],["Alimentation","U1000 R2V 3G / 5G"],["Liaison unités","4G1,5 (selon notice)"],["Eau chaude","Chauffe-eau à part"]]},
 clim:{i:"snow",sub:"Split · Multi-split · Gainable",key:"Différentiel type F",specs:[["Différentiel 30 mA","Type F recommandé"],["Liaison unités","Câble selon notice"],["Fluide","Attestation de capacité"],["Condensats","Évacuation ou pompe"]]},
 chauffage:{i:"rad",sub:"Rayonnant · Inertie · Sèche-serviettes",key:"≤ 3 500 W : 1,5 mm² / 16 A",specs:[["≤ 3 500 W","1,5 mm² · 16 A"],["≤ 4 500 W","2,5 mm² · 20 A"],["≤ 5 750 W","4 mm² · 25 A"],["Raccordement","Sortie de câble"],["Pilotage","Fil pilote 6 ordres"]]},
 plancheau:{i:"waves",sub:"Tube PER-BAO · Collecteur · Régulation",key:"Sol : 28 °C maxi en surface",norm:"NF DTU 65.14",specs:[["Pas de pose","10 à 20 cm"],["Tube","PER-BAO Ø 16"],["Boucle","≈ 100 m maxi"],["Eau au départ","30 à 45 °C"]]},
 plancher:{i:"waves",sub:"Sous chape · Natte · Film",key:"≤ 1 700 W : 1,5 mm² / 16 A",specs:[["≤ 1 700 W","1,5 mm² · 16 A"],["≤ 3 400 W","2,5 mm² · 20 A"],["≤ 4 200 W","4 mm² · 25 A"],["≤ 5 400 W","6 mm² · 32 A"],["Thermostat","Sonde de sol"]]},
 ecs:{i:"drop",sub:"Électrique · Thermodynamique",key:"2,5 mm² / 20 A",specs:[["Circuit","2,5 mm² · 20 A"],["Commande HC","1,5 mm² · 2 A"],["Plomberie","Groupe de sécurité"],["Raccords","Diélectriques"]]},
 vmc:{i:"wind",sub:"Autoréglable · Hygro · Double flux",key:"1,5 mm² / 2 A",specs:[["Circuit","1,5 mm² · 2 A"],["Débits","Arrêté 24/03/1982"],["Hotte","Jamais sur la VMC"],["Fonctionnement","Permanent"],["Parafoudre","Recommandé"],["Gaines","Isolées Ø 80 / 125"]]},
 pv:{i:"sun",sub:"Autoconsommation · Revente",key:"Guide UTE C 15-712",specs:[["Câble DC","Solaire 6 mm²"],["Connecteurs","MC4 même marque"],["Guide","UTE C 15-712"],["Mise en service","Consuel"]]},
 onduleur:{i:"zap",sub:"String · Hybride · Micro · Site isolé",key:"Guide UTE C 15-712-1",specs:[["Ombre / plusieurs pans","Micro-onduleurs"],["Batterie","Hybride ou couplage AC"],["Différentiel","Type selon notice (A, B)"],["Site isolé","Onduleur-chargeur + batterie"]]},
 irve:{i:"plug",sub:"Prise renforcée · Borne 7–22 kW",key:"Diff. B, ou A/F si détection 6 mA DC",specs:[["Prise renforcée","2,5 mm² · 20 A"],["Borne avec détection 6 mA DC","Diff. type A ou F"],["Borne sans détection","Diff. type B"],["Au-delà de 3,7 kW","Installateur IRVE"]]},
 eclco:{i:"bulb",sub:"Micromodule · Va-et-vient sans fil · Variation",key:"Neutre ou compensateur LED",specs:[["Circuit","1,5 mm² · 16 A"],["Points lumineux","8 maxi par circuit"],["Sans neutre","Compensateur LED"],["Variation","LED dimmable"]]},
 priseco:{i:"socket",sub:"Prise 16 A · Sortie fil pilote · Mesure",key:"16 A · 3 680 W maxi",specs:[["Prise connectée","16 A · 3 680 W"],["1,5 mm² · 16 A","8 prises maxi"],["2,5 mm² · 20 A","12 prises maxi"],["Radiateur","Sortie de câble fil pilote"]]},
 voletco:{i:"blinds",sub:"Récepteur · Centralisation · Box",key:"Courant moteur ≤ récepteur",specs:[["Circuit","1,5 mm² · 16 A dédié"],["Tyxia 5630","1 A · 30 Nm"],["Tyxia 5730","2 A · 80 Nm"],["Moteur radio","Rester dans la marque"]]},
 domobox:{i:"home",sub:"Tydom · Home + Control · Wiser · Scénarios",key:"Un protocole par box",specs:[["Liaison","RJ45 conseillé"],["Neuf","Coffret de communication"],["Tableau","20 % de réserve"],["Protocoles","X3D · Zigbee · io"]]},
 portailco:{i:"gate",sub:"Contact sec · Came Connect Line",key:"Contact sec libre de potentiel",specs:[["Pilotage","Contact sec / passerelle"],["Liaison","Fourreau TPC rouge"],["Sécurité","Photocellules + clignotant"],["Télécommande","Code tournant"]]},
 regul:{i:"sliders",sub:"Fil pilote · Thermostat · Gestionnaire",key:"Pilotage 1,5 mm² / 2 A",specs:[["Circuit de pilotage","1,5 mm² · 2 A"],["Fil pilote","6 ordres"],["Délestage","Délesteur / gestionnaire"],["Compteur","Sortie TIC"]]},
 prot:{i:"shield",sub:"Disjoncteurs · Différentiels · Parafoudre",key:"≥ 2 différentiels dont 1 type A",specs:[["Différentiels","≥ 2 dont 1 type A"],["Par différentiel","8 circuits max"],["Sensibilité","30 mA"],["Rangée","13 modules"]]},
 appareillage:{i:"socket",sub:"Prises · Interrupteurs · Télérupteur",key:"8 prises en 1,5 mm²",specs:[["1,5 mm² · 16 A","8 prises max"],["2,5 mm² · 20 A","12 prises max"],["Cuisine","6 prises dédiées"],["Prise","2P+T à éclips"]]},
 cables:{i:"cable",sub:"R2V · H07V · RNF · RJ45 · Gaines",key:"Chute de tension 3 % / 5 %",specs:[["Terre / neutre","Vert-jaune / bleu"],["Enterré","TPC rouge + grillage"],["Chute de tension","3 % éclairage · 5 %"],["Gaine ICTA","Ø 16 : 3 × 1,5 · Ø 20 : 3 × 2,5 · Ø 25 : 3 × 6"]]},
 eclairage:{i:"bulb",sub:"Spots · Ruban LED · Prise commandée · Extérieur",key:"8 points par circuit",specs:[["Circuit","1,5 mm² · 16 A"],["Points max","8 par circuit"],["Point lumineux","Boîte DCL"],["Extérieur","1 point par accès"]]}
};
Object.assign(META,{
 robinet:{i:"faucet",sub:"Mitigeurs · Thermostatiques · Mélangeurs",key:"Pression repère 3 bar",norm:"DTU 60.1 · NF EN 1717",specs:[["Thermostatique","Butée 38 °C"],["Pression au robinet","Repère 3 bar"],["Cartouches","Ø 35 / 40 mm courants"],["ECS + bouclage","Clapet EA"]]},
 wc:{i:"toilet",sub:"À poser · Suspendu · Broyeur",key:"Évacuation PVC Ø 100",norm:"DTU 60.1 / 60.11",specs:[["Évacuation","PVC Ø 100"],["Pente","1 à 3 %"],["Chasse","Double 3 / 6 L"],["Broyeur","Alim. avec terre, hors volumes"]]},
 douche:{i:"shower",sub:"Receveur · Italienne · Baignoire",key:"SPEC sous carrelage",norm:"DTU 52.2 · DTU 60.11",specs:[["Évacuation","PVC Ø 40"],["Pente (zéro ressaut)","≥ 1 %"],["Zone douche accessible","1,20 × 0,90 m"],["Étanchéité","SPEC"]]},
 raccords:{i:"pipe",sub:"Sertir · Compression · Passerelles",key:"Démontable = accessible",norm:"NF DTU 60.1",specs:[["15×21","1/2\""],["20×27","3/4\""],["26×34","1\""],["Encastré","Sertir / glissement agréé"]]},
 vannes:{i:"valve",sub:"Vannes · Nourrices · Compteurs",key:"1 vanne par appareil",norm:"NF DTU 60.1 · NF EN 1717",specs:[["Vanne générale","Après compteur"],["Nourrice","1 tube par point"],["Extérieur","Anti-retour HA"],["Gel","Incongelable"]]},
 traitement:{i:"filter",sub:"Adoucisseur · Filtre · Osmoseur",key:"Sortie 8-15 °f",norm:"ACS · NF EN 1717",specs:[["1 °f","10 mg/L CaCO₃"],["Eau dure","> 30 °f"],["Sortie adoucisseur","8 à 15 °f"],["Eau de boisson","Non adoucie"]]},
 gaz:{i:"flame",sub:"Flexibles · Détendeurs · Inverseurs",key:"Butane 28 / propane 37 mbar",norm:"NF Gaz · XP D 36-110",specs:[["Butane","28 mbar"],["Propane","37 mbar"],["Gaz naturel","20 mbar"],["Flexible inox","Sans date limite"]]},
 exterieur:{i:"rain",sub:"Eau de pluie · Relevage · Gouttières",key:"Réseau eau de pluie séparé",norm:"NF EN 1717 · DTU 40.5",specs:[["Eau de pluie","Non potable"],["Robinet ext.","Anti-retour"],["Pompe","Flotteur + clapet"],["Gouttière","Pente ≈ 5 mm/m"]]},
 etancheite:{i:"drop",sub:"Filasse · Téflon · Joints · Résine",key:"Joint plat = pas de filasse",norm:"ACS · NF EN 751 (gaz)",specs:[["Filetage conique","Filasse / fil / résine"],["Joint plat","Joint seul"],["Gaz","Certifié NF EN 751"],["Silicone","Finition seulement"]]},
 alim:{i:"pipe",sub:"PER · Multicouche · Cuivre",key:"Ø mini DTU 60.1",norm:"NF DTU 60.1",specs:[["Lavabo / WC","Ø int. 10 mm"],["Évier / douche","Ø int. 12 mm"],["Baignoire","Ø int. 13 mm"],["Raccords mécaniques","Jamais noyés"]]},
 evac:{i:"drain",sub:"Tubes · Raccords · Siphons",key:"Pente 1 à 3 %",norm:"NF DTU 60.11",specs:[["Lavabo","Ø 32"],["Douche / évier / LL","Ø 40"],["WC","Ø 100"],["Pente","1 à 3 cm/m"]]},
 protec:{i:"filter",sub:"Réducteur · Disconnecteur · Adoucisseur",key:"Anti-pollution NF EN 1717",norm:"NF EN 1717 · DTU 60.1",specs:[["Remplissage chauffage","Disconnecteur CA"],["Après compteur","Clapet anti-retour"],["Chauffe-eau","Groupe sécu. EN 1487"],["Pression","Réducteur > 3 bar"]]},
 mesure:{i:"meter",sub:"VAT · Multimètre · Pince · Isolement",key:"VAT EN 61243-3",norm:"EN 61243-3 · IEC 61010",specs:[["VAT","EN 61243-3"],["Logement","CAT III"],["Tête d'installation","CAT IV"],["Consignation","VAT obligatoire"]]},
 outils:{i:"screw",sub:"Isolé 1 000 V · Électroportatif",key:"NF EN IEC 60900",norm:"NF EN IEC 60900",specs:[["Outils isolés","1 000 V AC / 1 500 V DC"],["Marquage","Double triangle"],["Poussière béton","FFP2 / FFP3"],["Bornes","Serrage au couple"]]},
 fixation:{i:"anchor",sub:"Chevilles · Vis · Scellement",key:"Support d'abord, charge ensuite",norm:"ETE (ancrages)",specs:[["Placo","Cheville métallique"],["Brique creuse","Sans percussion"],["Charge lourde","Scellement chimique"],["Extérieur","Visserie inox"]]},
 carrelage:{i:"trowel",sub:"Colles · Joints · Étanchéité",key:"Colle C2 en rénovation",norm:"NF DTU 52.2 · EN 12004",specs:[["Colles","C1 / C2 (EN 12004)"],["Zone douche","SPEC"],["Rénovation","C2 + primaire"],["Joint SdB","Hydrofuge / époxy"]]},
 epielec:{i:"glove",sub:"Gants · Écran · VAT · Outils isolés",key:"Gants isolants classe 0",norm:"EN 60903 · EN 166",specs:[["Gants","Classe 0 · 1 000 V AC"],["Écran facial","EN 166"],["Casque isolant","EN 50365"],["Habilitation","NF C 18-510"]]},
 epichantier:{i:"helmet",sub:"Pieds · Yeux · Mains · Respiration",key:"Chaussures EN ISO 20345",norm:"EN ISO 20345 · EN 149",specs:[["Chaussures","S1P / S3"],["Yeux","EN 166"],["Respiratoire","FFP2 / FFP3"],["Casque","EN 397"]]},
 pdce:{i:"cog",sub:"Chauffe-eau · Chaudière · PAC",key:"Relever la plaque signalétique",norm:"Référence fabricant",specs:[["Identifier","Plaque signalétique"],["Résistance","Même puissance / type"],["Joints","Toujours neufs"],["Gaz / fluide","Professionnel qualifié"]]},
 pdsan:{i:"puzzle",sub:"Cartouches · Chasses · Joints",key:"Apporter l'ancienne pièce",norm:"Cotes d'origine",specs:[["Cartouche","Ø 35 / 40 mm"],["Flexible","15/21 · 12/17 · M10"],["Bonde","Ø 60 / 90"],["Joints","Graisse silicone alim."]]}
});
const univOf=k=>(UNIV.find(u=>u[1].includes(k))||["",[]])[0];

/* ======================= ÉTAT ======================= */
/* ======================= COFFRET DE COMMUNICATION ======================= */
Object.assign(CATS,{com:{
 name:"Coffret de communication",
 questions:[
  {id:"projet",q:"Projet ?",opts:[["neuf","Neuf / rénovation totale"],["renov","Ajout dans l'existant"]]},
  {id:"surf",q:"Surface du logement ?",opts:[["s35","< 35 m²"],["s100","35 à 100 m²"],["s200","≥ 100 m²"]]},
  {id:"tv",q:"Distribution de la TV ?",opts:[["rj","Par les prises RJ45"],["coax","Par prises TV coaxiales"],["box","Box seulement (pas d'antenne)"]]},
  {id:"debit",q:"Usage réseau ?",opts:[["std","Standard (box, TV, PC)"],["fort","Très haut débit, télétravail, NAS (10 Gbit/s)"]]},
  {id:"plus",q:"Prises RJ45 en plus du minimum ?",opts:[["0","Aucune"],["2","+ 2"],["4","+ 4"],["6","+ 6"]]}
 ],
 example:{projet:"neuf",surf:"s100",tv:"rj",debit:"std",plus:"2"},
 rec(a){
  const min={s35:2,s100:3,s200:4}[a.surf], n=min+(+a.plus||0), g3=a.debit==="fort"||a.tv==="rj";
  const grade=g3?"Grade 3TV":"Grade 2TV", sorties=Math.max(4,Math.ceil((n+2)/2)*2);
  const prod=[`Coffret de communication ${grade}, ${sorties} sorties RJ45 minimum`,`${n} prises RJ45 catégorie 6 blindées`,"Câble du grade du coffret (en étoile, une ligne par prise)"];
  if(a.tv==="coax") prod.push("Prises TV coaxiales + répartiteur TV dans le coffret");
  if(a.tv==="rj") prod.push("Module TV / brassage TV sur RJ45 dans le coffret");
  const warns=a.projet==="neuf"?[]:["Ajout dans l'existant : le coffret n'est imposé qu'en neuf ou en rénovation totale, mais c'est la bonne base pour un réseau fiable."];
  return {title:`${grade} · ${n} prises RJ45`,why:`Minimum de la norme : ${min} prise${min>1?"s":""} RJ45 (dont 2 juxtaposées dans le séjour)${n>min?`, plus ${n-min} demandées`:""}. ${g3?"Le Grade 3TV distribue aussi la TV et va jusqu'à 10 Gbit/s.":"Le Grade 2TV suffit pour téléphone, internet et réseau 1 Gbit/s."}`,normTitle:"Règles NF C 15-100 (réseau de communication)",
   kv:[["Grade",grade],["Prises RJ45",`${n} (minimum ${min})`],["Coffret","dans la GTL"]],
   prod,
   elec:["Neuf (permis après le 01/09/2016) : coffret avec au moins 4 RJ45, Grade 2TV ou 3TV","RJ45 : 2 juxtaposées dans le séjour ; 3 au total de 35 à 100 m², 4 au-delà","Chaque prise RJ45 à côté d'une prise de courant, à 1,30 m du sol au plus","Câblage en étoile depuis le coffret placé dans la GTL","Câble : catégorie 6 pour le Grade 2TV (1 Gbit/s), catégorie 6a pour le Grade 3TV (10 Gbit/s) ; 100 m maximum par lien","Bornier de terre et prise de courant 2P+T dans le coffret"],
   notes:["Courants faibles dans leurs propres gaines, séparés des câbles électriques."],warns};
 },
 problems:[
  {t:"Une prise RJ45 ne marche pas",tags:["Ne fonctionne pas"],ask:["Le cordon de brassage est-il branché dans le coffret ?","Les autres prises fonctionnent-elles ?"],
   causes:[["Prise non brassée dans le coffret","Port du coffret vide","Brancher un cordon RJ45 entre la sortie et la box / le switch"],["Raccordement de la prise inversé ou mal serti","Testeur RJ45","Refaire le raccordement (même norme de câblage aux deux bouts)"],["Câble abîmé","Testeur de continuité","Tirer un nouveau câble"]],prod:["Cordons RJ45","Testeur RJ45","Prise RJ45 cat. 6"]},
  {t:"Débit faible sur une prise",tags:["Performance"],ask:["Switch ou box en 100 Mbit/s ?","Cordon ancien ?"],
   causes:[["Switch ou port limité à 100 Mbit/s","Fiche de l'appareil","Switch Gigabit"],["Cordon de mauvaise catégorie","Inscription sur le cordon","Cordon cat. 6"],["Une paire mal raccordée","Testeur","Refaire la prise"]],prod:["Switch Gigabit","Cordons cat. 6"]},
  {t:"Pas de TV sur la prise RJ45",tags:["Ne fonctionne pas"],ask:["Coffret Grade 3TV ?","Adaptateur TV branché sur la prise ?"],
   causes:[["Pas de module TV dans le coffret","Composition du coffret","Module / répartiteur TV"],["Adaptateur RJ45 / coaxial manquant","Côté téléviseur","Cordon adaptateur TV"]],prod:["Module TV","Cordon adaptateur RJ45 / TV"]}
 ]
}});
Object.assign(KITS,{com:(a,r,Q)=>{
  const min={s35:2,s100:3,s200:4}[a.surf], n=min+(+a.plus||0), g3=a.debit==="fort"||a.tv==="rj";
  return {kit:{t:`Coffret de communication ${g3?"Grade 3TV":"Grade 2TV"} pré-équipé`,inc:["Coffret avec brassage RJ45","Prise de courant 2P+T et bornier de terre","Cordons de brassage"]},groups:[
   ["Coffret",[[`Coffret de communication ${g3?"Grade 3TV":"Grade 2TV"}`,"1","N"],["Cordons de brassage RJ45",n,"N"],["Switch Gigabit (si plus de prises que de ports sur la box)","1","O"]]],
   ["Prises",[["Prise RJ45 catégorie 6 blindée",n,"N"],["Boîte d'encastrement 2 postes (2 RJ45 juxtaposées du séjour)","1","N"],["Boîte d'encastrement 1 poste (autres pièces)",Math.max(0,n-2),"N"],["Prise TV coaxiale",a.tv==="coax"?Math.max(1,n-2):"—",a.tv==="coax"?"N":"O"]]],
   ["Câblage courants faibles",[[g3?"Câble Grade 3TV, catégorie 6a, F/FTP (une ligne par prise)":"Câble Grade 2TV, catégorie 6, F/UTP (une ligne par prise)","longueur","N"],["Câble coaxial TV (si TV par coaxial)",a.tv==="coax"?"longueur":"—",a.tv==="coax"?"N":"O"],["Gaine ICTA Ø 20 dédiée aux courants faibles","longueur","N"],["Testeur RJ45","1","O"]]]
  ]};
}});
Object.assign(META,{com:{i:"rss",sub:"Grade 2TV · Grade 3TV · RJ45",key:"Grade 2TV minimum en neuf",norm:"NF C 15-100 (communication)",specs:[["Neuf","Coffret 4 RJ45 mini"],["Grade","2TV ou 3TV"],["Séjour","2 RJ45 juxtaposées"],["Hauteur prises","≤ 1,30 m"],["Câblage","En étoile depuis la GTL"]]}});
CATALOG.find(c=>c.id==="elec").subs.push("com");
/* ======================= NOUVELLES FICHES : CHAUFFAGE À EAU, PISCINE, SUPPORTAGE, SALLE DE BAIN, ACCESSIBILITÉ, EXAPIÈCE ======================= */
Object.assign(CATS,{
 chaudiere:{
  name:"Chaudière",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["remplace","Remplacement dans l'existant"],["neuf","Construction neuve"]]},
   {id:"energie",q:"Énergie actuelle ou souhaitée ?",opts:[["gaz","Gaz naturel / propane"],["fioul","Fioul"],["bois","Bois / granulés"],["elec","Électrique"]]},
   {id:"ecs",q:"Eau chaude sanitaire ?",opts:[["micro","Instantanée (micro-accumulation)"],["ballon","Avec ballon intégré ou séparé"],["non","Production séparée"]]},
   {id:"evac",q:"Évacuation des fumées ?",show:a=>a.energie!=="elec",opts:[["ventouse","Ventouse (mur ou toit)"],["cheminee","Conduit de cheminée existant"]]},
   {id:"surf",q:"Surface chauffée ?",opts:[["s80","< 80 m²"],["s150","80 à 150 m²"],["s250","> 150 m²"]]}
  ],
  example:{projet:"remplace",energie:"gaz",ecs:"micro",evac:"ventouse",surf:"s150"},
  rec(a){
   const kw={s80:"12 à 18 kW",s150:"20 à 25 kW",s250:"25 à 35 kW"}[a.surf],notes=[],warns=[];let title,why,prod=[];
   if(a.projet==="neuf"&&(a.energie==="gaz"||a.energie==="fioul")){warns.push("Construction neuve : la RE2020 exclut la chaudière gaz ou fioul en chauffage principal. Orienter vers une pompe à chaleur ou une chaudière bois.");}
   if(a.energie==="fioul"){title=a.projet==="remplace"?"Remplacement fioul : chaudière bois, PAC ou gaz":"Chaudière fioul : non autorisée";why="Depuis le 1er juillet 2022, une chaudière fonctionnant uniquement au fioul ne peut plus être installée, même en remplacement. Une chaudière existante peut être entretenue et réparée.";prod=["Pompe à chaleur air/eau (voir fiche PAC)","Chaudière granulés","Chaudière gaz à condensation (si le gaz arrive au logement)"];}
   else if(a.energie==="bois"){title=`Chaudière granulés à condensation ou haut rendement · ${kw}`;why="Énergie renouvelable, alimentation automatique par silo ou trémie ; label Flamme Verte.";prod=["Chaudière granulés","Silo ou trémie à granulés","Conduit de fumée adapté (tubage)","Ballon tampon (selon modèle)"];notes.push("Prévoir la place du stockage et le ramonage 2 fois par an pour le bois.");}
   else if(a.energie==="elec"){title=`Chaudière électrique · ${kw}`;why="Pas de conduit ni de combustible ; utile quand la PAC est impossible. Consommation élevée : à réserver aux logements bien isolés.";prod=["Chaudière électrique","Circuit dédié et protection au tableau","Délesteur conseillé"];}
   else{title=`Chaudière gaz à condensation · ${kw}${a.ecs==="ballon"?" avec ballon":a.ecs==="micro"?" mixte":""}`;why="La condensation récupère la chaleur des fumées : meilleur rendement, mais condensats acides à évacuer (siphon, neutraliseur selon le cas).";prod=["Chaudière gaz condensation","Kit ventouse ou tubage du conduit",a.ecs==="ballon"?"Ballon ECS (intégré ou séparé)":"Mitigeur thermostatique de sortie ECS","Évacuation des condensats + siphon","Thermostat d'ambiance programmable"];
    if(a.evac==="cheminee")notes.push("Conduit existant : tubage obligatoire pour une condensation (fumées humides et froides).");}
   if(a.energie!=="elec")warns.push("Raccordement gaz et fumisterie : professionnel qualifié ; entretien annuel obligatoire.");
   notes.push("Profiter du remplacement pour désembouer le circuit et poser un pot à boues magnétique (voir fiche Équipements de chaufferie).");
   return {title,why,normTitle:"Règles et repères",kv:[["Puissance indicative",kw],["Énergie",{gaz:"Gaz",fioul:"Fioul",bois:"Bois / granulés",elec:"Électrique"}[a.energie]],["Eau chaude",{micro:"Instantanée",ballon:"Ballon",non:"Séparée"}[a.ecs]]],prod,
    elec:["Neuf : chaudière gaz ou fioul exclue en chauffage principal (RE2020)","Existant : remplacement gaz par gaz autorisé ; fioul seul interdit depuis le 01/07/2022","Entretien annuel obligatoire des chaudières (gaz, fioul, bois)","Le dimensionnement réel se fait par une étude thermique"],notes,warns};
  },
  problems:[
   {t:"Chaudière en sécurité (défaut d'allumage)",tags:["Ne fonctionne pas"],ask:["Code erreur affiché ?","Gaz ouvert au compteur ?"],causes:[["Pression d'eau trop basse","Manomètre < 1 bar","Remettre en pression à 1,2–1,5 bar à froid"],["Électrode encrassée ou mal réglée","Pas d'étincelle","Nettoyage / remplacement de l'électrode"],["Siphon de condensats bouché","Chaudière à condensation","Nettoyer le siphon"]],prod:["Électrode d'allumage","Kit de remplissage"]},
   {t:"Pression qui chute",tags:["Eau / fuite"],ask:["Fuite visible ?","Soupape qui coule ?"],causes:[["Vase d'expansion dégonflé","Pression qui monte puis chute","Regonfler ou remplacer le vase"],["Fuite sur le réseau","Traces au sol","Rechercher la fuite"],["Soupape 3 bar qui coule","Écoulement à l'évacuation","Remplacer la soupape"]],prod:["Vase d'expansion","Soupape 3 bar"]},
   {t:"Radiateurs tièdes",tags:["Performance"],ask:["Haut chaud, bas froid ?"],causes:[["Circuit embourbé","Bas des radiateurs froid","Désembouage + pot à boues"],["Air dans les radiateurs","Haut froid","Purger"],["Circulateur faible","Bruit, échauffement","Vérifier ou remplacer le circulateur"]],prod:["Produit de désembouage","Pot à boues magnétique"]}
  ]
 },
 radeau:{
  name:"Radiateurs à eau",
  questions:[
   {id:"gen",q:"Générateur ?",opts:[["chaud","Chaudière (haute température)"],["pac","Pompe à chaleur (basse température)"]]},
   {id:"type",q:"Type de radiateur ?",opts:[["acier","Panneau acier"],["alu","Aluminium"],["fonte","Fonte"],["ssv","Sèche-serviettes eau"]]},
   {id:"piece",q:"Pièce ?",opts:[["sejour","Séjour"],["chambre","Chambre"],["sdb","Salle de bain"]]},
   {id:"surf",q:"Surface de la pièce ?",opts:[["s10","≈ 10 m²"],["s15","≈ 15 m²"],["s25","≈ 25 m²"],["s35","≈ 35 m²"]]}
  ],
  example:{gen:"chaud",type:"acier",piece:"sejour",surf:"s25"},
  rec(a){
   const S={s10:10,s15:15,s25:25,s35:35}[a.surf],bt=a.gen==="pac",w=Math.round(S*(bt?100:80)/50)*50,notes=[],warns=[];
   if(bt)notes.push("Basse température (PAC) : à puissance égale, il faut un radiateur plus grand (régime 45/35 °C) ; vérifier la puissance au bon régime dans la fiche technique.");
   if(a.type==="fonte")notes.push("Fonte : forte inertie, chauffe lentement et restitue longtemps ; très lourde, fixations adaptées.");
   return {title:`${{acier:"Radiateur panneau acier",alu:"Radiateur aluminium",fonte:"Radiateur fonte",ssv:"Sèche-serviettes à eau"}[a.type]} ≈ ${w} W${bt?" (régime basse température)":""}`,why:`Repère ≈ ${bt?100:80} W/m² pour une pièce de ${S} m² correctement isolée, ${bt?"au régime d'une PAC":"au régime d'une chaudière"}.`,normTitle:"Repères",
    kv:[["Puissance",`≈ ${w} W`],["Régime",bt?"45/35 °C (basse température)":"70/50 °C environ"],["Réglage","Robinet thermostatique + té de réglage"]],
    prod:[`Radiateur ≈ ${w} W`,"Robinet thermostatique (corps + tête)","Té de réglage (retour)","Consoles de fixation","Purgeur"],
    elec:["Puissance à lire au régime de température réel de l'installation","Robinet thermostatique pour réguler pièce par pièce","Équilibrage par les tés de réglage","Repères indicatifs : une étude thermique fait foi"],notes,warns};
  },
  problems:[
   {t:"Radiateur froid en haut",tags:["Performance"],ask:["Bruit d'eau ?"],causes:[["Air","Glouglou","Purger, puis remettre en pression"]],prod:["Clé de purge","Purgeur automatique"]},
   {t:"Radiateur froid en bas",tags:["Performance"],ask:["Installation ancienne ?"],causes:[["Boues","Bas froid","Désembouage + pot à boues"]],prod:["Produit de désembouage"]},
   {t:"Tête thermostatique bloquée",tags:["Ne fonctionne pas"],ask:["Radiateur toujours froid ?"],causes:[["Pointeau grippé","Après l'été","Débloquer le pointeau ou changer la tête"]],prod:["Tête thermostatique"]}
  ]
 },
 chaufferie:{
  name:"Équipements de chaufferie",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["vase","Vase d'expansion"],["tampon","Ballon tampon"],["boues","Désembouage / pot à boues"],["circ","Circulateur"],["secu","Soupape, purgeur, disconnecteur"]]},
   {id:"vol",q:"Volume d'eau de l'installation ?",hint:"Environ 10 à 15 L par kW de chaudière pour des radiateurs.",opts:[["v100","≈ 100 L"],["v200","≈ 200 L"],["v300","≈ 300 L"]]},
   {id:"gen",q:"Générateur ?",opts:[["chaud","Chaudière"],["pac","Pompe à chaleur"]]}
  ],
  example:{besoin:"vase",vol:"v200",gen:"chaud"},
  rec(a){
   const V={v100:100,v200:200,v300:300}[a.vol],ee=a.gen==="pac"?0.017:0.029,vc=V*ee/(1-(1+1)/(2.5+1)),vv=[8,12,18,25,35,50].find(x=>x>=vc)||50,notes=[],warns=[];
   const T={
    vase:[`Vase d'expansion chauffage ≈ ${vv} L`,"Absorbe la dilatation de l'eau qui chauffe ; sans lui, la soupape 3 bar s'ouvre et la pression chute.",[`Vase d'expansion ${vv} L (gonflage à l'azote)`,"Flexible et support de vase","Manomètre"]],
    tampon:[`Ballon tampon ≈ ${a.gen==="pac"?Math.round(V*0.4/10)*10:Math.round(V*0.5/10)*10} L`,"Augmente le volume d'eau : évite les cycles courts de la PAC ou stocke la chaleur d'une chaudière bois.",["Ballon tampon isolé","Vannes d'isolement","Purgeur en point haut"]],
    boues:["Désembouage + pot à boues magnétique","Les boues (oxydes) réduisent la circulation et usent le circulateur ; on nettoie, puis on protège.",["Produit de désembouage","Pot à boues magnétique (sur le retour)","Inhibiteur de corrosion","Kit de remplissage avec disconnecteur"]],
    circ:["Circulateur à haute efficacité","Fait circuler l'eau ; le remplacer par un modèle électronique de même entraxe et de même hauteur manométrique.",["Circulateur électronique (entraxe 130 ou 180 mm)","Raccords union + joints"]],
    secu:["Organes de sécurité du circuit","Soupape 3 bar, purgeurs automatiques et disconnecteur de remplissage protègent l'installation et le réseau d'eau potable.",["Soupape de sécurité 3 bar","Purgeur automatique","Disconnecteur CA (BA si additifs)","Manomètre"]]
   }[a.besoin];
   if(a.besoin==="vase")notes.push("Pression de gonflage du vase ≈ hauteur statique + 0,3 bar, réglée vase vide d'eau.");
   if(a.besoin==="boues")notes.push("Pot à boues sur le retour, avant le générateur ; vidanger le pot à chaque entretien.");
   return {title:T[0],why:T[1],normTitle:"Repères",kv:[["Volume installation",`≈ ${V} L`],["Générateur",a.gen==="pac"?"PAC":"Chaudière"],["Pression de service","1 à 1,5 bar à froid (maison)"]],prod:T[2],
    elec:["Remplissage : disconnecteur obligatoire (NF EN 1717)","Soupape tarée à 3 bar sur le circuit de chauffage","Vase dimensionné sur le volume et la hauteur d'eau (repère : ≈ 10 % du volume)","Repères indicatifs : la notice du générateur fait foi"],notes,warns};
  },
  problems:[
   {t:"La soupape 3 bar coule",tags:["Eau / fuite"],ask:["Pression qui monte à la chauffe ?"],causes:[["Vase dégonflé ou crevé","Pression > 2,5 bar à chaud","Regonfler ou remplacer le vase"],["Soupape encrassée","Goutte permanente","Remplacer la soupape"]],prod:["Vase d'expansion","Soupape 3 bar"]},
   {t:"Circulateur bruyant",tags:["Bruit"],ask:["Air dans le circuit ?"],causes:[["Air","Bruit de gargouillis","Purger"],["Vitesse trop élevée","Sifflement","Baisser la vitesse"]],prod:["Purgeur automatique"]}
  ]
 },
 piscine:{
  name:"Piscine et accessoires",
  questions:[
   {id:"besoin",q:"Besoin ?",opts:[["filtration","Pompe et filtration"],["traitement","Traitement de l'eau"],["chauffage","Chauffage de piscine"],["robot","Robot de nettoyage"]]},
   {id:"vol",q:"Volume du bassin ?",opts:[["v30","≈ 30 m³"],["v50","≈ 50 m³"],["v80","≈ 80 m³"]]},
   {id:"filtre",q:"Filtre ?",show:a=>a.besoin==="filtration",opts:[["sable","Sable / verre"],["cartouche","Cartouche"]]},
   {id:"trait",q:"Traitement souhaité ?",show:a=>a.besoin==="traitement",opts:[["chlore","Chlore (galets)"],["sel","Électrolyse au sel"],["brome","Brome"]]}
  ],
  example:{besoin:"filtration",vol:"v50",filtre:"sable",trait:"sel"},
  rec(a){
   const V={v30:30,v50:50,v80:80}[a.vol],q=Math.ceil(V/4),notes=[],warns=[];
   const T={
    filtration:[`Pompe ≈ ${q} m³/h + filtre ${a.filtre==="cartouche"?"à cartouche":"à sable"}`,`Le volume du bassin doit passer dans le filtre en environ 4 h : ${V} m³ ÷ 4 ≈ ${q} m³/h.`,[`Pompe de filtration ≈ ${q} m³/h`,a.filtre==="cartouche"?"Filtre à cartouche + cartouche de rechange":"Filtre à sable (ou verre) + vanne 6 voies","Coffret électrique de filtration (horloge + protection)","Raccords et tube PVC pression + colle"]],
    traitement:[{chlore:"Traitement au chlore (galets + pH)",sel:"Électrolyseur au sel",brome:"Traitement au brome"}[a.trait],"Désinfecter et garder le pH entre 7,0 et 7,4 : sans bon pH, le désinfectant agit mal.",[{chlore:"Galets de chlore lent + doseur flottant ou chlorinateur",sel:`Électrolyseur dimensionné ≥ ${V} m³ + sel piscine`,brome:"Brominateur + pastilles de brome"}[a.trait],"Régulateur ou produit pH moins / pH plus","Trousse d'analyse (pH, chlore / brome, TAC)"]],
    chauffage:["Pompe à chaleur de piscine","Le chauffage le plus courant : 3 à 5 kWh de chaleur pour 1 kWh électrique ; une bâche limite les pertes.",["Pompe à chaleur piscine (puissance selon volume et saison)","By-pass sur le circuit de filtration","Bâche à bulles"]],
    robot:["Robot électrique de fond et parois","Autonome, avec son propre filtre ; ne passe pas par la filtration.",["Robot électrique","Chariot","Filtres de rechange"]]
   }[a.besoin];
   notes.push(`Durée de filtration : repère ≈ température de l'eau ÷ 2 (en heures par jour).`);
   warns.push("Électricité : circuits protégés par différentiel 30 mA, éclairage du bassin en très basse tension de sécurité, liaison équipotentielle (NF C 15-100, partie 7-702).");
   return {title:T[0],why:T[1],normTitle:"Repères",kv:[["Volume",`${V} m³`],["Débit de filtration",`≈ ${q} m³/h`],["pH cible","7,0 à 7,4"]],prod:T[2],
    elec:["Recyclage complet du bassin en ≈ 4 h","pH entre 7,0 et 7,4","Électricité : volumes de la piscine (NF C 15-100 7-702), 30 mA, TBTS dans le bassin","Piscine enterrée privée : dispositif de sécurité obligatoire (barrière, abri, couverture ou alarme)"],notes,warns};
  },
  problems:[
   {t:"Eau verte",tags:["Performance"],ask:["pH mesuré ?","Filtration assez longue ?"],causes:[["Désinfectant insuffisant","Chlore à 0","Traitement choc + brosser"],["pH trop haut","pH > 7,6","Baisser le pH"],["Filtration trop courte","Moins de T°/2 heures","Allonger la filtration"]],prod:["Chlore choc","pH moins"]},
   {t:"Pression du filtre qui monte",tags:["Performance"],ask:["Dernier lavage ?"],causes:[["Filtre colmaté","Manomètre haut","Contre-lavage (sable) ou nettoyage de la cartouche"]],prod:["Cartouche de rechange"]}
  ]
 },
 supportage:{
  name:"Supportage",
  questions:[
   {id:"reseau",q:"Que supporter ?",opts:[["cuivre","Tube cuivre / acier"],["multi","Multicouche / PER"],["pvc","Évacuation PVC"],["gaine","Gaines de ventilation / chemins de câbles"]]},
   {id:"support",q:"Support ?",opts:[["mur","Mur / dalle béton"],["placo","Cloison placo"],["bois","Bois / charpente"]]},
   {id:"bruit",q:"Contrainte de bruit (logement, chambre) ?",opts:[["oui","Oui"],["non","Non"]]}
  ],
  example:{reseau:"cuivre",support:"mur",bruit:"oui"},
  rec(a){
   const E={cuivre:"≈ 1,2 à 1,5 m (Ø 12–22)",multi:"≈ 0,8 à 1 m",pvc:"≈ 0,5 à 0,8 m (Ø 32–50), ≈ 1 m (Ø 100)",gaine:"≈ 1 à 1,5 m selon poids"}[a.reseau],notes=[],warns=[];
   if(a.support==="placo")warns.push("Placo : fixation légère uniquement (chevilles métalliques) ; pour plusieurs tubes, fixer sur l'ossature ou poser un rail.");
   if(a.reseau==="pvc")notes.push("PVC : un collier fixe par tronçon et des colliers coulissants pour laisser la dilatation.");
   if(a.reseau==="multi")notes.push("PER nu : très souple, supports plus rapprochés ou goulotte.");
   return {title:`${a.bruit==="oui"?"Colliers isophoniques":"Colliers"} ${a.reseau==="pvc"?"PVC à charnière":"à vis"}${a.reseau==="gaine"?" + rail et suspentes":""}`,why:`Écartement indicatif entre deux supports : ${E}.${a.bruit==="oui"?" Le caoutchouc des colliers isophoniques coupe la transmission des bruits d'eau.":""}`,normTitle:"Repères",
    kv:[["Écartement indicatif",E],["Support",{mur:"Béton / brique",placo:"Placo",bois:"Bois"}[a.support]],["Isolation phonique",a.bruit==="oui"?"Oui":"Non"]],
    prod:[`Colliers ${a.bruit==="oui"?"isophoniques ":""}au bon diamètre`,"Tiges filetées + chevilles adaptées au support","Rail de montage + écrous à ressort (plusieurs tubes)","Points fixes / coulissants"],
    elec:["Points fixes et coulissants pour reprendre la dilatation","Écartements indicatifs : la notice du fabricant de tube fait foi","Tubes d'eau chaude : prévoir la dilatation","Familles Téréva : rails et éléments de supportage"],notes,warns};
  },
  problems:[
   {t:"Bruit de tuyau qui claque",tags:["Bruit"],ask:["Eau chaude ?","Colliers serrés au contact ?"],causes:[["Dilatation bloquée","Claquement à la chauffe","Colliers coulissants"],["Colliers sans caoutchouc","Bruit d'écoulement","Colliers isophoniques"]],prod:["Colliers isophoniques"]}
  ]
 },
 baignoire:{
  name:"Baignoire",
  questions:[
   {id:"type",q:"Type ?",opts:[["droite","Droite (170 × 70 / 180 × 80)"],["angle","D'angle / asymétrique"],["ilot","Îlot"],["douche","Bain-douche (avec pare-bain)"]]},
   {id:"mat",q:"Matériau ?",opts:[["acryl","Acrylique"],["acier","Acier émaillé"],["fonte","Fonte"]]},
   {id:"robinet",q:"Robinetterie ?",opts:[["mural","Mitigeur mural (thermostatique)"],["gorge","Sur gorge"],["sol","Colonne au sol (îlot)"]]}
  ],
  example:{type:"droite",mat:"acryl",robinet:"mural"},
  rec(a){
   const notes=[],warns=[];
   if(a.mat==="fonte")warns.push("Fonte : 100 à 150 kg à vide ; vérifier le plancher.");
   if(a.mat==="acier")notes.push("Acier émaillé : relier à la liaison équipotentielle si la salle de bain l'exige.");
   if(a.type==="ilot")notes.push("Îlot : évacuation et alimentations au sol à prévoir avant la chape.");
   return {title:`Baignoire ${{droite:"droite",angle:"d'angle",ilot:"îlot",douche:"bain-douche"}[a.type]} ${{acryl:"acrylique",acier:"acier émaillé",fonte:"fonte"}[a.mat]}`,why:"Choix selon la place, le poids et l'entretien ; l'acrylique est léger et garde la chaleur.",normTitle:"Repères",
    kv:[["Évacuation","Ø 40 + vidage"],["Robinetterie",{mural:"Mitigeur mural",gorge:"Sur gorge",sol:"Colonne au sol"}[a.robinet]],["Volumes électriques","Volumes 0 / 1 / 2 (NF C 15-100)"]],
    prod:["Baignoire","Pieds réglables ou tablier","Vidage (manuel ou automatique) + trop-plein",a.robinet==="mural"?"Mitigeur thermostatique bain-douche":a.robinet==="sol"?"Colonne bain-douche au sol":"Mitigeur sur gorge","Siphon Ø 40","Silicone sanitaire",...(a.type==="douche"?["Pare-bain"]:[])],
    elec:["Volumes électriques de la salle de bain (NF C 15-100, partie 7-701)","Évacuation Ø 40 avec pente 1 à 3 %","Joint silicone entre baignoire et mur, sur baignoire remplie"],notes,warns};
  },
  problems:[{t:"Baignoire qui se vide lentement",tags:["Eau / fuite"],ask:["Vidage automatique ?"],causes:[["Cheveux dans le vidage","Bonde","Nettoyer la bonde, le siphon"],["Câble de vidage déréglé","Clapet qui s'ouvre peu","Régler ou changer le vidage"]],prod:["Vidage de baignoire"]}]
 },
 vasque:{
  name:"Meubles et vasques",
  questions:[
   {id:"type",q:"Type ?",opts:[["meuble","Meuble + plan vasque"],["poser","Vasque à poser"],["suspendu","Lavabo suspendu"]]},
   {id:"larg",q:"Largeur ?",opts:[["l60","60 cm"],["l80","80 cm"],["l120","120 cm (double vasque)"]]},
   {id:"robinet",q:"Robinetterie ?",opts:[["court","Mitigeur bec court"],["haut","Mitigeur rehaussé (vasque à poser)"],["mural","Mitigeur mural encastré"]]}
  ],
  example:{type:"meuble",larg:"l80",robinet:"court"},
  rec(a){
   const notes=[],warns=[];
   if(a.type==="poser"&&a.robinet==="court")warns.push("Vasque à poser : un mitigeur bec court ne passe pas au-dessus du rebord ; prendre un mitigeur rehaussé ou mural.");
   if(a.larg==="l120")notes.push("Double vasque : 2 robinetteries, 2 siphons ou un siphon double, 2 alimentations EF / EC.");
   return {title:`${{meuble:"Meuble sous vasque + plan vasque",poser:"Vasque à poser + plan",suspendu:"Lavabo suspendu"}[a.type]} ${a.larg.slice(1)} cm`,why:"Hauteur de plan ≈ 85 à 90 cm ; vérifier la place des siphons et des robinets d'arrêt dans le meuble.",normTitle:"Repères",
    kv:[["Hauteur de plan","≈ 85 à 90 cm"],["Évacuation","Ø 32 (siphon gain de place dans un meuble)"],["Robinetterie",{court:"Bec court",haut:"Rehaussé",mural:"Mural"}[a.robinet]]],
    prod:[a.type==="suspendu"?"Lavabo + fixations":"Meuble + plan vasque",a.robinet==="haut"?"Mitigeur rehaussé":a.robinet==="mural"?"Mitigeur mural + corps encastré":"Mitigeur bec court","Bonde (clic-clac ou à grille)","Siphon gain de place","Flexibles + robinets d'arrêt","Silicone sanitaire"],
    elec:["Volumes électriques : le miroir lumineux est en volume 2 ou hors volume","Évacuation Ø 32 avec siphon","Fixations adaptées au poids (meuble suspendu)"],notes,warns};
  },
  problems:[{t:"Bonde clic-clac bloquée",tags:["Ne fonctionne pas"],ask:["Vasque avec ou sans trop-plein ?"],causes:[["Mécanisme encrassé","Ne remonte plus","Nettoyer ou changer la bonde"]],prod:["Bonde clic-clac"]}]
 },
 broyeur:{
  name:"WC broyeur / sanibroyeur",
  questions:[
   {id:"usage",q:"Que raccorder ?",opts:[["wc","WC seul"],["wcl","WC + lavabo"],["sdb","Salle d'eau complète (douche, lavabo, WC)"],["cuisine","Cuisine / buanderie (eaux grises seulement)"]]},
   {id:"lieu",q:"Situation ?",opts:[["maison","Maison individuelle"],["copro","Appartement en copropriété"]]},
   {id:"deniv",q:"Refoulement ?",opts:[["d2","Jusqu'à 2 m de hauteur"],["d4","2 à 4 m"],["d5","Plus de 4 m"]]}
  ],
  example:{usage:"wcl",lieu:"maison",deniv:"d2"},
  rec(a){
   const ev=a.usage==="cuisine",notes=[],warns=[];
   if(!ev){warns.push("WC broyeur : autorisé seulement en cas d'impossibilité technique de raccorder un WC classique, selon le règlement sanitaire départemental ; certaines collectivités le refusent si le logement a déjà un WC.");if(a.lieu==="copro")warns.push("Copropriété : autorisation de l'assemblée générale avant le raccordement, sur une canalisation d'eaux-vannes ventilée.");}
   notes.push("Brancher l'électricité après l'arrivée d'eau, et sur une prise ou un circuit protégé 30 mA hors volume des projections.");
   return {title:ev?`Pompe de relevage eaux grises (sans broyage)`:`Broyeur ${a.usage==="sdb"?"multi-entrées salle d'eau":a.usage==="wcl"?"WC + lavabo":"WC"}${a.deniv==="d5"?" à forte hauteur de refoulement":""}`,why:ev?"Pour les eaux sans matières (évier, lave-linge) : une pompe de relevage suffit, sans broyeur.":"Broie et refoule les eaux-vannes quand l'évacuation gravitaire est impossible.",normTitle:"Règles",
    kv:[["Refoulement",{d2:"≤ 2 m",d4:"2 à 4 m",d5:"> 4 m"}[a.deniv]],["Évacuation","Ø 22 à 40 selon modèle, sans contre-pente"],["Autorisation",ev?"Non (eaux grises)":"Règlement sanitaire départemental"]],
    prod:[ev?"Pompe de relevage eaux grises":"Broyeur adapté (entrées et hauteur)",...(ev?[]:["Cuvette adaptée au broyeur"]),"Tube PVC Ø 32 / 40 + colle","Clapet anti-retour (souvent intégré)","Produit détartrant pour broyeur"],
    elec:["Utiliser uniquement si l'écoulement par gravité est impossible","Raccordement sur canalisation d'eaux-vannes de diamètre suffisant et ventilée (jamais sur les eaux pluviales)","Refoulement : d'abord vertical, puis horizontal avec pente","Copropriété : autorisation de l'assemblée générale"],notes,warns};
  },
  problems:[{t:"Broyeur qui tourne sans arrêt",tags:["Ne fonctionne pas","Bruit"],ask:["Fuite de chasse d'eau ?"],causes:[["Chasse qui fuit","L'eau coule dans la cuvette","Changer le joint de chasse"],["Membrane / pressostat entartré","Calcaire","Détartrer, changer le pressostat"]],prod:["Détartrant broyeur","Kit pressostat"]},
   {t:"Odeurs",tags:["Performance"],ask:["Ventilation présente ?"],causes:[["Pas d'évent","Odeurs à l'arrêt","Raccorder l'évent / filtre à charbon"]],prod:["Filtre à charbon"]}]
 },
 detection:{
  name:"Robinetterie à détection",
  questions:[
   {id:"lieu",q:"Lieu ?",opts:[["prive","Logement"],["public","ERP / sanitaires publics"]]},
   {id:"alim",q:"Alimentation ?",opts:[["pile","Pile"],["secteur","Secteur (transformateur)"]]},
   {id:"eau",q:"Eau ?",opts:[["ef","Eau froide seule"],["mitige","Eau mitigée"]]}
  ],
  example:{lieu:"public",alim:"secteur",eau:"mitige"},
  rec(a){
   const notes=[];if(a.lieu==="public")notes.push("ERP : programme de rinçage anti-légionelle (chasse hygiénique) conseillé sur les points peu utilisés.");
   return {title:`Robinet électronique à détection infrarouge ${a.alim==="pile"?"sur pile":"sur secteur"}`,why:"Sans contact : hygiène et économies d'eau (arrêt automatique).",normTitle:"Repères",
    kv:[["Alimentation",a.alim==="pile"?"Pile lithium (plusieurs années)":"Transformateur 230 V / TBTS"],["Eau",a.eau==="ef"?"Froide":"Mitigée (mitigeur thermostatique en amont)"],["Usage",a.lieu==="public"?"ERP":"Logement"]],
    prod:["Robinet électronique infrarouge",a.eau==="mitige"?"Mitigeur thermostatique sous lavabo":"Flexible eau froide",a.alim==="pile"?"Pile de rechange":"Transformateur + boîte de connexion","Filtre / électrovanne de rechange"],
    elec:["Électrovanne protégée par un filtre en amont","Transformateur hors volume des projections","Réglage de la portée du capteur à la pose"],notes,warns:[]};
  },
  problems:[{t:"Ne coule plus",tags:["Ne fonctionne pas"],ask:["Voyant clignote ?"],causes:[["Pile usée","Voyant rouge","Changer la pile"],["Filtre d'électrovanne bouché","Calcaire","Nettoyer le filtre"]],prod:["Pile","Électrovanne"]}]
 },
 pmr:{
  name:"Salle de bain accessible (PMR)",
  questions:[
   {id:"projet",q:"Projet ?",opts:[["douche","Remplacer la baignoire par une douche de plain-pied"],["wc","Rendre le WC accessible"],["complet","Salle de bain complète"]]},
   {id:"pers",q:"Personne concernée ?",opts:[["senior","Personne âgée autonome"],["fauteuil","Personne en fauteuil roulant"]]},
   {id:"aide",q:"Aide envisagée ?",opts:[["mpa","MaPrimeAdapt'"],["aucune","Aucune / autre"]]}
  ],
  example:{projet:"douche",pers:"senior",aide:"mpa"},
  rec(a){
   const f=a.pers==="fauteuil",notes=[],warns=[];
   if(a.aide==="mpa"){notes.push("MaPrimeAdapt' (Anah) : 50 % ou 70 % des travaux selon les revenus, plafond 22 000 € HT de travaux ; pour les personnes de 70 ans et plus, ou de 60 à 69 ans en perte d'autonomie, ou en situation de handicap, sous conditions de ressources.");warns.push("MaPrimeAdapt' : dossier à déposer avant de commencer les travaux, avec accompagnement (AMO) obligatoire ; faire réaliser par un professionnel.");}
   const P={douche:["Receveur extra-plat ou douche à l'italienne","Siège de douche rabattable","Barre d'appui (horizontale + verticale)","Mitigeur thermostatique (butée 38 °C)","Barre de douche / douchette à portée","Revêtement antidérapant"],wc:["Cuvette rehaussée ou suspendue à 46–50 cm","Barre d'appui relevable","Abattant adapté","Plaque de commande accessible"],complet:["Douche de plain-pied","Lavabo PMR (dégagement sous la vasque)","WC rehaussé + barres d'appui","Mitigeurs à levier long / thermostatique","Siège de douche + barres"]}[a.projet];
   return {title:{douche:"Douche de plain-pied sécurisée",wc:"WC accessible",complet:"Salle de bain adaptée"}[a.projet]+(f?" (fauteuil roulant)":""),why:f?"En fauteuil : prévoir un espace de manœuvre (cercle de 1,50 m) et un passage de porte large.":"Supprimer les ressauts, ajouter des appuis et limiter la température : les trois clés contre la chute et la brûlure.",normTitle:"Repères",
    kv:[["Ressaut de douche","Aucun (plain-pied)"],["Hauteur WC","≈ 46 à 50 cm"],["Eau chaude","Thermostatique, butée 38 °C"],["Aide",a.aide==="mpa"?"MaPrimeAdapt' (50 / 70 %)":"—"]],prod:P,
    elec:["Barres d'appui fixées dans un support porteur (pas dans du placo seul)","Sol antidérapant","Mitigeur thermostatique contre les brûlures","Espace de manœuvre Ø 1,50 m en fauteuil"],notes,warns};
  },
  problems:[{t:"Barre d'appui qui bouge",tags:["Performance"],ask:["Fixée dans du placo ?"],causes:[["Support trop faible","Cloison creuse","Renfort ou chevilles à bascule adaptées"]],prod:["Chevilles à bascule","Barre d'appui"]}]
 },
 exapiece:{
  name:"Identifier une pièce (Exapièce)",
  questions:[
   {id:"app",q:"Appareil ?",opts:[["chauff","Chaudière, brûleur, PAC, aérotherme"],["clim","Climatisation"],["sani","Robinet, WC, douche, mécanisme"]]},
   {id:"info",q:"Ce que le client a ?",opts:[["plaque","La plaque signalétique / référence"],["photo","Une photo de la pièce"],["rien","Rien de précis"]]}
  ],
  example:{app:"chauff",info:"plaque"},
  rec(a){
   const rien=a.info==="rien";
   return {title:rien?"Collecter les informations avant de chercher":"Identifier la pièce avec Exapièce",why:"Exapièce est le service gratuit de Téréva pour trouver, identifier et commander les pièces détachées de chauffage, de climatisation et de sanitaire.",normTitle:"Méthode",
    kv:[["Contact","Téléphone (touche 3), WhatsApp, e-mail ou formulaire"],["Réponse","Sous 24 h ouvrées (e-mail / formulaire)"],["Couverture",{chauff:"Chaudières, brûleurs, PAC, aérothermes",clim:"Climatiseurs, PAC, composants, cartes",sani:"Robinets, WC, douches, mécanismes"}[a.app]]],
    prod:["Relever marque, modèle et numéro de série (plaque signalétique)","Photo de la pièce et de son emplacement","Vue éclatée de la notice si disponible","Ancienne pièce apportée au comptoir"],
    elec:["Ne jamais commander une carte électronique sans la référence exacte","Joints neufs à chaque remplacement","Fluide frigorigène et gaz : intervention d'un professionnel habilité"],notes:[rien?"Sans référence : demander une photo de la plaque signalétique (souvent derrière la façade ou sur le côté) avant toute recherche.":"Envoyer plaque et photos ensemble : c'est ce qui permet l'identification la plus rapide."],warns:[]};
  },
  problems:[{t:"Pièce introuvable",tags:["Ne fonctionne pas"],ask:["Appareil ancien ?"],causes:[["Référence obsolète","Plus fabriquée","Exapièce : pièce de remplacement équivalente"]],prod:[]}]
 }
});
Object.assign(KITS,{
 chaudiere:a=>({kit:{t:"Remplacement de chaudière",inc:["Générateur","Fumisterie","Hydraulique","Régulation"]},groups:[["Générateur",[["Chaudière choisie","1","N"],["Kit ventouse / tubage",a.energie==="elec"?"—":"1",a.energie==="elec"?"O":"N"],["Évacuation des condensats + siphon",a.energie==="gaz"?"1":"—",a.energie==="gaz"?"N":"O"]]],["Hydraulique",[["Pot à boues magnétique","1","C"],["Produit de désembouage + inhibiteur","1","C"],["Vase d'expansion (si non intégré)","1","O"],["Disconnecteur de remplissage","1","N"]]],["Régulation",[["Thermostat d'ambiance programmable","1","C"],["Sonde extérieure","1","O"]]]]}),
 radeau:a=>({kit:{t:"Radiateur prêt à poser",inc:["Radiateur","Robinetterie","Fixation"]},groups:[["Radiateur",[["Radiateur","1","N"],["Consoles de fixation","1 jeu","N"]]],["Robinetterie",[["Robinet thermostatique","1","N"],["Té de réglage","1","N"],["Purgeur","1","C"]]]]}),
 chaufferie:a=>({kit:{t:"Lot chaufferie",inc:["Organe principal","Sécurité","Raccords"]},groups:[["Matériel",[["Équipement choisi","1","N"],["Raccords union + joints","1 lot","N"]]],["Sécurité",[["Soupape 3 bar","1","C"],["Purgeur automatique","1","C"],["Manomètre","1","O"]]]]}),
 piscine:a=>({kit:{t:"Lot piscine",inc:["Équipement","Raccordement","Contrôle"]},groups:[["Équipement",[["Équipement choisi","1","N"],["Tube PVC pression + raccords + colle","1 lot","N"]]],["Contrôle",[["Trousse d'analyse","1","C"],["Coffret électrique piscine 30 mA","1",a.besoin==="filtration"?"N":"O"]]]]}),
 supportage:a=>({kit:{t:"Lot supportage",inc:["Colliers","Fixations"]},groups:[["Supports",[["Colliers au bon diamètre","selon longueur","N"],["Rail + écrous à ressort","selon besoin","O"]]],["Fixation",[["Tiges filetées + chevilles","selon besoin","N"]]]]}),
 baignoire:a=>({kit:{t:"Baignoire équipée",inc:["Baignoire","Vidage","Robinetterie"]},groups:[["Baignoire",[["Baignoire","1","N"],["Vidage + trop-plein","1","N"],["Siphon Ø 40","1","N"]]],["Finition",[["Robinetterie","1","N"],["Silicone sanitaire","1","N"],["Tablier",a.type==="ilot"?"—":"1","O"]]]]}),
 vasque:a=>({kit:{t:"Ensemble vasque équipé",inc:["Meuble / vasque","Robinetterie","Raccordement"]},groups:[["Ensemble",[["Meuble / vasque","1","N"],["Mitigeur","1","N"],["Bonde","1","N"]]],["Raccordement",[["Siphon gain de place","1","N"],["Flexibles + robinets d'arrêt","2","N"],["Silicone","1","C"]]]]}),
 broyeur:a=>({kit:{t:"Broyeur prêt à raccorder",inc:["Broyeur","Évacuation","Entretien"]},groups:[["Broyeur",[["Broyeur / pompe","1","N"],["Tube PVC + colle","1 lot","N"]]],["Entretien",[["Détartrant broyeur","1","C"]]]]}),
 detection:a=>({kit:{t:"Robinet à détection équipé",inc:["Robinet","Alimentation","Eau"]},groups:[["Robinet",[["Robinet électronique","1","N"],[a.alim==="pile"?"Pile":"Transformateur","1","N"],["Mitigeur thermostatique sous lavabo",a.eau==="mitige"?"1":"—",a.eau==="mitige"?"N":"O"]]]]}),
 pmr:a=>({kit:{t:"Pack salle de bain accessible",inc:["Appuis","Sécurité","Équipement"]},groups:[["Appuis",[["Barres d'appui","2 à 3","N"],["Siège de douche rabattable",a.projet==="wc"?"—":"1",a.projet==="wc"?"O":"C"]]],["Sécurité",[["Mitigeur thermostatique","1","N"],["Revêtement antidérapant","selon surface","C"]]]]}),
 exapiece:a=>({kit:{t:"Remplacement de pièce",inc:["Pièce","Joints"]},groups:[["Pièce",[["Pièce identifiée","1","N"],["Joints neufs","1 lot","N"]]]]})
});
Object.assign(META,{
 chaudiere:{i:"flame",sub:"Gaz condensation · Granulés · Électrique",key:"Fioul seul interdit depuis 07/2022",norm:"RE2020 · décret 2022-8",specs:[["Neuf","Gaz / fioul exclus (RE2020)"],["Existant","Gaz → gaz autorisé"],["Fioul seul","Interdit depuis 07/2022"],["Entretien","Annuel obligatoire"]]},
 radeau:{i:"rad",sub:"Acier · Alu · Fonte · Sèche-serviettes",key:"Puissance au bon régime",norm:"NF EN 442",specs:[["Chaudière","≈ 80 W/m²"],["PAC (45/35)","≈ 100 W/m²"],["Réglage","Robinet thermostatique"],["Équilibrage","Té de réglage"]]},
 chaufferie:{i:"cog",sub:"Vase · Tampon · Pot à boues · Circulateur",key:"Vase ≈ 10 % du volume",norm:"NF EN 1717 (remplissage)",specs:[["Soupape","3 bar"],["Pression à froid","1 à 1,5 bar"],["Remplissage","Disconnecteur"],["Boues","Pot magnétique au retour"]]},
 piscine:{i:"waves",sub:"Filtration · Traitement · Chauffage · Robot",key:"Recyclage en ≈ 4 h",norm:"NF C 15-100 7-702",specs:[["pH","7,0 à 7,4"],["Filtration","T° ÷ 2 h / jour"],["Électricité","30 mA · TBTS"],["Sécurité","Dispositif obligatoire"]]},
 supportage:{i:"anchor",sub:"Colliers · Rails · Tiges filetées",key:"Points fixes et coulissants",norm:"NF DTU 60.1 · notices",specs:[["Cuivre","≈ 1,2–1,5 m"],["Multicouche","≈ 0,8–1 m"],["PVC Ø 32–50","≈ 0,5–0,8 m"],["Bruit","Colliers isophoniques"]]},
 baignoire:{i:"drop",sub:"Droite · Angle · Îlot · Bain-douche",key:"Volumes électriques 0 / 1 / 2",norm:"NF C 15-100 7-701",specs:[["Évacuation","Ø 40"],["Formats","170×70 · 180×80"],["Fonte","100–150 kg"],["Joint","Silicone, bain rempli"]]},
 vasque:{i:"faucet",sub:"Meubles · Vasques · Plans",key:"Plan à 85–90 cm",norm:"NF C 15-100 7-701",specs:[["Hauteur","85 à 90 cm"],["Évacuation","Ø 32"],["Vasque à poser","Mitigeur rehaussé"],["Double vasque","2 alimentations"]]},
 broyeur:{i:"toilet",sub:"WC · Salle d'eau · Relevage",key:"Seulement si gravité impossible",norm:"Règlement sanitaire départemental",specs:[["WC broyeur","Si impossibilité technique"],["Copropriété","Accord de l'AG"],["Raccordement","Eaux-vannes ventilées"],["Eaux grises","Pompe de relevage"]]},
 detection:{i:"spark",sub:"Infrarouge · Pile · Secteur",key:"Filtre avant l'électrovanne",norm:"Notice fabricant",specs:[["Alimentation","Pile ou secteur"],["Économie","Arrêt automatique"],["ERP","Rinçage hygiénique"],["Entretien","Filtre d'électrovanne"]]},
 pmr:{i:"grip",sub:"Plain-pied · Barres · WC rehaussé",key:"MaPrimeAdapt' 50 / 70 %",norm:"Anah · accessibilité",specs:[["Douche","Sans ressaut"],["WC","46 à 50 cm"],["Eau chaude","Butée 38 °C"],["Aide","Plafond 22 000 € HT"]]},
 exapiece:{i:"puzzle",sub:"Chauffage · Clim · Sanitaire",key:"Plaque + photo = pièce trouvée",norm:"Service Téréva",specs:[["Service","Gratuit"],["Réponse","24 h ouvrées"],["Contact","Tél. touche 3 · WhatsApp · e-mail"],["Infos","Référence, photos, vue éclatée"]]}
});
/* ======================= PORTAILS ET MOTORISATION ======================= */
Object.assign(CATS,{portail:{
 name:"Portails et motorisation",
 questions:[
  {id:"type",q:"Type de portail ?",opts:[["coul","Coulissant (crémaillère)"],["bat","Battant (2 vantaux)"]]},
  {id:"poids",q:"Poids du portail (ou d'un vantail) ?",hint:"Alu ≈ 100–250 kg, acier ou bois plein ≈ 300–800 kg.",opts:[["p300","< 300 kg"],["p500","300 à 500 kg"],["p800","500 à 800 kg"],["p1000","> 800 kg"]]},
  {id:"long",q:"Largeur de passage ?",opts:[["l3","≈ 3 m"],["l4","≈ 4 m"],["l5","5 m et plus"]]},
  {id:"pilier",q:"Piliers (battant) ?",show:a=>a.type==="bat",opts:[["large","Larges / gonds décalés (> 15 cm)"],["etroit","Étroits / gonds dans l'axe"],["cache","Moteur invisible souhaité"]]},
  {id:"usage",q:"Usage ?",opts:[["prive","Maison individuelle"],["collectif","Collectif / copropriété / pro"]]},
  {id:"alim",q:"Alimentation ?",opts:[["secteur","Secteur 230 V"],["solaire","Kit solaire (pas de câble possible)"]]},
  {id:"acces",q:"Commandes ?",opts:[["telec","Télécommandes"],["clavier","Télécommandes + clavier à code"],["interphone","Visiophone / interphone"],["appli","Pilotage smartphone"]]}
 ],
 example:{type:"coul",poids:"p300",long:"l4",pilier:"large",usage:"prive",alim:"secteur",acces:"telec"},
 rec(a){
  const P={p300:300,p500:500,p800:800,p1000:1200}[a.poids],Lm={l3:3,l4:4,l5:5}[a.long],coul=a.type==="coul",coll=a.usage==="collectif",notes=[],warns=[];
  let title,why,prod;
  if(coul){
   const mot=[400,600,800,1000,1500,2000].find(x=>x>=P*1.2)||2000,acier=P>400||coll,cr=Math.ceil(Lm+0.5);
   title=`Moteur coulissant ${mot} kg + crémaillère ${acier?"acier galvanisé":"nylon à âme acier"} module 4 (${cr} m)`;
   why=`Moteur choisi avec ≈ 20 % de marge sur le poids ; la crémaillère couvre la largeur de passage + ≈ 0,5 m de débattement.`;
   prod=[`Motorisation coulissante ${mot} kg${coll?" usage intensif":""}`,`Crémaillère ${acier?"acier galvanisé":"nylon renforcé acier"} module 4 — ${cr} m`,"Plaque de fondation + tiges de scellement","Butées de fin de course (fins de course magnétiques ou mécaniques)"];
   notes.push("Jeu de ≈ 2 mm entre le pignon et la crémaillère sur toute la course : la crémaillère ne doit jamais porter le poids du portail.");
   notes.push("Module de la crémaillère = module du pignon du moteur (module 4 en résidentiel, 6 en industriel).");
   if(P>400&&!acier)notes.push("Au-delà de ≈ 400 kg, préférer la crémaillère acier.");
  }else{
   const k=a.pilier==="cache"?"enterrés":a.pilier==="etroit"?"à vérins":"à bras articulés";
   title=`Motorisation battant ${k} — 2 moteurs`;
   why=a.pilier==="cache"?"Moteurs enterrés sous les gonds : invisibles, mais caisson étanche et drainage obligatoires.":a.pilier==="etroit"?"Vérins : poussée dans l'axe, adaptés aux piliers étroits (respecter les cotes A et B de la notice).":"Bras articulés : se fixent sur des piliers larges ou quand les gonds sont décalés.";
   prod=[`Kit 2 moteurs ${k} (vantail ≤ ${P} kg, ≤ ${(Lm/2).toFixed(1)} m)`,"Butées au sol (ouverture et fermeture)","Électroserrure (vantaux > 2 m ou vent)"];
   notes.push("Le vantail doit tourner librement à la main avant motorisation ; pas de point dur.");
  }
  prod.push("Feu clignotant (avec antenne)","Photocellules"+(coll?" (2 jeux : intérieur et extérieur)":""),a.acces==="clavier"?"Clavier à code radio":a.acces==="interphone"?"Visiophone avec commande de portail":a.acces==="appli"?"Passerelle / module connecté":"Télécommandes supplémentaires",a.alim==="solaire"?"Kit solaire (panneau + batterie)":"Batterie de secours (option)");
  if(a.alim==="secteur")prod.push("Câble U-1000 R2V 3G2,5 sous gaine TPC rouge + grillage avertisseur","Circuit dédié protégé par différentiel 30 mA");
  if(a.alim==="solaire")notes.push("Solaire : nombre de cycles par jour limité ; vérifier l'ensoleillement et le moteur 24 V compatible.");
  warns.push("Sécurité (NF EN 12453) : feu clignotant, détection d'obstacle et photocellules ; ne jamais les supprimer, même à la demande du client.");
  if(coll)warns.push("Collectif : réglementation des portes automatiques (décret 90-567) : 2 jeux de photocellules, éclairage de la zone, contrat d'entretien avec au moins 2 visites par an.");
  warns.push("Portail en pente : motorisation déconseillée ou impossible selon la notice.");
  return {title,why,normTitle:"Règles et repères",
   kv:[["Type",coul?"Coulissant à crémaillère":"Battant 2 vantaux"],["Poids",`≈ ${P} kg${coul?"":" par vantail"}`],["Passage",`≈ ${Lm} m`],["Alimentation",a.alim==="solaire"?"Solaire 24 V":"230 V, circuit dédié 30 mA"]],
   prod,elec:["NF EN 12453 / NF EN 13241 : sécurité des portails motorisés","Câble enterré sous gaine rouge, grillage avertisseur au-dessus","Débrayage manuel accessible en cas de coupure","Collectif : décret 90-567, 2 visites d'entretien par an"],notes,warns};
 },
 problems:[
  {t:"Le portail coulissant force ou s'arrête en course",tags:["Ne fonctionne pas","Bruit"],ask:["Bruit au pignon ?","Crémaillère qui frotte ?"],causes:[["Pas de jeu pignon / crémaillère","Crémaillère qui appuie sur le pignon","Régler 2 mm sur toute la course (trous oblongs)"],["Rail encrassé, galets usés","Point dur à la main","Nettoyer le rail, changer les galets"],["Force moteur trop basse","Arrêt sans obstacle","Régler la force / refaire l'apprentissage"]],prod:["Crémaillère","Galets de roulement"]},
  {t:"Le portail ne se ferme plus (s'ouvre seulement)",tags:["Ne fonctionne pas"],ask:["Feu de la cellule allumé ?"],causes:[["Photocellules masquées ou désalignées","Voyant cellule","Nettoyer, réaligner"],["Cellules sans alimentation","Pas de voyant","Vérifier le câblage"]],prod:["Photocellules"]},
  {t:"Télécommande sans effet",tags:["Ne fonctionne pas"],ask:["Voyant de la télécommande ?","Les autres fonctionnent ?"],causes:[["Pile usée","Voyant faible","Changer la pile"],["Télécommande non appairée","Neuve ou réinitialisée","Refaire l'apprentissage"],["Fréquence / protocole incompatible","Autre marque","Télécommande compatible"]],prod:["Télécommande compatible","Pile"]},
  {t:"Coupure de courant : portail bloqué",tags:["Ne fonctionne pas"],ask:["Clé de débrayage disponible ?"],causes:[["Moteur sans batterie","Panne secteur","Débrayer à la clé et manœuvrer à la main ; batterie de secours en option"]],prod:["Batterie de secours"]}
 ]
}});
Object.assign(KITS,{portail:a=>{const coul=a.type==="coul";return {kit:{t:coul?"Kit motorisation coulissante":"Kit motorisation battante",inc:["Moteur","Sécurité","Commandes","Raccordement"]},groups:[
 ["Motorisation",[[coul?"Moteur coulissant":"2 moteurs battants","1","N"],[coul?"Crémaillère module 4":"Butées au sol",coul?"longueur":"1 jeu","N"],[coul?"Plaque de fondation":"Électroserrure","1",coul?"N":"C"]]],
 ["Sécurité",[["Feu clignotant","1","N"],["Photocellules",a.usage==="collectif"?"2 jeux":"1 jeu","N"],["Éclairage de zone",a.usage==="collectif"?"1":"—",a.usage==="collectif"?"N":"O"]]],
 ["Commandes",[["Télécommandes","2 et plus","N"],["Clavier à code / visiophone","1","O"],["Module connecté","1","O"]]],
 ["Raccordement",[[a.alim==="solaire"?"Kit solaire":"Câble U-1000 R2V 3G2,5 + gaine TPC rouge",a.alim==="solaire"?"1":"longueur","N"],["Grillage avertisseur",a.alim==="solaire"?"—":"longueur",a.alim==="solaire"?"O":"N"],["Batterie de secours","1","C"]]]]};}});
Object.assign(META,{portail:{i:"move",sub:"Coulissant crémaillère · Battant · Sécurité",key:"Jeu pignon / crémaillère ≈ 2 mm",norm:"NF EN 12453 · NF EN 13241",specs:[["Crémaillère","Module 4 (résidentiel)"],["Nylon âme acier","≈ ≤ 400 kg"],["Acier galvanisé","Portails lourds"],["Sécurité","Feu + cellules"]]}});
(()=>{const s=CATALOG.find(c=>c.id==="connect");if(s&&!s.subs.includes("portail"))s.subs.push("portail");})();
EP_CATS();
(()=>{const add=(fam,after,keys)=>{const s=CATALOG.find(c=>c.id===fam).subs;let i=after?s.indexOf(after):-1;i=i<0?s.length:i+1;s.splice(i,0,...keys);};
 add("ccv","plancher",["chaudiere","radeau","chaufferie"]);add("plomberie","etancheite",["supportage","piscine"]);add("sanitaire","douche",["baignoire","vasque","broyeur","detection","pmr"]);add("pieces",null,["exapiece"]);})();

/* ======================= CÂBLES VDI : COAXIAL, CAT 5e / 6 / 6a, GRADE 2 / 3 ======================= */
Object.assign(CATS,{vdi:{
 name:"Câbles VDI (RJ45 et coaxial)",
 questions:[
  {id:"usage",q:"Pour transporter quoi ?",opts:[["rj","Internet / réseau (prises RJ45)"],["tvrj","Réseau + TV sur les prises RJ45"],["coax","TV antenne ou satellite (prise coaxiale)"]]},
  {id:"logement",q:"Logement ?",opts:[["neuf","Neuf / rénovation totale"],["renov","Ajout ou remplacement dans l'existant"]]},
  {id:"debit",q:"Débit souhaité ?",show:a=>a.usage!=="coax",opts:[["g1","1 Gbit/s (box, TV, PC)"],["g10","10 Gbit/s (NAS, télétravail, fibre multi-gigabit)"]]},
  {id:"tvsrc",q:"Source TV ?",show:a=>a.usage!=="rj",opts:[["tnt","TNT (antenne râteau)"],["sat","Satellite (parabole)"]]},
  {id:"long",q:"Longueur de la plus grande liaison ?",opts:[["l20","< 20 m"],["l50","20 à 50 m"],["l90","50 à 90 m"],["l100","> 90 m"]]},
  {id:"pose",q:"Pose ?",opts:[["gaine","Sous gaine dans les murs"],["moulure","En goulotte / moulure apparente"],["ext","Extérieur / enterré (dépendance)"]]}
 ],
 example:{usage:"tvrj",logement:"neuf",debit:"g1",tvsrc:"tnt",long:"l20",pose:"gaine"},
 rec(a){
  const notes=[],warns=[];
  if(a.usage==="coax"){
   const sat=a.tvsrc==="sat";
   if(a.long==="l90"||a.long==="l100")warns.push("Au-delà de 50 m en coaxial, les pertes sont fortes : amplificateur ou câble à faibles pertes.");
   if(a.pose==="ext")notes.push("Extérieur : gaine anti-UV ou câble à gaine PE noire, connecteurs étanches avec capuchon.");
   notes.push("Connecteurs F à visser ou à compression, tresse repliée sans toucher l'âme centrale.");
   return {title:`Câble coaxial 75 Ω ${sat?"classe A, 17 VATC":"17 VATC (ou 19 VATC)"} + prises TV`,why:`${sat?"Le satellite monte jusqu'à 2,15 GHz : il faut un coaxial double blindage de classe A.":"La TNT passe sur un coaxial 75 Ω standard ; un câble classe A double blindage résiste mieux aux parasites (4G / 5G)."}`,normTitle:"Repères",
    kv:[["Impédance","75 Ω (TV)"],["Référence courante","17 VATC · Ø ≈ 6,8 mm"],["Blindage","Feuillard + tresse (double)"],["Connecteurs","F (à visser / compression)"]],
    prod:["Câble coaxial 75 Ω 17 VATC classe A","Connecteurs F + capuchons","Prise TV / SAT (R-TV-SAT)",sat?"Multiswitch ou LNB multi-sorties (plusieurs postes)":"Répartiteur TV (plusieurs postes)",a.long==="l90"||a.long==="l100"?"Amplificateur TV":"Pince à dénuder coaxial"],
    elec:["Coaxial : 75 Ω, à ne pas confondre avec le 50 Ω (radio, Wi-Fi)","Rayon de courbure ≥ 10 fois le diamètre, pas d'écrasement par les colliers","Courants faibles dans des gaines séparées des câbles 230 V","En neuf, le coffret de communication est obligatoire (Grade 2TV ou 3TV)"],notes,warns};
  }
  const g3=a.debit==="g10"||(a.usage==="tvrj"&&a.tvsrc==="sat");
  const cat=g3?"6a":"6",grade=g3?"Grade 3TV":"Grade 2TV",shield=g3?"F/FTP ou S/FTP":"F/UTP";
  if(a.long==="l100")warns.push("Au-delà de 90 m de câble fixe (+ 10 m de cordons), l'Ethernet ne garantit plus le débit : switch intermédiaire ou fibre.");
  if(a.logement==="renov")notes.push("En rénovation, un câble cat. 6 se passe souvent dans les anciennes gaines téléphone ; garder une ligne par prise (pas de dérivation).");
  if(a.usage==="tvrj")notes.push(`TV sur RJ45 : module ou répartiteur TV dans le coffret, et cordon RJ45 / coaxial côté téléviseur.${a.tvsrc==="sat"?" Le satellite impose le Grade 3TV.":""}`);
  if(a.pose==="ext")warns.push("Extérieur : câble spécial extérieur (gaine PE) dans un fourreau ; pour une dépendance éloignée, la fibre évite les problèmes de terre et de foudre.");
  notes.push("Cat. 5e : encore vendu, mais insuffisant pour un Grade 2TV en neuf ; à réserver au dépannage d'un existant.");
  return {title:`Câble catégorie ${cat} ${shield} — ${grade}`,why:`${grade} : ${g3?"10 Gbit/s et TV jusqu'à la bande satellite":"1 Gbit/s et TV TNT sur les prises RJ45"}, avec un câble en étoile (une ligne par prise depuis le coffret).`,normTitle:"Repères",
   kv:[["Grade",grade],["Catégorie",`Cat. ${cat}`],["Blindage",shield],["Longueur max",a.long==="l100"?"Dépassée : > 90 m":"90 m + 10 m de cordons"]],
   prod:[`Câble cat. ${cat} ${shield} (${grade})`,`Prises RJ45 cat. ${cat} blindées`,`Cordons de brassage cat. ${cat}`,"Testeur de câble RJ45",a.usage==="tvrj"?"Module TV pour coffret + cordons adaptateurs RJ45 / TV":"Switch Gigabit si plus de prises que de ports sur la box"],
   elec:["Grade 2TV : câble cat. 6, 1 Gbit/s, TV TNT sur RJ45","Grade 3TV : câble cat. 6a, 10 Gbit/s, TV TNT et satellite sur RJ45","Câblage en étoile depuis le coffret, une ligne par prise","Même code couleur aux deux bouts (T568A ou T568B), blindage relié de bout en bout","Gaines séparées des câbles 230 V"],notes,warns};
 },
 problems:[
  {t:"Débit limité à 100 Mbit/s",tags:["Performance"],ask:["Câble cat. 5 ou 5e ancien ?","Toutes les paires raccordées ?"],causes:[["Une paire coupée ou mal sertie","Testeur : paires 4-5 / 7-8 absentes","Refaire la prise ou le connecteur"],["Ancien câble téléphone ou cat. 5","Inscription sur la gaine","Remplacer par du cat. 6"],["Switch ou port limité","Voyants du switch","Switch Gigabit"]],prod:["Testeur RJ45","Prises RJ45 cat. 6"]},
  {t:"Image TV qui pixelise",tags:["Performance"],ask:["Coaxial ancien ou simple blindage ?","Connecteurs serrés ?"],causes:[["Connecteur F mal monté (tresse sur l'âme)","Démonter le connecteur","Refaire avec un connecteur à compression"],["Câble non blindé perturbé par la 4G / 5G","Câble ancien","Coaxial classe A + filtre LTE"],["Trop de répartiteurs, signal trop faible","Nombre de sorties","Amplificateur ou multiswitch"]],prod:["Connecteurs F","Coaxial 17 VATC classe A","Filtre LTE / 5G"]},
  {t:"Prise RJ45 morte",tags:["Ne fonctionne pas"],ask:["Brassée dans le coffret ?","Les deux bouts dans le même code couleur ?"],causes:[["Pas de cordon de brassage","Port du coffret vide","Cordon RJ45 entre la sortie et la box"],["T568A d'un côté, T568B de l'autre","Testeur : paires croisées","Refaire un côté dans le même code"]],prod:["Cordons de brassage","Testeur RJ45"]}
 ]
}});
Object.assign(KITS,{vdi:a=>{const coax=a.usage==="coax",g3=a.debit==="g10"||(a.usage==="tvrj"&&a.tvsrc==="sat");
 return {kit:{t:coax?"Lot câblage TV coaxial":`Lot câblage ${g3?"Grade 3TV":"Grade 2TV"}`,inc:["Câble","Prises","Connectique"]},groups:coax?[
  ["Câble et connecteurs",[["Câble coaxial 17 VATC classe A","longueur","N"],["Connecteurs F + capuchons","2 par liaison","N"],["Prise TV / SAT","1 par poste","N"]]],
  ["Distribution",[["Répartiteur ou multiswitch","1","C"],["Amplificateur TV",a.long==="l90"||a.long==="l100"?"1":"—",a.long==="l90"||a.long==="l100"?"C":"O"],["Pince à dénuder coaxial","1","C"]]]]:[
  ["Câble et prises",[[`Câble cat. ${g3?"6a F/FTP":"6 F/UTP"}`,"longueur","N"],[`Prises RJ45 cat. ${g3?"6a":"6"} blindées`,"1 par point","N"],["Cordons de brassage","1 par prise","N"]]],
  ["Outillage et compléments",[["Testeur de câble RJ45","1","C"],["Gaine ICTA dédiée courants faibles","longueur","C"],["Module TV pour coffret",a.usage==="tvrj"?"1":"—",a.usage==="tvrj"?"N":"O"]]]]};}});
Object.assign(META,{vdi:{i:"cable",sub:"Cat. 5e · 6 · 6a · Coaxial · Grade 2 / 3",key:"Grade 2TV = cat. 6 minimum",norm:"NF C 15-100 · NF EN 50173",specs:[["Cat. 5e","1 Gbit/s · 100 MHz"],["Cat. 6 (Grade 2TV)","1 Gbit/s · 250 MHz"],["Cat. 6a (Grade 3TV)","10 Gbit/s · 500 MHz"],["Coaxial TV","75 Ω · 17 VATC"]]}});
(()=>{const s=CATALOG.find(c=>c.id==="elec").subs,i=s.indexOf("com");s.splice(i<0?s.length:i+1,0,"vdi");})();



/* ======================= FICHES MÉTIER COMPLÉMENTAIRES (alignées sur les rayons Téréva) =======================
   Électricité : salle de bain, mise à la terre, détecteurs de fumée, alarme, interphone / visiophone.
   Sanitaire : évier et cuisine. Plomberie : cuivre et brasure, pompe de relevage.
   Chauffage : chauffe-eau solaire. */
Object.assign(CATS,{
sdbelec:{
 name:"Électricité de salle de bain",
 questions:[
  {id:"piece",q:"Équipement de la pièce d'eau ?",opts:[["bain","Baignoire"],["receveur","Douche avec receveur"],["italienne","Douche à l'italienne (sans receveur)"]]},
  {id:"app",q:"Que faut-il installer ?",opts:[["ecl","Éclairage (plafonnier, spots, miroir)"],["prise","Prise de courant"],["ssv","Sèche-serviettes / chauffage"],["ce","Chauffe-eau"],["vmc","Extracteur / bouche VMC"]]},
  {id:"vol",q:"Où, par rapport à la douche ou à la baignoire ?",opts:[["v0","Dans le bac (volume 0)"],["v1","Au-dessus du bac, jusqu'à 2,25 m (volume 1)"],["v2","À moins de 0,60 m du bac (volume 2)"],["hv","Plus loin (hors volumes)"]]},
  {id:"projet",q:"Projet ?",opts:[["neuf","Neuf / rénovation complète"],["renov","Ajout dans l'existant"]]}
 ],
 example:{piece:"receveur",app:"ecl",vol:"v2",projet:"renov"},
 rec(a){
  const notes=[],warns=[],prod=[];let title,why,ok=true,ip,classe;
  const V={v0:"volume 0",v1:"volume 1",v2:"volume 2",hv:"hors volumes"}[a.vol];
  if(a.piece==="italienne")notes.push("Douche sans receveur : le volume 1 s'étend sur 1,20 m autour de la sortie d'eau fixe (pomme ou tête de douche) ; au-delà, on applique les règles du volume suivant.");
  const T={
   ecl:{v0:[0,"TBTS 12 V CA / 30 V CC, IPX7","Luminaire TBTS 12 V IPX7, transformateur de sécurité hors volumes"],v1:[1,"TBTS 12 V, IPX4 mini","Spot TBTS 12 V IPX4 (ou IPX5 si jet), transformateur de sécurité hors volumes 0, 1 et 2"],v2:[1,"Classe II, IPX4 mini","Luminaire ou spot classe II IPX4 (ou TBTS 12 V)"],hv:[1,"Classe I ou II, IP selon local","Luminaire courant ; IPX1 conseillé"]},
   prise:{v0:[0,"Interdit",""],v1:[0,"Interdit",""],v2:[0,"Prise rasoir à transformateur de séparation uniquement","Prise rasoir avec transformateur de séparation (20 à 50 VA)"],hv:[1,"Prise 2P+T 16 A, protégée 30 mA","Prise 2P+T 16 A (à éclips), IP conseillé IPX4 près des points d'eau"]},
   ssv:{v0:[0,"Interdit",""],v1:[0,"Interdit (sauf appareil TBTS 12 V)",""],v2:[1,"Classe II, IPX4 mini","Sèche-serviettes classe II IPX4 sur sortie de câble"],hv:[1,"Classe I ou II","Sèche-serviettes ou radiateur sur sortie de câble"]},
   ce:{v0:[0,"Interdit",""],v1:[1,"Toléré si impossible ailleurs : chauffe-eau à accumulation, protégé 30 mA","Chauffe-eau électrique à accumulation (horizontal si faible hauteur)"],v2:[1,"Autorisé, protégé 30 mA","Chauffe-eau électrique (classe I relié à la terre)"],hv:[1,"Autorisé","Chauffe-eau électrique"]},
   vmc:{v0:[0,"Interdit",""],v1:[1,"Extracteur TBTS 12 V ou classe II IPX4 selon la notice","Extracteur IPX4 (TBTS 12 V en volume 1 selon la notice)"],v2:[1,"Classe II, IPX4","Extracteur / bouche classe II IPX4"],hv:[1,"Autorisé","Extracteur ou bouche VMC"]}
  }[a.app][a.vol];
  ok=!!T[0];
  const nom={ecl:"Éclairage",prise:"Prise",ssv:"Sèche-serviettes",ce:"Chauffe-eau",vmc:"Extracteur"}[a.app];
  title=ok?`${nom} en ${V} : ${T[1]}`:`${nom} interdit en ${V}`;
  why=ok?"Ce qui est admis dans ce volume selon la NF C 15-100 (partie 7-701, locaux contenant une baignoire ou une douche).":"La norme interdit cet appareil à cet endroit : le déplacer dans un volume où il est admis.";
  if(ok&&T[2])prod.push(T[2]);
  if(!ok){warns.push(`Interdit en ${V} : proposer ${a.app==="prise"?"une prise hors volumes (au-delà de 0,60 m du bac)":a.app==="ssv"?"un sèche-serviettes classe II en volume 2 ou hors volumes":"un emplacement plus éloigné du bac"}.`);}
  if(a.app==="ecl"&&(a.vol==="v0"||a.vol==="v1"))prod.push("Transformateur de sécurité TBTS (hors volumes 0, 1 et 2)");
  if(a.app==="ssv"&&ok)prod.push("Boîtier de sortie de câble (fil pilote si programmation)");
  prod.push("Interrupteur différentiel 30 mA (tous les circuits de la salle de bain)");
  if(a.projet==="neuf")notes.push("Équipement minimal (NF C 15-100) : 1 point d'éclairage et 1 prise 16 A hors volumes ; commande à l'extérieur des volumes ou interrupteur à tirette isolante.");
  notes.push("Interrupteurs et prises : jamais dans les volumes 0, 1 et 2 (sauf prise rasoir en volume 2).");
  warns.push("Couper le circuit au tableau et vérifier l'absence de tension avant toute intervention.");
  return {title,why,normTitle:"NF C 15-100 · partie 7-701",
   kv:[["Volume",V],["Ce qui est admis",T[1]],["Protection","30 mA sur tous les circuits de la pièce"],["Hauteur volume 1","2,25 m au-dessus du fond du bac"]],
   prod,
   elec:["Volume 0 : intérieur de la baignoire ou du receveur — TBTS 12 V CA (30 V CC) IPX7 uniquement","Volume 1 : au-dessus du volume 0 jusqu'à 2,25 m — TBTS 12 V, chauffe-eau à accumulation si impossible ailleurs","Volume 2 : 0,60 m autour du volume 1 (jusqu'à 3 m de hauteur) — classe II IPX4, prise rasoir à transformateur de séparation","Hors volumes : prises 16 A et interrupteurs","Liaison équipotentielle supplémentaire : canalisations métalliques, huisseries et bâti métallique reliés à la terre (2,5 mm² sous conduit ou 4 mm²)","Tous les circuits de la salle de bain protégés par un différentiel 30 mA"],notes,warns};
 },
 problems:[
  {t:"Le différentiel saute quand on utilise la salle de bain",tags:["Disjoncte","Sécurité"],safety:1,ask:["Quel appareil était allumé ?","Humidité, condensation sur un luminaire ?"],causes:[["Eau dans un luminaire ou un boîtier","Traces d'eau, IP insuffisant","Remplacer par un appareil IPX4 / IPX5 adapté au volume"],["Sèche-serviettes ou chauffe-eau en défaut d'isolement","Déclenche à la mise en chauffe","Contrôle d'isolement, remplacement de la résistance"],["Prise mal placée (dans un volume)","Prise à moins de 0,60 m du bac","Déplacer hors volumes"]],prod:["Luminaire IPX4 / IPX5","Prise 2P+T IP44"]},
  {t:"Picotements en touchant le robinet ou la baignoire",tags:["Sécurité"],safety:1,ask:["Baignoire ou tuyaux métalliques ?","Terre présente au tableau ?"],causes:[["Liaison équipotentielle absente ou coupée","Pas de conducteur vert / jaune sur les canalisations","Faire contrôler par un électricien : refaire la liaison équipotentielle"],["Appareil en défaut sans terre","Chauffe-eau ou sèche-serviettes","Couper le circuit, contrôle par un professionnel"]],prod:["Collier de liaison équipotentielle","Conducteur vert / jaune 4 mm²"]}
 ]
},
terre:{
 name:"Mise à la terre",
 questions:[
  {id:"projet",q:"Projet ?",opts:[["neuf","Construction neuve"],["renov","Logement existant (création ou amélioration)"],["controle","Contrôle / mesure"]]},
  {id:"sol",q:"Terrain ?",opts:[["terre","Terre végétale, argile"],["sable","Sable, remblai"],["roche","Rocheux / sol sec"]]},
  {id:"diff",q:"Différentiel de tête (disjoncteur de branchement) ?",opts:[["500","500 mA (cas courant)"],["300","300 mA"],["30","30 mA"]]}
 ],
 example:{projet:"renov",sol:"terre",diff:"500"},
 rec(a){
  const notes=[],warns=[],prod=[];const Rmax=Math.round(50/(+a.diff/1000));
  let title,why;
  if(a.projet==="neuf"){title="Boucle à fond de fouille + conducteur de terre";why="En construction neuve, la prise de terre se fait par une boucle de cuivre nu posée en fond de fouille, sous le béton de propreté, avant les fondations.";prod.push("Câble cuivre nu 25 mm² (boucle à fond de fouille)","Raccords de liaison / connecteurs à serrage","Barrette de coupure (mesure)","Conducteur de terre 16 mm² isolé vert / jaune");}
  else if(a.projet==="controle"){title="Mesurer la résistance de terre";why=`Avec un différentiel de tête de ${a.diff} mA, la résistance de la prise de terre doit être au plus de ${Rmax} Ω (50 V ÷ ${+a.diff/1000} A) ; viser bien moins.`;prod.push("Contrôleur de terre / multifonction (méthode de boucle ou piquets)","Barrette de coupure accessible");}
  else {title="Piquet de terre + barrette de coupure";why="Dans l'existant, un ou plusieurs piquets enfoncés verticalement relient l'installation à la terre ; on mesure ensuite la résistance obtenue.";prod.push("Piquet de terre ≥ 2 m (acier cuivré ou galvanisé)","Regard de visite de piquet","Câble cuivre nu 25 mm² ou conducteur de terre 16 mm² isolé","Barrette de coupure (mesure)","Collier ou borne de raccordement au piquet");
   if(a.sol!=="terre")notes.push("Sol sec, sableux ou rocheux : la résistance sera élevée ; prévoir plusieurs piquets espacés d'au moins leur longueur, reliés entre eux.");}
  notes.push("La barrette de coupure permet d'isoler la prise de terre pour la mesurer : elle doit rester accessible.");
  if(a.diff==="500")notes.push(`Repère : ${Rmax} Ω maximum avec un différentiel de 500 mA ; une valeur basse (< 30 Ω) donne de la marge.`);
  warns.push("Une terre seule ne protège pas : elle fonctionne avec les différentiels 30 mA de l'installation.");
  return {title,why,normTitle:"NF C 15-100 · prise de terre",
   kv:[["Résistance maxi",`${Rmax} Ω avec ${a.diff} mA`],["Conducteur de terre","Cuivre 16 mm² isolé (25 mm² si nu enterré)"],["Liaison équipotentielle principale","6 mm² mini (canalisations à l'entrée du bâtiment)"],["Mesure","Barrette de coupure"]],
   prod,
   elec:["Neuf : boucle à fond de fouille en cuivre nu 25 mm² obligatoire","Conducteur de terre (prise de terre → borne principale) : cuivre 16 mm² isolé, 25 mm² s'il est nu et enterré","Borne principale de terre au tableau, barrette de coupure démontable à l'outil","Liaison équipotentielle principale (eau, gaz, chauffage, structures métalliques) : 6 mm² minimum","Conducteur de protection (vert / jaune) dans chaque circuit, de même section que les phases","Résistance : R ≤ 50 V ÷ IΔn du différentiel de tête (100 Ω avec 500 mA)"],notes,warns};
 },
 problems:[
  {t:"Le différentiel de tête déclenche souvent",tags:["Disjoncte"],ask:["Par temps humide ?","Après travaux ?"],causes:[["Défaut d'isolement d'un appareil","Test circuit par circuit","Débrancher les appareils un par un"],["Terre partagée ou neutre relié à la terre","Mesure","Contrôle par un électricien"]],prod:["Contrôleur d'isolement"]},
  {t:"Mesure de terre trop élevée",tags:["Performance","Sécurité"],ask:["Type de sol ?","Combien de piquets ?"],causes:[["Sol sec ou rocheux","Valeur > 100 Ω","Ajouter des piquets espacés, reliés en cuivre nu 25 mm²"],["Raccord oxydé au piquet","Regard humide, connexion verte","Refaire la connexion"]],prod:["Piquet de terre","Câble cuivre nu 25 mm²","Collier de piquet"]}
 ]
},
incendie:{
 name:"Détecteurs de fumée et de CO",
 questions:[
  {id:"log",q:"Logement ?",opts:[["app","Appartement"],["maison1","Maison de plain-pied"],["maison2","Maison à étage(s)"]]},
  {id:"comb",q:"Appareil à combustion (chaudière, poêle, cheminée) ?",opts:[["non","Non"],["oui","Oui"]]},
  {id:"inter",q:"Interconnexion souhaitée ?",opts:[["non","Non, détecteurs autonomes"],["oui","Oui, tous sonnent ensemble (radio)"]]}
 ],
 example:{log:"maison2",comb:"oui",inter:"non"},
 rec(a){
  const n=a.log==="maison2"?2:1,notes=[],warns=[];
  const prod=[`Détecteur de fumée (DAAF) NF EN 14604, pile lithium 10 ans × ${n}`];
  if(a.inter==="oui")prod[0]=`DAAF interconnectables radio NF EN 14604 × ${n+1}`;
  if(a.comb==="oui")prod.push("Détecteur de monoxyde de carbone NF EN 50291 (près de l'appareil à combustion, et dans les chambres si possible)");
  notes.push("Au plafond, le plus près possible du centre, dans la circulation qui dessert les chambres ; à au moins 30 cm des murs et des luminaires.");
  notes.push("Pas dans la cuisine ni la salle de bain (fausses alertes) ni près d'une bouche VMC.");
  if(a.log==="maison2")notes.push("Un détecteur par niveau, en haut de chaque cage d'escalier.");
  warns.push("Obligatoire dans tout logement : au moins un détecteur de fumée normalisé NF EN 14604 (loi du 9 mars 2010). L'installation est à la charge du propriétaire ; le locataire vérifie le fonctionnement.");
  return {title:`${a.inter==="oui"?n+1:n} détecteur${(a.inter==="oui"?n+1:n)>1?"s":""} de fumée${a.comb==="oui"?" + détecteur de CO":""}`,why:"Le détecteur de fumée réveille les occupants en cas d'incendie la nuit ; le détecteur de CO alerte d'une intoxication par un appareil à combustion.",normTitle:"Réglementation",
   kv:[["Norme DAAF","NF EN 14604 (marquage CE)"],["Nombre",a.log==="maison2"?"1 par niveau minimum":"1 minimum"],["Détecteur de CO","NF EN 50291 (conseillé, non obligatoire)"],["Pile","Lithium 10 ans conseillée"]],
   prod,
   elec:["Détecteur autonome à pile : aucun raccordement électrique","Version 230 V avec pile de secours possible (raccordement selon notice)","Tester une fois par mois avec le bouton test, dépoussiérer","Remplacer le détecteur à la date indiquée (environ 10 ans)"],notes,warns};
 },
 problems:[
  {t:"Le détecteur émet un bip toutes les minutes",tags:["Ne fonctionne pas"],ask:["Âge du détecteur ?","Pile remplaçable ?"],causes:[["Pile faible","Bip court régulier","Changer la pile ou le détecteur (pile 10 ans scellée)"],["Fin de vie","Date dépassée au dos","Remplacer le détecteur"]],prod:["Détecteur de fumée NF EN 14604","Pile lithium"]},
  {t:"Fausses alertes",tags:["Performance"],ask:["Près de la cuisine ou de la salle de bain ?","Travaux, poussière ?"],causes:[["Vapeur ou fumée de cuisson","Placé trop près","Déplacer dans le couloir"],["Poussière dans la chambre de détection","Après travaux","Aspirer les ouïes ou remplacer"]],prod:["Détecteur de fumée NF EN 14604"]}
 ]
},
alarme:{
 name:"Alarme intrusion",
 questions:[
  {id:"log",q:"Logement ?",opts:[["app","Appartement"],["maison","Maison"],["pro","Local professionnel / commerce"]]},
  {id:"tech",q:"Technologie ?",opts:[["radio","Sans fil (radio)"],["filaire","Filaire"]]},
  {id:"suivi",q:"Qui est prévenu ?",opts:[["local","Sirène seulement"],["appli","Notification sur téléphone"],["tele","Télésurveillance"]]},
  {id:"animaux",q:"Animaux dans le logement ?",opts:[["non","Non"],["oui","Oui"]]}
 ],
 example:{log:"maison",tech:"radio",suivi:"appli",animaux:"non"},
 rec(a){
  const notes=[],warns=[];const ir=a.log==="app"?2:3;
  const prod=["Centrale d'alarme "+(a.tech==="radio"?"radio":"filaire")+(a.suivi!=="local"?" avec transmetteur IP / GSM":""),`Détecteurs de mouvement infrarouge × ${ir}${a.animaux==="oui"?" (immunité animaux)":""}`,"Détecteurs d'ouverture (porte d'entrée, baies accessibles)","Sirène intérieure","Clavier ou badges"];
  if(a.log!=="app")prod.push("Sirène extérieure avec flash");
  if(a.suivi==="tele")notes.push("Télésurveillance : contrat avec un télésurveilleur ; matériel souvent exigé certifié NF&A2P.");
  if(a.log==="pro")warns.push("Local professionnel : l'assureur impose souvent un niveau NF&A2P (1, 2 ou 3 boucliers) ; vérifier le contrat avant de vendre.");
  notes.push("Détecteurs de mouvement à 2,10–2,30 m, en angle, jamais face à une fenêtre ou une source de chaleur.");
  notes.push("Sirène extérieure : durée de sonnerie limitée (3 minutes) pour éviter les nuisances.");
  return {title:`Alarme ${a.tech==="radio"?"sans fil":"filaire"} ${a.log==="app"?"appartement":a.log==="pro"?"local professionnel":"maison"}`,why:a.tech==="radio"?"Sans fil : pose rapide sans saignées, idéal en rénovation ; piles à changer tous les 2 à 5 ans.":"Filaire : pas de piles, plus fiable dans le temps ; à prévoir pendant les travaux (câbles dans les gaines).",normTitle:"Repères",
   kv:[["Certification","NF&A2P (1 à 3 boucliers) si l'assureur l'exige"],["Détecteurs IR",String(ir)+" minimum"],["Liaison",a.tech==="radio"?"Radio bidirectionnelle conseillée":"Câble alarme blindé (paires 6/10)"],["Alerte",{local:"Sirène",appli:"Application + sirène",tele:"Télésurveillance"}[a.suivi]]],
   prod,
   elec:[a.tech==="filaire"?"Câble alarme blindé (ex. 4 paires 6/10), séparé des câbles 230 V":"Aucun câble pour les détecteurs radio","Centrale : alimentation 230 V sur circuit protégé, avec batterie de secours","Sirène extérieure autoalimentée (batterie) et autoprotégée (arrachement)","Transmetteur : box internet ou carte SIM"],notes,warns};
 },
 problems:[
  {t:"L'alarme se déclenche toute seule",tags:["Performance"],ask:["Quelle zone déclenche ?","Animaux, chauffage, rideaux qui bougent ?"],causes:[["Détecteur face à une source de chaleur ou une fenêtre","Zone identifiée dans l'historique","Déplacer ou orienter le détecteur"],["Pile faible d'un détecteur radio","Défaut pile à la centrale","Changer la pile"],["Animal détecté","Détecteur standard","Détecteur immunité animaux"]],prod:["Détecteur immunité animaux","Piles lithium"]}
 ]
},
interphone:{
 name:"Interphone et visiophone",
 questions:[
  {id:"type",q:"Audio ou vidéo ?",opts:[["video","Visiophone (image)"],["audio","Interphone audio"]]},
  {id:"liaison",q:"Liaison entre la rue et la maison ?",opts:[["2fils","Câble 2 fils (existant ou à poser)"],["radio","Sans fil"],["wifi","Wi-Fi (renvoi sur téléphone)"]]},
  {id:"ouvre",q:"Que commander ?",opts:[["gache","Gâche ou ventouse du portillon"],["portail","Portail motorisé"],["les2","Les deux"],["rien","Rien"]]},
  {id:"dist",q:"Distance platine – combiné ?",opts:[["d50","< 50 m"],["d100","50 à 100 m"],["d150","> 100 m"]]}
 ],
 example:{type:"video",liaison:"2fils",ouvre:"les2",dist:"d50"},
 rec(a){
  const notes=[],warns=[];
  const prod=[`Kit ${a.type==="video"?"visiophone":"interphone"} ${a.liaison==="2fils"?"2 fils":a.liaison==="radio"?"sans fil":"Wi-Fi"} (platine de rue + poste intérieur)`];
  if(a.ouvre==="gache"||a.ouvre==="les2")prod.push("Gâche électrique 12 V (à émission ou à rupture) ou ventouse + alimentation");
  if(a.ouvre==="portail"||a.ouvre==="les2")notes.push("Portail motorisé : le visiophone commande la carte du portail par un contact sec (bornier « ouverture » de l'automatisme).");
  if(a.liaison==="2fils"){prod.push(a.dist==="d150"?"Câble 2 × 1,5 mm² (grande distance, voir notice)":"Câble 2 fils 2 × 0,75 à 1 mm² (ou une paire de câble téléphonique)");if(a.dist!=="d50")notes.push("Au-delà de 50 m, vérifier la distance maxi et la section dans la notice du kit.");}
  if(a.liaison==="wifi")notes.push("Wi-Fi : vérifier que le signal atteint la platine de rue (répéteur si besoin) ; l'alimentation de la platine reste filaire ou sur batterie.");
  if(a.liaison==="radio")notes.push("Sans fil : portée réduite par les murs et le métal ; idéal quand aucun câble n'est possible.");
  prod.push("Fourreau TPC rouge + grillage avertisseur (traversée de jardin)");
  return {title:`${a.type==="video"?"Visiophone":"Interphone"} ${a.liaison==="2fils"?"2 fils":a.liaison==="radio"?"sans fil":"Wi-Fi"}`,why:a.liaison==="2fils"?"La technologie 2 fils fait passer l'alimentation, le son et l'image sur deux conducteurs : un ancien câble de sonnette suffit souvent.":"Sans tranchée : pratique quand le portail est loin ou le câble impossible à passer.",normTitle:"Repères",
   kv:[["Liaison",{["2fils"]:"2 fils non polarisés",radio:"Radio",wifi:"Wi-Fi + application"}[a.liaison]],["Gâche","12 V, à émission ou rupture"],["Portail","Contact sec vers l'automatisme"],["Platine","IP44 mini, à 1,50–1,60 m"]],
   prod,
   elec:["Alimentation du poste intérieur : prise ou alimentation modulaire au tableau selon le kit","Câble de liaison dans une gaine séparée des câbles 230 V","Enterré : fourreau TPC rouge à 0,50 m minimum + grillage avertisseur","Gâche à émission (ouvre sous tension) ou à rupture (fermée sous tension : préférée en issue de secours)"],notes,warns};
 },
 problems:[
  {t:"Pas d'image ou image qui saute",tags:["Ne fonctionne pas","Performance"],ask:["Câble existant réutilisé ?","Distance ?"],causes:[["Section trop faible ou câble abîmé","Grande distance, vieux câble","Câble 2 × 1 mm² ou plus selon notice"],["Câble à côté de câbles 230 V","Parasites","Séparer les gaines"]],prod:["Câble 2 × 1 mm²"]},
  {t:"La gâche ne s'ouvre pas",tags:["Ne fonctionne pas"],ask:["Clic audible ?","Tension aux bornes ?"],causes:[["Alimentation de gâche absente ou trop faible","Pas de clic","Contrôler l'alimentation 12 V"],["Pêne bloqué par la porte","Clic mais porte fermée","Régler la gâche, pêne libre"]],prod:["Gâche électrique 12 V","Alimentation 12 V"]}
 ]
},
cuisine:{
 name:"Évier et cuisine",
 questions:[
  {id:"evier",q:"Évier ?",opts:[["1b","1 bac + égouttoir"],["2b","2 bacs"],["sp","Sous-plan / à fleur de plan"]]},
  {id:"mat",q:"Matière ?",opts:[["inox","Inox"],["granit","Granit / composite"],["cera","Céramique"]]},
  {id:"robi",q:"Robinet ?",opts:[["haut","Mitigeur bec haut"],["douchette","Mitigeur douchette extractible"],["bp","Robinet basse pression (petit chauffe-eau sous évier à écoulement libre)"]]},
  {id:"machines",q:"À raccorder sous l'évier ?",opts:[["lv","Lave-vaisselle"],["lvll","Lave-vaisselle + lave-linge"],["rien","Rien"]]}
 ],
 example:{evier:"1b",mat:"inox",robi:"haut",machines:"lv"},
 rec(a){
  const notes=[],warns=[];const nb=a.evier==="2b"?2:1;
  const prod=[`Évier ${a.evier==="sp"?"sous-plan":nb+" bac"+(nb>1?"s":"")} ${a.mat==="inox"?"inox":a.mat==="granit"?"granit / composite":"céramique"}`,a.robi==="bp"?"Robinet basse pression (compatible chauffe-eau sous évier à écoulement libre)":a.robi==="douchette"?"Mitigeur évier à douchette extractible":"Mitigeur évier bec haut orientable",`Vidage ${nb>1?"2 bacs":"1 bac"} avec bonde à panier Ø 90 + siphon Ø 40`];
  if(a.machines!=="rien")prod.push(a.machines==="lvll"?"Siphon d'évier à 2 piquages machine (lave-vaisselle et lave-linge)":"Siphon d'évier avec piquage lave-vaisselle");
  if(a.machines!=="rien")prod.push(`Robinet de machine à laver avec clapet anti-retour × ${a.machines==="lvll"?2:1}`);
  if(a.robi==="bp")warns.push("Avec un petit chauffe-eau sous évier à écoulement libre, seul un robinet basse pression convient : un mitigeur classique fait monter la pression dans la cuve.");
  if(a.mat==="granit")notes.push("Granit / composite : découpe du plan selon le gabarit fourni, ne pas serrer les pattes de fixation trop fort.");
  if(a.evier==="sp")notes.push("Sous-plan : plan de travail compatible (pierre, quartz, compact), découpe et polissage en atelier.");
  notes.push("Flexibles du mitigeur : vérifier le filetage (M10 ou 15 × 21) et prévoir 2 robinets d'arrêt en équerre.");
  return {title:prod[0],why:"Évier, robinet et vidage se choisissent ensemble : diamètre de bonde, nombre de trous de robinet et raccordement des machines.",normTitle:"Raccordement",
   kv:[["Bonde","Ø 90 (standard évier)"],["Évacuation","PVC Ø 40, pente 1 à 3 cm/m"],["Alimentation","Robinets d'arrêt + flexibles"],["Machines","Robinet avec clapet anti-retour (NF EN 1717)"]],
   prod,
   elec:["Évacuation PVC Ø 40 avec siphon, pente de 1 à 3 cm/m vers la chute","Robinets d'arrêt sur eau froide et eau chaude","Machines : robinet avec clapet anti-retour (protection du réseau, NF EN 1717)","Électricité : prises du plan de travail (6 dont 4 au-dessus du plan), circuits lave-vaisselle et four dédiés 20 A, plaque 32 A","Aucune prise ni boîtier sous l'évier à portée des éclaboussures"],notes,warns};
 },
 problems:[
  {t:"L'évier se vide mal",tags:["Performance"],ask:["Un seul bac ou les deux ?","Odeurs ?"],causes:[["Siphon encrassé (graisses)","Écoulement lent","Démonter et nettoyer le siphon"],["Pente insuffisante ou contre-pente","Eau qui stagne dans le tube","Reprendre la pente (1 à 3 cm/m)"],["Pas de ventilation de chute","Glouglou, siphon qui se vide","Clapet d'aération"]],prod:["Siphon d'évier","Clapet aérateur Ø 40"]},
  {t:"Fuite sous l'évier",tags:["Eau / fuite"],ask:["À la bonde, au siphon ou aux flexibles ?"],causes:[["Joint de bonde écrasé","Fuite au vidage","Changer le joint, remastiquer si besoin"],["Flexible fatigué","Gouttes au raccord","Changer les flexibles"]],prod:["Joints de bonde","Flexibles de mitigeur"]}
 ]
},
cuivre:{
 name:"Cuivre et brasure",
 questions:[
  {id:"usage",q:"Réseau ?",opts:[["san","Eau sanitaire"],["chauf","Chauffage"],["gaz","Gaz"],["frigo","Frigorifique (clim, PAC)"]]},
  {id:"diam",q:"Diamètre ?",opts:[["12","12 mm"],["14","14 mm"],["16","16 mm"],["18","18 mm"],["22","22 mm et plus"]]},
  {id:"assemb",q:"Assemblage ?",opts:[["brasure","Brasure (soudure)"],["sertir","Raccords à sertir"],["compression","Raccords à compression (olive)"]]}
 ],
 example:{usage:"san",diam:"14",assemb:"brasure"},
 rec(a){
  const notes=[],warns=[],prod=[];
  const forte=a.usage==="gaz"||a.usage==="frigo";
  if(a.usage==="frigo"){prod.push("Tube cuivre frigorifique déshydraté et bouchonné (dimensions en pouces : 1/4, 3/8, 1/2, 5/8)","Baguettes de brasure forte cuivre-phosphore (et argent pour laiton)","Azote + détendeur (balayage pendant la brasure)");warns.push("Circuit frigorifique : mise sous vide et charge par un professionnel titulaire de l'attestation de capacité.");}
  else prod.push(`Tube cuivre ${a.diam==="22"?"22 × 1":a.diam+" × 1"} ${a.diam<=16?"en couronne recuit ou en barre écroui":"en barre écroui"} (NF EN 1057)`);
  if(a.assemb==="brasure"&&a.usage!=="frigo"){prod.push(forte?"Brasure forte (cuivre-phosphore ou argent) + flux":"Brasure tendre étain-cuivre ou étain-argent sans plomb + décapant",forte?"Chalumeau oxy-gaz ou air-gaz haute température":"Chalumeau air-gaz (cartouche ou bouteille)","Raccords à braser (coudes, tés, manchons)","Toile émeri / brosse de nettoyage");}
  if(a.assemb==="sertir")prod.push(`Raccords cuivre à sertir Ø ${a.diam} (profil de la marque)`,"Sertisseuse + mâchoires du bon profil");
  if(a.assemb==="compression")prod.push(`Raccords laiton à compression Ø ${a.diam} (écrou + olive)`);
  prod.push("Coupe-tube, ébavureur, cintreuse");
  if(a.usage==="gaz"){warns.push("Gaz : uniquement de la brasure forte (ou des raccords mécaniques certifiés gaz) ; brasure tendre interdite. Essai d'étanchéité obligatoire avant mise en service.");if(a.assemb==="compression")warns.push("Raccords à compression gaz : seulement s'ils sont certifiés gaz et restent visibles et accessibles.");}
  if(a.usage==="san")notes.push("Eau potable : brasure et décapant sans plomb, compatibles eau potable (ACS) ; rincer le réseau après les travaux.");
  if(a.assemb==="compression")notes.push("Raccords à compression : jamais encastrés ni noyés ; ils doivent rester accessibles.");
  notes.push("Ne jamais mettre d'acier galvanisé après du cuivre dans le sens de l'écoulement : le cuivre dissous fait percer le galva.");
  return {title:a.usage==="frigo"?"Cuivre frigorifique + brasure forte sous azote":`Cuivre ${a.diam} mm — ${a.assemb==="brasure"?(forte?"brasure forte":"brasure tendre"):a.assemb==="sertir"?"raccords à sertir":"raccords à compression"}`,why:forte?"Gaz et frigorifique demandent un assemblage qui tient à haute température et sous vibrations : la brasure forte (au-delà de 450 °C).":"En eau et en chauffage, la brasure tendre (moins de 450 °C) suffit ; le sertissage évite la flamme.",normTitle:"Règles de l'art",
   kv:[["Tube","NF EN 1057 (diamètre extérieur × épaisseur)"],["Brasure tendre","< 450 °C : eau, chauffage"],["Brasure forte","> 450 °C : gaz, frigorifique"],["Recuit / écroui","Couronne (se cintre) / barre (rigide)"]],
   prod,
   elec:["Eau sanitaire : NF DTU 60.1, matériaux compatibles eau potable","Gaz : NF DTU 61.1, brasure forte ou raccords certifiés gaz","Liaison équipotentielle : canalisations métalliques reliées à la terre","Dilatation : lyres ou points fixes sur les longues longueurs d'eau chaude"],notes,warns};
 },
 problems:[
  {t:"Fuite sur une soudure",tags:["Eau / fuite"],ask:["Brasure tendre ou forte ?","Neuve ou ancienne ?"],causes:[["Tube mal nettoyé ou mal décapé","Brasure qui n'a pas pris tout autour","Vider, couper, refaire avec un raccord neuf"],["Surchauffe (décapant brûlé)","Raccord noirci","Refaire, chauffer le raccord et non la brasure"]],prod:["Raccords à braser","Décapant","Brasure"]},
  {t:"Tube cuivre qui se perce (piqûres)",tags:["Eau / fuite"],ask:["Eau agressive ou très calcaire ?","Galva dans le réseau ?"],causes:[["Corrosion par l'eau (eau douce, agressive)","Petits trous verts","Traitement d'eau, remplacement du tronçon"],["Courants vagabonds / mauvaise terre","Plusieurs fuites","Vérifier la liaison équipotentielle"]],prod:["Tube cuivre","Raccords"]}
 ]
},
relevage:{
 name:"Pompe et poste de relevage",
 questions:[
  {id:"eau",q:"Quelles eaux ?",opts:[["claires","Eaux claires (pluie, infiltration, cave)"],["grises","Eaux usées sans matières (évier, lave-linge, douche)"],["vannes","Eaux-vannes (WC)"]]},
  {id:"usage",q:"Utilisation ?",opts:[["ponctuel","Ponctuelle (vider une cave inondée)"],["fixe","Installation fixe"]]},
  {id:"haut",q:"Hauteur de refoulement ?",opts:[["h3","Jusqu'à 3 m"],["h6","3 à 6 m"],["h10","Plus de 6 m"]]}
 ],
 example:{eau:"grises",usage:"fixe",haut:"h3"},
 rec(a){
  const notes=[],warns=[],prod=[];let title,why;
  if(a.eau==="claires"){title=a.usage==="ponctuel"?"Pompe vide-cave à flotteur":"Pompe de drainage dans un puisard";why="Pour les eaux sans matières : la pompe démarre seule grâce au flotteur.";prod.push("Pompe vide-cave / drainage à flotteur","Tuyau de refoulement (souple ou PVC pression)","Clapet anti-retour");if(a.usage==="fixe")prod.push("Puisard ou regard avec couvercle");notes.push("Les eaux claires vont au réseau pluvial ou en infiltration, pas au réseau d'eaux usées (réseau séparatif).");}
  else if(a.eau==="grises"){title="Poste de relevage eaux usées (sans broyage)";why="Une cuve reçoit les eaux grises et une pompe les refoule vers l'évacuation située plus haut.";prod.push("Poste de relevage eaux grises (cuve + pompe + flotteur)","Tube PVC pression Ø 32 / 40 + colle","Clapet anti-retour","Vanne d'isolement");}
  else {title="Station de relevage eaux-vannes";why="Les eaux de WC demandent une station adaptée aux matières (roue vortex ou dilacérateur) ; le broyeur derrière WC reste réservé aux cas sans autre solution.";prod.push("Station de relevage eaux-vannes (pompe vortex ou dilacératrice)","Ventilation de la cuve (Ø 50 hors toiture ou clapet selon notice)","Clapet anti-retour + vanne","Tube PVC pression au diamètre de la notice");warns.push("Eaux-vannes : la cuve doit être ventilée et accessible pour l'entretien.");}
  if(a.haut!=="h3")notes.push(`Refoulement ${a.haut==="h6"?"3 à 6 m":"supérieur à 6 m"} : choisir la pompe sur sa courbe (hauteur manométrique totale = hauteur + pertes de charge du tuyau).`);
  if(a.usage==="fixe")prod.push("Alarme de niveau haut (conseillée)");
  return {title,why,normTitle:"Raccordement",
   kv:[["Eaux",{claires:"Claires",grises:"Usées sans matières",vannes:"Eaux-vannes"}[a.eau]],["Démarrage","Flotteur automatique"],["Refoulement",{h3:"≤ 3 m",h6:"3 à 6 m",h10:"> 6 m"}[a.haut]],["Clapet","Anti-retour obligatoire"]],
   prod,
   elec:["Alimentation sur circuit protégé par différentiel 30 mA, prise ou boîtier étanche (IP44 mini) hors zone inondable","Refoulement vertical d'abord, puis horizontal avec pente vers le collecteur","Clapet anti-retour et vanne d'isolement sur le refoulement","Rejet : eaux claires au pluvial, eaux usées au réseau d'assainissement"],notes,warns};
 },
 problems:[
  {t:"La pompe tourne mais ne vide pas",tags:["Ne fonctionne pas","Performance"],ask:["Clapet monté dans le bon sens ?","Hauteur de refoulement ?"],causes:[["Clapet bloqué ou inversé","L'eau redescend","Démonter, nettoyer ou retourner le clapet"],["Hauteur trop grande pour la pompe","Débit nul en haut","Pompe plus puissante (courbe)"],["Crépine bouchée","Débris","Nettoyer la crépine"]],prod:["Clapet anti-retour","Pompe de relevage"]},
  {t:"La pompe démarre sans arrêt",tags:["Bruit","Ne fonctionne pas"],ask:["Flotteur libre ?"],causes:[["Flotteur coincé en position haute","Flotteur contre la paroi","Dégager le flotteur"],["Clapet qui fuit : l'eau revient dans la cuve","Cycles courts","Changer le clapet"]],prod:["Clapet anti-retour","Kit flotteur"]}
 ]
},
solaire:{
 name:"Chauffe-eau solaire",
 questions:[
  {id:"pers",q:"Nombre de personnes ?",opts:[["p2","1 à 2"],["p4","3 à 4"],["p6","5 et plus"]]},
  {id:"zone",q:"Région ?",opts:[["nord","Nord / Est / montagne"],["centre","Centre / Ouest"],["sud","Sud / Méditerranée"]]},
  {id:"toit",q:"Toiture ?",opts:[["sud","Pan sud (sud-est à sud-ouest)"],["estouest","Est ou ouest"],["sol","Pose au sol / terrasse"]]},
  {id:"appoint",q:"Appoint ?",opts:[["elec","Résistance électrique"],["chaud","Chaudière existante"]]}
 ],
 example:{pers:"p4",zone:"centre",toit:"sud",appoint:"elec"},
 rec(a){
  const notes=[],warns=[];
  const V={p2:200,p4:300,p6:400}[a.pers],m2=Math.round(({p2:2,p4:3,p6:4.5}[a.pers])*({nord:1.25,centre:1,sud:0.85}[a.zone])*(a.toit==="estouest"?1.2:1)*2)/2;
  const prod=[`Ballon solaire ${V} L ${a.appoint==="chaud"?"double échangeur (solaire + chaudière)":"avec résistance d'appoint"}`,`Capteurs plans ≈ ${String(m2).replace(".",",")} m²`,"Groupe de transfert (circulateur, régulation différentielle, soupape 6 bar, vase d'expansion solaire)","Liquide caloporteur antigel (propylène glycol)","Tube cuivre ou inox annelé isolé haute température (aller-retour)","Mitigeur thermostatique en sortie de ballon"];
  if(a.toit==="estouest")notes.push("Orientation est / ouest : environ 20 % de surface de capteurs en plus pour la même production.");
  notes.push("Couverture solaire attendue : 50 à 70 % des besoins d'eau chaude sur l'année ; le reste par l'appoint.");
  warns.push("L'eau du ballon peut dépasser 60 °C : mitigeur thermostatique obligatoire en sortie pour limiter à 50 °C aux points de puisage des salles de bain (arrêté du 30 novembre 2005).");
  notes.push("Aides : installateur certifié RGE QualiSol.");
  return {title:`Chauffe-eau solaire individuel ${V} L · ≈ ${String(m2).replace(".",",")} m² de capteurs`,why:"Les capteurs chauffent un liquide antigel qui cède sa chaleur à l'eau du ballon ; l'appoint ne fonctionne que quand le soleil ne suffit pas.",normTitle:"Repères d'installation",
   kv:[["Ballon",`${V} L`],["Capteurs",`≈ ${String(m2).replace(".",",")} m²`],["Orientation","Sud ± 45°, inclinaison 30 à 60°"],["Couverture","50 à 70 % par an"]],
   prod,
   elec:["Régulation différentielle : sonde capteur + sonde ballon, circulateur sur circuit protégé","Appoint électrique : circuit dédié 2,5 mm² / 20 A (heures creuses possibles)","Circuit solaire : soupape 6 bar, vase d'expansion dimensionné pour la vaporisation, purgeur manuel haute température","Côté sanitaire : groupe de sécurité 7 bar, mitigeur thermostatique en sortie"],notes,warns};
 },
 problems:[
  {t:"L'eau ne chauffe plus au soleil",tags:["Performance","Ne fonctionne pas"],ask:["Pression du circuit solaire ?","Le circulateur tourne-t-il par beau temps ?"],causes:[["Perte de pression / fuite du circuit glycolé","Manomètre sous 1,5 bar","Recharger en liquide caloporteur, chercher la fuite"],["Sonde capteur HS","Température incohérente","Remplacer la sonde"],["Liquide dégradé (ancien)","Liquide brun, acide","Vidanger et remplacer le liquide"]],prod:["Liquide caloporteur solaire","Sonde PT1000"]}
 ]
}
});
Object.assign(KITS,{
sdbelec:a=>({kit:{t:"Équipement électrique de salle de bain",inc:["Appareil adapté au volume","Protection 30 mA","Liaison équipotentielle"]},groups:[
 ["Appareil",[[{ecl:"Luminaire adapté au volume (IP et classe)",prise:a.vol==="v2"?"Prise rasoir à transformateur de séparation":"Prise 2P+T 16 A IP44",ssv:"Sèche-serviettes classe II",ce:"Chauffe-eau électrique",vmc:"Extracteur IPX4"}[a.app],"1","N"],["Transformateur de sécurité TBTS 12 V",a.app==="ecl"&&(a.vol==="v0"||a.vol==="v1")?"1":"—",a.app==="ecl"&&(a.vol==="v0"||a.vol==="v1")?"N":"O"],["Boîtier de sortie de câble",a.app==="ssv"||a.app==="ce"?"1":"—",a.app==="ssv"||a.app==="ce"?"N":"O"]]],
 ["Protection et liaison",[["Interrupteur différentiel 30 mA (si circuit non protégé)","1","C"],["Conducteur vert / jaune 4 mm² (liaison équipotentielle)","longueur","C"],["Colliers de liaison équipotentielle","4","C"],["Boîte d'encastrement étanche","1","C"]]]]}),
terre:a=>({kit:{t:a.projet==="neuf"?"Boucle à fond de fouille + terre":"Prise de terre par piquet",inc:["Prise de terre","Conducteur de terre","Barrette de mesure"]},groups:[
 ["Prise de terre",[[a.projet==="neuf"?"Câble cuivre nu 25 mm² (boucle à fond de fouille)":"Piquet de terre 2 m",a.projet==="neuf"?"périmètre + 10 %":a.sol==="terre"?"1":"2 à 3",a.projet==="controle"?"O":"N"],["Regard de piquet",a.projet==="neuf"?"—":"1",a.projet==="renov"?"C":"O"],["Collier / connecteur de piquet","1","N"]]],
 ["Liaison au tableau",[["Conducteur de terre 16 mm² vert / jaune","longueur","N"],["Barrette de coupure","1","N"],["Conducteur de liaison équipotentielle principale 6 mm²","longueur","C"],["Colliers de liaison sur canalisations","3","C"]]],
 ["Contrôle",[["Contrôleur de terre / multifonction","1",a.projet==="controle"?"N":"O"]]]]}),
incendie:a=>{const n=a.log==="maison2"?2:1;return {kit:{t:"Lot détection",inc:["Détecteurs de fumée","Fixations"]},groups:[
 ["Détection",[["Détecteur de fumée NF EN 14604 pile 10 ans",String(a.inter==="oui"?n+1:n),"N"],["Détecteur de monoxyde de carbone NF EN 50291",a.comb==="oui"?"1":"—",a.comb==="oui"?"C":"O"],["Détecteur de chaleur (cuisine, garage)","1","O"]]],
 ["Pose",[["Chevilles et vis (fournies avec le détecteur)","1 lot","O"]]]]};},
alarme:a=>({kit:{t:"Kit alarme",inc:["Centrale","Détecteurs","Sirène","Commandes"]},groups:[
 ["Centrale et commandes",[["Centrale d'alarme"+(a.suivi!=="local"?" + transmetteur IP / GSM":""),"1","N"],["Clavier / lecteur de badges","1","N"],["Badges ou télécommandes","2","C"]]],
 ["Détection",[["Détecteur de mouvement infrarouge"+(a.animaux==="oui"?" immunité animaux":""),a.log==="app"?"2":"3","N"],["Détecteur d'ouverture","2 et plus","N"],["Détecteur de fumée connecté à la centrale","1","O"]]],
 ["Signalisation",[["Sirène intérieure","1","N"],["Sirène extérieure flash",a.log==="app"?"—":"1",a.log==="app"?"O":"C"],[a.tech==="filaire"?"Câble alarme blindé 4 paires 6/10":"Piles de rechange lithium",a.tech==="filaire"?"longueur":"1 lot","C"]]]]}),
interphone:a=>({kit:{t:a.type==="video"?"Kit visiophone":"Kit interphone",inc:["Platine de rue","Poste intérieur","Alimentation"]},groups:[
 ["Kit",[[a.type==="video"?"Kit visiophone":"Kit interphone","1","N"],["Poste intérieur supplémentaire","1","O"],["Visière / protection de platine","1","O"]]],
 ["Ouverture",[["Gâche électrique 12 V",a.ouvre==="gache"||a.ouvre==="les2"?"1":"—",a.ouvre==="gache"||a.ouvre==="les2"?"N":"O"],["Alimentation 12 V modulaire (gâche)",a.ouvre==="gache"||a.ouvre==="les2"?"1":"—",a.ouvre==="gache"||a.ouvre==="les2"?"C":"O"]]],
 ["Liaison",[[a.liaison==="2fils"?"Câble 2 × 1 mm²":"Répéteur Wi-Fi",a.liaison==="2fils"?"longueur":"1",a.liaison==="2fils"?"N":"O"],["Fourreau TPC rouge Ø 40","longueur","C"],["Grillage avertisseur","longueur","C"]]]]}),
cuisine:a=>{const nb=a.evier==="2b"?2:1,m=a.machines==="lvll"?2:a.machines==="lv"?1:0;return {kit:{t:"Évier + robinet + vidage",inc:["Évier","Mitigeur","Vidage"]},groups:[
 ["Évier et robinet",[["Évier","1","N"],[a.robi==="bp"?"Robinet basse pression":"Mitigeur évier","1","N"],["Joint / mastic silicone sanitaire","1","N"]]],
 ["Vidage",[[`Vidage ${nb} bac${nb>1?"s":""} avec bonde à panier Ø 90`,"1","N"],[m?`Siphon Ø 40 à ${m} piquage${m>1?"s":""} machine`:"Siphon d'évier Ø 40","1","N"],["Tube PVC Ø 40","longueur","C"],["Clapet aérateur Ø 40","1","O"]]],
 ["Alimentation",[["Robinet d'arrêt équerre","2","N"],["Flexibles de raccordement","2","C"],["Robinet de machine à laver avec clapet anti-retour",String(m||"—"),m?"N":"O"]]]]};},
cuivre:a=>{const forte=a.usage==="gaz"||a.usage==="frigo";return {kit:{t:"Lot cuivre",inc:["Tube","Raccords","Assemblage"]},groups:[
 ["Tube et raccords",[[a.usage==="frigo"?"Tube cuivre frigorifique déshydraté":`Tube cuivre Ø ${a.diam}`,"longueur","N"],[a.assemb==="sertir"?`Raccords à sertir Ø ${a.diam}`:a.assemb==="compression"?`Raccords à compression Ø ${a.diam}`:"Raccords à braser (coudes, tés, manchons)","selon tracé","N"],["Colliers de fixation","selon longueur","N"]]],
 ["Assemblage",[[forte?"Brasure forte":"Brasure tendre sans plomb",a.assemb==="brasure"||a.usage==="frigo"?"1":"—",a.assemb==="brasure"||a.usage==="frigo"?"N":"O"],[forte?"Flux brasure forte":"Décapant",a.assemb==="brasure"?"1":"—",a.assemb==="brasure"?"N":"O"],["Chalumeau",a.assemb==="brasure"||a.usage==="frigo"?"1":"—","O"],["Azote + détendeur",a.usage==="frigo"?"1":"—",a.usage==="frigo"?"N":"O"],["Sertisseuse + mâchoires",a.assemb==="sertir"?"1":"—","O"]]],
 ["Outillage",[["Coupe-tube","1","O"],["Ébavureur","1","O"],["Cintreuse","1","O"]]]]};},
relevage:a=>({kit:{t:a.eau==="claires"?"Pompe de drainage":"Poste de relevage",inc:["Pompe","Refoulement","Clapet"]},groups:[
 ["Pompe",[[a.eau==="claires"?"Pompe vide-cave à flotteur":a.eau==="grises"?"Poste de relevage eaux grises":"Station de relevage eaux-vannes","1","N"],["Alarme niveau haut",a.usage==="fixe"?"1":"—",a.usage==="fixe"?"C":"O"]]],
 ["Refoulement",[["Clapet anti-retour","1","N"],["Vanne d'isolement","1",a.usage==="fixe"?"N":"O"],[a.usage==="ponctuel"?"Tuyau souple de refoulement":"Tube PVC pression","longueur","N"],["Colle PVC pression",a.usage==="fixe"?"1":"—",a.usage==="fixe"?"N":"O"]]],
 ["Électricité",[["Prise ou boîtier étanche IP44+ protégé 30 mA","1","C"]]]]}),
solaire:a=>({kit:{t:"CESI prêt à poser",inc:["Ballon","Capteurs","Groupe de transfert","Liquide"]},groups:[
 ["Solaire",[["Ballon solaire","1","N"],["Capteurs plans + kit de fixation toiture","1 lot","N"],["Groupe de transfert + régulation","1","N"],["Vase d'expansion solaire","1","N"],["Liquide caloporteur antigel","1 lot","N"]]],
 ["Liaisons",[["Tube inox annelé isolé haute température (aller-retour)","longueur","N"],["Purgeur manuel haute température","1","C"]]],
 ["Sanitaire",[["Groupe de sécurité NF 7 bar","1","N"],["Siphon d'évacuation du groupe de sécurité","1","N"],["Mitigeur thermostatique de sortie","1","N"],["Raccords diélectriques","2","N"]]]]})
});
Object.assign(META,{
 sdbelec:{i:"shower",sub:"Volumes 0 · 1 · 2 · IP · Classe II · 30 mA",key:"Prises hors volumes, 30 mA partout",norm:"NF C 15-100 · 7-701",specs:[["Volume 0","TBTS 12 V IPX7"],["Volume 1","TBTS 12 V · jusqu'à 2,25 m"],["Volume 2","Classe II IPX4 · 0,60 m"],["Prises 16 A","Hors volumes"]]},
 terre:{i:"anchor",sub:"Piquet · Fond de fouille · Barrette · Liaisons",key:"R ≤ 100 Ω avec 500 mA",norm:"NF C 15-100",specs:[["Neuf","Boucle fond de fouille 25 mm²"],["Conducteur de terre","16 mm² Cu isolé"],["LEP","6 mm² mini"],["Résistance","≤ 50 V / IΔn"]]},
 incendie:{i:"alert",sub:"DAAF · Monoxyde de carbone · Interconnexion",key:"1 DAAF NF EN 14604 par logement",norm:"Loi 2010-238 · NF EN 14604",specs:[["Fumée","NF EN 14604"],["CO","NF EN 50291"],["Pose","Plafond, couloir des chambres"],["Durée de vie","≈ 10 ans"]]},
 alarme:{i:"shield",sub:"Radio · Filaire · Télésurveillance · NF&A2P",key:"Détecteurs hors sources de chaleur",norm:"NF&A2P",specs:[["Détecteur IR","2,10–2,30 m en angle"],["Sirène ext.","3 min maxi"],["Liaison","Radio ou câble blindé"],["Assurance","NF&A2P si exigé"]]},
 interphone:{i:"home",sub:"Visiophone 2 fils · Wi-Fi · Gâche · Portail",key:"2 fils = alimentation + son + image",norm:"Notice fabricant",specs:[["Câble","2 × 0,75 à 1,5 mm²"],["Gâche","12 V émission / rupture"],["Portail","Contact sec"],["Enterré","TPC rouge + grillage"]]},
 cuisine:{i:"faucet",sub:"Évier · Mitigeur · Vidage · Machines",key:"Bonde Ø 90, évacuation Ø 40",norm:"NF DTU 60.1 · NF EN 1717",specs:[["Bonde","Ø 90"],["Siphon","Ø 40 + piquages machines"],["Robinet machine","Clapet anti-retour"],["Chauffe-eau sous évier","Robinet basse pression"]]},
 cuivre:{i:"flame",sub:"Tube · Brasure tendre / forte · Sertir · Compression",key:"Gaz et frigo : brasure forte",norm:"NF EN 1057 · DTU 60.1 · DTU 61.1",specs:[["Tendre","< 450 °C : eau, chauffage"],["Forte","> 450 °C : gaz, frigo"],["Compression","Toujours accessible"],["Galva après cuivre","Interdit"]]},
 relevage:{i:"drain",sub:"Vide-cave · Eaux grises · Eaux-vannes",key:"Clapet anti-retour obligatoire",norm:"NF EN 12050",specs:[["Eaux claires","Pompe à flotteur"],["Eaux grises","Poste de relevage"],["Eaux-vannes","Station ventilée"],["Électricité","30 mA, IP44+"]]},
 solaire:{i:"sun",sub:"CESI · Capteurs plans · Ballon solaire",key:"≈ 1 m² de capteur par personne",norm:"Arrêté du 30/11/2005 (ECS) · QualiSol",specs:[["Ballon","200 à 400 L"],["Capteurs","2 à 5 m²"],["Couverture","50 à 70 %"],["Sortie","Mitigeur thermostatique"]]}
});
(()=>{const add=(fam,after,keys)=>{const s=CATALOG.find(c=>c.id===fam).subs;keys=keys.filter(k=>!s.includes(k));let i=after?s.indexOf(after):-1;i=i<0?s.length:i+1;s.splice(i,0,...keys);};
 add("elec","prot",["terre","sdbelec"]);add("elec",null,["incendie","alarme","interphone"]);
 add("sanitaire","vasque",["cuisine"]);add("plomberie","raccords",["cuivre"]);add("plomberie","evac",["relevage"]);
 add("ccv","ecs",["solaire"]);})();

const DEF_CATS=CATALOG.map(c=>c.id), DEF_SUBS=()=>Object.fromEntries(CATALOG.map(c=>[c.id,[...c.subs]]));
const state={cat:"pac",mode:"choisir",answers:{},tags:new Set(),pid:0,kitMode:{},panel:true,dark:false,catOrder:[...DEF_CATS],subOrder:DEF_SUBS(),openCat:"ccv",pane:"subs",edit:false,qty:{},over:{},cart:[],rooms:[],room:"",view:"fiche"};
const sameSet=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every(x=>a.includes(x));
const flatOrder=()=>state.catOrder.flatMap(id=>state.subOrder[id]);
try{const s=JSON.parse(localStorage.getItem("atc2")||"{}");if(s.answers)state.answers=s.answers;if(s.qty)state.qty=s.qty;if(s.tb)state.tb=s.tb;if(Array.isArray(s.cart))state.cart=s.cart;if(Array.isArray(s.rooms))state.rooms=s.rooms;if(s.house&&Array.isArray(s.house.rooms))state.house=s.house;if(sameSet(s.catOrder,DEF_CATS))state.catOrder=s.catOrder;if(s.subOrder)CATALOG.forEach(c=>{if(sameSet(s.subOrder[c.id],c.subs))state.subOrder[c.id]=s.subOrder[c.id];});if(typeof s.panel==="boolean")state.panel=s.panel;if(typeof s.dark==="boolean")state.dark=s.dark;else state.dark=document.documentElement.dataset.theme==="dark"||(!document.documentElement.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches);}catch(e){}
try{if(state.answers.onduleur&&!["solaire","isole"].includes(state.answers.onduleur.usage))delete state.answers.onduleur.usage;}catch(e){}
/* Intégrée dans l'appli React (iframe) : un seul récapitulatif, celui des dossiers clients React */
function cartHost(){try{return window.top!==window&&window.parent.comptoirRecap||null}catch(e){return null}}
function cartAdd(b){const h=cartHost();if(h){h.ajouter({fiche:b.fam,famille:b.catId,titre:(b.label?b.label+" — ":"")+b.title,piece:b.room||"",outil:1,lignes:b.lines.map(l=>({nom:l.name,qte:l.qty,unite:l.u}))});return;}state.cart.push(b);}
function save(){try{localStorage.setItem("atc2",JSON.stringify({answers:state.answers,panel:state.panel,dark:state.dark,catOrder:state.catOrder,subOrder:state.subOrder,qty:state.qty,cart:state.cart,tb:state.tb,rooms:state.rooms,house:state.house}));}catch(e){}}
function fullAnswers(cat){const a=answersFor(cat),ex=CATS[cat].example,f={...a};CATS[cat].questions.forEach(q=>{if(f[q.id]===undefined)f[q.id]=ex[q.id]!==undefined?ex[q.id]:q.opts[0][0];});return f;}
function visQ(cat){const f=fullAnswers(cat);return CATS[cat].questions.filter(q=>!(cat==="chauffage"&&q.id==="surf"&&HMULTI())&&!(q.show&&!q.show(f)));}
function missingQ(cat){const a=answersFor(cat);return visQ(cat).map((q,i)=>({q,i})).filter(({q})=>a[q.id]===undefined&&!(cat==="chauffage"&&HMULTI()&&q.id==="piece"));}
function answersFor(cat){let a=state.answers[cat];if(!a||a.__ex)a=state.answers[cat]={};return a;}
const NUMQ={"clim.surf":"m²","plancher.surf":"m²","eclairage.surf":"m²","voletco.nb":"volets","traitement.pers":"personnes","pac.surf":"m²","pacaa.surf":"m²","plancheau.surf":"m²","pacaa.pieces":"pièces"};
const NUMCV={"pac.surf":n=>n<80?"s80":n<130?"s130":n<200?"s200":"s250","pacaa.surf":n=>n<40?"s40":n<70?"s70":n<100?"s100":n<140?"s140":"s180","pacaa.pieces":n=>String(Math.min(5,Math.max(1,Math.round(n))))};
function numIn(q,sel){const k=state.cat+"."+q.id,u=NUMQ[k];if(!u)return "";const cv=NUMCV[k],v=cv?(sel[q.id+"_n"]||""):(sel[q.id]!==undefined&&!q.opts.some(o=>o[0]===sel[q.id])?sel[q.id]:"");return `<label class="qnum"><span>Valeur exacte</span><input type="number" inputmode="decimal" min="0" step="any" data-qn="${q.id}" value="${esc(String(v))}" placeholder="—"><span>${u}</span></label>`;}
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.qn)return;const id=t.dataset.qn,k=state.cat+"."+id,a=answersFor(state.cat),n=parseFloat(String(t.value).replace(",","."));
 if(!(n>0)){delete a[id+"_n"];if(!NUMCV[k]&&!CATS[state.cat].questions.find(q=>q.id===id).opts.some(o=>o[0]===a[id]))delete a[id];}else if(NUMCV[k]){a[id]=NUMCV[k](n);a[id+"_n"]=n;}else a[id]=String(n);save();render();});
function qDef(cat,q){const ex=CATS[cat].example||{};return ex[q.id]!==undefined?ex[q.id]:q.opts[0][0];}
function chipDf(sel,q,v){return sel[q.id]===undefined&&qDef(state.cat,q)===v?' data-df="1" title="Valeur par défaut : à confirmer avec le client"':"";}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=id=>document.getElementById(id);
async function copy(txt,el,msg){try{await navigator.clipboard.writeText(txt);el.textContent=msg;}catch(e){el.textContent="Copie refusée par le navigateur.";}}

/* ======================= BARRE DU HAUT ======================= */
function renderTop(){
  const m=META[state.cat];
  {const _f=state.view==="famille"&&catById(state.openCat),_t={catalogue:["list","Catalogue"],tableau:["shield","Créer un tableau"],plan3d:["box","Schéma 3D"],outils:["wrench","Outils et repères"],pannes:["meter","Pannes et mesures"],substitutions:["move","Produits de substitution"],reperes:["list","Repères pro"],glossaire:["list","Glossaire"],panier:["list","Récapitulatif"]}[state.view];
  const _lab=_f?[_f.i,_f.name]:_t?_t:[m.i,(catById(catOf(state.cat))?catById(catOf(state.cat)).name+" › ":"")+CATS[state.cat].name];
  $("pickbtn").innerHTML=`<span>${I(_lab[0])}${esc(_lab[1])}</span>${I("chev")}`;$("pickbtn").title=_lab[1];}
  $("menu").innerHTML=state.catOrder.map(catById).filter(c=>c.subs.length).map(c=>`<div class="grp">${esc(c.name)}</div>`+state.subOrder[c.id].map(k=>`<button type="button" role="menuitem" data-cat="${k}" aria-current="${k===state.cat}">${I(META[k].i)}${esc(CATS[k].name)}</button>`).join("")).join("");
  $("panelbtn").setAttribute("aria-pressed",state.panel);
  $("layout").classList.toggle("nopanel",!state.panel);
  document.body.classList.toggle("dark",state.dark);
  $("themebtn").setAttribute("aria-label",state.dark?"Mode clair":"Mode sombre");
}

/* ======================= COLONNE CENTRALE ======================= */
function mvButtons(list,k,i,n,label){
  return `<span class="mv"><button type="button" data-act="first" data-list="${list}" data-k="${k}" aria-label="Mettre ${esc(label)} en premier" ${i===0?"disabled":""}>${I("first")}</button><button type="button" data-act="up" data-list="${list}" data-k="${k}" aria-label="Monter ${esc(label)}" ${i===0?"disabled":""}>${I("chevl","rot")}</button><button type="button" data-act="down" data-list="${list}" data-k="${k}" aria-label="Descendre ${esc(label)}" ${i===n-1?"disabled":""}>${I("chevr","rot")}</button></span>`;
}
function familyCard(noTabs){
  const m=META[state.cat], oc=catById(state.openCat), cats=state.catOrder.map(catById), subs=state.subOrder[oc.id];
  const left=cats.map((c,i)=>{
    const inner=`<span class="mic" style="--c:${c.c}">${I(c.i)}</span><span class="mname">${esc(c.name)}${c.subs.length?"":`<small>À venir</small>`}</span>`;
    return state.edit
      ?`<div class="mitem edit" data-key="${c.id}" aria-current="${c.id===oc.id}"><span class="grip" aria-hidden="true">${I("grip")}</span>${inner}${mvButtons("cats",c.id,i,cats.length,c.name)}</div>`
      :`<button type="button" class="mitem${c.subs.length?"":" soon"}" data-open="${c.id}" data-press="1" aria-current="${c.id===oc.id}" style="--c:${c.c}">${inner}<span class="chev">${I("chevr")}</span></button>`;
  }).join("");
  const right=subs.length?subs.map((k,i)=>state.edit
      ?`<div class="sitem edit" data-key="${k}" aria-current="${k===state.cat}"><span class="grip" aria-hidden="true">${I("grip")}</span><span class="sic">${I(META[k].i)}</span><span class="sname"><b>${esc(CATS[k].name)}</b><small>${esc(META[k].sub)}</small></span>${mvButtons("sub:"+oc.id,k,i,subs.length,CATS[k].name)}</div>`
      :`<button type="button" class="sitem" data-cat="${k}" data-press="1" aria-current="${k===state.cat}"><span class="sic">${I(META[k].i)}</span><span class="sname"><b>${esc(CATS[k].name)}</b><small>${esc(META[k].sub)}</small></span><span class="chev">${I("chevr")}</span></button>`).join("")
    :`<p class="empty" style="padding:16px">Pas encore de fiches dans cette catégorie.</p>`;
  return `<section class="card" aria-labelledby="h-fam">
   <div class="cardhead"><p class="cardtitle" id="h-fam">${state.edit?"Glisse les lignes ou utilise les flèches pour changer l'ordre":"Catalogue"}</p>
    <div class="headact">${state.edit?`<button type="button" class="ghost sm" data-act="resetorder">Ordre par défaut</button><button type="button" class="btn sm" data-act="done">Terminé</button>`:`<span class="badge">${I("check")}${esc(m.norm||"NF C 15-100 (2024)")}</span><button type="button" class="ghost sm" data-act="edit" title="Réorganiser (ou appui long sur une ligne)">${I("move")}<span>Réorganiser</span></button>`}</div></div>
   <div class="catalog pane-${state.pane}${state.edit?" editing":""}">
    <div class="lpane sortable" data-sort="cats" role="list" aria-label="Catégories">${left}</div>
    <div class="rpane">
     <div class="rhead"><button type="button" class="iconbtn backbtn" data-back="1" aria-label="Retour aux catégories">${I("back")}</button><span class="mic sm" style="--c:${oc.c}">${I(oc.i)}</span><b>${esc(oc.name)}</b></div>
     <div class="sortable" data-sort="sub:${oc.id}" role="list" aria-label="Sous-catégories">${right}</div>
     ${oc.id==="elec"&&!state.edit?`<button type="button" class="sitem special" data-view="tableau"><span class="sic">${I("shield")}</span><span class="sname"><b>Créer un tableau électrique</b><small>Circuits, différentiels, rangées, nomenclature</small></span><span class="chev">${I("chevr")}</span></button>`:""}
    </div>
   </div>
   <dl class="facts"><div><dt>Fiche ouverte</dt><dd>${esc(catById(catOf(state.cat)).name)} › ${esc(CATS[state.cat].name)}</dd></div><div><dt>Repère clé</dt><dd>${esc(m.key)}</dd></div><div><dt>Norme</dt><dd class="ok">${esc(m.norm||"NF C 15-100 · en vigueur depuis 09/2025")}</dd></div></dl>
  </section>${noTabs?"":`
  <div class="tabs" role="group" aria-label="Mode"><button type="button" data-mode="choisir" aria-pressed="${state.mode==="choisir"}">${I("list")}Choisir un produit</button><button type="button" data-mode="probleme" aria-pressed="${state.mode==="probleme"}">${I("wrench")}Résoudre un problème</button></div>`}`;
}

/* ======================= PAGES : CATALOGUE > FAMILLE > FICHE ======================= */
const FAMDESC={sanitaire:"Robinetterie, WC, douche, baignoire, meubles, broyeurs et salle de bain accessible.",plomberie:"Tubes, raccords, vannes, évacuation, protection du réseau, traitement de l'eau, gaz, extérieur, étanchéité, supportage et piscine.",ccv:"Pompes à chaleur, climatisation, chauffage électrique et à eau, chaudières, chaufferie, eau chaude et ventilation.",pv:"Panneaux, onduleurs, batteries et règles 2026 de l'autoconsommation.",elec:"Protection, appareillage, câbles, éclairage, bornes de recharge et création de tableau.",connect:"Éclairage, prises et volets connectés, box et automatisations, portail, régulation du chauffage.",outillage:"Appareils de mesure et outillage électricien.",droguerie:"Fixations, chevilles et carrelage.",epi:"Protection individuelle pour l'électricien et le chantier.",pieces:"Pièces détachées chauffage, climatisation et sanitaire, et identification avec Exapièce."};
const FAMGUIDE={pieces:["https://www.tereva.fr/D-541890-exapiece-le-service-incontournable-de-la-piece-detachee","Service Exapièce (Téréva)","Identifier et commander une pièce détachée","puzzle"],plomberie:["https://claude.ai/artifact/9wj8f9Qe6ijuwL6ZGUd1Qc","Formation expert plomberie","12 modules, calculateurs, examen","drop"],pv:["https://claude.ai/artifact/Ut7oT1bHcbCnFRayDX83Tx","Formation expert photovoltaïque","10 modules, calculateurs, examen","sun"]};
function crumbs(parts){return `<nav class="crumbs" aria-label="Fil d'Ariane">${parts.map(([t,attr],i)=>i<parts.length-1?`<button type="button" class="crumb" ${attr}>${esc(t)}</button><span class="csep" aria-hidden="true">›</span>`:`<span class="crumb cur" aria-current="page">${esc(t)}</span>`).join("")}</nav>`;}
function catalogueView(){
  if(state.edit)return `<div class="cphead">${crumbs([["Catalogue",""]])}</div>`+familyCard(true);
  const cats=state.catOrder.map(catById),nf=cats.reduce((s,c)=>s+c.subs.length,0);
  return `<div class="pagehead"><div><h1>Catalogue</h1><p class="qhint" style="margin:0">${cats.filter(c=>c.subs.length).length} familles · ${nf} fiches conseil. Choisis une famille pour voir ses catégories.</p></div><button type="button" class="ghost sm" data-act="edit">${I("move")}<span>Réorganiser</span></button></div>
  <div class="famgrid">${cats.map(c=>{const n=c.subs.length;return `<button type="button" class="famtile${n?"":" soon"}" ${n?`data-fampage="${c.id}"`:"disabled"} style="--c:${c.c}"><span class="ftop"><span class="fic">${I(c.i)}</span><span class="fcount">${n?`${n} fiche${n>1?"s":""}`:"À venir"}</span></span><span class="ftxt"><b>${esc(c.name)}</b><small>${esc(FAMDESC[c.id]||"")}</small></span><span class="fcount2">${n?`${n} fiche${n>1?"s":""}`:"À venir"}</span>${n?`<span class="fchips">${state.subOrder[c.id].slice(0,4).map(k=>`<i>${esc(CATS[k].name)}</i>`).join("")}${n>4?`<i>+${n-4}</i>`:""}</span>`:""}<span class="fgo">Ouvrir ${I("chevr")}</span></button>`;}).join("")}</div>
  <section class="card"><p class="cardtitle" style="margin:0">Outils transverses</p><div class="shortgrid">
   <button type="button" class="short" data-view="tableau">${I("shield")}<span><b>Créer un tableau électrique</b><small>Circuits, rangées, nomenclature</small></span></button>
   <button type="button" class="short" data-view="plan3d">${I("box")}<span><b>Schéma 3D</b><small>Maquette, plan 2D, circuits</small></span></button>
   <button type="button" class="short" data-view="outils">${I("wrench")}<span><b>Outils et repères</b><small>Calculs, sections, diamètres, filetages</small></span></button>
   <button type="button" class="short" data-view="substitutions">${I("move")}<span><b>Produits de substitution</b><small>Rupture de stock : que proposer</small></span></button>
   <button type="button" class="short" data-view="panier">${I("list")}<span><b>Récapitulatif</b><small>${state.cart.length} bloc${state.cart.length>1?"s":""}</small></span></button></div></section>`;
}
function familleView(){
  const c=catById(state.openCat)||CATALOG[0],subs=state.subOrder[c.id],g=FAMGUIDE[c.id];
  return `<div class="cphead">${crumbs([["Catalogue",'data-view="catalogue"'],[c.name,""]])}</div>
  <section class="famhero" style="--c:${c.c}"><span class="fic big">${I(c.i)}</span><div><h1>${esc(c.name)}</h1><p>${esc(FAMDESC[c.id]||"")}</p><span class="badge">${subs.length} catégorie${subs.length>1?"s":""}</span></div>
   <button type="button" class="ghost sm" data-view="catalogue" style="margin-left:auto">${I("back")}<span>Catalogue</span></button></section>
  ${g?`<a class="guide wide" href="${g[0]}" target="_blank" rel="noopener"><span class="gico g1">${I(g[3])}</span><span><b>${esc(g[1])}</b><small>${esc(g[2])}</small></span><span class="chev">↗</span></a>`:""}
  <div class="subgrid">${subs.map(k=>{const m=META[k],C=CATS[k];return `<article class="subcard" style="--c:${c.c}">
   <button type="button" class="submain" data-gofiche="${k}:choisir"><span class="sic">${I(m.i)}</span><span><b>${esc(C.name)}</b><small>${esc(m.sub)}</small></span><span class="chev">${I("chevr")}</span></button>
   <dl><div><dt>Repère clé</dt><dd>${esc(m.key)}</dd></div><div><dt>Norme</dt><dd>${esc(m.norm||"NF C 15-100")}</dd></div></dl>
   <div class="subacts"><button type="button" class="ghost sm" data-gofiche="${k}:choisir">${I("list")}Choisir · ${C.questions.length} questions</button><button type="button" class="ghost sm" data-gofiche="${k}:probleme">${I("wrench")}Dépannage · ${C.problems.length} pannes</button></div></article>`;}).join("")}
  ${c.id==="elec"?`<article class="subcard" style="--c:${c.c}"><button type="button" class="submain" data-view="tableau"><span class="sic">${I("shield")}</span><span><b>Créer un tableau électrique</b><small>Circuits, différentiels, rangées, nomenclature</small></span><span class="chev">${I("chevr")}</span></button></article>`:""}</div>`;
}
function ficheHead(){
  const k=state.cat,m=META[k],C=CATS[k],c=catById(catOf(k)),subs=state.subOrder[c.id],i=subs.indexOf(k),prev=subs[i-1],next=subs[i+1];
  return `<div class="cphead">${crumbs([["Catalogue",'data-view="catalogue"'],[c.name,`data-fampage="${c.id}"`],[C.name,""]])}
   <span class="pn">${prev?`<button type="button" class="ghost sm" data-gofiche="${prev}:${state.mode}" title="${esc(CATS[prev].name)}">${I("chevl")}<span>${esc(CATS[prev].name)}</span></button>`:""}${next?`<button type="button" class="ghost sm" data-gofiche="${next}:${state.mode}" title="${esc(CATS[next].name)}"><span>${esc(CATS[next].name)}</span>${I("chevr")}</button>`:""}</span></div>
  <section class="famhero fiche" style="--c:${c.c}"><span class="fic big">${I(m.i)}</span><div><small class="kick">${esc(c.name)}</small><h1>${esc(C.name)}</h1><p>${esc(m.sub)}</p><span class="badge">${I("check")}${esc(m.norm||"NF C 15-100 (2024)")}</span></div>
   <button type="button" class="ghost sm" data-fampage="${c.id}" style="margin-left:auto">${I("back")}<span>${esc(c.name)}</span></button></section>
  <div class="specstrip">${m.specs.map(([a,b])=>`<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join("")}</div>
  <div class="tabs" role="group" aria-label="Mode"><button type="button" data-mode="choisir" aria-pressed="${state.mode==="choisir"}">${I("list")}Choisir un produit</button><button type="button" data-mode="probleme" aria-pressed="${state.mode==="probleme"}">${I("wrench")}Résoudre un problème</button></div>`;
}

function chooseView(){
  const C=CATS[state.cat], sel=answersFor(state.cat), a=fullAnswers(state.cat), r=C.rec(a), miss=missingQ(state.cat);
  const qs=visQ(state.cat).map((q,i)=>state.cat==="chauffage"&&(q.id==="piece"||q.id==="surf")?hQrow(q,i,sel):`<div class="qrow"><div class="qlabel"><span>Q${i+1}</span>${esc(q.q)}</div>${q.hint?`<p class="qhint">${esc(q.hint)}</p>`:""}<div class="chips">${q.opts.map(([v,l])=>`<button type="button" class="chip" data-q="${q.id}" data-v="${v}" aria-pressed="${sel[q.id]===v}"${chipDf(sel,q,v)}>${esc(l)}</button>`).join("")}</div>${numIn(q,sel)}</div>`).join("");
  return (typeof partBanner==="function"?partBanner():"")+`<section class="card" aria-labelledby="h-q"><div class="cardhead"><h2 class="cardtitle" id="h-q">Questions à poser au client</h2>${miss.length?`<button type="button" class="ghost sm" data-fillex="1" style="margin-left:auto">Remplir avec l'exemple</button>`:""}</div><p class="qhint" style="margin:0">Touche la réponse du client. En pointillés : valeur par défaut utilisée tant que la question n'a pas de réponse.</p>${qs}</section>
  <section class="card reco" aria-labelledby="h-r">
   <div class="recohead"><div class="avatar">${I("spark")}</div><div><small>Recommandation · ${esc(C.name)}</small><h2 id="h-r">${esc(r.title)}</h2><p>${esc(r.why)}</p></div><div class="recobtns">${FONC[state.cat]?`<button type="button" class="ghost sm" data-fonc="1" aria-pressed="${!!state.fonc}" aria-controls="foncbox">${I("gear")}Fonctionnement</button>`:""}${schemaFor(state.cat,a,r)?`<button type="button" class="ghost sm" data-schema="1" aria-pressed="${!!state.schema}" aria-controls="schemabox">${I("zap")}Schéma</button>`:""}</div></div>${state.fonc?foncPanel(state.cat,a):""}${state.schema?schemaPanel(state.cat,a,r):""}
   ${miss.length?`<div class="alert">${I("alert")}<span><b>${miss.length} question${miss.length>1?"s":""} sans réponse</b> (${miss.map(({i})=>"Q"+(i+1)).join(", ")}) : recommandation calculée avec les valeurs par défaut en pointillés.</span></div>`:""}
   <dl class="kv">${r.kv.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
   ${r.warns.map(w=>`<div class="alert">${I("alert")}<span>${esc(w)}</span></div>`).join("")}
   <div class="two">
    <div>${r.prod.length?`<p class="sub">Produits à proposer</p><ul class="list">${r.prod.map(p=>`<li>${tvA(p)}</li>`).join("")}</ul>`:""}${substBlock(r.prod)}${r.notes.length?`<p class="sub" style="margin-top:12px">À dire au client</p><ul class="list">${r.notes.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>`:""}</div>
    <div><p class="sub">${esc(r.normTitle||"Partie électrique (NF C 15-100)")}</p><ul class="list">${r.elec.map(p=>`<li>${esc(p)}</li>`).join("")}</ul></div>
   </div>
   <div class="actions"><button type="button" class="btn" id="copyr">${I("copy")}Copier le récap de l'appel</button><span class="toast" id="toastr" aria-live="polite"></span></div>
  </section>${state.cat==="chauffage"?roomsSummary(a):""}${state.cat==="onduleur"?ondCompare()+ondVizCard(a,r):""}${state.cat==="pv"?(()=>{const[oa,orr]=ondCtx();return ondVizCard(oa,orr);})():""}${state.cat!=="pv"&&state.cat!=="onduleur"?fvVizCard(state.cat,a,r):""}${typeof EP_GAMME==="function"?EP_GAMME(state.cat):""}${plvCard(state.cat)}${brandCard(state.cat)}${kitView(a,r)}`;
}

/* ======================= GAMMES DES MARQUES (noms vérifiés le 17/11/2026) ======================= */
const BRAND_INFO={
 Legrand:{c:"#e30613",url:"https://www.legrand.fr/pro/catalogue",lab:"Catalogue Legrand pro"},
 Schneider:{c:"#3dcd58",url:"https://www.se.com/fr/fr/",lab:"Schneider Electric France"},
 Atlantic:{c:"#e2001a",url:"https://www.atlantic.fr/",lab:"Atlantic"},
 Aldes:{c:"#0072bc",url:"https://www.aldes.fr/",lab:"Aldes"},
 "Delta Dore":{c:"#d4002a",url:"https://www.tereva.fr/C-454381-box-connectee/NW-50-delta-dore",lab:"Delta Dore sur Téréva"},
 Hager:{c:"#005ca9",url:"https://www.tereva.fr/C-454373-maison-connectee",lab:"Hager · rayon Maison connectée Téréva"},
 Somfy:{c:"#f6a800",url:"https://www.tereva.fr/C-454373-maison-connectee",lab:"Somfy · rayon Maison connectée Téréva"},
 Yokis:{c:"#6d4c9f",url:"https://www.tereva-direct.fr/A-394983-yokis-pack-pret-a-poser-radio-volet-roulant",lab:"Yokis sur Téréva"},
 Salus:{c:"#00a3e0",url:"https://www.tereva.fr/C-454381-box-connectee/NW-50-salus-control",lab:"Salus sur Téréva"},
 Comelit:{c:"#1d3c78",url:"https://www.tereva.fr/C-454381-box-connectee/NW-50-comelit",lab:"Comelit sur Téréva"},
 Came:{c:"#0a7c3e",url:"https://www.tereva.fr/C-402707-came",lab:"Came sur Téréva"},
 "Téréva":{c:"#00539f",url:"https://www.tereva.fr/",lab:"Téréva (distributeur, catalogue pro)"}
};
/* Lien produit vers Téréva : recherche limitée au site tereva.fr (le moteur interne du site n'accepte pas de lien direct vérifié) */
const TV_SEARCH=q=>"https://www.google.com/search?q="+encodeURIComponent("site:tereva.fr "+q);
const tvq=n=>String(n).split(/ \(| : | — | – |, /)[0].replace(/[«»"]/g,"").trim();
const tvA=(n,cls="tvl")=>`<a class="${cls}" href="${TV_SEARCH(tvq(n))}" target="_blank" rel="noopener" title="Voir sur Téréva">${esc(n)}<span aria-hidden="true"> ↗</span></a>`;
/* ----- Produits de substitution (données dans substitutions.js) ----- */
const substList=(prods,skip=[])=>{const seen=new Set(skip.map(p=>(substFor(p)||{}).k).filter(Boolean)),out=[];(prods||[]).forEach(p=>{const r=substFor(p);if(r&&!seen.has(r.k)){seen.add(r.k);out.push([p,r]);}});return out;};
const substSay=(a,w,l)=>`Je n'ai plus ce produit en stock, mais je peux vous proposer : ${/^.[a-zà-ÿ]/.test(a)?a.charAt(0).toLowerCase()+a.slice(1):a}. ${w}${l==="eq"?" Ça fait exactement le même travail.":l==="dep"?" C'est une solution pour vous dépanner en attendant.":" On regarde ensemble si ça vous convient ?"}`;
const substItem=(r,open,full)=>{const ri=SUBST.indexOf(r);return `<details class="sbx"${open?" open":""}><summary><span class="sbk">${esc(r.k)}</span><small>${r.alt.length} solution${r.alt.length>1?"s":""}</small></summary><div class="sbbody"><p class="sbc"><b>À garder identique :</b> ${esc(r.crit)}</p><ul class="list sbl">${r.alt.map(([n,w],j)=>{const l=substLvl(r.k,n),t=SUBST_LVLTXT[l];return `<li><span class="sbh"><span class="sblv ${l}" title="${esc(t[1])}">${t[0]}</span>${tvA(n)}</span><span class="sbw">${esc(w)}</span>${full?`<span class="sbsay">« ${esc(substSay(n,w,l))} »</span><span class="sbact"><button type="button" class="ghost sm" data-subsay="${ri}:${j}">${I("copy")}<span>Copier la phrase</span></button><button type="button" class="ghost sm" data-subadd="${ri}:${j}">${I("list")}<span>Ajouter au récap</span></button></span>`:""}</li>`;}).join("")}</ul>${r.note?`<p class="sbn">${I("alert")}<span>${esc(r.note)}</span></p>`:""}</div></details>`;};
const substBlock=(prods,skip=[],title="Si rupture ou autre besoin : produits de substitution")=>{const l=substList(prods,skip);return l.length?`<div class="subst"><p class="sub">${esc(title)}</p>${l.map(([,r])=>substItem(r)).join("")}</div>`:"";};
const substText=prods=>{const l=substList(prods);return l.length?["","Substitutions possibles :",...l.map(([,r])=>`- ${r.k} : ${r.alt.map(a=>a[0]).join(" / ")} (garder : ${r.crit})`)]:[];};
function substPage(){
 const q=state.subq||"",f=state.subf||"",cnt=k=>SUBST.filter(r=>r.f===k).length;
 return `<section class="card" id="substcard"><h2 class="cardtitle">Rupture de stock : que proposer ?</h2>
  <p class="qhint" style="margin-top:0">Tape le produit manquant ou choisis une famille. Pour chaque produit : ce qui doit rester identique, puis les solutions à proposer.</p>
  <label class="qf" for="subq"><span>Produit en rupture</span><input type="search" id="subq" placeholder="ex. disjoncteur, cartouche, MC4, tête thermostatique…" value="${esc(q)}" autocomplete="off"></label>
  <div class="chips sbfam" role="group" aria-label="Famille"><button type="button" class="chip" data-subf="" aria-pressed="${!f}">Toutes <small>${SUBST.length}</small></button>${SUBST_FAM.map(([k,l])=>`<button type="button" class="chip" data-subf="${k}" aria-pressed="${f===k}">${esc(l)} <small>${cnt(k)}</small></button>`).join("")}</div>
  <div class="sblegend">${Object.entries(SUBST_LVLTXT).map(([k,[t,d]])=>`<span><span class="sblv ${k}">${t}</span> ${esc(d)}</span>`).join("")}</div>
  <div id="sublist" style="margin-top:10px">${SUBST.map(r=>`<div class="sbrow" data-f="${r.f}" data-sb="${esc(norm(r.k+" "+r.crit+" "+r.alt.map(a=>a.join(" ")).join(" ")))}">${substItem(r,false,true)}</div>`).join("")}</div>
  <p class="qhint" id="subnone" hidden>Aucun produit trouvé. Essaie un mot plus court ou une autre famille.</p>
  <span class="toast" id="toastsb" aria-live="polite"></span></section>
 <section class="card"><h2 class="cardtitle">Équivalences de gammes entre marques</h2>
  <p class="qhint" style="margin-top:0">Pour proposer la même chose chez une autre marque, et les pièges à éviter.</p>
  <div class="sbeqg">${SUBST_EQUIV.map(([a,b,c,d,e])=>`<div class="sbeqc"><b>${esc(a)}</b><dl>${[["Legrand",b],["Schneider",c],["Hager",d]].map(([m,v])=>`<dt>${m}</dt><dd>${esc(v)}</dd>`).join("")}</dl><p class="sbn">${I("alert")}<span>${esc(e)}</span></p></div>`).join("")}</div></section>`;
}
function substView(){
 return `<div class="cphead"><div><h1>Produits de substitution</h1><p class="qhint" style="margin:0">Rupture de stock ou autre besoin : quoi proposer à la place, et ce qui doit rester identique.</p></div></div>
  ${substPage()}`;
}
function substFilter(){const g=$("subq");if(!g)return;const v=norm(g.value.trim()),ws=v.split(/\s+/).filter(Boolean),f=state.subf||"";let n=0;document.querySelectorAll("#sublist .sbrow").forEach(x=>{const ok=(!f||x.dataset.f===f)&&ws.every(w=>x.dataset.sb.includes(w));x.hidden=!ok;if(ok)n++;const d=x.querySelector("details");if(d)d.open=!!v&&ok&&n<=3;});const none=$("subnone");if(none)none.hidden=n>0;}
const BRANDS={
 appareillage:[["Legrand","Céliane","Déco, nombreuses finitions ; version connectée (with Netatmo)"],["Legrand","dooxie","Moderne, ronde ou carrée"],["Legrand","Mosaic","Blanc épuré, plus de 70 fonctions"],["Legrand","Altège","Style italien, matières"],["Legrand","Neptune","Essentiels, idéal rénovation"],["Legrand","Plexo","Étanche : extérieur, garage, pièces humides"],["Schneider","Odace","Personnalisable"],["Schneider","Unica","Design, compatible domotique"],["Schneider","Ovalis","Essentiel"],["Schneider","Mureva Styl","Étanche IP55"]],
 eclairage:[["Legrand","Boîte DCL / Batibox","Boîtes d'encastrement et points de centre"],["Legrand","Plexo","Détecteurs et appareillage étanche"],["Schneider","Argus","Détecteurs de mouvement et de présence"],["Schneider","Mureva Styl","Appareillage étanche extérieur"]],
 prot:[["Legrand","Drivia","Coffrets, portes, peignes (verticaux 3 rangées…)"],["Legrand","DX3","Disjoncteurs et différentiels (DX3-ID 63 A, type F)"],["Legrand","Drivia with Netatmo","Tableau connecté, mesure"],["Schneider","Resi9 XE","Protection embrochable"],["Schneider","Resi9 XP","Protection peignable"],["Schneider","Resi9","Coffrets de distribution, GTL saillie / encastrée"],["Schneider","Resi9 Connect","Coffret de communication"]],
 cables:[["Legrand","Batibox","Boîtes d'encastrement placo / maçonnerie"],["Legrand","Goulottes, moulures, GTL","Dont Planet Wattohm"]],
 irve:[["Legrand","Green'up","Prise renforcée, Green'up Access prêt-à-poser, Green'up Home"],["Schneider","Mureva EVlink","Prise renforcée + kit protection, pilotable Wiser"],["Schneider","EVlink","Bornes de recharge"]],
 eclco:[["Delta Dore","Tyxia","Récepteurs et émetteurs radio X3D (pack va-et-vient 501, émetteur 2600)"],["Legrand","Céliane / dooxie with Netatmo","Interrupteurs connectés, compensateur LED"],["Hager","Micromodules radio","Émetteurs et récepteurs"],["Somfy","Récepteurs éclairage","Compatibles box Somfy"]],
 priseco:[["Legrand","Céliane / dooxie with Netatmo","Prises 16 A connectées avec mesure, prise mobile"],["Legrand","Sortie de câble connectée","Fil pilote 3 000 W"]],
 voletco:[["Delta Dore","Tyxia 5630 / 5730 / 3730 / 642","Récepteurs radio et filaire, packs volets"],["Legrand","dooxie / Céliane with Netatmo","Commande de volet connectée, prêt-à-poser centralisation"],["Yokis","MVR500ER","Pack prêt-à-poser radio, centralisable par fil pilote"],["Somfy","io / RTS","Moteurs radio d'origine"]],
 domobox:[["Delta Dore","Tydom Home","Sécurité, thermique, ouvrants, éclairage, consommations"],["Legrand","with Netatmo / Home + Control","Pack de démarrage, automatisations à conditions multiples"],["Schneider","Wiser","Chauffage, éclairage, volets, mesure"],["Salus","Box connectée","Chauffage"],["Comelit","Box connectée","Interphonie, sécurité"]],
 portailco:[["Came","Connect Line (BXV400, BXV600, AXI)","Kits 24 V, passerelle CONNECT GW"],["Came","AX030K01, First Line","Kits portail battant"],["Hager","TRM694G","Micromodule radio contact sec"]],
 regul:[["Legrand","Céliane / Mosaic with Netatmo","Appareillage connecté"],["Legrand","Drivia with Netatmo","Tableau connecté"],["Schneider","Wiser","Chauffage, éclairage, volets, mesure, recharge VE"],["Atlantic","Cozytouch / CozyBox","Pilotage des radiateurs et PAC air/air Atlantic"]],
 chauffage:[["Atlantic","Divali","Inertie sèche, connecté"],["Atlantic","Galapagos","Inertie fluide, connecté"],["Atlantic","Nirvana Néo","Inertie sèche (fonte), connecté"],["Atlantic","Irisium / Agilia / Calissia / Tatou","Radiateurs connectés"],["Atlantic","Solius / Accessio / Oniris","Autres gammes radiateurs"]],
 ecs:[["Atlantic","Chauffeo","Chauffe-eau électrique"],["Atlantic","Zeneo","ACI hybride, résistance stéatite"],["Atlantic","Egéo","Thermodynamique sur air ambiant"],["Atlantic","Calypso","Thermodynamique mural / split"],["Atlantic","Aquacosy AV","Thermodynamique + ventilation"],["Aldes","T.Flow Hygro+","Chauffe-eau thermodynamique + VMC hygro"]],
 pac:[["Atlantic","Alféa Extensa A.I.","PAC air/eau"],["Atlantic","Alféa Excellia A.I. / HP A.I.","Air/eau haute performance, remplacement de chaudière"],["Atlantic","Alféa Hybrid / Hybea","Hybride PAC + chaudière gaz"],["Atlantic","Geolia","Géothermie"]],
 pacaa:[["Atlantic","Takao M3 / Takao Line","Mural réversible, mono ou multi-split"],["Atlantic","Zenkeo / Kazendo","Mural réversible"],["Atlantic","Shogun (Zone Control)","Gainable avec zonage"],["Aldes","T.One AquaAIR","PAC air/air triple service : chauffage par l'air, rafraîchissement, eau chaude"],["Atlantic","Explorer / Calypso","Chauffe-eau thermodynamique (complément eau chaude)"]],
 clim:[["Atlantic","Takao","Mural air/air réversible (Takao M3, Takao Line)"],["Atlantic","Zenkeo / Kazendo","Air/air réversible"],["Atlantic","Shogun (Zone Control)","Gainable"],["Aldes","T.One Air","PAC air/air par gaines"]],
 vmc:[["Aldes","EasyHOME Auto","Simple flux autoréglable"],["Aldes","EasyHOME Hygro (Compact, Premium, Microwatt)","Simple flux hygroréglable"],["Aldes","EasyHOME SensAir / PureAir","Simple flux à détection des polluants"],["Aldes","InspirAIR (Side, Top, Home)","Double flux, purification d'air"],["Aldes","T.Flow Hygro+","VMC hygro + chauffe-eau thermodynamique"]]
};
BRANDS.com=[["Legrand","Coffret de communication / Full Media","Coffrets tout RJ45, prises RJ45 cat. 6"],["Schneider","Resi9 Connect","Coffret de communication résidentiel, prises Odace RJ45"]];
/* ======================= SCHÉMA 3D + PLAN 2D + PRODUIT 3D POUR TOUTES LES FICHES ======================= */
/* Bibliothèque d'objets : n = nom, d = description, s = [largeur, hauteur, profondeur] en m, c = couleur, b = construction */
const FVK={
 tableau:{n:"Tableau électrique",d:"Coffret modulaire : interrupteurs différentiels 30 mA en tête de rangée, disjoncteurs divisionnaires, 20 % de réserve.",s:[0.55,0.7,0.12],c:"#f3f4f6",b:(G,s)=>{G.box(...s,0,0,0,"#f3f4f6");for(let r=0;r<3;r++){G.box(0.46,0.13,0.05,0,0.2-r*0.2,0.07,"#fafafa");G.box(0.06,0.11,0.06,-0.19,0.2-r*0.2,0.08,["#7c3aed","#0d9488","#2563eb"][r]);for(let i=0;i<7;i++)G.box(0.035,0.1,0.055,-0.13+i*0.045,0.2-r*0.2,0.08,"#ffffff");}}},
 disj:{n:"Disjoncteur divisionnaire",d:"Protège un circuit contre les surcharges et courts-circuits ; calibre selon la section (16 A en 1,5 mm², 20 A en 2,5 mm²).",s:[0.018,0.09,0.07],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.box(0.012,0.02,0.02,0,0.005,0.04,"#1f2937");}},
 diff:{n:"Interrupteur différentiel 30 mA",d:"Protège les personnes : coupe dès 30 mA de fuite. Type AC, A ou F selon les circuits protégés.",s:[0.036,0.09,0.07],c:"#2563eb",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.box(0.03,0.02,0.02,0,0.005,0.04,"#2563eb");G.box(0.01,0.008,0.01,0.008,-0.025,0.036,"#facc15");}},
 coffret:{n:"Coffret de protection",d:"Petit coffret modulaire étanche : différentiel + disjoncteur dédiés (borne, PAC, extérieur).",s:[0.25,0.3,0.12],c:"#e5e7eb",b:(G,s)=>{G.box(...s,0,0,0,"#e5e7eb");G.box(0.2,0.12,0.02,0,0,0.065,"#93c5fd",{op:0.6});}},
 prise:{n:"Prise de courant 2P+T 16 A",d:"Socle à éclips de terre et obturateurs ; 8 prises max par circuit 1,5 mm² / 16 A, 12 en 2,5 mm² / 20 A.",s:[0.08,0.08,0.03],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.cyl(0.026,0.026,0.008,0,0,0.017,"#e5e7eb","z");G.cyl(0.004,0.004,0.01,-0.01,0,0.02,"#1f2937","z");G.cyl(0.004,0.004,0.01,0.01,0,0.02,"#1f2937","z");}},
 inter:{n:"Interrupteur / commande",d:"Simple allumage, va-et-vient ou bouton-poussoir ; placé à 0,80–1,30 m du sol.",s:[0.08,0.08,0.03],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.box(0.05,0.05,0.012,0,0,0.018,"#f8fafc");G.box(0.05,0.004,0.003,0,0,0.025,"#cbd5e1");}},
 lampe:{n:"Point lumineux (DCL + luminaire)",d:"Douille DCL au plafond : le luminaire se branche sans outil. 8 points max par circuit 16 A.",s:[0.3,0.35,0.3],c:"#ffd23f",b:(G)=>{G.cyl(0.004,0.004,0.25,0,0.05,0,"#6b7280");G.cyl(0.03,0.15,0.12,0,-0.12,0,"#f8fafc");G.sph(0.045,0,-0.17,0,"#ffd23f",{glow:1});}},
 spot:{n:"Spot encastré LED",d:"Spot basse consommation, boîtier d'encastrement adapté au placo et à l'isolant.",s:[0.09,0.05,0.09],c:"#ffd23f",b:(G)=>{G.cyl(0.045,0.045,0.012,0,0,0,"#e5e7eb");G.cyl(0.03,0.03,0.006,0,-0.008,0,"#ffd23f",null,{glow:1});}},
 ruban:{n:"Ruban LED + alimentation",d:"Ruban basse tension (12 / 24 V) alimenté par un driver ; profilé alu conseillé.",s:[1.2,0.02,0.02],c:"#ffd23f",b:(G,s)=>{G.box(...s,0,0,0,"#cbd5e1");G.box(s[0]-0.02,0.008,0.004,0,0,0.012,"#ffe066",{glow:1});}},
 detect:{n:"Détecteur de mouvement",d:"Allume selon la présence et la luminosité ; idéal couloir, garage, extérieur.",s:[0.08,0.08,0.06],c:"#ffffff",b:(G)=>{G.box(0.08,0.08,0.02,0,0,-0.02,"#ffffff");G.sph(0.035,0,0,0.01,"#e2e8f0");}},
 boite:{n:"Boîte de dérivation / connexion",d:"Connexions sous bornes automatiques, accessible ; jamais noyée sans couvercle.",s:[0.08,0.08,0.05],c:"#d1d5db",b:(G,s)=>{G.box(...s,0,0,0,"#d1d5db");G.cyl(0.03,0.03,0.006,0,0,0.027,"#e5e7eb","z");}},
 touret:{n:"Couronne de câble",d:"Câble U-1000 R2V ou fils H07V-U sous gaine ICTA, section selon le calibre.",s:[0.3,0.3,0.1],c:"#111827",b:(G)=>{G.tor(0.11,0.03,0,0,0,"#111827");G.tor(0.09,0.02,0,0,0.02,"#1f2937");}},
 borne:{n:"Borne de recharge (wallbox)",d:"7,4 kW en monophasé, 11 kW en tri ; circuit dédié, différentiel type A ou B selon la borne.",s:[0.3,0.4,0.14],c:"#1f2937",b:(G,s)=>{G.box(...s,0,0,0,"#1f2937");G.box(0.18,0.06,0.01,0,0.08,0.075,"#22c55e",{glow:1});G.cyl(0.035,0.035,0.06,0.1,-0.12,0.09,"#111827","x");G.tor(0.12,0.012,0.22,-0.1,0.05,"#111827");}},
 priseve:{n:"Prise renforcée véhicule",d:"Prise 3,7 kW (16 A permanents), circuit 2,5 mm² / 20 A dédié.",s:[0.12,0.14,0.08],c:"#f1f5f9",b:(G,s)=>{G.box(...s,0,0,0,"#f1f5f9");G.box(0.08,0.06,0.02,0,0.02,0.045,"#3b82f6");}},
 linky:{n:"Compteur et disjoncteur d'abonné",d:"Compteur communicant + disjoncteur de branchement (AGCP) réglé selon l'abonnement.",s:[0.2,0.32,0.1],c:"#d9f99d",b:(G,s)=>{G.box(0.2,0.2,0.1,0,0.06,0,"#d9f99d");G.box(0.12,0.05,0.01,0,0.1,0.055,"#14532d");G.box(0.12,0.1,0.08,0,-0.12,0,"#f1f5f9");}},
 radiateur:{n:"Radiateur électrique",d:"Inertie ou rayonnant, classe II, fil pilote ; sortie de câble à 0,25 m du sol mini.",s:[0.9,0.55,0.08],c:"#f1f5f9",b:(G,s)=>{G.box(...s,0,0,0,"#f1f5f9");for(let i=0;i<9;i++)G.box(0.06,0.48,0.01,-0.4+i*0.1,0,0.045,"#e2e8f0");G.box(0.12,0.05,0.02,0.33,0.24,0.05,"#94a3b8");}},
 radeau:{n:"Radiateur à eau",d:"Raccordé au circuit de chauffage (PAC ou chaudière) avec robinet thermostatique et té de réglage.",s:[0.9,0.6,0.1],c:"#ffffff",b:(G,s)=>{for(let i=0;i<10;i++)G.box(0.075,0.6,0.09,-0.4+i*0.09,0,0,"#ffffff");G.cyl(0.02,0.02,0.08,-0.47,0.22,0,"#e5e7eb");}},
 ssv:{n:"Sèche-serviettes",d:"Radiateur échelle pour salle de bain ; respecter les volumes (classe II, IP adapté).",s:[0.5,1.1,0.08],c:"#f8fafc",b:(G)=>{G.cyl(0.015,0.015,1.1,-0.23,0,0,"#f8fafc");G.cyl(0.015,0.015,1.1,0.23,0,0,"#f8fafc");for(let i=0;i<12;i++)G.cyl(0.01,0.01,0.46,0,-0.5+i*0.09,0,"#f8fafc","z");}},
 thermostat:{n:"Thermostat / programmateur",d:"Régule la température pièce par pièce ; fil pilote ou commande radio.",s:[0.09,0.09,0.025],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.box(0.06,0.035,0.004,0,0.012,0.014,"#0f172a");G.cyl(0.012,0.012,0.006,0,-0.025,0.014,"#e5e7eb","z");}},
 trame:{n:"Trame chauffante (plancher)",d:"Câble ou trame noyé sous le revêtement, piloté par thermostat avec sonde de sol.",s:[2,0.02,1.4],c:"#ff3d00",b:(G,s)=>{G.box(s[0],0.01,s[2],0,0,0,"#cfd8dc",{op:0.6});for(let i=0;i<12;i++)G.box(s[0]-0.15,0.012,0.015,0,0.008,-s[2]/2+0.1+i*(s[2]-0.2)/11,"#ff3d00",{glow:1});}},
 ballon:{n:"Chauffe-eau électrique",d:"Ballon à accumulation ; groupe de sécurité 7 bar obligatoire sur l'eau froide.",s:[0.56,1.2,0.56],c:"#f8fafc",b:(G)=>{G.cyl(0.28,0.28,1.0,0,0,0,"#f8fafc");G.sph(0.28,0,0.5,0,"#f8fafc",{half:1});G.sph(0.28,0,-0.5,0,"#f8fafc",{half:-1});G.box(0.1,0.08,0.02,0,-0.4,0.28,"#334155");}},
 cet:{n:"Chauffe-eau thermodynamique",d:"Pompe à chaleur sur ballon : 2 à 3 fois moins d'énergie ; gaines d'air Ø160 si sur air extérieur.",s:[0.62,1.85,0.62],c:"#f8fafc",b:(G)=>{G.cyl(0.3,0.3,1.4,0,-0.2,0,"#f8fafc");G.cyl(0.31,0.31,0.4,0,0.7,0,"#e2e8f0");G.cyl(0.08,0.08,0.15,-0.12,0.95,0,"#1f2937");G.cyl(0.08,0.08,0.15,0.12,0.95,0,"#1f2937");}},
 groupe:{n:"Groupe de sécurité",d:"Soupape 7 bar + clapet + robinet sur l'arrivée d'eau froide du ballon, avec siphon à l'égout.",s:[0.12,0.2,0.1],c:"#d4a017",b:(G)=>{G.cyl(0.022,0.022,0.18,0,0,0,"#c9a227");G.cyl(0.03,0.03,0.05,0,0.02,0,"#c9a227","x");G.box(0.06,0.02,0.02,0.04,0.06,0,"#dc2626");G.cyl(0.03,0.02,0.05,0,-0.11,0,"#e5e7eb");}},
 siphon:{n:"Siphon",d:"Garde d'eau ≈ 50 mm contre les odeurs ; démontable pour l'entretien.",s:[0.12,0.25,0.08],c:"#e5e7eb",b:(G)=>{G.cyl(0.02,0.02,0.15,0,0.05,0,"#e5e7eb");G.cyl(0.035,0.035,0.08,0,-0.07,0,"#e5e7eb");}},
 split:{n:"Unité intérieure murale",d:"Split réversible posé en hauteur ; liaisons frigorifiques isolées et évacuation des condensats.",s:[0.85,0.29,0.22],c:"#f8fafc",b:(G,s)=>{G.box(...s,0,0,0,"#f8fafc");G.box(0.8,0.03,0.02,0,-0.11,0.11,"#cbd5e1");G.box(0.05,0.015,0.005,0.33,0.06,0.112,"#22c55e",{glow:1});}},
 ue:{n:"Unité extérieure (PAC / clim)",d:"Sur supports ou socle anti-vibratile, dégagée ; sectionneur de proximité obligatoire.",s:[0.85,0.65,0.32],c:"#e5e7eb",b:(G,s)=>{G.box(...s,0,0,0,"#e5e7eb");G.cyl(0.22,0.22,0.02,-0.12,0,0.165,"#1f2937","z");G.tor(0.2,0.012,-0.12,0,0.18,"#94a3b8",{flat:1});G.box(0.4,0.02,0.01,-0.12,0,0.18,"#94a3b8");G.box(0.02,0.4,0.01,-0.12,0,0.18,"#94a3b8");for(let i=0;i<5;i++)G.box(0.18,0.01,0.01,0.29,0.2-i*0.1,0.165,"#94a3b8");}},
 hydro:{n:"Module hydraulique",d:"Partie intérieure de la PAC air/eau : échangeur, circulateur, appoint électrique, régulation.",s:[0.45,0.8,0.35],c:"#f8fafc",b:(G,s)=>{G.box(...s,0,0,0,"#f8fafc");G.box(0.25,0.08,0.01,0,0.25,0.18,"#0f172a");}},
 sectionneur:{n:"Sectionneur de proximité",d:"Coupure visible près de l'unité extérieure, IP65.",s:[0.12,0.16,0.09],c:"#9ca3af",b:(G,s)=>{G.box(...s,0,0,0,"#9ca3af");G.box(0.04,0.06,0.03,0,0,0.05,"#dc2626");}},
 caisson:{n:"Caisson VMC",d:"Placé en combles, piquages cuisine / sanitaires et rejet en toiture Ø125–160 ; circuit 2 A dédié.",s:[0.55,0.25,0.45],c:"#f1f5f9",b:(G,s)=>{G.box(...s,0,0,0,"#f1f5f9");[[-0.18,0],[0,0],[0.18,0]].forEach(([x])=>G.cyl(0.04,0.04,0.1,x,0,0.27,"#d1d5db","z"));G.cyl(0.07,0.07,0.12,0,0.18,0,"#d1d5db");}},
 caissondf:{n:"VMC double flux",d:"Récupère la chaleur de l'air extrait (échangeur) ; 4 gaines isolées : insufflation, extraction, air neuf, rejet.",s:[0.8,0.3,0.6],c:"#f1f5f9",b:(G,s)=>{G.box(...s,0,0,0,"#f1f5f9");[[-0.3,-0.2],[-0.3,0.2],[0.3,-0.2],[0.3,0.2]].forEach(([x,z])=>G.cyl(0.075,0.075,0.12,x,0.2,z,"#d1d5db"));}},
 bouche:{n:"Bouche d'extraction",d:"Cuisine, salle de bain, WC ; débits fixés par la réglementation, à nettoyer régulièrement.",s:[0.16,0.16,0.04],c:"#f8fafc",b:(G)=>{G.cyl(0.08,0.08,0.02,0,0,0,"#f8fafc","z");G.cyl(0.05,0.05,0.025,0,0,0.01,"#cbd5e1","z");}},
 entree:{n:"Entrée d'air",d:"Dans les pièces sèches (menuiseries) ; jamais obstruée.",s:[0.35,0.05,0.04],c:"#f8fafc",b:(G,s)=>{G.box(...s,0,0,0,"#f8fafc");for(let i=0;i<8;i++)G.box(0.02,0.03,0.01,-0.14+i*0.04,0,0.022,"#94a3b8");}},
 panneau:{n:"Panneau photovoltaïque",d:"Module 400–500 Wc, cellules monocristallines.",s:[1.1,0.04,1.7],c:"#1e3a8a",b:(G,s)=>{G.box(...s,0,0,0,"#cbd5e1");G.box(1.06,0.01,1.66,0,0.022,0,"#1e3a8a");}},
 onduleur:{n:"Onduleur",d:"Transforme le courant continu des panneaux en 230 V alternatif.",s:[0.45,0.55,0.18],c:"#e5e7eb",b:(G,s)=>{G.box(...s,0,0,0,"#e5e7eb");G.box(0.2,0.08,0.01,0,0.12,0.095,"#0f172a");}},
 batterie:{n:"Batterie de stockage",d:"Lithium fer phosphate (LFP), sur onduleur hybride ou couplée en AC.",s:[0.6,0.9,0.25],c:"#f3f4f6",b:(G,s)=>{G.box(...s,0,0,0,"#f3f4f6");for(let i=0;i<4;i++)G.box(0.08,0.02,0.01,-0.15+i*0.1,0.3,0.13,i<3?"#22c55e":"#d1d5db",{glow:1});}},
 box:{n:"Box internet / passerelle",d:"Relie thermostats et appareils connectés ; dans la GTL ou le coffret de communication.",s:[0.25,0.18,0.05],c:"#111827",b:(G,s)=>{G.box(...s,0,0,0,"#111827");G.box(0.02,0.006,0.005,0.08,0.06,0.028,"#22c55e",{glow:1});}},
 chaudiere:{n:"Chaudière murale",d:"Gaz ou fioul à condensation : brûleur, échangeur, circulateur, vase d'expansion, carte électronique.",s:[0.45,0.75,0.35],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.box(0.2,0.06,0.01,0,-0.25,0.18,"#0f172a");G.cyl(0.05,0.05,0.2,0,0.47,0,"#e5e7eb");}},
 circulateur:{n:"Circulateur",d:"Pompe qui fait circuler l'eau de chauffage ; vérifier calibre, entraxe et alimentation.",s:[0.16,0.16,0.14],c:"#dc2626",b:(G)=>{G.cyl(0.05,0.05,0.12,0,0,0,"#dc2626","x");G.cyl(0.06,0.06,0.06,0,0,0.07,"#1f2937","z");}},
 v3v:{n:"Vanne 3 voies",d:"Bascule l'eau chaude entre chauffage et sanitaire ; moteur et corps se remplacent séparément.",s:[0.12,0.15,0.12],c:"#c9a227",b:(G)=>{G.cyl(0.025,0.025,0.12,0,0,0,"#c9a227","x");G.cyl(0.025,0.025,0.06,0,-0.03,0,"#c9a227");G.box(0.06,0.06,0.06,0,0.06,0,"#1f2937");}},
 carte:{n:"Carte électronique",d:"Pilote l'appareil ; commander avec la référence exacte relevée sur la carte ou la plaque signalétique.",s:[0.2,0.14,0.02],c:"#15803d",b:(G,s)=>{G.box(...s,0,0,0,"#15803d");G.box(0.04,0.03,0.01,-0.05,0.02,0.012,"#111827");G.box(0.02,0.04,0.012,0.05,-0.02,0.012,"#9ca3af");}},
 compresseur:{n:"Compresseur",d:"Cœur du circuit frigorifique ; remplacement réservé à un frigoriste habilité.",s:[0.22,0.3,0.22],c:"#111827",b:(G)=>{G.cyl(0.1,0.1,0.28,0,0,0,"#111827");}},
 coffretcom:{n:"Coffret de communication",d:"Dans la GTL : arrivée opérateur (DTIO), box, brassage des prises RJ45 et module TV ; Grade 2TV ou 3TV.",s:[0.4,0.5,0.1],c:"#f1f5f9",b:(G,s)=>{G.box(...s,0,0,0,"#f1f5f9");for(let i=0;i<8;i++)G.box(0.03,0.025,0.02,-0.12+i*0.035,0.1,0.055,"#16a34a");G.box(0.25,0.08,0.03,0,-0.08,0.06,"#111827");G.box(0.1,0.05,0.02,0.1,-0.19,0.055,"#475569");}},
 priserj:{n:"Prise RJ45",d:"Catégorie 6 ou 6a blindée, raccordée en T568A ou T568B (le même aux deux bouts).",s:[0.08,0.08,0.03],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.box(0.03,0.022,0.01,0,0,0.017,"#1f2937");G.box(0.012,0.005,0.004,0,0.013,0.022,"#16a34a");}},
 prisetv:{n:"Prise TV / SAT",d:"Prise coaxiale 75 Ω : sortie TV (mâle) et SAT (F) ; finale ou de passage.",s:[0.08,0.08,0.03],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.cyl(0.009,0.009,0.015,-0.015,0,0.02,"#cbd5e1","z");G.cyl(0.007,0.007,0.015,0.017,0,0.02,"#c9a227","z");}},
 cablerj:{n:"Câble RJ45 (cat. 6 / 6a)",d:"4 paires torsadées sous blindage : cat. 6 F/UTP pour le Grade 2TV, cat. 6a F/FTP pour le Grade 3TV.",s:[0.3,0.12,0.3],c:"#16a34a",b:(G)=>{G.cyl(0.032,0.032,0.24,0,0,0,"#16a34a","x");const C=["#f97316","#16a34a","#2563eb","#92400e"];C.forEach((c,i)=>{const a=i*Math.PI/2;G.cyl(0.008,0.008,0.08,0.15,Math.sin(a)*0.014,Math.cos(a)*0.014,c,"x");G.cyl(0.006,0.006,0.08,0.15,Math.sin(a)*0.014+0.005,Math.cos(a)*0.014+0.004,"#ffffff","x");});G.cyl(0.03,0.03,0.02,0.115,0,0,"#cbd5e1","x");}},
 coax:{n:"Câble coaxial 75 Ω",d:"Âme cuivre, isolant, feuillard + tresse, gaine : 17 VATC classe A pour la TV et le satellite.",s:[0.3,0.08,0.08],c:"#f8fafc",b:(G)=>{G.cyl(0.035,0.035,0.2,-0.04,0,0,"#f8fafc","x");G.cyl(0.032,0.032,0.04,0.08,0,0,"#cbd5e1","x");G.cyl(0.026,0.026,0.04,0.12,0,0,"#e5e7eb","x");G.cyl(0.006,0.006,0.05,0.16,0,0,"#b87333","x");}},
 antenne:{n:"Antenne TV (râteau)",d:"Capte la TNT ; descente en coaxial vers le répartiteur du coffret.",s:[0.9,0.9,0.3],c:"#9ca3af",b:(G)=>{G.cyl(0.015,0.015,0.9,0,0,0,"#9ca3af");G.cyl(0.01,0.01,0.8,0,0.3,0,"#9ca3af","z");for(let i=0;i<8;i++)G.cyl(0.005,0.005,0.3-i*0.02,0,0.3,-0.35+i*0.1,"#cbd5e1","x");}},
 chaudmur:{n:"Chaudière murale à condensation",d:"Brûleur, échangeur, circulateur, vanne 3 voies, vase d'expansion et carte électronique dans un seul boîtier ; ventouse pour les fumées.",s:[0.45,0.75,0.35],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.box(0.2,0.06,0.01,0,-0.25,0.18,"#0f172a");G.cyl(0.05,0.05,0.25,0,0.5,0,"#e5e7eb");G.cyl(0.05,0.05,0.25,0,0.62,0.1,"#e5e7eb","z");}},
 chaudsol:{n:"Chaudière granulés",d:"Au sol, avec trémie ou silo de granulés et conduit de fumée ; label Flamme Verte.",s:[0.7,1.2,0.75],c:"#9a3412",b:(G)=>{G.box(0.45,1.1,0.7,-0.12,0,0,"#e7e5e4");G.box(0.25,0.9,0.6,0.23,-0.1,0,"#9a3412");G.cyl(0.07,0.07,0.4,-0.12,0.75,0,"#6b7280");G.box(0.2,0.12,0.01,-0.12,0.3,0.36,"#111827");}},
 vase:{n:"Vase d'expansion",d:"Membrane + coussin d'azote ; absorbe la dilatation de l'eau du circuit.",s:[0.3,0.4,0.3],c:"#dc2626",b:(G)=>{G.cyl(0.14,0.14,0.22,0,0,0,"#dc2626");G.sph(0.14,0,0.11,0,"#dc2626",{half:1});G.sph(0.14,0,-0.11,0,"#dc2626",{half:-1});G.cyl(0.015,0.015,0.06,0,0.27,0,"#c9a227");}},
 tampon:{n:"Ballon tampon",d:"Réserve d'eau de chauffage isolée ; stabilise la PAC ou la chaudière bois.",s:[0.6,1.3,0.6],c:"#1f2937",b:(G)=>{G.cyl(0.3,0.3,1.2,0,0,0,"#374151");for(let i=0;i<4;i++)G.cyl(0.025,0.025,0.1,0.3,-0.4+i*0.27,0,"#c9a227","x");}},
 potboues:{n:"Pot à boues magnétique",d:"Sur le retour du circuit : piège boues et magnétite avant le générateur.",s:[0.12,0.25,0.12],c:"#1d4ed8",b:(G)=>{G.cyl(0.05,0.05,0.18,0,-0.03,0,"#1d4ed8");G.cyl(0.02,0.02,0.14,0,0.1,0,"#c9a227","x");G.cyl(0.015,0.015,0.04,0,-0.14,0,"#c9a227");}},
 robthermo:{n:"Robinet thermostatique",d:"Corps + tête : règle la température de chaque pièce.",s:[0.1,0.12,0.15],c:"#f8fafc",b:(G)=>{G.cyl(0.018,0.018,0.08,0,0,0,"#cbd5e1","x");G.cyl(0.03,0.03,0.08,0,0,0.06,"#f8fafc","z");}},
 pompepisc:{n:"Pompe de filtration",d:"Aspire l'eau du bassin et la pousse dans le filtre ; préfiltre à panier.",s:[0.6,0.35,0.3],c:"#1e3a8a",b:(G)=>{G.cyl(0.13,0.13,0.35,0.08,0,0,"#1e3a8a","x");G.cyl(0.1,0.1,0.2,-0.18,0.05,0,"#bfdbfe","",{op:0.85});}},
 filtrepisc:{n:"Filtre à sable",d:"Cuve avec vanne 6 voies ; contre-lavage quand la pression monte.",s:[0.5,0.9,0.5],c:"#475569",b:(G)=>{G.cyl(0.24,0.24,0.6,0,-0.1,0,"#475569");G.sph(0.24,0,0.2,0,"#475569",{half:1});G.cyl(0.08,0.08,0.12,0,0.48,0,"#111827");G.cyl(0.02,0.02,0.04,0.06,0.52,0.06,"#ffffff");}},
 bassin:{n:"Bassin",d:"Skimmers et bonde de fond en aspiration, buses de refoulement.",s:[4,0.3,2.4],c:"#38bdf8",b:(G,s)=>{G.box(s[0]+0.3,0.12,s[2]+0.3,0,0.12,0,"#e7e5e4");G.box(s[0],0.04,s[2],0,0.2,0,"#38bdf8");G.box(0.25,0.05,0.12,-s[0]/2+0.3,0.21,-s[2]/2+0.05,"#e5e7eb");}},
 robot:{n:"Robot de piscine",d:"Nettoie fond et parois avec son propre filtre.",s:[0.45,0.28,0.4],c:"#0ea5e9",b:(G)=>{G.box(0.42,0.18,0.38,0,0,0,"#0ea5e9");G.box(0.44,0.08,0.06,0,-0.1,0.18,"#111827");G.box(0.44,0.08,0.06,0,-0.1,-0.18,"#111827");}},
 pacpisc:{n:"Pompe à chaleur de piscine",d:"Réchauffe l'eau en by-pass sur le refoulement de la filtration.",s:[0.95,0.65,0.4],c:"#e5e7eb",b:(G,s)=>{G.box(...s,0,0,0,"#e5e7eb");G.cyl(0.22,0.22,0.02,-0.15,0,0.205,"#1f2937","z");G.box(0.12,0.06,0.01,0.3,0.2,0.205,"#0f172a");}},
 rail:{n:"Rail de montage",d:"Profilé perforé avec écrous à ressort ; supporte plusieurs tubes alignés.",s:[1.2,0.04,0.04],c:"#9ca3af",b:(G,s)=>{G.box(...s,0,0,0,"#9ca3af");for(let i=0;i<10;i++)G.box(0.03,0.012,0.042,-0.54+i*0.12,0.02,0,"#6b7280");}},
 collier:{n:"Collier isophonique",d:"Collier à vis avec caoutchouc anti-bruit, monté sur tige filetée.",s:[0.08,0.14,0.06],c:"#9ca3af",b:(G)=>{G.tor(0.026,0.008,0,0.03,0,"#9ca3af",{flat:1});G.tor(0.022,0.004,0,0.03,0,"#111827",{flat:1});G.cyl(0.004,0.004,0.08,0,-0.03,0,"#9ca3af");}},
 baignoire:{n:"Baignoire",d:"Acrylique, acier émaillé ou fonte ; vidage + trop-plein, évacuation Ø 40.",s:[1.7,0.55,0.75],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.box(1.55,0.12,0.6,0,0.22,0,"#e0f2fe");}},
 meuble:{n:"Meuble + plan vasque",d:"Meuble suspendu, plan vasque intégré ; cache siphon et robinets d'arrêt.",s:[0.8,0.55,0.46],c:"#a16207",b:(G,s)=>{G.box(s[0],0.45,s[2],0,-0.05,0,"#b7791f");G.box(s[0],0.06,s[2]+0.02,0,0.22,0,"#ffffff");G.box(0.5,0.04,0.34,0,0.24,0,"#e2e8f0");G.box(0.3,0.015,0.01,0,0.05,0.236,"#713f12");}},
 broyeur:{n:"Broyeur WC",d:"Cuve, pressostat, lames et pompe de refoulement ; derrière la cuvette.",s:[0.45,0.3,0.2],c:"#f8fafc",b:(G,s)=>{G.box(...s,0,0,0,"#f8fafc");G.cyl(0.05,0.05,0.04,-0.12,0.05,0.1,"#e5e7eb","z");G.cyl(0.02,0.02,0.1,0.15,0.2,0,"#e5e7eb");}},
 robdetect:{n:"Robinet à détection",d:"Capteur infrarouge + électrovanne ; pile ou secteur.",s:[0.06,0.2,0.16],c:"#cbd5e1",b:(G)=>{G.cyl(0.025,0.03,0.18,0,0,0,"#cbd5e1");G.cyl(0.015,0.015,0.12,0,0.07,0.06,"#cbd5e1","z");G.box(0.02,0.012,0.006,0,0.06,0.02,"#111827");}},
 barre:{n:"Barre d'appui",d:"Fixée dans un support porteur ; horizontale, verticale ou relevable.",s:[0.6,0.08,0.09],c:"#e5e7eb",b:(G)=>{G.cyl(0.016,0.016,0.6,0,0,0.07,"#e5e7eb","x");G.cyl(0.03,0.03,0.02,-0.28,0,0,"#e5e7eb","z");G.cyl(0.03,0.03,0.02,0.28,0,0,"#e5e7eb","z");G.box(0.03,0.03,0.07,-0.28,0,0.035,"#e5e7eb");G.box(0.03,0.03,0.07,0.28,0,0.035,"#e5e7eb");}},
 barrev:{n:"Barre d'appui verticale",d:"Aide à se relever et à entrer dans la douche ; fixée dans un support porteur.",s:[0.09,0.6,0.09],c:"#e5e7eb",b:(G)=>{G.cyl(0.016,0.016,0.6,0,0,0.07,"#e5e7eb");G.cyl(0.03,0.03,0.02,0,-0.28,0,"#e5e7eb","z");G.cyl(0.03,0.03,0.02,0,0.28,0,"#e5e7eb","z");G.box(0.03,0.03,0.07,0,-0.28,0.035,"#e5e7eb");G.box(0.03,0.03,0.07,0,0.28,0.035,"#e5e7eb");}},
 siege:{n:"Siège de douche rabattable",d:"Fixé au mur, se relève après usage.",s:[0.42,0.4,0.4],c:"#e5e7eb",b:(G)=>{G.box(0.42,0.03,0.38,0,0,0.19,"#ffffff");G.box(0.38,0.3,0.03,0,-0.12,0.01,"#94a3b8");}},
 plaque:{n:"Plaque signalétique",d:"Marque, modèle, numéro de série : la base de toute identification de pièce.",s:[0.2,0.12,0.01],c:"#cbd5e1",b:(G,s)=>{G.box(...s,0,0,0,"#cbd5e1");for(let i=0;i<4;i++)G.box(0.15,0.008,0.002,-0.01,0.035-i*0.022,0.006,"#475569");}},
 portailc:{n:"Portail coulissant",d:"Vantail unique qui roule sur un rail au sol, guidé en haut ; la crémaillère est vissée sur la traverse basse.",s:[3.6,1.5,0.06],c:"#475569",b:(G,s)=>{G.box(s[0],0.08,0.06,0,0.71,0,"#374151");G.box(s[0],0.1,0.06,0,-0.7,0,"#374151");G.box(0.08,1.5,0.06,-1.76,0,0,"#374151");G.box(0.08,1.5,0.06,1.76,0,0,"#374151");for(let i=0;i<16;i++)G.box(0.04,1.3,0.03,-1.6+i*0.213,0,0,"#64748b");}},
 cremaillere:{n:"Crémaillère module 4",d:"Barre dentée vissée sur le portail (trous oblongs pour régler le jeu) ; nylon à âme acier ou acier galvanisé.",s:[3.8,0.03,0.03],c:"#f8fafc",b:(G,s)=>{G.box(s[0],0.022,0.022,0,0,0,"#e5e7eb");for(let i=0;i<60;i++)G.box(0.02,0.012,0.022,-s[0]/2+0.03+i*s[0]/60,-0.016,0,"#cbd5e1");}},
 moteurc:{n:"Moteur de portail coulissant",d:"Motoréducteur sur plaque scellée, pignon module 4, carte électronique, débrayage à clé.",s:[0.32,0.32,0.22],c:"#e5e7eb",b:(G,s)=>{G.box(...s,0,0,0,"#e5e7eb");G.box(0.32,0.03,0.22,0,-0.17,0,"#9ca3af");G.cyl(0.035,0.035,0.04,0,0.18,0,"#111827");G.cyl(0.012,0.012,0.02,0.1,0.05,0.115,"#c9a227","z");}},
 verin:{n:"Moteur battant à vérin",d:"Poussée dans l'axe ; respecter les cotes A et B du pilier données par la notice.",s:[0.9,0.12,0.12],c:"#e5e7eb",b:(G)=>{G.cyl(0.04,0.04,0.55,-0.15,0,0,"#e5e7eb","x");G.cyl(0.018,0.018,0.4,0.28,0,0,"#9ca3af","x");G.box(0.12,0.1,0.12,-0.46,0,0,"#cbd5e1");}},
 vantail:{n:"Vantail de portail battant",d:"Chaque vantail tourne sur ses gonds ; butée au sol et électroserrure pour les grands vantaux.",s:[1.7,1.5,0.06],c:"#475569",b:(G,s)=>{G.box(s[0],0.08,0.06,0,0.71,0,"#374151");G.box(s[0],0.08,0.06,0,-0.71,0,"#374151");for(let i=0;i<8;i++)G.box(0.04,1.34,0.03,-0.75+i*0.214,0,0,"#64748b");}},
 pilier:{n:"Pilier",d:"Support du portail, des cellules ou du feu.",s:[0.4,1.8,0.4],c:"#d6d3d1",b:(G,s)=>{G.box(...s,0,0,0,"#d6d3d1");G.box(0.46,0.06,0.46,0,0.92,0,"#a8a29e");}},
 cellule:{n:"Photocellules",d:"Émetteur + récepteur infrarouge : le faisceau coupé arrête ou inverse la fermeture.",s:[0.08,0.14,0.06],c:"#111827",b:(G,s)=>{G.box(...s,0,0,0,"#1f2937");G.box(0.05,0.05,0.01,0,0.02,0.032,"#7f1d1d");}},
 feu:{n:"Feu clignotant",d:"Prévient du mouvement du portail ; souvent avec l'antenne radio intégrée.",s:[0.14,0.16,0.14],c:"#f97316",b:(G)=>{G.box(0.14,0.04,0.14,0,-0.06,0,"#374151");G.cyl(0.055,0.06,0.11,0,0.02,0,"#f97316",null,{glow:1});}},
 telec:{n:"Télécommande",d:"2 à 4 canaux ; à appairer avec le récepteur du moteur (même fréquence / protocole).",s:[0.04,0.012,0.08],c:"#111827",b:(G,s)=>{G.box(...s,0,0,0,"#111827");G.box(0.012,0.006,0.012,-0.01,0.008,0.015,"#e5e7eb");G.box(0.012,0.006,0.012,0.01,0.008,0.015,"#e5e7eb");}},
 clavier:{n:"Clavier à code",d:"Ouverture par code ; radio ou filaire, rétroéclairé.",s:[0.08,0.14,0.04],c:"#e5e7eb",b:(G,s)=>{G.box(...s,0,0,0,"#e5e7eb");for(let i=0;i<9;i++)G.box(0.016,0.016,0.006,-0.022+(i%3)*0.022,0.03-Math.floor(i/3)*0.025,0.023,"#374151");}},
 ...EP_KINDS(),
 /* plomberie & sanitaire */
 lavabo:{n:"Lavabo / vasque",d:"Évacuation Ø32 avec siphon, alimentations par robinets d'arrêt et flexibles.",s:[0.6,0.18,0.45],c:"#ffffff",b:(G,s)=>{G.box(...s,0,0,0,"#ffffff");G.box(0.48,0.06,0.32,0,0.07,0.02,"#e2e8f0");}},
 evier:{n:"Évier",d:"Évacuation Ø40, robinet d'arrêt et flexibles, souvent avec raccord lave-vaisselle.",s:[0.9,0.2,0.55],c:"#d1d5db",b:(G,s)=>{G.box(...s,0,0,0,"#d1d5db");G.box(0.38,0.07,0.38,-0.2,0.07,0.03,"#9ca3af");}},
 mitigeur:{n:"Mitigeur",d:"Une manette pour le débit et la température ; cartouche céramique remplaçable.",s:[0.08,0.25,0.18],c:"#cbd5e1",b:(G)=>{G.cyl(0.025,0.03,0.18,0,0,0,"#cbd5e1");G.cyl(0.015,0.015,0.14,0,0.07,0.07,"#cbd5e1","z");G.box(0.015,0.015,0.09,0,0.11,-0.03,"#cbd5e1");}},
 mitherm:{n:"Mitigeur thermostatique",d:"Maintient la température choisie (butée 38 °C) : confort et sécurité anti-brûlure.",s:[0.32,0.1,0.12],c:"#cbd5e1",b:(G)=>{G.cyl(0.025,0.025,0.3,0,0,0,"#cbd5e1","x");G.cyl(0.035,0.035,0.05,-0.14,0,0.02,"#e2e8f0","x");G.cyl(0.035,0.035,0.05,0.14,0,0.02,"#e2e8f0","x");}},
 colonne:{n:"Colonne de douche",d:"Barre, flexible, douchette et pomme de tête ; souvent avec mitigeur thermostatique.",s:[0.3,1.2,0.35],c:"#cbd5e1",b:(G)=>{G.cyl(0.012,0.012,1.1,0,0,0,"#cbd5e1");G.cyl(0.12,0.12,0.02,0,0.55,0.15,"#cbd5e1");G.cyl(0.01,0.01,0.3,0,0.55,0.07,"#cbd5e1","z");}},
 receveur:{n:"Receveur de douche",d:"Extra-plat ou à poser ; bonde Ø90, pente vers la bonde, évacuation Ø40.",s:[0.9,0.06,0.9],c:"#f8fafc",b:(G,s)=>{G.box(...s,0,0,0,"#f8fafc");G.cyl(0.045,0.045,0.01,0,0.03,0,"#94a3b8");}},
 wc:{n:"WC à poser",d:"Cuvette + réservoir avec mécanisme de chasse et robinet flotteur ; évacuation Ø100.",s:[0.38,0.8,0.65],c:"#ffffff",b:(G)=>{G.box(0.36,0.35,0.16,0,0.2,-0.22,"#ffffff");G.cyl(0.17,0.12,0.38,0,-0.2,0.05,"#ffffff");G.cyl(0.18,0.18,0.03,0,0,0.07,"#f1f5f9");}},
 bati:{n:"Bâti-support WC suspendu",d:"Cadre autoportant avec réservoir encastré, caché derrière un coffrage ; plaque de commande accessible.",s:[0.5,1.12,0.18],c:"#94a3b8",b:(G)=>{G.box(0.04,1.1,0.04,-0.22,0,0,"#64748b");G.box(0.04,1.1,0.04,0.22,0,0,"#64748b");G.box(0.38,0.4,0.12,0,0.25,0,"#2563eb");G.box(0.24,0.16,0.01,0,0.3,0.07,"#ffffff");}},
 compteurEau:{n:"Compteur d'eau",d:"Compteur du distributeur (ou divisionnaire) ; vanne avant / après.",s:[0.2,0.12,0.12],c:"#1d4ed8",b:(G)=>{G.cyl(0.05,0.05,0.18,0,0,0,"#c9a227","x");G.cyl(0.055,0.055,0.05,0,0.05,0,"#1d4ed8");}},
 vanne:{n:"Vanne 1/4 de tour",d:"Fermeture franche à boisseau sphérique, passage intégral.",s:[0.12,0.1,0.08],c:"#c9a227",b:(G)=>{G.cyl(0.025,0.025,0.1,0,0,0,"#c9a227","x");G.box(0.1,0.012,0.025,0.03,0.04,0,"#dc2626");}},
 clapet:{n:"Clapet anti-retour",d:"Empêche le retour d'eau vers le réseau public (EA contrôlable).",s:[0.1,0.06,0.06],c:"#c9a227",b:(G)=>{G.cyl(0.028,0.028,0.1,0,0,0,"#c9a227","x");G.box(0.01,0.02,0.01,0,0.03,0,"#1f2937");}},
 filtre:{n:"Filtre à tamis",d:"Arrête sable et particules en tête d'installation ; purge pour le nettoyage.",s:[0.14,0.3,0.14],c:"#93c5fd",b:(G)=>{G.cyl(0.03,0.03,0.14,0,0.1,0,"#c9a227","x");G.cyl(0.05,0.05,0.2,0,-0.04,0,"#bfdbfe",null,{op:0.8});}},
 reducteur:{n:"Réducteur de pression",d:"Ramène la pression vers 3 bar ; avec manomètre.",s:[0.14,0.18,0.12],c:"#c9a227",b:(G)=>{G.cyl(0.028,0.028,0.13,0,0,0,"#c9a227","x");G.cyl(0.04,0.04,0.08,0,0.06,0,"#c9a227");G.cyl(0.03,0.03,0.01,0.04,0.02,0.045,"#ffffff","z");}},
 nourrice:{n:"Nourrice / collecteur",d:"Un départ par point d'eau, avec vanne par départ.",s:[0.45,0.12,0.08],c:"#c9a227",b:(G)=>{G.cyl(0.02,0.02,0.44,0,0,0,"#c9a227","x");for(let i=0;i<5;i++){G.cyl(0.01,0.01,0.08,-0.16+i*0.08,-0.05,0,"#c9a227");G.box(0.03,0.01,0.01,-0.16+i*0.08,0.03,0.02,"#2563eb");}}},
 adoucisseur:{n:"Adoucisseur",d:"Résine + bac à sel ; sortie réglée à 8–15 °f, by-pass et évacuation à l'égout.",s:[0.35,1.1,0.5],c:"#f8fafc",b:(G)=>{G.box(0.33,0.95,0.48,0,-0.07,0,"#f8fafc");G.box(0.25,0.12,0.2,0,0.47,-0.1,"#1f2937");G.box(0.3,0.02,0.2,0,0.41,0.12,"#e2e8f0");}},
 osmoseur:{n:"Osmoseur sous évier",d:"Préfiltres + membrane ; robinet d'eau filtrée dédié.",s:[0.4,0.4,0.15],c:"#f1f5f9",b:(G)=>{for(let i=0;i<3;i++)G.cyl(0.04,0.04,0.32,-0.12+i*0.12,0,0,"#e0f2fe");G.box(0.38,0.04,0.12,0,0.18,0,"#94a3b8");}},
 chute:{n:"Chute PVC Ø100",d:"Collecte les évacuations ; prolongée en ventilation primaire au-dessus du toit.",s:[0.11,2.5,0.11],c:"#9ca3af",b:(G,s)=>{G.cyl(0.055,0.055,s[1],0,0,0,"#9ca3af");}},
 aerateur:{n:"Clapet aérateur",d:"Laisse entrer l'air pour éviter le désiphonnage, quand la ventilation primaire est impossible.",s:[0.11,0.16,0.11],c:"#6b7280",b:(G)=>{G.cyl(0.055,0.055,0.06,0,-0.04,0,"#9ca3af");G.cyl(0.06,0.04,0.08,0,0.04,0,"#6b7280");}},
 regard:{n:"Regard / tabouret",d:"Point de visite à la sortie de la maison, vers le tout-à-l'égout ou l'assainissement.",s:[0.45,0.1,0.45],c:"#78716c",b:(G,s)=>{G.box(...s,0,0,0,"#78716c");G.box(0.38,0.02,0.38,0,0.055,0,"#57534e");}},
 bouteille:{n:"Bouteille de gaz",d:"Butane (28 mbar) à l'intérieur, propane (37 mbar) à l'extérieur.",s:[0.3,0.6,0.3],c:"#2563eb",b:(G)=>{G.cyl(0.15,0.15,0.48,0,-0.05,0,"#2563eb");G.sph(0.15,0,0.19,0,"#2563eb",{half:1});G.cyl(0.08,0.08,0.08,0,0.32,0,"#1e3a8a");}},
 detendeur:{n:"Détendeur",d:"Abaisse la pression de la bouteille à celle de l'appareil ; propre au gaz utilisé.",s:[0.1,0.1,0.1],c:"#9ca3af",b:(G)=>{G.cyl(0.04,0.04,0.04,0,0,0,"#9ca3af","x");G.cyl(0.015,0.015,0.06,0,0,0.04,"#c9a227","z");}},
 inverseur:{n:"Inverseur automatique",d:"Bascule sur la bouteille de réserve quand la première est vide.",s:[0.16,0.1,0.1],c:"#9ca3af",b:(G)=>{G.box(0.14,0.08,0.06,0,0,0,"#9ca3af");G.box(0.03,0.03,0.01,0,0,0.035,"#dc2626");}},
 cuisiniere:{n:"Cuisinière / table de cuisson gaz",d:"Raccordée par flexible inox sans date limite ; injecteurs adaptés au gaz.",s:[0.6,0.9,0.6],c:"#e5e7eb",b:(G,s)=>{G.box(...s,0,0,0,"#e5e7eb");for(let i=0;i<4;i++)G.cyl(0.07,0.07,0.02,(i%2?0.13:-0.13),0.46,(i<2?-0.13:0.13),"#111827");G.box(0.45,0.3,0.01,0,0,0.305,"#1f2937",{op:0.8});}},
 cuve:{n:"Cuve d'eau de pluie",d:"Aérienne pour le jardin, enterrée avec pompe pour les usages intérieurs autorisés.",s:[0.8,1.1,0.8],c:"#15803d",b:(G)=>{G.cyl(0.4,0.4,1.0,0,0,0,"#15803d");G.cyl(0.22,0.22,0.06,0,0.53,0,"#166534");G.cyl(0.02,0.02,0.08,0.25,-0.35,0.38,"#c9a227","z");}},
 pompe:{n:"Pompe vide-cave / relevage",d:"Démarre au flotteur ; clapet anti-retour au refoulement.",s:[0.22,0.35,0.22],c:"#1f2937",b:(G)=>{G.cyl(0.1,0.11,0.3,0,0,0,"#1f2937");G.box(0.06,0.04,0.04,0.13,-0.05,0,"#f59e0b");}},
 gouttiere:{n:"Gouttière",d:"Collecte la pluie du toit vers les descentes ; crapaudine à la naissance.",s:[2,0.1,0.12],c:"#9ca3af",b:(G,s)=>{G.cyl(0.06,0.06,s[0],0,0,0,"#a8a29e","x",{half:1});}},
 descente:{n:"Descente Ø80",d:"Ramène l'eau de la gouttière au sol, au collecteur ou au regard.",s:[0.09,2.3,0.09],c:"#a8a29e",b:(G,s)=>{G.cyl(0.04,0.04,s[1],0,0,0,"#a8a29e");}},
 robext:{n:"Robinet extérieur",d:"Incongelable ou purgeable, avec anti-retour ; nez fileté pour le tuyau.",s:[0.12,0.12,0.18],c:"#c9a227",b:(G)=>{G.cyl(0.02,0.02,0.15,0,0,0,"#c9a227","z");G.cyl(0.03,0.03,0.015,0,0.05,0.02,"#dc2626");}},
 tuyau:{n:"Tuyau d'arrosage",d:"Anti-vrille, raccords rapides et programmateur.",s:[0.5,0.5,0.12],c:"#16a34a",b:(G)=>{G.tor(0.18,0.025,0,0,0,"#16a34a");G.tor(0.14,0.025,0,0,0.04,"#16a34a");}},
 tubeCu:{n:"Tube cuivre",d:"Rigide (écroui) ou en couronne (recuit) ; raccords à souder, sertir ou compression.",s:[0.9,0.03,0.03],c:"#b45309",b:(G,s)=>{G.cyl(0.011,0.011,s[0],0,0,0,"#b87333","x");}},
 tubePer:{n:"Tube PER / multicouche",d:"Souple (PER) ou cintrable (multicouche) ; raccords à sertir, glissement ou compression.",s:[0.9,0.03,0.03],c:"#2563eb",b:(G,s)=>{G.cyl(0.011,0.011,s[0],0,0,0,"#e5e7eb","x");G.cyl(0.013,0.013,s[0]*0.98,0,0,0,"#2563eb","x",{op:0.35});}},
 raccord:{n:"Raccord / passerelle",d:"Relie deux tubes, ou deux matériaux différents ; démontable = toujours accessible.",s:[0.12,0.06,0.06],c:"#c9a227",b:(G)=>{G.cyl(0.02,0.02,0.1,0,0,0,"#c9a227","x");G.cyl(0.026,0.026,0.025,-0.04,0,0,"#d4a017","x",{hex:1});G.cyl(0.026,0.026,0.025,0.04,0,0,"#d4a017","x",{hex:1});}},
 filasse:{n:"Filasse + pâte / fil d'étanchéité",d:"Étanchéité des filetages coniques ; produits certifiés gaz pour le gaz.",s:[0.12,0.1,0.12],c:"#d6c08a",b:(G)=>{G.tor(0.035,0.015,0,0,0,"#d6c08a");G.cyl(0.03,0.03,0.07,0.06,0,0,"#16a34a");}},
 joint:{n:"Joints",d:"Fibre, EPDM ou gaz : un joint neuf à chaque démontage.",s:[0.08,0.02,0.08],c:"#111827",b:(G)=>{G.tor(0.025,0.006,0,0,0,"#111827");G.tor(0.02,0.005,0.05,0,0,"#b91c1c");}},
 silicone:{n:"Mastic silicone",d:"Joints de finition sanitaires (anti-moisissure) ; ne tient pas la pression.",s:[0.06,0.28,0.06],c:"#f8fafc",b:(G)=>{G.cyl(0.024,0.024,0.21,0,0,0,"#f8fafc");G.cyl(0.006,0.014,0.07,0,0.14,0,"#f8fafc");}},
 mecanisme:{n:"Mécanisme de chasse + robinet flotteur",d:"Pièces de remplacement universelles ou d'origine selon le réservoir.",s:[0.12,0.3,0.12],c:"#e5e7eb",b:(G)=>{G.cyl(0.03,0.03,0.25,0,0,0,"#e5e7eb");G.cyl(0.05,0.05,0.02,0,-0.12,0,"#2563eb");G.cyl(0.012,0.012,0.2,0.08,0,0,"#e5e7eb");}},
 cartouche:{n:"Cartouche de mitigeur",d:"Cartouche céramique Ø35 ou Ø40 : relever le diamètre et la hauteur.",s:[0.05,0.08,0.05],c:"#e5e7eb",b:(G)=>{G.cyl(0.02,0.02,0.05,0,0,0,"#f8fafc");G.cyl(0.006,0.006,0.03,0,0.04,0,"#9ca3af");}},
 /* outillage, EPI, droguerie */
 etabli:{n:"Plan de travail",d:"",s:[1.6,0.05,0.7],c:"#a16207",b:(G,s)=>{G.box(...s,0,0,0,"#b7791f");[[-0.75,-0.3],[0.75,-0.3],[-0.75,0.3],[0.75,0.3]].forEach(([x,z])=>G.box(0.05,0.9,0.05,x,-0.47,z,"#713f12"));}},
 multimetre:{n:"Multimètre",d:"Tension, continuité, résistance ; catégorie CAT III / CAT IV pour le tableau.",s:[0.09,0.03,0.18],c:"#f59e0b",b:(G,s)=>{G.box(...s,0,0,0,"#f59e0b");G.box(0.06,0.005,0.05,0,0.017,-0.05,"#0f172a");G.cyl(0.02,0.02,0.006,0,0.017,0.03,"#1f2937");}},
 pince:{n:"Pince ampèremétrique",d:"Mesure le courant sans couper le circuit, en enserrant un seul conducteur.",s:[0.08,0.03,0.25],c:"#dc2626",b:(G)=>{G.box(0.07,0.03,0.16,0,0,0.04,"#dc2626");G.tor(0.035,0.01,0,0,-0.08,"#1f2937",{flat:1});}},
 vat:{n:"VAT (vérificateur d'absence de tension)",d:"Obligatoire avant toute intervention : tester le VAT, vérifier, re-tester.",s:[0.06,0.03,0.25],c:"#facc15",b:(G)=>{G.box(0.05,0.03,0.14,0,0,0.03,"#facc15");G.cyl(0.006,0.006,0.08,0,0,-0.08,"#dc2626","z");}},
 tournevis:{n:"Tournevis isolé 1000 V",d:"Marquage double triangle ; lame isolée jusqu'à la pointe.",s:[0.03,0.03,0.24],c:"#dc2626",b:(G)=>{G.cyl(0.013,0.013,0.1,0,0,0.06,"#dc2626","z");G.cyl(0.004,0.004,0.12,0,0,-0.05,"#facc15","z");}},
 perceuse:{n:"Perforateur / perceuse",d:"SDS pour le béton, mandrin pour le bois et le métal.",s:[0.3,0.22,0.08],c:"#0f766e",b:(G)=>{G.box(0.22,0.08,0.07,0,0.05,0,"#0f766e");G.box(0.05,0.12,0.06,0.06,-0.04,0,"#111827");G.cyl(0.006,0.006,0.1,-0.15,0.05,0,"#9ca3af","x");}},
 sertisseuse:{n:"Pince à dénuder / sertir",d:"Dénudage propre sans entailler le cuivre ; embouts de câblage pour le souple.",s:[0.06,0.02,0.2],c:"#dc2626",b:(G)=>{G.box(0.015,0.015,0.13,-0.015,0,0.04,"#dc2626");G.box(0.015,0.015,0.13,0.015,0,0.04,"#facc15");G.box(0.03,0.012,0.06,0,0,-0.06,"#6b7280");}},
 casque:{n:"Casque de protection",d:"Casque de chantier ; pour l'électricien, avec écran facial anti-UV contre le risque d'arc électrique.",s:[0.26,0.18,0.3],c:"#facc15",b:(G)=>{G.sph(0.13,0,0,0,"#facc15",{half:1});G.cyl(0.15,0.15,0.012,0,0,0.02,"#eab308");G.box(0.1,0.03,0.06,0,0.01,0.15,"#eab308");}},
 gants:{n:"Gants isolants",d:"Classe 00 (500 V) ou 0 (1000 V), à vérifier par gonflage avant usage.",s:[0.12,0.04,0.3],c:"#dc2626",b:(G)=>{G.box(0.1,0.03,0.2,0,0,0.04,"#dc2626");G.box(0.03,0.025,0.07,-0.045,0,-0.08,"#dc2626");}},
 lunettes:{n:"Lunettes de protection",d:"Contre projections et poussières (perçage, découpe).",s:[0.16,0.05,0.06],c:"#bfdbfe",b:(G)=>{G.box(0.15,0.045,0.01,0,0,0,"#bfdbfe",{op:0.7});G.box(0.01,0.01,0.12,0.075,0,-0.06,"#111827");G.box(0.01,0.01,0.12,-0.075,0,-0.06,"#111827");}},
 chaussures:{n:"Chaussures de sécurité",d:"Embout et semelle anti-perforation (S3) ; isolantes pour l'électricien.",s:[0.12,0.13,0.3],c:"#1f2937",b:(G)=>{G.box(0.11,0.06,0.29,0,-0.035,0,"#111827");G.box(0.1,0.08,0.15,0,0.035,-0.06,"#374151");}},
 gilet:{n:"Gilet haute visibilité",d:"Obligatoire sur chantier et en intervention extérieure.",s:[0.45,0.55,0.05],c:"#f97316",b:(G,s)=>{G.box(...s,0,0,0,"#f97316");G.box(0.45,0.04,0.052,0,0.05,0,"#e5e7eb");G.box(0.45,0.04,0.052,0,-0.12,0,"#e5e7eb");}},
 tapis:{n:"Tapis isolant",d:"Isole l'opérateur du sol devant un tableau sous tension.",s:[0.6,0.01,0.6],c:"#111827",b:(G,s)=>{G.box(...s,0,0,0,"#111827");}},
 mur:{n:"Support (placo / brique / béton)",d:"Le type de support décide de la cheville.",s:[1.4,1.1,0.12],c:"#e7e5e4",b:(G,s)=>{G.box(s[0]/2,s[1],s[2],-s[0]/4,0,0,"#f5f5f4");for(let r=0;r<5;r++)for(let i=0;i<2;i++)G.box(0.32,0.2,s[2],0.17+i*0.34+(r%2?0.0:0.0),-0.44+r*0.22,0,"#c2410c");}},
 cheville:{n:"Chevilles et vis",d:"Placo : cheville à expansion métal ou bascule ; plein : nylon ; creux : longue ou chimique.",s:[0.08,0.02,0.02],c:"#9ca3af",b:(G)=>{G.cyl(0.006,0.004,0.06,0,0,0,"#9ca3af","x");G.cyl(0.009,0.009,0.05,0.04,0,0,"#e5e7eb","x");}},
 carrelage:{n:"Carreaux",d:"Format, classe d'usage et antidérapant (R10 ou plus en zone humide) selon la pièce.",s:[1.2,0.02,1.2],c:"#d6d3d1",b:(G,s)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)G.box(0.29,0.012,0.29,-0.45+i*0.3,0,-0.45+j*0.3,(i+j)%2?"#d6d3d1":"#e7e5e4");}},
 colle:{n:"Mortier-colle",d:"C1 ou C2 selon support et format ; double encollage pour les grands carreaux.",s:[0.35,0.5,0.15],c:"#e5e7eb",b:(G,s)=>{G.box(...s,0,0,0,"#e5e7eb");G.box(0.3,0.15,0.152,0,0.05,0,"#2563eb");}},
 peigne:{n:"Peigne à colle + croisillons",d:"Denture adaptée au format ; croisillons pour des joints réguliers.",s:[0.25,0.03,0.12],c:"#6b7280",b:(G)=>{G.box(0.24,0.01,0.1,0,0,0,"#9ca3af");G.box(0.12,0.04,0.03,0,0.02,0,"#111827");}},
};
/* couleurs des liaisons */
const FVL={elec:["#ff1744","Alimentation électrique"],ecl:["#ffd600","Éclairage"],pri:["#2979ff","Prises"],cmd:["#c6ff00","Commande / fil pilote"],bus:["#00e676","Bus / données"],frigo:["#00e5ff","Liaison frigorifique"],cond:["#9e9e9e","Condensats"],ef:["#1e88e5","Eau froide"],ec:["#e53935","Eau chaude"],chauf:["#ff6d00","Eau de chauffage"],evac:["#757575","Évacuation"],air:["#050505","Gaine d'air"],gaz:["#fdd835","Gaz"],pluie:["#26c6da","Eau de pluie"],dc:["#d500f9","Courant continu (DC)"],coax:["#64748b","Câble coaxial"]};
const FV_LOW={ef:1,ec:1,chauf:1,evac:1,gaz:1,pluie:1,cond:1};

/* ---------- scènes : une par fiche ---------- */
function fvScene(cat,a,r){
 const T=r&&r.title||"",I=(id,k,x,y,z,lab)=>({id,k,x,y,z,lab}),bench=(list,title)=>({W:2.4,H:2,bench:true,title,items:[I("e","etabli",1.2,0.9,0.6),...list.map((k,i)=>I("p"+i,k,0.55+(i%4)*0.42,0.95+(FVK[k].s[1]/2),0.45+Math.floor(i/4)*0.3))],links:[]});
 const tab=I("tab","tableau",0.6,1.45);
 switch(cat){
 case "prot":{const ecl=a.circ==="ecl";return {W:4,items:[tab,I("d","diff",0.45,1.65,0.16,"Différentiel de tête de rangée"),I("b","disj",0.62,1.65,0.16,"Disjoncteur du circuit"),...(ecl?[I("l1","lampe",2.2,2.3),I("l2","lampe",3.4,2.3),I("i","inter",1.6,1.1)]:[I("p1","prise",1.8,0.3),I("p2","prise",2.8,0.3),I("p3","prise",3.6,0.3)])],links:ecl?[["tab","i","ecl"],["i","l1","ecl"],["l1","l2","ecl"]]:[["tab","p1","pri"],["p1","p2","pri"],["p2","p3","pri"]]};}
 case "appareillage":{const b=a.besoin;if(b==="prise")return {W:4,items:[tab,I("p1","prise",1.6,0.3),I("p2","prise",2.5,0.3),I("p3","prise",3.4,0.3)],links:[["tab","p1","pri"],["p1","p2","pri"],["p2","p3","pri"]]};
   const vv=b==="vv"||b==="multi";return {W:4.5,items:[tab,I("i1","inter",1.5,1.1,0,vv?"Va-et-vient 1":"Interrupteur"),...(vv?[I("i2","inter",4,1.1,0,b==="multi"?"Bouton-poussoir 2":"Va-et-vient 2")]:[]),I("l","lampe",2.8,2.3)],links:vv?[["tab","i1","ecl"],["i1","i2","cmd"],["i2","l","ecl"]]:[["tab","i1","ecl"],["i1","l","ecl"]]};}
 case "cables":return {W:4.5,items:[tab,I("bt","boite",2,2.2),I("p1","prise",2.8,0.3),I("p2","prise",3.8,0.3),I("c","touret",1.6,0.2,0.4,"Câble / fils sous gaine")],links:[["tab","bt","pri"],["bt","p1","pri"],["p1","p2","pri"]]};
 case "eclairage":{const k=a.type==="ruban"?"ruban":a.type==="spots"?"spot":"lampe",n=k==="spot"?4:k==="ruban"?1:2,det=a.detect==="oui";
   const L=[...Array(n)].map((_,i)=>I("l"+i,k,1.8+i*(k==="spot"?0.7:1.4),k==="ruban"?2.2:2.38,k==="ruban"?0.05:0.6));
   return {W:4.5,items:[tab,det?I("i","detect",1.3,2.1,0,"Détecteur"):I("i","inter",1.3,1.1),...L],links:[["tab","i","ecl"],["i","l0","ecl"],...L.slice(1).map((x,i)=>["l"+i,x.id,"ecl"])]};}
 case "irve":{const borne=!/3,7/.test(T);return {W:5,ext:3.2,items:[I("lk","linky",0.5,1.3),tab,I("cf","coffret",3,1.4,0,"Coffret dédié (diff. + disj.)"),I("bv",borne?"borne":"priseve",4.2,1.2)],links:[["lk","tab","elec"],["tab","cf","elec"],["cf","bv","elec"]]};}
 case "pac":{const pl=a.emet==="plancher"||a.emetteur==="plancher";return {W:5,ext:4,items:[tab,I("sec","sectionneur",5.4,1.1),I("ue","ue",6.2,0.45,0.4),I("hy","hydro",2.5,1.3),I("ec","ballon",3.8,0.75,0.4,"Ballon ECS (option)"),pl?I("tr","trame",2.5,0.02,1.4,"Plancher chauffant à eau"):I("rd","radeau",1.4,0.45),I("th","thermostat",4.6,1.5)],links:[["tab","sec","elec"],["sec","ue","elec"],["tab","hy","elec"],["ue","hy","chauf"],["hy",pl?"tr":"rd","chauf"],["hy","ec","chauf"],["th","hy","bus"]]};}
 case "pacaa":case "clim":{const k=cat==="pacaa"?Math.min(3,+a.pieces||1):({p1:1,p3:3,maison:3}[a.pieces]||1);const S=[...Array(k)].map((_,i)=>I("s"+i,"split",1.2+i*1.3,2.15));
   return {W:Math.max(4,1+k*1.3),ext:3,items:[tab,...S,I("sec","sectionneur",5.2,1.1),I("ue","ue",6,0.45,0.4)],links:[["tab","sec","elec"],["sec","ue","elec"],...S.map(s=>[s.id,"ue","frigo"]),...S.map(s=>[s.id,"ue","cond"])]};}
 case "chauffage":{const n=Math.min(3,+a.nb||2);const R=[...Array(n)].map((_,i)=>I("r"+i,"radiateur",1.7+i*1.3,0.55));return {W:Math.max(4,1.5+n*1.3),items:[tab,I("th","thermostat",1.1,1.5,0,a.pilot==="fp"?"Programmateur fil pilote":"Thermostat"),...R],links:[...R.map(x=>["tab",x.id,"elec"]),...(a.pilot==="fp"?R.map(x=>["th",x.id,"cmd"]):[])]};}
 case "plancher":return {W:4.5,items:[tab,I("th","thermostat",1.4,1.5),I("bt","boite",1.4,0.3,0,"Boîte de raccordement (liaison froide)"),I("tr","trame",2.8,0.02,1.2)],links:[["tab","th","elec"],["th","bt","elec"],["bt","tr","chauf"]]};
 case "ecs":{const th=a.type==="thermo";return {W:4,items:[tab,I("b",th?"cet":"ballon",2.4,th?0.93:0.9,0.4),I("g","groupe",1.75,0.95,0.1),I("sp","siphon",1.75,0.55,0.1),I("v","vanne",1.3,0.4,0.05,"Vanne d'arrivée"),I("rd","reducteur",1.0,0.4,0.05)],links:[["tab","b","elec"],["rd","v","ef"],["v","g","ef"],["g","b","ef"],["b","sp","ec"],["g","sp","evac"]]};}
 case "vmc":{const df=a.type==="df"||/double/i.test(T);return {W:5,items:[tab,I("c",df?"caissondf":"caisson",2.6,2.75,0.6,"Caisson en combles"),I("b1","bouche",1.4,2.2,0,"Bouche cuisine"),I("b2","bouche",4.2,2.2,0,"Bouche salle de bain"),df?I("e","bouche",3.3,2.2,0,"Bouche d'insufflation (séjour)"):I("e","entree",3.3,2.15,0,"Entrée d'air (séjour)"),I("cm","inter",1.1,1.2,0,"Commande 2 vitesses")],links:[["tab","c","elec"],["cm","c","cmd"],["b1","c","air"],["b2","c","air"],...(df?[["e","c","air"]]:[])]};}
 case "regul":return {W:4.5,items:[tab,I("bx","box",1.4,1.5),I("th","thermostat",2.4,1.5,0,"Thermostat connecté"),I("rd","radiateur",3.5,0.55),I("ch","chaudiere",4.1,1.6,0,"Générateur (chaudière / PAC)")],links:[["tab","rd","elec"],["bx","th","bus"],["th","rd","cmd"],["th","ch","bus"]]};
 case "com":return {W:4.5,ext:1.6,items:[I("cc","coffretcom",0.7,1.4,0,"Coffret de communication"),I("ant","antenne",5.3,2.1,0.3),I("r1","priserj",2.2,0.3,0,"RJ45 séjour 1"),I("r2","priserj",2.4,0.3,0,"RJ45 séjour 2"),I("r3","priserj",3.6,0.3,0,"RJ45 chambre"),I("tv","prisetv",2.8,0.3)],links:[["cc","r1","bus"],["cc","r2","bus"],["cc","r3","bus"],["ant","cc","coax"],["cc","tv","coax"]]};
 case "vdi":{const coax=a.usage==="coax";return {W:4.5,ext:coax||a.usage==="tvrj"?1.6:0,items:[I("cc","coffretcom",0.7,1.4,0),...(coax||a.usage==="tvrj"?[I("ant","antenne",5.3,2.1,0.3,a.tvsrc==="sat"?"Parabole (satellite)":"Antenne TNT")]:[]),...(coax?[I("t1","prisetv",2.4,0.3),I("t2","prisetv",3.8,0.3)]:[I("r1","priserj",2.3,0.3,0,"RJ45 séjour"),I("r2","priserj",3.8,0.3,0,"RJ45 chambre")]),I("cb",coax?"coax":"cablerj",2.2,0.15,0.5,coax?"Câble coaxial":"Câble cat. "+(a.debit==="g10"||(a.usage==="tvrj"&&a.tvsrc==="sat")?"6a":"6")),...(a.usage==="tvrj"?[I("cx","coax",3.2,0.15,0.5,"Descente d'antenne coaxiale")]:[])],
   links:coax?[["ant","cc","coax"],["cc","t1","coax"],["cc","t2","coax"]]:[["cc","r1","bus"],["cc","r2","bus"],...(a.usage==="tvrj"?[["ant","cc","coax"]]:[])]};}
 case "chaudiere":{const k=a.energie==="bois"?"chaudsol":"chaudmur";return {W:4.5,items:[tab,I("ch",k,2,k==="chaudsol"?0.6:1.5,k==="chaudsol"?0.4:undefined),I("th","thermostat",1.3,1.5),I("pb","potboues",2.75,0.5,0.1),I("r1","radeau",3.6,0.5),...(a.energie==="gaz"?[I("sp","siphon",2,0.7,0.12,"Siphon de condensats")]:[])],links:[["tab","ch","elec"],["th","ch","bus"],["ch","r1","chauf"],["r1","pb","chauf"],["pb","ch","chauf"],...(a.energie==="gaz"?[["ch","sp","evac"]]:[])]};}
 case "radeau":return {W:3.5,items:[I("rd",a.type==="ssv"?"ssv":"radeau",1.7,a.type==="ssv"?0.9:0.5),I("rt","robthermo",1.15,0.15,0.1),I("tr","vanne",2.25,0.15,0.06,"Té de réglage (retour)"),I("ch","chaudmur",0.4,1.5,0,a.gen==="pac"?"Générateur (PAC)":"Chaudière")],links:[["ch","rt","chauf"],["rt","rd","chauf"],["rd","tr","chauf"],["tr","ch","chauf"]]};
 case "chaufferie":return {W:4,items:[I("ch",a.gen==="pac"?"hydro":"chaudmur",0.7,1.4),I("vs","vase",1.6,1.4,0.16),I("tp","tampon",2.6,0.65,0.35),I("pb","potboues",1.6,0.5,0.1),I("ci","circulateur",3.4,0.5,0.1),I("ds","clapet",0.7,0.5,0.05,"Disconnecteur de remplissage")],links:[["ch","vs","chauf"],["ch","tp","chauf"],["tp","ci","chauf"],["ci","pb","chauf"],["pb","ch","chauf"],["ds","ch","ef"]]};
 case "piscine":return {W:2.4,ext:5,items:[I("pp","pompepisc",0.7,0.2,0.4),I("ft","filtrepisc",1.6,0.45,0.4),I("cf","coffret",0.5,1.4,0,"Coffret de filtration 30 mA"),I("bs","bassin",5,0,1.4),...(a.besoin==="chauffage"?[I("pc","pacpisc",3.2,0.35,0.25)]:[]),...(a.besoin==="robot"?[I("rb","robot",5.2,0.3,1.4)]:[])],links:[["bs","pp","ef"],["pp","ft","ef"],[a.besoin==="chauffage"?"pc":"ft","bs","ef"],...(a.besoin==="chauffage"?[["ft","pc","ef"]]:[]),["cf","pp","elec"]]};
 case "supportage":return {W:2.5,H:1.6,items:[I("rl","rail",1.25,1.2),I("c1","collier",0.8,1.08,0.06),I("c2","collier",1.25,1.08,0.06),I("c3","collier",1.7,1.08,0.06),I("t1",a.reseau==="multi"?"tubePer":"tubeCu",1.25,1.05,0.09,"Réseau supporté")],links:[]};
 case "baignoire":return {W:2.6,items:[I("bg","baignoire",1.3,0.28,0.4),I("mt","mitherm",1.3,0.9,0.07),I("co","colonne",1.3,1.6,0.18,"Barre + douchette"),I("sp","siphon",0.55,0.1,0.4,"Vidage + siphon"),I("ch","chute",2.5,1.25,0.06)],links:[["sp","ch","evac"]]};
 case "vasque":return {W:2.4,items:[I("mb","meuble",1.2,0.62,0.24),I("m","mitigeur",1.2,1.03,0.16),I("va","vanne",1.05,0.45,0.05,"Robinet d'arrêt EF"),I("vc","vanne",1.35,0.45,0.05,"Robinet d'arrêt EC"),I("ch","chute",2.3,1.25,0.06)],links:[["va","m","ef"],["vc","m","ec"],["mb","ch","evac"]]};
 case "broyeur":return {W:3,items:[I("w","wc",1.1,0.4,0.35),I("br","broyeur",1.1,0.16,0.12),...(a.usage!=="wc"?[I("lv","lavabo",2,0.85,0.25)]:[]),I("v","vanne",0.5,0.25,0.05),I("ch","chute",2.9,1.25,0.06,"Canalisation eaux-vannes")],links:[["v","w","ef"],["w","br","evac"],...(a.usage!=="wc"?[["lv","br","evac"]]:[]),["br","ch","evac"]]};
 case "detection":return {W:2.4,items:[I("lv","lavabo",1.2,0.85,0.25),I("rd","robdetect",1.2,1.04,0.18),I("mt","mitherm",1.2,0.45,0.07,"Mitigeur thermostatique sous lavabo"),...(a.alim==="secteur"?[I("tr","boite",1.9,0.45,0,"Transformateur")]:[])],links:[["mt","rd","ec"],...(a.alim==="secteur"?[["tr","rd","elec"]]:[])]};
 case "pmr":return {W:3,items:[a.projet==="wc"?I("w","wc",1.2,0.45,0.35,"WC rehaussé"):I("rc","receveur",1.2,0.03,0.5,"Douche de plain-pied"),I("b1","barre",a.projet==="wc"?1.75:1.2,0.9,0),I("b2","barrev",0.55,1.15,0),...(a.projet==="wc"?[]:[I("sg","siege",1.9,0.48,0,"Siège rabattable"),I("mt","mitherm",1.2,1.05,0.07)])],links:[]};
 case "exapiece":return bench(a.app==="sani"?["plaque","cartouche","mecanisme","joint"]:a.app==="clim"?["plaque","carte","compresseur","joint"]:["plaque","carte","circulateur","v3v"]);
 case "portail":{const coul=a.type!=="bat",coll=a.usage==="collectif";return {W:1.4,ext:5.4,items:[tab,I("pl1","pilier",1.75,0.9,0.4),I("pl2","pilier",5.95,0.9,0.4),...(coul?[I("pt","portailc",3.85,0.85,0.6),I("cr","cremaillere",3.85,0.24,0.66),I("mt","moteurc",2.1,0.16,0.78)]:[I("v1","vantail",2.85,0.85,0.4),I("v2","vantail",4.85,0.85,0.4),I("m1","verin",2.4,0.6,0.75,"Moteur vantail gauche"),I("m2","verin",5.3,0.6,0.75,"Moteur vantail droit")]),I("fe","feu",1.75,1.88,0.4),I("c1","cellule",1.75,0.5,0.66,"Photocellule émetteur"),I("c2","cellule",5.95,0.5,0.66,"Photocellule récepteur"),...(a.acces==="clavier"?[I("kb","clavier",6.2,1.2,0.4)]:[]),I("tc","telec",0.9,1.0,0.3,"Télécommande")],links:[["tab",coul?"mt":"m1","elec"],...(coul?[]:[["m1","m2","elec"]]),[coul?"mt":"m1","fe","cmd"],["c1","c2","cmd"]]};}
 case "boites":case "conduits":case "ampoule":return EP_SCENE(cat,a,r,I,tab);
 /* sanitaire */
 case "robinet":return {W:2.6,items:[I("lv","lavabo",1.3,0.85,0.25),I("m","mitigeur",1.3,1.05,0.2),I("va","vanne",1.1,0.45,0.05,"Robinet d'arrêt EF"),I("vc","vanne",1.5,0.45,0.05,"Robinet d'arrêt EC"),I("sp","siphon",1.3,0.6,0.12)],links:[["va","m","ef"],["vc","m","ec"],["lv","sp","evac"]]};
 case "wc":{const sus=a.type==="suspendu"||/suspendu/i.test(T);return {W:2.2,items:[sus?I("b","bati",1.1,0.56,0.1):I("w","wc",1.1,0.4,0.35),...(sus?[I("w","wc",1.1,0.4,0.4,"Cuvette suspendue")]:[]),I("v","vanne",0.6,0.25,0.05,"Robinet d'arrêt"),I("ch","chute",2.0,1.25,0.06)],links:[["v",sus?"b":"w","ef"],["w","ch","evac"]]};}
 case "douche":return {W:2.4,items:[I("rc","receveur",1.2,0.03,0.5),I("co","colonne",1.2,1.4,0.18),I("mt","mitherm",1.2,1.0,0.07),I("sp","siphon",1.2,-0.1,0.5,"Bonde + siphon"),I("ch","chute",2.3,1.25,0.06)],links:[["mt","co","ec"],["sp","ch","evac"]],extraIn:[["ef","mt"],["ec","mt"]]};
 /* plomberie */
 case "alim":return {W:5,items:[I("ct","compteurEau",0.4,0.4,0.08),I("v","vanne",0.75,0.4,0.05,"Vanne générale"),I("cl","clapet",1.05,0.4,0.05),I("f","filtre",1.35,0.4,0.08),I("rd","reducteur",1.7,0.4,0.07),I("n","nourrice",2.6,0.6,0.05,"Nourrice eau froide"),I("lv","lavabo",3.6,0.85,0.25),I("w","wc",4.5,0.4,0.35)],links:[["ct","v","ef"],["v","cl","ef"],["cl","f","ef"],["f","rd","ef"],["rd","n","ef"],["n","lv","ef"],["n","w","ef"]]};
 case "raccords":return {W:1.6,H:1.2,items:[I("t1",a.exist==="cuivre"?"tubeCu":"tubePer",0.42,0.7,0.1,"Tube existant"),I("r","raccord",0.85,0.7,0.1,T),I("t2",(a.neuf==="cuivre"||(a.neuf==="meme"&&a.exist==="cuivre"))?"tubeCu":"tubePer",1.28,0.7,0.1,"Tube neuf"),I("f","filasse",0.5,0.35,0.15),I("j","joint",1.1,0.35,0.15)],links:[]};
 case "vannes":return {W:4,items:[I("ct","compteurEau",0.4,0.4,0.08),I("v","vanne",0.8,0.4,0.05),I("n","nourrice",1.8,0.6,0.05),I("re","robext",3.6,0.6,0.09)],links:[["ct","v","ef"],["v","n","ef"],["n","re","ef"]],ext:0};
 case "evac":return {W:4.5,items:[I("lv","lavabo",1,0.85,0.25),I("s1","siphon",1,0.6,0.12),I("rc","receveur",2.3,0.03,0.5),I("w","wc",3.4,0.4,0.35),I("ch","chute",4.2,1.25,0.06),I("ae","aerateur",4.2,2.55,0.06),I("rg","regard",4.2,-0.06,0.5)],links:[["s1","ch","evac"],["rc","ch","evac"],["w","ch","evac"],["ch","rg","evac"]]};
 case "protec":return {W:4.5,items:[I("ct","compteurEau",0.4,0.4,0.08),I("cl","clapet",0.8,0.4,0.05),I("f","filtre",1.2,0.4,0.08),I("rd","reducteur",1.6,0.4,0.07),I("g","groupe",2.6,0.95,0.1),I("b","ballon",3.4,0.9,0.4),I("sp","siphon",2.6,0.55,0.1)],links:[["ct","cl","ef"],["cl","f","ef"],["f","rd","ef"],["rd","g","ef"],["g","b","ef"],["g","sp","evac"]]};
 case "traitement":{const ad=a.pb==="calcaire";return {W:4.5,items:[I("ct","compteurEau",0.4,0.4,0.08),I("f","filtre",0.9,0.4,0.08),I("rd","reducteur",1.35,0.4,0.07),ad?I("ad","adoucisseur",2.3,0.55,0.3):I("ad","osmoseur",2.3,0.5,0.1,a.pb==="boisson"?"Osmoseur":"Filtre charbon actif"),I("b","ballon",3.6,0.9,0.4)],links:[["ct","f","ef"],["f","rd","ef"],["rd","ad","ef"],["ad","b","ef"]]};}
 case "gaz":{const pro=a.type==="propane";return {W:3.5,ext:pro?2:0,items:[I("bt","bouteille",pro?4.1:0.5,0.3,0.4),...(a.besoin==="inverseur"||pro?[I("bt2","bouteille",pro?4.6:0.9,0.3,0.4,"Bouteille de réserve"),I("iv","inverseur",pro?4.35:0.7,0.75,0.05)]:[I("dt","detendeur",0.5,0.7,0.35)]),I("cu","cuisiniere",2.3,0.45,0.35)],links:[[a.besoin==="inverseur"||pro?"iv":"dt","cu","gaz"],...(a.besoin==="inverseur"||pro?[["bt","iv","gaz"],["bt2","iv","gaz"]]:[["bt","dt","gaz"]])]};}
 case "exterieur":return {W:2,ext:4.5,items:[I("gt","gouttiere",4,2.5,0.15),I("ds","descente",4.9,1.3,0.12),I("cv","cuve",5.6,0.55,0.6),I("re","robext",2.15,0.6,0.09),I("ty","tuyau",2.9,0.25,0.6),I("pp","pompe",0.8,0.18,0.5,"Pompe vide-cave")],links:[["gt","ds","pluie"],["ds","cv","pluie"],["re","ty","ef"],["pp","re","evac"]]};
 case "etancheite":return bench(["raccord","filasse","joint","silicone","tubeCu","tubePer"]);
 /* outillage, droguerie, EPI, pièces */
 case "mesure":return bench(["multimetre","pince","vat","tournevis"]);
 case "outils":return bench(["perceuse","sertisseuse","tournevis","vat"]);
 case "fixation":return {W:2.2,H:1.6,items:[I("m","mur",1.1,0.8,0.06),I("c1","cheville",0.75,0.9,0.15,"Cheville placo"),I("c2","cheville",1.45,0.9,0.15,"Cheville brique / plein")],links:[]};
 case "carrelage":return {W:2.4,H:1.4,items:[I("ca","carrelage",1.2,0.01,0.8),I("co","colle",0.3,0.25,0.3),I("pg","peigne",2.1,0.03,0.4)],links:[]};
 case "epielec":return bench(["casque","gants","vat","tapis"]);
 case "epichantier":return bench(["casque","lunettes","gants","chaussures","gilet"]);
 case "pdce":return {W:3,items:[I("ch","chaudiere",1.5,1.4,0,"Appareil (chaudière / PAC)"),I("ci","circulateur",0.6,0.5,0.15),I("v3","v3v",1.2,0.5,0.15),I("cr","carte",1.9,0.5,0.15),I("cp","compresseur",2.6,0.25,0.3,"Compresseur (PAC / clim)")],links:[["ch","ci","chauf"],["ch","v3","chauf"],["ch","cr","bus"]]};
 case "pdsan":return bench(["mecanisme","cartouche","joint","mitigeur"]);
 }
 return null;
}

/* ---------- carte : 3D / plan 2D / liste des éléments ---------- */
let FVR=null;
function fvDispose(){if(FVR){cancelAnimationFrame(FVR.raf);FVR.ro&&FVR.ro.disconnect();FVR.renderer.dispose();FVR=null;}}
function fvPrep(S){
 S.H=S.H||2.5;S.D=S.D||(S.bench?1.4:2.6);S.ext=S.ext||0;
 S.items.forEach(it=>{const K=FVK[it.k];it.K=K;if(it.z==null)it.z=K.s[2]/2+0.005;if(it.y==null)it.y=K.s[1]/2;});
 return S;
}
function fvRoute(S,A,B,type){
 const o={cmd:0.05,bus:0.09,frigo:0.04,cond:0.08,ec:0.04,evac:0.07,ecl:0.02}[type]||0,low=FV_LOW[type],h=type==="air"?Math.max(A.y,B.y):low?Math.min(0.12+o,A.y,B.y):S.H-0.12-o*1.5,zr=0.03+o;
 if(type==="air")return [[A.x,A.y,A.z],[A.x,h,A.z],[B.x,h,A.z],[B.x,h,B.z],[B.x,B.y,B.z]];
 return [[A.x,A.y,A.z],[A.x,A.y,zr],[A.x,h,zr],[B.x,h,zr],[B.x,B.y,zr],[B.x,B.y,B.z]];
}
function fvVizCard(cat,a,r){
 const S0=fvScene(cat,a,r);if(!S0)return "";const S=fvPrep(S0),v=state.fvv==="2d"||window.P3FAIL?"2d":"3d",types=[...new Set(S.links.map(l=>l[2]))];
 return `<section class="card" id="fvviz"><div class="cardhead"><h2 class="cardtitle">Schéma 3D et plan 2D</h2><div class="seg" role="group" aria-label="Vue"><button type="button" data-fvv="3d" aria-pressed="${v==="3d"}">Vue 3D</button><button type="button" data-fvv="2d" aria-pressed="${v==="2d"}">Plan 2D</button></div></div>
 ${types.length?`<p class="qhint" style="margin:0">${types.map(t=>`<i class="lgd" style="background:${FVL[t][0]}"></i>${FVL[t][1]}`).join(" ")}</p>`:`<p class="qhint" style="margin:0">${S.bench?"Les produits de la fiche, présentés sur un plan de travail.":"Mise en situation des produits."}</p>`}
 ${v==="3d"?`<div class="tb3d" id="fv3d" style="height:420px"><p class="qhint" style="margin:auto">Chargement de la vue 3D…</p></div>`:`<div class="tbuni" id="fv2d">${fvPlan(S)}</div>`}
 <p class="qhint" style="margin:8px 0 4px">Clique sur un élément pour voir le produit en 3D :</p>
 <div class="ondparts">${S.items.filter(it=>it.k!=="etabli").map(it=>`<button type="button" class="chip" data-fvp="${it.id}">${esc(it.lab||it.K.n)}</button>`).join("")}</div></section>`;
}
function fvPlan(S){
 const Wt=S.W+S.ext,sc=Math.min(780/Wt,330/S.H),M=40,Wpx=Wt*sc+2*M,Hpx=S.H*sc+2*M+10,X=x=>M+x*sc,Y=y=>M+(S.H-y)*sc,byId=Object.fromEntries(S.items.map(i=>[i.id,i]));
 let o=`<rect x="${X(0)}" y="${Y(S.H)}" width="${S.W*sc}" height="${S.H*sc}" fill="#f8fafc" stroke="#1f2937" stroke-width="3"/>`;
 if(S.ext)o+=`<rect x="${X(S.W)}" y="${Y(S.H)}" width="${S.ext*sc}" height="${S.H*sc}" fill="#ecfccb" fill-opacity=".5"/><line x1="${X(S.W)}" y1="${Y(S.H)}" x2="${X(S.W)}" y2="${Y(0)}" stroke="#1f2937" stroke-width="6"/><text x="${X(S.W+S.ext/2)}" y="${Y(S.H)+16}" text-anchor="middle" font-size="11" fill="#4d7c0f">Extérieur</text>`;
 o+=`<line x1="${X(0)-10}" y1="${Y(0)}" x2="${X(Wt)+10}" y2="${Y(0)}" stroke="#78716c" stroke-width="2"/>`;
 S.links.forEach(([p,q,t])=>{const A=byId[p],B=byId[q];if(!A||!B)return;const pts=fvRoute(S,A,B,t).map(([x,y])=>`${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ");o+=`<polyline points="${pts}" fill="none" stroke="${FVL[t][0]}" stroke-width="${t==="air"?6:3}" stroke-linejoin="round" ${t==="cond"?'stroke-dasharray="6 4"':""}/>`;});
 S.items.forEach((it,i)=>{const[w,h]=it.K.s,ww=Math.max(10,w*sc),hh=Math.max(8,h*sc);if(it.k==="etabli"){o+=`<rect x="${X(it.x-w/2)}" y="${Y(it.y)}" width="${w*sc}" height="5" fill="#b7791f"/>`;return;}
  o+=`<g class="fvsym" data-fvp="${it.id}" style="cursor:pointer"><rect x="${(X(it.x)-ww/2).toFixed(1)}" y="${(Y(it.y)-hh/2).toFixed(1)}" width="${ww.toFixed(1)}" height="${hh.toFixed(1)}" rx="3" fill="${it.K.c}" stroke="#111827" stroke-width="1.3"/><circle cx="${X(it.x)+ww/2}" cy="${Y(it.y)-hh/2}" r="8" fill="#111827"/><text x="${X(it.x)+ww/2}" y="${Y(it.y)-hh/2+3.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${i+(S.bench?0:1)}</text></g>`;});
 const list=S.items.filter(it=>it.k!=="etabli").map((it,i)=>`<tspan x="${M}" dy="14">${i+1}. ${esc(it.lab||it.K.n)}</tspan>`).join("");
 const nL=S.items.filter(it=>it.k!=="etabli").length;
 return `<svg viewBox="0 0 ${Wpx.toFixed(0)} ${(Hpx+nL*14+10).toFixed(0)}" role="img" aria-label="Plan 2D en vue de face" style="width:100%;height:auto;display:block;background:#fff;border-radius:12px;font-family:Inter,system-ui,sans-serif">${o}
 <g transform="translate(${M} ${Y(0)+8})"><line x1="0" y1="6" x2="${sc}" y2="6" stroke="#111827" stroke-width="2"/><text x="${sc+6}" y="10" font-size="10" fill="#4b5563">1 m · vue de face</text></g>
 <text font-size="11" fill="#374151" y="${Y(0)+22}">${list}</text></svg>`;
}
/* construction d'un objet 3D à partir de la bibliothèque */
function fvMake(k,col){
 const K=FVK[k],G=new THREE.Group(),c=x=>new THREE.Color(x).convertSRGBToLinear();
 const mat=(cc,o={})=>o.glow?new THREE.MeshBasicMaterial({color:c(cc),toneMapped:false}):new THREE.MeshStandardMaterial({color:c(cc),roughness:0.55,metalness:/#c9a227|#d4a017|#b87333|#9ca3af|#cbd5e1/.test(cc)?0.45:0.05,transparent:!!o.op,opacity:o.op||1});
 const add=(geo,cc,x,y,z,o)=>{const m=new THREE.Mesh(geo,mat(cc,o||{}));m.position.set(x,y,z);G.add(m);return m;};
 const H={box:(w,h,d,x,y,z,cc,o)=>add(new THREE.BoxGeometry(w,h,d),cc,x,y,z,o),
  cyl:(rt,rb,h,x,y,z,cc,ax,o)=>{const m=add(new THREE.CylinderGeometry(rt,rb,h,o&&o.hex?6:24),cc,x,y,z,o);if(ax==="x")m.rotation.z=Math.PI/2;if(ax==="z")m.rotation.x=Math.PI/2;return m;},
  sph:(r,x,y,z,cc,o)=>{o=o||{};const g=o.half?new THREE.SphereGeometry(r,24,12,0,Math.PI*2,o.half>0?0:Math.PI/2,Math.PI/2):new THREE.SphereGeometry(r,24,16);return add(g,cc,x,y,z,o);},
  tor:(R,t,x,y,z,cc,o)=>{const m=add(new THREE.TorusGeometry(R,t,10,32),cc,x,y,z,o);if(!(o&&o.flat))m.rotation.x=Math.PI/2;return m;}};
 K.b(H,K.s);return G;
}
function fv3D(cat,a,r){
 fvDispose();const box=$("fv3d");if(!box)return;const m0=box.querySelector(".qhint");if(m0)m0.remove();
 const S=fvPrep(fvScene(cat,a,r)),W0=box.clientWidth||800,H0=box.clientHeight||420,byId=Object.fromEntries(S.items.map(i=>[i.id,i]));
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(W0,H0);renderer.outputEncoding=THREE.sRGBEncoding;box.appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(state.dark?"#1b2029":"#e9eef3").convertSRGBToLinear();
 const cam=new THREE.PerspectiveCamera(40,W0/H0,0.02,100),ctl=new THREE.OrbitControls(cam,renderer.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*0.52;
 scene.add(new THREE.HemisphereLight(0xffffff,0x9aa0a6,0.8));const dl=new THREE.DirectionalLight(0xffffff,0.6);dl.position.set(-3,6,6);scene.add(dl);
 const std=c=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:0.9});
 const Wt=S.W+S.ext,pane=(w,h,d,x,y,z,c,op)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),std(c));if(op){m.material.transparent=true;m.material.opacity=op;}m.position.set(x,y,z);scene.add(m);return m;};
 pane(S.W,0.04,S.D,S.W/2,-0.02,S.D/2,"#d6c7b0");pane(S.W,S.H,0.06,S.W/2,S.H/2,-0.03,"#f5f3ef");pane(0.06,S.H,S.D,-0.03,S.H/2,S.D/2,"#ece8e1");
 if(S.ext){pane(S.ext,0.04,S.D+1,S.W+S.ext/2,-0.03,S.D/2,"#a3c585");pane(0.25,S.H,S.D,S.W+0.125,S.H/2,S.D/2,"#e7e2d9",0.35);}
 const pick=[];S.items.forEach(it=>{const g=fvMake(it.k);g.position.set(it.x,it.y,it.z);g.traverse(o=>{if(o.isMesh){o.userData.id=it.id;pick.push(o);}});scene.add(g);});
 S.links.forEach(([p,q,t])=>{const A=byId[p],B=byId[q];if(!A||!B)return;const pts=fvRoute(S,A,B,t),cv=new THREE.CurvePath();for(let i=1;i<pts.length;i++){const u=new THREE.Vector3(...pts[i-1]),w=new THREE.Vector3(...pts[i]);if(u.distanceTo(w)>1e-4)cv.add(new THREE.LineCurve3(u,w));}
  if(!cv.curves.length)return;const m=new THREE.Mesh(new THREE.TubeGeometry(cv,pts.length*12,t==="air"?0.05:FV_LOW[t]?0.016:0.011,8,false),new THREE.MeshBasicMaterial({color:new THREE.Color(FVL[t][0]).convertSRGBToLinear(),toneMapped:false}));scene.add(m);});
 const xs=S.items.map(i=>i.x),ys=S.items.map(i=>i.y),x0=Math.min(...xs)-0.4,x1=Math.max(...xs)+0.4,y0=Math.min(0,...ys),y1=Math.max(...ys)+0.3,cx=(x0+x1)/2,cy=(y0+y1)/2,span=Math.max(x1-x0,(y1-y0)*1.5,1.2);
 cam.position.set(cx+span*0.22,cy+span*0.35,span*1.05+0.6);ctl.target.set(cx,cy,0.3);
 const info=document.createElement("div");info.className="p3info";info.hidden=true;box.appendChild(info);
 const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let down=null;
 renderer.domElement.addEventListener("pointerdown",e=>{down=[e.clientX,e.clientY];});
 renderer.domElement.addEventListener("pointerup",e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rc=renderer.domElement.getBoundingClientRect();mv.set((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1);ray.setFromCamera(mv,cam);const h=ray.intersectObjects(pick)[0];
  if(!h){info.hidden=true;return;}const it=byId[h.object.userData.id];if(!it||it.k==="etabli")return;info.innerHTML=`<b>${esc(it.lab||it.K.n)}</b><br><small>${esc(it.K.n)}</small><br><button type="button" class="ghost sm" data-fvp="${it.id}">Voir le produit en 3D</button>`;info.hidden=false;});
 const tick=()=>{if(!renderer.domElement.isConnected){fvDispose();return;}ctl.update();renderer.render(scene,cam);FVR.raf=requestAnimationFrame(tick);};
 FVR={renderer,raf:0};FVR.ro=new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();});FVR.ro.observe(box);tick();
}
/* fenêtre produit 3D */
let FVM=null;
function fvmClose(){if(FVM){cancelAnimationFrame(FVM.raf);FVM.renderer.dispose();FVM=null;}const m=$("fvmodal");if(m)m.remove();document.removeEventListener("keydown",fvmKey);}
function fvmKey(e){if(e.key==="Escape")fvmClose();}
function fvOpen(id){
 const A=fullAnswers(state.cat),S=fvPrep(fvScene(state.cat,A,CATS[state.cat].rec(A))),it=S.items.find(i=>i.id===id);if(!it)return;
 fvmClose();const el=document.createElement("div");el.className="pmodal";el.id="fvmodal";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",it.K.n);
 el.innerHTML=`<div class="pm-card"><div class="pm-3d" id="fvmc"><span class="pm-hint">Glisser pour tourner · molette pour zoomer</span></div>
  <div class="pm-info"><button type="button" class="iconbtn pm-x" id="fvx" aria-label="Fermer">${I("x")}</button><p class="kick">${esc(CATS[state.cat].name)}</p><h3>${esc(it.K.n)}</h3>${it.lab&&it.lab!==it.K.n?`<p class="qhint" style="margin:0 0 6px">Dans ce schéma : ${esc(it.lab)}</p>`:""}<p>${esc(it.K.d)}</p>
  <p class="qhint" style="margin:8px 0 0">Modèle de principe : l'aspect réel dépend de la marque et de la référence.</p></div></div>`;
 el.addEventListener("click",e=>{if(e.target===el||e.target.closest("#fvx"))fvmClose();});
 document.body.appendChild(el);document.addEventListener("keydown",fvmKey);$("fvx").focus();
 p3Load(()=>{const box=$("fvmc");if(!box)return;const W0=box.clientWidth||460,H0=box.clientHeight||360;
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(W0,H0);renderer.outputEncoding=THREE.sRGBEncoding;box.prepend(renderer.domElement);
  const scene=new THREE.Scene();scene.background=new THREE.Color(state.dark?"#141821":"#f1f4f8").convertSRGBToLinear();
  scene.add(new THREE.HemisphereLight(0xffffff,0x8a8f98,0.85));const dl=new THREE.DirectionalLight(0xffffff,0.8);dl.position.set(2,4,3);scene.add(dl);
  const g=fvMake(it.k);const bb=new THREE.Box3().setFromObject(g),sz=bb.getSize(new THREE.Vector3()),ctr=bb.getCenter(new THREE.Vector3());g.position.sub(ctr);scene.add(g);
  const R=Math.max(sz.x,sz.y,sz.z),cam=new THREE.PerspectiveCamera(35,W0/H0,R/100,R*40);cam.position.set(R*1.3,R*0.85,R*1.9);const ctl=new THREE.OrbitControls(cam,renderer.domElement);ctl.enableDamping=true;ctl.autoRotate=true;ctl.autoRotateSpeed=1.6;
  const sh=new THREE.Mesh(new THREE.CircleGeometry(R*0.8,40),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.08}));sh.rotation.x=-Math.PI/2;sh.position.y=-sz.y/2-0.001;scene.add(sh);
  const tick=()=>{if(!renderer.domElement.isConnected){fvmClose();return;}ctl.update();renderer.render(scene,cam);FVM.raf=requestAnimationFrame(tick);};FVM={renderer,raf:0};tick();});
}

document.addEventListener("click",e=>{const g=e.target.closest&&e.target.closest("g[data-fvp]");if(g)fvOpen(g.dataset.fvp);});
/* ---------- Onduleurs : installation en 3D et plan 2D ---------- */
function ondCtx(){
 if(state.cat==="pv"){const p=fullAnswers("pv"),kit=p.obj==="kit";
  const oa={...CATS.onduleur.example,usage:"solaire",projet:"neuf",kwc:kit?"k3":p.obj==="revente"?"k36":{c1:"k3",c2:"k6",c3:"k9"}[p.conso]||"k6",pans:kit?"1":p.orient==="eo"?"2":"1",ombre:kit||/micro/i.test(CATS.pv.rec(p).title)?"fort":p.ombre,batt:p.batt==="oui"?"oui":"non",compteur:p.compteur};
  return [oa,CATS.onduleur.rec(oa)];}
 const a=fullAnswers("onduleur");return [a,CATS.onduleur.rec(a)];
}

function ondKind(a,r){
 if(a.usage==="isole")return "isole";
 const t=r.title;return /couplée en AC/.test(t)&&/Micro/.test(t)?"microac":/couplée en AC/.test(t)?"acbatt":/Micro/.test(t)?"micro":/optimiseurs/.test(t)?"opti":/hybride/.test(t)?"hyb":"string";
}
/* éléments communs aux deux vues : id, libellé, détail */
function ondParts(a,r){
 const k=ondKind(a,r),P=[];
 P.push(["pv","Panneaux",k==="micro"||k==="microac"?"Un micro-onduleur sous chaque panneau":k==="opti"?"Optimiseurs sous les panneaux ombragés":"Chaînes en série"]);
 if(k==="micro"||k==="microac")P.push(["jb","Boîte de jonction","Sortie du bus AC des micro-onduleurs"]);
 if(k!=="micro"&&k!=="microac"&&k!=="acbatt")P.push(["cdc","Coffret DC","Sectionneur DC + parafoudre DC"],["ond",k==="isole"?"Onduleur-chargeur":k==="hyb"?"Onduleur hybride":"Onduleur string","DC → AC "+(a.compteur==="tri"?"400 V":"230 V")]);
 if(k==="acbatt")P.push(["ond","Onduleur existant","Installation déjà en place"]);
 if(k==="hyb"||k==="isole"||k==="acbatt"||k==="microac")P.push(["bat",k==="acbatt"||k==="microac"?"Batterie couplée AC":"Batterie LFP",k==="isole"?"48 V, cœur du système":k==="hyb"?(a.batt==="oui"?"Raccordée en DC à l'hybride":"Prévue plus tard, en DC"):"Avec son propre convertisseur"]);
 P.push(["cac","Coffret AC","Disjoncteur + différentiel 30 mA + parafoudre AC"],["tab","Tableau","Disjoncteur dédié"]);
 if(k==="isole")P.push(["ge","Groupe électrogène","Appoint sur l'entrée AC du chargeur"]);else P.push(["lk","Compteur Linky","Réseau Enedis"]);
 if(k==="hyb"||k==="acbatt"||k==="microac")P.push(["tore","Tore de mesure","Sur l'arrivée générale"]);
 return {k,P};
}
const OND_W={dc:"#ff1744",dcn:"#111111",ac:"#2979ff",bat:"#d500f9",out:"#00e676"};
function ondVizCard(a,r){
 const v=state.ondv==="2d"?"2d":"3d",{P}=ondParts(a,r);
 const leg=[["dc","Courant continu +"],["dcn","Courant continu −"],["ac","Courant alternatif"],["bat","Liaison batterie"],["out","Sorties secourues"]].filter(([k])=>k!=="out");
 return `<section class="card" id="ondviz"><div class="cardhead"><h2 class="cardtitle">Installation en 3D et plan 2D</h2><div class="seg" role="group" aria-label="Vue"><button type="button" data-ondv="3d" aria-pressed="${v==="3d"}">Vue 3D</button><button type="button" data-ondv="2d" aria-pressed="${v==="2d"}">Plan 2D</button></div></div>
 ${v==="3d"?`<div class="tb3d" id="ond3d"><p class="qhint" style="margin:auto">Chargement de la vue 3D…</p><div class="p3info" id="ondinfo" hidden></div></div>`:`<div class="tbuni">${ondPlan(a,r)}</div>`}
 <div class="p3legend">${leg.map(([k,l])=>`<span class="p3leg" style="cursor:default"><i style="background:${OND_W[k]}"></i>${l}</span>`).join("")}<span class="qhint" style="margin:0 0 0 auto">${v==="3d"?"Glisser pour tourner · clic sur un élément pour son rôle":"Coupe de principe de la maison"}</span></div>
 <div class="ondparts">${P.map(([id,t,s],i)=>`<button type="button" data-pm="${id}" title="Voir le produit en 3D"><b>${i+1}</b>${esc(t)}<small>${esc(s)}</small></button>`).join("")}</div></section>`;
}
/* ----- plan 2D : coupe de la maison ----- */
function ondPlan(a,r){
 const {k,P}=ondParts(a,r),has=id=>P.some(p=>p[0]===id),num=id=>P.findIndex(p=>p[0]===id)+1;
 const W=820,H=420;let s="";
 const box=(x,y,w,h,id,t,sub,fill="#fff")=>`<g data-pm="${id}" class="pmg" tabindex="0" role="button" aria-label="${esc(t)} : voir le produit en 3D"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="#1f2937" stroke-width="1.4"/><text x="${x+w/2}" y="${y+h/2-(sub?2:-4)}" class="ot">${esc(t)}</text>${sub?`<text x="${x+w/2}" y="${y+h/2+12}" class="os">${esc(sub)}</text>`:""}<circle cx="${x+4}" cy="${y+4}" r="9" fill="#111827"/><text x="${x+4}" y="${y+8}" class="on">${num(id)}</text></g>`;
 const wire=(d,c,lab,lx,ly)=>`<path d="${d}" fill="none" stroke="${OND_W[c]}" stroke-width="3" stroke-linejoin="round"/>${lab?`<text x="${lx}" y="${ly}" class="ol" style="fill:${c==="dcn"?"#374151":OND_W[c]}">${esc(lab)}</text>`:""}`;
 /* maison en coupe : sol y=360, plafond y=230, toit jusqu'à y=110 */
 s+=`<rect x="0" y="360" width="${W}" height="60" fill="#eaf3e3"/><path d="M180 230 L450 105 L720 230 Z" fill="#fbe9e1" stroke="#8f4636" stroke-width="2"/><rect x="180" y="230" width="540" height="130" fill="#f8fafc" stroke="#475569" stroke-width="2"/><line x1="450" y1="230" x2="450" y2="360" stroke="#cbd5e1" stroke-dasharray="4 4"/>`;
 s+=`<text x="315" y="244" class="os">Entrée / séjour</text><text x="585" y="244" class="os">Garage / local technique</text><text x="450" y="98" class="os">${k==="isole"?"Site isolé : pas de réseau":"Toiture plein sud"}</text>`;
 /* panneaux sur le pan droit */
 const np=Math.min(6,{k3:3,k6:4,k9:5,k36:6}[a.kwc]||4);
 for(let i=0;i<np;i++){const t=(i+0.6)/(np+0.4),x=450+t*250,y=105+t*115;s+=`<g data-pm="pv" class="pmg" transform="translate(${x} ${y}) rotate(24.8)"><rect x="-18" y="-9" width="36" height="7" fill="#1d3557" stroke="#0b1d33"/>${(k==="micro"||k==="microac")?`<rect x="-5" y="-1" width="10" height="5" fill="#111"/>`:(k==="opti"&&i<2)?`<rect x="-5" y="-1" width="10" height="5" fill="#ff6d00"/>`:""}</g>`;}
 s+=`<circle cx="470" cy="112" r="9" fill="#111827"/><text x="470" y="116" class="on">${num("pv")}</text><text x="790" y="200" class="os" style="text-anchor:end">${esc(P[0][2])}</text>`;
 if(a.ombre!=="non"&&k!=="isole")s+=`<rect x="500" y="98" width="16" height="44" fill="#9ca3af" stroke="#4b5563"/><text x="508" y="92" class="os">ombre</text>`;
 if(k==="micro"||k==="microac"){
  s+=box(600,250,90,46,"jb","Boîte de","jonction")+wire("M690 205 V250","ac","bus AC",700,228);
  s+=box(470,250,100,46,"cac","Coffret AC","disj. + diff.");s+=wire("M600 273 H570","ac","",0,0);
 }else{
  s+=box(620,250,80,46,"cdc","Coffret","DC");
  s+=wire("M672 200 V250","dc","H1Z2Z2-K +",680,226)+wire("M664 197 V250","dcn","",0,0);
  if(has("ond")&&k!=="acbatt"){s+=box(490,250,100,56,"ond",k==="isole"?"Onduleur-":"Onduleur",k==="isole"?"chargeur":k==="hyb"?"hybride":"string","#ede7f6");s+=wire("M620 270 H590","dc","",0,0)+wire("M620 282 H590","dcn","",0,0);}
  if(k==="acbatt"){s+=box(490,250,100,56,"ond","Onduleur","existant","#ede7f6");}
  s+=box(360,250,100,46,"cac","Coffret AC","disj. + diff.");s+=wire("M490 273 H460","ac","R2V",462,266);
 }
 if(has("bat")){const bx=k==="micro"||k==="microac"?470:490;s+=box(bx,312,100,40,"bat","Batterie",k==="acbatt"||k==="microac"?"couplée AC":"LFP","#f3e8ff");s+=k==="hyb"||k==="isole"?wire(`M${bx+50} 306 V312`,"bat","",0,0):wire(`M${bx} 332 H350 V296`,"ac","",0,0);}
 const cacX=k==="micro"||k==="microac"?470:360;
 s+=box(220,250,90,46,"tab","Tableau","disj. dédié");s+=wire(`M${cacX} 273 H310`,"ac","R2V AC",cacX-58,266);
 if(k==="isole"){s+=box(40,300,110,46,"ge","Groupe","électrogène");s+=wire("M150 323 H180 V286 H220","ac","appoint",150,316);}
 else{s+=box(40,250,90,46,"lk","Linky","réseau Enedis","#fffde7");s+=wire("M130 273 H220","ac","",0,0);if(has("tore"))s+=`<circle cx="200" cy="273" r="8" fill="none" stroke="#f59e0b" stroke-width="3"/><text x="200" y="300" class="os">tore</text>`;}
 s+=`<text x="${W/2}" y="405" class="os">Plan de principe : les longueurs et sections se calculent au cas par cas (chute de tension ≤ 1 % côté AC).</text>`;
 return `<svg viewBox="0 0 ${W} ${H}" class="unif" role="img" aria-label="Plan 2D de l'installation photovoltaïque">${s}</svg>`;
}
/* ----- vue 3D ----- */
let ONDR=null;
function ondDispose(){if(ONDR){cancelAnimationFrame(ONDR.raf);ONDR.ro&&ONDR.ro.disconnect();ONDR.renderer.dispose();ONDR=null;}}
function ond3D(a,r){
 ondDispose();const box=$("ond3d");if(!box)return;const m0=box.querySelector(".qhint");if(m0)m0.remove();
 const {k,P}=ondParts(a,r),info=Object.fromEntries(P.map(([id,t,s])=>[id,[t,s]]));
 const W0=box.clientWidth||800,H0=box.clientHeight||460;
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(W0,H0);renderer.outputEncoding=THREE.sRGBEncoding;box.appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(state.dark?"#1b2029":"#dfeaf5");
 const cam=new THREE.PerspectiveCamera(40,W0/H0,0.1,200),ctl=new THREE.OrbitControls(cam,renderer.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*0.49;
 scene.add(new THREE.HemisphereLight("#ffffff","#8a9a7a",0.75));const dl=new THREE.DirectionalLight("#fff4e0",0.7);dl.position.set(-6,12,-8);scene.add(dl);
 const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:new THREE.Color(c).convertSRGBToLinear(),roughness:0.7},o));
 const pick=[];const bx=(w,h,d,x,y,z,m,id)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);if(id){o.userData.id=id;pick.push(o);}return o;};
 const tube=(pts,c)=>{const cv=new THREE.CurvePath();for(let i=1;i<pts.length;i++)cv.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i-1]),new THREE.Vector3(...pts[i])));scene.add(new THREE.Mesh(new THREE.TubeGeometry(cv,pts.length*10,0.03,6,false),new THREE.MeshBasicMaterial({color:new THREE.Color(OND_W[c]).convertSRGBToLinear(),toneMapped:false})));};
 const g=new THREE.Mesh(new THREE.PlaneGeometry(80,80),std("#9cc47a"));g.rotation.x=-Math.PI/2;scene.add(g);
 if(false){ }else{
  /* maison : 9 × 6 m, murs bas côté vue, toit à deux pans (pan sud vers la caméra) */
  const L=9,Dp=6,Hh=2.6,rise=1.9,LIFT=1.5;
  bx(L,0.1,Dp,0,0.05,0,std("#d9d4ca"));
  bx(L,Hh,0.2,0,Hh/2,Dp/2,std("#f1ebe0"));bx(0.2,Hh,Dp,-L/2,Hh/2,0,std("#f1ebe0"));bx(0.2,Hh,Dp,L/2,Hh/2,0,std("#f1ebe0"));bx(L,0.9,0.2,0,0.45,-Dp/2,std("#f1ebe0"));bx(0.12,0.9,Dp,1.2,0.45,0,std("#fbfaf7"));
  const half=Dp/2+0.4,sl=Math.hypot(half,rise),ang=Math.atan2(rise,half),rm=std("#8f4636",{transparent:true,opacity:0.55,depthWrite:false,side:THREE.DoubleSide});
  [[-1,-half/2],[1,half/2]].forEach(([s,z])=>{const p=new THREE.Mesh(new THREE.BoxGeometry(L+0.6,0.08,sl),rm);p.position.set(0,Hh+rise/2+LIFT,z);p.rotation.x=s*ang;scene.add(p);});
  const roofY=z=>Hh+rise*(1-Math.abs(z)/half)+0.1+LIFT;
  /* panneaux */
  const n={k3:8,k6:12,k9:18,k36:24}[a.kwc]||12,cols=Math.min(6,Math.ceil(n/2)),rows=Math.ceil(n/cols),pw=1.13,ph=1.72,front=a.pans==="1"||a.usage==="isole"?n:Math.ceil(n/2);
  const panels=[];
  const place=(cnt,side)=>{const c=Math.min(cols,cnt),rr=Math.ceil(cnt/c);for(let i=0;i<cnt;i++){const cx=(i%c-(c-1)/2)*(pw+0.03)+(side>0?0:0),rw=Math.floor(i/c),zz=side*(half*0.25+rw*(ph*Math.cos(ang)+0.05)+0.3);const p=new THREE.Mesh(new THREE.BoxGeometry(pw,0.04,ph),std("#1d3557",{metalness:0.4,roughness:0.3}));p.position.set(cx,roofY(zz)+0.03,zz);p.rotation.x=side*ang;p.userData.id="pv";scene.add(p);pick.push(p);panels.push(p);
    if(k==="micro"||k==="microac"||(k==="opti"&&i<2)){const mm=bx(0.25,0.05,0.18,cx,roofY(zz)-0.02,zz,std(k==="opti"?"#ff6d00":"#111111"),"pv");mm.rotation.x=side*ang;}}};
  place(front,-1);if(front<n)place(n-front,1);
  if(a.ombre!=="non"){bx(0.5,1.4,0.5,-L/2+0.9,roofY(-1)+0.5,-1,std("#9ca3af"));if(a.ombre==="fort"){const tr=new THREE.Mesh(new THREE.ConeGeometry(1,3,12),std("#3f7d3a"));tr.position.set(-L/2-2.6,3,0.5);scene.add(tr);bx(0.25,1.5,0.25,-L/2-2.6,0.75,0.5,std("#6b4f3a"));}}
  /* local technique (garage, côté droit), contre le mur du fond */
  const wz=Dp/2-0.16,dropX=3.6,top=roofY(-0.4);
  if(k==="micro"||k==="microac"){
   bx(0.3,0.3,0.15,dropX,2.2,wz,std("#e5e7eb"),"jb");bx(0.4,0.5,0.15,2.4,1.5,wz,std("#e5e7eb"),"cac");
   tube([[dropX,top,-0.4],[dropX,Hh,-0.4],[dropX,2.35,wz-0.05]],"ac");tube([[dropX,2.05,wz-0.05],[dropX,1.5,wz-0.05],[2.6,1.5,wz-0.05]],"ac");
   if(has("bat")){bx(0.7,1,0.3,3.4,0.5,wz-0.1,std("#7c3aed"),"bat");tube([[3.4,1.0,wz-0.2],[3.4,1.2,wz-0.2],[2.4,1.25,wz-0.08]],"ac");}
   var cacX=2.2;
  }else{
   bx(0.35,0.4,0.15,dropX,2.0,wz,std("#e5e7eb"),"cdc");
   tube([[dropX+0.05,top,-0.4],[dropX+0.05,Hh,-0.4],[dropX+0.05,2.2,wz-0.05]],"dc");tube([[dropX-0.05,top,-0.4],[dropX-0.05,Hh,-0.4],[dropX-0.05,2.2,wz-0.05]],"dcn");
   bx(0.5,0.65,0.2,2.6,1.5,wz,std(k==="isole"?"#334155":"#ede7f6"),"ond");
   tube([[dropX+0.05,1.8,wz-0.05],[dropX+0.05,1.6,wz-0.05],[2.85,1.6,wz-0.05]],"dc");tube([[dropX-0.05,1.8,wz-0.05],[dropX-0.05,1.45,wz-0.05],[2.85,1.45,wz-0.05]],"dcn");
   if(has("bat")){bx(0.7,1.0,0.35,2.6,0.5,wz-0.12,std("#7c3aed"),"bat");tube([[2.6,1.0,wz-0.25],[2.6,1.17,wz-0.12]],"bat");}
   bx(0.4,0.5,0.15,1.6,1.5,wz,std("#e5e7eb"),"cac");tube([[2.35,1.5,wz-0.05],[1.8,1.5,wz-0.05]],"ac");
   var cacX=1.4;
  }
  bx(0.5,0.7,0.12,-0.4,1.4,wz,std("#2b2f36"),"tab");tube([[cacX,1.5,wz-0.05],[cacX,2.3,wz-0.05],[-0.2,2.3,wz-0.05],[-0.2,1.6,wz-0.05]],"ac");
  if(k==="isole"){bx(1,0.7,0.6,-L/2-1.2,0.35,Dp/2-1,std("#dc2626"),"ge");tube([[-L/2-0.7,0.5,Dp/2-1],[-L/2-0.2,0.5,Dp/2-1],[-L/2+0.2,0.5,wz-0.05],[-0.6,0.5,wz-0.05],[-0.6,1.1,wz-0.05]],"ac");}
  else{bx(0.3,0.45,0.12,-L/2+0.4,1.3,wz,std("#c6e000"),"lk");tube([[-0.6,1.2,wz-0.05],[-0.6,0.9,wz-0.05],[-L/2+0.4,0.9,wz-0.05],[-L/2+0.4,1.08,wz-0.05]],"ac");if(has("tore")){const t=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.025,8,20),std("#f59e0b"));t.position.set(-L/2+1.6,0.9,wz-0.05);t.rotation.y=Math.PI/2;t.userData.id="tore";scene.add(t);pick.push(t);}}
  cam.position.set(-5.5,5.2,-10.5);ctl.target.set(0.6,1.7,1.2);
 }
 function has(id){return P.some(p=>p[0]===id);}
 const ray=new THREE.Raycaster(),v=new THREE.Vector2();let dn=null;
 renderer.domElement.addEventListener("pointerdown",e=>dn=[e.clientX,e.clientY]);
 renderer.domElement.addEventListener("pointerup",e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>5)return;const b=renderer.domElement.getBoundingClientRect();v.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(v,cam);const h=ray.intersectObjects(pick,false)[0],inf=$("ondinfo");if(!inf)return;if(!h||!info[h.object.userData.id]){inf.hidden=true;return;}const [t,s]=info[h.object.userData.id];inf.innerHTML=`<b>${P.findIndex(p=>p[0]===h.object.userData.id)+1}. ${esc(t)}</b><small>${esc(s)}</small><button type="button" class="ghost sm" data-pm="${h.object.userData.id}" style="margin-top:6px;align-self:flex-start">Voir le produit en 3D</button>`;inf.hidden=false;});
 const tick=()=>{if(!renderer.domElement.isConnected){ondDispose();return;}ctl.update();renderer.render(scene,cam);ONDR.raf=requestAnimationFrame(tick);};
 ONDR={renderer,raf:0};ONDR.ro=new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();});ONDR.ro.observe(box);tick();
}
/* ---------- Fiche produit en 3D (clic sur un élément de la vue 3D, du plan 2D ou de la liste) ---------- */
const PFICHE={
 pv:{f:"Panneau photovoltaïque",d:"Module monocristallin (TOPCon le plus souvent), cadre aluminium, boîte de jonction et câbles MC4 à l'arrière.",chk:["Puissance (Wc) et tolérance positive","Voc, Isc, Vmp, Imp pour vérifier l'onduleur","Dimensions et poids (≈ 1,7 × 1,13 m, ≈ 21 kg pour 425-450 Wc)","Garanties produit et performance","Éligibilité bas carbone (TVA 5,5 %)","Marque des connecteurs d'origine (MC4 identiques)"]},
 micro:{f:"Micro-onduleur",d:"Fixé sous le panneau sur le rail ; convertit le courant continu d'1, 2 ou 4 panneaux en 230 V.",chk:["Puissance compatible avec le panneau","Nombre de panneaux par micro","Nombre maximal par circuit (notice)","Câble de bus AC et bouchons de la même marque","Passerelle de supervision"]},
 opti:{f:"Optimiseur",d:"Boîtier sous le panneau : chaque panneau travaille à son point de puissance maximale, même à l'ombre.",chk:["Même marque que l'onduleur","Puissance et courant d'entrée ≥ panneau","Câbles MC4 d'origine"]},
 jb:{f:"Boîte de jonction",d:"Boîtier étanche en sortie de toiture : raccorde le bus AC des micro-onduleurs au câble R2V vers le coffret AC.",chk:["Indice IP65 minimum","Presse-étoupes adaptés aux câbles","Bouchon d'extrémité sur le bus"]},
 cdc:{f:"Coffret DC",d:"Interrupteur-sectionneur DC pour couper les chaînes en charge, et parafoudre DC pour protéger l'onduleur.",chk:["Tension DC assignée ≥ Voc maximale de la chaîne au froid","Courant ≥ 1,25 × Isc","Parafoudre : Ucpv ≥ Voc maximale","Fusibles gPV si 3 chaînes ou plus en parallèle","IP65 si posé à l'extérieur"]},
 ond:{f:"Onduleur",d:"Transforme le courant continu des panneaux en courant alternatif synchronisé avec le réseau ; dissipateur à ailettes, écran ou voyants, connecteurs en dessous.",chk:["Puissance AC et ratio panneaux / onduleur (1,0 à 1,2)","Tension DC maximale et plage MPPT","Nombre de MPPT (un par orientation)","Monophasé ou triphasé (suit le compteur)","Type de différentiel exigé (A ou B)","Compatibilité batterie (hybride)","Découplage NF EN 50549-1"]},
 bat:{f:"Batterie lithium LFP",d:"Modules empilables avec gestion électronique (BMS) ; stocke le surplus de midi pour le soir.",chk:["Capacité utile (kWh) ≈ consommation du soir","Compatibilité avec l'onduleur (même marque souvent)","Puissance de charge et décharge","Plage de température du local (hors gel)","Garantie (années et cycles)","TVA : 20 % sur tout le lot si vendue avec les panneaux"]},
 cac:{f:"Coffret AC",d:"Coffret modulaire entre l'onduleur et le tableau : disjoncteur, interrupteur différentiel 30 mA et parafoudre AC.",chk:["Calibre du disjoncteur selon le courant de sortie de l'onduleur","Différentiel du type exigé par la notice (A ou B)","Parafoudre AC si exigé","Étiquetage photovoltaïque"]},
 tab:{f:"Tableau électrique",d:"Reçoit le circuit de l'installation sur un disjoncteur dédié.",chk:["Une place libre pour le disjoncteur dédié","Étiquette « installation photovoltaïque »","Parafoudre au tableau selon la configuration"]},
 lk:{f:"Compteur Linky",d:"Compte à la fois ce que la maison achète et ce qu'elle injecte : rien à changer, c'est Enedis qui le paramètre.",chk:["Aucune intervention : propriété d'Enedis","Mise en service par Enedis après le Consuel"]},
 tore:{f:"Tore / pince de mesure",d:"Capteur ouvrant posé autour de la phase générale : indique à l'onduleur, à la batterie ou au routeur ce qui part vers le réseau.",chk:["Sur la phase de l'arrivée générale","Flèche orientée vers le réseau","Câble de liaison jusqu'à l'appareil (longueur maxi notice)"]},
 ge:{f:"Groupe électrogène",d:"Appoint du site isolé : recharge la batterie par l'entrée AC de l'onduleur-chargeur quand le soleil manque.",chk:["Puissance ≥ besoin de charge de l'onduleur-chargeur","Démarrage automatique (contact sec)","Sinusoïde propre (inverter) conseillée"]},
};
let PMR=null;
function pmClose(){if(PMR){cancelAnimationFrame(PMR.raf);PMR.renderer.dispose();PMR=null;}const m=$("pmodal");if(m)m.remove();document.removeEventListener("keydown",pmKey);}
function pmKey(e){if(e.key==="Escape")pmClose();}
function pmOpen(id,a,r){
 pmClose();const {k,P}=ondParts(a,r);let key=id;
 if(id==="pv"&&(k==="micro"||k==="microac"))key="micro";
 const F=PFICHE[key]||PFICHE[id]||{f:id,d:"",chk:[]},part=P.find(p=>p[0]===id),num=P.findIndex(p=>p[0]===id)+1;
 const extra=id==="pv"&&k==="opti"?["Avec optimiseurs sous les panneaux ombragés"]:[];
 const el=document.createElement("div");el.className="pmodal";el.id="pmodal";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",F.f);
 el.innerHTML=`<div class="pm-card"><div class="pm-3d" id="pm3d"><p class="qhint" style="margin:auto">Chargement du modèle…</p><span class="pm-hint">Glisser pour tourner · molette pour zoomer</span></div>
  <div class="pm-info"><button type="button" class="iconbtn pm-x" id="pmx" aria-label="Fermer">${I("x")}</button><p class="kick">${num?num+". ":""}${esc(part?part[1]:F.f)}</p><h3>${esc(F.f)}</h3><p>${esc(F.d)}</p>${part?`<p class="qhint" style="margin:0">Dans cette installation : ${esc(part[2])}</p>`:""}${extra.map(x=>`<p class="qhint" style="margin:0">${esc(x)}</p>`).join("")}
  <p class="sub" style="margin:10px 0 4px">À vérifier au comptoir</p><ul>${F.chk.map(c=>`<li>${esc(c)}</li>`).join("")}</ul>
  <p class="qhint" style="margin:8px 0 0">Modèle de principe : l'aspect réel dépend de la marque et de la référence.</p></div></div>`;
 el.addEventListener("click",e=>{if(e.target===el||e.target.closest("#pmx"))pmClose();});
 document.body.appendChild(el);document.addEventListener("keydown",pmKey);$("pmx").focus();
 p3Load(()=>pmBuild(key,id,a,r,k));
}
function pmBuild(key,id,a,r,k){
 const box=$("pm3d");if(!box)return;const m0=box.querySelector(".qhint");if(m0)m0.remove();
 const W=box.clientWidth||420,H=box.clientHeight||380;
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(W,H);renderer.outputEncoding=THREE.sRGBEncoding;box.prepend(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(state.dark?"#1b2029":"#eef1f6");
 const cam=new THREE.PerspectiveCamera(35,W/H,0.01,50),ctl=new THREE.OrbitControls(cam,renderer.domElement);ctl.enableDamping=true;ctl.autoRotate=true;ctl.autoRotateSpeed=1.6;
 renderer.domElement.addEventListener("pointerdown",()=>ctl.autoRotate=false);
 scene.add(new THREE.HemisphereLight("#ffffff","#9aa3b2",0.85));const d1=new THREE.DirectionalLight("#ffffff",0.75);d1.position.set(3,5,4);scene.add(d1);const d2=new THREE.DirectionalLight("#ffffff",0.3);d2.position.set(-4,2,-3);scene.add(d2);
 const C=c=>new THREE.Color(c).convertSRGBToLinear();
 const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:0.55},o));
 const G=new THREE.Group();scene.add(G);
 const b=(w,h,d,x,y,z,m,par=G)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);par.add(o);return o;};
 const cyl=(r1,h,x,y,z,m,rx=0,rz=0,seg=20)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r1,h,seg),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);G.add(o);return o;};
 const tex=(w,h,draw)=>{const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;};
 const face=(w,h,x,y,z,t,ry=0)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:0.5}));o.position.set(x,y,z);o.rotation.y=ry;G.add(o);return o;};
 const mc4=(x,y,z,col,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;G.add(g);const m=mat("#1a1a1a");const c1=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,0.09,12),m);c1.rotation.z=Math.PI/2;g.add(c1);const c2=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,0.035,12),mat(col));c2.rotation.z=Math.PI/2;c2.position.x=0.05;g.add(c2);return g;};
 const module=(x,y,z,w,col,lab,par=G)=>{b(w,0.32,0.22,x,y,z,mat("#f7f7f5"),par);const f=new THREE.Mesh(new THREE.PlaneGeometry(w-0.004,0.16),new THREE.MeshStandardMaterial({map:tex(Math.round(w*400),64,(k2,ww,hh)=>{k2.fillStyle=col;k2.fillRect(0,0,ww,hh);k2.fillStyle=col==="#f7f7f5"?"#111827":"#fff";k2.font="700 20px Inter,sans-serif";k2.textAlign="center";k2.fillText(lab,ww/2,40);})}));f.position.set(x,y,z+0.111);par.add(f);b(Math.min(0.03,w*0.4),0.06,0.03,x,y+0.07,z+0.12,mat("#1f2937"),par);};
 let fit=1.2,ty=0;
 if(key==="pv"||key==="micro"||key==="opti"){
  const pw=1.13,ph=1.72;
  const cells=tex(512,780,(k2,w,h)=>{k2.fillStyle="#0f1f3a";k2.fillRect(0,0,w,h);const cw=w/6,ch=h/20;for(let i=0;i<6;i++)for(let j=0;j<20;j++){k2.fillStyle=j===10?"#0f1f3a":"#1b2f55";k2.fillRect(i*cw+3,j*ch+2,cw-6,ch-4);}k2.strokeStyle="rgba(200,210,230,.35)";k2.lineWidth=1.5;for(let i=0;i<6;i++)for(let s=1;s<5;s++){k2.beginPath();k2.moveTo(i*cw+s*cw/5,0);k2.lineTo(i*cw+s*cw/5,h);k2.stroke();}});
  b(pw,0.035,ph,0,0,0,mat("#b8c0cc",{metalness:0.6,roughness:0.35}));
  const top=new THREE.Mesh(new THREE.PlaneGeometry(pw-0.04,ph-0.04),new THREE.MeshStandardMaterial({map:cells,roughness:0.25,metalness:0.2}));top.rotation.x=-Math.PI/2;top.position.y=0.019;G.add(top);
  b(0.14,0.03,0.1,0,-0.033,-0.5,mat("#1f2937"));
  [[-0.07,"#d32f2f"],[0.07,"#1f2937"]].forEach(([x,c])=>{const cv=new THREE.CatmullRomCurve3([new THREE.Vector3(x,-0.04,-0.5),new THREE.Vector3(x*3,-0.06,-0.3),new THREE.Vector3(x*5,-0.07,0.1)]);G.add(new THREE.Mesh(new THREE.TubeGeometry(cv,20,0.008,8,false),mat("#111")));mc4(x*5+0.03,-0.07,0.12,c,Math.PI/2);});
  if(key==="micro"||key==="opti"){const mb=b(key==="micro"?0.26:0.14,0.04,key==="micro"?0.18:0.12,0.3,-0.06,0.35,mat(key==="micro"?"#2b2f36":"#ff6d00"));const lab=tex(128,64,(k2,w,h)=>{k2.fillStyle=key==="micro"?"#2b2f36":"#ff6d00";k2.fillRect(0,0,w,h);k2.fillStyle="#fff";k2.font="700 22px Inter,sans-serif";k2.textAlign="center";k2.fillText(key==="micro"?"MICRO":"OPTI",w/2,40);});const f=new THREE.Mesh(new THREE.PlaneGeometry(0.12,0.06),new THREE.MeshStandardMaterial({map:lab}));f.rotation.x=Math.PI/2;f.position.set(0.3,-0.081,0.35);G.add(f);}
  G.rotation.x=1.1;fit=2.0;
 }else if(key==="ond"){
  const hy=k==="hyb",iso=k==="isole";b(0.46,0.6,0.18,0,0,0,mat(iso?"#334155":"#f4f4f2"));
  for(let i=0;i<9;i++)b(0.012,0.5,0.06,-0.2+i*0.05,0,-0.12,mat("#aeb5bf",{metalness:0.6}));
  const scr=tex(256,128,(k2,w,h)=>{k2.fillStyle="#0b1220";k2.fillRect(0,0,w,h);k2.fillStyle="#34d399";k2.font="700 30px Inter,sans-serif";k2.fillText("3,42 kW",22,52);k2.font="500 18px Inter,sans-serif";k2.fillStyle="#93c5fd";k2.fillText(hy?"Batterie 76 %":"Production",22,92);});
  face(0.2,0.1,0,0.12,0.091,scr);
  const logo=tex(256,64,(k2,w,h)=>{k2.fillStyle=iso?"#334155":"#f4f4f2";k2.fillRect(0,0,w,h);k2.fillStyle=iso?"#e2e8f0":"#6d28d9";k2.font="700 26px Inter,sans-serif";k2.textAlign="center";k2.fillText(iso?"ONDULEUR-CHARGEUR":hy?"HYBRIDE":"ONDULEUR",w/2,42);});face(0.3,0.075,0,0.22,0.091,logo);
  [[-0.15,"#d32f2f"],[-0.1,"#1f2937"],[-0.03,"#d32f2f"],[0.02,"#1f2937"]].forEach(([x,c])=>{const m=mc4(x,-0.33,0.02,c);m.rotation.z=Math.PI/2;});
  b(0.06,0.05,0.06,0.13,-0.32,0.02,mat("#1f2937"));if(hy||iso){b(0.05,0.05,0.05,0.2,-0.32,0.02,mat("#7c3aed"));}
  cyl(0.008,0.03,-0.17,-0.05,0.095,mat("#22c55e",{emissive:C("#22c55e")}),Math.PI/2);fit=1.1;
 }else if(key==="cdc"||key==="cac"||key==="tab"){
  /* modules agrandis (1 module = 0,06) pour rester lisibles */
  const U=0.06,rowsD=key==="tab"?[[["ID 40A","#7c3aed",2],["16A","",1],["16A","",1],["20A","",1],["20A","",1],["32A","",1]],[["ID 40A","#2563eb",2],["10A","",1],["16A","",1],["20A","",1],["PV","#ff6d00",1]],[["ID 40A","#0d9488",2],["2A","",1],["20A","",1],["PF","#facc15",2]]]:key==="cdc"?[[["DC","#facc15",3],["PF DC","#facc15",2]]]:[[["Disj","",1],["ID 30mA","#7c3aed",2],["PF AC","#facc15",2]]];
  const maxU=Math.max(...rowsD.map(r=>r.reduce((s2,m)=>s2+m[2],0))),Wb=maxU*U+0.14,rh=0.36,Hb=rowsD.length*rh+0.1,D0=0.2;
  b(Wb,Hb,0.02,0,0,-D0/2,mat("#e7e9ec"));[[-Wb/2,0],[Wb/2,0]].forEach(([x])=>b(0.02,Hb,D0,x,0,0,mat("#dfe2e6")));[Hb/2,-Hb/2].forEach(y=>b(Wb,0.02,D0,0,y,0,mat("#dfe2e6")));
  rowsD.forEach((row,ri)=>{const y=Hb/2-0.05-rh/2-ri*rh;b(maxU*U+0.04,0.03,0.01,0,y,-D0/2+0.02,mat("#aeb5bf",{metalness:0.6}));let x=-maxU*U/2;
   row.forEach(([lab,col,u])=>{const w=u*U-0.003,cx=x+w/2+0.0015;x+=u*U;const bg=col||"#f7f7f5";b(w,0.26,0.13,cx,y,-D0/2+0.08,mat("#f7f7f5"));
    const f=new THREE.Mesh(new THREE.PlaneGeometry(w,0.12),new THREE.MeshStandardMaterial({map:tex(u*80,120,(k2,ww,hh)=>{k2.fillStyle=bg;k2.fillRect(0,0,ww,hh);k2.fillStyle=col&&col!=="#facc15"?"#fff":"#111827";k2.textAlign="center";k2.font=`700 ${u>1?24:20}px Inter,sans-serif`;k2.fillText(lab,ww/2,52);k2.font="500 15px Inter,sans-serif";k2.fillText(col==="#facc15"?"":col?"30 mA":"C",ww/2,84);})}));
    f.position.set(cx,y-0.04,-D0/2+0.146);G.add(f);b(Math.min(0.025,w*0.4),0.05,0.03,cx,y+0.07,-D0/2+0.155,mat(col&&col!=="#facc15"?"#1e3a8a":"#1f2937"));});});
  if(key==="cdc"){const hd=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.03,24),mat("#d32f2f"));hd.rotation.x=Math.PI/2;const r0=rowsD[0];hd.position.set(-maxU*U/2+1.5*U,Hb/2-0.05-rh/2+0.05,-D0/2+0.17);G.add(hd);b(0.018,0.09,0.02,hd.position.x,hd.position.y,-D0/2+0.19,mat("#d32f2f"));}
  const pvd=new THREE.Group();pvd.position.set(-Wb/2,0,D0/2);const door=new THREE.Mesh(new THREE.BoxGeometry(Wb,Hb,0.01),mat("#cbd5e1",{transparent:true,opacity:0.22}));door.position.set(Wb/2,0,0);pvd.add(door);pvd.rotation.y=-1.35;G.add(pvd);
  fit=Math.max(Wb,Hb)*(key==="tab"?1.0:1.5);
 }else if(key==="bat"){
  const n=k==="isole"?4:3;for(let i=0;i<n;i++){b(0.6,0.24,0.2,0,i*0.25,0,mat("#f4f4f2"));b(0.6,0.01,0.205,0,i*0.25+0.12,0,mat("#cbd5e1"));}
  b(0.6,0.12,0.2,0,n*0.25-0.06,0,mat("#2b2f36"));const led=b(0.3,0.01,0.01,0,n*0.25-0.06,0.106,mat("#22c55e",{emissive:C("#22c55e")}));
  b(0.66,0.06,0.26,0,-0.15,0,mat("#2b2f36"));ty=n*0.12;fit=1.3;
 }else if(key==="lk"){
  b(0.17,0.26,0.07,0,0,0,mat("#c6e000"));b(0.17,0.1,0.07,0,-0.18,0,mat("#a3b900"));
  face(0.11,0.05,0,0.06,0.036,tex(220,100,(k2,w,h)=>{k2.fillStyle="#0b1220";k2.fillRect(0,0,w,h);k2.fillStyle="#e5e7eb";k2.font="600 30px monospace";k2.fillText("012345",22,62);}));
  face(0.1,0.035,0,-0.03,0.036,tex(200,70,(k2,w,h)=>{k2.fillStyle="#c6e000";k2.fillRect(0,0,w,h);k2.fillStyle="#1f2937";k2.font="700 30px Inter,sans-serif";k2.fillText("linky",40,46);}));fit=0.55;
 }else if(key==="tore"){
  const t=new THREE.Mesh(new THREE.TorusGeometry(0.06,0.022,16,40),mat("#2b2f36"));G.add(t);b(0.05,0.03,0.05,0,-0.085,0,mat("#2b2f36"));
  const ar=new THREE.Mesh(new THREE.ConeGeometry(0.012,0.03,12),mat("#f59e0b"));ar.rotation.z=-Math.PI/2;ar.position.set(0.05,0.07,0.02);G.add(ar);
  cyl(0.015,0.4,0,0,0,mat("#7c4a1f"),Math.PI/2);G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,-0.1,0),new THREE.Vector3(0.05,-0.2,0.05),new THREE.Vector3(0.15,-0.25,0.1)]),20,0.004,8),mat("#111")));fit=0.45;
 }else if(key==="jb"){
  b(0.18,0.18,0.09,0,0,0,mat("#d6dae0"));[-0.05,0.05].forEach(x=>cyl(0.012,0.04,x,-0.1,0,mat("#2b2f36")));fit=0.45;
 }else if(key==="ge"){
  b(0.7,0.45,0.45,0,0,0,mat("#dc2626"));b(0.72,0.04,0.47,0,0.24,0,mat("#1f2937"));cyl(0.08,0.06,0.2,0.28,0,mat("#1f2937"));[[-0.33,-0.2],[0.33,-0.2]].forEach(([x])=>b(0.04,0.5,0.04,x,0,0.24,mat("#1f2937")));fit=1.1;
 }else{
  b(0.3,0.3,0.3,0,0,0,mat("#cbd5e1"));fit=0.8;
 }
 cam.position.set(fit*0.9,fit*0.55+ty,fit*1.25);ctl.target.set(0,ty,0);
 const tick=()=>{if(!renderer.domElement.isConnected){if(PMR)PMR.renderer.dispose();PMR=null;return;}ctl.update();renderer.render(scene,cam);PMR.raf=requestAnimationFrame(tick);};
 PMR={renderer,raf:0};tick();
}
document.addEventListener("click",e=>{const g=e.target.closest("[data-pm]");if(!g||!CATS.onduleur)return;e.preventDefault();const[oa,orr]=ondCtx();pmOpen(g.dataset.pm,oa,orr);});
function ondCompare(){
 const R=[["String (central)","Toit dégagé, 1 ou 2 pans","€","Oui si hybride","Sensible à l'ombre, haute tension DC"],["String + optimiseurs","Ombre partielle","€€","Selon modèle","Deux matériels de la même marque"],["Micro-onduleurs","Ombre, plusieurs pans, kits","€€€","Couplage AC","Électronique sur le toit"],["Hybride","Batterie maintenant ou plus tard","€€","Oui (DC)","Batterie souvent de la même marque"],["Batterie couplée AC","Ajout sur installation existante","€€","C'est son rôle","Rendement un peu inférieur au DC"],["Autonome / site isolé","Pas de réseau","€€€","Obligatoire","Bilan de consommation indispensable"]];
 return `<section class="card"><div class="cardhead"><h2 class="cardtitle">Comparatif des familles d'onduleurs</h2></div><div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Famille</th><th>Pour qui</th><th>Prix</th><th>Batterie</th><th>Limite</th></tr></thead><tbody>${R.map(x=>`<tr><td><b>${esc(x[0])}</b></td>${x.slice(1).map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>`;
}
function brandCard(cat){
  const B=BRANDS[cat]; if(!B) return "";
  const by={};B.forEach(([b,g])=>(by[b]=by[b]||[]).push(g));
  return `<section class="card" aria-labelledby="h-br"><div class="cardhead"><h2 class="cardtitle" id="h-br">Catalogues des marques</h2></div>
   <div class="blinks">${Object.entries(by).map(([b,list])=>`<a class="blink" href="${BRAND_INFO[b].url}" target="_blank" rel="noopener"><span class="bdot" style="background:${BRAND_INFO[b].c}"></span><span><b>${b} ↗</b><small>${esc(CATS[cat].name)} : ${esc(list.join(", "))}</small></span></a>`).join("")}
   <a class="blink" href="${BRAND_INFO["Téréva"].url}" target="_blank" rel="noopener"><span class="bdot" style="background:${BRAND_INFO["Téréva"].c}"></span><span><b>Téréva ↗</b><small>Distributeur : références, prix et disponibilités</small></span></a></div></section>`;
}
const STAT={N:["Obligatoire","st-n"],C:["Conseillé","st-c"],O:["Option","st-o"]};
function qOf(cat,r){const q=state.qty[cat]||(state.qty[cat]={});if(!(q.N>=1))q.N=undefined;const ext=cat==="appareillage"&&(state.answers.appareillage||{}).lieu==="ext",d=ext?{L:10,S:1,D:0,T:0}:{L:10,S:3,D:4,T:1},o={...q};for(const k in d)if(!(q[k]>=0))o[k]=d[k];return {...o,N:q.N>=1?q.N:(r&&r.n)||1};}
/* quantité d'une ligne : nombre lu, « par … » multiplié par N, « longueur » = L mètres */
function lineQty(q,Q){
  if(typeof q==="number") return {v:q,u:"u"};
  if(/longueur/.test(q)){let v=Q.L*(/3 ×/.test(q)?3:1);if(/10 %/.test(q))v*=1.1;return {v:Math.ceil(v),u:"m"};}
  if(/m²|surface/.test(q)) return {v:"",u:"m²"};
  const m=q.match(/^(\d+)/);
  if(m){let v=+m[1];if(/ par /.test(q)||/^1 par/.test(q))v*=Q.N;else if(/\+ (\d+)/.test(q))v+=+q.match(/\+ (\d+)/)[1];return {v,u:/lot/.test(q)?"lot":/paire/.test(q)?"paire":"u"};}
  if(/lot/.test(q)) return {v:1,u:"lot"};
  return {v:1,u:"u"};
}
const SRANK={N:0,C:1,O:2};
/* produit principal : la recommandation devient une ligne du kit (récap et ERP complets).
   PRINC_ADD : fiches dont le kit ne liste que les accessoires ; PRINC_REN : ligne générique remplacée par la désignation recommandée */
const PRINC_ADD=new Set(["pac","chauffage","ecs","vmc","irve","pacaa","clim","plancher","robinet","wc","regul","mesure","protec","fixation","pdsan"]);
const PRINC_REN={chaudiere:"Chaudière choisie",chaufferie:"Équipement choisi",piscine:"Équipement choisi",vannes:"Vanne / robinet choisi",radeau:"Radiateur",traitement:"Adoucisseur (volume selon dureté)",domobox:"Box domotique de la marque choisie",raccords:"Raccord ou passerelle adapté aux deux tubes",exterieur:"Récupérateur aérien",baignoire:"Baignoire",vasque:"Meuble / vasque",broyeur:"Broyeur / pompe",detection:"Robinet électronique",portail:"Moteur coulissant",cuisine:"Évier",ampoule:"Ampoule LED au bon culot",conduits:"Gaine ICTA"};
function princGroups(cat,r,groups){
  const t=r&&r.title; if(!t) return groups;
  const ren=PRINC_REN[cat];
  if(ren) return groups.map(([g,it])=>[g,it.map(l=>l[0]===ren?[t,...l.slice(1)]:l)]);
  if(PRINC_ADD.has(cat)&&!groups.some(([,it])=>it.some(l=>l[0]===t))) return [["Produit recommandé",[[t,"1 par appareil","N"]]],...groups];
  return groups;
}
function kitLines(a,r){
  const K=KITS[state.cat], Q=qOf(state.cat,r), k0=K(a,r,Q), k={...k0,groups:princGroups(state.cat,r,k0.groups)}, ov=state.over[state.cat]||{};
  return {k,groups:k.groups.map(([g,items])=>[g,items.filter(([,q])=>q!=="—"&&q!==0).map(([name,q,s])=>{const lq=lineQty(q,Q);return {name,q,s,u:lq.u,v:(name in ov)?ov[name]:lq.v};}).map((x,i)=>({x,i})).sort((p,q)=>(SRANK[p.x.s]-SRANK[q.x.s])||(p.i-q.i)).map(o=>o.x)]).filter(([,it])=>it.length).map((g,i)=>({g,i,r:Math.min(...g[1].map(x=>SRANK[x.s]))})).sort((p,q)=>(p.r-q.r)||(p.i-q.i)).map(o=>o.g)};
}
function kitView(a,r){
  if(!KITS[state.cat]) return "";
  const {k,groups}=kitLines(a,r), mode=state.kitMode[state.cat]||"detail", Q=qOf(state.cat,r); let n=0;
  const prise=state.cat==="appareillage"&&a.besoin==="prise";
  const field=(f,label,min=0)=>`<label class="qf" for="qf-${f}"><span>${label}</span><input type="number" min="${min}" step="1" id="qf-${f}" data-qn="${f}" value="${Q[f]}"></label>`;
  return `<section class="card" id="kitcard" aria-labelledby="h-k">
   <div class="cardhead"><h2 class="cardtitle" id="h-k">Équipement complémentaire et quantités</h2><div class="seg" role="group" aria-label="Type de vente"><button type="button" data-kit="kit" aria-pressed="${mode==="kit"}">Kit complet</button><button type="button" data-kit="detail" aria-pressed="${mode==="detail"}">Au détail</button></div></div>
   <div class="qfields">${prise?field("S","Prises simples")+field("D","Prises doubles")+field("T","Prises triples"):field("N","Nombre d'appareils / points",1)}${field("L","Longueur de câble / tube (m)")}<button type="button" class="ghost sm" data-recalc="1">Recalculer</button></div>
   ${mode==="kit"?`<div class="kitbox"><b>${esc(k.kit.t)}</b><span class="qhint" style="margin:0">Contenu habituel du kit (à vérifier sur la fiche produit) : ${k.kit.inc.map(esc).join(" · ")}</span><span class="qhint" style="margin:0">À ajouter : les lignes « Obligatoire » ci-dessous absentes du kit.</span></div>`:`<p class="qhint" style="margin:0">Décoche ce que le client a déjà ; les quantités se modifient ligne par ligne.</p>`}
   <div class="kgrid">${groups.map(([g,items])=>`<div class="kgroup"><p class="sub" style="margin-bottom:4px">${esc(g)}</p>${items.map(it=>{const id="k"+(n++);return `<div class="itm"><input type="checkbox" id="${id}" data-name="${esc(it.name)}" ${it.s!=="O"?"checked":""}><label for="${id}">${esc(it.name)} <a class="tvl sm" href="${TV_SEARCH(tvq(it.name))}" target="_blank" rel="noopener" title="Voir sur Téréva" aria-label="Voir ${esc(it.name)} sur Téréva">↗</a></label><span class="st ${STAT[it.s][1]}">${STAT[it.s][0]}</span><span class="iqty"><input type="number" min="0" step="1" aria-label="Quantité : ${esc(it.name)}" data-lq="${esc(it.name)}" value="${it.v}"><span>${esc(it.u)}</span></span></div>`;}).join("")}</div>`).join("")}</div>
   ${substBlock(groups.flatMap(([,items])=>items.map(it=>it.name)),(r&&r.prod)||[],"Substitutions pour l'équipement complémentaire")}
   <div class="addrow"><label class="qf grow" for="room"><span>Pièce / repère (facultatif)</span><input type="text" id="room" placeholder="ex. Salon, Cuisine, Chambre 1" value="${esc(state.room)}"></label>
    <button type="button" class="btn" id="addcart">${I("box")}${state.editIdx!=null&&state.cart[state.editIdx]&&state.cart[state.editIdx].fam===state.cat?"Mettre à jour le bloc du récapitulatif":"Ajouter au récapitulatif"}</button><button type="button" class="btn sec" id="copyk">${I("copy")}Copier la liste</button><span class="toast" id="toastk" aria-live="polite"></span></div>
  </section>`;
}
function readKit(){
  return [...document.querySelectorAll("#kitcard .itm")].filter(r=>r.querySelector('input[type="checkbox"]').checked).map(r=>{const q=r.querySelector("[data-lq]");return {name:q.dataset.lq,qty:q.value===""?"":+q.value,u:r.querySelector(".iqty span").textContent};}).filter(l=>l.qty!==0);
}

/* ======================= RÉCAPITULATIF ======================= */
function cartBlocks(merged){
  return state.catOrder.map(catById).map(c=>{
    const secs=state.cart.map((x,i)=>({x,i})).filter(({x})=>x.catId===c.id); if(!secs.length) return "";
    let body;
    if(merged){
      const map=new Map();secs.forEach(({x})=>x.lines.forEach(l=>{const key=l.name+"|"+l.u;const e=map.get(key)||{name:l.name,u:l.u,qty:0,blank:false};if(l.qty==="")e.blank=true;else e.qty+=l.qty;map.set(key,e);}));
      body=`<div class="rsec"><table class="rtable"><thead><tr><th>Désignation</th><th class="num">Qté</th><th>Unité</th></tr></thead><tbody>${[...map.values()].map(e=>`<tr><td>${tvA(e.name)}</td><td class="num">${e.qty}${e.blank?" +":""}</td><td>${esc(e.u)}</td></tr>`).join("")}</tbody></table></div>`;
    } else {
      body=secs.map(({x,i})=>`<div class="rsec"><div class="rsechead"><span class="sic sm">${I(x.sub?"move":META[x.fam].i)}</span><div><b>${esc(x.label||CATS[x.fam].name)}${x.room?` · ${esc(x.room)}`:""}</b><small>${esc(x.title)}${x.mode==="kit"?" · en kit":""}</small></div><button type="button" class="ghost sm" ${x.sub?'data-view="substitutions"':`data-gofam="${x.fam}" data-gidx="${i}"`}>${x.sub?"Voir":"Modifier"}</button><button type="button" class="iconbtn" data-cdelsec="${i}" aria-label="Retirer ce bloc">${I("x")}</button></div>
       <table class="rtable"><thead><tr><th>Désignation</th><th class="num">Qté</th><th>Unité</th><th></th></tr></thead><tbody>${x.lines.map((l,j)=>`<tr><td>${tvA(l.name)}</td><td class="num"><input type="number" min="0" step="1" data-cq="${i}:${j}" value="${l.qty}" aria-label="Quantité"></td><td>${esc(l.u)}</td><td><button type="button" class="iconbtn sm" data-cdel="${i}:${j}" aria-label="Retirer la ligne">${I("x")}</button></td></tr>`).join("")}</tbody></table></div>`).join("");
    }
    return `<div class="rcat"><div class="rcathead" style="--c:${c.c}"><span class="mic sm" style="--c:${c.c}">${I(c.i)}</span><b>${esc(c.name)}</b><small>${secs.length} bloc${secs.length>1?"s":""}</small></div>${body}</div>`;
  }).join("");
}
let RC={client:"",chantier:"",date:""};try{RC={...RC,...JSON.parse(localStorage.getItem("atc2rc")||"{}")}}catch(e){}
function rcSave(){try{localStorage.setItem("atc2rc",JSON.stringify(RC))}catch(e){}}
let DOS=[];try{DOS=JSON.parse(localStorage.getItem("atc2dos")||"[]")||[]}catch(e){DOS=[]}
function dosSave(){try{localStorage.setItem("atc2dos",JSON.stringify(DOS))}catch(e){}}
const dosLabel=d=>(d.client||"Client sans nom")+(d.chantier?" · "+d.chantier:"")+" ("+d.cart.length+" bloc"+(d.cart.length>1?"s":"")+")";
function dosSwitch(i){const cur={client:RC.client,chantier:RC.chantier,date:RC.date,cart:state.cart};const t=i==="new"?{client:"",chantier:"",date:"",cart:[]}:DOS.splice(+i,1)[0];if(state.cart.length||RC.client||RC.chantier)DOS.unshift(cur);RC={client:t.client||"",chantier:t.chantier||"",date:t.date||""};state.cart=t.cart||[];state.editIdx=null;rcSave();dosSave();save();render();}
function dosDrop(){if(DOS.length){const t=DOS.shift();RC={client:t.client||"",chantier:t.chantier||"",date:t.date||""};state.cart=t.cart||[];}else{RC={client:"",chantier:"",date:""};state.cart=[];}rcSave();dosSave();save();render();}
function specOf(cat){try{const f=fullAnswers(cat);return CATS[cat].questions.filter(q=>!q.show||q.show(f)).map(q=>{const o=q.opts.find(o=>o[0]===f[q.id]);return o?q.q.replace(/ ?\?$/,"")+" : "+o[1]:"";}).filter(Boolean).join(" · ");}catch(e){return "";}}
function rcHead(){return [RC.client&&"Client : "+RC.client,RC.chantier&&"Chantier : "+RC.chantier,"Date : "+(RC.date||new Date().toLocaleDateString("fr-FR"))].filter(Boolean);}
function cartCSV(){const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';return "\ufeff"+rcHead().map(x=>q(x)).join(";")+"\n"+[["Qté","Unité","Désignation"].map(q).join(";"),...pickRows().map(r=>[r.q,r.u,r.n].map(q).join(";"))].join("\n");}
function dosHTML(){return `<div class="rcdos"><label>Dossier client<select id="rcDos" aria-label="Changer de dossier client"><option value="cur" selected>${esc(dosLabel({client:RC.client,chantier:RC.chantier,cart:state.cart}))}</option>${DOS.map((d,i)=>`<option value="${i}">${esc(dosLabel(d))}</option>`).join("")}</select></label><button type="button" class="btn sec" id="dosnew">${I("plus")}Nouveau client</button></div>
    <div class="rcmeta"><label>Client<input id="rcClient" value="${esc(RC.client)}" placeholder="Nom ou entreprise" autocomplete="off"></label><label>Chantier<input id="rcChantier" value="${esc(RC.chantier)}" placeholder="Adresse ou référence" autocomplete="off"></label><label>Date<input id="rcDate" value="${esc(RC.date||new Date().toLocaleDateString("fr-FR"))}" autocomplete="off"></label></div>`;}
function cartPage(){
  const n=state.cart.length, lines=state.cart.reduce((k,x)=>k+x.lines.length,0), merged=!!state.recapMerge;
  const head=`<div class="cphead"><button type="button" class="ghost sm" data-view="fiche">${I("back")}<span>Continuer le conseil</span></button><div><h1>Récapitulatif de la demande</h1><p class="qhint" style="margin:0">${n?`${n} bloc${n>1?"s":""} · ${lines} ligne${lines>1?"s":""}`:"Vide"}</p></div></div>`;
  if(!n) return head+`<section class="card cpempty"><div class="halo">${I("box")}</div><b>Le récapitulatif est vide</b><p class="qhint">Ouvre une fiche, règle les quantités dans « Équipement complémentaire », puis clique sur « Ajouter au récapitulatif ».</p><button type="button" class="btn" data-view="fiche">Commencer un conseil</button></section><section class="card cpsum" style="max-width:560px;margin-top:12px">${dosHTML()}</section>`;
  const perCat=state.catOrder.map(catById).map(c=>{const secs=state.cart.filter(x=>x.catId===c.id);if(!secs.length)return"";const l=secs.reduce((k,x)=>k+x.lines.length,0);return `<div class="sumrow"><span class="dot" style="background:${c.c}"></span><span>${esc(c.name)}</span><b>${l} ligne${l>1?"s":""}</b></div>`;}).join("");
  return head+`<div class="cpgrid">
   <div class="cplist">
    <div class="seg" role="group" aria-label="Affichage" style="align-self:flex-start"><button type="button" data-merge="0" aria-pressed="${!merged}">Par pièce</button><button type="button" data-merge="1" aria-pressed="${merged}">Total cumulé</button></div>
    ${cartBlocks(merged)}
    ${merged?`<p class="qhint">« + » après une quantité : une des lignes cumulées n'avait pas de quantité (surface à mesurer, par exemple).</p>`:""}
   </div>
   <aside class="card cpsum" aria-label="Résumé">
    <h2 class="cardtitle">Résumé</h2>
    <div class="sumlist">${perCat}</div>
    <div class="sumtotal"><span>Total</span><b>${lines} ligne${lines>1?"s":""} · ${n} bloc${n>1?"s":""}</b></div>
    ${dosHTML()}
    <button type="button" class="btn" id="copycart">${I("copy")}Copier le récapitulatif</button>
    <div class="rcact"><button type="button" class="btn sec" id="csvcart">${I("list")}Excel (CSV)</button><button type="button" class="btn sec" id="printcart">${I("list")}Imprimer / PDF</button><button type="button" class="btn sec" id="sharecart">${I("move")}Envoyer</button></div>
    <button type="button" class="btn sec" id="copypick">${I("list")}Copier la liste de prélèvement</button>
    <details class="pickprev"><summary>Voir la liste de prélèvement (${pickRows().length} article${pickRows().length>1?"s":""})</summary><table class="rptab"><thead><tr><th>Qté</th><th>Unité</th><th>Désignation</th></tr></thead><tbody>${pickRows().map(r=>`<tr><td class="rpk">${r.q}</td><td>${esc(r.u)}</td><td>${esc(r.n)}</td></tr>`).join("")}</tbody></table><p class="qhint" style="margin:6px 0 0">Articles identiques regroupés, sans les titres de blocs. Collé dans Excel ou l'ERP : une ligne par article, colonnes Qté / Unité / Désignation.</p></details>
    <button type="button" class="btn sec" data-view="fiche">${I("list")}Ajouter un autre produit</button>
    <button type="button" class="btn sec danger" data-clear="1">${state.confirmClear?"Confirmer : supprimer ce dossier":"Supprimer ce dossier"}</button>
    <span class="toast" id="toastc" aria-live="polite"></span>
    <p class="qhint" style="margin:0">Le récapitulatif reste enregistré dans ce navigateur jusqu'à ce que tu le vides.</p>
   </aside>
  </div>`;
}
function pickRows(){
  const m=new Map();
  state.catOrder.map(catById).forEach(c=>state.cart.filter(x=>x.catId===c.id).forEach(x=>x.lines.forEach(l=>{const k=norm(l.name)+"|"+l.u;const r=m.get(k)||{n:l.name,u:l.u,q:0,unk:false};if(l.qty===""||l.qty==null)r.unk=true;else r.q+=+l.qty;m.set(k,r);})));
  return [...m.values()].filter(r=>r.q>0||r.unk).map(r=>({n:r.n,u:r.u,q:r.q?(String(+r.q.toFixed(2)).replace(".",",")+(r.unk?" +":"")):"?"}));
}
function pickText(){return [...rcHead(),"Qté\tUnité\tDésignation",...pickRows().map(r=>`${r.q}\t${r.u}\t${r.n}`)].join("\n");}
function cartText(){
  const out=["RÉCAPITULATIF DE LA DEMANDE",...rcHead(),""];
  state.catOrder.map(catById).forEach(c=>{const secs=state.cart.filter(x=>x.catId===c.id);if(!secs.length)return;out.push("=== "+c.name.toUpperCase()+" ===");
    secs.forEach(x=>{out.push("--- "+(x.label||CATS[x.fam].name)+(x.room?" · "+x.room:"")+" : "+x.title);x.lines.forEach(l=>out.push(`  ${l.qty===""?"?":l.qty} ${l.u}  ${l.name}`));});out.push("");});
  return out.join("\n");
}

function safetyBanner(cat){const f=catOf(cat),gaz=cat==="gaz"||/chaudi|gaz/i.test(CATS[cat].name),el=["elec","pv","connect"].includes(f)||["irve","pac","pacaa","clim","plancher","ecs","chauffage","vmc"].includes(cat);if(!gaz&&!el)return "";
 return `<div class="alert warn safety" role="note">${I("alert")}<span><b>Sécurité avant tout.</b> ${el?"Couper au disjoncteur et vérifier l'absence de tension (VAT) avant d'ouvrir. Odeur de brûlé, câble ou prise qui chauffe, différentiel qui ressaute aussitôt : ne pas réarmer en boucle. ":""}${gaz?"Odeur de gaz : ne rien allumer ni éteindre, fermer le robinet, aérer, sortir et appeler le 0 800 47 33 33 (GRDF, 24 h/24) ou le 112. ":""}<b>Appeler un pro</b> si : tableau ou compteur à ouvrir, panne qui revient, fluide frigorigène, gaz, ou doute.</span></div>`;}
function problemView(){
  const C=CATS[state.cat];
  const list=C.problems.map((p,i)=>({p,i})).filter(({p})=>!state.tags.size||p.tags.some(t=>state.tags.has(t)));
  if(state.pid!==-1&&!list.some(x=>x.i===state.pid)) state.pid=list.length?list[0].i:-1;
  const used=ALLTAGS.filter(t=>C.problems.some(p=>p.tags.includes(t)));
  const p=state.pid>=0?C.problems[state.pid]:null;
  return (typeof partBanner==="function"?partBanner():"")+safetyBanner(state.cat)+(pnLink(state.cat)?`<div class="pnbar">${pnLink(state.cat)}</div>`:"")+codesCard()+`<section class="card" aria-labelledby="h-p"><div class="cardhead"><h2 class="cardtitle" id="h-p">Le client dit…</h2></div>
   <div class="tagrow"><span>Filtrer :</span>${used.map(t=>`<button type="button" class="tag" data-tag="${esc(t)}" aria-pressed="${state.tags.has(t)}">${esc(t)}</button>`).join("")}</div>
   <p class="qhint" style="margin:0">Reclique sur une panne pour la désélectionner.</p><div class="qchips">${list.length?list.map(({p,i})=>`<button type="button" class="qchip${p.safety?" safety":""}" data-pid="${i}" aria-pressed="${i===state.pid}">${esc(p.t)}</button>`).join(""):`<p class="empty">Aucun problème avec ces filtres.</p>`}</div></section>
  ${p?`<section class="card reco" aria-labelledby="h-d">
   <div class="recohead"><div class="avatar">${I("wrench")}</div><div><small>Dépannage · ${esc(C.name)}</small><h2 id="h-d">${esc(p.t)}</h2><p>${esc(p.tags.join(" · "))}</p></div></div>
   ${p.safety?`<div class="alert danger">${I("alert")}<span><b>Sécurité :</b> conseiller au client de couper le circuit concerné et de faire intervenir un professionnel.</span></div>`:""}
   <div><p class="sub">1 · Questions à poser</p><div class="checks">${p.ask.map((q,j)=>`<label for="ck${j}"><input type="checkbox" id="ck${j}">${esc(q)}</label>`).join("")}</div></div>
   <div style="display:flex;flex-direction:column;gap:10px"><p class="sub">2 · Causes probables, de la plus fréquente à la plus rare</p>
   ${p.causes.map(([c,v,s],j)=>`<div class="cause"><div class="n">${j+1}</div><b>${esc(c)}</b><div class="row"><em>Vérifier</em>${esc(v)}</div><div class="row"><em>Solution</em>${esc(s)}</div></div>`).join("")}</div>
   ${p.prod.length?`<div><p class="sub" style="margin-bottom:8px">3 · Produits à proposer</p><div class="prodline">${p.prod.map(x=>tvA(x,"tvchip")).join("")}</div>${substBlock(p.prod)}</div>`:""}
   <div class="actions"><button type="button" class="btn" id="copyp">${I("copy")}Copier la fiche</button><span class="toast" id="toastp" aria-live="polite"></span></div>
  </section>`:`<section class="card"><p class="empty" style="margin:0">Choisis ce que dit le client dans la liste ci-dessus.</p></section>`}`;
}

/* ======================= PANNEAU LATÉRAL ======================= */
function renderSide(){
  const C=CATS[state.cat], m=META[state.cat];
  const top=C.problems.slice(0,3);
  $("side").innerHTML=`<div class="sidehead"><h2>Fiche produit &amp; guides</h2><button type="button" class="iconbtn" id="closeside" aria-label="Fermer le panneau">${I("x")}</button></div>
  <div class="sidebody">
   <div class="hero"><div class="halo">${I(m.i)}</div><b>${esc(C.name)}</b><small>${esc(m.sub)}</small></div>
   <div><h3>Repères clés · ${esc(m.norm||"NF C 15-100")}</h3><div class="specs">${m.specs.map(([k,v])=>`<div class="spec"><span>${I("zap")}${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div></div>
   <div><h3>Guides en 1 clic</h3><div class="guides">
    <button type="button" class="guide" data-guide="choisir"><span class="gico g1">${I("list")}</span><span><b>Choisir le bon produit</b><small>${C.questions.length} questions guidées</small></span><span class="chev">${I("chevr")}</span></button>
    <button type="button" class="guide" data-guide="kit"><span class="gico g3">${I("box")}</span><span><b>Équipement complémentaire</b><small>Kit complet ou au détail</small></span><span class="chev">${I("chevr")}</span></button>
    <button type="button" class="guide" data-guide="probleme"><span class="gico g2">${I("wrench")}</span><span><b>Dépannage</b><small>${C.problems.length} pannes courantes</small></span><span class="chev">${I("chevr")}</span></button>
    ${C&&CATALOG.find(f=>f.id==="plomberie").subs.includes(state.cat)?`<a class="guide" href="https://claude.ai/artifact/9wj8f9Qe6ijuwL6ZGUd1Qc" target="_blank" rel="noopener"><span class="gico g1">${I("drop")}</span><span><b>Formation expert plomberie</b><small>12 modules, calculateurs, examen</small></span><span class="chev">↗</span></a>`:""}${state.cat==="pv"||state.cat==="onduleur"?`<a class="guide" href="https://claude.ai/artifact/Ut7oT1bHcbCnFRayDX83Tx" target="_blank" rel="noopener"><span class="gico g1">${I("sun")}</span><span><b>Formation expert photovoltaïque</b><small>10 modules, calculateurs, examen</small></span><span class="chev">↗</span></a>`:""}
    ${top.map((p,i)=>`<button type="button" class="guide" data-go="${state.cat}:${i}"><span class="gico ${p.safety?"g4":"g2"}">${I(p.safety?"alert":"wrench")}</span><span><b>${esc(p.t)}</b><small>${esc(p.tags.join(" · "))}</small></span><span class="chev">${I("chevr")}</span></button>`).join("")}
   </div></div>
   <div><h3>Catalogues fabricants</h3><div class="guides">${Object.entries(BRAND_INFO).map(([b,x])=>`<a class="guide" href="${x.url}" target="_blank" rel="noopener"><span class="gico" style="background:${x.c}1a;color:${x.c}">${I("box")}</span><span><b>${b}${BRANDS[state.cat]&&BRANDS[state.cat].some(r=>r[0]===b)?" · gammes ici":""}</b><small>${esc(x.lab)}</small></span><span class="chev">↗</span></a>`).join("")}</div></div>
   <p class="foot">Sections, calibres et différentiels alignés sur la série NF C 15-100 publiée en août 2024 (partie 10 habitation, 7-722 recharge VE), vérifiés le 17/11/2026 à partir des guides <a href="https://home.nexans.fr/app/uploads/2022/03/Tableau-section-et-calibres.pdf">Nexans</a>, <a href="https://assets.legrand.com/editorial/legrandfr/normes/infographie-norme-nfc15100-grand-public.pdf">Legrand</a> et <a href="https://hager.com/fr/normes/nfc-15-100">Hager</a>. Plomberie : NF DTU 60.1 et 60.11, NF EN 1717 ; carrelage : NF DTU 52.2, NF EN 12004 ; outillage et EPI : NF EN IEC 60900, EN 60903, EN 61243-3, EN ISO 20345, EN 166, EN 149, EN 397 (vérifiés via <a href="https://www.obat.fr/blog/dtu-60-1-regles/">Obat</a>, <a href="https://www.smabtp.fr/sma/upload/docs/application/pdf/2024-11/fp9_-_carrelage_colle_dans_les_douches_zero_ressaut_espace_de_douche_ouvert_et_maconne.pdf">SMABTP / UNECP-FFB</a>, <a href="https://travail-industrie.com/outils/decodeur-normes-epi">décodeur EPI</a>). Ces guides résument les normes sans les remplacer ; la notice du fabricant et les textes officiels font foi.</p>
  </div>`;
  $("closeside").onclick=()=>{state.panel=false;save();render();};
}

/* ======================= CRÉATEUR DE TABLEAU ÉLECTRIQUE ======================= */
const TB_DEF={surface:90,phase:"mono",kva:9,hc:"oui",paraf:"oui",delest:"non",
  ecl:12,tele:0,prS:6,prD:4,prT:1,prSec:"25",cuisine:6,
  ll:1,lv:1,sl:0,four:1,plaque:1,congel:0,ce:1,vmc:1,volets:0,ext:0,
  chauf:6000,plancher:0,pacAA:1,pacAAcal:20,pacAE:0,pacAEcal:32,irve:"non",com:"oui",pcmod:"tableau"};
function tbConf(){state.tb=Object.assign({},TB_DEF,state.tb||{});const t=state.tb;
 if(!Array.isArray(t.rooms))t.rooms=tbRoomsFromHouse();
 if(t.rooms.length){const T=tbRoomTotals(t.rooms);t.ecl=T.ecl;t.prS=T.prS;t.prD=T.prD;t.prT=T.prT;t.cuisine=T.pt;t.rj=T.rj;if(T.area>0)t.surface=T.area;}
 return t;}
const SEC_OF={2:"1,5",10:"1,5",16:"1,5",20:"2,5",25:"4",32:"6",40:"10"};
/* courant assigné du disjoncteur de branchement (AGCP) selon l'abonnement */
function agcp(t){return t.phase==="tri"?({6:10,9:15,12:20,15:25,18:30,24:40,30:50,36:60}[t.kva]||[10,15,20,25,30,40,50,60].find(x=>x>=t.kva*1000/600-0.5)||60):({3:15,6:30,9:45,12:60,15:75,18:90}[t.kva]||[15,30,45,60,75,90].find(x=>x>=t.kva*5-0.5)||90);}
function liaisonSec(t){return agcp(t)>60?"25":"16";}

function tbCircuits(t){
  const C=[],add=(lab,short,sec,cal,kind,need,extra={})=>C.push({lab,short,sec,cal,kind,need,mods:1,...extra});
  const nE=t.ecl>0?Math.max(Math.ceil(t.ecl/8),t.surface>35?2:1):0;
  for(let i=0;i<nE;i++)add(`Éclairage ${i+1}`,"Éclair.","1,5",16,"light",null);
  const soc=t.prS+2*t.prD+3*t.prT, s25=t.prSec==="25", nP=soc>0?Math.ceil(soc/(s25?12:8)):0;
  for(let i=0;i<nP;i++)add(`Prises ${i+1}`,"Prises",s25?"2,5":"1,5",s25?20:16,"prise",null);
  const nK=t.cuisine>0?Math.ceil(t.cuisine/6):0;
  for(let i=0;i<nK;i++)add(`Prises cuisine${nK>1?" "+(i+1):""} (6 max)`,"P.cuis.","2,5",20,"prise",null);
  for(let i=0;i<t.ll;i++)add("Lave-linge","LL","2,5",20,"spec","A");
  for(let i=0;i<t.lv;i++)add("Lave-vaisselle","LV","2,5",20,"spec",null);
  for(let i=0;i<t.sl;i++)add("Sèche-linge","SL","2,5",20,"spec",null);
  for(let i=0;i<t.four;i++)add("Four","Four","2,5",20,"spec",null);
  for(let i=0;i<t.plaque;i++)t.phase==="tri"?add("Plaque de cuisson (tri, 5G2,5)","Plaque","2,5",20,"spec","A",{pole:"3P+N",mods:2}):add("Plaque de cuisson","Plaque","6",32,"spec","A");
  for(let i=0;i<t.congel;i++)add("Congélateur","Congél.","2,5",20,"spec","F");
  for(let i=0;i<t.ce;i++){add("Chauffe-eau","CE","2,5",20,"heat",null);if(t.hc==="oui")add("Commande contacteur HC","Cde HC","1,5",2,"spec",null);}
  for(let i=0;i<t.vmc;i++)add("VMC","VMC","1,5",2,"spec",null);
  for(let i=0;i<t.volets;i++)add(`Volets roulants${t.volets>1?" "+(i+1):""}`,"Volets","1,5",16,"spec",null);
  for(let i=0;i<t.ext;i++)add(`Circuit extérieur${t.ext>1?" "+(i+1):""}`,"Ext.","2,5",20,"spec",null);
  const nH=t.chauf>0?Math.ceil(t.chauf/4500):0;
  for(let i=0;i<nH;i++)add(`Chauffage ${i+1} (≤ 4 500 W)`,"Chauff.","2,5",20,"heat",null);
  if(nH>0)add("Pilotage fil pilote / gestionnaire","Pilot.","1,5",2,"spec",null);
  const nPl=t.plancher>0?Math.ceil(t.plancher/3400):0;
  for(let i=0;i<nPl;i++)add(`Plancher chauffant ${i+1} (≤ 3 400 W)`,"Plancher","2,5",20,"heat",null);
  for(let i=0;i<t.pacAA;i++)add(`PAC air/air${t.pacAA>1?" "+(i+1):""} (calibre notice)`,"PAC A/A",SEC_OF[t.pacAAcal]||"2,5",t.pacAAcal,"spec","F");
  for(let i=0;i<t.pacAE;i++)add(`PAC air/eau${t.pacAE>1?" "+(i+1):""} (calibre notice)`,"PAC A/E",SEC_OF[t.pacAEcal]||"6",t.pacAEcal,"spec","F");
  add("Prises GTL / communication (2 PC)","GTL","1,5",16,"spec",null);
  if(t.irve==="prise")add("Prise renforcée VE 3,7 kW","VE","2,5",20,"irve","IRVE");
  if(t.irve==="borne")add("Borne VE 7,4 kW (calibre notice)","Borne VE","6",32,"irve","IRVE");
  return C;
}
const aval=g=>g.circuits.reduce((s,c)=>s+(c.kind==="heat"||c.kind==="irve"?1:0.5)*c.cal,0);
function tbBuild(t){
  const circ=tbCircuits(t), groups=[];
  const mk=type=>{const g={type,circuits:[]};groups.push(g);return g;};
  const fits=(g,c)=>g.circuits.length<8&&aval({circuits:[...g.circuits,c]})<=63;
  const place=(c,pool,type)=>{let g=pool.filter(x=>fits(x,c)).sort((x,y)=>x.circuits.length-y.circuits.length||aval(x)-aval(y))[0];if(!g){g=mk(type);pool.push(g);}g.circuits.push(c);};
  const irve=circ.filter(c=>c.need==="IRVE");
  const needA=circ.filter(c=>c.need==="A"), needF=circ.filter(c=>c.need==="F");
  const rest=circ.filter(c=>!c.need);
  const Ag=[mk("A")], Fg=needF.length?[mk("F")]:[];
  needA.forEach(c=>place(c,Ag,"A")); needF.forEach(c=>place(c,Fg,"F"));
  /* différentiels AC : assez pour 8 circuits chacun, et au moins 2 différentiels « généraux » au total */
  const general=circ.length-irve.length;
  let nAC=Math.max(0,Math.ceil(general/8)-Ag.length-Fg.length);
  if(Ag.length+Fg.length+nAC<2) nAC=2-Ag.length-Fg.length;
  const pool=[...Ag,...Fg];for(let i=0;i<nAC;i++)pool.unshift(mk("AC"));
  /* lumières puis prises réparties sur plusieurs différentiels (continuité de service), puis le reste */
  /* chauffage : le fil pilote et les radiateurs qu'il commande sur le même différentiel (sinon déclenchements intempestifs), placés en premier */
  const pil=rest.find(c=>c.short==="Pilot."), rads=rest.filter(c=>c.kind==="heat"&&c.short!=="CE"), hset=pil?[pil,...rads]:[];
  if(hset.length){const ok=g=>g.circuits.length+hset.length<=8&&aval({circuits:[...g.circuits,...hset]})<=63;
   let g=pool.filter(ok).sort((x,y)=>x.circuits.length-y.circuits.length)[0];
   if(!g&&hset.length<=8&&aval({circuits:hset})<=63){g=mk("AC");pool.unshift(g);}
   if(g)g.circuits.push(...hset);else{let h=null;hset.forEach(c=>{if(h&&fits(h,c))h.circuits.push(c);else{place(c,pool,"AC");h=groups.find(x=>x.circuits.includes(c));}});}}
  ["light","prise"].forEach(k=>rest.filter(c=>c.kind===k).forEach(c=>place(c,pool,"AC")));
  rest.filter(c=>(c.kind==="heat"||c.kind==="spec")&&!hset.includes(c)).forEach(c=>place(c,pool,"AC"));
  for(let i=groups.length-1;i>=0;i--) if(!groups[i].circuits.length&&groups[i].type==="AC"&&groups.length>2) groups.splice(i,1);
  irve.forEach(c=>{const g=mk("IRVE");g.circuits.push(c);});
  groups.forEach(g=>{const s=aval(g);g.aval=s;g.cal=Math.max(s<=40?40:63, g.type==="IRVE"?40:0);g.label=g.type==="IRVE"?(t.phase==="tri"?"B":"A"):g.type;});
  /* placement : une rangée par différentiel (ID 2 modules + 1 module par disjoncteur), auxiliaires ensuite */
  const ID_M=t.phase==="tri"?4:2;
  const rows=groups.map(g=>[{k:"id",lab:`ID ${g.cal} A`,sub:"type "+g.label,m:ID_M,type:g.label},...g.circuits.map(c=>({k:"cb",lab:c.cal+" A",sub:c.short,m:1,full:c.lab}))]);
  const aux=[];
  if(t.paraf==="oui"){aux.push({k:"aux",lab:"Parafoudre",sub:"type 2",m:2},{k:"aux",lab:"Disj.",sub:"parafoudre",m:1});}
  if(t.ce>0&&t.hc==="oui")aux.push({k:"aux",lab:"Contact.",sub:"jour/nuit",m:1});
  for(let i=0;i<t.tele;i++)aux.push({k:"aux",lab:"Télérup.",sub:"éclairage",m:1});
  if(t.delest==="oui")aux.push({k:"aux",lab:"Délesteur",sub:"",m:2});
  if(t.pcmod!=="coffret")for(let i=0;i<2;i++)aux.push({k:"aux",lab:"Prise",sub:"2P+T 16 A",m:2.5});
  /* auxiliaires : dans les rangées en gardant au moins 3 modules libres (20 %), sinon rangée supplémentaire */
  const used=r=>r.reduce((s,x)=>s+x.m,0);
  aux.forEach(x=>{let r=rows.find(r=>used(r)+x.m<=10);if(!r){r=[];rows.push(r);}r.push(x);});
  const minRows=t.surface<35?2:t.surface<=100?3:4;
  const advised=Math.max(rows.length,minRows);
  while(rows.length<advised) rows.push([]);
  const usedM=rows.reduce((s,r)=>s+used(r),0), cap=rows.length*13, free=cap-usedM;
  return {circ,groups,rows,aux,usedM,cap,free,minRows,ID_M,agcp:agcp(t),soc:t.prS+2*t.prD+3*t.prT};
}
function tbNomenclature(t,B){
  const L=[];const cnt=(arr,key)=>arr.reduce((m,x)=>{const k=key(x);m[k]=(m[k]||0)+1;return m;},{});
  L.push({name:`Coffret ${B.rows.length} rangées × 13 modules (porte, bornier de terre)`,qty:1,u:"u"});
  Object.entries(cnt(B.groups,g=>`Interrupteur différentiel 30 mA ${g.cal} A type ${g.label}${t.phase==="tri"?" tétrapolaire":""}`)).forEach(([n,q])=>L.push({name:n,qty:q,u:"u"}));
  Object.entries(cnt(B.circ,c=>`Disjoncteur divisionnaire ${c.pole||"1P+N"} ${c.cal} A courbe C`)).sort((a,b)=>parseInt(a[0].match(/(\d+) A/)[1])-parseInt(b[0].match(/(\d+) A/)[1])).forEach(([n,q])=>L.push({name:n,qty:q,u:"u"}));
  L.push({name:"Peigne d'alimentation horizontal (barre de pontage) — 1 par rangée équipée",qty:B.rows.filter(r=>r.length).length,u:"u"});
  if(B.groups.length>1)L.push({name:"Répartiteur / bornier de distribution phase-neutre en tête de tableau",qty:1,u:"u"});
  L.push({name:"Liaison verticale entre rangées (peigne vertical ou fils de section adaptée au calibre des ID)",qty:1,u:"lot"});
  L.push({name:`Câble de liaison disjoncteur d'abonné → tableau (${liaisonSec(t)} mm² cuivre)`,qty:"",u:"m"});
  if(t.paraf==="oui"){L.push({name:"Parafoudre type 2",qty:1,u:"u"},{name:"Disjoncteur de déconnexion du parafoudre",qty:1,u:"u"},{name:"Parafoudre réseau de communication (ligne téléphone / box), obligatoire avec un parafoudre électrique",qty:1,u:"u"});}
  if(t.ce>0&&t.hc==="oui")L.push({name:"Contacteur jour/nuit 20 A",qty:t.ce,u:"u"});
  if(t.tele>0)L.push({name:"Télérupteur modulaire",qty:t.tele,u:"u"});
  if(t.delest==="oui")L.push({name:"Délesteur / gestionnaire d'énergie",qty:1,u:"u"});
  if(t.pcmod!=="coffret")L.push({name:"Prise de courant modulaire 2P+T 16 A (2,5 modules) — GTL, circuit dédié",qty:2,u:"u"});
  if(t.com==="oui")L.push({name:"Coffret de communication Grade 2TV (minimum en neuf) dans la GTL, avec bornier de terre"+(t.pcmod==="coffret"?" et 2 prises 2P+T 16 A intégrées":""),qty:1,u:"u"});
  if(t.rj>0)L.push({name:"Prise RJ45 catégorie 6 (Grade 2TV), chacune à côté d'une prise de courant",qty:t.rj,u:"u"});
  L.push({name:"Obturateurs (modules libres)",qty:B.free,u:"module"});
  L.push({name:"Bandeau / étiquettes de repérage + schéma du tableau",qty:1,u:"lot"});
  return L;
}

/* ---------- minimums NF C 15-100 par pièce (prises + points lumineux, hors chauffage) ---------- */
function tbRoomType(n){const s=norm(String(n||""));
 if(/sejour|salon|living|salle a manger/.test(s))return "sejour";if(/cuisine/.test(s))return "cuisine";if(/chambre/.test(s))return "chambre";
 if(/bain|douche|salle d.eau|sdb/.test(s))return "sdb";if(/wc|toilette/.test(s))return "wc";if(/entree|couloir|degagement|circulation|palier/.test(s))return "entree";
 if(/bureau/.test(s))return "bureau";if(/garage|atelier/.test(s))return "garage";if(/cellier|buanderie/.test(s))return "cellier";return "autre";}
/* séjour : 5 socles jusqu'à 28 m², 7 au-delà, + 2 près des RJ45 ; 2 RJ45 · chambre et bureau : 1 RJ45 · chambre 3 · cuisine 6 dont 4 au-dessus du plan de travail (3 si < 4 m²) · salle d'eau 1 · circulation 1 · autres pièces > 4 m² 1 (bureau 3) · 1 point de centre (DCL) par pièce */
function tbNorm(r){const t=r.type||tbRoomType(r.n),a=+r.area||0;
 const m={sejour:{ecl:1,prS:(a>28?7:5)+2,pt:0,rj:2},cuisine:a<4?{ecl:1,prS:0,pt:3}:{ecl:1,prS:2,pt:4},chambre:{ecl:1,prS:3,pt:0,rj:1},bureau:{ecl:1,prS:3,pt:0,rj:1},
  sdb:{ecl:1,prS:1,pt:0},wc:{ecl:1,prS:0,pt:0},entree:{ecl:1,prS:a>4?1:0,pt:0},garage:{ecl:1,prS:1,pt:0},cellier:{ecl:1,prS:a>4?1:0,pt:0},autre:{ecl:1,prS:a>4?1:0,pt:0}}[t];
 m.rj=m.rj||0;return m;}
const tbSoc=r=>(+r.prS||0)+2*(+r.prD||0)+3*(+r.prT||0);
function tbNormCheck(r){const m=tbNorm(r),out=[];if((+r.ecl||0)<m.ecl)out.push(`${m.ecl} PL`);if(tbSoc(r)+(+r.pt||0)<m.prS+m.pt)out.push(`${m.prS+m.pt} PC`);if((+r.pt||0)<m.pt)out.push(`${m.pt} plan de travail`);if((+r.rj||0)<m.rj)out.push(`${m.rj} RJ45`);return out;}
function tbApplyNorm(R){return R.map(r=>{const m=tbNorm(r);return {...r,type:r.type||tbRoomType(r.n),ecl:m.ecl,prS:m.prS,prD:0,prT:0,pt:m.pt,rj:m.rj};});}

/* ---------- plan 3D simple des pièces ---------- */
let TBP=null;
function tbpDispose(){if(TBP){cancelAnimationFrame(TBP.raf);TBP.ro&&TBP.ro.disconnect();TBP.renderer.dispose();TBP=null;}}
/* ---------- maquette des pièces (3D) + plan 2D ---------- */
function tbpLayout(R){
 const items=R.map((r,i)=>({r,i,a:Math.max(2,+r.area||8)})).sort((p,q)=>q.a-p.a);
 const A=items.reduce((s,o)=>s+o.a,0),D=Math.sqrt(A/1.6),W=A/D,out=[];
 const split=(list,x,z,w,d)=>{
  if(list.length===1){out.push({r:list[0].r,x,z,w,d});return;}
  const tot=list.reduce((s,o)=>s+o.a,0);let acc=0,k=0;
  for(;k<list.length-1;k++){if(acc+list[k].a/2>=tot/2&&k>0)break;acc+=list[k].a;}
  const A1=list.slice(0,k),A2=list.slice(k),f=A1.reduce((s,o)=>s+o.a,0)/tot;
  if(w>=d){split(A1,x,z,w*f,d);split(A2,x+w*f,z,w*(1-f),d);}else{split(A1,x,z,w,d*f);split(A2,x,z+d*f,w,d*(1-f));}
 };
 if(items.length)split(items,0,0,W,D);
 /* une porte par pièce, sur la plus longue cloison intérieure */
 const doors=[],eq=(a,b)=>Math.abs(a-b)<1e-6;
 out.forEach(o=>{
  const sides=[["z",o.z,o.x,o.x+o.w],["z",o.z+o.d,o.x,o.x+o.w],["x",o.x,o.z,o.z+o.d],["x",o.x+o.w,o.z,o.z+o.d]]
   .filter(([ax,v])=>!(ax==="z"?(eq(v,0)||eq(v,D)):(eq(v,0)||eq(v,W))));
  sides.sort((p,q)=>(q[3]-q[2])-(p[3]-p[2]));
  const s=sides[0];if(s&&s[3]-s[2]>1.1){o.door={ax:s[0],v:s[1],c:(s[2]+s[3])/2};doors.push(o.door);}
  else{const v=eq(o.z,0)?o.z:o.z+o.d;o.door={ax:"z",v,c:o.x+o.w/2,ext:true};doors.push(o.door);}
 });
 return {out,W,Dz:D,doors};
}
/* segments de mur d'une pièce, percés aux portes (les siennes et celles des voisines) */
function tbpWalls(o,doors){
 const G=0.45,eq=(a,b)=>Math.abs(a-b)<1e-6,segs=[];
 [["z",o.z,o.x,o.x+o.w],["z",o.z+o.d,o.x,o.x+o.w],["x",o.x,o.z,o.z+o.d],["x",o.x+o.w,o.z,o.z+o.d]].forEach(([ax,v,a,b])=>{
  let parts=[[a,b]];doors.filter(dr=>dr.ax===ax&&eq(dr.v,v)&&dr.c>a&&dr.c<b).forEach(dr=>{parts=parts.flatMap(([p,q])=>dr.c-G>p&&dr.c+G<q?[[p,dr.c-G],[dr.c+G,q]]:[[p,q]]);});
  parts.forEach(([p,q])=>segs.push({ax,v,a:p,b:q}));
 });return segs;
}
/* équipements : positions communes 2D / 3D (prises le long des murs, hors porte) */
function tbpItems(o){
 const r=o.r,nL=+r.ecl||0,nP=+r.pt||0,dr=o.door,items=[];
 const cols=Math.ceil(Math.sqrt(nL*o.w/o.d))||1,rows=Math.ceil(nL/cols)||1;
 for(let i=0;i<nL;i++){const c=i%cols,l=Math.floor(i/cols);items.push({k:"pl",x:o.x+o.w*(c+0.5)/cols,z:o.z+0.25*o.d+0.6*o.d*(l+0.5)/rows});}
 const kitchen=nP>0;
 const socks=[];for(let i=0;i<(+r.prS||0);i++)socks.push(1);for(let i=0;i<(+r.prD||0);i++)socks.push(2);for(let i=0;i<(+r.prT||0);i++)socks.push(3);
 const sides=[[o.x,o.z,1,0,o.w,"z",o.z,0],[o.x+o.w,o.z,0,1,o.d,"x",o.x+o.w,-Math.PI/2],[o.x+o.w,o.z+o.d,-1,0,o.w,"z",o.z+o.d,Math.PI],[o.x,o.z+o.d,0,-1,o.d,"x",o.x,Math.PI/2]];
 const usable=sides.map((s,si)=>({s,si,len:s[4]})).filter(u=>!(kitchen&&u.si===2));
 const per=usable.reduce((t,u)=>t+u.len,0),n=socks.length,M=0.3;
 socks.forEach((k,i)=>{let t=per*(i+0.5)/n;let u=usable[0];for(const uu of usable){if(t<=uu.len){u=uu;break;}t-=uu.len;}
  const[x0,z0,dx,dz,len,ax,v,ry]=u.s;t=Math.min(len-M,Math.max(M,t));let px=x0+dx*t,pz=z0+dz*t;
  if(dr&&dr.ax===ax&&Math.abs(dr.v-v)<1e-6){const c=ax==="z"?px:pz;if(Math.abs(c-dr.c)<0.65){const sh=(c>=dr.c?1:-1)*(0.7-Math.abs(c-dr.c));if(ax==="z")px+=sh;else pz+=sh;}}
  const nx=-dz,nz=dx;items.push({k:"pc",n:k,x:px+nx*0.12,z:pz+nz*0.12,wx:px,wz:pz,ry,nx,nz});});
 const nR=+r.rj||0;if(nR&&usable.length){const[x0,z0,dx,dz,len]=usable[usable.length-1].s;for(let i=0;i<nR;i++){const t=Math.min(len-0.3,0.55+i*0.3),px=x0+dx*t,pz=z0+dz*t,nx=-dz,nz=dx;items.push({k:"rj",x:px+nx*0.12,z:pz+nz*0.12,wx:px,wz:pz,nx,nz});}}
 if(kitchen){const[x0,z0]=sides[2];const L=Math.min(o.w-0.6,Math.max(1.8,nP*0.7));items.push({k:"ct",x:x0-o.w/2,z:z0-0.3,w:L});
  for(let i=0;i<nP;i++)items.push({k:"pt",x:x0-o.w/2-L/2+L*(i+0.5)/nP,z:z0-0.04});}
 return items;
}
const TBP_FLOOR={sejour:"#d8b48c",chambre:"#cfa983",bureau:"#d3b08a",entree:"#c9b9a3",cuisine:"#e8dccb",sdb:"#cfe4e8",wc:"#d7e3e6",garage:"#bfbfb8",cellier:"#d4cfc2",autre:"#dcd8d0"};
function tbPlan3D(t){
 tbpDispose();const box=$("tbp3d");if(!box)return;const msg=box.querySelector(".qhint");if(msg)msg.remove();
 const W0=box.clientWidth||900,H0=box.clientHeight||440;
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(W0,H0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputEncoding=THREE.sRGBEncoding;box.appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(state.dark?"#2a3240":"#dfe6dc").convertSRGBToLinear();
 const cam=new THREE.PerspectiveCamera(38,W0/H0,0.1,200);const ctl=new THREE.OrbitControls(cam,renderer.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*0.47;
 const col=c=>new THREE.Color(c).convertSRGBToLinear();
 scene.add(new THREE.HemisphereLight(col("#ffffff"),col("#b9b2a6"),0.75));
 const L=tbpLayout(t.rooms),cx=L.W/2,cz=L.Dz/2,span=Math.max(L.W,L.Dz);
 const sun=new THREE.DirectionalLight(0xffffff,0.75);sun.position.set(cx-span*0.6,span*1.4,cz-span*0.9);sun.target.position.set(cx,0,cz);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-span;sc.right=span;sc.top=span;sc.bottom=-span;sc.far=span*4;scene.add(sun,sun.target);
 const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:col(c),roughness:0.85,metalness:0,...o});
 /* terrain + dalle */
 scene.fog=new THREE.Fog(scene.background,span*2.2,span*5);const g=new THREE.Mesh(new THREE.PlaneGeometry(span*14,span*14),mat(state.dark?"#2a3240":"#dfe6dc"));g.rotation.x=-Math.PI/2;g.position.set(cx,-0.13,cz);g.receiveShadow=true;scene.add(g);
 const slab=new THREE.Mesh(new THREE.BoxGeometry(L.W+0.5,0.12,L.Dz+0.5),mat("#c9ccd2"));slab.position.set(cx,-0.06,cz);slab.receiveShadow=true;scene.add(slab);
 const H=1.15,Ti=0.1,Te=0.22,wallM=mat("#f7f5f0"),capM=mat("#3a3f47"),floors=[];
 const eq=(a,b)=>Math.abs(a-b)<1e-6;
 const addWall=(s)=>{const ext=s.ax==="z"?(eq(s.v,0)||eq(s.v,L.Dz)):(eq(s.v,0)||eq(s.v,L.W)),T=ext?Te:Ti,len=s.b-s.a;if(len<0.02)return;
  const geo=s.ax==="z"?new THREE.BoxGeometry(len+(ext?T:0),H,T):new THREE.BoxGeometry(T,H,len+(ext?T:0));
  const m=new THREE.Mesh(geo,wallM);const off=ext?(s.ax==="z"?(eq(s.v,0)?-T/2:T/2):(eq(s.v,0)?-T/2:T/2)):0;
  if(s.ax==="z")m.position.set((s.a+s.b)/2,H/2,s.v+off);else m.position.set(s.v+off,H/2,(s.a+s.b)/2);m.castShadow=true;m.receiveShadow=true;scene.add(m);
  const cap=new THREE.Mesh(s.ax==="z"?new THREE.BoxGeometry(len+(ext?T:0),0.02,T+0.005):new THREE.BoxGeometry(T+0.005,0.02,len+(ext?T:0)),capM);cap.position.copy(m.position);cap.position.y=H+0.01;scene.add(cap);};
 const seen=new Set();
 L.out.forEach(o=>{
  const r=o.r,ty=r.type||tbRoomType(r.n),bad=tbNormCheck(r).length>0;
  const f=new THREE.Mesh(new THREE.BoxGeometry(o.w,0.03,o.d),mat(TBP_FLOOR[ty]||TBP_FLOOR.autre));f.position.set(o.x+o.w/2,0.015,o.z+o.d/2);f.receiveShadow=true;f.userData.room=r;scene.add(f);floors.push(f);
  if(bad){const fr=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(o.w-0.25,0.001,o.d-0.25)),new THREE.LineBasicMaterial({color:0xdc2626}));fr.position.set(o.x+o.w/2,0.04,o.z+o.d/2);scene.add(fr);}
  tbpWalls(o,L.doors).forEach(s=>{const key=[s.ax,s.v.toFixed(3),s.a.toFixed(3),s.b.toFixed(3)].join();if(seen.has(key))return;seen.add(key);addWall(s);});
  tbpItems(o).forEach(it=>{
   if(it.k==="pl"){const b=new THREE.Mesh(new THREE.SphereGeometry(0.11,20,14),new THREE.MeshBasicMaterial({color:0xffc400,toneMapped:false}));b.position.set(it.x,1.75,it.z);scene.add(b);
    const halo=new THREE.Mesh(new THREE.CircleGeometry(0.75,32),new THREE.MeshBasicMaterial({color:0xffd54f,transparent:true,opacity:0.35,depthWrite:false}));halo.rotation.x=-Math.PI/2;halo.position.set(it.x,0.035,it.z);scene.add(halo);
    const st=new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,0.5,6),new THREE.MeshBasicMaterial({color:0x8a8f98}));st.position.set(it.x,2.0,it.z);scene.add(st);}
   else if(it.k==="pc"||it.k==="pt"){const n=it.n||1,grp=new THREE.Group();const plate=new THREE.Mesh(new THREE.BoxGeometry(0.17*n+0.06,0.22,0.04),mat("#ffffff"));grp.add(plate);
    for(let j=0;j<n;j++){const face=new THREE.Mesh(new THREE.CircleGeometry(0.065,20),new THREE.MeshBasicMaterial({color:it.k==="pt"?0xff6d00:0x2979ff,toneMapped:false}));face.position.set((j-(n-1)/2)*0.17,0,0.022);grp.add(face);}
    const wx=it.k==="pt"?it.x:it.wx,wz=it.k==="pt"?it.z:it.wz,nx=it.k==="pt"?0:it.nx,nz=it.k==="pt"?-1:it.nz;
    grp.position.set(wx+nx*(Ti/2+0.02),it.k==="pt"?1.1:0.3,wz+nz*(Ti/2+0.02));grp.lookAt(grp.position.x+nx,grp.position.y,grp.position.z+nz);scene.add(grp);}
   else if(it.k==="rj"){const g=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.12,0.04),new THREE.MeshBasicMaterial({color:0x00a05a,toneMapped:false}));g.position.set(it.wx+it.nx*(Ti/2+0.02),0.3,it.wz+it.nz*(Ti/2+0.02));g.lookAt(g.position.x+it.nx,g.position.y,g.position.z+it.nz);scene.add(g);}
   else if(it.k==="ct"){const c=new THREE.Mesh(new THREE.BoxGeometry(it.w,0.88,0.6),mat("#eceff3"));c.position.set(it.x,0.44,it.z);c.castShadow=true;scene.add(c);const top=new THREE.Mesh(new THREE.BoxGeometry(it.w+0.02,0.04,0.62),mat("#5b4636"));top.position.set(it.x,0.9,it.z);scene.add(top);}
  });
  /* porte : seuil */
  const dr=o.door;if(dr){const th=new THREE.Mesh(dr.ax==="z"?new THREE.BoxGeometry(0.9,0.012,0.12):new THREE.BoxGeometry(0.12,0.012,0.9),mat("#8d6e63"));th.position.set(dr.ax==="z"?dr.c:dr.v,0.036,dr.ax==="z"?dr.v:dr.c);scene.add(th);}
 });
 cam.position.set(cx-span*0.35,span*0.95+2,cz-span*0.95-1);ctl.target.set(cx,0.3,cz);
 /* clic sur une pièce : infos */
 const info=document.createElement("div");info.className="p3info";info.hidden=true;box.appendChild(info);
 const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let down=null;
 renderer.domElement.addEventListener("pointerdown",e=>{down=[e.clientX,e.clientY];});
 renderer.domElement.addEventListener("pointerup",e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rc=renderer.domElement.getBoundingClientRect();mv.set((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1);ray.setFromCamera(mv,cam);const h=ray.intersectObjects(floors)[0];
  if(!h){info.hidden=true;return;}const r=h.object.userData.room,m=tbNorm(r),miss=tbNormCheck(r);
  info.innerHTML=`<b>${esc(r.n)}</b> · ${+r.area||0} m²<br>${+r.ecl||0} point${(+r.ecl||0)>1?"s":""} lumineux · ${tbSoc(r)+(+r.pt||0)} prises${+r.pt?` (dont ${r.pt} plan de travail)`:""}<br>${miss.length?`<span style="color:#dc2626">Minimum NF C 15-100 : ${esc(miss.join(", "))}</span>`:`<span style="color:#059669">Conforme au minimum (${m.ecl} PL, ${m.prS+m.pt} PC)</span>`}`;info.hidden=false;});
 const tick=()=>{if(!renderer.domElement.isConnected){tbpDispose();return;}ctl.update();renderer.render(scene,cam);TBP.raf=requestAnimationFrame(tick);};
 TBP={renderer,raf:0};TBP.ro=new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();});TBP.ro.observe(box);tick();
}
/* plan 2D architectural */
function tbPlan2D(t){
 const L=tbpLayout(t.rooms),Wpx=860,S=Math.min((Wpx-80)/L.W,420/L.Dz),M=40,Hpx=L.Dz*S+2*M+30,X=x=>M+x*S,Z=z=>M+z*S;
 const eq=(a,b)=>Math.abs(a-b)<1e-6;let fl="",wl="",sy="",lb="",dd="";const seen=new Set();
 L.out.forEach(o=>{
  const r=o.r,ty=r.type||tbRoomType(r.n),miss=tbNormCheck(r);
  fl+=`<rect x="${X(o.x)}" y="${Z(o.z)}" width="${o.w*S}" height="${o.d*S}" fill="${TBP_FLOOR[ty]||TBP_FLOOR.autre}" fill-opacity=".45"/>`;
  if(miss.length)fl+=`<rect x="${X(o.x)+5}" y="${Z(o.z)+5}" width="${o.w*S-10}" height="${o.d*S-10}" fill="none" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="6 4" rx="3"/>`;
  tbpWalls(o,L.doors).forEach(s=>{const key=[s.ax,s.v.toFixed(3),s.a.toFixed(3),s.b.toFixed(3)].join();if(seen.has(key))return;seen.add(key);
   const ext=s.ax==="z"?(eq(s.v,0)||eq(s.v,L.Dz)):(eq(s.v,0)||eq(s.v,L.W)),sw=ext?7:3.5;
   wl+=s.ax==="z"?`<line x1="${X(s.a)}" y1="${Z(s.v)}" x2="${X(s.b)}" y2="${Z(s.v)}" stroke="#1f2937" stroke-width="${sw}" stroke-linecap="square"/>`:`<line x1="${X(s.v)}" y1="${Z(s.a)}" x2="${X(s.v)}" y2="${Z(s.b)}" stroke="#1f2937" stroke-width="${sw}" stroke-linecap="square"/>`;});
  const dr=o.door;if(dr){const R=0.85*S,cxp=dr.ax==="z"?X(dr.c-0.45):X(dr.v),czp=dr.ax==="z"?Z(dr.v):Z(dr.c-0.45);
   const into=dr.ax==="z"?(dr.v>o.z+o.d/2?-1:1):(dr.v>o.x+o.w/2?-1:1);
   dd+=dr.ax==="z"?`<path d="M${cxp} ${czp} L${cxp} ${czp+into*R} A${R} ${R} 0 0 ${into>0?0:1} ${cxp+R} ${czp}" fill="none" stroke="#6b7280" stroke-width="1"/>`:`<path d="M${cxp} ${czp} L${cxp+into*R} ${czp} A${R} ${R} 0 0 ${into>0?1:0} ${cxp} ${czp+R}" fill="none" stroke="#6b7280" stroke-width="1"/>`;}
  tbpItems(o).forEach(it=>{
   if(it.k==="pl")sy+=`<g transform="translate(${X(it.x)} ${Z(it.z)})"><circle r="7" fill="#ffc400" stroke="#111827" stroke-width="1.2"/><path d="M-4.9 -4.9L4.9 4.9M4.9 -4.9L-4.9 4.9" stroke="#111827" stroke-width="1.2"/></g>`;
   else if(it.k==="pc"||it.k==="pt"){const a=Math.atan2(it.k==="pt"?-1:it.nz,it.k==="pt"?0:it.nx)*180/Math.PI,c=it.k==="pt"?"#ff6d00":"#2979ff",px=X(it.k==="pt"?it.x:it.wx),pz=Z(it.k==="pt"?it.z:it.wz),n=it.n||1;
    sy+=`<g transform="translate(${px} ${pz}) rotate(${a})"><path d="M2 -7 A7 7 0 0 1 2 7 Z" fill="${c}" stroke="#111827" stroke-width="1"/>${n>1?`<text x="15" y="4" font-size="10" font-weight="700" fill="${c}" transform="rotate(${-a} 15 0)">×${n}</text>`:""}</g>`;}
   else if(it.k==="rj")sy+=`<g transform="translate(${X(it.wx+it.nx*0.12)} ${Z(it.wz+it.nz*0.12)})"><rect x="-6" y="-6" width="12" height="12" rx="2" fill="#00a05a" stroke="#111827" stroke-width="1"/><path d="M-3 -1h6v4h-6z" fill="#fff"/></g>`;
   else if(it.k==="ct")sy+=`<rect x="${X(it.x-it.w/2)}" y="${Z(it.z-0.3)}" width="${it.w*S}" height="${0.6*S}" fill="#eceff3" stroke="#6b7280" stroke-width="1"/>`;
  });
  const fs=Math.max(9,Math.min(13,o.w*S/9));
  lb+=`<g text-anchor="middle" font-family="Inter,system-ui,sans-serif"><text x="${X(o.x+o.w/2)}" y="${Z(o.z)+fs+12}" font-size="${fs}" font-weight="700" fill="#111827">${esc(r.n)}</text><text x="${X(o.x+o.w/2)}" y="${Z(o.z)+2*fs+14}" font-size="${fs-2}" fill="${miss.length?"#dc2626":"#4b5563"}">${+r.area||0} m² · ${+r.ecl||0} PL · ${tbSoc(r)+(+r.pt||0)} PC${+r.rj?` · ${+r.rj} RJ45`:""}</text></g>`;
 });
 const sb=Math.round(L.W*0.2)||1;
 return `<svg viewBox="0 0 ${Wpx} ${Hpx}" role="img" aria-label="Plan 2D des pièces avec points lumineux et prises" style="width:100%;height:auto;display:block;background:#fff;border-radius:12px">${fl}${dd}${wl}${sy}${lb}
 <g transform="translate(${M} ${Hpx-18})" font-size="11" fill="#4b5563"><line x1="0" y1="0" x2="${sb*S}" y2="0" stroke="#111827" stroke-width="2"/><line x1="0" y1="-4" x2="0" y2="4" stroke="#111827"/><line x1="${sb*S}" y1="-4" x2="${sb*S}" y2="4" stroke="#111827"/><text x="${sb*S+8}" y="4">${sb} m</text></g></svg>`;
}
function tbPlanCard(t){
 const bad=t.rooms.filter(r=>tbNormCheck(r).length).length,v=state.tbpv==="2d"?"2d":"3d";
 return `<section class="card" id="tbp3"><div class="cardhead"><h2 class="cardtitle">Maquette et plan des pièces</h2><div class="seg" role="group" aria-label="Vue"><button type="button" data-tbpv="3d" aria-pressed="${v==="3d"}">Maquette 3D</button><button type="button" data-tbpv="2d" aria-pressed="${v==="2d"}">Plan 2D</button></div></div>
 <p class="qhint" style="margin:0"><i class="lgd" style="background:#ffc400"></i>Point lumineux (PL) <i class="lgd" style="background:#2979ff"></i>Prise (PC) <i class="lgd" style="background:#ff6d00"></i>Plan de travail <i class="lgd" style="background:#00a05a;border-radius:2px"></i>RJ45 · ${bad?`<b style="color:var(--danger)">${bad} pièce${bad>1?"s":""} sous le minimum (contour rouge)</b>`:`<b style="color:var(--ok)">toutes les pièces au minimum NF C 15-100</b>`} · ${v==="3d"?"glisser pour tourner, clic sur une pièce pour le détail":"vue de dessus, échelle en bas"}</p>
 ${v==="3d"?`<div class="tb3d tbp" id="tbp3d"><p class="qhint" style="margin:auto">Chargement de la maquette…</p></div>`:`<div class="tbuni">${tbPlan2D(t)}</div>`}</section>`;
}

/* ---------- saisie pièce par pièce (points lumineux, prises) ---------- */
function tbRoomsFromHouse(){
 try{const M=p3Model(p3H());return M.rooms.map(r=>{const E=M.els.filter(e=>e.room===r.name&&!e.hide),L=E.filter(e=>e.t==="light").length,S=E.filter(e=>e.t==="sock").length;
  return {n:r.name,type:r.type,area:Math.round(r.area)};}).map(r=>tbApplyNorm([r])[0]);}
 catch(e){return [["Séjour",30,2,5],["Cuisine",12,1,1,6],["Chambre 1",12,1,3],["Chambre 2",11,1,3],["Salle de bain",6,1,1],["WC",2,1,0],["Entrée / couloir",8,1,1]].map(([n,area])=>tbApplyNorm([{n,area}])[0]);}
}
const TBR_COLS=[["area","m²"],["ecl","Points lumineux"],["prS","Prises simples"],["prD","Doubles"],["prT","Triples"],["pt","Plan de travail"],["rj","RJ45"]];
function tbRoomTotals(R){const z={area:0,ecl:0,prS:0,prD:0,prT:0,pt:0,rj:0};R.forEach(r=>TBR_COLS.forEach(([k])=>z[k]+=+r[k]||0));return z;}
function tbRoomsCard(t){
 const R=t.rooms,T=tbRoomTotals(R),soc=T.prS+2*T.prD+3*T.prT;
 return `<section class="card" id="tbrooms"><div class="cardhead"><h2 class="cardtitle">Pièces du logement</h2><div class="headact"><button type="button" class="ghost sm" data-tbrnorm="1">Mettre aux minimums NF C 15-100</button><button type="button" class="ghost sm" data-tbrsync="1">Reprendre les pièces du Schéma 3D</button><button type="button" class="ghost sm" data-tbradd="1">+ Ajouter une pièce</button></div></div>
 <div style="overflow-x:auto"><table class="rtable tbrt"><thead><tr><th>Pièce</th>${TBR_COLS.map(([,l])=>`<th class="num">${l}</th>`).join("")}<th>NF C 15-100</th><th></th></tr></thead>
 <tbody>${R.map((r,i)=>`<tr><td><input type="text" id="tbr-${i}-n" data-tbr="${i}:n" value="${esc(r.n)}" aria-label="Nom de la pièce"></td>${TBR_COLS.map(([k,l])=>`<td class="num"><input type="number" min="0" step="1" id="tbr-${i}-${k}" data-tbr="${i}:${k}" value="${+r[k]||0}" aria-label="${l} — ${esc(r.n)}"></td>`).join("")}<td>${(c=>c.length?`<span class="nfbad">min. ${esc(c.join(" · "))}</span>`:`<span class="nfok">✓ conforme</span>`)(tbNormCheck(r))}</td><td><button type="button" class="iconbtn" data-tbrdel="${i}" aria-label="Supprimer ${esc(r.n)}">${I("x")}</button></td></tr>`).join("")}</tbody>
 <tfoot><tr class="tot"><td>Total · ${R.length} pièce${R.length>1?"s":""}</td>${TBR_COLS.map(([k])=>`<td class="num">${T[k]}</td>`).join("")}<td></td><td></td></tr></tfoot></table></div>
 <p class="qhint" style="margin:0">Ces totaux alimentent le calcul du tableau : ${T.ecl} points lumineux, ${soc} socles de prises (double = 2, triple = 3), ${T.pt} prises de plan de travail, ${T.rj} prises RJ45${T.area?`, ${T.area} m²`:""}.</p></section>`;
}
/* ---------- tableau en 3D ---------- */
let TBR=null;
function tbDispose(){if(TBR){cancelAnimationFrame(TBR.raf);TBR.ro&&TBR.ro.disconnect();TBR.renderer.dispose();TBR=null;}}
function tbModInfo(B,ri,mi){
 const row=B.rows[ri],x=row&&row[mi];if(!x)return null;const g=B.groups[ri];
 if(x.k==="id"&&g)return {t:`Interrupteur différentiel ${g.cal} A · 30 mA · type ${g.label}`,s:`Protège ${g.circuits.length} circuit${g.circuits.length>1?"s":""} · règle de l'aval : ${g.aval.toLocaleString("fr-FR")} A`};
 if(x.k==="cb"&&g){const c=g.circuits[row.slice(0,mi).filter(y=>y.k==="cb").length];if(c)return {t:`${c.lab} — disjoncteur ${c.cal} A courbe C`,s:`Câble ${c.sec} mm² · sous ID ${g.cal} A type ${g.label}`};}
 return {t:`${x.lab} ${x.sub}`.trim(),s:"Auxiliaire du tableau"};
}
function tb3D(B,t){
 tbDispose();const box=$("tb3d");if(!box)return;const msg=box.querySelector(".qhint");if(msg)msg.remove();
 const W0=box.clientWidth||700,H0=box.clientHeight||460;
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(W0,H0);renderer.outputEncoding=THREE.sRGBEncoding;box.appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(state.dark?"#1b2029":"#eef0f4");
 const cam=new THREE.PerspectiveCamera(36,W0/H0,0.05,100);
 const ctl=new THREE.OrbitControls(cam,renderer.domElement);ctl.enableDamping=true;
 scene.add(new THREE.HemisphereLight("#ffffff","#b7bcc8",0.85));const dl=new THREE.DirectionalLight("#ffffff",0.6);dl.position.set(2,4,6);scene.add(dl);
 const mW=0.18,N=13,rowH=1.2,nR=B.rows.length,W=N*mW+0.7,H=nR*rowH+0.7,D=0.42;
 const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.6},o));
 const bx=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;};
 /* coffret : fond, côtés, haut, bas */
 bx(W,H,0.03,0,0,-D/2,std("#c5cbd4"));
 [[-W/2,0],[W/2,0]].forEach(([x])=>bx(0.04,H,D,x,0,0,std("#e9e9e6")));
 [H/2,-H/2].forEach(y=>bx(W,0.04,D,0,y,0,std("#e9e9e6")));
 /* porte fumée ouverte */
 const pv=new THREE.Group();pv.position.set(-W/2,0,D/2);scene.add(pv);
 const door=new THREE.Mesh(new THREE.BoxGeometry(W,H,0.02),std("#8fa3b8",{transparent:true,opacity:0.14,roughness:0.1}));door.position.set(W/2,0,0);pv.add(door);pv.rotation.y=-1.9;
 const typeCol={A:"#7c3aed",AC:"#2563eb",F:"#0d9488",B:"#ea580c"};
 const tex=(w,h,draw)=>{const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;return tx;};
 const pick=[];
 B.rows.forEach((row,ri)=>{
  const y=H/2-0.35-rowH/2-ri*rowH;
  bx(N*mW+0.12,0.035,0.02,0,y,-D/2+0.03,std("#b9bec6",{metalness:0.6,roughness:0.35}));
  /* bandeau de repérage au-dessus de la rangée */
  const band=tex(N*80,56,(k,w,h)=>{k.fillStyle="#fff";k.fillRect(0,0,w,h);k.strokeStyle="#cfd3da";k.strokeRect(0.5,0.5,w-1,h-1);let x=0;row.forEach(m=>{const ww=m.m*80;k.strokeStyle="#e3e5ea";k.beginPath();k.moveTo(x+ww,4);k.lineTo(x+ww,h-4);k.stroke();k.fillStyle="#1f2937";k.font="600 17px Inter,sans-serif";k.textAlign="center";const lab=m.k==="cb"?(m.full||m.sub):m.k==="id"?`ID ${m.lab.replace("ID ","")}`:m.lab;const s=lab.length>m.m*9?lab.slice(0,m.m*9-1)+"…":lab;k.fillText(s,x+ww/2,34);x+=ww;});});
  const bm=bx(N*mW,0.12,0.005,0,y+0.56,-D/2+0.33,new THREE.MeshBasicMaterial({map:band}));bm.material.map.encoding=THREE.sRGBEncoding;
  let x=-N*mW/2,used=0;
  row.forEach((m,mi)=>{
   const w=m.m*mW-0.008,cx=x+m.m*mW/2;x+=m.m*mW;used+=m.m;
   const isId=m.k==="id",col=isId?typeCol[m.type]||"#2563eb":"#f7f7f5";
   const body=bx(w,0.82,0.26,cx,y,-D/2+0.16,std("#fbfbfa"));
   const edge=new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry),new THREE.LineBasicMaterial({color:"#9aa1ad"}));edge.position.copy(body.position);scene.add(edge);
   const nose=bx(w,0.42,0.06,cx,y,-D/2+0.32,[std(col),std(col),std(col),std(col),new THREE.MeshStandardMaterial({map:tex(Math.round(m.m*64),150,(k,ww,hh)=>{k.fillStyle=isId?col:"#fafaf8";k.fillRect(0,0,ww,hh);k.fillStyle=isId?"#fff":"#111827";k.textAlign="center";k.font=`700 ${isId?22:20}px Inter,sans-serif`;k.fillText(m.lab.replace("ID ",""),ww/2,32);k.font="600 13px Inter,sans-serif";k.fillText(isId?"30 mA "+m.type:m.k==="aux"?m.sub:"C",ww/2,52);}),roughness:0.5}),std(col)]);
   /* manette */
   bx(Math.min(0.07,w*0.4),0.12,0.07,cx,y+0.04,-D/2+0.37,std(isId?"#1f3a8a":"#1f2937"));
   if(isId)bx(0.05,0.05,0.03,cx+w*0.28,y-0.13,-D/2+0.36,std("#facc15"));
   [body,nose].forEach(o=>{o.userData={ri,mi};pick.push(o);});
  });
  /* obturateurs sur les modules libres */
  if(used<N){const w=(N-used)*mW;bx(w-0.008,0.42,0.02,x+w/2,y,-D/2+0.3,std("#ffffff"));}
  /* peigne d'alimentation */
  const pw=row.filter(m=>m.k==="cb"||m.k==="id").reduce((s,m)=>s+m.m,0)*mW;if(pw)bx(pw,0.03,0.05,-N*mW/2+pw/2,y+0.43,-D/2+0.17,std("#9a6b3d",{metalness:0.4}));
 });
 {const dd=Math.max(H+0.6,(W+0.6)/(W0/H0))/(2*Math.tan(18*Math.PI/180))*0.96;cam.position.set(dd*0.22,dd*0.06,dd);}ctl.target.set(0,0,0);
 const ray=new THREE.Raycaster(),v=new THREE.Vector2();let dn=null;
 renderer.domElement.addEventListener("pointerdown",e=>dn=[e.clientX,e.clientY]);
 renderer.domElement.addEventListener("pointerup",e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>5)return;const b=renderer.domElement.getBoundingClientRect();v.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(v,cam);const h=ray.intersectObjects(pick,false)[0],inf=$("tbinfo");if(!inf)return;if(!h){inf.hidden=true;return;}const o=tbModInfo(B,h.object.userData.ri,h.object.userData.mi);inf.innerHTML=`<b>${esc(o.t)}</b><small>${esc(o.s)}</small>`;inf.hidden=false;});
 const tick=()=>{if(!renderer.domElement.isConnected){tbDispose();return;}ctl.update();renderer.render(scene,cam);TBR.raf=requestAnimationFrame(tick);};
 TBR={renderer,raf:0};TBR.ro=new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();});TBR.ro.observe(box);
 tick();
}
/* ---------- schéma unifilaire 2D ---------- */
function tbUnifilaire(B,t){
 const cw=56,top=24,busY=150,idY=180,gbY=270,cbY=300,endY=372,par=t.paraf==="oui";
 const cols=B.groups.reduce((s,g)=>s+g.circuits.length,0)+(par?1:0);
 const W=Math.max(520,70+cols*cw+B.groups.length*18+30),Hh=560;
 const tc={A:"#7c3aed",AC:"#2563eb",F:"#0d9488",B:"#ea580c"};
 let s="",x=60;
 const brk=(cx,y,lab)=>`<line x1="${cx}" y1="${y}" x2="${cx}" y2="${y+8}" class="w"/><line x1="${cx}" y1="${y+8}" x2="${cx+10}" y2="${y+30}" class="w"/><path d="M${cx-4} ${y+4}l8 8m0-8-8 8" class="w"/><line x1="${cx}" y1="${y+34}" x2="${cx}" y2="${y+44}" class="w"/><text x="${cx+13}" y="${y+22}" class="cal">${lab}</text>`;
 const xs=[];
 if(par){const cx=x+cw/2;xs.push(cx);s+=`<line x1="${cx}" y1="${busY}" x2="${cx}" y2="${cbY}" class="w"/>${brk(cx,cbY,"")}<rect x="${cx-14}" y="${cbY+50}" width="28" height="34" class="box"/><path d="M${cx-6} ${cbY+58}l12 0-12 18h12" class="w"/><line x1="${cx}" y1="${cbY+84}" x2="${cx}" y2="${cbY+100}" class="w"/><path d="M${cx-12} ${cbY+100}h24M${cx-8} ${cbY+105}h16M${cx-4} ${cbY+110}h8" class="w"/><text transform="translate(${cx+4} ${cbY+124}) rotate(90)" class="cn">Parafoudre type 2</text>`;x+=cw+14;}
 B.groups.forEach(g=>{
  const gx0=x,gw=g.circuits.length*cw,gc=gx0+gw/2,col=tc[g.label]||"#2563eb";
  s+=`<line x1="${gc}" y1="${busY}" x2="${gc}" y2="${idY}" class="w"/><rect x="${gc-30}" y="${idY}" width="60" height="62" rx="4" class="box" style="stroke:${col}"/><circle cx="${gc}" cy="${idY+20}" r="9" fill="none" stroke="${col}" stroke-width="1.6"/><line x1="${gc}" y1="${idY}" x2="${gc}" y2="${idY+62}" class="w" style="stroke:${col};stroke-dasharray:3 2"/><text x="${gc}" y="${idY+44}" class="idt" style="fill:${col}">ID ${g.cal} A</text><text x="${gc}" y="${idY+56}" class="ids">30 mA · ${g.label}</text>`;
  s+=`<line x1="${gc}" y1="${idY+62}" x2="${gc}" y2="${gbY}" class="w"/><line x1="${gx0+cw/2}" y1="${gbY}" x2="${gx0+gw-cw/2}" y2="${gbY}" class="w b"/>`;
  g.circuits.forEach((c,i)=>{const cx=gx0+cw/2+i*cw;xs.push(cx);s+=`<line x1="${cx}" y1="${gbY}" x2="${cx}" y2="${cbY}" class="w"/>${brk(cx,cbY,c.cal+" A")}<line x1="${cx}" y1="${cbY+44}" x2="${cx}" y2="${endY}" class="w"/><circle cx="${cx}" cy="${endY+3}" r="3" class="term"/><text transform="translate(${cx+4} ${endY+14}) rotate(90)" class="cn">${esc(c.lab)}</text><text transform="translate(${cx-8} ${endY+14}) rotate(90)" class="cs">${c.sec} mm²</text>`;});
  x+=gw+18;
 });
 const bx0=Math.min(...xs),bx1=Math.max(...xs);
 s=`<text x="20" y="${top+12}" class="hd">Réseau Enedis</text><line x1="40" y1="${top+18}" x2="40" y2="${top+40}" class="w"/><rect x="18" y="${top+40}" width="44" height="54" rx="4" class="box"/><text x="40" y="${top+62}" class="idt">AGCP</text><text x="40" y="${top+76}" class="ids">${B.agcp} A</text><text x="40" y="${top+88}" class="ids">500 mA</text><line x1="40" y1="${top+94}" x2="40" y2="${busY}" class="w"/><text x="46" y="${busY-20}" class="ids" text-anchor="start">${liaisonSec(t)} mm²</text><line x1="40" y1="${busY}" x2="${bx1}" y2="${busY}" class="w b"/>`+s;
 s+=`<text x="${W-14}" y="${top+12}" class="hd" text-anchor="end">${t.kva} kVA ${t.phase==="tri"?"triphasé":"monophasé"} · ${B.circ.length} circuits · ${B.groups.length} différentiels</text>`;
 if(B.aux.length)s+=`<text x="${W-14}" y="${top+30}" class="ids" text-anchor="end">Auxiliaires : ${esc([...new Set(B.aux.map(a=>(a.lab+" "+a.sub).trim()))].join(", "))}</text>`;
 return `<svg viewBox="0 0 ${W} ${Hh}" class="unif" role="img" aria-label="Schéma unifilaire du tableau">${s}</svg>`;
}
function tbVizCard(B,t){
 const v=state.tbv==="2d"?"2d":"3d";
 return `<section class="card" id="tbviz"><div class="cardhead"><h2 class="cardtitle">Tableau en 3D et schéma 2D</h2><div class="seg" role="group" aria-label="Vue"><button type="button" data-tbv="3d" aria-pressed="${v==="3d"}">Tableau 3D</button><button type="button" data-tbv="2d" aria-pressed="${v==="2d"}">Schéma unifilaire 2D</button></div></div>
 ${v==="3d"?`<div class="tb3d" id="tb3d"><p class="qhint" style="margin:auto">Chargement du tableau en 3D…</p><div class="p3info" id="tbinfo" hidden></div></div><p class="qhint" style="margin:0">Glisser pour tourner · molette pour zoomer · clic sur un module pour son détail. Le bandeau de repérage reprend les circuits.</p>`:`<div class="tbuni">${tbUnifilaire(B,t)}</div><p class="qhint" style="margin:0">Schéma de principe : AGCP → différentiels 30 mA → disjoncteurs divisionnaires, avec calibres et sections.</p>`}</section>`;
}

function tbView(){
  const t=tbConf(), B=tbBuild(t), N=tbNomenclature(t,B);
  const num=(k,label,step=1,unit="")=>`<label class="qf" for="tb-${k}"><span>${label}</span><span class="nwrap"><input type="number" min="0" step="${step}" id="tb-${k}" data-tb="${k}" value="${t[k]}">${unit?`<em>${unit}</em>`:""}</span></label>`;
  const chips=(k,label,opts)=>`<div class="tbq"><span class="tbl">${label}</span><div class="chips">${opts.map(([v,l])=>`<button type="button" class="chip" data-tbset="${k}:${v}" aria-pressed="${String(t[k])===String(v)}">${l}</button>`).join("")}</div></div>`;
  const fromRooms=t.rooms&&t.rooms.length;
  const ro=(k,label,unit="")=>`<label class="qf"><span>${label}</span><span class="nwrap"><input type="number" value="${t[k]}" readonly tabindex="-1" class="ro" aria-label="${label}">${unit?`<em>${unit}</em>`:""}</span></label>`;
  const nf=(k,label,step=1,unit="")=>fromRooms?ro(k,label+" · total des pièces",unit):num(k,label,step,unit);
  const spec=(k,label)=>`<label class="spec1" for="tb-${k}"><span>${label}</span><input type="number" min="0" step="1" id="tb-${k}" data-tb="${k}" value="${t[k]}"></label>`;
  const kvaOpts=t.phase==="tri"?[[6,"6"],[9,"9"],[12,"12"],[15,"15"],[18,"18"],[24,"24"],[30,"30"],[36,"36"]]:[[6,"6"],[9,"9"],[12,"12"],[15,"15"],[18,"18"]];
  const typeCls={A:"tA",AC:"tAC",F:"tF",B:"tB"};
  const coffret=B.rows.map((r,i)=>{const u=r.reduce((s,x)=>s+x.m,0);return `<div class="crow"><span class="rnum">R${i+1}</span><div class="slots">${r.map(x=>`<div class="mod ${x.k}${x.k==="id"?" "+typeCls[x.type]:""}" style="flex:${x.m}" title="${esc(x.full||x.lab+" "+x.sub)}"><b>${esc(x.lab)}</b><small>${esc(x.sub)}</small></div>`).join("")}${u<13?`<div class="mod free" style="flex:${13-u}"><small>${13-u} libre${13-u>1?"s":""}</small></div>`:""}</div></div>`;}).join("");
  const rowsTable=B.groups.map((g,gi)=>g.circuits.map((c,ci)=>`<tr>${ci===0?`<td rowspan="${g.circuits.length}" class="idcell"><span class="idtag ${typeCls[g.label]}">ID ${g.cal} A · ${g.label}</span><small>aval ${g.aval.toLocaleString("fr-FR")} A</small></td>`:""}<td>${esc(c.lab)}</td><td class="num">${c.sec} mm²</td><td class="num">${c.cal} A</td></tr>`).join("")).join("");
  const warns=[];
  if(t.pacAA+t.pacAE>0) warns.push("PAC : calibre et section selon la notice (intensité maximale) ; type F recommandé par la norme 2024.");
  if(t.irve==="borne") warns.push("Borne au-delà de 3,7 kW : installateur qualifié IRVE ; différentiel dédié type B, ou type A / F si la borne intègre la détection 6 mA DC (notice).");
  if(t.phase==="tri") warns.push("Triphasé : répartir les circuits sur les 3 phases ; différentiels et disjoncteurs des circuits triphasés en 4 pôles.");
  if(B.rows.length>B.groups.length+(B.aux.length?1:0)) warns.push(`${B.rows.length} rangées conseillées pour ${t.surface} m² (repère courant : 2 rangées sous 35 m², 3 jusqu'à 100 m², 4 au-delà).`);
  const freePct=Math.round(B.free/B.cap*100);
  return `<div class="cphead"><button type="button" class="ghost sm" data-view="fiche">${I("back")}<span>Retour au conseil</span></button><div><h1>Créer un tableau électrique</h1><p class="qhint" style="margin:0">Coche les équipements et les quantités : le tableau se compose selon la NF C 15-100.</p></div><button type="button" class="ghost sm" data-tbreset="1" style="margin-left:auto">Réinitialiser</button></div>
  ${tbRoomsCard(t)}
  ${t.rooms.length?tbPlanCard(t):""}
  <div class="tbgrid">
   <div class="tbconf">
    <section class="card"><h2 class="cardtitle">Logement et alimentation</h2>
     <div class="qfields">${fromRooms&&tbRoomTotals(t.rooms).area>0?ro("surface","Surface du logement · total des pièces","m²"):num("surface","Surface du logement",5,"m²")}</div>
     ${chips("phase","Alimentation",[["mono","Monophasé"],["tri","Triphasé"]])}
     ${chips("kva","Abonnement (kVA)",kvaOpts)}
     ${chips("hc","Heures creuses (chauffe-eau)",[["oui","Oui"],["non","Non"]])}
     ${chips("paraf","Parafoudre",[["oui","Oui"],["non","Non"]])}
     ${chips("delest","Délestage",[["oui","Oui"],["non","Non"]])}
     ${chips("com","Coffret de communication (GTL)",[["oui","Oui"],["non","Non"]])}
     ${chips("pcmod","2 prises 2P+T 16 A de la GTL",[["tableau","Prises modulaires au tableau"],["coffret","Dans le coffret de communication"]])}
     <p class="qhint" style="margin:0">NF C 15-100 : au moins 2 prises 2P+T 16 A dans la GTL pour la box et les équipements de communication, sur un circuit dédié.</p>
    </section>
    <section class="card"><h2 class="cardtitle">Éclairage</h2>
     <div class="qfields">${nf("ecl","Points lumineux")}${num("tele","Télérupteurs")}</div>
     <p class="qhint" style="margin:0">8 points maximum par circuit ; au moins 2 circuits d'éclairage au-delà de 35 m².</p></section>
    <section class="card"><h2 class="cardtitle">Prises</h2>
     <div class="qfields">${nf("prS","Simples")}${nf("prD","Doubles")}${nf("prT","Triples")}${nf("cuisine","Prises plan de travail cuisine")}</div>
     ${chips("prSec","Section des circuits prises",[["25","2,5 mm² · 20 A (12 socles)"],["15","1,5 mm² · 16 A (8 socles)"]])}
     <p class="qhint" style="margin:0">${B.soc} socles hors cuisine (double = 2, triple = 3) ; cuisine : circuit dédié de 6 prises maximum.</p></section>
    <section class="card"><h2 class="cardtitle">Circuits spécialisés (nombre)</h2>
     <div class="specgrid">${spec("ll","Lave-linge")}${spec("lv","Lave-vaisselle")}${spec("sl","Sèche-linge")}${spec("four","Four")}${spec("plaque","Plaque de cuisson")}${spec("congel","Congélateur")}${spec("ce","Chauffe-eau")}${spec("vmc","VMC")}${spec("volets","Circuits volets roulants")}${spec("ext","Circuits extérieurs")}</div></section>
    <section class="card"><h2 class="cardtitle">Chauffage, climatisation, véhicule</h2>
     <div class="qfields">${num("chauf","Chauffage électrique (puissance totale)",100,"W")}${num("plancher","Plancher chauffant électrique",100,"W")}</div>
     <div class="qfields">${num("pacAA","PAC air/air (unités)")}${num("pacAAcal","Calibre PAC air/air",1,"A")}${num("pacAE","PAC air/eau")}${num("pacAEcal","Calibre PAC air/eau",1,"A")}</div>
     ${chips("irve","Recharge véhicule électrique",[["non","Aucune"],["prise","Prise renforcée 3,7 kW"],["borne","Borne 7,4 kW"]])}</section>
   </div>
   <div class="tbres">
    <section class="card">
     <div class="kpis"><div><b>${B.circ.length}</b><span>circuits</span></div><div><b>${B.groups.length}</b><span>différentiels</span></div><div><b>${B.rows.length}</b><span>rangées de 13</span></div><div class="${freePct>=20?"okk":"bad"}"><b>${freePct} %</b><span>réserve (${B.free} mod.)</span></div></div>
     <div class="coffret" aria-label="Schéma du coffret"><div class="crow head"><span class="rnum">AGCP</span><div class="agcp">Disjoncteur de branchement ${B.agcp} A (${t.kva} kVA ${t.phase==="tri"?"tri":"mono"}) → câble ${liaisonSec(t)} mm² → ${B.groups.length>1?"répartiteur → ":""}différentiels</div></div>${coffret}</div>
     <div class="legend"><span class="idtag tA">Type A</span><span class="idtag tAC">Type AC</span><span class="idtag tF">Type F</span><span class="idtag tB">Type B</span><span class="mod free mini">libre</span></div>
     ${warns.map(w=>`<div class="alert">${I("alert")}<span>${esc(w)}</span></div>`).join("")}
    </section>
    ${tbVizCard(B,t)}
    <section class="card"><h2 class="cardtitle">Circuits et différentiels</h2>
     <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Différentiel</th><th>Circuit</th><th class="num">Section</th><th class="num">Disj.</th></tr></thead><tbody>${rowsTable}</tbody></table></div>
     <ul class="list qhint"><li>Au moins 2 différentiels 30 mA, dont 1 de type A ; 8 circuits maximum par différentiel.</li><li>Type A obligatoire : plaque de cuisson, lave-linge, recharge VE (type B, ou A / F si la borne détecte le courant continu 6 mA).</li><li>Type F recommandé : PAC, congélateur (variateurs de vitesse).</li><li>Calibre des différentiels par la règle de l'aval : 1 × (chauffage, chauffe-eau, VE) + 0,5 × (autres) ≤ 40 A → 40 A, sinon 63 A. Règle de l'amont possible : calibre ≥ ${B.agcp} A (disjoncteur d'abonné).</li><li>Réserve d'au moins 20 % de modules, répartie sur les rangées ; liaisons par barres de pontage.</li></ul>
    </section>
    <section class="card" id="tbnom"><h2 class="cardtitle">Nomenclature du tableau</h2>
     <table class="rtable"><thead><tr><th>Désignation</th><th class="num">Qté</th><th>Unité</th></tr></thead><tbody>${N.map(l=>`<tr><td>${esc(l.name)}</td><td class="num">${l.qty===""?"à mesurer":l.qty}</td><td>${esc(l.u)}</td></tr>`).join("")}</tbody></table>
     <div class="actions"><button type="button" class="btn" id="tbadd">${I("box")}Ajouter au récapitulatif</button><button type="button" class="btn sec" id="tbcopy">${I("copy")}Copier</button><span class="toast" id="toastt" aria-live="polite"></span></div>
    </section>
   </div>
  </div>`;
}
function tbBind(){
  const t=tbConf(),B=tbBuild(t),N=tbNomenclature(t,B);
  tbDispose();tbpDispose();if($("tbp3d")||(state.tbv!=="2d"&&$("tb3d")))p3Load(()=>{if($("tbp3d"))tbPlan3D(t);if(state.tbv!=="2d"&&$("tb3d"))tb3D(B,t);});
  const title=`Tableau électrique — ${B.rows.length} rangées, ${B.circ.length} circuits, ${B.groups.length} différentiels`;
  $("tbadd").onclick=()=>{cartAdd({catId:"elec",fam:"prot",title,room:"Tableau",mode:"detail",lines:N.map(l=>({name:l.name,qty:l.qty,u:l.u}))});save();$("toastt").innerHTML=`Ajouté. <button type="button" class="linkbtn" data-view="panier">Voir le récapitulatif</button>`;const cc=$("cartcount");cc.textContent=state.cart.length;cc.hidden=false;};
  $("tbcopy").onclick=()=>copy([title,"",...B.groups.map(g=>`ID ${g.cal} A type ${g.label} : `+g.circuits.map(c=>`${c.lab} ${c.cal} A`).join(", ")),"","Nomenclature :",...N.map(l=>`- ${l.qty===""?"?":l.qty} ${l.u}  ${l.name}`)].join("\n"),$("toastt"),"Copié.");
}

/* ======================= BOÎTE À OUTILS ======================= */
const SECTIONS=[1.5,2.5,4,6,10,16,25,35];
const fr=(n,d=1)=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:d});
const CALC={
 pui:v=>{const U=v.ph==="tri"?400:230,k=v.ph==="tri"?Math.sqrt(3):1,cos=+v.cos||1;
   const I=(+v.p)/(k*U*cos), P=k*U*(+v.i)*cos;
   return `<div class="res"><span>Intensité pour ${fr(+v.p,0)} W</span><b>${fr(I)} A</b></div><div class="res"><span>Puissance pour ${fr(+v.i)} A</span><b>${fr(P,0)} W</b></div><p class="qhint">${v.ph==="tri"?"Tri : P = √3 × 400 V × I × cos φ":"Mono : P = 230 V × I × cos φ"} · cos φ ≈ 1 résistif, 0,8 moteur.</p>`;},
 cdt:v=>{const tri=v.ph==="tri",U=tri?400:230,b=tri?Math.sqrt(3):2,rho=0.023,L=+v.l,I=+v.i,S=+v.s,lim=v.us==="ecl"?3:5;
   const du=b*rho*L*I/S, pct=du/U*100, ok=pct<=lim;
   const sth=I<=16?1.5:I<=20?2.5:I<=25?4:I<=32?6:I<=40?10:I<=63?16:25, smin=SECTIONS.find(x=>x>=sth&&b*rho*L*I/x/U*100<=lim);
   return `<div class="res"><span>Chute de tension</span><b class="${ok?"okc":"badc"}">${fr(du,2)} V · ${fr(pct,2)} %</b></div><div class="res"><span>Limite ${v.us==="ecl"?"éclairage":"autres usages"}</span><b>${lim} %</b></div><div class="${ok?"good":"alert"}">${ok?"Conforme.":"Trop de chute :"} Section conseillée : <b>${smin?fr(smin)+" mm²":"> 35 mm²"}</b> (au moins ${fr(sth)} mm² pour ${fr(I,0)} A, et ${lim} % de chute maximum ; le calibre du disjoncteur ne change pas).</div><p class="qhint">ΔU = ${tri?"√3":"2"} × 0,023 × L × I / S (cuivre, cos φ = 1). L = longueur du câble, pas des deux fils.</p>`;},
 chauf:v=>{const coef={bonne:25,moyenne:35,faible:45}[v.iso],vol=(+v.s)*(+v.h),P=vol*coef,n=Math.max(1,Math.ceil(P/2000)),each=[500,750,1000,1250,1500,1750,2000].find(x=>x>=P/n)||2000;
   return `<div class="res"><span>Volume</span><b>${fr(vol)} m³</b></div><div class="res"><span>Besoin estimé (${coef} W/m³)</span><b>${fr(P,0)} W</b></div><div class="res"><span>Conseil</span><b>${n} × ${each} W</b></div><p class="qhint">Repère de comptoir ; l'étude thermique fait foi.</p>`;},
 clim:v=>{const coef=v.ex==="chaude"?130:100,kw=(+v.s)*coef/1000,size=[2,2.5,3.5,5,7].find(x=>x>=kw)||7;
   return `<div class="res"><span>Puissance froid estimée</span><b>${fr(kw,2)} kW</b></div><div class="res"><span>En BTU/h</span><b>${fr(kw*3412,0)}</b></div><div class="res"><span>Taille conseillée</span><b>${fr(size)} kW</b></div><p class="qhint">1 kW ≈ 3 412 BTU/h · ${coef} W/m² (${v.ex==="chaude"?"exposition chaude":"exposition normale"}).</p>`;},
 ecs:v=>{const p=+v.p,cap=p<=1?"50 à 75 L":p<=2?"75 à 100 L (100 à 150 L avec baignoire)":p<=3?"100 à 150 L":p<=4?"150 à 200 L":"200 à 300 L";
   return `<div class="res"><span>Capacité conseillée (${p} pers.)</span><b>${cap}</b></div><div class="res"><span>Électrique</span><b>2,5 mm² · 20 A</b></div><p class="qhint">Repères Atlantic / ADEME : environ 56 L d'eau à 40 °C par personne et par jour ; bain ≈ 120 L, douche 40 à 80 L. Groupe de sécurité obligatoire.</p>`;},
 equip:v=>{
   const se=+v.sej||0,nc=+v.ch||0,cu=+v.cui||0,au=+v.aut||0,wc=+v.wc||0,acc=+v.acc||0,surf=+v.surf||0;
   const pSej=se<28?Math.max(5,Math.ceil(se/4)):7, pRj=2, pCh=3*nc, pCu=cu>4?6:3, pAu=au, prises=pSej+pRj+pCh+pAu;
   const pts=1+nc+1+au+wc+acc, rj=surf<35?2:surf<100?3:4;
   const enc=`prS:${prises+(cu>4?0:pCu)};prD:0;prT:0;cuisine:${cu>4?6:0};ecl:${pts};surface:${surf}`;
   return `<div class="res"><span>Prises séjour (+2 près des RJ45)</span><b>${pSej} + ${pRj}</b></div><div class="res"><span>Prises chambres (3 chacune)</span><b>${pCh}</b></div><div class="res"><span>Prises cuisine</span><b>${pCu}${cu>4?" (circuit dédié, 4 en plan de travail)":""}</b></div><div class="res"><span>Autres pièces > 4 m² (1 chacune)</span><b>${pAu}</b></div><div class="res"><span>Total prises (hors cuisine)</span><b class="okc">${prises}</b></div><div class="res"><span>Points lumineux (1 par pièce + accès extérieurs)</span><b class="okc">${pts}</b></div><div class="res"><span>Prises RJ45</span><b class="okc">${rj}</b></div><button type="button" class="btn sm" data-eqapply="${enc}">${I("shield")}Utiliser dans « Créer un tableau »</button><p class="qhint">Minimums de la norme (neuf ou rénovation totale) ; le client peut en prévoir plus.</p>`;},
 gaine:v=>{const A={"1.5":8.55,"2.5":11.9,"4":15.5,"6":22.9,"10":36.3,"16":50.3},T=[[16,30],[20,52],[25,88],[32,155]];
   const tot=Object.keys(A).reduce((s,k)=>s+(+v["n"+k.replace(".","")]||0)*A[k],0), d=T.find(([,t])=>t>=tot);
   return `<div class="res"><span>Section occupée par les fils</span><b>${fr(tot,1)} mm²</b></div><div class="res"><span>Gaine ICTA conseillée</span><b class="okc">${tot===0?"—":d?"Ø "+d[0]:"Ø 40 ou plus (ou 2 gaines)"}</b></div><p class="qhint">Règle du tiers : les fils ne doivent pas occuper plus d'un tiers de la section de la gaine (Ø 16 : 30 mm² · Ø 20 : 52 · Ø 25 : 88 · Ø 32 : 155).</p>`;},
 lum:v=>{const lux={sejour:200,cuisine:400,sdb:300,bureau:500,couloir:100,garage:300}[v.pi],lm=lux*(+v.s),sp=Math.ceil(lm/450);
   return `<div class="res"><span>Flux nécessaire (${lux} lux)</span><b>${fr(lm,0)} lm</b></div><div class="res"><span>Spots LED ≈ 450 lm</span><b>${sp}</b></div><div class="res"><span>Circuits (8 points max)</span><b>${Math.ceil(sp/8)}</b></div>`;}
};
const CALC_UI=[
 ["pui","Puissance ↔ intensité","zap",[["sel","ph","Réseau",[["mono","Mono 230 V"],["tri","Tri 400 V"]]],["num","p","Puissance (W)",3500],["num","i","Intensité (A)",16],["num","cos","cos φ",1,0.05]]],
 ["cdt","Chute de tension","cable",[["sel","ph","Réseau",[["mono","Mono 230 V"],["tri","Tri 400 V"]]],["sel","us","Usage",[["autre","Autres usages (5 %)"],["ecl","Éclairage (3 %)"]]],["num","l","Longueur du câble (m)",30],["num","i","Courant (A)",20],["sel","s","Section (mm²)",SECTIONS.map(x=>[String(x),fr(x)])]]],
 ["chauf","Chauffage d'une pièce","rad",[["num","s","Surface (m²)",16],["num","h","Hauteur (m)",2.5,0.1],["sel","iso","Isolation",[["moyenne","Moyenne"],["bonne","Bonne"],["faible","Faible"]]]]],
 ["clim","Climatisation","snow",[["num","s","Surface (m²)",25],["sel","ex","Exposition",[["normale","Normale"],["chaude","Plein sud / sous toiture"]]]]],
 ["ecs","Chauffe-eau","drop",[["num","p","Personnes",4]]],
 ["equip","Équipement minimal d'un logement","list",[["num","surf","Surface du logement (m²)",90],["num","sej","Séjour (m²)",30],["num","ch","Chambres",3],["num","cui","Cuisine (m²)",10],["num","aut","Autres pièces > 4 m² (SdB, entrée…)",2],["num","wc","WC séparés",1],["num","acc","Accès extérieurs",2]]],
 ["gaine","Quelle gaine pour mes fils ?","cable",[["num","n15","Fils 1,5 mm²",3],["num","n25","Fils 2,5 mm²",0],["num","n4","Fils 4 mm²",0],["num","n6","Fils 6 mm²",0],["num","n10","Fils 10 mm²",0],["num","n16","Fils 16 mm²",0]]],
 ["lum","Éclairage","bulb",[["sel","pi","Pièce",[["sejour","Séjour / chambre"],["cuisine","Cuisine"],["sdb","Salle de bain"],["bureau","Bureau / atelier"],["couloir","Couloir"],["garage","Garage"]]],["num","s","Surface (m²)",12]]]
];
EP_CALC();
const GLOSS=[["AGCP","Appareil général de commande et de protection : le disjoncteur de branchement (abonné)."],["ID / IDR","Interrupteur différentiel : protège les personnes (30 mA en logement)."],["DDR","Dispositif différentiel résiduel : terme général (interrupteur ou disjoncteur différentiel)."],["Type AC / A / F / B","Type de différentiel selon les courants de fuite détectés."],["GTL","Gaine technique logement : regroupe tableau, AGCP et communication."],["ETEL","Espace technique électrique du logement."],["DCL","Dispositif de connexion pour luminaire (boîte + douille / fiche)."],["TBTS","Très basse tension de sécurité (12 V), seule autorisée en volume 0."],["Courbe B / C / D","Sensibilité magnétique du disjoncteur aux courants d'appel."],["Socle","Une prise ; une double = 2 socles, une triple = 3."],["Fil pilote","6e fil de commande des radiateurs (6 ordres)."],["HC / J/N","Heures creuses / contacteur jour-nuit du chauffe-eau."],["IRVE","Infrastructure de recharge de véhicule électrique."],["CET","Chauffe-eau thermodynamique."],["ACI","Anode à courant imposé (protection de cuve)."],["COP / SCOP","Coefficient de performance d'une PAC (instantané / saisonnier)."],["RGE","Reconnu garant de l'environnement : qualification requise pour les aides."],["Consuel","Attestation de conformité électrique avant mise en service."],["VAT","Vérificateur d'absence de tension."],["EPI","Équipement de protection individuelle."],["SPEC","Système de protection à l'eau sous carrelage."],["3G / 3X","Câble à 3 conducteurs avec (G) ou sans (X) conducteur vert-jaune de terre."],["R2V / RNF","U-1000 R2V : câble rigide d'installation ; H07RN-F : câble souple caoutchouc."],["UTP / FTP / STP","Blindage des câbles réseau : aucun / feuillard global / écran par paire."],["Grade 2TV / 3TV","Niveau de performance du coffret de communication (2TV : 1 Gbit/s ; 3TV : 10 Gbit/s + TV)."],["RJ45","Prise réseau (internet, téléphone, TV selon le grade)."],["VDI","Voix, données, images : le réseau de communication."],["DTU","Document technique unifié (règles de mise en œuvre)."],["ICTA / IRL / TPC","Gaine annelée encastrée / tube rigide apparent / fourreau rouge enterré."],["H07V-U / R2V","Fil unifilaire sous conduit / câble rigide multiconducteur."],["kVA","Puissance de l'abonnement (≈ kW)."]];
function calcRun(c){const vals={};document.querySelectorAll(`[data-c="${c}"]`).forEach(x=>vals[x.name]=x.value);const o=$("out-"+c);if(o)o.innerHTML=CALC[c](vals);}
function outilsBind(){calcsBind();if(typeof rpOutBind==="function")rpOutBind();const sq=$("subq");if(sq){sq.addEventListener("input",()=>{state.subq=sq.value;substFilter();});substFilter();}CALC_UI.forEach(([c,,,fields])=>{fields.forEach(([t,k,,def])=>{if(t==="sel"){const el=$(`c-${c}-${k}`);if(el&&k==="s"&&c==="cdt")el.value="2.5";}});calcRun(c);});
  const g=$("glq");if(g)g.addEventListener("input",()=>{const v=norm(g.value.trim());document.querySelectorAll("#gloss .gl").forEach(x=>x.hidden=v&&!x.dataset.g.includes(v));});}
document.addEventListener("input",e=>{const c=e.target.dataset&&e.target.dataset.c;if(c&&CALC[c])calcRun(c);});
document.addEventListener("change",e=>{const c=e.target.dataset&&e.target.dataset.c;if(c&&CALC[c])calcRun(c);});
document.addEventListener("keydown",e=>{if(e.key==="/"&&!/input|select|textarea/i.test((document.activeElement||{}).tagName||"")){e.preventDefault();$("q").focus();}});

/* ======================= RENDU GLOBAL ======================= */
function render(){
  if(state.view==="reperes")state.view="outils";
  renderTop();
  const panier=state.view==="panier", tab=state.view==="tableau", out=state.view==="outils", p3=state.view==="plan3d", catv=state.view==="catalogue", famv=state.view==="famille", glv=state.view==="glossaire", fmv=state.view==="formations", pnv=state.view==="pannes", sbv=state.view==="substitutions", rpv=state.view==="reperes";
  if(!p3) p3Dispose();
  $("layout").classList.toggle("cartmode",panier||tab||out||p3||catv||famv||glv||fmv||pnv||sbv||rpv);
  $("main").innerHTML=rpv?reperesView():sbv?substView():pnv?pannesView():fmv?formationsView():glv?glossView():catv?catalogueView():famv?familleView():p3?plan3dView():out?outilsRpView():tab?tbView():panier?cartPage():ficheHead()+(state.mode==="choisir"?chooseView():problemView());
  const cc=$("cartcount");cc.textContent=state.cart.length;cc.hidden=!state.cart.length;$("cartbtn").setAttribute("aria-pressed",panier);$("tbbtn").setAttribute("aria-pressed",tab);$("p3btn").setAttribute("aria-pressed",p3);$("outbtn").setAttribute("aria-pressed",out);$("catbtn").setAttribute("aria-pressed",catv||famv);$("glbtn").setAttribute("aria-pressed",glv);$("fmbtn").setAttribute("aria-pressed",fmv);$("pnbtn").setAttribute("aria-pressed",pnv);$("sbbtn").setAttribute("aria-pressed",sbv);
  renderSide();
  bind();
  bindDrag();
  const h=famv?"famille-"+state.openCat:state.view!=="fiche"?state.view:state.cat+"-"+state.mode; const cur=location.hash.slice(1);if(cur!==h){const pg=x=>x.replace(/-(choisir|probleme)$/,"");try{(cur&&pg(cur)!==pg(h)?history.pushState:history.replaceState).call(history,null,"","#"+h);}catch(e){}}
}
/* ===== CHAUFFAGE : plusieurs pièces / toute la maison ===== */
const HPRESET=[["sejour",30,1],["cuisine",12,1],["chambre",11,3],["sdb",6,1],["entree",8,1]];
function hPlan(a){
 const rooms=(state.rooms||[]).filter(R=>+R.s>0), rows=rooms.map(R=>({R,q:Math.max(1,Math.round(+R.q||1)),...hRoom(R,a)}));
 const dev=[]; rows.forEach(x=>{for(let k=0;k<x.n*x.q;k++) dev.push({w:x.each,room:(HPIECES.find(p=>p[0]===x.R.p)||["",""])[1],type:x.type});});
 dev.sort((u,v)=>v.w-u.w);
 const circ=[]; dev.forEach(d=>{let c=circ.find(c=>c.w+d.w<=4500); if(!c){c={w:0,rooms:[],n:0};circ.push(c);} c.w+=d.w;c.n++;if(!c.rooms.includes(d.room))c.rooms.push(d.room);});
 const agg={}; dev.forEach(d=>{const k=d.type+"|"+d.w; agg[k]=(agg[k]||0)+1;});
 const tot=dev.reduce((k,d)=>k+d.w,0), neuf=a.projet==="neuf";
 const cal=w=>w<=3500?["16 A","1,5"]:w<=4500?["20 A","2,5"]:w<=5750?["25 A","4"]:["32 A","6"];
 const lines=[];
 Object.entries(agg).sort().forEach(([k,q])=>{const [t,w]=k.split("|");lines.push({name:`${HT[t].t} ${w} W`,qty:q,u:"u"});});
 lines.push({name:"Boîtier de sortie de câble + couvercle",qty:dev.length,u:"u"});
 if(neuf){
  lines.push({name:"Boîte d'encastrement pour sortie de câble",qty:dev.length,u:"u"});
  const byCal={}; circ.forEach(c=>{const [A,S]=cal(c.w);byCal[A+"|"+S]=(byCal[A+"|"+S]||0)+1;});
  Object.entries(byCal).forEach(([k,q])=>{const [A,S]=k.split("|");lines.push({name:`Disjoncteur divisionnaire ${A} courbe C (circuit chauffage ${S} mm²)`,qty:q,u:"u"});lines.push({name:`Câble R2V 4G${S} (phase, neutre, terre, fil pilote) — longueur à mesurer`,qty:"",u:"m"});});
  lines.push({name:"Gaine ICTA Ø 20 — longueur à mesurer",qty:"",u:"m"});
 }
 if(a.pilot==="fp") lines.push({name:"Centrale de programmation fil pilote (6 ordres)",qty:1,u:"u"});
 if(a.pilot==="connect") lines.push({name:"Module fil pilote connecté (si radiateurs non connectés)",qty:dev.length,u:"u"});
 if(dev.some(d=>d.type==="accu")) lines.push({name:"Contacteur jour / nuit pour l'accumulation (selon notice)",qty:1,u:"u"});
 const nb=rows.reduce((k,x)=>k+x.q,0);
 return {rows,dev,circ,tot,lines,cal,neuf,nb};
}
function hQrow(q,i,sel){
 const multi=HMULTI(), rooms=state.rooms||[], a=fullAnswers("chauffage");
 if(q.id==="surf") return multi?`<div class="qrow"><div class="qlabel"><span>Q${i+1}</span>${esc(q.q)}</div><p class="qhint">Surfaces saisies pièce par pièce dans le quantitatif (Q${i}).</p></div>`:`<div class="qrow"><div class="qlabel"><span>Q${i+1}</span>${esc(q.q)}</div><div class="chips">${q.opts.map(([v,l])=>`<button type="button" class="chip" data-q="${q.id}" data-v="${v}" aria-pressed="${sel[q.id]===v}"${chipDf(sel,q,v)}>${esc(l)}</button>`).join("")}</div></div>`;
 const types=[["auto","Auto (question « Type »)"],...Object.entries(HT).map(([k,v])=>[k,v.s])];
 const sl=(k,f,opts,v)=>`<select data-rf="${k}:${f}" aria-label="${f==="p"?"Pièce":"Type"} ${k+1}">${opts.map(([o,l])=>`<option value="${o}"${o===v?" selected":""}>${esc(l)}</option>`).join("")}</select>`;
 const row=(R,k)=>{const x=+R.s>0?hRoom(R,a):null;const q=Math.max(1,Math.round(+R.q||1));return `<div class="rrow"><label class="rsurf rqty" title="Nombre de pièces identiques"><input type="number" min="1" step="1" data-rf="${k}:q" value="${q}" aria-label="Nombre de pièces identiques ${k+1}"><span>×</span></label>${sl(k,"p",HPIECES,R.p)}<label class="rsurf"><input type="number" min="0" step="1" data-rf="${k}:s" value="${R.s||""}" aria-label="Surface pièce ${k+1}"><span>m²</span></label>${sl(k,"t",types,R.t||"auto")}<span class="rres">${x?`<b>${x.n} × ${x.each} W${q>1?` par pièce · ${q*x.n} au total`:""}</b><small>${esc(HT[x.type].s)} · besoin ≈ ${Math.round(x.P)} W</small>`:"<small>Indiquer la surface</small>"}</span><button type="button" class="ghost sm" data-rdel="${k}" aria-label="Retirer la pièce ${k+1}">✕</button></div>`;};
 return `<div class="qrow" id="roomsq"><div class="qlabel"><span>Q${i+1}</span>${multi?"Pièces à chauffer (quantitatif)":esc(q.q)}</div>
  ${multi?"":`<div class="chips">${q.opts.map(([v,l])=>`<button type="button" class="chip" data-q="${q.id}" data-v="${v}" aria-pressed="${sel[q.id]===v}"${chipDf(sel,q,v)}>${esc(l)}</button>`).join("")}</div><p class="qhint" style="margin:6px 0 0"><b>Plusieurs pièces ?</b> Ajoute-les ci-dessous : la recommandation, les circuits et l'équipement se calculent pour toute la maison.</p>`}
  <div class="chips">${HPIECES.map(([k,l])=>`<button type="button" class="chip" data-radd="${k}">+ ${esc(l)}</button>`).join("")}<button type="button" class="chip" data-rpreset="1">Maison type (7 pièces)</button>${rooms.length?`<button type="button" class="chip" data-rclear="1">Tout effacer</button>`:""}</div>
  ${rooms.length?`<div class="rlist">${rooms.map(row).join("")}</div>`:""}
 </div>`;
}
function hMultiRec(a){
 const pl=hPlan(a), nm=x=>(HPIECES.find(p=>p[0]===x.R.p)||["",""])[1];
 const notes=[],warns=[];
 if(pl.neuf){notes.push("Création : fil pilote dans chaque circuit, sortie de câble par appareil, circuits répartis sur les interrupteurs différentiels (voir « Créer un tableau »).");warns.push("Construction neuve soumise à la RE2020 : le système de chauffage est fixé par l'étude thermique. Vérifier qu'elle prévoit des émetteurs électriques directs avant de vendre.");}
 else notes.push("Remplacement : réutiliser les sorties de câble. Vérifier que chaque circuit existant supporte la nouvelle puissance (section et calibre) ; sinon le reprendre. Vérifier la présence du fil pilote avant de vendre une programmation centralisée.");
 if(pl.rows.some(x=>x.R.p==="sdb")) warns.push("Salle de bain : appareil classe II en volume 2, rien en volumes 0 et 1, raccordement sur sortie de câble.");
 if(pl.dev.some(d=>d.type==="convecteur")) notes.push("Convecteur : à réserver aux locaux peu occupés ; pour une pièce de vie, un panneau rayonnant coûte à peine plus cher.");
 if(pl.dev.some(d=>d.type==="accu")) notes.push("Accumulation : appareils lourds, charge en heures creuses par contacteur jour / nuit (voir notice).");
 notes.push("Estimation rapide (volume × 25 à 45 W/m³ selon l'isolation) : ce n'est pas un bilan thermique.");
 return {title:`Chauffage de ${pl.nb} pièce${pl.nb>1?"s":""} — ${pl.dev.length} appareil${pl.dev.length>1?"s":""}`,
  why:"Calcul pièce par pièce à partir du quantitatif : type d'appareil, puissance et nombre, puis regroupement en circuits.",n:pl.dev.length,
  kv:[["Pièces",String(pl.nb)],["Appareils",String(pl.dev.length)],["Puissance totale",pl.tot.toLocaleString("fr-FR")+" W"],["Circuits chauffage",String(pl.circ.length)],["Projet",pl.neuf?"Création":"Remplacement"]],
  prod:[...pl.rows.map(x=>`${x.q>1?x.q+" × ":""}${nm(x)} ${x.R.s} m² : ${x.q>1?"chacune ":""}${x.n} × ${x.each} W — ${HT[x.type].t}`),...(a.pilot==="fp"?["Centrale de programmation fil pilote (6 ordres)"]:[]),...(a.pilot==="connect"?["Radiateurs connectés ou modules fil pilote connectés"]:[])],
  elec:[...pl.circ.map((c,i)=>`Circuit ${i+1} (${c.rooms.join(", ")}) : ${c.n} appareil${c.n>1?"s":""}, ${c.w.toLocaleString("fr-FR")} W → ${chauffSection(c.w)}`),"Raccordement sur sortie de câble, jamais sur une prise","Fil pilote sur le même disjoncteur et le même différentiel que l'alimentation","Différentiel 30 mA type AC ou A"],
  notes,warns};
}
function hMultiKit(a){
 const pl=hPlan(a), N=pl.neuf?"N":"O";
 const byCal={}; pl.circ.forEach(c=>{const [A,S]=pl.cal(c.w);byCal[A+"|"+S]=(byCal[A+"|"+S]||0)+1;});
 const agg={}; pl.dev.forEach(d=>{const k=d.type+"|"+d.w;agg[k]=(agg[k]||0)+1;});
 return {kit:{t:`${pl.dev.length} radiateurs avec supports muraux`,inc:["Radiateurs","Supports / gabarits de fixation","Câble d'alimentation intégré (3 fils + fil pilote)"]},
  groups:[
   ["Appareils",Object.entries(agg).sort().map(([k,q])=>{const [t,w]=k.split("|");return [`${HT[t].t} ${w} W`,q,"N"];})],
   ["Raccordement",[["Boîtier de sortie de câble + couvercle",pl.dev.length,"N"],...(pl.neuf?[["Boîte d'encastrement pour sortie de câble",pl.dev.length,"N"]]:[]),["Bornes de connexion (à levier)","1 lot","C"],["Chevilles adaptées au support",pl.dev.length+" lots","N"]]],
   [pl.neuf?"Circuits (création)":"Circuits (seulement si les existants ne conviennent pas)",[...Object.entries(byCal).flatMap(([k,q])=>{const [A,S]=k.split("|");return [[`Disjoncteur divisionnaire ${A} courbe C (circuit chauffage ${S} mm²)`,q,N],[`Câble R2V 4G${S} (phase, neutre, terre, fil pilote)`,"longueur",N]];}),["Gaine ICTA Ø 20","longueur",N],["Interrupteur différentiel 30 mA (si plus de place sur les différentiels existants)","1",pl.neuf?"C":"O"],["Étiquettes de repérage des circuits",String(pl.circ.length),N]]],
   ["Pilotage",[["Centrale de programmation fil pilote",a.pilot==="fp"?"1":"—",a.pilot==="fp"?"C":"O"],["Module fil pilote connecté",a.pilot==="connect"?pl.dev.length:"—",a.pilot==="connect"?"C":"O"],["Contacteur jour / nuit (accumulation)",pl.dev.some(d=>d.type==="accu")?"1":"—","N"],["Délesteur","1","O"]]]
  ]};
}
function roomsSummary(a){
 if(!HMULTI()) return "";
 const pl=hPlan(a);
 return `<section class="card" id="roomscard" aria-labelledby="h-rooms"><div class="cardhead"><h2 class="cardtitle" id="h-rooms">Toute la maison — synthèse</h2></div><div class="rsum" style="border:0;padding:0">
   <dl class="kv"><div><dt>Appareils</dt><dd>${pl.dev.length}</dd></div><div><dt>Puissance totale</dt><dd>${pl.tot.toLocaleString("fr-FR")} W</dd></div><div><dt>Circuits chauffage</dt><dd>${pl.circ.length}</dd></div></dl>
   <p class="sub">Circuits proposés (${pl.neuf?"à créer":"à vérifier sur l'existant"})</p>
   <ul class="list">${pl.circ.map((c,i)=>`<li><b>Circuit ${i+1}</b> — ${esc(c.rooms.join(", "))} : ${c.n} appareil${c.n>1?"s":""}, ${c.w.toLocaleString("fr-FR")} W → ${esc(chauffSection(c.w))}</li>`).join("")}</ul>
   <p class="qhint" style="margin:0">${pl.neuf?"Création : fil pilote dans chaque circuit, sortie de câble par appareil. Répartir les circuits de chauffage sur les interrupteurs différentiels (voir « Créer un tableau »).":"Remplacement : réutiliser les sorties de câble. Vérifier que chaque circuit existant supporte la nouvelle puissance (section et calibre), sinon le reprendre."}</p>
   <p class="sub">Liste à préparer</p>
   <ul class="list">${pl.lines.map(l=>`<li>${esc(l.name)}${l.qty!==""?` — <b>${l.qty} ${esc(l.u)}</b>`:""}</li>`).join("")}</ul>
   <div class="actions"><button type="button" class="btn" id="rcart">${I("box")}Ajouter tout au récapitulatif</button><button type="button" class="btn sec" id="rcopy">${I("copy")}Copier</button><span class="toast" id="toastrm" aria-live="polite"></span></div>
  </div></section>`;
}
function roomsBind(a){
 document.querySelectorAll("[data-rf]").forEach(el=>{el.onchange=()=>{const[i,f]=el.dataset.rf.split(":");const R=state.rooms[+i];if(!R)return;R[f]=f==="s"?Math.max(0,+el.value||0):f==="q"?Math.max(1,Math.round(+el.value||1)):el.value;delete state.over.chauffage;save();render();const n=document.querySelector(`[data-rf="${i}:${f}"]`);if(n)n.focus();};});
 if(!$("rcart")) return; const pl=hPlan(a);
 $("rcart").onclick=()=>{cartAdd({catId:catOf("chauffage"),fam:"chauffage",title:`Chauffage électrique — ${pl.nb} pièce${pl.nb>1?"s":""}, ${pl.dev.length} appareils`,room:"Maison",mode:"detail",lines:pl.lines.map(l=>({name:l.name,qty:l.qty,u:l.u}))});save();$("toastrm").innerHTML=`Ajouté. <button type="button" class="linkbtn" data-view="panier">Voir le récapitulatif</button>`;const cc=$("cartcount");cc.textContent=state.cart.length;cc.hidden=false;};
 $("rcopy").onclick=()=>copy(["Chauffage électrique — plusieurs pièces",...pl.rows.map(x=>`- ${x.q>1?x.q+" × ":""}${(HPIECES.find(p=>p[0]===x.R.p)||["",""])[1]} ${x.R.s} m² : ${x.n} × ${x.each} W (${HT[x.type].s})`),"","Circuits :",...pl.circ.map((c,i)=>`- Circuit ${i+1} (${c.rooms.join(", ")}) : ${c.w} W → ${chauffSection(c.w)}`),"","Liste :",...pl.lines.map(l=>`- ${l.name}${l.qty!==""?" : "+l.qty+" "+l.u:""}`)].join("\n"),$("toastrm"),"Copié.");
}
/* ===== CRÉATION / REMPLACEMENT pour les familles sans question « Projet » =====
   Ajoute la question, des conseils et l'équipement de création ; en remplacement, le circuit à créer passe en option. */
const PROJ={
 eclairage:{q:["Remplacement d'un luminaire existant","Création d'un point lumineux (neuf, extension)"],
  neuf:{notes:["Création : circuit éclairage depuis le tableau (8 points maximum par circuit), boîte DCL au plafond obligatoire en neuf, fils sous gaine ICTA Ø 16 encastrée."]},
  renov:{notes:["Remplacement : réutiliser la boîte et les fils existants. Couper le disjoncteur et vérifier l'absence de tension (VAT) avant de démonter. Fils et circuit seulement si on déplace ou ajoute un point.","Ancien point sans boîte DCL : la poser est conseillé (fixation et raccordement plus sûrs)."],
   optional:/Fils \(fil par fil\)|si nouveau circuit|si création/}},
 appareillage:{q:["Remplacement d'un appareil existant","Création (neuf, extension, ajout)"],
  neuf:{notes:["Création : appareillage fixé par vis dans des boîtes d'encastrement (griffes interdites en neuf), circuit depuis le tableau, fils sous gaine ICTA.","Hauteurs en logement neuf : au moins une prise et l'interrupteur d'entrée de chaque pièce entre 0,90 et 1,30 m du sol ; axe des prises 16 A à 5 cm minimum du sol (à confirmer selon le local)."]},
  renov:{notes:["Remplacement poste pour poste : garder la boîte si elle est saine et réutiliser les fils. Couper le disjoncteur et vérifier l'absence de tension (VAT).","Une prise sans terre ne se remplace pas par une 2P+T sans raccorder la terre : vérifier la présence du fil vert-jaune."],
   optional:/si nouveau circuit|si création/}},
 robinet:{q:["Remplacement d'un robinet","Création d'un point d'eau (neuf, ajout)"],
  neuf:{notes:["Création : arrivées d'eau froide et d'eau chaude, robinets d'arrêt et évacuation avec siphon à prévoir."],
   groups:[["Création du point d'eau",[["Alimentations eau froide / eau chaude (PER ou multicouche) + raccords","longueur","N"],["Évacuation PVC Ø 32 (lavabo) ou Ø 40 (évier, douche) + siphon","longueur","N"],["Robinets d'arrêt","2","N"]]]]},
  renov:{notes:["Remplacement : vérifier le perçage (monotrou, entraxe 150 mm en mural), l'état des robinets d'arrêt et prévoir flexibles et joints neufs."]}},
 wc:{q:["Remplacement d'un WC","Création de WC (neuf, ajout)"],
  neuf:{notes:["Création : évacuation Ø 100 raccordée à la chute avec une pente régulière (DTU 60.11), arrivée d'eau froide avec robinet d'arrêt, ventilation de la pièce."],
   groups:[["Création",[["Tube PVC Ø 100 + raccords + colle (vers la chute)","longueur","N"],["Alimentation eau froide (PER ou multicouche) + raccords","longueur","N"],["Colliers de fixation","selon longueur","N"]]]]},
  renov:{notes:["Remplacement : relever la sortie de l'ancienne cuvette (horizontale ou verticale) et la distance au mur pour choisir la cuvette et la pipe."]}},
 douche:{q:["Remplacement (baignoire ou douche existante)","Création d'une salle d'eau (neuf, ajout)"],
  neuf:{notes:["Création : alimentations eau froide / eau chaude, évacuation Ø 40 avec pente, étanchéité sous carrelage et ventilation de la pièce à prévoir."],
   groups:[["Création",[["Alimentations eau froide / eau chaude (PER ou multicouche) + raccords","longueur","N"],["Nourrice ou té de dérivation","1","C"]]]]},
  renov:{notes:["Remplacement d'une baignoire par une douche : la hauteur disponible sous le receveur et la pente de l'évacuation existante décident du type de receveur et de siphon."]}}
};
for(const [cat,P] of Object.entries(PROJ)){
 const C=CATS[cat]; if(!C||C.questions.some(q=>q.id==="projet")) continue;
 C.questions.unshift({id:"projet",q:"Projet ?",opts:[["renov",P.q[0]],["neuf",P.q[1]]]});
 if(C.example) C.example={projet:"renov",...C.example};
 const rec0=C.rec; C.rec=function(a){const r=rec0.call(this,a),S=a.projet==="neuf"?P.neuf:P.renov;r.notes=[...(S.notes||[]),...r.notes];r.kv=[...r.kv,["Projet",a.projet==="neuf"?"Création":"Remplacement"]];return r;};
 const K0=KITS[cat]; if(K0) KITS[cat]=function(a,...x){const k=K0(a,...x),S=a.projet==="neuf"?P.neuf:P.renov;let g=k.groups.slice();
  if(a.projet!=="neuf"&&S.optional) g=g.map(([t,it])=>S.optional.test(t)?[t.replace(/\s*\((si nouveau circuit|si création[^)]*)\)/,"")+" (seulement si création ou déplacement)",it.map(([n,q,s])=>[n,q,s==="—"?s:"O"])]:[t,it]);
  if(a.projet==="neuf") g=g.map(([t,it])=>[t.replace(/\s*\(si nouveau circuit\)|\s*\(si création([^)]*)\)/,m=>m.includes("8 points")?" (création, 8 points maximum)":" (création)"),it]);
  if(a.projet==="neuf"&&S.groups) g=[...S.groups,...g];
  return {...k,groups:g};};
}

/* ===== CODES ERREUR PAR MARQUE (PAC air/air, climatisation) =====
   q : C = geste client possible, I = installateur (câblage, réglage), T = technicien / frigoriste */
const CODES_CLIM={
 "Atlantic / Fujitsu":{
  src:["Notice d'installation Atlantic Takao M1 (ASYG 18-24 KL), chapitre Codes erreur","https://res.cloudinary.com/sonepar-fr/raw/upload/s--OOHrv-cM--/v1/documents/15/ni-923311-asyg-18-24-kl-atlantic.pdf"],
  read:"Sans écran : le voyant ECONOMY clignote vite, puis compter les clignotements. OPERATION (vert) = 1er caractère, TIMER (orange) = 2e caractère. Ex. 1 + 1 = code 11 ; 3 + 9 = 39 ; 10 clignotements = A (ex. 9 + 10 = 9A). Filmer avec le téléphone pour recompter. Les couleurs des voyants peuvent changer selon les modèles : voir la notice.",
  list:[
   ["11","Erreur de communication série (unité intérieure ↔ extérieure)","I","Couper au disjoncteur quelques minutes. Contrôler le câble de liaison 1-2-3 + terre (serrage, repères, humidité, câble abîmé)."],
   ["12","Erreur de communication avec la télécommande filaire","I","Contrôler le câble et les bornes de la télécommande filaire."],
   ["16","Erreur de connexion de la carte de transmission de l'unité intérieure","T","Technicien (carte, connecteurs)."],
   ["18","Erreur de communication externe (passerelle, Wi-Fi, GTB)","I","Contrôler le module ou la passerelle et son câblage."],
   ["21","Erreur de réglage d'adresse ou de numéro d'unité (multi-split)","I","Reprendre l'adressage selon la notice d'installation."],
   ["22","Erreur de puissance de l'unité intérieure","I","Unités pas compatibles en puissance : voir l'installateur ou le SAV."],
   ["23","Erreur de combinaison entre unités","I","Combinaison intérieure / extérieure non prévue : vérifier les références avec le SAV."],
   ["24","Erreur de nombre d'unités raccordées (multi-split)","I","Vérifier le nombre d'unités et leur raccordement sur les sorties."],
   ["27","Erreur de réglage maître / esclave (multi-split)","I","Reprendre le réglage maître / esclave selon la notice."],
   ["31","Erreur de coupure d'alimentation","C","Microcoupure : couper puis remettre au disjoncteur ; si répété, contrôler l'alimentation (serrage, section, tension)."],
   ["32","Erreur d'information modèle de la carte intérieure","T","Technicien (carte électronique)."],
   ["33","Erreur de détection de consommation du moteur de l'unité intérieure","T","Technicien."],
   ["39","Erreur d'alimentation du moteur de ventilateur intérieur","T","Couper, vérifier que rien ne bloque la turbine ; si le code revient : moteur ou carte (technicien)."],
   ["41","Erreur de sonde de température ambiante","T","Sonde ou connecteur à remplacer (technicien)."],
   ["42","Erreur de sonde de température d'échangeur","T","Sonde à remplacer (technicien)."],
   ["44","Erreur du détecteur de présence","T","Nettoyer la lentille ; sinon technicien."],
   ["51","Erreur du moteur de ventilateur intérieur","T","Nettoyer filtres et turbine, vérifier qu'elle tourne librement ; sinon moteur (technicien)."],
   ["53","Erreur de la pompe de vidange (condensats)","C","Vérifier le bac, le flotteur et le tuyau de condensats ; déboucher. Pompe bloquée ou bruyante : la remplacer."],
   ["59","Erreur du moteur de ventilateur 2","T","Technicien."],
   ["61","Erreur de câblage de l'unité intérieure : phases inversées ou manquantes","I","Contrôler le câblage d'alimentation et de liaison (inversion, borne non serrée)."],
   ["62","Erreur d'information modèle ou de communication de la carte principale extérieure","T","Technicien (carte de l'unité extérieure)."],
   ["63","Erreur de l'onduleur (inverter)","T","Couper 10 min puis relancer une fois ; si le code revient : technicien."],
   ["64","Erreur du filtre actif / PFC","T","Contrôler la tension d'alimentation ; sinon technicien."],
   ["65","Erreur de déclenchement du terminal L","T","Technicien (carte, compresseur)."],
   ["71","Erreur de sonde de température de refoulement","T","Sonde à remplacer (technicien)."],
   ["72","Erreur de sonde de température du compresseur","T","Sonde à remplacer (technicien)."],
   ["73","Erreur de sonde de température liquide de l'échangeur intérieur","T","Sonde à remplacer (technicien)."],
   ["74","Erreur de sonde de température extérieure","T","Sonde à remplacer (technicien)."],
   ["75","Erreur de sonde de température d'aspiration","T","Sonde à remplacer (technicien)."],
   ["76","Erreur de sonde de température des vannes 2 voies / 3 voies","T","Sonde à remplacer (technicien)."],
   ["83","Erreur de sonde de température de la tuyauterie liquide","T","Sonde à remplacer (technicien)."],
   ["84","Erreur du capteur de courant","T","Technicien (carte)."],
   ["86","Erreur de capteur de pression ou de pressostat haute pression","T","Frigoriste."],
   ["94","Détection de déclenchement (surintensité)","T","Ne pas relancer en boucle : technicien (compresseur, carte)."],
   ["95","Erreur de détection de position du rotor du compresseur","T","Technicien (compresseur, carte inverter)."],
   ["97","Erreur du moteur de ventilateur de l'unité extérieure","C","Dégager l'hélice (feuilles, neige, glace). Si elle ne tourne pas : moteur ou carte (technicien)."],
   ["99","Erreur de la vanne 4 voies","T","Ne passe plus du froid au chaud : technicien."],
   ["9A","Erreur de bobine du détendeur électronique","T","Technicien (bobine du détendeur)."],
   ["A1","Erreur de température de refoulement","T","Souvent un manque de fluide : frigoriste (attestation de capacité)."],
   ["A3","Erreur de température du compresseur","T","Dégager l'unité extérieure ; si le code revient : frigoriste."],
   ["A4","Erreur haute pression","C","Dégager et nettoyer l'unité extérieure (batterie sale, soleil, obstacle) et les filtres intérieurs en chaud. Si le code revient : frigoriste."],
   ["A5","Erreur basse pression","T","Manque de fluide ou givrage : frigoriste."]
  ]},
 "Daikin":{
  src:["Daikin, guide de référence utilisateur FTXF-A (codes d'erreur) et liste des codes des télécommandes Daikin","https://www.daikin.be/content/dam/document-library/user%20reference%20guide/ac/Split/ftxf-a/FTXF-A_4PFR513685-3_User%20Reference%20Guide_French.pdf"],
  read:"Télécommande infrarouge : maintenir la touche d'annulation de minuterie (TIMER CANCEL selon modèle) environ 5 s jusqu'à ce que l'affichage clignote, puis appuyer plusieurs fois jusqu'à un bip continu : le code en cours s'affiche (« 00 » = pas d'erreur). Un bip court suivi de deux bips = code non concerné. Télécommande filaire : le code s'affiche directement (ex. U4-00).",
  list:[
   ["U0","Manque de réfrigérant","T","Recherche de fuite et recharge par un frigoriste."],
   ["U2","Tension d'alimentation anormale (surtension ou chute de tension)","I","Contrôler la tension, le serrage et la section du câble d'alimentation (chute de tension si câble long)."],
   ["U4","Erreur de transmission entre unité intérieure et extérieure","I","Couper au disjoncteur 1 min. Contrôler la liaison 1-2-3 + terre (serrage, repères identiques, humidité, câble abîmé)."],
   ["UA","Combinaison unité intérieure / extérieure incompatible","I","Vérifier les références avec l'installateur ou le SAV (souvent après un remplacement)."],
   ["A1","Défaut de la carte électronique intérieure","T","Technicien."],
   ["A5","Protection antigel (froid) ou contrôle haute pression (chaud)","C","Nettoyer les filtres, dégager l'aspiration et le soufflage, laisser dégeler. Si le code revient : débit d'air ou fluide (technicien)."],
   ["A6","Défaut du moteur de ventilateur intérieur","T","Vérifier que rien ne bloque la turbine ; sinon moteur ou carte (technicien)."],
   ["C4","Défaut de la sonde de l'échangeur intérieur","T","Sonde à remplacer (technicien)."],
   ["C9","Défaut de la sonde de température ambiante","T","Sonde à remplacer (technicien)."],
   ["EA","Défaut de la vanne 4 voies (inversion froid / chaud)","T","Technicien."],
   ["E1","Défaut de la carte électronique extérieure","T","Technicien."],
   ["E5","Déclenchement de la protection de surcharge du compresseur","T","Dégager l'unité extérieure. Si le code revient : frigoriste (souvent manque de fluide)."],
   ["E6","Compresseur bloqué","T","Ne pas relancer en boucle : frigoriste."],
   ["E7","Ventilateur extérieur (moteur DC) bloqué","C","Dégager l'hélice (feuilles, neige, glace). Si elle ne tourne pas : technicien."],
   ["E8","Surintensité à l'entrée (alimentation)","T","Contrôler l'alimentation ; sinon technicien."],
   ["F3","Température du tuyau de refoulement trop élevée","T","Souvent un manque de fluide : frigoriste."],
   ["F6","Contrôle haute pression (en froid)","C","Unité extérieure encrassée, en plein soleil ou encerclée : nettoyer la batterie, dégager. Si le code revient : frigoriste."],
   ["H0","Défaut du capteur du système compresseur","T","Technicien."],
   ["H6","Défaut du capteur de position (compresseur)","T","Technicien."],
   ["H8","Défaut du capteur de tension / courant DC","T","Technicien."],
   ["H9","Défaut de la sonde de température extérieure","T","Sonde à remplacer (technicien)."],
   ["J3","Défaut de la sonde du tuyau de refoulement","T","Sonde à remplacer (technicien)."],
   ["J6","Défaut de la sonde de l'échangeur extérieur","T","Sonde à remplacer (technicien)."],
   ["L3","Surchauffe des composants électriques","C","Unité extérieure en plein soleil ou mal ventilée : dégager. Si le code revient : technicien."],
   ["L4","Hausse de température de l'ailette (dissipateur)","C","Dégager et ventiler l'unité extérieure. Si le code revient : technicien."],
   ["L5","Surintensité instantanée de l'onduleur (DC)","T","Technicien (compresseur, carte inverter)."],
   ["P4","Défaut de la sonde de l'ailette (dissipateur)","T","Technicien."]
  ]},
 "Mitsubishi Electric":{
  src:["Mitsubishi Electric, modes d'emploi des télécommandes PAR-SL101A-E et des unités Mr. Slim (codes de contrôle)","https://manualslib.fr/manual/406192/Mitsubishi-Electric-Par-Sl101A-E-Serie.html?page=32"],
  read:"Télécommande filaire : le code s'affiche (ex. E6). Télécommande infrarouge et murales : le nombre de bips ou de clignotements du voyant OPERATION indique le code (tableau de correspondance dans la notice du modèle). Les codes ci-dessous sont ceux des télécommandes filaires et des gammes Mr. Slim ; vérifier la notice pour les murales MSZ.",
  list:[
   ["E6","Erreur de communication entre unité intérieure et extérieure","I","Couper au disjoncteur. Contrôler la liaison (serrage, repères S1-S2-S3, humidité, câble abîmé)."],
   ["E7","Erreur de communication entre unité intérieure et extérieure","I","Même démarche que E6."],
   ["EE","Erreur d'assemblage (système) : combinaison ou communication","I","Vérifier la combinaison des unités et la liaison avec l'installateur."],
   ["E4","Erreur de réception du signal de la télécommande","I","Contrôler le câble de la télécommande filaire."],
   ["E0","Erreur de transmission de la télécommande","I","Contrôler le câble et le réglage de la télécommande."],
   ["E3","Erreur de transmission de la télécommande","I","Contrôler le câble et le réglage de la télécommande."],
   ["Fb","Erreur du système de contrôle de l'unité intérieure (mémoire…)","T","Technicien (carte)."],
   ["P1","Défaut de la sonde d'aspiration (air)","T","Sonde à remplacer (technicien)."],
   ["P2","Défaut de la sonde de tuyauterie (liquide ou biphasique)","T","Sonde à remplacer (technicien)."],
   ["P9","Défaut de la sonde de tuyauterie (liquide ou biphasique)","T","Sonde à remplacer (technicien)."],
   ["P4","Défaut de la sonde de vidange / connecteur du flotteur ouvert","C","Vérifier le flotteur et l'évacuation des condensats ; sinon technicien."],
   ["P5","Protection de débordement des condensats (pompe de vidange)","C","Déboucher le bac et le tuyau, nettoyer le flotteur ; pompe HS : la remplacer."],
   ["P6","Protection antigel (froid) ou surchauffe (chaud)","C","Nettoyer les filtres, dégager l'aspiration et le soufflage. Si le code revient : technicien."],
   ["P8","Température de tuyauterie anormale","C","Nettoyer les filtres, vérifier le débit d'air. Si le code revient : fluide ou sondes (frigoriste)."],
   ["PA","Erreur de compresseur forcé","T","Technicien."],
   ["U1","Haute pression anormale / protection de surchauffe","C","Dégager et nettoyer l'unité extérieure (et les filtres intérieurs en chaud). Si le code revient : frigoriste."],
   ["Ud","Haute pression anormale / protection de surchauffe","C","Même démarche que U1."],
   ["U2","Température de refoulement trop haute / manque de fluide","T","Frigoriste (recherche de fuite)."],
   ["U3","Sonde de l'unité extérieure ouverte ou en court-circuit","T","Sonde à remplacer (technicien)."],
   ["U4","Sonde de l'unité extérieure ouverte ou en court-circuit","T","Sonde à remplacer (technicien)."],
   ["U5","Température anormale du dissipateur","C","Dégager et ventiler l'unité extérieure. Si le code revient : technicien."],
   ["U8","Arrêt de protection du ventilateur extérieur","C","Dégager l'hélice (feuilles, neige, glace). Si elle ne tourne pas : technicien."],
   ["UF","Coupure surintensité compresseur (compresseur bloqué)","T","Ne pas relancer en boucle : frigoriste."],
   ["UP","Coupure surintensité compresseur","T","Technicien."]
  ]}
};
const CODES_PAC={
 "Atlantic Alféa (A.I.)":{
  src:["Notice d'installation Atlantic Alféa Excellia A.I., chapitre Diagnostic de pannes","https://files.izi-by-edf-renov.fr/files/catalogue/produits/notice-installation-pompe-a-chaleur-alfea-excellia-ai-atlantic.pdf"],
  read:"Le numéro s'affiche sur l'écran d'accueil (« Erreur XXX ») ; le sélectionner avec la molette pour voir sa désignation. Historique : État du système > Historique des erreurs. Erreur 370 = défaut de l'unité extérieure : l'interface affiche alors aussi le code de l'unité extérieure (noté « UE … » ci-dessous). En attendant le technicien, le « Mode secours » chauffe avec l'appoint électrique.",
  list:[
   ["10","Sonde de température extérieure","T","Vérifier le câblage de la sonde (coupée, débranchée, court-circuit) ; remplacer la sonde."],
   ["32","Sonde de départ 2 (2e circuit)","T","Vérifier le câblage de la sonde ; remplacer la sonde."],
   ["33","Sonde de départ PAC","T","Vérifier le câblage de la sonde ; remplacer la sonde."],
   ["44","Sonde de retour PAC","T","Vérifier le câblage de la sonde ; remplacer la sonde."],
   ["50","Sonde ECS (ballon)","T","Vérifier le câblage de la sonde ; remplacer la sonde."],
   ["60","Sonde d'ambiance 1","I","Vérifier le câblage ou les piles de la sonde / du thermostat d'ambiance ; remplacer."],
   ["65","Sonde d'ambiance 2","I","Vérifier le câblage ou les piles de la sonde d'ambiance ; remplacer."],
   ["83","Court-circuit sur le bus BSB","I","Problème de câblage entre sonde ou centrale d'ambiance, afficheur et régulateur : vérifier le câblage."],
   ["127","Température anti-légionelles non atteinte","I","Vérifier le câblage de l'appoint ECS ou de la relève chaudière."],
   ["212","Erreur interne de communication","T","Sonde débranchée ou coupée : vérifier le câblage."],
   ["369","Défaut externe (arrêt PAC)","I","Une sécurité raccordée sur l'entrée EX3 a coupé la PAC (sécurité plancher chauffant, thermostat, pressostat) : contrôler cet organe."],
   ["370","Générateur thermodynamique : défaut de l'unité extérieure","T","Lire le code UE affiché en plus. Activer le Mode secours (appoint électrique) et appeler le technicien."],
   ["516","PAC absente","I","Perte de connexion entre le régulateur et la PAC : vérifier le câblage entre X60 et la carte interface."],
   ["UE 11","Erreur de communication avec l'unité extérieure","I","Contrôler la liaison entre module hydraulique et unité extérieure (serrage, repères, humidité)."],
   ["UE 32","Erreur de communication UART","T","Technicien (cartes)."],
   ["UE 42","Sonde de condensation","T","Sonde à remplacer (technicien)."],
   ["UE 63","Erreur Inverter","T","Couper 10 min, relancer une fois ; si le code revient : technicien."],
   ["UE 64","Erreur filtre actif / PFC","T","Contrôler la tension d'alimentation ; sinon technicien."],
   ["UE 71","Sonde de refoulement","T","Sonde à remplacer (technicien)."],
   ["UE 72","Sonde compresseur","T","Sonde à remplacer (technicien)."],
   ["UE 73","Sonde d'échangeur (centre ou sortie)","T","Sonde à remplacer (technicien)."],
   ["UE 74","Sonde extérieure","T","Sonde à remplacer (technicien)."],
   ["UE 77","Sonde radiateur (Inverter ou PFC)","T","Technicien."],
   ["UE 78","Sonde détendeur","T","Sonde à remplacer (technicien)."],
   ["UE 84","Capteur de courant","T","Technicien (carte)."],
   ["UE 86","Pressostat","T","Frigoriste."],
   ["UE 94","Protection surintensité","T","Ne pas relancer en boucle : technicien."],
   ["UE 95","Erreur de démarrage du compresseur","T","Technicien (compresseur, carte inverter)."],
   ["UE 97","Moteur du ventilateur","C","Dégager l'hélice (feuilles, neige, glace). Si elle ne tourne pas : technicien."],
   ["UE A1","Protection température de refoulement","T","Souvent un manque de fluide : frigoriste."],
   ["UE A3","Protection température compresseur","T","Dégager l'unité extérieure ; si le code revient : frigoriste."],
   ["UE A5","Basse pression anormale","T","Manque de fluide ou givrage : frigoriste."]
  ]},
 "Daikin Altherma 3":{
  src:["Daikin Altherma 3, guides de référence installateur (Dépannage : codes d'erreur)","https://manualshive.com/en/manual/daikin/erga06dav3/4087644?page=80"],
  read:"Le code s'affiche sur l'interface utilisateur sous la forme « 7H-01 » (code principal + code détaillé). Appuyer sur la touche d'information de l'écran d'erreur pour la description longue. La réinitialisation et l'historique se font depuis l'interface.",
  list:[
   ["7H-01","Problème de débit d'eau","C","Vérifier la pression d'eau au manomètre (valeur de la notice), les vannes ouvertes, filtre / pot à boue, purge d'air. Si tout est bon : circulateur (technicien)."],
   ["7H-04","Problème de débit d'eau en production d'eau chaude sanitaire","I","Vanne 3 voies, filtre, vannes : contrôle par l'installateur."],
   ["7H-05","Problème de débit d'eau en chauffage","C","Vannes thermostatiques ou circuits fermés, filtre encrassé, air : ouvrir les émetteurs, nettoyer le filtre, purger."],
   ["7H-06","Problème de débit d'eau en rafraîchissement / dégivrage","I","Débit minimal non assuré : installateur."],
   ["7H-07","Problème de débit d'eau : déblocage de la pompe actif","T","Circulateur grippé : technicien."],
   ["80-00","Problème de sonde de température d'eau de retour","T","Sonde à remplacer (technicien)."],
   ["81-00","Problème de sonde de température d'eau de départ","T","Sonde à remplacer (technicien)."],
   ["89-01","Échangeur gelé (pendant le dégivrage)","I","Débit d'eau insuffisant ou manque de fluide : vérifier débit, filtre, purge ; sinon frigoriste."],
   ["89-02","Échangeur gelé (hors dégivrage)","I","Même démarche que 89-01."],
   ["89-03","Échangeur gelé (pendant le dégivrage)","I","Même démarche que 89-01."],
   ["A1-00","Problème de détection du passage par zéro (alimentation)","T","Contrôler l'alimentation ; sinon carte (technicien)."],
   ["A5-00","Unité extérieure : limitation haute pression / protection antigel","C","Dégager l'unité extérieure ; vérifier débit d'eau et filtre. Si le code revient : technicien."],
   ["AA-01","Surchauffe du chauffage d'appoint (backup heater)","I","Débit d'eau insuffisant ou air dans l'appoint : purger, vérifier débit ; réarmer la sécurité selon notice."],
   ["AC-00","Surchauffe de l'appoint du ballon (booster heater)","I","Réarmer selon notice ; si répété : thermostat de sécurité (technicien)."],
   ["AH","Désinfection du ballon ECS non terminée","C","Puisage pendant la désinfection ou ballon trop sollicité : relancer ; si répété, vérifier l'appoint ECS."],
   ["C0-00","Erreur du capteur de débit","T","Technicien."],
   ["C4-00","Thermistance liquide réfrigérant (R3T)","T","Sonde à remplacer (technicien)."],
   ["CJ-02","Erreur de température ambiante sur l'interface utilisateur","T","Capteur de l'interface : technicien."],
   ["EC-00","Erreur de température d'eau chaude sanitaire","I","Vérifier sonde et appoint ECS (installateur)."],
   ["E1-00","Anomalie de la carte électronique de l'unité extérieure","T","Technicien."],
   ["U0-00","Unité extérieure : manque de réfrigérant","T","Frigoriste (recherche de fuite)."],
   ["U2-00","Unité extérieure : tension d'alimentation anormale","I","Contrôler tension, serrage et section du câble d'alimentation."],
   ["U4-00","Transmission intérieur ↔ extérieur défectueuse","I","Couper au disjoncteur 1 min ; contrôler la liaison entre unités (serrage, humidité, câble abîmé)."],
   ["U5-00","Transmission interface utilisateur ↔ carte hydro","I","Contrôler le câble de l'interface utilisateur."],
   ["U7-00","Unité extérieure : transmission CPU principal ↔ CPU inverter","T","Technicien (cartes)."]
  ]}
};
const CODES_ECS={
 "Atlantic Calypso Connecté":{
  src:["Notice d'utilisation et d'installation Atlantic Calypso Connecté 200-240 L (édition 11/2024), Diagnostic de panne","https://images.selectra.info/fr-reno/notices/notice-atlantic-calypso.pdf"],
  read:"Le code s'affiche sur l'écran du chauffe-eau ; l'alarme se suspend ou se réarme avec OK. Les 10 dernières erreurs sont dans le menu Expert. Codes P : la pompe à chaleur s'arrête mais l'appoint électrique continue de chauffer l'eau. Les autres modèles Atlantic (Explorer, Egéo, Aquacosy…) ont leurs propres codes : voir leur notice.",
  list:[
   ["W.3","Sonde de température d'eau (doigt de gant) défectueuse : pas de chauffe","T","Vérifier la connexion de la sonde et sa position ; mesurer sa valeur ohmique ; remplacer."],
   ["W.7","Pas d'eau dans la cuve ou circuit ACI ouvert : pas de chauffe","I","Remplir la cuve (purger l'air). Vérifier le circuit ACI : connecteurs, câblage, conductivité de l'eau."],
   ["W.10","Pas de communication entre l'écran et la carte de puissance","T","Mode dégradé (chauffe jusqu'à 62 °C). Vérifier les connexions entre afficheur et carte."],
   ["W11","Signal heures creuses non détecté","I","Vérifier le câblage du signal HC et les réglages d'autorisation de chauffe."],
   ["H.15","Date et heure non réglées (programmation ignorée)","C","Régler la date et l'heure (souvent après une longue coupure)."],
   ["W.19","Raccordement HC/HP détecté : la cuve n'est plus protégée contre la corrosion","I","Le chauffe-eau doit être alimenté en permanence : supprimer le contacteur jour/nuit sur l'alimentation, utiliser l'entrée signal HC."],
   ["P.21","Sonde de température d'air défectueuse : PAC arrêtée","T","Appoint électrique actif. Vérifier connexion et position de la sonde, valeur ohmique ; remplacer."],
   ["P.22","Sondes d'évaporateur défectueuses : PAC arrêtée","T","Appoint actif. Vérifier connexions et sondes ; remplacer."],
   ["P.25","Pressostat haute pression ou Klixon compresseur ouvert, ou condensateur de démarrage HS","T","Appoint actif. Vérifier pressostat, condensateur, vanne gaz chauds, bobinages du compresseur (technicien)."],
   ["P.27","Sonde de refoulement défectueuse : PAC arrêtée","T","Appoint actif. Sonde à vérifier / remplacer."],
   ["P.29","Défaut de température de refoulement","T","Appoint actif. Appeler un professionnel."],
   ["P.30.1","Chauffe inefficace : PAC arrêtée","C","Vérifier que l'entrée et la sortie d'air sont libres (gaines, grilles), évaporateur propre. Puis test PAC / ventilateur dans le menu Expert (professionnel)."],
   ["P.30.2","Manque de fluide frigorigène : PAC arrêtée","T","Frigoriste. Appoint actif en attendant."],
   ["P.30.3","Manque de fluide, composant PAC défaillant ou pas de ventilation","C","Vérifier la ventilation (gaines écrasées ou bouchées, grilles), propreté de l'évaporateur ; sinon technicien."],
   ["P.40","PAC hors de sa plage de fonctionnement (température d'air et / ou d'eau)","C","Pas une panne : air trop froid ou trop chaud. L'appoint électrique prend le relais ; la PAC repart quand la température revient dans la plage."]
  ]},
 "Thermor Aéromax":{
  src:["FAQ dépannage Thermor (chauffe-eau thermodynamiques Aéromax)","https://www.thermor.fr/faq/chauffe-eau/depanner/mon-chauffe-eau-affiche-une-erreur-que-faire"],
  read:"Selon la génération : « W » + numéro sur écran (Aéromax 5, 6, VMC 4, Split 2 et 3 Inverter) ou « Err » + numéro (Aéromax 2 à 6, VMC 2-3, Split 1). Thermor et Atlantic font partie du même groupe : les codes suivent la même logique que le Calypso.",
  list:[
   ["W3 / W23","Défaut d'une sonde (eau)","T","Vérifier l'état et la valeur de la sonde ; remplacer."],
   ["W7 / Err7","Défaut de chauffe : cuve sans eau ou circuit ACI (selon la logique du groupe)","I","Vérifier le remplissage et le circuit ACI ; voir la notice du modèle."],
   ["W11","Signal heures creuses non détecté","I","Vérifier le câblage du signal HC."],
   ["W15","Coupure d'alimentation prolongée (date et paramètres perdus)","C","Régler l'heure et les paramètres : le code disparaît."],
   ["W21 / W22 / W23","Sondes (air, évaporateur haut / bas selon modèle)","T","Vérifier ou remplacer la sonde (technicien)."],
   ["Info 24","Température hors plage : PAC arrêtée pour la protéger","C","Pas une panne : l'appoint électrique prend le relais, la PAC repart seule."],
   ["W25 / Err25","Défaut pompe à chaleur (pressostat, compresseur)","T","Appoint actif en attendant ; technicien."],
   ["W30.1 à W30.5","Pompe à chaleur qui manque d'efficacité dans la chauffe","C","Vérifier entrée / sortie d'air et gaines, propreté de l'évaporateur ; sinon technicien (fluide)."]
  ]}
};
const CODES_PV={
 "Huawei SUN2000":{
  src:["Huawei SUN2000, manuels d'utilisation (Alarm Reference / dépannage)","https://manualslib.com/manual/1599035/Huawei-Sun2000-2ktl-L0.html?page=70"],
  read:"Les alarmes s'affichent dans l'application FusionSolar (ou SUN2000 / SmartLogger) avec leur numéro (Alarm ID). Sur l'onduleur, des voyants rouges signalent le défaut.",
  list:[
   ["2011","String inversé (polarité)","I","Vérifier la polarité des connecteurs MC4 du string concerné."],
   ["2012","Courant de retour sur un string","I","Vérifier la configuration des strings (nombre de panneaux, raccordement)."],
   ["2015","Perte d'un string","I","Connecteur MC4 débranché, fusible, câble coupé : contrôler le string."],
   ["2031","Phase court-circuitée à la terre (PE)","T","Contrôler le câble de sortie AC (isolement)."],
   ["2032","Perte du réseau","C","Coupure réseau, disjoncteur AC ouvert ou câble AC débranché : réenclencher, vérifier le coffret AC. L'onduleur repart seul au retour du réseau."],
   ["2033","Sous-tension réseau","C","Si occasionnel : réseau momentanément anormal, reprise automatique. Si fréquent : vérifier la tension et la section du câble AC."],
   ["2034","Surtension réseau","I","Si fréquent : câble AC trop long ou trop fin (chute de tension), tension réseau haute : vérifier ; contacter le gestionnaire de réseau si besoin."],
   ["2035","Déséquilibre de tension réseau (triphasé)","I","Vérifier les phases et la tension du réseau."],
   ["2036","Surfréquence réseau","C","Réseau anormal ; reprise automatique. Si répété : gestionnaire de réseau."],
   ["2061","Mise à la terre anormale","I","Neutre ou terre non raccordé : vérifier le câblage AC et la PE."],
   ["2062","Résistance d'isolement faible","I","Court-circuit entre panneaux et terre ou humidité : contrôler l'isolement des strings et la PE de l'onduleur. Peut apparaître par temps humide."],
   ["2063","Surchauffe de l'onduleur","C","Onduleur mal ventilé ou au soleil : dégager, ventiler le local."],
   ["2064","Défaut interne de l'appareil","T","Défaut non récupérable : SAV Huawei."],
   ["2065","Échec de mise à jour","I","Relancer la mise à jour depuis l'application."]
  ]},
 "Enphase (micro-onduleurs IQ8)":{
  src:["Enphase IQ8 Series, manuel d'installation et d'utilisation (voyants d'état)","https://www.manualslib.com/manual/2631531/Enphase-Iq8.html?page=24"],
  read:"Chaque micro-onduleur a un voyant côté connecteur. Le détail des événements se lit dans l'application Enphase (Installer App / Enlighten) via la passerelle IQ Gateway.",
  list:[
   ["Vert clignotant","Fonctionnement normal : réseau AC correct et communication avec la passerelle","C","Rien à faire."],
   ["Orange clignotant","Réseau AC correct mais pas de communication avec l'IQ Gateway","I","Vérifier la passerelle (alimentation, Wi-Fi / Ethernet, appairage)."],
   ["Rouge clignotant","Réseau AC absent ou hors tolérances","C","Vérifier le disjoncteur et le coffret AC, la tension du réseau."],
   ["Rouge fixe","« DC Resistance Low – Power Off » : défaut d'isolement côté DC","T","Défaut d'isolement panneau / câble : technicien ; réinitialisation via l'application après correction."]
  ]}
};
const CODES_IRVE={
 "Legrand Green'up":{
  src:["Legrand, voyants des bornes Green'up Home / Premium et notice TIC","https://www.legrand.fr/questions-frequentes/comment-fonctionne-une-borne-de-recharge-pour-vehicule-electrique"],
  read:"Le voyant en façade donne l'état de la borne. Le détail des erreurs est dans l'application (Home + Control ou EV Charge) et dans le tableau des erreurs de la notice.",
  list:[
   ["Vert","Borne prête pour la charge","C","Rien à faire."],
   ["Bleu","En charge, ou en attente d'autorisation (horaires, programmation)","C","Vérifier la programmation dans l'application si la charge ne démarre pas."],
   ["Rouge fixe","Défaut, par exemple mauvaise connexion de la fiche","C","Débrancher et rebrancher la fiche ; vérifier le cordon ou un défaut côté véhicule. Puis arrêt / réarmement (bouton STOP 5 s ou application), couper et remettre l'alimentation."],
   ["Rouge clignotant","Défaut ; sur borne avec gestion TIC : perte de communication avec la TIC du compteur","I","Vérifier le câble TIC (sortie téléinformation Linky vers l'entrée TIC de la borne, 30 m max)."],
   ["Blanc","Appairage du smartphone en cours","C","Terminer l'appairage dans l'application."],
   ["Éteint","Borne non alimentée ou en veille","I","Vérifier le disjoncteur et le différentiel dédiés."]
  ]},
 "Schneider EVlink Home":{
  src:["Schneider Electric, EVlink Home Smart – Guide d'utilisation (dépannage)","https://productinfo.se.com/wiser_home/evlink-home-smart_device-user-guide_wiser_home/French/EVlink%20Home%20Smart_Wiser%20Home_Device%20user%20guide_fr_0001083868.pdf"],
  read:"Une seule LED en façade : couleur et rythme donnent l'état. L'application Wiser Home / eSetup donne le détail.",
  list:[
   ["Vert fixe","Prête à charger (ou charge terminée)","C","Rien à faire."],
   ["Vert respiration lente","Pas connectée à Internet (version Smart)","C","Redémarrer et attendre 10 s ; Wi-Fi 2,4 GHz WPA2, vérifier SSID et mot de passe ; câble Ethernet ou répéteur si signal faible."],
   ["Bleu respiration lente","Charge en cours","C","Rien à faire."],
   ["Bleu impulsion lente","Charge suspendue","C","Programmation ou véhicule : vérifier dans l'application."],
   ["Rouge fixe","Arrêt ou erreur","C","Vérifier que le bouton Arrêt n'est pas verrouillé (tourner de 90°). Sinon couper l'alimentation, débrancher le véhicule, remettre l'alimentation, attendre le vert, rebrancher. Vérifier la terre (PE) de la borne."],
   ["Rouge clignotant","Câble TIC mal raccordé (France)","I","Vérifier le raccordement du câble TIC."],
   ["Éteinte","Pas d'alimentation, borne possiblement endommagée","T","Couper l'alimentation et contacter le service client Schneider."],
   ["Branchée sans charge","Connecteur mal inséré ou mauvaise séquence","C","Débrancher et rebrancher le connecteur côté véhicule ; respecter la séquence de connexion."]
  ]}
};
const CODES_CHAUD={
 "Saunier Duval / Vaillant":{
  src:["Notice d'installation et de maintenance Saunier Duval ThemaPlus Condens (annexe : codes de défaut)","https://izi-by-edf.fr/api/media/file/notice-installation-saunier-duval-themaplus-condens.pdf"],
  read:"Le code s'affiche en F.xxx (F.022) sur les modèles récents, F22 ou F.22 sur les anciens : c'est le même défaut. Réarmer avec la touche reset, 3 fois au plus ; si le code revient, appeler un chauffagiste. Pression d'eau normale : 1 à 2 bar, arrêt sous 0,8 bar.",
  list:[
   ["F.022 / F22","Manque d'eau ou pression trop basse","C","Remettre de l'eau jusqu'à 1,5 bar environ (robinet de remplissage), puis reset. Si ça redescend : fuite ou vase d'expansion, appeler un pro."],
   ["F.028 / F28","Pas de flamme à l'allumage","I","Vérifier que le robinet gaz est ouvert (et le compteur), reset une fois. Ensuite : pression gaz, électrodes, conduit de fumée, évacuation des condensats."],
   ["F.029 / F29","Flamme perdue en fonctionnement","I","Gaz coupé ou instable, conduit ou siphon de condensats bouché. Vérifier le gaz, reset ; sinon chauffagiste."],
   ["F.075 / F75","Pas de montée de pression au démarrage de la pompe","I","Air dans le circuit, pression basse ou pompe : purger, remettre en pression ; capteur ou pompe à contrôler par un pro."],
   ["F.020 / F20","Sécurité de surchauffe : la vanne gaz s'est fermée","T","Ne pas réarmer en boucle. Contrôle des sondes départ / retour, de la circulation et de la mise à la terre."],
   ["F.035","Conduit de fumée obstrué","T","Arrêter l'appareil : contrôle du conduit, de l'arrivée d'air et de l'évacuation des condensats par un pro."],
   ["F.000 / F.001","Sonde départ / retour coupée","T","Connecteur, câblage ou sonde à remplacer."],
   ["F.027","Flamme détectée brûleur éteint","T","Carte ou électrovanne gaz : intervention d'un pro."],
   ["F.049","Défaut de bus eBUS (thermostat)","I","Vérifier le câblage du thermostat eBUS (court-circuit, inversion)."]
  ]},
 "elm.leblanc / Bosch":{
  src:["Livre des codes de défaut Bosch / Junkers (chaudières à condensation)","https://www.bosch-homecomfort.com/be/media/country_pool/professionals/toolbox/bosch_codeboek_fr_lr.pdf"],
  read:"Code à 2 caractères sur l'écran ; réarmer en appuyant sur la touche reset (ou la touche « attention ») jusqu'à l'affichage de « - - ». Si le code revient, appeler un chauffagiste.",
  list:[
   ["EA","Pas de flamme détectée à l'allumage (verrouillage après 4 essais)","I","Robinet gaz ouvert ? Reset une fois. Ensuite : pression gaz, électrodes, conduit, réglage air/gaz par un pro."],
   ["E9","Limiteur de surchauffe ou de fumées déclenché","T","Pression d'eau, circulateur, conduit : contrôle par un pro, ne pas réarmer en boucle."],
   ["E2","Sonde de départ en défaut","T","Sonde ou câble à contrôler."],
   ["C6","Ventilateur trop lent ou trop rapide","T","Conduit de fumée, câble ou encrassement du ventilateur."],
   ["C7","Ventilateur à l'arrêt","T","Câble, connecteurs ou ventilateur bloqué."],
   ["D3","Thermostat externe ou pont ouvert, pompe de relevage en défaut","I","Vérifier le pont ou le thermostat de sécurité (plancher chauffant) et la pompe de relevage."],
   ["FA","Flamme détectée après la coupure du gaz","T","Bloc gaz, siphon des condensats, électrodes : intervention d'un pro."],
   ["Fd","Coupure de la tension secteur","C","Vérifier l'alimentation électrique (disjoncteur, prise)."],
   ["A8","Communication bus interrompue","I","Câble du thermostat ou du module."]
  ]}
};
const CODESETS={pacaa:CODES_CLIM,clim:CODES_CLIM,pac:CODES_PAC,ecs:CODES_ECS,pv:CODES_PV,irve:CODES_IRVE,gaz:CODES_CHAUD,chaudiere:CODES_CHAUD,plancheau:CODES_CHAUD};
const CQ={C:["Geste client","ok"],I:["Installateur","warn"],T:["Technicien / frigoriste","danger"]};
function codesCard(){
 const SET=CODESETS[state.cat]; if(!SET) return "";
 const brands=Object.keys(SET), b=SET[state.cbrand]?state.cbrand:brands[0], B=SET[b], led=/Vert|Rouge/.test(B.list[0][0]);
 return `<section class="card" aria-labelledby="h-codes"><div class="cardhead"><h2 class="cardtitle" id="h-codes">${led?"Voyants et codes par marque":"Codes erreur par marque"}</h2></div>
  <div class="seg brandseg" role="group" aria-label="Marque">${brands.map(x=>`<button type="button" data-cbrand="${esc(x)}" aria-pressed="${x===b}">${esc(x)}</button>`).join("")}</div>
  <label class="codesearch"><span>${led?"Voyant ou code":"Code affiché"}</span><input type="search" id="cq" placeholder="ex. ${esc(B.list[Math.min(2,B.list.length-1)][0])}" autocomplete="off" value="${esc(state.cq||"")}"></label>
  <p class="qhint" style="margin:0"><b>Lire le code :</b> ${esc(B.read)}</p>
  <div class="codelist" id="codelist">${B.list.map(([c,m,q,a])=>`<div class="coderow" data-code="${esc(c.toLowerCase())}" data-txt="${esc((c+" "+m+" "+a).toLowerCase())}"><span class="codebadge${c.length>6?" long":""}">${esc(c)}</span><div><b>${esc(m)}</b><p>${esc(a)}</p></div><span class="who ${CQ[q][1]}">${CQ[q][0]}</span></div>`).join("")}<p class="qhint" id="codenone" hidden>Code absent de cette liste : vérifier la marque, ou la notice du modèle.</p></div>
  <p class="qhint" style="margin:0">Avant tout : couper au disjoncteur 5 à 10 min et relancer une seule fois. Les codes peuvent varier selon la gamme et l'année : la notice du modèle fait foi. Source : <a href="${B.src[1]}" target="_blank" rel="noopener">${esc(B.src[0])} ↗</a></p>
 </section>`;
}
function codesFilter(){
 const i=$("cq"); if(!i) return; const v=i.value.trim().toLowerCase(); state.cq=i.value;
 let n=0; document.querySelectorAll("#codelist .coderow").forEach(r=>{const cv=srCode(v),cc=r.dataset.code.split(/\s*\/\s*|\s+ou\s+/).map(srCode),ok=!v||r.dataset.code===v||r.dataset.code.startsWith(v)||r.dataset.code.includes(" "+v)||r.dataset.code.includes("/ "+v)||(cv&&cc.some(x=>x===cv||x.startsWith(cv)))||(v.length>2&&r.dataset.txt.includes(v));r.hidden=!ok;if(ok)n++;});
 const z=$("codenone"); if(z) z.hidden=n>0;
}

/* ===================== SCHÉMA 3D : logement, systèmes et câblage ===================== */
const P3ROOM={sejour:"#fde9c8",chambre:"#dfe8fb",sdb:"#d4f0ef",cuisine:"#fbe0d5",entree:"#ece6f7",bureau:"#e3f1dc",wc:"#e9ecef",garage:"#e2e2de"};
const P3K={
 ecl:{n:"Éclairage",c:"#ffd600",h:2.55},pri:{n:"Prises",c:"#2979ff",h:0.12},chauf:{n:"Chauffage",c:"#ff1744",h:0.32},
 spec:{n:"Circuits spécialisés",c:"#ff6d00",h:0.22},vmc:{n:"VMC — extraction",c:"#050505",h:2.75},vmci:{n:"VMC — insufflation",c:"#050505",h:2.85},air:{n:"VMC — sortie de toit / air neuf",c:"#050505",h:2.95},cmd:{n:"Commandes et bus",c:"#c6ff00",h:2.35},frigo:{n:"Liaisons frigorifiques",c:"#00e5ff",h:2.25},
 hydro:{n:"Eau de chauffage",c:"#ff4081",h:0.18},com:{n:"Réseau RJ45",c:"#00e676",h:2.45},pv:{n:"Photovoltaïque",c:"#d500f9",h:2.65},
 ef:{n:"Eau froide",c:"#1565c0",h:0.07},ec:{n:"Eau chaude sanitaire",c:"#e65100",h:0.09},evac:{n:"Évacuations (EU / EV)",c:"#6d4c41",h:0.03}
};
/* lots du tableau des circuits : un circuit peut appartenir à plusieurs lots (ex. l'alimentation d'une PAC = électricité + chauffage) */
const P3LOTS=[["all","Tout"],["elec","Électricité"],["chauf","Chauffage"],["plomb","Plomberie"],["vent","Ventilation"],["com","Réseau"]];
function p3Lots(c){
 const k=c.kind,n=c.name||"";
 if(k==="ef"||k==="ec"||k==="evac")return ["plomb"];
 if(k==="chauf")return ["chauf","elec"];
 if(k==="hydro"||k==="frigo")return ["chauf"];
 if(k==="air")return /^CET/.test(n)?["plomb","vent"]:["vent"];
 if(k==="vmc"||k==="vmci")return ["vent"];
 if(k==="cmd")return /VMC/.test(n)?["vent"]:["chauf"];
 if(k==="com")return ["com"];
 if(k==="spec"){if(/PAC|Module hydraulique/.test(n))return ["elec","chauf"];if(/VMC/.test(n))return ["elec","vent"];if(/Chauffe-eau/.test(n))return ["elec","plomb"];}
 return ["elec"];
}
const p3InLot=(c,lot)=>!lot||lot==="all"||p3Lots(c).includes(lot);
/* repères normatifs affichés sous le tableau selon le lot choisi */
const P3NORM={
 all:["Choisir un lot (électricité, chauffage, plomberie…) pour n'afficher que ses circuits et ses repères normatifs. La maquette et le plan suivent le filtre."],
 elec:["NF C 15-100 : éclairage 8 points max par circuit (1,5 mm² / 16 A) ; prises 12 socles max en 2,5 mm² / 20 A (8 en 1,5 mm² / 16 A).","Circuits spécialisés : plaque 6 mm² / 32 A, four, lave-linge, lave-vaisselle 2,5 mm² / 20 A chacun sur leur propre circuit.","Interrupteurs différentiels 30 mA : 8 circuits maximum chacun ; type A pour plaque, lave-linge et borne (type F conseillé pour PAC et lave-linge).","Tableau dans la GTL, 20 % de place libre ; organes de commande entre 1,00 et 1,80 m (0,75 à 1,30 m en logement accessible PMR)."],
 chauf:["Radiateurs électriques : 3 500 W max en 1,5 mm² / 16 A, 4 500 W max en 2,5 mm² / 20 A, fil pilote dans la même gaine, sortie de câble (pas de prise).","PAC : circuit dédié depuis le tableau, différentiel 30 mA (type F conseillé), disjoncteur courbe C au calibre de la notice, sectionneur près de l'unité extérieure.","Liaisons frigorifiques : cuivre frigorifique isolé, tirage au vide ; manipulation des fluides réservée à un professionnel titulaire de l'attestation de capacité.","Réseau d'eau de chauffage : soupape 3 bar, vase d'expansion, purgeurs, pot à boues ; remplissage par disconnecteur CA (NF EN 1717).","Neuf : le système de chauffage est fixé par l'étude thermique RE2020."],
 plomb:["NF DTU 60.1 / 60.11 : pression conseillée de 1 à 3 bar aux points de puisage ; réducteur de pression au-delà de 3 bar (groupe de sécurité du chauffe-eau taré à 7 bar).","Distribution en pieuvre depuis la nourrice : un tube par point (multicouche ou PER Ø 16, Ø 20 pour une baignoire), sous fourreau, sans raccord noyé, robinet d'arrêt par départ.","Chauffe-eau : groupe de sécurité NF taré à 7 bar sur l'eau froide, évacuation par siphon ou entonnoir, raccords diélectriques sur cuve acier.","Eau chaude (arrêté du 30 nov. 2005) : 50 °C max aux points des pièces de toilette (mitigeur thermostatique ou limiteur), 60 °C max ailleurs ; au-delà de 3 L entre production et puisage, bouclage ou traçage.","Évacuations NF DTU 60.11 / 60.33 (PVC) : lavabo Ø 32, évier, douche, baignoire, lave-linge et lave-vaisselle Ø 40, WC Ø 100 ; pente de 1 à 3 cm/m ; un siphon par appareil.","Chute Ø 100 prolongée en ventilation primaire hors toiture ; collecteur enterré pente ≥ 1 cm/m, regard à chaque changement de direction.","Protection du réseau public (NF EN 1717) : clapet anti-retour EA après compteur, robinet extérieur avec anti-retour et purge hors gel.","Salle d'eau : canalisations métalliques reliées à la liaison équipotentielle (NF C 15-100)."],
 vent:["Arrêté du 24 mars 1982 : extraction en pièces humides (cuisine, salle de bain, WC), entrées d'air dans les pièces sèches, détalonnage des portes.","VMC en fonctionnement permanent : circuit dédié 2 A, pas d'interrupteur sur le circuit (commande 2 vitesses en cuisine uniquement).","NF DTU 68.3 : gaines isolées dans les volumes non chauffés, rayons de courbure larges, rejet hors toiture ; en double flux, prise d'air neuf éloignée du rejet."],
 com:["NF C 15-100 : coffret de communication dans la GTL, au moins 1 prise RJ45 par pièce principale (2 dans le séjour), câblage en étoile.","Câble catégorie 6 minimum, 100 m max par lien ; grade 2TV (télévision + données) en logement neuf."]
};
const P3DEF=()=>({log:"maison",rooms:[{p:"entree",s:8,q:1},{p:"sejour",s:30,q:1},{p:"cuisine",s:12,q:1},{p:"chambre",s:11,q:3},{p:"sdb",s:6,q:1},{p:"wc",s:3,q:1},{p:"garage",s:20,q:1}],sys:{chauf:"rad",ce:"elec",vmc:"sf",ecl:1,pri:1,spec:1,irve:1,pv:0,com:1,eau:1}});
function p3H(){if(!state.house)state.house=P3DEF();return state.house;}
function p3Model(H){
 const nm=t=>(HPIECES.find(p=>p[0]===t)||[t,t])[1];
 const order=["entree","sejour","cuisine","chambre","bureau","sdb","wc","garage"];
 const list=[];H.rooms.filter(r=>+r.s>0).sort((a,b)=>order.indexOf(a.p)-order.indexOf(b.p)).forEach(r=>{const q=Math.max(1,Math.round(+r.q||1));for(let k=0;k<q;k++)list.push({type:r.p,area:+r.s,name:nm(r.p)+(q>1?" "+(k+1):"")});});
 if(!list.length) return null;
 const tot=list.reduce((k,r)=>k+r.area,0), D=4.2, Wmax=Math.max(9,Math.sqrt(tot)*1.45);
 const rows=[[]];let x=0;list.forEach(r=>{const w=Math.max(1.4,r.area/D);if(x+w>Wmax&&rows.at(-1).length){rows.push([]);x=0;}rows.at(-1).push({...r,w});x+=w;});
 const W=Math.max(...rows.map(rw=>rw.reduce((k,r)=>k+r.w,0)));
 rows.forEach((rw,i)=>{const s=W/rw.reduce((k,r)=>k+r.w,0);let xx=0;rw.forEach(r=>{r.w*=s;r.x=xx;r.z=i*D;r.d=D;xx+=r.w;});});
 const rooms=rows.flat(), Dz=rows.length*D, S=H.sys, els=[], circ=[];
 const by=t=>rooms.filter(r=>r.type===t), first=(...t)=>{for(const k of t){const r=rooms.find(x=>x.type===k);if(r)return r;}return rooms[0];};
 const ent=first("entree","sejour"), T={x:ent.x+0.45,y:1.3,z:ent.z+0.06};
 const add=(o)=>{els.push(o);return o;};
 const tab=add({t:"tab",x:T.x,y:T.y,z:T.z,lab:"Tableau électrique (GTL)",room:ent.name});
 const C=(kind,name,cable,prot,list)=>{const c={kind,name,cable,prot,els:list};circ.push(c);return c;};
 const vm=S.vmc===1?"sf":(S.vmc||0), ceT=S.ce===1?"elec":(S.ce||0);
 let mi=0;const mod=lab=>add({t:"mod",x:T.x-0.19+0.19*(mi%3),y:0.82-0.15*Math.floor(mi++/3),z:T.z+0.05,lab,room:ent.name+" (tableau)"});
 const per=(r,n,y,inset=0.08)=>{const P=2*(r.w+r.d),pts=[];for(let i=0;i<n;i++){let s=(i+0.5)*P/n,px,pz;if(s<r.w){px=r.x+s;pz=r.z+inset;}else if(s<r.w+r.d){px=r.x+r.w-inset;pz=r.z+s-r.w;}else if(s<2*r.w+r.d){px=r.x+r.w-(s-r.w-r.d);pz=r.z+r.d-inset;}else{px=r.x+inset;pz=r.z+r.d-(s-2*r.w-r.d);}pts.push({x:px,y,z:pz});}return pts;};
 /* éclairage */
 if(S.ecl){const pts=[];rooms.forEach(r=>{const n=r.type==="sejour"&&r.area>25?2:1;const vv=["sejour","entree"].includes(r.type);add({t:"sw",x:r.x+0.3,y:1.1,z:r.z+0.08,lab:vv?"Interrupteur va-et-vient (2 navettes)":"Interrupteur simple allumage",room:r.name});if(vv)add({t:"sw",x:r.x+r.w-0.3,y:1.1,z:r.z+r.d-0.08,lab:"Interrupteur va-et-vient (2ᵉ point de commande)",room:r.name});for(let i=0;i<n;i++)pts.push(add({t:"light",x:r.x+r.w*(i+1)/(n+1),y:2.5,z:r.z+r.d/2,lab:"Point lumineux (DCL)",room:r.name}));});
  for(let i=0;i<pts.length;i+=8){const g=pts.slice(i,i+8);C("ecl",`Éclairage ${i/8+1}`,"3G1,5 (ou H07V 1,5 mm² sous ICTA Ø 16)","Disj. 16 A",g);}}
 /* prises */
 if(S.pri){const so=[];const cu=[];rooms.forEach(r=>{const n={sejour:Math.min(8,Math.max(5,Math.ceil(r.area/4))),chambre:3,bureau:3,cuisine:6,entree:1,sdb:1,wc:0,garage:1}[r.type]||1;per(r,n,0.3).forEach(p=>{const e=add({t:"sock",...p,lab:"Prise 2P+T 16 A",room:r.name});(r.type==="cuisine"?cu:so).push(e);});});
  for(let i=0;i<so.length;i+=12)C("pri",`Prises ${i/12+1}`,"3G2,5 (12 socles max)","Disj. 20 A",so.slice(i,i+12));
  if(cu.length)C("pri","Prises cuisine (plan de travail)","3G2,5 — circuit dédié","Disj. 20 A",cu);}
 /* spécialisés */
 if(S.spec){const k=first("cuisine");const sp=[["plaque","Plaque de cuisson","3G6 (mono)","Disj. 32 A",0.25],["four","Four","3G2,5","Disj. 20 A",0.45],["lv","Lave-vaisselle","3G2,5","Disj. 20 A",0.65]];
  sp.forEach(([t,l,cb,pr,f])=>C("spec",l,cb,pr,[add({t,x:k.x+k.w*f,y:0.45,z:k.z+k.d-0.35,lab:l,room:k.name})]));
  const r=first("garage","wc","sdb");C("spec","Lave-linge","3G2,5","Disj. 20 A",[add({t:"ll",x:r.x+r.w-0.5,y:0.45,z:r.z+0.5,lab:"Lave-linge",room:r.name})]);}
 if(ceT){const r=first("garage","wc","sdb"),th=ceT==="thermo";const ce=add({t:th?"cet":"ce",x:r.x+0.45,y:th?1.0:0.85,z:r.z+r.d-0.45,lab:th?"Chauffe-eau thermodynamique (CET)":"Chauffe-eau électrique",room:r.name});
  C("spec",th?"Chauffe-eau thermodynamique":"Chauffe-eau électrique",th?"3G2,5 — alimentation permanente (programmation HC dans l'appareil)":"3G2,5 + contacteur J/N (commande 2 A)","Disj. 20 A",[ce]);
  if(!th){mod("Contacteur jour/nuit (heures creuses)");}
  else{const back=(Dz-(r.z+r.d))<r.z, zz=back?Dz+0.12:-0.12;[["Aspiration",-0.25],["Rejet",0.25]].forEach(([n,o])=>{const gr=add({t:"grille",x:ce.x+o,y:2.2,z:zz,lab:`Grille ${n.toLowerCase()} Ø 160 en façade (CET sur air extérieur)`,room:"Façade"});C("air",`CET — ${n} Ø 160`,"Gaine isolée Ø 160 (longueur max : notice)","—",[gr]).from=ce;});}}
 /* VMC */
 if(vm){const cx=W/2,cz=Dz/2,df=vm==="df",rj=df?160:125;
  const cais=add({t:df?"vmcdf":"vmcbox",x:cx,y:2.95,z:cz,lab:df?"Caisson VMC double flux (échangeur, combles)":"Caisson VMC simple flux hygro (combles)",room:"Combles"});
  C("spec",df?"VMC double flux":"VMC simple flux","3G1,5 — jamais coupée","Disj. 2 A",[cais]);
  rooms.filter(r=>["cuisine","sdb","wc"].includes(r.type)).forEach(r=>{const d=r.type==="cuisine"?125:80;const e=add({t:"bouche",x:r.x+r.w/2+0.4,y:2.5,z:r.z+r.d/2+0.4,lab:`Bouche d'extraction Ø ${d}${df?"":" hygroréglable"}${r.type==="cuisine"?" — grand débit cuisine":""}`,room:r.name});C("vmc","Extraction "+r.name,`Gaine isolée Ø ${d}`,"—",[e]).from=cais;});
  const dry=rooms.filter(r=>["sejour","chambre","bureau"].includes(r.type));
  if(df)dry.forEach(r=>{const e=add({t:"bouchei",x:r.x+r.w/2-0.4,y:2.5,z:r.z+r.d/2-0.4,lab:"Bouche d'insufflation Ø 80",room:r.name});C("vmci","Insufflation "+r.name,"Gaine isolée Ø 80","—",[e]).from=cais;});
  else dry.forEach(r=>add({t:"ea",x:r.x+r.w/2,y:2.15,z:r.z+0.1,lab:"Entrée d'air hygroréglable (menuiserie)",room:r.name}));
  const sr=add({t:"toit",x:cx+0.9,y:3.7,z:cz,lab:`Sortie de toit — rejet air vicié Ø ${rj}`,room:"Toiture"});
  C("air",`Rejet air vicié Ø ${rj}`,`Gaine isolée Ø ${rj}`+(df?"":" (Ø 160 si le caisson le demande)"),"—",[sr]).from=cais;
  if(df){const an=add({t:"toit",x:cx-0.9,y:3.7,z:cz,lab:"Prise d'air neuf Ø 160 (toiture ou façade, à distance du rejet)",room:"Toiture"});C("air","Prise d'air neuf Ø 160","Gaine isolée Ø 160","—",[an]).from=cais;}
  const k=first("cuisine");const cm=add({t:"sw2",x:k.x+0.65,y:1.1,z:k.z+0.08,lab:df?"Commande VMC double flux (boost / programmation)":"Commande 2 vitesses VMC (grande vitesse en cuisine)",room:k.name});
  C("cmd",df?"Commande VMC double flux":"Commande 2 vitesses VMC",df?"Câble bus selon notice (ou commande radio)":"5G1,5 (L, N, petite vitesse, grande vitesse) — ou commande temporisée","—",[cm]).from=cais;}
 /* chauffage */
 const A=typeof fullAnswers==="function"?fullAnswers("chauffage"):{iso:"moyenne",haut:"2.5",usage:"perm",budget:"mid"};
 const heat=rooms.filter(r=>!["garage"].includes(r.type));
 if(S.chauf==="rad"||S.chauf==="plancher"){const dv=[];heat.forEach(r=>{if(S.chauf==="plancher"&&r.type!=="sdb"){const w=Math.round(r.area*100/50)*50;dv.push({w,e:add({t:"thermo",x:r.x+r.w-0.3,y:1.5,z:r.z+0.08,lab:`Thermostat plancher ${w} W`,room:r.name,floor:r})});return;}const x=hRoom({p:r.type,s:r.area,t:"auto"},A);for(let i=0;i<x.n;i++)dv.push({w:x.each,e:add({t:x.type==="sechesv"?"ssv":"rad",x:r.x+r.w*(i+1)/(x.n+1),y:0.45,z:r.z+r.d-0.12,lab:`${HT[x.type].t} ${x.each} W`,room:r.name})});});
  let cur=null;const cap=S.chauf==="plancher"?5400:4500;dv.forEach(d=>{if(!cur||cur.w+d.w>cap||S.chauf==="plancher"){cur={w:0,list:[]};cur.idx=circ.filter(c=>c.kind==="chauf").length+1;circ.push(cur.c={kind:"chauf",name:"",cable:"",prot:"",els:cur.list});}cur.w+=d.w;cur.list.push(d.e);cur.c.w=cur.w;});
  circ.filter(c=>c.kind==="chauf").forEach((c,i)=>{const w=c.w;c.name=`Chauffage ${i+1} (${w} W)`;if(S.chauf==="plancher"){c.cable=w<=1700?"3G1,5":w<=3400?"3G2,5":w<=4200?"3G4":"3G6";c.prot=w<=1700?"Disj. 16 A":w<=3400?"Disj. 20 A":w<=4200?"Disj. 25 A":"Disj. 32 A";}else{c.cable=(w<=3500?"4G1,5":"4G2,5")+" (fil pilote)";c.prot=w<=3500?"Disj. 16 A":"Disj. 20 A";}});}
 const UE=add({t:"ue",x:W/2,y:0.35,z:Dz+0.9,lab:"Unité extérieure PAC",room:"Extérieur",hide:!(S.chauf==="pacaa"||S.chauf==="pacae")});
 if(S.chauf==="pacaa"){const ui=heat.filter(r=>!["sdb","wc","entree"].includes(r.type)).map(r=>add({t:"split",x:r.x+r.w/2,y:2.15,z:r.z+r.d-0.15,lab:"Unité intérieure murale",room:r.name}));
  C("spec","PAC air/air (unité extérieure)","R2V 3G2,5 à 3G6 selon notice","Diff. 30 mA type F + disj. selon notice",[UE]);
  ui.forEach((u,i)=>{const c=C("frigo","Liaison "+u.room,`${LIAI(2.5).d} + câble 4G1,5`,"—",[u]);c.from=UE;});
  heat.filter(r=>r.type==="sdb").forEach(r=>C("chauf","Sèche-serviettes "+r.name,"3G1,5","Disj. 16 A",[add({t:"ssv",x:r.x+r.w/2,y:0.9,z:r.z+r.d-0.12,lab:"Sèche-serviettes",room:r.name})]));}
 if(S.chauf==="pacae"){const mr=first("garage","wc","entree");const mod=add({t:"module",x:mr.x+mr.w-0.5,y:1.0,z:mr.z+mr.d-0.4,lab:"Module hydraulique",room:mr.name});
  C("spec","PAC air/eau (unité extérieure)","R2V 3G selon notice","Diff. 30 mA type F + disj. selon notice",[UE]);C("spec","Module hydraulique / appoint","3G selon notice","Disj. selon notice",[mod]);
  const rads=heat.map(r=>add({t:"radeau",x:r.x+r.w/2,y:0.45,z:r.z+r.d-0.12,lab:"Radiateur eau basse température",room:r.name}));
  const c=C("hydro","Circuit eau de chauffage","Tube multicouche / PER (aller-retour)","—",rads);c.from=mod;const l=C("frigo","Liaison UE ↔ module","Liaisons frigo ou eau selon modèle (split / monobloc)","—",[mod]);l.from=UE;}
 /* commandes du chauffage */
 const sj=first("sejour","chambre");
 if(S.chauf==="rad")mod("Programmateur / gestionnaire fil pilote (modulaire)");
 if(S.chauf==="plancher")mod("Gestionnaire d'énergie / délestage (option)");
 if(S.chauf==="pacaa")add({t:"telec",x:sj.x+0.9,y:1.5,z:sj.z+0.08,lab:"Télécommande murale / thermostat PAC (option filaire)",room:sj.name});
 if(S.chauf==="pacae"){const md=els.find(e=>e.t==="module");const th=add({t:"thermo",x:sj.x+0.9,y:1.5,z:sj.z+0.08,lab:"Thermostat d'ambiance PAC (filaire ou radio)",room:sj.name});if(md)C("cmd","Thermostat d'ambiance PAC","Câble 2 × 1 mm² ou bus selon notice (radio possible)","—",[th]).from=md;}
 /* IRVE */
 if(S.irve){const g=rooms.find(r=>r.type==="garage");const p=g?{x:g.x+g.w-0.1,y:1.2,z:g.z+g.d/2}:{x:W+0.6,y:1.0,z:0.6};C("spec","Borne de recharge","R2V 3G6 mini (7,4 kW, notice)","Diff. 30 mA dédié (B, ou A/F si détection 6 mA DC) + disj. 32 A",[add({t:"irve",...p,lab:"Borne de recharge VE",room:g?g.name:"Extérieur"})]);mod("Pilotage de la borne (heures creuses / délestage)");}
 /* PV */
 if(S.pv&&H.log==="maison"){const pv=add({t:"pv",x:W*0.62,y:3.9,z:Dz*0.72,lab:"Champ photovoltaïque (toiture)",room:"Toiture",big:{w:Math.min(W*0.4,5),d:Math.min(Dz*0.3,2.6)}});const r=first("garage","entree");const ond=add({t:"ond",x:r.x+0.9,y:1.3,z:r.z+0.08,lab:"Onduleur / coffrets DC-AC",room:r.name});
  const dc=C("pv","Câble solaire DC (panneaux → onduleur)","Câble solaire 4 ou 6 mm²","Coffret DC",[ond]);dc.from=pv;C("spec","Onduleur (AC)","R2V 3G selon onduleur","Coffret AC + disj. dédié",[ond]);}
 /* réseau */
 {const g=[0,1].map(i=>add({t:"sock",x:T.x+0.42+0.16*i,y:0.95,z:T.z,lab:"Prise 2P+T 16 A de la GTL (box, équipements de communication)",room:ent.name}));C("pri","Prises GTL / communication (2 PC)","3G1,5","Disj. 16 A",g);}
 if(S.com){const com=add({t:"com",x:T.x+0.75,y:1.3,z:T.z,lab:"Coffret de communication (grade 2TV)",room:ent.name});add({t:"dtio",x:T.x+0.75,y:0.75,z:T.z,lab:"DTIO / PTO + box opérateur (arrivée fibre ou cuivre)",room:ent.name});
  rooms.forEach(r=>{const n=r.type==="sejour"?2:["chambre","bureau"].includes(r.type)?1:0;per(r,n,0.32,0.09).forEach(p=>{const e=add({t:"rj45",x:Math.min(r.x+r.w-0.2,Math.max(r.x+0.2,p.x+0.25)),y:0.32,z:p.z,lab:"Prise RJ45",room:r.name});const c=C("com","RJ45 "+r.name,"Câble cat. 6 (étoile, 100 m max)","—",[e]);c.from=com;});});}
 /* plomberie : arrivée, nourrice (pieuvre), eau chaude depuis le chauffe-eau, évacuations jusqu'à la chute (NF DTU 60.1 / 60.11) */
 if(S.eau!==0){const mai=H.log==="maison",wet=rooms.filter(r=>["cuisine","sdb","wc"].includes(r.type));
  if(wet.length){const src=first("garage","cuisine","entree"),front=src.z<0.01;
   const cpt=add({t:"cpt",x:src.x+0.25,y:0.5,z:src.z+0.1,lab:mai?"Arrivée d'eau : compteur (regard en limite de propriété), robinet d'arrêt général, clapet anti-retour EA, filtre":"Arrivée d'eau du logement (gaine palière) : robinet d'arrêt, compteur divisionnaire, clapet anti-retour EA",room:src.name});
   const nour=add({t:"nour",x:src.x+0.75,y:0.6,z:src.z+0.1,lab:"Nourrice eau froide (un robinet d'arrêt par départ) + réducteur de pression si > 3 bar",room:src.name});
   C("ef","Arrivée d'eau générale",mai?"Tube PE Ø 25 enterré (0,80 m, hors gel) puis multicouche 26 × 3":"Tube multicouche 20 × 2 (gaine palière → nourrice)","Robinet d'arrêt + clapet EA + filtre",[nour]).from=cpt;
   const ceE=els.find(e=>e.t==="ce"||e.t==="cet");
   if(ceE)C("ef","Eau froide → chauffe-eau","Tube multicouche 20 × 2","Groupe de sécurité NF 7 bar",[ceE]).from=nour;
   const wr=first("wc","sdb"),chute=add({t:"chute",x:wr.x+0.15,y:1.25,z:wr.z+0.15,lab:mai?"Chute EU / EV Ø 100 (ventilée en toiture)":"Raccordement à la chute collective Ø 100",room:wr.name});
   const P=[];/* points d'eau : [élément, eau froide, eau chaude, Ø évacuation] */
   by("cuisine").forEach(r=>{P.push([add({t:"evier",x:r.x+r.w*0.85,y:0.9,z:r.z+r.d-0.35,lab:"Évier (EF + EC, évacuation Ø 40)",room:r.name}),1,1,40]);});
   by("sdb").forEach(r=>{const bain=r.area>=7;P.push([add({t:"lavabo",x:r.x+0.4,y:0.85,z:r.z+r.d-0.3,lab:"Lavabo (EF + EC, évacuation Ø 32)",room:r.name}),1,1,32]);
    P.push([add(bain?{t:"bain",x:r.x+r.w-0.45,y:0.28,z:r.z+r.d-0.95,lab:"Baignoire (EF + EC Ø 20, évacuation Ø 40)",room:r.name}:{t:"douche",x:r.x+r.w-0.5,y:0.04,z:r.z+r.d-0.5,lab:"Douche (EF + EC, évacuation Ø 40)",room:r.name}),1,1,40]);});
   (by("wc").length?by("wc"):by("sdb").slice(0,1)).forEach(r=>P.push([add({t:"wc",x:r.x+r.w/2,y:0.2,z:r.z+0.4,lab:"WC (EF, robinet flotteur ; évacuation Ø 100)",room:r.name}),1,0,100]));
   els.filter(e=>e.t==="ll"||e.t==="lv").forEach(e=>P.push([e,1,0,40]));
   const rmOrd=[...new Set(P.map(p=>p[0].room))];
   rmOrd.forEach(rn=>{const L=P.filter(p=>p[0].room===rn),bain=L.some(p=>p[0].t==="bain"),sdb=/Salle de bain/.test(rn);
    const ef=L.filter(p=>p[1]).map(p=>p[0]),ec=L.filter(p=>p[2]).map(p=>p[0]);
    if(ef.length)C("ef","Eau froide — "+rn,bain?"Tube multicouche 16 × 2 (20 × 2 pour la baignoire)":"Tube multicouche 16 × 2 (ou PER Ø 16)","Robinet d'arrêt par départ",ef).from=nour;
    if(ec.length&&ceE)C("ec","Eau chaude — "+rn,bain?"Tube multicouche 16 × 2 calorifugé (20 × 2 baignoire)":"Tube multicouche 16 × 2 calorifugé",sdb?"Mitigeur thermostatique (50 °C max)":"60 °C max au puisage",ec).from=ceE;
    [...new Set(L.map(p=>p[3]))].sort((a,b)=>a-b).forEach(d=>C("evac",`Évacuation Ø ${d} — ${rn}`,`Tube PVC Ø ${d} (pente 1 à 3 cm/m)`,"Siphon par appareil",L.filter(p=>p[3]===d).map(p=>p[0])).from=chute);});
   if(ceE)C("evac","Évacuation groupe de sécurité","Tube PVC Ø 32 + siphon / entonnoir","Garde d'eau (siphon)",[ceE]).from=chute;
   if(mai){const rob=add({t:"rob",x:src.x+0.5,y:0.6,z:front?-0.08:Dz+0.08,lab:"Robinet extérieur (anti-retour HA, purge hors gel)",room:"Extérieur"});C("ef","Robinet extérieur","Tube multicouche 16 × 2 (ou PER Ø 16)","Robinet de purge + anti-retour (NF EN 1717)",[rob]).from=nour;
    const vp=add({t:"toit",x:chute.x,y:3.7,z:chute.z,lab:"Ventilation primaire de chute Ø 100 (sortie hors toiture)",room:"Toiture"});C("evac","Ventilation primaire","Tube PVC Ø 100 prolongé hors toiture","Chapeau de ventilation",[vp]).from=chute;
    const fr=chute.z<Dz/2,rg=add({t:"regard",x:chute.x,y:0,z:fr?-0.6:Dz+0.6,lab:"Regard de branchement (tout-à-l'égout ou assainissement non collectif)",room:"Extérieur"});C("evac","Collecteur → regard","Tube PVC Ø 100 enterré (pente ≥ 1 cm/m)","Regard à chaque changement de direction",[rg]).from=chute;}}}
 /* tracé et longueurs */
 const rt=(a,b,h)=>[[a.x,a.y,a.z],[a.x,h,a.z],[b.x,h,a.z],[b.x,h,b.z],[b.x,b.y,b.z]];
 circ.forEach((c,i)=>{const K=P3K[c.kind],h=K.h+((i%5)-2)*0.02;let from=c.from||tab;const pts=[];
  const rem=[...c.els];let cur=from;while(rem.length){rem.sort((u,v)=>(Math.abs(u.x-cur.x)+Math.abs(u.z-cur.z))-(Math.abs(v.x-cur.x)+Math.abs(v.z-cur.z)));const nx=rem.shift();const seg=rt(cur,nx,c.kind==="pv"?3.3:c.kind==="air"&&nx.y>3?Math.max(h,cur.y):h);if(!pts.length)pts.push(seg[0]);pts.push(...seg.slice(1));if(!["com","frigo","vmc","vmci","air","cmd","ef","ec"].includes(c.kind))cur=nx;}
  c.pts=pts;let L=0;for(let k=1;k<pts.length;k++)L+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1],pts[k][2]-pts[k-1][2]);c.len=Math.ceil(L*1.1);});
 return {rooms,els,circ,W,Dz,T};
}
/* ===================== MAQUETTE 3D RÉALISTE + PLAN 2D (module) ===================== */
const P3V = (() => {
let D = null, KN = null, ELKIND = [], KINDS = [], ROWS = [];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt = (n, d = 2) => n.toFixed(d).replace(".", ",");
/* fiches : hauteurs de pose usuelles (NF C 15-100 et usages) */
const HAUT = {
  sock: "Axe à 0,30 m (≥ 5 cm du sol fini pour un socle 16 A)", sw: "Commande entre 0,90 et 1,30 m (logement neuf)",
  light: "Point de centre DCL au plafond", rad: "Sous la fenêtre, ~0,15 m du sol", rj45: "Comme une prise : ~0,30 m",
  tab: "Organes de commande entre 1,00 et 1,80 m (0,75 à 1,30 m en logement PMR)", sw2: "À côté de l'interrupteur de la cuisine, ~1,10 m",
  bouche: "En partie haute, au plafond ou en haut de mur", ea: "En haut de menuiserie", thermo: "~1,50 m, loin des sources de chaleur",
  plaque: "Sortie de câble 32 A derrière le plan de travail", irve: "Selon notice, souvent 0,90 à 1,20 m",
  evier: "Plan de travail ~0,90 m ; évacuation Ø 40", lavabo: "Plan de vasque ~0,85 m ; évacuation Ø 32", wc: "Alimentation ~0,15 à 0,20 m ; évacuation Ø 100",
  douche: "Receveur : évacuation Ø 40", bain: "Évacuation Ø 40, trappe de visite", cpt: "Compteur protégé du gel et accessible", nour: "Nourrice accessible (trappe), un robinet par départ",
  rob: "Robinet purgeable hors gel", chute: "Chute Ø 100 verticale, ventilée en toiture", regard: "En limite de propriété, accessible"
};

const GEO = () => ({
  light: () => new THREE.SphereGeometry(0.11, 16, 12), sw: () => new THREE.BoxGeometry(0.09, 0.09, 0.035), sock: () => new THREE.BoxGeometry(0.1, 0.1, 0.035),
  rad: () => new THREE.BoxGeometry(0.9, 0.55, 0.08), radeau: () => new THREE.BoxGeometry(0.9, 0.55, 0.1), ssv: () => new THREE.BoxGeometry(0.5, 0.9, 0.08),
  split: () => new THREE.BoxGeometry(0.85, 0.28, 0.2), ue: () => new THREE.BoxGeometry(0.9, 0.7, 0.35), ce: () => new THREE.CylinderGeometry(0.28, 0.28, 1.2, 24),
  cet: () => new THREE.CylinderGeometry(0.32, 0.32, 1.75, 24), tab: () => new THREE.BoxGeometry(0.5, 0.7, 0.12), com: () => new THREE.BoxGeometry(0.38, 0.5, 0.1),
  vmcbox: () => new THREE.BoxGeometry(0.6, 0.3, 0.6), vmcdf: () => new THREE.BoxGeometry(0.85, 0.45, 0.75), bouche: () => new THREE.CylinderGeometry(0.1, 0.1, 0.04, 20),
  bouchei: () => new THREE.CylinderGeometry(0.1, 0.1, 0.04, 20), plaque: () => new THREE.BoxGeometry(0.58, 0.04, 0.5), four: () => new THREE.BoxGeometry(0.58, 0.58, 0.55),
  lv: () => new THREE.BoxGeometry(0.58, 0.82, 0.57), ll: () => new THREE.BoxGeometry(0.6, 0.85, 0.6), irve: () => new THREE.BoxGeometry(0.3, 0.45, 0.15),
  ond: () => new THREE.BoxGeometry(0.45, 0.55, 0.15), module: () => new THREE.BoxGeometry(0.5, 0.8, 0.4), rj45: () => new THREE.BoxGeometry(0.09, 0.09, 0.035),
  thermo: () => new THREE.BoxGeometry(0.09, 0.12, 0.03), ea: () => new THREE.BoxGeometry(0.45, 0.05, 0.07), toit: () => new THREE.CylinderGeometry(0.13, 0.13, 0.6, 16),
  sw2: () => new THREE.BoxGeometry(0.1, 0.14, 0.035), mod: () => new THREE.BoxGeometry(0.17, 0.12, 0.06), grille: () => new THREE.BoxGeometry(0.3, 0.3, 0.04),
  dtio: () => new THREE.BoxGeometry(0.3, 0.3, 0.07), telec: () => new THREE.BoxGeometry(0.09, 0.13, 0.025),
  evier: () => new THREE.BoxGeometry(0.8, 0.2, 0.5), lavabo: () => new THREE.BoxGeometry(0.6, 0.18, 0.45), douche: () => new THREE.BoxGeometry(0.9, 0.08, 0.9),
  bain: () => new THREE.BoxGeometry(0.75, 0.55, 1.7), wc: () => new THREE.BoxGeometry(0.38, 0.4, 0.6), cpt: () => new THREE.BoxGeometry(0.25, 0.2, 0.12),
  nour: () => new THREE.BoxGeometry(0.5, 0.12, 0.12), rob: () => new THREE.BoxGeometry(0.06, 0.12, 0.1), chute: () => new THREE.CylinderGeometry(0.055, 0.055, 2.5, 16),
  regard: () => new THREE.BoxGeometry(0.45, 0.1, 0.45)
});
const SYSBLK = "#151515";
const ECOL = { light: "#ffd23f", sw: "#ffffff", sock: "#ffffff", rad: SYSBLK, radeau: SYSBLK, ssv: SYSBLK, split: SYSBLK, ue: SYSBLK, ce: SYSBLK, cet: SYSBLK,
  tab: SYSBLK, com: SYSBLK, vmcbox: SYSBLK, vmcdf: SYSBLK, bouche: "#0a0a0a", bouchei: "#0a0a0a", plaque: SYSBLK, four: SYSBLK, lv: SYSBLK, ll: SYSBLK,
  irve: SYSBLK, ond: SYSBLK, module: SYSBLK, rj45: "#2e9d3a", thermo: "#ffffff", ea: "#ffffff", toit: "#0a0a0a", sw2: "#00897b", mod: SYSBLK, grille: "#0a0a0a",
  dtio: SYSBLK, telec: "#ffffff", evier: "#b0bec5", lavabo: "#fafafa", douche: "#fafafa", bain: "#fafafa", wc: "#fafafa", cpt: "#1565c0",
  nour: "#b87333", rob: "#b87333", chute: "#9e9e9e", regard: "#616161" };

/* un équipement en 3D ; dy décale verticalement (vue éclatée) */
function mkEl(e, i, dy = 0, mat) {
  if (e.t === "pv") {
    const m = new THREE.Mesh(new THREE.BoxGeometry(e.big.w, 0.05, e.big.d), mat ? mat("#23395d") : new THREE.MeshStandardMaterial({ color: "#1d3557", metalness: 0.4, roughness: 0.35 }));
    m.position.set(e.x, e.y + dy, e.z); m.rotation.x = -0.25; m.userData = { el: i }; return m;
  }
  const f = GEO()[e.t]; if (!f) return null;
  const c = ECOL[e.t] || "#ccc";
  const m = new THREE.Mesh(f(), mat ? mat(c, e) : new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, emissive: e.t === "light" ? "#7a5c00" : "#000" }));
  m.position.set(e.x, (e.t === "plaque" ? 0.9 : e.y) + dy, e.z);
  /* orientation des appareils muraux selon le mur le plus proche */
  const r = D.rooms.find(r => r.name === e.room);
  if (r && ["sock", "sw", "rj45", "rad", "ssv", "thermo", "sw2", "telec", "ea"].includes(e.t)) {
    const dl = e.x - r.x, dr = r.x + r.w - e.x; const dmin = Math.min(dl, dr, e.z - r.z, r.z + r.d - e.z);
    if (dmin === dl || dmin === dr) m.rotation.y = Math.PI / 2;
  }
  m.userData = { el: i }; return m;
}

/* tracé d'un circuit : tube (gaines, liaisons) ou ligne fine (câbles) */
const BLK = k => ["vmc", "vmci", "air"].includes(k);
function mkCirc(c, j, dy = 0, opt = {}) {
  const pts = c.pts.map(p => new THREE.Vector3(p[0], p[1] + dy, p[2]));
  const col = KN[c.kind].c;
  const duct = ["hydro", "frigo", "vmc", "vmci", "air", "ef", "ec", "evac"].includes(c.kind);
  const r = duct ? (c.kind === "evac" ? (/100/.test(c.cable) ? 0.05 : 0.025) : c.kind === "ef" || c.kind === "ec" ? 0.015 : c.kind === "air" ? 0.075 : /125/.test(c.cable) ? 0.06 : c.kind === "vmc" || c.kind === "vmci" ? 0.045 : 0.03) : (opt.wire || 0);
  let o;
  if (r) {
    const cv = new THREE.CurvePath(); for (let k = 1; k < pts.length; k++) cv.add(new THREE.LineCurve3(pts[k - 1], pts[k]));
    o = new THREE.Mesh(new THREE.TubeGeometry(cv, Math.max(8, pts.length * 6), r, 8, false),
      (opt.glow && !BLK(c.kind) ? new THREE.MeshBasicMaterial({ color: new THREE.Color(col).convertSRGBToLinear(), transparent: true, toneMapped: false }) : new THREE.MeshStandardMaterial({ color: new THREE.Color(col).convertSRGBToLinear(), roughness: BLK(c.kind) ? 0.9 : 0.5, metalness: 0, transparent: true })));
  } else {
    o = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: col, transparent: true }));
  }
  o.userData = { circ: j, kind: c.kind }; return o;
}

function sprite(txt, { size = 0.45, color = "#1f2328", bg = null, weight = 600 } = {}) {
  const c = document.createElement("canvas"), k = c.getContext("2d"); k.font = `${weight} 40px Inter,system-ui,sans-serif`;
  const w = Math.ceil(k.measureText(txt).width) + (bg ? 40 : 12); c.width = w; c.height = 64;
  k.font = `${weight} 40px Inter,system-ui,sans-serif`;
  if (bg) { k.fillStyle = bg; const r = 26; k.beginPath(); k.moveTo(r, 4); k.arcTo(w - 2, 4, w - 2, 60, r); k.arcTo(w - 2, 60, 2, 60, r); k.arcTo(2, 60, 2, 4, r); k.arcTo(2, 4, w - 2, 4, r); k.fill(); }
  k.fillStyle = color; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(txt, w / 2, 34);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.encoding = THREE.sRGBEncoding;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
  s.scale.set(size * w / 64, size, 1); s.renderOrder = 10; return s;
}

/* ---------- bâti : murs extérieurs avec ouvertures, cloisons avec portes ---------- */
function openingsFront() {
  const o = [];
  D.rooms.filter(r => r.z < 0.01).forEach(r => {
    if (r.type === "entree") { o.push({ a: r.x + Math.min(r.w - 0.6, 1.6) - 0.475, b: r.x + Math.min(r.w - 0.6, 1.6) + 0.475, y0: 0, y1: 2.1, door: 1 }); return; }
    if (r.type === "wc") return;
    const ww = Math.min(r.w * 0.45, r.type === "sdb" ? 0.7 : r.type === "sejour" ? 2.4 : 1.4), h = r.type === "sdb" ? 0.7 : r.type === "sejour" ? 2.15 : 1.25;
    const y0 = r.type === "sdb" ? 1.25 : r.type === "sejour" ? 0 : 0.9;
    o.push({ a: r.x + r.w / 2 - ww / 2, b: r.x + r.w / 2 + ww / 2, y0, y1: y0 + h });
  });
  return o;
}
function openingsBack() {
  const o = [], last = ROWS[ROWS.length - 1];
  D.rooms.filter(r => Math.abs(r.z - last) < 0.01).forEach(r => {
    if (r.type === "garage") { o.push({ a: r.x + r.w / 2 - 1.2, b: r.x + r.w / 2 + 1.2, y0: 0, y1: 2.1, door: 2 }); return; }
    if (r.type === "wc") return;
    const ww = Math.min(r.w * 0.45, r.type === "sdb" ? 0.6 : 1.2), y0 = r.type === "sdb" ? 1.3 : 0.9, h = r.type === "sdb" ? 0.6 : 1.25;
    o.push({ a: r.x + r.w / 2 - ww / 2, b: r.x + r.w / 2 + ww / 2, y0, y1: y0 + h });
  });
  return o;
}
/* découpe un mur droit le long d'un axe en morceaux autour des ouvertures */
function wallPieces(a0, a1, H, ops) {
  const P = []; let cur = a0;
  ops.slice().sort((p, q) => p.a - q.a).forEach(o => {
    if (o.a > cur) P.push({ a: cur, b: o.a, y0: 0, y1: H });
    if (o.y0 > 0) P.push({ a: o.a, b: o.b, y0: 0, y1: o.y0 });
    if (o.y1 < H) P.push({ a: o.a, b: o.b, y0: o.y1, y1: H });
    cur = o.b;
  });
  if (cur < a1) P.push({ a: cur, b: a1, y0: 0, y1: H });
  return P;
}
/* portes intérieures : entre pièces voisines du rang avant, et du rang arrière vers le rang avant */
function partitions() {
  const L = [];
  ROWS.forEach((z, ri) => {
    const row = D.rooms.filter(r => Math.abs(r.z - z) < 0.01).sort((a, b) => a.x - b.x);
    row.slice(0, -1).forEach(r => {
      const x = r.x + r.w; const door = ri === 0 ? [{ a: z + r.d - 1.35, b: z + r.d - 0.52, y0: 0, y1: 2.04, door: 1 }] : [];
      L.push({ axis: "z", at: x, a0: z, a1: z + r.d, ops: door });
    });
  });
  for (let ri = 1; ri < ROWS.length; ri++) {
    const z = ROWS[ri]; const ops = [];
    D.rooms.filter(r => Math.abs(r.z - z) < 0.01).forEach(r => { const c = r.type === "garage" ? r.x + 0.9 : r.x + Math.min(r.w - 0.55, 0.95); ops.push({ a: c - 0.415, b: c + 0.415, y0: 0, y1: 2.04, door: 1 }); });
    L.push({ axis: "x", at: z, a0: 0, a1: D.W, ops });
  }
  return L;
}
/* construit le bâti ; mat(kind) fournit les matériaux ; renvoie les objets par catégorie */
function buildShell(scene, { H = 2.5, mat, glass = true, frontH = null } = {}) {
  const out = { ext: [], int: [], glass: [] }, T = 0.2;
  const box = (w, h, d, x, y, z, m, cat) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); out[cat].push(o); return o; };
  const ext = mat("ext"), inn = mat("int"), gl = mat("glass");
  const fH = frontH ?? H;
  wallPieces(-T, D.W + T, fH, frontH != null && frontH < 1 ? [] : openingsFront()).forEach(p => box(p.b - p.a, p.y1 - p.y0, T, (p.a + p.b) / 2, (p.y0 + p.y1) / 2, -T / 2, ext, "ext"));
  wallPieces(-T, D.W + T, H, openingsBack()).forEach(p => box(p.b - p.a, p.y1 - p.y0, T, (p.a + p.b) / 2, (p.y0 + p.y1) / 2, D.Dz + T / 2, ext, "ext"));
  box(T, H, D.Dz, -T / 2, H / 2, D.Dz / 2, ext, "ext"); box(T, H, D.Dz, D.W + T / 2, H / 2, D.Dz / 2, ext, "ext");
  if (glass) {
    openingsFront().filter(o => !o.door && (frontH == null || frontH >= 1)).forEach(o => box(o.b - o.a, o.y1 - o.y0, 0.03, (o.a + o.b) / 2, (o.y0 + o.y1) / 2, -T / 2, gl, "glass"));
    openingsBack().filter(o => !o.door).forEach(o => box(o.b - o.a, o.y1 - o.y0, 0.03, (o.a + o.b) / 2, (o.y0 + o.y1) / 2, D.Dz + T / 2, gl, "glass"));
  }
  const t = 0.07;
  partitions().forEach(w => wallPieces(w.a0, w.a1, H, w.ops).forEach(p => {
    if (w.axis === "z") box(t, p.y1 - p.y0, p.b - p.a, w.at, (p.y0 + p.y1) / 2, (p.a + p.b) / 2, inn, "int");
    else box(p.b - p.a, p.y1 - p.y0, t, (p.a + p.b) / 2, (p.y0 + p.y1) / 2, w.at, inn, "int");
  }));
  return out;
}
/* textures de sol dessinées */
function floorTex(kind) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const k = c.getContext("2d");
  if (kind === "parquet") {
    for (let y = 0; y < 256; y += 32) for (let x = -((y / 32) % 2) * 64; x < 256; x += 128) {
      const v = 180 + Math.random() * 30; k.fillStyle = `rgb(${v},${v * 0.78},${v * 0.55})`; k.fillRect(x, y, 128, 32); k.strokeStyle = "rgba(90,60,30,.35)"; k.strokeRect(x + 0.5, y + 0.5, 128, 32);
    }
  } else if (kind === "tile") {
    k.fillStyle = "#e9e6e1"; k.fillRect(0, 0, 256, 256); k.strokeStyle = "#c9c4bc"; k.lineWidth = 3;
    for (let i = 0; i <= 256; i += 64) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i, 256); k.moveTo(0, i); k.lineTo(256, i); k.stroke(); }
  } else if (kind === "concrete") {
    k.fillStyle = "#b9b9b4"; k.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2500; i++) { const v = 150 + Math.random() * 70; k.fillStyle = `rgba(${v},${v},${v},.35)`; k.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  } else if (kind === "grass") {
    k.fillStyle = "#8fbf6a"; k.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) { const g = 140 + Math.random() * 80; k.fillStyle = `rgba(${g * 0.55},${g},${g * 0.4},.5)`; k.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 3); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; return t;
}
const FLOOR = { sejour: "parquet", chambre: "parquet", bureau: "parquet", cuisine: "tile", sdb: "tile", wc: "tile", entree: "tile", garage: "concrete" };

/* --- données : copie du modèle de l'assistant, équipements indexés --- */
function setM(M) {
  const els = M.els.filter(e => !e.hide), idx = new Map(els.map((e, i) => [e, i]));
  D = { W: M.W, Dz: M.Dz, T: M.T, rooms: M.rooms.map(r => ({ ...r })), els: els.map(e => ({ ...e })),
    circ: M.circ.map(c => ({ kind: c.kind, name: c.name, cable: c.cable, prot: c.prot, len: c.len, pts: c.pts, els: c.els.filter(e => idx.has(e)).map(e => idx.get(e)), from: c.from && idx.has(c.from) ? idx.get(c.from) : null })) };
  KN = P3K;
  ROWS = [...new Set(D.rooms.map(r => r.z))].sort((a, b) => a - b);
  const last = ROWS[ROWS.length - 1];
  /* entrées d'air des pièces du dernier rang : sur la façade arrière, avec leurs fenêtres */
  D.els.forEach(e => { if (e.t !== "ea") return; const r = D.rooms.find(r => r.name === e.room); if (r && r.z > 0.01 && Math.abs(r.z - last) < 0.01) e.z = D.Dz - 0.1; });
  ELKIND = D.els.map(() => null);
  D.circ.forEach(c => c.els.forEach(i => { if (!ELKIND[i]) ELKIND[i] = c.kind; }));
  D.els.forEach((e, i) => { if (!ELKIND[i]) ELKIND[i] = ({ sw: "ecl", ea: "vmc", mod: "spec", dtio: "com", com: "com", tab: "tab", vmcbox: "vmc", vmcdf: "vmc", ond: "pv", pv: "pv", ssv: "chauf", telec: "chauf", cpt: "ef", chute: "evac" })[e.t] || "tab"; });
  KINDS = Object.keys(KN).filter(k => D.circ.some(c => c.kind === k));
  return D;
}
const circOfEl = i => D.circ.map((c, j) => ({ c, j })).filter(({ c }) => c.els.includes(i) || c.from === i);
/* circuits qui desservent une pièce (au moins un équipement dedans) */
const roomCircs = name => { const s = new Set(); D.circ.forEach((c, j) => { if (c.els.some(i => D.els[i].room === name)) s.add(j); }); return s; };

/* --- maquette réaliste --- */
function build(box, o = {}) {
  const W = box.clientWidth || 900, H = box.clientHeight || 560;
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
  box.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(42, W / H, 0.1, 400);
  const cx = D.W / 2, cz = D.Dz / 2, span = Math.max(D.W, D.Dz);
  const ctl = new THREE.OrbitControls(cam, renderer.domElement); ctl.target.set(cx, 0.8, cz); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * 0.48; ctl.minDistance = 3; ctl.maxDistance = 60;
  const hemi = new THREE.HemisphereLight("#dfeaff", "#7a8a5a", 0.65); scene.add(hemi);
  const sun = new THREE.DirectionalLight("#fff4e0", 1.15); sun.position.set(cx - 8, 18, cz - 12); sun.target.position.set(cx, 0, cz);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; const ext = span * 0.75 + 3; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.far = 80; sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);
  const appart = o.log === "appart";
  /* terrain (ou palier d'immeuble), dalle */
  const gt = floorTex("grass"); gt.repeat.set(30, 30);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), appart ? new THREE.MeshStandardMaterial({ color: "#c9ccd2" }) : new THREE.MeshStandardMaterial({ map: gt, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(cx, -0.16, cz); ground.receiveShadow = true; scene.add(ground);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(D.W + 0.6, 0.16, D.Dz + 0.6), new THREE.MeshStandardMaterial({ color: "#c9c6bf" })); slab.position.set(cx, -0.08, cz); slab.receiveShadow = true; scene.add(slab);
  const objs = [], lbls = [];
  /* sols texturés + étiquettes de pièces */
  const floors = [];
  D.rooms.forEach(r => {
    const k = FLOOR[r.type] || "tile", t = floorTex(k); t.repeat.set(r.w / (k === "parquet" ? 1.6 : 1.2), r.d / (k === "parquet" ? 1.6 : 1.2));
    const f = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.02, r.d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, transparent: true }));
    f.position.set(r.x + r.w / 2, 0.01, r.z + r.d / 2); f.receiveShadow = true; scene.add(f); floors.push(f);
  });
  /* bâti */
  const MAT = { ext: new THREE.MeshStandardMaterial({ color: "#f1ebe0", roughness: 0.92, transparent: true }), int: new THREE.MeshStandardMaterial({ color: "#fbfaf7", roughness: 0.95, transparent: true }),
    glass: new THREE.MeshStandardMaterial({ color: "#a9d6ee", roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.35, depthWrite: false }) };
  const shell = buildShell(scene, { H: 2.5, mat: k => MAT[k], frontH: o.front === false ? null : 0.95 });
  [...shell.ext, ...shell.int, ...shell.glass].forEach(m => { m.userData.kind = "murs"; objs.push(m); });
  const doors = new THREE.Group(); scene.add(doors);
  if (o.front === false) openingsFront().filter(x => x.door).forEach(x => { const pv = new THREE.Group(); pv.position.set(x.a, 0, -0.1); const d = new THREE.Mesh(new THREE.BoxGeometry(x.b - x.a, 2.08, 0.05), new THREE.MeshStandardMaterial({ color: "#6d4c35" })); d.position.set((x.b - x.a) / 2, 1.04, 0); d.castShadow = true; pv.add(d); pv.rotation.y = -1.1; doors.add(pv); });
  /* toiture à deux pans (maison), soulevable */
  const roof = new THREE.Group(); scene.add(roof);
  const rise = 1.7, half = D.Dz / 2 + 0.45, slope = Math.hypot(half, rise), ang = Math.atan2(rise, half);
  const onRoof = z => 2.5 + rise * (1 - Math.abs(z - cz) / half) + 0.08;
  const tt = (() => { const c = document.createElement("canvas"); c.width = 128; c.height = 128; const k = c.getContext("2d"); k.fillStyle = "#8f4636"; k.fillRect(0, 0, 128, 128); k.strokeStyle = "rgba(40,10,5,.45)"; k.lineWidth = 3; for (let y = 0; y < 128; y += 21) { k.beginPath(); k.moveTo(0, y); k.lineTo(128, y); k.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.repeat.set(D.W / 1.5, slope / 1.5); return t; })();
  const rm = new THREE.MeshStandardMaterial({ map: tt, roughness: 0.85, transparent: true, side: THREE.DoubleSide });
  const gm = new THREE.MeshStandardMaterial({ color: "#efe7da", transparent: true, side: THREE.DoubleSide });
  if (!appart) {
    [[-1, cz - half / 2], [1, cz + half / 2]].forEach(([s, z]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(D.W + 0.8, 0.09, slope), rm); p.position.set(cx, 2.5 + rise / 2, z); p.rotation.x = s * ang; p.castShadow = true; p.receiveShadow = true; roof.add(p); });
    [-0.2, D.W + 0.2].forEach(x => { const sh = new THREE.Shape(); sh.moveTo(-D.Dz / 2 - 0.2, 0); sh.lineTo(D.Dz / 2 + 0.2, 0); sh.lineTo(0, rise); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), gm); m.rotation.y = Math.PI / 2; m.position.set(x, 2.5, cz); roof.add(m); });
  } else {
    const p = new THREE.Mesh(new THREE.BoxGeometry(D.W + 0.4, 0.25, D.Dz + 0.4), new THREE.MeshStandardMaterial({ color: "#d9d6cf", transparent: true })); p.position.set(cx, 2.63, cz); p.castShadow = true; roof.add(p); rm.userData.slab = p.material;
  }
  /* mobilier simplifié */
  const furn = new THREE.Group(); scene.add(furn);
  const fb = (w, h, d, x, y, z, c, rough = 0.8) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: rough })); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; furn.add(m); return m; };
  D.rooms.forEach(r => {
    const X = r.x, Z = r.z, w = r.w, d = r.d, back = Z + d;
    if (r.type === "sejour" && w > 3) { fb(Math.min(2.3, w * 0.4), 0.42, 0.9, X + w * 0.32, 0, back - 0.75, "#56677a"); fb(Math.min(2.3, w * 0.4), 0.45, 0.2, X + w * 0.32, 0.4, back - 0.3, "#4d5d6f"); fb(1.1, 0.4, 0.6, X + w * 0.32, 0, back - 2.0, "#a07a52");
      fb(1.6, 0.75, 0.9, X + w * 0.75, 0, Z + d / 2 + 0.2, "#b88a5c"); [[-0.55, -0.6], [0.55, -0.6], [-0.55, 0.6], [0.55, 0.6]].forEach(([a, b]) => fb(0.42, 0.45, 0.42, X + w * 0.75 + a, 0, Z + d / 2 + 0.2 + b * 1.1, "#7e8a96")); }
    if (r.type === "chambre") { const bx = X + w / 2, bw = Math.min(1.4, w - 0.9); fb(bw, 0.45, 2.0, bx, 0, back - 1.05, "#e9e4dc"); fb(bw, 0.12, 1.4, bx, 0.45, back - 1.35, "#8fa7c8"); fb(bw + 0.1, 0.9, 0.08, bx, 0, back - 0.06, "#8a6a4c"); }
    if (r.type === "bureau") { fb(1.3, 0.75, 0.65, X + w / 2, 0, back - 0.45, "#b88a5c"); fb(0.5, 0.48, 0.5, X + w / 2, 0, back - 1.1, "#3f4a56"); }
    if (r.type === "cuisine") { fb(w - 0.25, 0.04, 0.62, X + w / 2, 0.88, back - 0.33, "#2f3337", 0.4); fb(w - 0.25, 0.88, 0.58, X + w / 2, 0, back - 0.33, "#f3f1ec"); if (d > 3) fb(Math.min(1.2, w - 1), 0.9, 0.7, X + w / 2, 0, Z + 1.5, "#ddd6ca"); }
    if (r.type === "sdb") { fb(0.75, 0.55, Math.min(1.7, d - 0.6), X + w - 0.42, 0, back - 0.9, "#ffffff", 0.3); fb(0.7, 0.85, 0.45, X + 0.4, 0, Z + 0.3, "#cfc7b9"); }
    if (r.type === "wc") { fb(0.38, 0.4, 0.55, X + w / 2, 0, back - 0.35, "#ffffff", 0.3); fb(0.38, 0.35, 0.15, X + w / 2, 0.4, back - 0.12, "#ffffff", 0.3); }
    if (r.type === "entree") fb(0.9, 0.8, 0.35, X + 0.6, 0, back - 0.25, "#9c7b5a");
    if (r.type === "garage" && w > 4.5) {
      const c = new THREE.Group(); furn.add(c); const mm = col => new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.4 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.65, 1.75), mm("#2f5d8c")); body.position.y = 0.55; const cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 1.6), mm("#26496e")); cab.position.set(-0.2, 1.15, 0);
      [body, cab].forEach(m => { m.castShadow = true; c.add(m); });
      [[-1.35, 0.85], [1.35, 0.85], [-1.35, -0.85], [1.35, -0.85]].forEach(([a, b]) => { const wl = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 20), mm("#1b1b1b")); wl.rotation.x = Math.PI / 2; wl.position.set(a, 0.33, b); c.add(wl); });
      c.position.set(X + w / 2 - 0.2, 0, Z + d / 2 - 0.3);
    }
  });
  /* équipements (panneaux et sorties de toit posés sur le toit) */
  const els = [];
  D.els.forEach((e, i) => {
    if (e.t === "pv") {
      const zc = appart ? e.z : cz + half * 0.45, pw = e.big.w, pd = Math.min(2.4, e.big.d);
      const p = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.05, pd), new THREE.MeshStandardMaterial({ color: "#1d3557", metalness: 0.5, roughness: 0.25, transparent: true }));
      p.position.set(e.x, onRoof(zc) + 0.04, zc); p.rotation.x = ang; p.castShadow = true; p.userData = { el: i }; scene.add(p); els.push(p); return;
    }
    const m = mkEl(e, i); if (!m) return;
    m.material.transparent = true;
    if (e.t === "toit" && !appart) m.position.y = onRoof(e.z) + 0.25;
    m.castShadow = true; scene.add(m); els.push(m);
  });
  /* réseaux : fils fins lumineux, gaines en tube */
  const lines = D.circ.map((c, j) => { const l = mkCirc(c, j, 0, { wire: 0.03, glow: true }); scene.add(l); return l; });
  /* éclairage de nuit */
  const lamps = D.els.filter(e => e.t === "light").map(e => { const l = new THREE.PointLight("#ffd79a", 0, 6.5, 2); l.position.set(e.x, e.y - 0.1, e.z); scene.add(l); return l; });
  /* plancher chauffant : serpentins par pièce, couche détachable (vue éclatée au-dessus du logement) */
  const pf = new THREE.Group(); scene.add(pf); const pfCon = [];
  D.els.filter(e => e.t === "thermo" && e.floor).forEach(e => {
    const r = e.floor, m = 0.3, pitch = 0.22, x0 = r.x + m, x1 = r.x + r.w - m, n = Math.max(2, Math.floor((r.d - 2 * m) / pitch)), pts = [];
    for (let k = 0; k <= n; k++) { const z = r.z + m + k * (r.d - 2 * m) / n; if (k % 2) pts.push(new THREE.Vector3(x1, 0.05, z), new THREE.Vector3(x0, 0.05, z)); else pts.push(new THREE.Vector3(x0, 0.05, z), new THREE.Vector3(x1, 0.05, z)); }
    const cv = new THREE.CurvePath(); for (let k = 1; k < pts.length; k++) cv.add(new THREE.LineCurve3(pts[k - 1], pts[k]));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(cv, pts.length * 4, 0.018, 6, false), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff3d00").convertSRGBToLinear(), toneMapped: false }));
    const plate = new THREE.Mesh(new THREE.BoxGeometry(r.w - 0.1, 0.04, r.d - 0.1), new THREE.MeshStandardMaterial({ color: "#8d99a6", transparent: true, opacity: 0.55, roughness: 0.9 }));
    plate.position.set(r.x + r.w / 2, 0.02, r.z + r.d / 2);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(r.w - 0.1, 0.04, r.d - 0.1)), new THREE.LineBasicMaterial({ color: "#151515" })); edge.position.copy(plate.position);
    tube.userData = { el: D.els.indexOf(e) }; pf.add(plate, edge, tube);
    const con = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), new THREE.MeshBasicMaterial({ color: "#ff3d00", transparent: true, opacity: 0.7 }));
    con.userData.at = [x0, r.z + m]; con.visible = false; scene.add(con); pfCon.push(con);
  });
  pf.visible = pf.children.length > 0;
  const V = { renderer, scene, cam, ctl, lines, els, objs: [...objs, ...els], roof, furn, floors, cx, cz, span, roofY: 30, roofZ: 0, look: {}, pf, pfCon, pfY: 0 };
  V.setLook = L => {
    V.look = L; const g = !!L.ghost, n = !!L.night;
    ["ext", "int"].forEach(k => { MAT[k].opacity = g ? 0.08 : 1; MAT[k].depthWrite = !g; });
    MAT.glass.opacity = g ? 0.05 : 0.35; furn.visible = !g; doors.visible = !g;
    floors.forEach(f => { f.material.opacity = g ? 0.35 : 1; });
    const sky = n ? "#0e1424" : L.dark ? "#2a3444" : "#cfe3f3"; scene.background = new THREE.Color(sky); scene.fog = new THREE.Fog(sky, 50, 140);
    sun.intensity = n ? 0.04 : 1.15; hemi.intensity = n ? 0.12 : 0.65; lamps.forEach(l => l.intensity = n ? 1.6 : 0);
    els.forEach(m => { const e = D.els[m.userData.el]; if (e && e.t === "light") { m.material.emissive.set(n ? "#ffcf6e" : "#7a5c00"); m.material.emissiveIntensity = n ? 2 : 1; } });
  };
  V.update = () => {
    const r = V.look.roof || "off", ty = r === "up" ? 3.2 : r === "off" ? 30 : 0, tz = r === "up" ? D.Dz * 0.95 : 0;
    const fy = V.look.floor ? 3.6 : 0; V.pfY += (fy - V.pfY) * 0.08; V.pf.position.y = V.pfY;
    V.pfCon.forEach(c => { const h = Math.max(0.001, V.pfY); c.visible = V.pfY > 0.15; c.scale.y = h; c.position.set(c.userData.at[0], h / 2 + 0.05, c.userData.at[1]); });
    V.roofY += (ty - V.roofY) * 0.08; V.roofZ += (tz - V.roofZ) * 0.08; roof.position.set(0, V.roofY, V.roofZ); roof.visible = V.roofY < 25;
    rm.opacity = gm.opacity = V.look.ghost ? 0.1 : r === "up" ? 0.92 : 1; if (rm.userData.slab) rm.userData.slab.opacity = V.look.ghost ? 0.1 : 0.95;
  };
  V.home = () => ({ p: new THREE.Vector3(cx - span * 0.42, span * 0.72 + 1.5, cz - span * 0.98 - 1), t: new THREE.Vector3(cx, 0.8, cz) });
  V.roomView = r => { const s = Math.max(r.w, r.d); return { p: new THREE.Vector3(r.x + r.w / 2 - s * 0.35, s * 1.15 + 3.2, r.z + r.d / 2 - s * 1.05 - 2.2), t: new THREE.Vector3(r.x + r.w / 2, 0.9, r.z + r.d / 2) }; };
  return V;
}

/* --- plan 2D coté --- */
const S = 56, MG = 70; /* px par mètre, marge */
const PX = x => MG + (D.W - x) * S, PY = z => MG + (D.Dz - z) * S; /* façade avant en bas du plan */
/* ---------- symboles ---------- */
function wallAngle(e) {
  const r = D.rooms.find(r => r.name === e.room); if (!r) return 0;
  const d = [[e.z - r.z, 0], [r.x + r.w - e.x, 90], [r.z + r.d - e.z, 180], [e.x - r.x, 270]]; /* bas, droite, haut, gauche (dans le plan) */
  d.sort((a, b) => a[0] - b[0]); return d[0][1];
}
const SYM = {
  light: () => `<circle r="7" class="s"/><path d="M-5-5 5 5M5-5-5 5" class="s"/>`,
  sw: e => /va-et-vient/.test(e.lab) ? `<circle r="3.5" class="s f"/><path d="M2.5-2.5 9-9M-2.5 2.5-9 9" class="s"/>` : `<circle r="3.5" class="s f"/><path d="M2.5-2.5 9-9" class="s"/>`,
  sock: () => `<path d="M-6 0a6 6 0 0 1 12 0" class="s"/><path d="M-7 0H7M0-6v-4" class="s"/>`,
  rj45: () => `<path d="M-6 0 0-8 6 0z" class="s f2"/><text y="-1.5" class="tx">RJ</text>`,
  thermo: () => `<rect x="-5" y="-5" width="10" height="10" class="s f"/><text y="3" class="tx">θ</text>`,
  sw2: () => `<circle r="4" class="s f"/><text y="2.5" class="tx">2V</text>`,
  ea: () => `<path d="M-12 0H12" class="s" style="stroke-width:3"/><text y="-5" class="tx">EA</text>`,
  bouche: () => `<circle r="6" class="s f"/><text y="2.5" class="tx">B</text>`,
  bouchei: () => `<circle r="6" class="s f"/><text y="2.5" class="tx">I</text>`,
};
const BOX = { tab: ["Tableau", 0.5], com: ["Com", 0.38], dtio: ["DTIO", 0.3], mod: ["", 0.17], plaque: ["PC", 0.58], four: ["F", 0.58], lv: ["LV", 0.58], ll: ["LL", 0.6], ce: ["CE", 0.56], cet: ["CET", 0.64],
  irve: ["IRVE", 0.3], ond: ["OND", 0.45], vmcbox: ["VMC", 0.6], vmcdf: ["VMC DF", 0.85], toit: ["↑", 0.26], module: ["MOD", 0.5], ue: ["UE", 0.9], split: ["UI", 0.85], telec: ["T", 0.09], grille: ["G", 0.3],
  evier: ["ÉV", 0.8], lavabo: ["LAV", 0.6], douche: ["DO", 0.9], bain: ["BAIN", 0.75], wc: ["WC", 0.38], cpt: ["CPT", 0.25], nour: ["NOUR", 0.5], rob: ["R", 0.06], chute: ["CH", 0.11], regard: ["RG", 0.45] };
function symbol(e, i) {
  const x = PX(e.x), y = PY(e.z), a = wallAngle(e);
  if (e.t === "rad" || e.t === "ssv" || e.t === "radeau") {
    const w = (e.t === "ssv" ? 0.5 : 0.9) * S, h = 7; const W = /(\d+) W/.exec(e.lab);
    return `<g class="sym" data-el="${i}" transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" class="s f"${e.t !== "radeau" ? ' style="fill:#151515"' : ""}/><path d="${Array.from({ length: Math.floor(w / 6) }, (_, k) => `M${-w / 2 + 3 + k * 6} ${h / 2}l5 -${h}`).join("")}" class="s thin"/>${W ? `<text y="${-h / 2 - 3}" class="tx sm" transform="rotate(${-a} 0 ${-h / 2 - 6})">${W[1]} W</text>` : ""}</g>`;
  }
  if (e.t === "pv") { const w = e.big.w * S, h = e.big.d * S; return `<g class="sym" data-el="${i}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" class="pvz"/><text x="${x}" y="${y + 4}" class="tx">Champ PV (toiture)</text></g>`; }
  if (BOX[e.t]) { const [t, m] = BOX[e.t]; const w = Math.max(16, m * S), h = Math.max(12, Math.min(w, 0.4 * S));
    return `<g class="sym" data-el="${i}" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="2" class="s f ${e.t === "tab" ? "dark" : ""}" ${["vmcbox", "vmcdf", "toit"].includes(e.t) ? 'stroke-dasharray="3 2"' : ""}/>${t ? `<text y="3.5" class="tx ${e.t === "tab" ? "inv" : ""}">${t}</text>` : ""}</g>`; }
  const f = SYM[e.t]; if (!f) return "";
  return `<g class="sym" data-el="${i}" transform="translate(${x} ${y}) rotate(${a}) scale(1.35)">${f(e)}</g>`;
}

/* ---------- plan ---------- */
function planSVG() {
  const VW = D.W * S + 2 * MG, VH = D.Dz * S + 2 * MG + 10; let s = "";
  /* pièces */
  D.rooms.forEach(r => { s += `<rect x="${PX(r.x + r.w)}" y="${PY(r.z + r.d)}" width="${r.w * S}" height="${r.d * S}" class="room ${r.type}" data-room="${esc(r.name)}"/>`; });
  /* plancher chauffant : serpentins (après les pièces, avant les murs) */
  D.els.filter(e => e.t === "thermo" && e.floor).forEach(e => { const r = e.floor, m = 0.3, n = Math.max(2, Math.floor((r.d - 2 * m) / 0.22)); let d = "";
    for (let k = 0; k <= n; k++) { const z = r.z + m + k * (r.d - 2 * m) / n, xa = k % 2 ? r.x + r.w - m : r.x + m, xb = k % 2 ? r.x + m : r.x + r.w - m; d += (k ? "L" : "M") + PX(xa) + " " + PY(z) + "L" + PX(xb) + " " + PY(z); }
    s += `<path d="${d}" fill="none" stroke="#ff3d00" stroke-width="1.3" stroke-opacity=".5" pointer-events="none"/>`; });
  /* cloisons et portes */
  partitions().forEach(w => {
    wallPieces(w.a0, w.a1, 2.5, w.ops).filter(p => p.y0 === 0 && p.y1 === 2.5).forEach(p => {
      s += w.axis === "z" ? `<line x1="${PX(w.at)}" y1="${PY(p.a)}" x2="${PX(w.at)}" y2="${PY(p.b)}" class="pw"/>` : `<line x1="${PX(p.a)}" y1="${PY(w.at)}" x2="${PX(p.b)}" y2="${PY(w.at)}" class="pw"/>`;
    });
    w.ops.forEach(o => { const L = (o.b - o.a) * S;
      if (w.axis === "z") s += `<path d="M${PX(w.at)} ${PY(o.a)} l${-L} 0 A${L} ${L} 0 0 1 ${PX(w.at)} ${PY(o.b)}" class="door"/>`;
      else s += `<path d="M${PX(o.a)} ${PY(w.at)} l0 ${-L} A${L} ${L} 0 0 0 ${PX(o.b)} ${PY(w.at)}" class="door"/>`; });
  });
  /* murs extérieurs avec baies */
  const T = 0.2 * S, x0 = PX(0), x1 = PX(D.W), yF = PY(0), yB = PY(D.Dz);
  const band = (ops, y, up) => { let cur = 0; const out = []; ops.slice().sort((a, b) => a.a - b.a).forEach(o => { if (o.a > cur) out.push([cur, o.a]); cur = o.b; }); out.push([cur, D.W]);
    const yy = up ? y - T : y;
    out.forEach(([a, b]) => { let xl = PX(Math.min(b, D.W)), xr = PX(Math.max(a, 0)); if (a <= 0) xr += T; if (b >= D.W) xl -= T; s += `<rect x="${xl}" y="${yy}" width="${xr - xl}" height="${T}" class="ew"/>`; });
    ops.forEach(o => { const xa = PX(o.b), xb = PX(o.a), w = xb - xa;
      if (o.door) s += `<rect x="${xa}" y="${yy}" width="${w}" height="${T}" class="gap"/>` + (o.door === 2 ? `<path d="M${xa} ${up ? y + 4 : y - 4}h${w}" class="door"/>` : `<path d="M${xa} ${y} l0 ${up ? w : -w} A${w} ${w} 0 0 ${up ? 0 : 1} ${xb} ${y}" class="door"/>`);
      else s += `<rect x="${xa}" y="${yy}" width="${w}" height="${T}" class="win"/><line x1="${xa}" y1="${yy + T / 2}" x2="${xb}" y2="${yy + T / 2}" class="winl"/>`; });
  };
  band(openingsFront(), yF, false); band(openingsBack(), yB, true);
  s += `<rect x="${x0}" y="${yB - T}" width="${T}" height="${yF - yB + 2 * T}" class="ew"/><rect x="${x1 - T}" y="${yB - T}" width="${T}" height="${yF - yB + 2 * T}" class="ew"/>`;
  /* noms */
  D.rooms.forEach(r => { s += `<text x="${PX(r.x + r.w / 2)}" y="${PY(r.z + r.d / 2) - 4}" class="rn">${esc(r.name)}</text><text x="${PX(r.x + r.w / 2)}" y="${PY(r.z + r.d / 2) + 12}" class="ra">${fmt(r.area, 0)} m² · ${fmt(r.w)} × ${fmt(r.d)}</text>`; });
  /* cotes */
  const dim = (xa, ya, xb, yb, t, vert) => `<g class="dim"><line x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${(xa + xb) / 2 + (vert ? -8 : 0)}" y="${(ya + yb) / 2 - (vert ? 0 : 5)}" ${vert ? `transform="rotate(-90 ${(xa + xb) / 2 - 8} ${(ya + yb) / 2})"` : ""}>${t}</text></g>`;
  s += dim(x0, MG - 42, x1, MG - 42, `${fmt(D.W)} m`) + dim(MG - 40, yB, MG - 40, yF, `${fmt(D.Dz)} m`, true);
  D.rooms.filter(r => r.z < 0.01).forEach(r => s += dim(PX(r.x), yF + 26, PX(r.x + r.w), yF + 26, fmt(r.w)));
  s += `<text x="${(x0 + x1) / 2}" y="${yF + 52}" class="fac">Façade avant (rue)</text>`;
  /* câblage */
  s += `<g id="wires">${D.circ.map((c, j) => { const o = ((j % 5) - 2) * 1.6; const d = c.pts.map((p, k) => `${k ? "L" : "M"}${(PX(p[0]) + o).toFixed(1)} ${(PY(p[2]) + o).toFixed(1)}`).join(""); return `<path d="${d}" class="wire" data-c="${j}" data-k="${c.kind}" style="stroke:${KN[c.kind].c}" ${["vmc", "vmci", "air", "frigo", "hydro", "evac"].includes(c.kind) ? 'stroke-width="4" stroke-opacity=".55"' : ""}/>`; }).join("")}</g>`;
  /* symboles */
  s += `<g id="syms">${D.els.map((e, i) => symbol(e, i)).join("")}</g>`;
  return `<svg viewBox="0 0 ${VW} ${VH}" id="plan" role="img" aria-label="Plan d'électricité du logement"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#6b7280"/></marker></defs>${s}</svg>`;
}
const LEGEND = [["light", "Point lumineux (DCL)"], ["sw", "Interrupteur", { lab: "" }], ["sw", "Va-et-vient", { lab: "va-et-vient" }], ["sock", "Prise 2P+T 16 A"], ["rj45", "Prise RJ45"], ["rad", "Radiateur"], ["bouche", "Bouche VMC"], ["ea", "Entrée d'air"], ["sw2", "Commande 2 vitesses"]];
function legendSVG() {
  return LEGEND.map(([t, l, ex]) => { const e = Object.assign({ t, x: 0, z: 0, lab: "", room: "" }, ex || {}); const g = t === "rad" ? `<rect x="-14" y="-3.5" width="28" height="7" class="s f"/><path d="M-11 3.5l5-7M-5 3.5l5-7M1 3.5l5-7M7 3.5l5-7" class="s thin"/>` : (SYM[t] ? SYM[t](e) : "");
    return `<span class="lg"><svg viewBox="-16 -12 32 24" width="32" height="24">${g}</svg>${esc(l)}</span>`; }).join("");
}


return { setM, build, planSVG, legendSVG, circOfEl, roomCircs, HAUT, get D() { return D; }, get ELKIND() { return ELKIND; } };
})();

function p3TblTitle(circ,rs){const lot=state.p3lot||"all",l=(P3LOTS.find(x=>x[0]===lot)||P3LOTS[0])[1],n=circ.filter((c,i)=>p3InLot(c,lot)&&(!rs||rs.has(i))).length;
 return "Circuits et longueurs estimées"+(lot!=="all"?" — "+l:"")+(state.p3room!=null?" — "+state.p3room:"")+(lot!=="all"||state.p3room!=null?` (${n})`:"");}
function p3NormHTML(lot){const N=P3NORM[lot]||P3NORM.all;return `<p class="sub">${lot==="all"?"Repères":"Repères normatifs et contraintes — "+esc((P3LOTS.find(x=>x[0]===lot)||P3LOTS[0])[1])}</p><ul class="list">${N.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`;}
/* circuits visibles : lot choisi (et pièce choisie pour le tableau) */
function p3LotSet(){const D=P3V.D;return D?new Set(D.circ.map((c,j)=>p3InLot(c,state.p3lot)?j:-1).filter(j=>j>=0)):null;}
function p3Rows(){
 const rs=state.p3room!=null&&P3V.D?P3V.roomCircs(state.p3room):null,M=p3Model(p3H());if(!M)return;
 document.querySelectorAll("tr[data-p3hl]").forEach(t=>{const j=+t.dataset.p3hl;t.hidden=(!!rs&&!rs.has(j))||!p3InLot(M.circ[j],state.p3lot);});
 const th=$("p3tblh");if(th)th.textContent=p3TblTitle(M.circ,rs);
}
function p3LotSel(k){
 state.p3lot=k||"all";save();
 document.querySelectorAll("[data-p3lot]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p3lot===state.p3lot));
 if(state.p3hl!=null&&P3V.D&&!p3InLot(P3V.D.circ[state.p3hl],state.p3lot)){state.p3hl=null;document.querySelectorAll("tr[data-p3hl]").forEach(t=>t.classList.remove("on"));const inf=$("p3info");if(inf&&state.p3room==null)inf.hidden=true;}
 p3Rows();const nb=$("p3norm");if(nb)nb.innerHTML=p3NormHTML(state.p3lot);const cl=$("p3cartl");if(cl)cl.textContent=state.p3lot==="plomb"?"Ajouter les tubes au récapitulatif":"Ajouter les câbles au récapitulatif";
 p3Apply();p3BubBuild();
}
function plan3dView(){
 const H=p3H(), M=p3Model(H), S=H.sys;
 const types=HPIECES;
 const row=(r,i)=>`<div class="rrow p3row"><label class="rsurf rqty"><input type="number" min="1" step="1" data-p3r="${i}:q" value="${Math.max(1,+r.q||1)}" aria-label="Nombre"><span>×</span></label><select data-p3r="${i}:p" aria-label="Pièce">${types.map(([k,l])=>`<option value="${k}"${k===r.p?" selected":""}>${esc(l)}</option>`).join("")}</select><label class="rsurf"><input type="number" min="0" step="1" data-p3r="${i}:s" value="${r.s}" aria-label="Surface"><span>m²</span></label><button type="button" class="ghost sm" data-p3del="${i}" aria-label="Retirer">✕</button></div>`;
 const chk=(k,l)=>`<label class="p3chk"><input type="checkbox" data-p3s="${k}" ${S[k]?"checked":""}>${esc(l)}</label>`;
 const ch=[["rad","Radiateurs électriques"],["pacaa","PAC air/air (splits)"],["pacae","PAC air/eau + radiateurs eau"],["plancher","Plancher chauffant électrique"],["none","Aucun"]];
 const byKind={};if(M)M.circ.forEach(c=>{(byKind[c.kind]=byKind[c.kind]||[]).push(c);});
 const off=new Set(state.p3off||[]), mode=state.p3mode==="2d"?"2d":"3d";
 if(M&&state.p3room!=null&&!M.rooms.some(r=>r.name===state.p3room))state.p3room=null;
 const lots=M?P3LOTS.filter(([k])=>k==="all"||M.circ.some(c=>p3InLot(c,k))):[];
 if(!lots.some(([k])=>k===state.p3lot))state.p3lot="all";
 const lot=state.p3lot;
 const room=state.p3room??null, rsv=M&&room!=null?new Set(M.circ.map((c,i)=>c.els.some(e=>e.room===room)?i:-1).filter(i=>i>=0)):null;
 return `<section class="card"><div class="cardhead"><h2 class="cardtitle">Schéma 3D du logement</h2><div class="seg" role="group" aria-label="Logement">${[["maison","Maison"],["appart","Appartement"]].map(([k,l])=>`<button type="button" data-p3log="${k}" aria-pressed="${H.log===k}">${l}</button>`).join("")}</div></div>
  <p class="qhint" style="margin:0">Compose le logement pièce par pièce, choisis les systèmes : l'assistant place les équipements selon la NF C 15-100 et trace le câblage depuis le tableau jusqu'à chaque élément.</p>
  <div class="p3cfg"><div><p class="sub">Pièces</p><div class="rlist">${H.rooms.map(row).join("")}</div><div class="chips" style="margin-top:8px">${types.map(([k,l])=>`<button type="button" class="chip" data-p3add="${k}">+ ${esc(l)}</button>`).join("")}<button type="button" class="chip" data-p3reset="1">Maison type</button>${state.rooms&&state.rooms.length?`<button type="button" class="chip" data-p3import="1">Reprendre les pièces du chauffage</button>`:""}</div></div>
  <div><p class="sub">Chauffage</p><div class="chips">${ch.map(([k,l])=>`<button type="button" class="chip" data-p3ch="${k}" aria-pressed="${S.chauf===k}">${esc(l)}</button>`).join("")}</div>
  <p class="sub" style="margin-top:12px">Ventilation</p><div class="chips">${[["0","Aucune"],["sf","Simple flux hygro"],["df","Double flux"]].map(([k,l])=>`<button type="button" class="chip" data-p3opt="vmc:${k}" aria-pressed="${String(S.vmc===1?"sf":S.vmc||0)===k}">${esc(l)}</button>`).join("")}</div>
  <p class="sub" style="margin-top:12px">Eau chaude</p><div class="chips">${[["0","Aucun"],["elec","Chauffe-eau électrique"],["thermo","Thermodynamique (CET)"]].map(([k,l])=>`<button type="button" class="chip" data-p3opt="ce:${k}" aria-pressed="${String(S.ce===1?"elec":S.ce||0)===k}">${esc(l)}</button>`).join("")}</div>
  <p class="sub" style="margin-top:12px">Systèmes</p><div class="p3chks">${chk("ecl","Éclairage")}${chk("pri","Prises")}${chk("spec","Cuisine et lave-linge")}${chk("com","Réseau RJ45")}${chk("irve","Borne de recharge")}${H.log==="maison"?chk("pv","Photovoltaïque"):""}<label class="p3chk"><input type="checkbox" data-p3s="eau" ${S.eau!==0?"checked":""}>Plomberie (eau, évacuations)</label></div></div></div></section>
 <section class="card p3card"><div class="p3bar"><div class="seg" role="group" aria-label="Affichage"><button type="button" data-p3mode="3d" aria-pressed="${mode==="3d"}">Maquette 3D</button><button type="button" data-p3mode="2d" aria-pressed="${mode==="2d"}">Plan 2D</button></div>${mode==="3d"?`<div class="seg" role="group" aria-label="Toiture">${[["off","Sans toit"],["up","Toit soulevé"],["on","Toit posé"]].map(([k,l])=>`<button type="button" data-p3roof="${k}" aria-pressed="${(state.p3roof||"off")===k}">${l}</button>`).join("")}</div><button type="button" class="ghost sm" data-p3look="p3ghost" aria-pressed="${!!state.p3ghost}">Câblage seul</button><button type="button" class="ghost sm" data-p3look="p3night" aria-pressed="${!!state.p3night}">Nuit</button>${p3H().sys.chauf==="plancher"?`<button type="button" class="ghost sm" data-p3look="p3floor" aria-pressed="${!!state.p3floor}">Plancher chauffant éclaté</button>`:""}`:""}</div>
  ${M?`<div class="p3rooms" role="group" aria-label="Voir les circuits d'une pièce"><button type="button" class="chip" data-p3room="" aria-pressed="${room==null}">Tout le logement</button>${M.rooms.map(r=>{const n=M.circ.filter(c=>c.els.some(e=>e.room===r.name)).length;return `<button type="button" class="chip" data-p3room="${esc(r.name)}" aria-pressed="${room===r.name}">${esc(r.name)}<small>${n}</small></button>`;}).join("")}</div>`:""}
  <div class="p3wrap"><div id="p3canvas" class="p3canvas${mode==="2d"?" plan2d":""}" role="img" aria-label="${mode==="2d"?"Plan coté du logement":"Maquette 3D du logement et du câblage"}"><p class="qhint" id="p3msg" style="margin:auto">${mode==="2d"?"Préparation du plan…":"Chargement de la maquette 3D…"}</p></div><div class="p3bub" id="p3bub"></div><div class="p3info" id="p3info" hidden></div><div class="p3cap" id="p3cap" hidden aria-live="polite"><i id="p3capc"></i><div><b id="p3capt"></b><small id="p3caps"></small></div><em id="p3capn"></em></div></div>
  <div class="p3legend"><button type="button" class="p3leg" data-p3k="murs" aria-pressed="${!off.has("murs")}"><i style="background:#d8c9ad"></i>Murs et cloisons</button>${Object.entries(P3K).filter(([k])=>byKind[k]).map(([k,v])=>`<button type="button" class="p3leg" data-p3k="${k}" aria-pressed="${!off.has(k)}"><i style="background:${v.c}"></i>${esc(v.n)}</button>`).join("")}<span class="qhint" style="margin:0 0 0 auto">${mode==="2d"?"Clic sur une pièce, un symbole ou un câble":"Glisser pour tourner · molette pour zoomer · choisir une pièce au-dessus · clic sur un équipement"}</span></div>
  ${M&&mode==="3d"?p3VidPanel(M):M?`<p class="qhint" style="margin:8px 4px 0">La vidéo se crée depuis la maquette 3D.</p>`:""}</section>
 ${M?`<section class="card"><div class="cardhead"><h2 class="cardtitle" id="p3tblh">${p3TblTitle(M.circ,rsv)}</h2></div>
  <div class="chips p3lots" role="group" aria-label="Afficher un lot">${lots.map(([k,l])=>{const n=k==="all"?M.circ.length:M.circ.filter(c=>p3InLot(c,k)).length;return `<button type="button" class="chip" data-p3lot="${k}" aria-pressed="${lot===k}">${esc(l)}<small>${n}</small></button>`;}).join("")}</div>
  <div class="p3tbl"><table><thead><tr><th>Circuit</th><th>Protection / organe</th><th>Câble / tube</th><th>Éléments</th><th>Longueur ≈</th></tr></thead><tbody>${M.circ.map((c,i)=>`<tr data-p3hl="${i}" class="${state.p3hl===i?"on":""}"${(rsv&&!rsv.has(i))||!p3InLot(c,lot)?" hidden":""}><td><span class="dot" style="background:${P3K[c.kind].c}"></span>${esc(c.name)}</td><td>${esc(c.prot)}</td><td>${esc(c.cable)}</td><td>${c.els.length}</td><td>${c.len} m</td></tr>`).join("")}</tbody></table></div>
  <p class="qhint" style="margin:0">Clique sur une ligne pour mettre le circuit en évidence dans la maquette et sur le plan. Longueurs : tracé au plafond ou au sol + 10 %, sur un plan schématique (à reprendre sur le vrai plan). Les pièces sont disposées automatiquement selon leur surface.</p>
  <div class="p3norm" id="p3norm">${p3NormHTML(lot)}</div>
  <div class="actions"><button type="button" class="btn" id="p3cart">${I("box")}<span id="p3cartl">${lot==="plomb"?"Ajouter les tubes au récapitulatif":"Ajouter les câbles au récapitulatif"}</span></button><button type="button" class="btn sec" id="p3copy">${I("copy")}Copier les circuits</button><span class="toast" id="toastp3" aria-live="polite"></span></div></section>`:""}`;
}
let P3R=null;
function p3Load(cb){
 if(window.THREE&&THREE.OrbitControls) return cb();
 if(window.P3FAIL) return p3Fail();
 /* bibliothèque 3D livrée avec l'appli (vendor/, en cache hors ligne) ; CDN seulement en secours */
 const js=(urls,ok)=>{const [u,...rest]=urls;const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>{s.remove();rest.length?js(rest,ok):p3Fail();};document.head.appendChild(s);};
 clearTimeout(window.P3T);window.P3T=setTimeout(()=>{if(!(window.THREE&&THREE.OrbitControls))p3Fail();},12000);
 js(["vendor/three.min.js","https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"],()=>js(["vendor/OrbitControls.js","https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"],cb));
}
function p3Fail(){window.P3FAIL=1;const m=$("p3msg");if(m)m.textContent="La vue 3D n'a pas pu se charger (hors connexion ou bibliothèque 3D indisponible). Le tableau des circuits reste valable.";
 if($("fv3d")&&state.fvv!=="2d"){state.fvv="2d";render();return;}
 document.querySelectorAll(".tb3d > p.qhint,.pm-3d > p.qhint").forEach(p=>{if(/Chargement/.test(p.textContent))p.textContent="Vue 3D indisponible hors connexion : utilise la vue 2D.";});}
function p3Dispose(){if(P3R){p3AnimStop(true);cancelAnimationFrame(P3R.raf);P3R.ro&&P3R.ro.disconnect();P3R.renderer.dispose();P3R=null;}}
function plan3dBind(){
 const H=p3H();
 const up=()=>{save();render();};
 document.querySelectorAll("[data-p3r]").forEach(el=>el.onchange=()=>{const[i,f]=el.dataset.p3r.split(":");const r=H.rooms[+i];r[f]=f==="p"?el.value:Math.max(f==="q"?1:0,+el.value||0);up();});
 document.querySelectorAll("[data-p3s]").forEach(el=>el.onchange=()=>{H.sys[el.dataset.p3s]=el.checked?1:0;up();});
 document.querySelectorAll("[data-p3k]").forEach(el=>el.onclick=()=>{const k=el.dataset.p3k,o=new Set(state.p3off||[]);o.has(k)?o.delete(k):o.add(k);state.p3off=[...o];el.setAttribute("aria-pressed",!o.has(k));p3Apply();});
 document.querySelectorAll("tr[data-p3hl]").forEach(el=>el.onclick=()=>{const i=+el.dataset.p3hl;p3SetHL(state.p3hl===i?null:i);});
 document.querySelectorAll("[data-p3lot]").forEach(el=>el.onclick=()=>p3LotSel(el.dataset.p3lot));
 const M=p3Model(H);
 const lotC=()=>M.circ.filter(c=>p3InLot(c,state.p3lot)),lotN=()=>state.p3lot&&state.p3lot!=="all"?" — "+(P3LOTS.find(x=>x[0]===state.p3lot)||P3LOTS[0])[1]:"";
 if(M&&$("p3cart"))$("p3cart").onclick=()=>{const agg={},CC=lotC();CC.forEach(c=>{const k=c.cable;agg[k]=(agg[k]||0)+c.len;});cartAdd({catId:"elec",fam:"cables",title:`Schéma 3D${lotN()} — ${M.rooms.length} pièces, ${CC.length} circuits`,room:"Logement",mode:"detail",lines:[...Object.entries(agg).map(([k,v])=>({name:(/^(Gaine|Tube)/.test(k)?"":"Câble / liaison : ")+k,qty:v,u:"m"})),...M.els.filter(e=>!e.hide&&["bouche","bouchei","ea","toit","sw2","mod","grille","dtio","telec","evier","lavabo","douche","bain","wc","nour","rob","regard"].includes(e.t)&&CC.some(c=>c.els.includes(e))).reduce((acc,e)=>{const n=e.lab;const f=acc.find(x=>x.name===n);f?f.qty++:acc.push({name:n,qty:1,u:"u"});return acc;},[]),...CC.filter(c=>c.prot.startsWith("Disj")).reduce((acc,c)=>{const f=acc.find(x=>x.name===c.prot);f?f.qty++:acc.push({name:c.prot,qty:1,u:"u"});return acc;},[])]});save();$("toastp3").innerHTML=`Ajouté. <button type="button" class="linkbtn" data-view="panier">Voir le récapitulatif</button>`;const cc=$("cartcount");cc.textContent=state.cart.length;cc.hidden=false;};
 if(M&&$("p3copy"))$("p3copy").onclick=()=>copy(["Schéma du logement — circuits"+lotN(),...lotC().map(c=>`- ${c.name} | ${c.prot} | ${c.cable} | ${c.els.length} élément(s) | ≈ ${c.len} m`)].join("\n"),$("toastp3"),"Copié.");
 p3Dispose();
 if(!M){const m=$("p3msg");if(m)m.textContent="Ajoute au moins une pièce avec une surface.";return;}
 if(state.p3mode==="2d")p3Plan(M);else p3Load(()=>p3Scene(M));
 p3VidBind(M);
}
function p3Scene(M){
 const box=$("p3canvas"); if(!box) return; box.innerHTML="";
 P3V.setM(M);
 const V=P3V.build(box,{log:p3H().log,front:true});
 const {renderer,scene,cam,ctl}=V;
 const h=V.home();
 if(state.p3cam){cam.position.fromArray(state.p3cam.p);ctl.target.fromArray(state.p3cam.t);}else{cam.position.copy(h.p);ctl.target.copy(h.t);}
 const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let down=null;
 renderer.domElement.addEventListener("pointerdown",ev=>{down=[ev.clientX,ev.clientY];if(P3R)P3R.fly=null;});
 renderer.domElement.addEventListener("pointerup",ev=>{if(!down||Math.hypot(ev.clientX-down[0],ev.clientY-down[1])>5||!P3R||P3R.anim)return;const b=renderer.domElement.getBoundingClientRect();mv.set(((ev.clientX-b.left)/b.width)*2-1,-((ev.clientY-b.top)/b.height)*2+1);ray.setFromCamera(mv,cam);
  const hit=ray.intersectObjects(V.els.filter(o=>o.visible),false)[0];if(!hit){$("p3info").hidden=true;if(state.p3hl!=null)p3SetHL(null);return;}p3ElInfo(hit.object.userData.el);});
 const tick=()=>{
  if(P3R.anim)p3AnimFrame();
  else{if(P3R.fly){ctl.target.lerp(P3R.fly.t,0.1);cam.position.lerp(P3R.fly.p,0.1);if(cam.position.distanceTo(P3R.fly.p)<0.03)P3R.fly=null;}ctl.update();}
  V.update();renderer.render(scene,cam);if(P3R.anim)p3AnimAfter();
  if(!P3R)return;
  p3BubUpdate();P3R.raf=requestAnimationFrame(tick);if(!P3R.anim)state.p3cam={p:cam.position.toArray(),t:ctl.target.toArray()};
 };
 P3R={renderer,scene,cam,ctl,lines:V.lines,objs:V.objs,raf:0,M,cx:V.cx,cz:V.cz,span:V.span,V,fly:null,bubs:[]};
 P3R.ro=new ResizeObserver(()=>{const w=box.clientWidth,hh=box.clientHeight;if(!w||!hh||(P3R&&P3R.rec))return;renderer.setSize(w,hh);cam.aspect=w/hh;cam.updateProjectionMatrix();});P3R.ro.observe(box);
 p3Apply();p3BubBuild();tick();
}
/* ----- sélection : pièce, circuit, équipement (communes à la 3D et au plan 2D) ----- */
function p3Room(){const D=P3V.D;return D&&state.p3room!=null?D.rooms.find(r=>r.name===state.p3room):null;}
function p3RoomSel(name){
 state.p3room=name||null;state.p3hl=null;
 document.querySelectorAll("[data-p3room]").forEach(b=>{if(b.classList.contains("chip"))b.setAttribute("aria-pressed",(b.dataset.p3room||null)===state.p3room);});
 const rs=state.p3room!=null&&P3V.D?P3V.roomCircs(state.p3room):null;
 document.querySelectorAll("tr[data-p3hl]").forEach(t=>t.classList.remove("on"));p3Rows();
 const r=p3Room(),inf=$("p3info");
 if(r&&inf){const D=P3V.D,E=D.els.filter(e=>e.room===r.name);inf.innerHTML=`<b>${esc(r.name)} · ${Math.round(r.area)} m²</b><small>${E.length} équipement${E.length>1?"s":""} · ${rs.size} circuit${rs.size>1?"s":""} — clique sur une bulle pour isoler un circuit</small>${[...rs].map(j=>{const c=D.circ[j];return `<span><i style="background:${P3K[c.kind].c}"></i>${esc(c.name)}${c.prot!=="—"?" — "+esc(c.prot):""}</span>`;}).join("")}`;inf.hidden=false;}
 else if(inf)inf.hidden=true;
 p3Apply();p3BubBuild();p3VidRefresh();
 if(P3R&&P3R.V){const v=r?P3R.V.roomView(r):P3R.V.home();P3R.fly={p:v.p,t:v.t};}
}
function p3SetHL(j,keepInfo){
 state.p3hl=j;
 document.querySelectorAll("tr[data-p3hl]").forEach(t=>t.classList.toggle("on",+t.dataset.p3hl===j));
 if(!keepInfo){const inf=$("p3info");if(j!=null&&P3V.D){const c=P3V.D.circ[j],rooms=[...new Set(c.els.map(i=>P3V.D.els[i].room))];inf.innerHTML=`<b><i style="background:${P3K[c.kind].c};width:12px;height:12px;border-radius:50%"></i>&nbsp;${esc(c.name)}</b><small>${esc(P3K[c.kind].n)}</small><span>Protection : ${esc(c.prot)}</span><span>Câble : ${esc(c.cable)}</span><span>${c.els.length} élément${c.els.length>1?"s":""} · ≈ ${c.len} m</span><small>${rooms.map(esc).join(" · ")}</small>`;inf.hidden=false;}else if(state.p3room==null)inf.hidden=true;}
 p3Apply();p3BubBuild();p3VidRefresh();
}
function p3ElInfo(i){
 const D=P3V.D,e=D.els[i];if(!e)return;const cs=P3V.circOfEl(i),inf=$("p3info");
 inf.innerHTML=`<b>${esc(e.lab)}</b><small>${esc(e.room)}${P3V.HAUT[e.t]?" · "+esc(P3V.HAUT[e.t]):""}</small>${cs.map(({c})=>`<span><i style="background:${P3K[c.kind].c}"></i>${esc(c.name)} — ${esc(c.prot)} · ${esc(c.cable)} · ≈ ${c.len} m</span>`).join("")}`;inf.hidden=false;
 p3SetHL(cs.length?cs[0].j:null,true);
}
function p3Apply(){
 if(state.p3mode==="2d"){p3PlanHL();return;}
 if(!P3R||!P3R.V) return; const off=new Set(state.p3off||[]), hl=state.p3hl, rs=state.p3room!=null?P3V.roomCircs(state.p3room):null, D=P3V.D;
 const ls=p3LotSet(),elOk=i=>!ls||state.p3lot==="all"||D.els[i].t==="tab"||!P3V.circOfEl(i).length||P3V.circOfEl(i).some(({j})=>ls.has(j));
 P3R.lines.forEach(l=>{const k=l.userData.kind,j=l.userData.circ;l.visible=!off.has(k)&&(!ls||ls.has(j));l.material.opacity=hl!=null?(hl===j?1:0.1):rs?(rs.has(j)?1:0.07):1;});
 P3R.objs.forEach(o=>{if(o.userData.kind)o.visible=!off.has(o.userData.kind);});
 P3R.V.els.forEach(m=>{const e=D.els[m.userData.el];m.visible=elOk(m.userData.el);const inC=hl!=null&&(D.circ[hl].els.includes(m.userData.el)||D.circ[hl].from===m.userData.el);m.material.opacity=(rs&&e&&e.room!==state.p3room&&!inC)||(hl!=null&&!inC&&e.t!=="tab")?0.3:1;m.scale.setScalar(inC?1.5:1);});
 P3R.V.setLook({roof:state.p3floor?"off":(state.p3roof||"off"),floor:!!state.p3floor,ghost:!!state.p3ghost,night:!!state.p3night,dark:!!state.dark});
}
/* ----- bulles : une par pièce, ou une par circuit de la pièce choisie ----- */
function p3BubBuild(){
 const L=$("p3bub");if(!L)return;if(!P3R||!P3R.V||state.p3mode==="2d"){L.innerHTML="";if(P3R)P3R.bubs=[];return;}
 const D=P3V.D,items=[];
 if(state.p3room==null){}
 else{const off=new Set(state.p3off||[]);[...P3V.roomCircs(state.p3room)].forEach(j=>{const c=D.circ[j];if(off.has(c.kind)||!p3InLot(c,state.p3lot))return;const P=c.els.map(i=>D.els[i]).filter(e=>e.room===state.p3room);if(!P.length)return;const a=P.reduce((s,e)=>[s[0]+e.x/P.length,s[1]+e.y/P.length,s[2]+e.z/P.length],[0,0,0]);
  items.push({a:[a[0],a[1]+0.3,a[2]],h:`<button type="button" class="bub${state.p3hl===j?" on":""}" data-p3bhl="${j}" style="--c:${P3K[c.kind].c}" title="${esc(c.name)} — ${esc(c.prot)} · ${esc(c.cable)}"><i></i>${esc(c.name.replace(/ \(\d+ W\)/,""))}${c.prot!=="—"?`<small>${esc(c.prot.replace("Disj. ",""))}</small>`:""}</button>`});});}
 L.innerHTML=items.map(x=>x.h).join("");P3R.bubs=[...L.children].map((el,k)=>({el,v:new THREE.Vector3(...items[k].a)}));
}
function p3BubUpdate(){
 const L=$("p3bub");if(!L||!P3R||!P3R.bubs)return;L.style.display=P3R.anim?"none":"";if(P3R.anim)return;
 const cv=P3R.renderer.domElement,W=cv.clientWidth,H=cv.clientHeight,placed=[];
 P3R.bubs.map(b=>{const p=b.v.clone().project(P3R.cam);return {b,x:(p.x+1)/2*W,y:(1-p.y)/2*H,z:p.z,w:b.el.offsetWidth,h:b.el.offsetHeight};}).sort((a,b)=>a.y-b.y).forEach(o=>{
  if(o.z>1||o.x<-50||o.x>W+50){o.b.el.style.visibility="hidden";return;}
  let y=o.y-o.h/2;for(const q of placed)if(Math.abs(q.x-o.x)<(q.w+o.w)/2+4&&y<q.y+q.h+4&&y+o.h>q.y-4)y=q.y+q.h+4;
  placed.push({x:o.x,y,w:o.w,h:o.h});o.b.el.style.visibility="";o.b.el.style.transform=`translate(${Math.round(o.x-o.w/2)}px,${Math.round(y)}px)`;});
}
/* ----- plan 2D ----- */
function p3Plan(M){
 const box=$("p3canvas");if(!box)return;P3V.setM(M);
 box.innerHTML=`<div class="p3plan">${P3V.planSVG()}</div><div class="p3plan-leg">${P3V.legendSVG()}</div>`;
 const svg=$("plan");
 svg.addEventListener("click",ev=>{const g=ev.target.closest(".sym");if(g){p3ElInfo(+g.dataset.el);return;}const w=ev.target.closest(".wire");if(w){const j=+w.dataset.c;p3SetHL(state.p3hl===j?null:j);return;}const r=ev.target.closest("[data-room]");if(r){p3RoomSel(r.dataset.room===state.p3room?null:r.dataset.room);return;}});
 p3PlanHL();
 const r=p3Room();if(r)p3RoomSel(r.name);
}
function p3PlanHL(){
 if(!$("plan")||!P3V.D)return;const D=P3V.D,off=new Set(state.p3off||[]),hl=state.p3hl,rs=state.p3room!=null?P3V.roomCircs(state.p3room):null;
 const ls=p3LotSet(),elOk=i=>!ls||state.p3lot==="all"||D.els[i].t==="tab"||!P3V.circOfEl(i).length||P3V.circOfEl(i).some(({j})=>ls.has(j));
 document.querySelectorAll("#plan .wire").forEach(p=>{const j=+p.dataset.c;p.style.display=off.has(p.dataset.k)||(ls&&!ls.has(j))?"none":"";p.classList.toggle("dim",hl!=null?hl!==j:!!rs&&!rs.has(j));p.classList.toggle("on",hl===j);});
 const els=hl!=null?new Set([...D.circ[hl].els,D.circ[hl].from].filter(x=>x!=null)):null;
 document.querySelectorAll("#plan .sym").forEach(g=>{const i=+g.dataset.el,e=D.els[i];g.classList.toggle("dim",els?!els.has(i):!!rs&&e.room!==state.p3room);g.classList.toggle("on",!!els&&els.has(i));g.style.display=off.has(P3V.ELKIND[i])||!elOk(i)?"none":"";});
 document.querySelectorAll("#plan .room").forEach(r=>r.classList.toggle("sel",r.dataset.room===state.p3room));
}

/* ===== VIDÉO DU SCHÉMA 3D : visite animée, tracé réseau par réseau, export vidéo ===== */
const P3VMODES=[["full","Visite complète","Tour du logement puis chaque réseau tracé depuis le tableau"],["tour","Tour du logement","Rotation autour de l'installation complète"],["circ","Circuit sélectionné","Le circuit choisi dans le tableau, tracé pas à pas"]];
let P3VOUT=null; /* dernière vidéo créée : {url,blob,ext,size,dur,name} */
function p3VidPanel(M){
 const m=state.p3vmode||"full", hl=state.p3hl, hasC=hl!=null&&M.circ[hl];
 const canRec=typeof MediaRecorder!=="undefined"&&!!HTMLCanvasElement.prototype.captureStream;
 const steps=p3Steps(M,m==="circ"&&!hasC?"full":m), d=Math.round(steps.reduce((k,x)=>k+x.d,0));
 return `<div class="p3vid" id="p3vid"><div class="p3vrow"><p class="sub" style="margin-right:6px">Vidéo</p><div class="seg" role="group" aria-label="Scénario de la vidéo">${P3VMODES.map(([k,l,t])=>`<button type="button" data-p3vm="${k}" aria-pressed="${m===k}" title="${esc(t)}"${k==="circ"&&!hasC?" disabled":""}>${esc(l)}</button>`).join("")}</div><span class="qhint" style="margin:0">≈ ${d} s · 1280 × 720</span></div>
 <p class="qhint" style="margin:0">${m==="circ"&&!hasC?"Clique d'abord sur une ligne du tableau des circuits pour choisir le circuit à filmer.":esc((P3VMODES.find(x=>x[0]===m)||P3VMODES[0])[2])+". Les légendes (circuits, protections, longueurs) sont incrustées dans la vidéo."}</p>
 <div class="p3vrow"><button type="button" class="btn sec" id="p3vplay">${I("vplay")}Aperçu</button><button type="button" class="btn rec" id="p3vrec"${canRec?"":" disabled"}>${I("vrec")}Créer la vidéo</button><button type="button" class="btn sec" id="p3vstop" hidden>Arrêter</button><div class="p3prog" aria-hidden="true"><i id="p3vbar"></i></div><span class="toast" id="p3vmsg" aria-live="polite">${canRec?"":"Ce navigateur ne sait pas enregistrer la vidéo : l'aperçu reste disponible."}</span></div>
 <div class="p3out" id="p3vout"${P3VOUT?"":" hidden"}>${P3VOUT?p3VidOut():""}</div></div>`;
}
function p3VidOut(){const o=P3VOUT;return `<video src="${o.url}" controls playsinline></video><div class="meta"><b>${esc(o.name)}</b><span class="qhint" style="margin:0">${o.ext.toUpperCase()} · ${Math.round(o.dur)} s · ${(o.size/1048576).toFixed(1)} Mo</span><div class="actions"><button type="button" class="btn" id="p3vdl">${I("vdl")}Télécharger</button><button type="button" class="btn sec" id="p3vdel">Effacer</button></div><span class="toast" id="p3vdlmsg" aria-live="polite"></span><span class="qhint" style="margin:0">À envoyer au client par mail ou WhatsApp, ou à montrer au comptoir.</span></div>`;}
function p3Sum(list){
 const pr={};list.forEach(c=>{if(c.prot&&c.prot!=="—")pr[c.prot]=(pr[c.prot]||0)+1;});
 const L=list.reduce((k,c)=>k+(c.len||0),0), cab=[...new Set(list.map(c=>c.cable.split(" (")[0].split(" —")[0]))].slice(0,2).join(", ");
 return {L,txt:[`${list.length} circuit${list.length>1?"s":""}`,Object.entries(pr).slice(0,3).map(([k,v])=>`${v} × ${k}`).join(" + "),cab,`≈ ${L} m`].filter(Boolean).join(" · ")};
}
function p3Steps(M,mode){
 const H=p3H(), area=Math.round(M.rooms.reduce((k,r)=>k+r.area,0));
 const intro={d:4,title:`${H.log==="appart"?"Appartement":"Maison"} · ${M.rooms.length} pièces · ${area} m²`,sub:"Schéma de principe de l'installation selon la NF C 15-100",c:"#4f46e5",show:"none"};
 const tot=p3Sum(M.circ);
 if(mode==="tour") return [{d:14,title:`Installation complète · ${M.rooms.length} pièces · ${area} m²`,sub:`${M.circ.length} circuits · ≈ ${tot.L} m de câbles et liaisons`,c:"#4f46e5",show:"all"}];
 if(mode==="circ"){const i=state.p3hl,c=M.circ[i];if(!c)return p3Steps(M,"full");return [{d:7,title:c.name,sub:[c.prot!=="—"?c.prot:"",c.cable,`${c.els.length} élément${c.els.length>1?"s":""}`,`≈ ${c.len} m`].filter(Boolean).join(" · "),c:P3K[c.kind].c,show:"circ",circ:i}];}
 const kinds=Object.keys(P3K).filter(k=>M.circ.some(c=>c.kind===k));
 return [intro,...kinds.map(k=>({d:4.5,title:P3K[k].n,sub:p3Sum(M.circ.filter(c=>c.kind===k)).txt,c:P3K[k].c,show:"kind",kind:k,ki:kinds.indexOf(k),kinds})),{d:5,title:"Installation complète",sub:`${M.circ.length} circuits · ≈ ${tot.L} m de câbles et liaisons · métrés indicatifs`,c:"#4f46e5",show:"all"}];
}
function p3Prog(l,f){
 f=Math.max(0,Math.min(1,f));
 if(l.isMesh){const g=l.geometry,n=g.index?g.index.count:g.attributes.position.count;g.setDrawRange(0,f>=1?Infinity:Math.floor(n*f/3)*3);return;}
 const o=l.userData.orig,cum=l.userData.cum;if(!o)return;const a=l.geometry.attributes.position,arr=a.array,T=cum[cum.length-1]*f;
 for(let k=0;k<cum.length;k++){if(cum[k]<=T){arr[3*k]=o[3*k];arr[3*k+1]=o[3*k+1];arr[3*k+2]=o[3*k+2];}else{const k0=k-1,s=(T-cum[k0])/((cum[k]-cum[k0])||1);for(let m=k;m<cum.length;m++)for(let j=0;j<3;j++)arr[3*m+j]=o[3*k0+j]+(o[3*k+j]-o[3*k0+j])*s;break;}}
 a.needsUpdate=true;
}
function p3AnimStart(rec){
 if(!P3R||P3R.anim)return;const M=P3R.M,m=state.p3vmode||"full";
 const steps=p3Steps(M,m==="circ"&&state.p3hl==null?"full":m);let acc=0;steps.forEach(s=>{s.t0=acc;acc+=s.d;});
 const R=P3R,box=$("p3canvas");
 R.save={p:R.cam.position.toArray(),t:R.ctl.target.toArray()};R.ctl.enabled=false;$("p3info").hidden=true;
 /* cadrage : tour complet autour du logement, ou rapproché sur le circuit choisi */
 let tg=new THREE.Vector3(R.cx,0.8,R.cz),rad=R.span*0.84+2.8,hy=R.span*0.56+2.3;
 if(steps[0].show==="circ"){const c=M.circ[steps[0].circ];const xs=c.pts.map(p=>p[0]),zs=c.pts.map(p=>p[2]);const ex=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs));tg.set((Math.max(...xs)+Math.min(...xs))/2,1,(Math.max(...zs)+Math.min(...zs))/2);rad=Math.max(5,ex*1.1+2.5);hy=rad*0.75;}
 R.anim={steps,total:acc,t0:performance.now(),tg,rad,hy,a0:Math.atan2(R.save.p[0]-R.cx,R.save.p[2]-R.cz),turn:m==="tour"?Math.PI*2:steps[0].show==="circ"?Math.PI*0.5:Math.PI*1.25,last:-1};
 if(rec){
  box.classList.add("rec");R.rec={pr:R.renderer.getPixelRatio()};R.renderer.setPixelRatio(1);R.renderer.setSize(1280,720,false);R.cam.aspect=1280/720;R.cam.updateProjectionMatrix();
  const cv=document.createElement("canvas");cv.width=1280;cv.height=720;R.rec.cv=cv;R.rec.ctx=cv.getContext("2d");
  const mt=["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"].find(t=>{try{return MediaRecorder.isTypeSupported(t);}catch(e){return false;}})||"";
  R.rec.mime=mt;R.rec.ext=mt.includes("mp4")?"mp4":"webm";R.rec.chunks=[];
  try{const st=cv.captureStream(30);const mr=new MediaRecorder(st,mt?{mimeType:mt,videoBitsPerSecond:6e6}:{videoBitsPerSecond:6e6});R.rec.mr=mr;const rc=R.rec;mr.ondataavailable=e=>{if(e.data&&e.data.size)rc.chunks.push(e.data);};mr.onstop=()=>p3RecDone(rc);mr.start(500);}
  catch(e){$("p3vmsg").textContent="Enregistrement impossible dans ce navigateur : "+e.message;box.classList.remove("rec");R.renderer.setPixelRatio(R.rec.pr);R.rec=null;R.anim=null;R.ctl.enabled=true;return;}
 }
 $("p3vplay").disabled=true;$("p3vrec").disabled=true;$("p3vstop").hidden=false;$("p3vmsg").textContent=rec?"Enregistrement en cours… garde cet onglet ouvert.":"Aperçu en cours…";
}
function p3AnimFrame(){
 const R=P3R,A=R.anim,t=Math.min(A.total,(performance.now()-A.t0)/1000),u=t/A.total;
 const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
 const a=A.a0+A.turn*ease(u),r=A.rad*(1-0.12*Math.sin(Math.PI*u)),y=A.hy*(1+0.15*Math.cos(Math.PI*2*u));
 R.cam.position.set(A.tg.x+Math.sin(a)*r,y,A.tg.z+Math.cos(a)*r);R.cam.lookAt(A.tg);
 let si=A.steps.findIndex(s=>t<s.t0+s.d);if(si<0)si=A.steps.length-1;const S=A.steps[si],f=Math.min(1,(t-S.t0)/(S.d*0.7));
 R.lines.forEach(l=>{const k=l.userData.kind,i=l.userData.circ;let vis=true,op=1,pr=1;
  if(S.show==="none")vis=false;
  else if(S.show==="kind"){const ki=S.kinds.indexOf(k);if(ki>S.ki)vis=false;else if(ki<S.ki)op=0.28;else pr=f;}
  else if(S.show==="circ"){if(i===S.circ)pr=f;else op=0.08;}
  l.visible=vis;l.material.opacity=op;p3Prog(l,pr);});
 if(si!==A.last){A.last=si;const cp=$("p3cap");if(cp){cp.hidden=false;$("p3capc").style.background=S.c;$("p3capt").textContent=S.title;$("p3caps").textContent=S.sub;$("p3capn").textContent=A.steps.length>1?`${si+1} / ${A.steps.length}`:"";}}
 A.S=S;A.si=si;const b=$("p3vbar");if(b)b.style.width=(u*100).toFixed(1)+"%";
 if(t>=A.total)A.end=true;
}
function p3AnimAfter(){
 const R=P3R,A=R.anim;
 if(R.rec&&R.rec.ctx){const k=R.rec.ctx,S=A.S;k.drawImage(R.renderer.domElement,0,0,1280,720);
  const g=k.createLinearGradient(0,600,0,720);g.addColorStop(0,"rgba(17,24,39,0)");g.addColorStop(1,"rgba(17,24,39,.82)");k.fillStyle=g;k.fillRect(0,560,1280,160);
  k.fillStyle=S.c;k.fillRect(40,624,8,62);k.fillStyle="#fff";k.textBaseline="alphabetic";k.font="700 34px Inter,system-ui,sans-serif";k.fillText(S.title,64,654);
  k.font="400 21px Inter,system-ui,sans-serif";k.globalAlpha=.9;k.fillText(S.sub.length>110?S.sub.slice(0,108)+"…":S.sub,64,684);k.globalAlpha=1;
  k.fillStyle="rgba(17,24,39,.7)";const lab="Assistant technique comptoir";k.font="600 17px Inter,system-ui,sans-serif";const w=k.measureText(lab).width+28;k.beginPath();k.roundRect?k.roundRect(24,22,w,34,17):k.rect(24,22,w,34);k.fill();k.fillStyle="#fff";k.fillText(lab,38,45);
  if(A.steps.length>1){k.font="600 16px Inter,system-ui,sans-serif";k.textAlign="right";k.fillText(`${A.si+1} / ${A.steps.length}`,1250,690);k.textAlign="left";}
  k.fillStyle="rgba(255,255,255,.25)";k.fillRect(0,716,1280,4);k.fillStyle=S.c;k.fillRect(0,716,1280*Math.min(1,(performance.now()-A.t0)/1000/A.total),4);}
 if(A.end)p3AnimStop(false);
}
function p3AnimStop(silent){
 const R=P3R;if(!R||!R.anim)return;R.anim=null;
 R.lines.forEach(l=>p3Prog(l,1));
 if(R.save){R.cam.position.fromArray(R.save.p);R.ctl.target.fromArray(R.save.t);}R.ctl.enabled=true;
 const rec=R.rec;
 if(rec){R.rec=null;try{rec.mr&&rec.mr.state!=="inactive"&&rec.mr.stop();}catch(e){}if(silent)rec.cancel=true;
  const box=$("p3canvas");if(box){box.classList.remove("rec");}R.renderer.setPixelRatio(rec.pr);const w=box?box.clientWidth:900,h=box?box.clientHeight:560;if(w&&h){R.renderer.setSize(w,h);R.cam.aspect=w/h;R.cam.updateProjectionMatrix();}}
 p3Apply();
 if(silent)return;
 const cp=$("p3cap");if(cp)cp.hidden=true;const b=$("p3vbar");if(b)b.style.width="0";
 if($("p3vplay")){$("p3vplay").disabled=false;$("p3vrec").disabled=typeof MediaRecorder==="undefined";$("p3vstop").hidden=true;if(!rec)$("p3vmsg").textContent="";else $("p3vmsg").textContent="Finalisation de la vidéo…";}
}
function p3RecDone(rec){
 if(rec.cancel||!rec.chunks.length){const m=$("p3vmsg");if(m&&!rec.cancel)m.textContent="Aucune image enregistrée : réessaie en gardant l'onglet visible.";return;}
 const blob=new Blob(rec.chunks,{type:rec.mime||"video/webm"});
 if(P3VOUT)URL.revokeObjectURL(P3VOUT.url);
 const H=p3H(),m=state.p3vmode||"full",d=new Date(),pad=n=>String(n).padStart(2,"0");
 P3VOUT={blob,url:URL.createObjectURL(blob),ext:rec.ext,size:blob.size,dur:rec.dur||0,name:`schema-${H.log==="appart"?"appartement":"maison"}-${m==="tour"?"visite":m==="circ"?"circuit":"installation"}-${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.${rec.ext}`};
 const o=$("p3vout");if(o){o.innerHTML=p3VidOut();o.hidden=false;p3VidOutBind();const v=o.querySelector("video");if(v)v.onloadedmetadata=()=>{if(isFinite(v.duration)){P3VOUT.dur=v.duration;const q=o.querySelector(".meta .qhint");if(q)q.textContent=`${P3VOUT.ext.toUpperCase()} · ${Math.round(v.duration)} s · ${(P3VOUT.size/1048576).toFixed(1)} Mo`;}};}
 const m2=$("p3vmsg");if(m2)m2.textContent="Vidéo prête.";
}
async function p3Download(){
 const o=P3VOUT,msg=$("p3vdlmsg");if(!o)return;
 let dl=null;try{dl=window.claude&&typeof claude.use==="function"?await claude.use("downloads"):null;}catch(e){dl=null;}
 if(dl){try{await dl.save({filename:o.name,data:o.blob});if(msg)msg.textContent="Vidéo enregistrée.";return;}catch(e){const c=e&&e.code;if(c==="declined"){if(msg)msg.textContent="Téléchargement annulé.";return;}if(c==="rate_limited"){if(msg)msg.textContent="Une demande est déjà ouverte : réessaie dans un instant.";return;}}}
 try{const a=document.createElement("a");a.href=o.url;a.download=o.name;document.body.appendChild(a);a.click();a.remove();if(msg)msg.textContent="Téléchargement lancé. S'il ne démarre pas : clic droit sur la vidéo → Enregistrer la vidéo sous.";}
 catch(e){if(msg)msg.textContent="Clic droit sur la vidéo → Enregistrer la vidéo sous.";}
}
function p3VidOutBind(){
 if($("p3vdl"))$("p3vdl").onclick=p3Download;
 if($("p3vdel"))$("p3vdel").onclick=()=>{if(P3VOUT)URL.revokeObjectURL(P3VOUT.url);P3VOUT=null;const o=$("p3vout");o.innerHTML="";o.hidden=true;};
}
function p3VidBind(M){
 if(!M||!$("p3vid"))return;
 document.querySelectorAll("[data-p3vm]").forEach(el=>el.onclick=()=>{if(P3R&&P3R.anim)return;state.p3vmode=el.dataset.p3vm;const v=$("p3vid");v.outerHTML=p3VidPanel(M);p3VidBind(M);});
 $("p3vplay").onclick=()=>{if(!P3R){$("p3vmsg").textContent="La vue 3D n'est pas encore chargée.";return;}p3AnimStart(false);};
 $("p3vrec").onclick=()=>{if(!P3R){$("p3vmsg").textContent="La vue 3D n'est pas encore chargée.";return;}p3AnimStart(true);if(P3R.rec)P3R.rec.dur=P3R.anim.total;};
 $("p3vstop").onclick=()=>{if(!P3R||!P3R.anim)return;const r=!!P3R.rec;if(r)P3R.rec.dur=(performance.now()-P3R.anim.t0)/1000;p3AnimStop(false);if(!r)$("p3vmsg").textContent="Aperçu arrêté.";};
 p3VidOutBind();
}
function p3VidRefresh(){const v=$("p3vid");if(!v||(P3R&&P3R.anim))return;const M=p3Model(p3H());if(!M)return;v.outerHTML=p3VidPanel(M);p3VidBind(M);}

/* ===== DÉMO ANIMÉE VMC (coupe d'une maison, flux d'air) ===== */
function vmcDemo(){
 const dbl=state.vmcMode==="double";
 const NEUF="#1e88e5",VICIE="#8d6e63",CHAUD="#e53935";
 const flow=(id,d,c,n,dur,r=4)=>`<path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="4 5" opacity=".45"/>`+Array.from({length:n},(_,i)=>`<circle r="${r}" fill="${c}"><animateMotion dur="${dur}s" repeatCount="indefinite" begin="${(-i*dur/n).toFixed(2)}s"><mpath href="#${id}"/></animateMotion></circle>`).join("");
 const room=(x,w,name,sub,fill)=>`<rect x="${x}" y="150" width="${w}" height="150" fill="${fill}" stroke="currentColor" stroke-opacity=".35"/><text x="${x+w/2}" y="292" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">${name}</text><text x="${x+w/2}" y="278" font-size="10" text-anchor="middle" fill="currentColor" opacity=".65">${sub}</text>`;
 const lab=(x,y,t,o="")=>`<text x="${x}" y="${y}" font-size="11" fill="currentColor" ${o}>${t}</text>`;
 let cap=[];let s=`<polygon points="20,150 360,40 700,150" fill="none" stroke="currentColor" stroke-opacity=".5"/>`+lab(330,120,"Combles","font-weight=\"600\" opacity=\".7\"");
 s+=room(20,150,"Chambre","pièce sèche","rgba(30,136,229,.06)")+room(170,190,"Séjour","pièce sèche","rgba(30,136,229,.06)")+room(360,110,"Cuisine","pièce humide","rgba(141,110,99,.08)")+room(470,110,"Salle de bain","pièce humide","rgba(141,110,99,.08)")+room(580,120,"WC","pièce humide","rgba(141,110,99,.08)");
 /* portes détalonnées */
 [170,360,470,580].forEach(x=>{s+=`<rect x="${x-3}" y="230" width="6" height="62" fill="currentColor" opacity=".25"/>`;});
 /* caisson */
 s+=`<rect x="300" y="88" width="120" height="40" rx="6" fill="var(--surface,#fff)" stroke="currentColor"/>`+lab(360,105,dbl?"Caisson double flux":"Caisson VMC","text-anchor=\"middle\" font-weight=\"700\"")+lab(360,120,dbl?"échangeur + 2 ventilateurs":"ventilateur d'extraction","text-anchor=\"middle\" opacity=\".7\" font-size=\"10\"");
 /* bouches d'extraction */
 [[415,"Ø 125"],[525,"Ø 80"],[640,"Ø 80"]].forEach(([x,d])=>{s+=`<rect x="${x-14}" y="148" width="28" height="6" rx="2" fill="${VICIE}"/>`+lab(x,166,"bouche "+d,"text-anchor=\"middle\" font-size=\"9.5\" opacity=\".75\"");});
 /* extraction : pièces humides -> caisson -> rejet */
 s+=flow("e1","M415 200 L415 150 L415 132 L405 128",VICIE,5,3.2)+flow("e2","M525 200 L525 150 L525 135 L420 115",VICIE,5,3.6)+flow("e3","M640 200 L640 150 L640 138 L420 120",VICIE,5,4);
 s+=flow("rej","M360 88 L360 52 L360 18",VICIE,4,2.4)+lab(370,30,"rejet de l'air vicié (sortie de toit)","font-size=\"10.5\"");
 if(!dbl){
  /* entrées d'air menuiseries + transit sous portes */
  [[60,"entrée d'air"],[240,"entrée d'air"]].forEach(([x,t])=>{s+=`<rect x="${x-18}" y="168" width="36" height="6" rx="2" fill="${NEUF}"/>`+lab(x,186,t,"text-anchor=\"middle\" font-size=\"9.5\" opacity=\".75\"");});
  s+=flow("n1","M60 140 L60 172 L80 240 L168 286 L250 286",NEUF,6,4)+flow("n2","M240 140 L240 172 L270 250 L358 286 L415 230 L415 200",NEUF,6,4.4)+flow("n3","M300 286 L468 286 L525 230 L525 200",NEUF,5,4.6)+flow("n4","M330 290 L578 290 L640 230 L640 200",NEUF,5,5);
  cap=["Air neuf : entre par les entrées d'air des fenêtres des pièces sèches, traverse le logement sous les portes (détalonnage ≈ 1 cm)","Air vicié : aspiré par les bouches des pièces humides, rejeté dehors par le caisson. Hygroréglable : les bouches s'ouvrent davantage quand l'humidité monte."];
 } else {
  s+=flow("pn","M250 18 L250 52 L300 96",NEUF,4,2.6)+lab(150,30,"prise d'air neuf","font-size=\"10.5\"");
  [[95,"bouche d'insufflation"],[265,"bouche d'insufflation"]].forEach(([x,t])=>{s+=`<rect x="${x-14}" y="148" width="28" height="6" rx="2" fill="${CHAUD}"/>`+lab(x,166,t,"text-anchor=\"middle\" font-size=\"9.5\" opacity=\".75\"");});
  s+=flow("i1","M300 110 L95 135 L95 150 L95 200",CHAUD,5,3.6)+flow("i2","M300 118 L265 140 L265 150 L265 200",CHAUD,5,3)+flow("t1","M120 286 L340 288 L415 230",CHAUD,4,4.2,3)+flow("t2","M260 290 L520 290 L640 230",CHAUD,4,4.8,3);
  cap=["Air neuf : pris dehors, filtré, réchauffé dans l'échangeur par l'air extrait (sans mélange), puis insufflé dans les pièces sèches","Air vicié : extrait des pièces humides, cède sa chaleur à l'échangeur puis rejeté dehors. Pas d'entrées d'air aux fenêtres."];
 }
 return `<div class="vmcdemo"><div class="cardhead" style="margin-bottom:6px"><p class="sub" style="margin:0">Démo animée</p><div class="seg" role="group" aria-label="Type de VMC"><button type="button" data-vmcmode="simple" aria-pressed="${!dbl}">Simple flux</button><button type="button" data-vmcmode="double" aria-pressed="${dbl}">Double flux</button></div></div>
  <svg viewBox="0 0 720 306" width="100%" role="img" aria-label="Animation du circuit de l'air dans une maison équipée d'une VMC ${dbl?"double flux":"simple flux"}" style="color:var(--ink);max-width:820px">${s}</svg>
  ${cap.map(c=>`<p class="qhint" style="margin:4px 0 0">${esc(c)}</p>`).join("")}<div class="wleg"><span><i style="background:${NEUF}"></i>Air neuf</span>${dbl?`<span><i style="background:${CHAUD}"></i>Air neuf préchauffé</span>`:""}<span><i style="background:${VICIE}"></i>Air vicié (humidité, odeurs)</span></div></div>`;
}

/* ===== FONCTIONNEMENT : comment marche le système ou le produit ===== */
const FONC={
 pac:a=>({s:["L'unité extérieure capte les calories de l'air extérieur, même par temps froid, grâce au fluide frigorigène qui s'évapore à très basse température.","Le compresseur comprime ce fluide : sa température monte fortement.","Dans le module hydraulique, le fluide chaud cède sa chaleur à l'eau du chauffage dans un échangeur à plaques, puis repart vers l'unité extérieure.","Le circulateur envoie l'eau chaude vers les radiateurs ou le plancher chauffant. La régulation (sonde extérieure + loi d'eau) ajuste la température de départ selon la météo.","Par grand froid, l'appoint électrique ou la chaudière (version hybride) prend le relais. En version Duo, une vanne 3 voies bascule l'eau chaude vers le ballon sanitaire."],
  k:["COP : pour 1 kWh d'électricité consommé, la PAC restitue environ 3 à 4 kWh de chaleur (moins par grand froid).","Plus l'eau de départ est basse (plancher chauffant, radiateurs BT), meilleur est le rendement.","Dégivrage : l'unité extérieure inverse le cycle quelques minutes pour faire fondre le givre ; vapeur et ruissellement sont normaux."]}),
 pacaa:a=>({s:["L'unité extérieure capte les calories de l'air extérieur grâce au fluide frigorigène.","Le compresseur (inverter) comprime le fluide et règle sa vitesse selon le besoin : pas d'arrêts-démarrages permanents.","Le fluide chaud circule dans les liaisons frigorifiques jusqu'à l'unité intérieure : le ventilateur souffle l'air de la pièce à travers l'échangeur chaud.","En été, la vanne 4 voies inverse le cycle : l'unité intérieure absorbe la chaleur de la pièce et l'unité extérieure la rejette dehors (climatisation).","En multi-split, une seule unité extérieure alimente plusieurs unités intérieures, chacune avec sa liaison et sa consigne."],
  k:["Elle chauffe l'air, pas l'eau : l'eau chaude sanitaire se fait à part.","L'air chaud ne passe pas d'une pièce fermée à l'autre : une unité par pièce à chauffer.","Condensats : en froid, l'humidité de l'air se condense sur l'unité intérieure et doit être évacuée (tuyau ou pompe de relevage)."]}),
 clim:a=>FONC.pacaa(a),
 chauffage:a=>{const t=HMULTI()?null:HT[hRoom({p:a.piece,s:+a.surf,t:a.type||"auto"},a).type];
  const T={
   "Panneau rayonnant":["Une résistance chauffe une plaque en façade.","La plaque émet un rayonnement qui chauffe directement les personnes et les parois, comme le soleil.","Le thermostat électronique coupe et relance la résistance pour tenir la consigne."],
   "Inertie fluide":["Une résistance plongée dans un fluide caloporteur (huile ou eau glycolée) le chauffe.","Le fluide circule dans le corps du radiateur et répartit la chaleur sur toute la surface.","Le fluide garde la chaleur après l'arrêt de la résistance : chaleur douce et régulière."],
   "Inertie sèche (céramique, fonte)":["Une résistance chauffe un cœur massif (céramique, fonte, pierre).","Ce cœur stocke la chaleur et la restitue lentement, par rayonnement et convection.","La régulation anticipe : elle chauffe le cœur avant que la pièce ne refroidisse, pour un confort sans à-coups."],
   "Sèche-serviettes":["Une résistance chauffe le fluide des tubes (ou des tubes secs).","Les tubes chauffent la pièce et sèchent le linge posé dessus.","La soufflerie (si présente) envoie de l'air chaud pour une montée en température rapide le matin."],
   "Convecteur":["L'air froid entre par le bas de l'appareil.","Il se réchauffe au contact d'une résistance nue et ressort par le haut.","L'air chaud monte au plafond : chaleur peu homogène et air plus sec."],
   "Plinthe chauffante":["Une résistance chauffe un profilé bas posé au pied du mur.","L'air chaud monte le long du mur ou de la baie vitrée et crée un rideau de chaleur.","Utile là où un radiateur classique ne rentre pas."],
   "Soufflant d'appoint":["Un ventilateur pousse l'air à travers une résistance (souvent céramique).","La pièce chauffe en quelques minutes.","À utiliser en appoint : il ne stocke pas de chaleur."],
   "À accumulation":["La nuit, en heures creuses, des résistances chauffent un bloc de briques réfractaires.","Le bloc stocke la chaleur derrière une isolation.","Le jour, un volet ou un ventilateur libère cette chaleur selon le besoin de la pièce."],
   "Plafond rayonnant / infrarouge":["Un film ou un panneau chauffant est posé au plafond (ou au mur).","Il émet un rayonnement infrarouge qui chauffe les personnes et les objets, pas l'air.","Un thermostat par pièce pilote chaque zone."]};
  return {s:t?T[t.s]:["Chaque radiateur a sa résistance et son thermostat : il chauffe sa pièce indépendamment.","Le fil pilote (noir ou gris) transmet les ordres de la centrale de programmation : confort, éco, hors-gel, arrêt, confort -1 / -2 °C.","Les circuits regroupent les radiateurs selon la puissance (section du câble et calibre du disjoncteur)."],
   k:["Fil pilote : sans signal, le radiateur reste en confort. Le signal passe par le même disjoncteur que l'alimentation.","Le rendement électrique est de 100 % pour tous les types : le confort et la régulation font la différence de consommation.","Raccordement par sortie de câble, jamais sur une prise."]};},
 ecs:a=>a.type==="thermo"?{s:["Une petite pompe à chaleur au-dessus du ballon aspire l'air (local non chauffé ou extérieur par gaines).","Le fluide frigorigène capte les calories de cet air, le compresseur le chauffe.","Le fluide chaud passe dans un serpentin (condenseur) autour ou dans la cuve et chauffe l'eau.","L'air refroidi est rejeté ; une résistance d'appoint prend le relais si l'air est trop froid ou en cas de besoin rapide."],k:["Consomme 2 à 3 fois moins qu'un électrique classique.","Doit rester alimenté en permanence (la programmation gère les heures creuses).","Produit des condensats à évacuer."]}
  :{s:["L'eau froide entre en bas de la cuve par le groupe de sécurité.","Une résistance (blindée dans l'eau, ou stéatite dans un fourreau) chauffe l'eau ; le thermostat coupe à la température réglée (souvent 55 à 60 °C).","L'eau chaude, plus légère, monte et sort par le haut quand on ouvre un robinet ; l'eau froide la remplace par le bas.","Le contacteur jour / nuit autorise la chauffe en heures creuses sur signal du compteur."],k:["Le groupe de sécurité laisse s'échapper un peu d'eau pendant la chauffe : l'eau se dilate en chauffant, c'est normal.","L'anode (magnésium ou ACI) protège la cuve de la corrosion.","Un thermostat de sécurité coupe si la température s'emballe."]},
 vmc:a=>({s:["Le groupe (moteur) installé dans les combles aspire l'air en continu.","L'air vicié est extrait par les bouches des pièces humides : cuisine, salle de bain, WC.","L'air neuf entre par les entrées d'air des menuiseries des pièces sèches (séjour, chambres) et traverse le logement sous les portes.","En hygroréglable, les bouches s'ouvrent plus quand l'humidité monte ; en double flux, l'air neuf est insufflé et préchauffé par l'air extrait dans un échangeur."],
  k:["Elle ne doit jamais être coupée : circuit dédié 2 A.","Ne pas boucher les entrées d'air et garder un passage sous les portes.","Grande vitesse en cuisine pendant la cuisson (commande ou bouche temporisée)."]}),
 pv:a=>({s:["Les cellules des panneaux transforment la lumière en courant continu (DC).","L'onduleur (ou un micro-onduleur sous chaque panneau) le convertit en courant alternatif 230 V synchronisé avec le réseau.","Le courant produit alimente d'abord les appareils en marche dans la maison (autoconsommation).","Le surplus part sur le réseau (revendu) ou dans une batterie ; la nuit, la maison reprend le courant du réseau."],
  k:["L'onduleur se coupe automatiquement si le réseau disparaît (sécurité des techniciens).","Production maximale plein sud, sans ombre ; une ombre sur un panneau peut réduire toute la chaîne (sauf micro-onduleurs ou optimiseurs).","Côté DC, le courant ne se coupe pas en ouvrant un connecteur sous le soleil : sectionneur DC obligatoire.","Depuis juin 2026, le surplus est racheté 1,1 c€/kWh : on dimensionne pour consommer sur place (routeur, EMS, batterie), pas pour revendre."]}),
 onduleur:a=>false?{s:["Le secteur alimente les appareils et charge la batterie de l'onduleur.","Pendant une coupure ou une baisse de tension, l'onduleur bascule sur sa batterie et recrée du 230 V.","Off-line : bascule en quelques millisecondes ; line-interactive : corrige aussi les variations ; on-line : convertit en permanence, sans aucune coupure.","En fin d'autonomie, le logiciel arrête proprement l'ordinateur ou le serveur."],k:["Puissance en VA = W ÷ 0,6 à 0,9, plus 30 % de marge.","Sortie sinusoïdale pure pour les chaudières, moteurs et alimentations exigeantes.","Batterie au plomb : 3 à 5 ans de durée de vie."]}
  :{s:["Les panneaux produisent du courant continu (DC), dont la tension varie avec le soleil et la température.","Le suiveur MPPT de l'onduleur cherche en permanence le point de puissance maximale de chaque chaîne.","L'onduleur transforme le DC en courant alternatif 230 V (ou 400 V) synchronisé avec le réseau.","Hybride : il oriente l'énergie vers la maison, la batterie ou le réseau ; micro-onduleur : la même chose, panneau par panneau."],k:["L'onduleur se coupe tout seul si le réseau disparaît (découplage, sécurité des agents).","Un onduleur chauffe : local ventilé, jamais en plein soleil ni dans des combles fermés.","Garantie souvent 10 à 12 ans pour un string, 20 à 25 ans pour un micro-onduleur : c'est l'élément qu'on remplace dans la vie d'une installation."]},
 prot:a=>({s:["Le disjoncteur de branchement (abonnement) coupe tout le logement en cas de dépassement de puissance.","Les interrupteurs différentiels 30 mA comparent le courant qui part (phase) et celui qui revient (neutre) : une différence = fuite vers la terre, donc coupure pour protéger les personnes.","Les disjoncteurs divisionnaires protègent chaque circuit contre les surcharges (thermique) et les courts-circuits (magnétique) : leur calibre dépend de la section du câble.","Le parafoudre dérive vers la terre les surtensions d'orage."],
  k:["Un différentiel ne protège pas le câble : il faut toujours un disjoncteur en aval.","Type AC, A, F, B : selon les appareils (électronique, variateurs, recharge VE).","La terre est indispensable : sans elle, le différentiel ne déclenche qu'au contact."]}),
 irve:a=>({s:["La borne reçoit le 230 V (ou 400 V) de son circuit dédié protégé par son propre différentiel.","Elle dialogue avec la voiture par le câble (fil pilote de charge) : elle vérifie la connexion et la terre, puis annonce le courant disponible.","Le chargeur embarqué dans la voiture transforme l'alternatif en continu pour la batterie.","La gestion de puissance (TIC du compteur, délestage) baisse la charge si la maison consomme beaucoup, pour éviter de disjoncter."],
  k:["La puissance réelle dépend aussi du chargeur de la voiture (beaucoup de voitures sont limitées à 7,4 kW en monophasé).","Prise renforcée 3,7 kW : solution simple pour de petits trajets.","Au-delà de 3,7 kW : installateur qualifié IRVE."]}),
 plancheau:a=>({s:["Le générateur (PAC, chaudière) chauffe l'eau à basse température, 30 à 45 °C.","Le collecteur répartit l'eau dans des boucles de tube noyées dans la chape ; un débitmètre par boucle règle le débit.","Le thermostat de chaque pièce ouvre ou ferme sa tête électrothermique sur le collecteur.","Le sol rayonne une chaleur douce ; sa surface ne dépasse pas 28 °C."],k:["Très économe avec une PAC : basse température = meilleur rendement.","Inertie forte : programmer à l'avance, éviter les grosses baisses de consigne.","Équilibrer les débits boucle par boucle selon les longueurs."]}),
 plancher:a=>({s:["Des câbles, une trame ou un film chauffant sont posés sous le revêtement (dans la chape en neuf, sous carrelage ou parquet en rénovation).","Le courant chauffe ces éléments par effet Joule ; la chaleur monte par le sol.","Le thermostat mesure la température de la pièce et celle du sol (sonde) et limite la température de surface.","La liaison froide relie l'élément chauffant au thermostat par une boîte de raccordement."],
  k:["Chaleur très homogène, pieds au chaud, pas d'appareil visible.","Montée en température lente en neuf (chape) : programmer à l'avance.","Mesurer la résistance et l'isolement avant et après la pose."]}),
 eclairage:a=>({s:["L'interrupteur (ou le détecteur) coupe la phase vers le point lumineux.","Le fil de retour amène la phase au luminaire quand l'interrupteur est fermé ; le neutre et la terre vont directement au luminaire.","La LED transforme le courant en lumière via un driver (alimentation électronique), avec très peu de chaleur.","Le variateur modifie l'énergie envoyée au driver : la LED doit être « dimmable »."],
  k:["Flux en lumens (lm), couleur en kelvins (K), rendu des couleurs en IRC.","Ruban LED : alimentation 12/24 V entre le 230 V et le ruban.","Boîte DCL : raccordement normalisé et décrochage facile du luminaire."]}),
 appareillage:a=>({s:["Prise : la phase, le neutre et la terre arrivent sur les bornes ; la terre est reliée à la broche de la prise.","Interrupteur simple : il coupe la phase vers la lampe.","Va-et-vient : deux interrupteurs reliés par deux navettes ; chacun bascule la phase d'une navette à l'autre.","Télérupteur : chaque appui sur un bouton-poussoir envoie une impulsion à la bobine, qui change l'état du contact (allumé / éteint).","Volet roulant : l'inter envoie la phase sur le fil montée ou descente du moteur ; les fins de course arrêtent le moteur."],
  k:["Éclips de protection obligatoires sur les prises (protection enfants).","Une prise double compte pour 2 socles, une triple pour 3.","La prise commandée compte comme un point d'éclairage."]}),
 eclco:a=>({s:["L'émetteur (interrupteur connecté, commande sans fil, appli ou voix) envoie un ordre.","Le récepteur (micromodule) placé derrière l'interrupteur ou au point lumineux coupe ou alimente la lampe en 230 V.","Avec une box, l'ordre peut venir du smartphone, d'un horaire ou d'un capteur ; le récepteur renvoie son état."],
  k:["Avec neutre : le module est alimenté en permanence. Sans neutre : il s'alimente à travers la lampe, d'où le compensateur pour les petites LED.","Variation : récepteur variateur + ampoule dimmable.","Un protocole par box : X3D (Delta Dore), Zigbee (Legrand with Netatmo), io / RTS (Somfy)."]}),
 priseco:a=>({s:["La prise connectée contient un relais commandé par radio.","Elle coupe ou alimente l'appareil branché selon l'appli, un horaire ou un scénario.","Les modèles avec mesure renvoient la consommation de l'appareil."],
  k:["Limite d'une prise 16 A : 3 680 W.","Radiateur : sortie de câble fil pilote connectée, pas une prise.","Chauffe-eau : jamais sur une prise."]}),
 voletco:a=>({s:["Le moteur filaire a deux phases : une pour monter, une pour descendre.","Le récepteur envoie la phase sur l'une ou l'autre selon l'ordre reçu.","La box ou la télécommande multicanal commande un volet, un groupe ou tous les volets."],
  k:["Récepteur choisi selon le courant du moteur (1 A ≈ 30 Nm, 2 A ≈ 80 Nm sur Tyxia).","Moteur radio d'origine (RTS, io) : rester dans la marque.","io et X3D renvoient la position du volet, RTS non."]}),
 domobox:a=>({s:["La box relie les produits radio de la maison à Internet et à l'appli.","Une automatisation associe un déclencheur, une condition facultative et des actions.","Exemple : au coucher du soleil (déclencheur), si personne n'est là (condition), fermer les volets et allumer l'entrée (actions)."],
  k:["Déclencheurs : heure, soleil, capteur, géolocalisation, bouton, voix.","Une seule marque de box pour toute la maison.","Liaison RJ45 à la box Internet : plus fiable que le Wi-Fi."]}),
 portailco:a=>({s:["L'armoire de commande de l'automatisme attend une impulsion pour ouvrir ou fermer.","Le micromodule à contact sec ferme brièvement ce contact, comme un bouton-poussoir.","La box ou la passerelle envoie l'ordre depuis le smartphone."],
  k:["Contact sec = libre de potentiel : pas de 230 V sur l'entrée de commande.","Photocellules et clignotant assurent la sécurité.","Came Connect Line : pilotage cloud par la passerelle CONNECT GW."]}),
 regul:a=>({s:["La centrale (ou le gestionnaire d'énergie) envoie des ordres aux appareils : par fil pilote, radio ou Wi-Fi.","Les radiateurs passent en confort, éco ou hors-gel selon les plages horaires et les pièces.","Le délesteur mesure la consommation (tore ou TIC du compteur) et coupe un instant les circuits non prioritaires quand on approche de la puissance de l'abonnement.","Les capteurs et l'application affichent les consommations par usage."],
  k:["Fil pilote : ordres par demi-alternances du 230 V sur un fil supplémentaire.","Le délestage évite de prendre un abonnement plus puissant.","Le routeur solaire envoie le surplus photovoltaïque vers le chauffe-eau."]}),
 cables:a=>({s:["La section (mm²) fixe le courant que le câble supporte sans chauffer ; le disjoncteur est calibré pour la protéger.","La désignation donne l'usage : H07V-U = fil seul sous conduit ; U1000 R2V = câble rigide pour encastré, apparent ou enterré sous fourreau ; H07RN-F = souple pour appareil mobile.","G = avec un conducteur vert-jaune (terre), X = sans.","Le conduit (ICTA, IRL, TPC) protège les fils et permet de les remplacer."],
  k:["Câble long : la chute de tension peut imposer une section supérieure.","Enterré : TPC rouge + grillage avertisseur.","Courants faibles (RJ45) : jamais dans la même gaine que le 230 V."]}),
 robinet:a=>({s:["Mitigeur : une cartouche céramique mélange l'eau chaude et l'eau froide ; le levier règle le débit (haut / bas) et la température (gauche / droite).","Thermostatique : une cartouche à cire ou bilame ajuste seule le mélange pour garder la température choisie, même si la pression varie.","Butée à 38 °C : sécurité anti-brûlure, à dépasser volontairement.","Mélangeur : deux robinets séparés, réglage manuel."],
  k:["Fuite au bec ou dur à manœuvrer : souvent la cartouche (relever son diamètre).","Pression trop forte : réducteur de pression.","Calcaire : nettoyer filtres et brise-jet."]}),
 wc:a=>({s:["Le réservoir se remplit par le robinet flotteur, qui coupe l'eau quand le niveau est atteint.","Appuyer sur la commande soulève le mécanisme de chasse (simple ou double débit) : l'eau du réservoir vide la cuvette.","Le siphon intégré à la cuvette garde une garde d'eau contre les odeurs.","Suspendu : le réservoir est caché dans le bâti-support, fixé au sol et au mur. Broyeur : une pompe broie et refoule les eaux usées dans un petit tube."],
  k:["Fuite permanente dans la cuvette : joint de clapet ou robinet flotteur.","Évacuation Ø 100 avec pente.","Broyeur : réservé aux cas où l'évacuation gravitaire est impossible."]}),
 douche:a=>({s:["L'eau tombe sur le receveur (ou la chape en pente de la douche à l'italienne) et s'écoule vers la bonde ou le caniveau.","Le siphon garde une garde d'eau contre les odeurs, puis l'eau rejoint l'évacuation Ø 40 avec une pente.","Sous carrelage, le SPEC (système de protection à l'eau) empêche l'eau de traverser vers le support.","Les joints silicone ferment les angles et les jonctions."],
  k:["Douche à l'italienne : pente de 1 à 2 % vers l'écoulement.","Hauteur disponible sous le receveur = choix du siphon.","Joint noirci : le refaire avant que l'eau ne s'infiltre."]}),
 raccords:a=>({s:["Un raccord assure la continuité étanche entre deux tubes ou entre un tube et un appareil.","Compression : un écrou serre une olive (ou une bague) sur le tube ; démontable.","Sertissage : une mâchoire écrase la douille du raccord sur le tube ; définitif.","Glissement : une bague glisse sur le tube évasé ; brasure : l'alliage fondu remplit l'espace entre tube et raccord par capillarité.","Passerelle : un raccord conçu pour relier deux matériaux différents (cuivre / PER, multicouche / fileté)."],k:["Filetages : 15×21 = 1/2\", 20×27 = 3/4\", 26×34 = 1\".","Un raccord démontable doit rester accessible.","Couper d'équerre, ébavurer, insérer à fond."]}),
 vannes:a=>({s:["La vanne 1/4 de tour contient une sphère percée : ouverte, le trou est dans l'axe ; fermée, la sphère tourne et bloque le passage.","La nourrice (collecteur) répartit l'eau vers chaque pièce par un tube dédié, avec une vanne par départ.","Le compteur divisionnaire mesure le volume d'eau consommé sur un réseau secondaire.","Le robinet incongelable ferme à l'intérieur du mur, au chaud : l'eau du corps se vide à la fermeture."],k:["Vanne générale accessible après le compteur.","Une vanne par appareil.","Manœuvrer les vannes au moins une fois par an."]}),
 traitement:a=>({s:["Adoucisseur : la résine retient le calcium et le magnésium et libère du sodium ; quand elle est saturée, elle se régénère avec la saumure (sel + eau).","Filtre à tamis : arrête les particules ; on le lave par purge.","Charbon actif : retient le chlore, les goûts et certaines molécules.","Osmose inverse : une membrane très fine ne laisse passer presque que l'eau."],k:["TH en °f : 1 °f = 10 mg/L de carbonate de calcium.","Sortie d'adoucisseur réglée à 8-15 °f.","Garder un robinet d'eau non adoucie pour la boisson."]}),
 gaz:a=>({s:["La bouteille contient du gaz liquéfié sous pression ; le détendeur abaisse cette pression à celle de l'appareil.","Butane : 28 mbar, propane : 37 mbar, gaz naturel : environ 20 mbar au réseau.","Le flexible relie le détendeur ou le robinet de commande à l'appareil.","L'inverseur passe d'une bouteille vide à une pleine sans coupure."],k:["Butane à l'intérieur, propane à l'extérieur.","Joints neufs à chaque démontage.","Recherche de fuite à l'eau savonneuse, jamais à la flamme."]}),
 exterieur:a=>({s:["Récupération : la pluie descend par la gouttière, passe un filtre et remplit une cuve ; le trop-plein part à l'exutoire.","Pompe de relevage : un flotteur la démarre quand l'eau atteint le niveau haut, un clapet empêche le retour.","Gouttière : collecte la pluie du toit et l'envoie dans les descentes.","Robinet extérieur : le clapet anti-retour empêche l'eau du tuyau de revenir dans le réseau."],k:["Eau de pluie : réseau séparé, jamais relié à l'eau potable.","Purger les points extérieurs avant l'hiver.","Pompe : choisir sur la courbe débit / hauteur."]}),
 etancheite:a=>({s:["Filetage conique (R) : l'étanchéité se fait dans le filet, avec filasse + pâte, fil téflonné ou résine.","Filetage cylindrique (G) + écrou : c'est le joint plat qui étanche.","Résine anaérobie : elle durcit dans le filetage, à l'abri de l'air.","Silicone : joint de finition, souple, imperméable ; il ne tient pas la pression."],k:["Jamais de filasse sur un raccord à joint plat.","Gaz : produits certifiés NF EN 751.","Enrouler dans le sens du vissage."]}),
 alim:a=>({s:["L'eau arrive du compteur sous pression (souvent 3 à 4 bar).","Un réducteur de pression la ramène vers 3 bar si besoin ; une nourrice (collecteur) la distribue vers chaque point d'eau.","Le chauffe-eau produit l'eau chaude, distribuée par un second réseau.","Les tubes (PER, multicouche, cuivre) et leurs raccords (glissement, sertissage, compression, brasure) relient le tout."],
  k:["Repérer eau froide (bleu) et eau chaude (rouge).","Une vanne d'arrêt par point d'eau facilite les réparations.","Multicouche : sertir avec les bonnes mâchoires."]}),
 evac:a=>({s:["Les eaux usées s'écoulent par gravité dans des tubes PVC.","Chaque appareil a un siphon qui garde une garde d'eau contre les odeurs.","Les branchements rejoignent la chute (descente verticale) puis le réseau ou la fosse.","La ventilation primaire (en toiture) évite le désiphonage et les glouglous."],
  k:["Pente régulière (environ 1 à 3 cm/m).","Diamètres : Ø 32 lavabo, Ø 40 évier / douche / baignoire, Ø 100 WC.","Collage : décaper, encoller, emboîter sans tourner."]}),
 protec:a=>({s:["Réducteur de pression : un ressort et une membrane abaissent la pression d'entrée à la valeur réglée.","Adoucisseur : la résine échange le calcaire contre du sodium ; elle se régénère avec du sel.","Filtre : une cartouche ou un tamis retient sable et particules.","Disconnecteur / clapet : empêche l'eau d'une installation (chauffage, arrosage) de revenir dans le réseau d'eau potable."],
  k:["Repère de pression au robinet : environ 3 bar.","Changer les cartouches de filtre régulièrement.","Remplissage du chauffage : disconnecteur obligatoire."]}),
 mesure:a=>({s:["VAT (vérificateur d'absence de tension) : il confirme qu'un circuit est hors tension avant d'intervenir, avec auto-test.","Multimètre : mesure tension, continuité, résistance ; la pince ampèremétrique mesure le courant sans couper le fil.","Contrôleur d'isolement : envoie une tension (500 V) et mesure la résistance entre conducteurs et terre.","Telluromètre / boucle de terre : mesure la résistance de la prise de terre."],
  k:["Catégorie CAT III / CAT IV : selon l'endroit où l'on mesure (tableau, branchement).","VAT : tester avant et après la mesure.","Un multimètre ne remplace pas un VAT."]}),
 outils:a=>({s:["Outillage isolé 1000 V (VDE) : manches isolés testés pour travailler près des pièces sous tension.","Pince à dénuder et pince à sertir : préparent les conducteurs et posent les embouts.","Perforateur et rainureuse : saignées et percements dans la maçonnerie.","Aiguille tire-fil : fait passer les fils dans les gaines."],
  k:["Logo double triangle 1000 V sur l'outillage isolé.","Embout de câblage sur les fils souples.","Aspiration de la poussière à la rainureuse."]}),
 fixation:a=>({s:["Une cheville s'expanse ou se noue dans le support pour transmettre la charge.","Plein (béton, brique pleine) : cheville à expansion ou nylon.","Creux (placo, brique creuse) : cheville métallique à expansion ou à bascule qui se déploie derrière la paroi.","Charges lourdes : scellement chimique (résine) qui colle la tige au support."],
  k:["Le support décide de la cheville, la charge de sa taille.","Diamètre de perçage = diamètre de la cheville.","Ancrages structurels : chevilles avec évaluation technique européenne (ETE)."]}),
 carrelage:a=>({s:["La colle (mortier-colle C1, C2…) fixe le carreau au support ; C2 = adhérence renforcée.","Le joint ferme l'espace entre les carreaux ; hydrofuge en zone humide.","Le SPEC (résine ou natte) rend le support étanche sous le carrelage des douches.","Le mastic silicone traite les angles et jonctions qui bougent."],
  k:["Double encollage pour grands formats.","Respecter le temps de séchage avant les joints.","Silicone sanitaire anti-moisissure en salle de bain."]}),
 epielec:a=>({s:["Gants isolants classés selon la tension (classe 00 : 500 V, classe 0 : 1000 V) : ils isolent la main.","Écran facial anti-arc : protège le visage d'un arc électrique (court-circuit).","Vêtements et chaussures isolants complètent la protection.","Tapis et nappes isolantes isolent l'opérateur du sol ou des pièces voisines."],
  k:["Vérifier les gants (gonflage) avant chaque usage.","EPI adaptés à l'habilitation et à la tâche.","Les EPI ne remplacent pas la consignation."]}),
 epichantier:a=>({s:["Casque : protège des chocs et chutes d'objets.","Lunettes et masque : protègent des projections et des poussières (FFP2 / FFP3).","Gants de manutention, chaussures de sécurité (S1P, S3) et protections auditives complètent l'équipement.","Gilet haute visibilité sur les zones de circulation."],
  k:["Masque FFP3 pour les poussières fines (perçage béton, plâtre).","Changer les protections usées.","Bouchons ou casque antibruit au-delà de 80 dB."]}),
 pdce:a=>({s:["Résistance : chauffe l'eau ou le fluide ; mesurer sa valeur ohmique pour savoir si elle est HS.","Thermostat : coupe la chauffe à la température réglée ; un thermostat de sécurité coupe en cas d'emballement.","Anode : se dissout à la place de la cuve pour la protéger de la corrosion.","Groupe de sécurité : limite la pression (7 bar) et évacue l'eau de dilatation."],
  k:["Relever la marque, le modèle et la référence avant de commander.","Couper le courant et vidanger avant de changer une résistance.","Joint de bride neuf à chaque ouverture."]}),
 com:a=>({s:["Le coffret de communication (GTL) centralise l'arrivée opérateur : fibre (PTO) ou cuivre (DTIo).","La box internet se branche dans le coffret ; ses sorties RJ45 alimentent le brassage.","Chaque prise RJ45 des pièces est reliée au coffret par son propre câble (câblage en étoile).","Des cordons de brassage relient chaque prise à la box ou au switch ; le module TV distribue l'antenne sur les prises désignées."],
  k:["Grade 2TV minimum en logement neuf (catégorie 6, 2 TV).","100 m maximum entre le coffret et une prise RJ45.","Pas de courant fort dans les mêmes gaines que le réseau."]}),
 pdsan:a=>({s:["Cartouche : cœur du mitigeur, elle règle débit et température ; elle se change sans changer le robinet.","Joints et clapets : assurent l'étanchéité des robinets et mécanismes de chasse.","Robinet flotteur et mécanisme de chasse : remplissent et vident le réservoir de WC.","Flexibles : relient le robinet aux arrivées d'eau."],
  k:["Apporter l'ancienne pièce au comptoir ou relever ses cotes.","Diamètres de cartouche courants : 35 et 40 mm.","Couper l'eau avant le démontage."]})
};
EP_FONC();
Object.assign(FONC,{portail:a=>({s:["Coulissant : le moteur, fixé au sol, entraîne un pignon qui engrène dans la crémaillère vissée en bas du portail ; le portail roule sur son rail.","Le jeu de ≈ 2 mm entre pignon et crémaillère évite que le poids du portail porte sur le moteur.","Les fins de course (aimants ou cames) indiquent au moteur où s'arrêter ; l'électronique détecte les obstacles par la surintensité.","Battant : deux moteurs (bras, vérins ou enterrés) poussent chaque vantail ; la carte décale les vantaux pour qu'ils se croisent bien.","Sécurité : le feu prévient du mouvement, les photocellules arrêtent ou inversent la fermeture si le faisceau est coupé."],k:["Module crémaillère = module pignon.","Jamais de suppression des sécurités.","Débrayage manuel en cas de coupure."]})});
Object.assign(FONC,{vdi:a=>({s:["Câble RJ45 : 4 paires de fils torsadées ; la torsade annule les perturbations, et le Gigabit utilise les 4 paires en même temps.","La catégorie fixe la fréquence maxi : cat. 5e 100 MHz (1 Gbit/s), cat. 6 250 MHz (1 Gbit/s, TV TNT), cat. 6a 500 MHz (10 Gbit/s).","Le blindage (F = feuillard, S = tresse) protège des parasites ; U/UTP = sans blindage, F/UTP = écran global, F/FTP = écran global + écran par paire.","Coaxial : une âme en cuivre au centre, un isolant, un blindage (feuillard + tresse) et une gaine ; impédance 75 Ω pour la TV.","Le grade de la norme NF C 15-100 décrit tout le système (coffret + câble + prises) : Grade 2TV = réseau 1 Gbit/s + TV TNT, Grade 3TV = 10 Gbit/s + TV satellite."],k:["Grade 2TV minimum en neuf, câble cat. 6.","90 m de câble fixe maximum par liaison RJ45.","Coaxial TV : 75 Ω, connecteurs F."]})});
Object.assign(FONC,{
 chaudiere:a=>({s:["Le brûleur chauffe l'eau du circuit dans un échangeur ; le circulateur l'envoie vers les radiateurs ou le plancher.","Condensation : les fumées refroidies sous ≈ 55 °C condensent et rendent leur chaleur ; d'où des condensats acides à évacuer.","Une vanne 3 voies bascule la chaleur entre le chauffage et l'eau chaude sanitaire.","La sécurité : soupape 3 bar, vase d'expansion, contrôle de flamme et de pression."],k:["Neuf : gaz et fioul exclus en chauffage principal.","Fioul seul interdit en remplacement depuis 07/2022.","Entretien annuel obligatoire."]}),
 radeau:a=>({s:["L'eau chaude traverse le radiateur et cède sa chaleur par convection et rayonnement.","Le robinet thermostatique ferme progressivement quand la pièce atteint la consigne.","Le té de réglage, au retour, équilibre les débits entre radiateurs.","La puissance dépend de l'écart entre la température de l'eau et celle de la pièce : en basse température, il faut plus de surface."],k:["Puissance au régime réel.","Purger en début de saison.","Désembouer une installation ancienne."]}),
 chaufferie:a=>({s:["Vase d'expansion : une membrane sépare l'eau d'un coussin d'azote qui absorbe la dilatation.","Ballon tampon : réserve d'eau qui stabilise le fonctionnement du générateur.","Pot à boues magnétique : piège les particules et la magnétite au retour.","Disconnecteur : empêche l'eau de chauffage de revenir dans le réseau d'eau potable au remplissage."],k:["Soupape 3 bar.","Pression à froid 1 à 1,5 bar en maison.","Gonflage du vase vide d'eau."]}),
 piscine:a=>({s:["La pompe aspire l'eau (skimmers, bonde de fond), la pousse dans le filtre puis la renvoie par les refoulements.","Le filtre retient les impuretés ; on le nettoie par contre-lavage (sable) ou à l'eau (cartouche).","Le désinfectant (chlore, sel par électrolyse, brome) tue bactéries et algues ; le pH conditionne son efficacité.","La pompe à chaleur de piscine se branche en by-pass sur le refoulement."],k:["Recycler le volume en ≈ 4 h.","pH 7,0 à 7,4.","Électricité : 30 mA, TBTS, liaison équipotentielle."]}),
 supportage:a=>({s:["Les colliers tiennent les tubes à intervalles réguliers pour éviter flèche et vibrations.","Point fixe : bloque le tube ; colliers coulissants : laissent la dilatation se faire.","Les colliers isophoniques intègrent un caoutchouc qui coupe la transmission des bruits.","Rails et tiges filetées : supportent plusieurs réseaux sur une même ligne."],k:["Écartement selon matériau et diamètre.","Dilatation libre entre deux points fixes.","Fixation adaptée au support."]}),
 baignoire:a=>({s:["Le vidage associe la bonde, le trop-plein et la commande d'ouverture.","Le trop-plein évite le débordement en renvoyant l'eau vers l'évacuation.","Le mitigeur thermostatique bain-douche bascule entre bec et douchette avec un inverseur."],k:["Évacuation Ø 40.","Volumes électriques autour de la baignoire.","Silicone sur baignoire remplie."]}),
 vasque:a=>({s:["Le meuble cache siphon, flexibles et robinets d'arrêt.","Une vasque à poser surélève le bassin : le mitigeur doit être plus haut ou mural.","La bonde clic-clac s'ouvre et se ferme par simple pression."],k:["Plan à 85–90 cm.","Siphon gain de place.","Mitigeur adapté à la vasque."]}),
 broyeur:a=>({s:["Un pressostat détecte la montée de l'eau dans la cuve et démarre le moteur.","Des lames broient les matières, puis la pompe refoule par un petit diamètre.","Un clapet anti-retour empêche l'eau de redescendre ; un évent avec filtre laisse sortir l'air."],k:["Seulement si la gravité est impossible.","Autorisation selon le règlement sanitaire.","Détartrer régulièrement."]}),
 detection:a=>({s:["Un capteur infrarouge détecte les mains et ouvre une électrovanne.","L'eau s'arrête dès que les mains s'éloignent, ou après une durée maximale.","Le module fonctionne sur pile ou sur transformateur en très basse tension."],k:["Filtre avant l'électrovanne.","Portée réglable.","Eau mitigée en amont."]}),
 pmr:a=>({s:["Supprimer les ressauts (douche de plain-pied) évite de lever le pied.","Les barres d'appui donnent un point d'appui pour s'asseoir, se relever et se déplacer.","Le mitigeur thermostatique limite la température et évite les brûlures."],k:["Barres fixées dans un support porteur.","Sol antidérapant.","MaPrimeAdapt' : dossier avant travaux."]}),
 exapiece:a=>({s:["Le client donne la référence de l'appareil, des photos ou une vue éclatée.","L'équipe technique identifie la pièce, si besoin avec la documentation du fabricant.","La commande et le suivi passent par un seul interlocuteur."],k:["Plaque signalétique d'abord.","Réponse sous 24 h ouvrées.","Service gratuit."]})
});
function foncPanel(cat,a){
 const f=FONC[cat]; if(!f) return "";
 const F=f(a); if(!F||!F.s) return "";
 const mc=catOf(cat)==="connect";
 return `<div class="schema fonc" id="foncbox">${cat==="vmc"?vmcDemo():""}${mc?`<p class="sub" style="margin:0 0 6px">Schéma de base de la maison connectée</p>${MC_ARCHI()}`:""}${cat==="pac"?`<p class="sub" style="margin:0 0 6px">Schéma du cycle de la PAC air/eau</p>${PAC_FIG()}`:""}<p class="sub" style="margin:${cat==="vmc"||mc||cat==="pac"?"12px":"0"} 0 6px">Comment ça marche</p><ol class="fsteps">${F.s.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>${F.k&&F.k.length?`<p class="sub" style="margin:10px 0 6px">À retenir</p><ul class="list">${F.k.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}</div>`;
}

/* ===== SCHÉMAS DE CÂBLAGE (SVG) ===== */
const WC={L:"#d32f2f",N:"#1e63d6",PE:"#2e9d3a",R:"#ef6c00",R2:"#8e24aa",FP:"#333",DC:"#d32f2f"};
const sv={
 ln:(x1,y1,x2,y2,c,w=3)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`,
 pe:(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${WC.PE}" stroke-width="3"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f2c200" stroke-width="3" stroke-dasharray="7 7"/>`,
 pl:(pts,c,w=3)=>`<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
 dot:(x,y,c)=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`,
 tx:(x,y,t,o="")=>`<text x="${x}" y="${y}" font-size="12" fill="currentColor" ${o}>${esc(t)}</text>`,
 box:(x,y,w,h,t,sub)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="${x+w/2}" y="${y+(sub?h/2-3:h/2+4)}" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">${esc(t)}</text>${sub?`<text x="${x+w/2}" y="${y+h/2+12}" font-size="10.5" text-anchor="middle" fill="currentColor" opacity=".75">${esc(sub)}</text>`:""}`,
 lamp:(x,y)=>`<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="currentColor" stroke-width="2"/><path d="M${x-11} ${y-11}L${x+11} ${y+11}M${x+11} ${y-11}L${x-11} ${y+11}" stroke="currentColor" stroke-width="2"/>`,
 sock:(x,y)=>`<path d="M${x-16} ${y}a16 16 0 0 1 32 0" fill="none" stroke="currentColor" stroke-width="2"/><line x1="${x}" y1="${y-16}" x2="${x}" y2="${y-24}" stroke="currentColor" stroke-width="2"/><line x1="${x-20}" y1="${y}" x2="${x+20}" y2="${y}" stroke="currentColor" stroke-width="2"/>`,
 sw:(x,y)=>`<circle cx="${x}" cy="${y}" r="3.5" fill="currentColor"/><circle cx="${x+34}" cy="${y}" r="3.5" fill="currentColor"/><line x1="${x}" y1="${y}" x2="${x+30}" y2="${y-14}" stroke="currentColor" stroke-width="2.2"/>`,
 vv:(x,y,flip)=>{const c=flip?x+34:x,o=flip?x:x+34;return `<circle cx="${c}" cy="${y}" r="3.5" fill="currentColor"/><circle cx="${o}" cy="${y-14}" r="3.5" fill="currentColor"/><circle cx="${o}" cy="${y+14}" r="3.5" fill="currentColor"/><line x1="${c}" y1="${y}" x2="${o}" y2="${y-14}" stroke="currentColor" stroke-width="2.2"/>`;},
 bp:(x,y)=>`<circle cx="${x}" cy="${y}" r="3.5" fill="currentColor"/><circle cx="${x+34}" cy="${y}" r="3.5" fill="currentColor"/><line x1="${x+2}" y1="${y-9}" x2="${x+32}" y2="${y-9}" stroke="currentColor" stroke-width="2.2"/><line x1="${x+17}" y1="${y-9}" x2="${x+17}" y2="${y-20}" stroke="currentColor" stroke-width="2.2"/>`,
 disj:(x,y,t)=>`<rect x="${x}" y="${y}" width="74" height="${t.length>1?46:34}" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/>${t.map((s,i)=>`<text x="${x+37}" y="${y+15+i*14}" font-size="10.5" text-anchor="middle" fill="currentColor">${esc(s)}</text>`).join("")}`
};
function svgWrap(w,h,body){return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" style="max-width:${w}px;color:var(--ink)">${body}</svg>`;}
/* bornier tableau à gauche : L (haut), N, PE */
function tabl(yL,yN,yPE,prot){return sv.box(8,yL-30,96,yPE-yL+60,"Tableau")+sv.disj(19,yL-8,prot)+sv.tx(18,yN+4,"N")+sv.tx(18,yPE+4,"PE");}
const LEG=k=>`<div class="wleg">${k.map(c=>`<span><i style="background:${c==="LIA"?"linear-gradient(90deg,#8d5524 0 33%,#1e63d6 33% 66%,#222 66%)":c==="PE"?`repeating-linear-gradient(90deg,${WC.PE} 0 6px,#f2c200 6px 12px)`:WC[c]}"></i>${{L:"Phase (rouge / marron)",N:"Neutre (bleu)",PE:"Terre (vert-jaune)",R:"Retour lampe (orange, violet…)",R2:"2ᵉ navette / retour",FP:"Fil pilote (noir)",LIA:"Liaison UE → UI : 1 marron, 2 bleu, 3 noir (communication), terre"}[c]}</span>`).join("")}</div>`;

/* --- schémas développés : éclairage et appareillage --- */
function wiring(kind,o={}){
 const W=660,H=250,yL=60,yN=190,yPE=215,X=560,prot=o.prot||["Disj. 10 / 16 A"];
 let b=tabl(yL,yN,yPE,prot), cap="", legend=["L","N","PE","R"];
 const recv=()=>(o.recv==="sock"?sv.sock(X,138):sv.lamp(X,130))+sv.tx(X-26,o.recv==="sock"?132:126,o.recvT||"Point lumineux (DCL)",'text-anchor="end"');
 const nPE=()=>sv.ln(104,yN,X-6,yN,WC.N)+sv.pl(`${X-6},${yN} ${X-6},${o.recv==="sock"?138:146}`,WC.N)+sv.pe(104,yPE,X+8,yPE)+sv.pe(X+8,yPE,X+8,o.recv==="sock"?138:146);
 if(kind==="simple"||kind==="detect"||kind==="var"){
  b+=sv.ln(104,yL,300,yL,WC.L)+sv.sw(300,yL)+sv.pl(`334,${yL} ${X},${yL} ${X},114`,WC.R)+recv()+nPE();
  b+=sv.tx(282,yL+30,{simple:"Interrupteur",detect:"Détecteur",var:"Variateur"}[kind]);
  if(kind==="detect"){b+=sv.pl(`318,${yN} 318,${yL+40}`,WC.N)+sv.dot(318,yN,WC.N);cap="Le détecteur a besoin du neutre (3 fils : L, N, retour). ";}
  if(kind==="var") cap="Variateur 2 fils : se câble comme un interrupteur simple ; choisir une lampe LED dimmable. ";
  cap+="Phase coupée par la commande, retour vers la lampe, neutre et terre directs.";
 } else if(kind==="pcmd"){
  o.recv="sock";o.recvT="Prise commandée";
  b+=sv.ln(104,yL,300,yL,WC.L)+sv.sw(300,yL)+sv.pl(`334,${yL} ${X+6},${yL} ${X+6},114`,WC.R)+sv.tx(282,yL+30,"Interrupteur")+recv()+nPE();
  cap="La prise commandée compte comme un point d'éclairage (circuit éclairage, 1,5 mm²). L'interrupteur coupe la phase, le retour va sur la borne L de la prise.";
 } else if(kind==="vv"){
  b+=sv.ln(104,yL,230,yL,WC.L)+sv.vv(230,yL)+sv.ln(264,yL-14,380,yL-14,WC.R)+sv.ln(264,yL+14,380,yL+14,WC.R2)+sv.vv(380,yL,true)+sv.pl(`414,${yL} ${X},${yL} ${X},114`,WC.R)+recv()+nPE();
  b+=sv.tx(205,yL+44,"Va-et-vient 1")+sv.tx(358,yL+44,"Va-et-vient 2")+sv.tx(290,yL-22,"2 navettes");legend.push("R2");
  cap="Phase sur le commun du 1ᵉʳ va-et-vient, 2 navettes entre les deux, retour lampe sur le commun du 2ᵉ. Câble 4 fils entre les deux interrupteurs (navettes + terre) ou fils sous gaine Ø 16.";
 } else if(kind==="tele"){
  const xb=[250,340,430],yb=yL+26,yr=yL+50;
  b+=sv.ln(104,yL,430,yL,WC.L)+xb.map(x=>sv.dot(x,yL,WC.L)+sv.pl(`${x},${yL} ${x},${yb}`,WC.L)+sv.bp(x,yb)+sv.pl(`${x+34},${yb} ${x+34},${yr}`,WC.R2)+sv.dot(x+34,yr,WC.R2)).join("")+sv.ln(196,yr,464,yr,WC.R2);
  b+=sv.box(150,124,92,40,"Télérupteur","au tableau")+sv.pl(`196,${yr} 196,124`,WC.R2)+sv.pl(`176,164 176,${yN}`,WC.N)+sv.dot(176,yN,WC.N);
  b+=sv.dot(130,yL,WC.L)+sv.pl(`130,${yL} 130,150 150,150`,WC.L)+sv.pl(`242,150 ${X-50},150 ${X-50},100 ${X},100 ${X},114`,WC.R)+recv()+nPE();
  b+=sv.tx(250,yL-12,"Boutons-poussoirs (autant que nécessaire)")+sv.tx(254,150-6,"vers la lampe");legend.push("R2");
  cap="Les boutons-poussoirs sont en parallèle : phase sur une borne, retour (violet) vers la bobine A1 du télérupteur, A2 au neutre. Le contact du télérupteur envoie la phase à la lampe.";
 } else if(kind==="prises"){
  const xs=[290,410,530];
  b+=sv.ln(104,yL,xs[2],yL,WC.L)+sv.ln(104,yN,xs[2]+12,yN,WC.N)+sv.pe(104,yPE,xs[2]+24,yPE);
  b+=xs.map((x,i)=>sv.sock(x,138)+sv.pl(`${x-12},${yL} ${x-12},138`,WC.L)+sv.dot(x-12,yL,WC.L)+sv.pl(`${x+12},${yN} ${x+12},138`,WC.N)+sv.dot(x+12,yN,WC.N)+sv.pl(`${x+24},${yPE} ${x+24},126`,WC.PE)+sv.tx(x-22,176,"Prise "+(i+1))).join("");
  legend=["L","N","PE"];
  cap=o.cap||"Repiquage d'une prise à l'autre (ou dérivation en boîte). 1,5 mm² / 16 A : 8 socles maximum ; 2,5 mm² / 20 A : 12 socles. Phase à droite de la prise, vue de face (recommandé).";
 } else if(kind==="volet"){
  b+=sv.ln(104,yL,280,yL,WC.L)+`<circle cx="280" cy="${yL}" r="3.5" fill="currentColor"/>`+sv.vv(280,yL)+sv.pl(`314,${yL-14} 470,${yL-14} 470,112`,WC.R)+sv.pl(`314,${yL+14} 500,${yL+14} 500,112`,WC.R2);
  b+=sv.box(440,112,140,44,"Moteur de volet","montée · descente")+sv.pl(`560,156 560,${yN}`,WC.N)+sv.dot(560,yN,WC.N)+sv.ln(104,yN,560,yN,WC.N)+sv.pe(104,yPE,575,yPE)+sv.pe(575,yPE,575,156);
  b+=sv.tx(250,yL+44,"Inter de volet (montée / descente)")+sv.tx(476,yL-20,"montée")+sv.tx(476,yL+30,"descente");legend.push("R2");
  cap="4 fils vers le moteur : neutre (bleu), terre, montée et descente (souvent marron et noir). Câble moteur fourni : se raccorder en boîte. Inter à verrouillage pour ne pas alimenter les deux sens.";
 } else if(kind==="ruban"){
  b+=sv.ln(104,yL,300,yL,WC.L)+sv.sw(300,yL)+sv.pl(`334,${yL} 400,${yL} 400,112`,WC.R)+sv.box(370,112,96,44,"Alimentation","230 V → 12/24 V")+sv.ln(104,yN,418,yN,WC.N)+sv.pl(`418,${yN} 418,156`,WC.N)+sv.pe(104,yPE,450,yPE)+sv.pe(450,yPE,450,156);
  b+=sv.pl(`466,126 600,126`,"#555",2.5)+sv.pl(`466,142 600,142`,"#111",2.5)+`<rect x="500" y="118" width="100" height="32" rx="4" fill="none" stroke="currentColor" stroke-dasharray="4 3"/>`+sv.tx(504,170,"Ruban LED (+ / −)")+sv.tx(282,yL+30,"Interrupteur");
  cap="L'interrupteur coupe le 230 V avant l'alimentation. Côté basse tension, respecter + et − ; dimensionner l'alimentation au moins 20 % au-dessus de la puissance du ruban.";
 }
 return {svg:svgWrap(W,H,b),cap,legend};
}

/* --- schémas unifilaires en chaîne : tableau → câble → appareil --- */
function lab(x,y,t){if(!t)return "";const w=String(t);let a=[w];if(w.length>14){const m=w.length/2;let k=-1,best=1e9;for(let i=0;i<w.length;i++)if(w[i]===" "&&Math.abs(i-m)<best){best=Math.abs(i-m);k=i;}if(k>0)a=[w.slice(0,k),w.slice(k+1)];}
 return a.map((s,i)=>`<text x="${x}" y="${y-(a.length-1-i)*11}" font-size="10" text-anchor="middle" fill="currentColor">${esc(s)}</text>`).join("");}
const BW=136,GAP=80;
function chain(nodes,branches=[]){
 const bw=BW,gap=GAP,W=nodes.length*(bw+gap)-gap+16,H=96+branches.length*86;let b="";
 const arrow=(x,y)=>`<path d="M${x-7} ${y-5}l7 5-7 5" fill="currentColor"/>`;
 const row=(ns,y,x0=8)=>ns.map((n,i)=>{const x=x0+i*(bw+gap);let s=sv.box(x,y,bw,56,n.t,n.s);if(i<ns.length-1){s+=sv.ln(x+bw,y+28,x+bw+gap,y+28,"currentColor",2)+arrow(x+bw+gap,y+28)+lab(x+bw+gap/2,y+22,n.c);}return s;}).join("");
 b+=row(nodes,18);
 branches.forEach((br,k)=>{const y=18+(k+1)*86;b+=sv.pl(`${8+bw/2},74 ${8+bw/2},${y+28} ${8+bw+gap},${y+28}`,"currentColor",2)+arrow(8+bw+gap,y+28)+lab(8+bw/2+(bw/2+gap)/2+4,y+22,br[0].c0)+row(br,y,8+bw+gap);});
 return svgWrap(W,H,b);
}
const CAB=(cal,tri)=>`R2V ${tri?"5G":"3G"}${SEC_OF[cal]||"selon notice"}`;
/* tableau → unité extérieure → unité(s) intérieure(s), fils par fils */
function splitWiring(k,tri,gain){
 const C1="#8d5524",C3="#222",two=!gain&&k>=5,ns=gain?1:two?Math.ceil(k/2):Math.min(k,4),rowH=86,y0=34,W=770,uiX=622,ueX=338,ueW=150;
 const yTop=y0-14, yBot=Math.max(y0+(ns-1)*rowH+76,yTop+166), H=yBot+20;
 const sup=tri?[["L1",WC.L],["L2","#6d4c41"],["L3","#555"],["N",WC.N],["PE"]]:[["L",WC.L],["N",WC.N],["PE"]];
 const yS=i=>y0+8+i*14;
 let b=sv.box(8,yTop,112,yBot-yTop,"","")+`<text x="64" y="${yBot-14}" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">Tableau</text>`+sv.disj(27,yTop+10,["Diff. 30 mA","type F"])+sv.disj(27,yTop+64,["Disj. C","calibre notice"]);
 // sectionneur
 b+=`<rect x="196" y="${y0-6}" width="72" height="${sup.length*14+16}" rx="6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 3"/>`+sv.tx(232,y0-12,"Sectionneur",'text-anchor="middle"')+sv.tx(232,y0+sup.length*14+24,"près de l'UE",'text-anchor="middle" opacity=".7" font-size="10.5"');
 sup.forEach(([n,c],i)=>{const y=yS(i);if(n==="PE")b+=sv.pe(120,y,ueX,y);else b+=sv.ln(120,y,212,y,c)+`<line x1="212" y1="${y}" x2="248" y2="${y-9}" stroke="currentColor" stroke-width="2"/>`+sv.dot(212,y,c)+sv.dot(252,y,c)+sv.ln(252,y,ueX,y,c);});
 b+=sv.tx(150,yS(sup.length-1)+22,tri?"R2V 5G":"R2V 3G",'font-size="10.5"')+sv.tx(272,yS(sup.length-1)+22,tri?"R2V 5G":"R2V 3G",'font-size="10.5"');
 // UE
 b+=`<rect x="${ueX}" y="${yTop}" width="${ueW}" height="${yBot-yTop}" rx="8" fill="none" stroke="currentColor" stroke-width="1.5"/>`+`<text x="${ueX+ueW/2}" y="${yBot-14}" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">Unité extérieure</text>`;
 sup.forEach(([n],i)=>{b+=`<text x="${ueX+8}" y="${yS(i)+4}" font-size="10.5" fill="currentColor">${n==="PE"?"⏚":n}</text>`;});
 const liaison=[["1",C1],["2",WC.N],["3",C3],["⏚"]];
 for(let r=0;r<ns;r++){const yr=y0+r*rowH,last=false;
  if(!gain&&ns>1) b+=`<text x="${ueX+ueW-30}" y="${yr+4}" font-size="10.5" text-anchor="end" fill="currentColor" opacity=".75">Sortie ${"ABCDE"[r]}</text>`;
  liaison.forEach(([t,c],j)=>{const y=yr+12+j*13;b+=`<text x="${ueX+ueW-10}" y="${y+4}" font-size="10" text-anchor="end" fill="currentColor">${t}</text>`+(c?sv.ln(ueX+ueW,y,uiX,y,c,2.5):sv.pe(ueX+ueW,y,uiX,y))+`<text x="${uiX+8}" y="${y+4}" font-size="10" fill="currentColor">${t}</text>`;});
  b+=sv.tx((ueX+ueW+uiX)/2,yr+72,gain?"liaison 4G1,5 (notice)":"liaison 4G1,5",'text-anchor="middle" font-size="10.5"');
  b+=`<rect x="${uiX}" y="${yr}" width="140" height="64" rx="8" fill="none" stroke="currentColor" stroke-width="1.5"/>`+`<text x="${uiX+80}" y="${yr+30}" font-size="12" font-weight="600" text-anchor="middle" fill="currentColor">${gain?"Unité gainable":last?`Unités ${r+1} à ${k}`:ns>1?"Unité int. "+(r+1):"Unité intérieure"}</text><text x="${uiX+80}" y="${yr+45}" font-size="10.5" text-anchor="middle" fill="currentColor" opacity=".75">${gain?"combles":"murale / console"}</text>`;}
 const cap=(two?`${k} pièces : 2 multi-splits, chacun avec son unité extérieure et son propre circuit au tableau, câblés comme ci-dessus (ici le 1er). `:"")+(ns>1||k>1?"Multi-split : ":"Mono-split : ")+"seule l'unité extérieure est raccordée au tableau, sur un circuit dédié (différentiel 30 mA type F, disjoncteur courbe C au calibre de la notice, câble R2V "+(tri?"5G":"3G")+" : 16 A → 1,5 mm², 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm²) avec un sectionneur à proximité. "+(ns>1?"Chaque unité intérieure a sa propre sortie sur l'unité extérieure (A, B, C…) et son propre câble 4G1,5 : la sortie électrique A doit aller à la même unité que la sortie frigorifique A (sinon défaut de communication ou mauvaise pièce chauffée). ":"L'unité intérieure est alimentée et pilotée par l'unité extérieure via le câble 4G1,5. ")+"Bornes 1 et 2 : alimentation, 3 : communication, plus la terre ; garder le même repère 1-2-3 de bout en bout. Numérotation, section de liaison et alimentation séparée éventuelle (gainables, fortes puissances) : selon la notice. Liaisons frigorifiques non représentées.";
 return {svg:svgWrap(W,H,b),cap,legend:["L","N","PE","LIA"]};
}
function schemaFor(cat,a,r){
 const tri=a.compteur==="tri"||a.phase==="tri";
 if(cat==="eclairage"){const k=a.type==="pcmd"?"pcmd":a.type==="ruban"?"ruban":a.detect==="oui"?"detect":a.var==="oui"?"var":"simple";return wiring(k,{prot:["Disj. 16 A","1,5 mm²"]});}
 if(cat==="appareillage"){const m={prise:"prises",simple:"simple",vv:"vv",multi:"tele",pcmd:"pcmd",volet:"volet"}[a.besoin]||"simple";const p25=a.section!=="15";return wiring(m,{prot:m==="prises"?[p25?"Disj. 20 A":"Disj. 16 A",p25?"2,5 mm²":"1,5 mm²"]:m==="volet"?["Disj. 16 A","1,5 mm²"]:["Disj. 16 A","1,5 mm²"]});}
 if(cat==="prot"&&(a.circ==="ecl"||a.circ==="prises")) return wiring(a.circ==="ecl"?"simple":"prises",{prot:a.circ==="ecl"?["Disj. 16 A","1,5 mm²"]:["Disj. 16 / 20 A","1,5 / 2,5 mm²"]});
 let n=null,br=[],cap="";
 const diff=t=>({t:"Diff. 30 mA",s:"type "+t});
 if(cat==="pac"){n=[diff("F (A mini)"),{t:"Disj. courbe C",s:"calibre notice",c:tri?"R2V 5G":"R2V 3G"},{t:"Sectionneur",s:"IP65, près de l'UE",c:"R2V"},{t:"Unité extérieure",c:"bus (notice)"},{t:"Module hydraulique",s:"+ thermostat"}];br=[[{t:"Disj. appoint",s:"selon notice",c:"R2V 3G",c0:""},{t:"Résistance d'appoint"}]];cap="Alimentation de l'unité extérieure par son propre disjoncteur, sectionneur à proximité ; l'appoint électrique a son circuit séparé. Section selon le calibre : 20 A → 2,5 mm², 25 A → 4 mm², 32 A → 6 mm², 40 A → 10 mm².";}
 else if(cat==="pacaa"||cat==="clim"){const k=cat==="pacaa"?(+a.pieces||1):({p1:1,p3:3,maison:4}[a.pieces]||1);const gain=(cat==="pacaa"&&a.pose==="combles"&&k>=3)||(cat==="clim"&&a.pieces==="maison"&&a.ext==="combles");
  if(cat==="clim"&&a.ext==="non"){n=[diff("AC ou A"),{t:"Disj. 16 A",s:"courbe C",c:"3G1,5 / 2,5"},{t:"Prise dédiée",s:"ou sortie de câble"},{t:"Climatiseur monobloc",s:"sans unité ext."}];cap="Monobloc sans unité extérieure : un circuit dédié selon la notice.";}
  else return splitWiring(k,tri,gain);}
 else if(cat==="chauffage"){const fp=a.pilot==="fp";n=[diff("AC ou A"),{t:"Disj. 16 / 20 A",s:"≤ 3 500 / 4 500 W",c:fp?"3G1,5/2,5 + fil pilote":"3G1,5 / 2,5"},{t:"Sortie de câble",s:"à 0,25 m du sol mini"},{t:"Radiateur",s:fp?"L, N, fil pilote":"L, N (classe II)"}];if(fp)br=[[{t:"Programmateur",s:"fil pilote (tableau)",c0:"fil pilote noir"},{t:"Radiateurs",s:"un fil pilote commun"}]];cap="Un circuit de 3 500 W maximum en 1,5 mm² / 16 A, 4 500 W en 2,5 mm² / 20 A. Le fil pilote (noir) part du programmateur et passe dans la même gaine. Pas de prise : sortie de câble.";}
 else if(cat==="ecs"&&a.role&&a.role!=="princ"){const inst=a.role==="inst";n=[diff("AC ou A"),{t:inst?"Disj. selon notice":"Disj. 16 A",s:inst?"circuit dédié":"ou circuit existant",c:inst?"section selon puissance":"3G1,5 / 2,5"},{t:inst?"Sortie de câble":"Prise 2P+T / sortie",c:""},{t:inst?"Instantané":"Ballon d'appoint",s:inst?"sans réserve":"10 à 30 L"}];cap=inst?"Circuit dédié dimensionné selon la puissance de l'appareil (notice).":"Petit ballon : alimentation par prise ou sortie de câble selon la notice ; groupe de sécurité adapté côté eau.";}
else if(cat==="ecs"){const hc=a.hc==="oui";n=[diff("AC ou A"),{t:"Disj. 20 A",s:"courbe C",c:hc?"":"R2V 3G2,5"},...(hc?[{t:"Contacteur J/N",s:"heures creuses",c:"R2V 3G2,5"}]:[]),{t:"Sortie de câble",c:""},{t:"Chauffe-eau",s:a.type==="thermo"?"thermodynamique":"électrique"}];if(hc)br=[[{t:"Disj. 2 A",s:"commande",c0:"signal compteur"},{t:"Bobine du contacteur",s:"A1 / A2"}]];cap="Circuit spécialisé 2,5 mm² / 20 A, sortie de câble (pas de prise). En heures creuses, le contacteur jour / nuit est commandé par le compteur via un disjoncteur 2 A.";}
 else if(cat==="vmc"){n=[diff("AC ou A"),{t:"Disj. 2 A",s:"circuit dédié",c:"R2V 3G1,5"},{t:"Commande VMC",s:"inter 2 vitesses",c:"L, N, PE + retour GV"},{t:"Caisson VMC",s:"combles"}];cap="Circuit spécialisé jamais coupé (2 A, 1,5 mm²). La commande 2 vitesses envoie un retour « grande vitesse » au caisson ; en hygroréglable, souvent une seule vitesse et commande cuisine.";}
 else if(cat==="plancher"){n=[diff("AC ou A"),{t:"Disj. selon puissance",s:"16 / 20 / 25 / 32 A",c:"R2V 3G"},{t:"Thermostat",s:"+ sonde de sol",c:"liaison froide"},{t:"Boîte de raccordement",c:""},{t:"Trame chauffante"}];cap="≤ 1 700 W : 1,5 mm² / 16 A ; ≤ 3 400 W : 2,5 mm² / 20 A ; ≤ 4 200 W : 4 mm² / 25 A ; ≤ 5 400 W : 6 mm² / 32 A. La liaison froide de la trame se raccorde en boîte, jamais noyée.";}
 else if(cat==="irve"){const k37=/3,7/.test(r.title),t11=/11 kW/.test(r.title);n=[diff("B (A/F si 6 mA DC)"),{t:k37?"Disj. 20 A":t11?"Disj. 4P 20 A":"Disj. 32 A",s:k37?"courbe C":"selon notice",c:k37?"R2V 3G2,5":t11?"R2V 5G4 à 5G6 (notice)":"R2V 3G6 mini (notice)"},{t:k37?"Prise renforcée":"Borne",s:k37?"3,7 kW":r.title.replace(/^Borne /,"")}];cap="Circuit dédié avec son propre différentiel 30 mA (partie 7-722). Section et calibre de la borne : ceux de la notice ; au-delà de 3,7 kW, pose par un installateur IRVE.";}
 else if(cat==="pv"){const kit=a.obj==="kit",mic=/micro/i.test(r.title);n=kit?[{t:"Panneau",s:"+ micro-onduleur",c:"câble AC"},{t:"Prise dédiée",s:"circuit 2,5 mm²"},{t:"Tableau",s:"disj. + diff. 30 mA"}]:mic?[{t:"Panneaux",s:"+ micro-onduleurs",c:"câble AC (bus)"},{t:"Boîte de jonction",c:"R2V AC"},{t:"Coffret AC",s:"disj. + diff. + parafoudre"},{t:"Tableau / compteur"}]:[{t:"Panneaux",c:"câble solaire DC"},{t:"Coffret DC",s:"sectionneur + parafoudre",c:"DC"},{t:"Onduleur",c:"R2V AC"},{t:"Coffret AC",s:"disj. + diff. + parafoudre",c:""},{t:"Tableau / compteur"}];cap=kit?"Kit plug & play : sur un circuit dédié de préférence, déclaré au gestionnaire de réseau.":mic?"Micro-onduleurs : conversion en courant alternatif sous chaque panneau, pas de câblage DC dans la maison. Puis coffret de protection AC et raccordement au tableau.":"Côté DC : câble solaire, connecteurs MC4 de même marque, coffret DC. Côté AC : coffret de protection puis raccordement au tableau.";}
 else if(cat==="onduleur"){if(false){}
  else if(a.usage==="isole"){n=[{t:"Panneaux",c:"câble solaire DC"},{t:"Coffret DC",s:"sectionneur + parafoudre",c:"DC"},{t:"Onduleur-chargeur",s:"MPPT intégré",c:"AC 230 V"},{t:"Tableau",s:"diff. 30 mA"}];br=[[{t:"Batterie LFP 48 V",s:"+ fusible DC",c:"câbles batterie",c0:""}]];cap="Site isolé : la batterie est le cœur du système ; l'onduleur-chargeur fabrique le 230 V et accepte un groupe électrogène en appoint.";}
  else{const mic=/Micro/i.test(r.title),acb=/couplée en AC/i.test(r.title),hy=/hybride/i.test(r.title);
   n=mic?[{t:"Panneaux",s:"+ micro-onduleurs",c:"bus AC"},{t:"Boîte de jonction",c:"R2V AC"},{t:"Coffret AC",s:"disj. + diff. + parafoudre"},{t:"Tableau / compteur"}]
    :acb?[{t:"Installation existante",c:"AC"},{t:"Tableau",s:"disj. dédié",c:"R2V AC"},{t:"Batterie AC",s:"+ convertisseur"}]
    :[{t:"Panneaux",s:/optimiseurs/.test(r.title)?"+ optimiseurs":"",c:"câble solaire DC"},{t:"Coffret DC",s:"sectionneur + parafoudre",c:"DC"},{t:hy?"Onduleur hybride":"Onduleur string",c:"R2V AC"},{t:"Coffret AC",s:"disj. + diff. + parafoudre",c:""},{t:"Tableau / compteur"}];
   if(hy)br=[[{t:"Batterie LFP",s:"même marque",c:"DC batterie",c0:""}]];
   cap=mic?"Conversion sous chaque panneau : pas de haute tension continue dans la maison.":acb?"Couplage AC : la batterie se raccorde au tableau, avec un tore de mesure sur l'arrivée générale.":"Côté DC : câble solaire et MC4 identiques jusqu'au coffret DC. Côté AC : coffret de protection puis tableau.";}}
 else if(cat==="prot"){const T={plaque:["32 A","6 mm²","R2V 3G6","Sortie de câble 32 A","A"],ll:["20 A","2,5 mm²","3G2,5","Prise 16 A dédiée","A"],four:["20 A","2,5 mm²","3G2,5","Prise ou sortie de câble","AC ou A"],ce:["20 A","2,5 mm²","3G2,5","Contacteur J/N → chauffe-eau","AC ou A"],vmc:["2 A","1,5 mm²","3G1,5","Commande VMC → caisson","AC ou A"],rad:["16-32 A","1,5-6 mm²","3G + fil pilote","Radiateurs","AC ou A"],plancher:["16-40 A","1,5-6 mm²","3G","Thermostat → trame","AC ou A"],volets:["16 A","1,5 mm²","3G1,5 + retours","Inters → moteurs","AC ou A"],congel:["20 A","2,5 mm²","3G2,5","Prise dédiée","F"],pac:["notice","notice","R2V 3G / 5G","Sectionneur → PAC","F (A mini)"],irve:["20 A","2,5 mm²","3G2,5","Prise renforcée","B (A/F si 6 mA DC)"],ext:["20 A","2,5 mm²","R2V sous TPC","Prises / éclairage IP44","AC ou A"]}[a.circ];
  if(T) n=[diff(T[4]),{t:"Disj. "+T[0],s:T[1],c:T[2]},{t:T[3].split(" → ")[0],c:T[3].includes("→")?"":""},...(T[3].includes("→")?[{t:T[3].split(" → ")[1]}]:[])];cap="Différentiel en tête de rangée, puis disjoncteur divisionnaire calibré sur la section du câble.";}
 else if(cat==="regul"){n=[{t:"Tableau",s:"disj. 2 A",c:"L, N"},{t:a.tech==="radio"?"Box / émetteur":a.tech==="connect"?"Passerelle connectée":"Programmateur",s:a.obj==="delest"?"+ délesteur":"",c:a.tech==="filaire"||a.filpilote==="oui"?"fil pilote (noir)":"radio"},{t:a.equip==="ce"?"Chauffe-eau":a.equip==="pac"?"PAC (contact sec)":"Radiateurs"}];if(a.obj==="delest")br=[[{t:"Tore / TIC compteur",s:"mesure",c0:"mesure"},{t:"Délesteur",s:"coupe par priorité"}]];cap="Le fil pilote (noir) part du programmateur vers chaque radiateur, dans la même gaine que l'alimentation. Une PAC se pilote par contact sec ou bus (notice).";}
 else if(cat==="cables"){n=[{t:"Tableau",s:`disj. ${a.amp} A`,c:r.title.replace(/ sous .*| \+ .*/,"").slice(0,26)},{t:{encastre:"Boîte / appareil",apparent:"Moulure / goulotte",enterre:"Fourreau TPC rouge",annexe:"Tableau divisionnaire",souple:"Rallonge / appareil mobile",reseau:"Coffret de com."}[a.usage]||"Utilisation"}];cap=r.why||"";}
 if(!n) return null;
 return {svg:chain(n,br),cap,legend:[]};
}
/* variante : plusieurs unités intérieures branchées sur l'unité extérieure */
function chainUE(n,uis){
 const bw=BW,gap=GAP,W=n.length*(bw+gap)-gap+16,H=96+uis.length*80,xUE=8+3*(bw+gap),x=8+4*(bw+gap);
 let s=chain(n,[]).replace(/<svg[^>]*>|<\/svg>/g,"");
 uis.forEach((u,k)=>{const y=18+(k+1)*80;s+=sv.pl(`${xUE+bw/2},74 ${xUE+bw/2},${y+28} ${x},${y+28}`,"currentColor",2)+`<path d="M${x-7} ${y+23}l7 5-7 5" fill="currentColor"/>`+lab(xUE+bw/2+(bw/2+gap)/2,y+22,"4G1,5")+sv.box(x,y,bw,56,u[0].t,"");});
 return svgWrap(W,H,s);
}
function schemaPanel(cat,a,r){
 const s=schemaFor(cat,a,r); if(!s) return "";
 return `<div class="schema" id="schemabox"><div class="schemascroll">${s.svg}</div>${s.legend&&s.legend.length?LEG(s.legend):""}<p class="qhint" style="margin:6px 0 0">${esc(s.cap)} Schéma de principe : suivre la notice du fabricant.</p></div>`;
}

function bind(){
  const C=CATS[state.cat];
  if(state.view==="catalogue"||state.view==="famille")return;
  if(state.view==="glossaire"){glossBind();return;}
  if(state.view==="pannes"){pannesBind();return;}
  if(state.view==="reperes"){reperesBind();return;}
  if(state.view==="substitutions"){const sq=$("subq");if(sq){sq.addEventListener("input",()=>{state.subq=sq.value;substFilter();});substFilter();}return;}
  if(state.view==="formations")return;
  if(state.cat==="chauffage") roomsBind(fullAnswers("chauffage"));
  if($("cq")){$("cq").oninput=codesFilter;codesFilter();}
  if(state.view==="plan3d"){plan3dBind();return;}
  if(state.view==="tableau"){tbBind();return;}
  if(state.view==="outils"){outilsBind();return;}
  if(state.view==="panier"){const ds=$("rcDos");if(ds)ds.onchange=()=>{if(ds.value!=="cur")dosSwitch(ds.value);};const dn=$("dosnew");if(dn)dn.onclick=()=>dosSwitch("new");
   ["Client","Chantier","Date"].forEach(k=>{const e=$("rc"+k);if(e)e.oninput=()=>{RC[k.toLowerCase()]=e.value;rcSave();};});
   const cv=$("csvcart");if(cv)cv.onclick=()=>{const a=document.createElement("a");a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(cartCSV());a.download="recap-"+(RC.client||"comptoir").replace(/[^\w-]+/g,"_")+".csv";document.body.appendChild(a);a.click();a.remove();$("toastc").textContent="Fichier CSV téléchargé (s'ouvre dans Excel).";};
   const pr=$("printcart");if(pr)pr.onclick=()=>window.print();
   const sh=$("sharecart");if(sh)sh.onclick=async()=>{const t=cartText(),ti="Récapitulatif"+(RC.client?" — "+RC.client:"");if(navigator.share){try{await navigator.share({title:ti,text:t});return;}catch(e){if(e&&e.name==="AbortError")return;}}location.href="mailto:?subject="+encodeURIComponent(ti)+"&body="+encodeURIComponent(t);};
   const cc=$("copycart"); if(cc) cc.onclick=()=>copy(cartText(),$("toastc"),"Récapitulatif copié.");const cp=$("copypick");if(cp)cp.onclick=()=>copy(pickText(),$("toastc"),"Liste de prélèvement copiée : colle-la dans Excel ou l'ERP.");return;}
  if(state.mode==="choisir"){
    const a=fullAnswers(state.cat), r=C.rec(a);
    ondDispose();if($("fv3d"))p3Load(()=>fv3D(state.cat,a,r));
  if((state.cat==="onduleur"||state.cat==="pv")&&state.ondv!=="2d"&&$("ond3d")){const[oa,orr]=ondCtx();p3Load(()=>ond3D(oa,orr));}
    $("copyr").onclick=()=>copy([`${C.name} : ${r.title}`,"",...C.questions.map(q=>`- ${q.q} ${(q.opts.find(o=>o[0]===a[q.id])||["","—"])[1]}`),"",...r.kv.map(([k,v])=>`${k} : ${v}`),"","Produits :",...r.prod.map(p=>"- "+p),...substText(r.prod),"","Électrique :",...r.elec.map(p=>"- "+p),...r.warns.map(w=>"! "+w)].join("\n"),$("toastr"),"Récap copié.");
    const ck=$("copyk"); if(ck) ck.onclick=()=>{const mode=state.kitMode[state.cat]||"detail";const kit=KITS[state.cat](a,r,qOf(state.cat)).kit;const rows=readKit().map(l=>`- ${l.qty===""?"?":l.qty} ${l.u}  ${l.name}`);copy([`${C.name} : ${r.title}`,mode==="kit"?`Kit : ${kit.t}`:"Vente au détail","",...rows].join("\n"),$("toastk"),"Liste copiée.");};
    const ad=$("addcart"); if(ad) ad.onclick=()=>{const lines=readKit();if(!lines.length){$("toastk").textContent="Aucune ligne cochée.";return;}state.room=$("room").value.trim();const blk={catId:catOf(state.cat),fam:state.cat,title:r.title,room:state.room,mode:state.kitMode[state.cat]||"detail",spec:specOf(state.cat),lines},ei=state.editIdx,upd=ei!=null&&state.cart[ei]&&state.cart[ei].fam===state.cat;if(upd)state.cart[ei]=blk;else cartAdd(blk);state.editIdx=null;save();$("addcart").innerHTML=I("box")+"Ajouter au récapitulatif";$("toastk").innerHTML=`${upd?"Bloc mis à jour":"Ajouté"} (${lines.length} lignes). <button type="button" class="linkbtn" data-view="panier">Voir le récapitulatif</button>`;const cc=$("cartcount");cc.textContent=state.cart.length;cc.hidden=false;};
  } else {
    const p=C.problems[state.pid], b=$("copyp");
    if(b&&p) b.onclick=()=>copy([`${C.name} – ${p.t}`,"","Questions :",...p.ask.map(q=>"- "+q),"","Causes :",...p.causes.map(([c,v,s],j)=>`${j+1}. ${c} | vérifier : ${v} | solution : ${s}`),"","Produits : "+p.prod.join(", "),...substText(p.prod)].join("\n"),$("toastp"),"Fiche copiée.");
  }
}
let skipClick=false;
function bindDrag(){
  if(state.edit){
    document.querySelectorAll(".catalog.editing .sortable").forEach(list=>{
      list.querySelectorAll("[data-key]").forEach(t=>{
        t.addEventListener("pointerdown",e=>{
          if(e.target.closest(".mv")||e.button>0) return;
          e.preventDefault();
          try{t.setPointerCapture(e.pointerId);}catch(_){}
          t.classList.add("dragging"); list.classList.add("active");
          const move=ev=>{
            const el=document.elementFromPoint(ev.clientX,ev.clientY);
            const over=el&&el.closest("[data-key]");
            if(!over||over===t||over.parentElement!==list) return;
            const items=[...list.children], ti=items.indexOf(t), oi=items.indexOf(over);
            list.insertBefore(t, ti<oi?over.nextSibling:over);
          };
          const end=()=>{
            t.removeEventListener("pointermove",move);
            t.classList.remove("dragging"); list.classList.remove("active");
            const keys=[...list.children].map(x=>x.dataset.key), id=list.dataset.sort;
            if(id==="cats")state.catOrder=keys; else state.subOrder[id.slice(4)]=keys;
            save(); render();
          };
          t.addEventListener("pointermove",move);
          t.addEventListener("pointerup",end,{once:true});
          t.addEventListener("pointercancel",end,{once:true});
        });
      });
    });
    return;
  }
  /* appui long (0,5 s) sur une ligne du catalogue : passe en mode réorganisation */
  document.querySelectorAll(".catalog [data-press]").forEach(t=>{
    let timer=null,x=0,y=0;
    const clear=()=>{clearTimeout(timer);timer=null;};
    t.addEventListener("pointerdown",e=>{x=e.clientX;y=e.clientY;timer=setTimeout(()=>{skipClick=true;setTimeout(()=>{skipClick=false;},450);state.edit=true;render();if(navigator.vibrate)try{navigator.vibrate(15);}catch(_){}},500);});
    t.addEventListener("pointermove",e=>{if(timer&&Math.hypot(e.clientX-x,e.clientY-y)>8)clear();});
    t.addEventListener("pointerup",clear);t.addEventListener("pointercancel",clear);t.addEventListener("pointerleave",clear);
    t.addEventListener("contextmenu",e=>e.preventDefault());
  });
}
function closeMenu(){$("menu").classList.remove("open");$("pickbtn").setAttribute("aria-expanded","false");}
function goCat(k){state.view="fiche";state.cat=k;state.openCat=catOf(k);state.tags.clear();state.pid=0;closeMenu();render();window.scrollTo({top:0});}

document.addEventListener("click",e=>{
  const t=e.target.closest("button"); if(!t) return;
  const d=t.dataset;
  if(skipClick){skipClick=false;return;}
  if(d.act){
    if(d.act==="edit")state.edit=true;
    else if(d.act==="done")state.edit=false;
    else if(d.act==="resetorder"){state.catOrder=[...DEF_CATS];state.subOrder=DEF_SUBS();}
    else{
      const o=d.list==="cats"?state.catOrder:state.subOrder[d.list.slice(4)], i=o.indexOf(d.k);
      if(d.act==="first"&&i>0){o.splice(i,1);o.unshift(d.k);}
      else if(d.act==="up"&&i>0){[o[i-1],o[i]]=[o[i],o[i-1]];}
      else if(d.act==="down"&&i<o.length-1){[o[i+1],o[i]]=[o[i],o[i+1]];}
    }
    save();render();
    if(d.k){const row=document.querySelector(`[data-sort="${d.list}"] [data-key="${d.k}"]`);if(row){const b=row.querySelector(`[data-act="${d.act}"]:not([disabled])`)||row.querySelector(".mv button:not([disabled])");if(b)b.focus();}}
    return;
  }
  if(d.fampage){state.view="famille";state.openCat=d.fampage;state.edit=false;closeMenu();render();window.scrollTo({top:0});return;}
  if(d.gofiche){const[k,m]=d.gofiche.split(":");state.mode=m||"choisir";goCat(k);return;}
  if(d.pnq!==undefined){state.view="pannes";state.pnc="";state.pnf="tout";state.pnq=d.pnq;$("q").value="";$("results").classList.remove("open");render();window.scrollTo({top:0});return;}
  if(d.subf!==undefined){state.subf=d.subf;document.querySelectorAll("[data-subf]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.subf===d.subf));substFilter();return;}
  if(d.subsay){const[ri,j]=d.subsay.split(":").map(Number),r=SUBST[ri],[n,w]=r.alt[j];copy(substSay(n,w,substLvl(r.k,n)),$("toastsb"),"Phrase copiée.");return;}
  if(d.subadd){const[ri,j]=d.subadd.split(":").map(Number),r=SUBST[ri],[n]=r.alt[j],cat=CATALOG.find(c=>c.id===r.f)||CATALOG[0];cartAdd({catId:cat.id,fam:cat.subs[0],sub:1,label:"Substitution · "+r.k,title:"À la place du produit en rupture",room:"",mode:"detail",lines:[{name:n,qty:1,u:"u"}]});save();const cc=$("cartcount");cc.textContent=state.cart.length;cc.hidden=false;const t=$("toastsb");if(t)t.innerHTML=`« ${esc(n)} » ajouté. <button type="button" class="linkbtn" data-view="panier">Voir le récapitulatif</button>`;return;}
  if(d.subq!==undefined){state.view="substitutions";state.subq=d.subq;$("q").value="";$("results").classList.remove("open");render();window.scrollTo({top:0});return;}
  if(d.view==="panier"&&cartHost()){cartHost().aller();return;}
  if(d.view){state.view=d.view;state.confirmClear=false;if(d.rpgo)state.rpgo=d.rpgo;$("results").classList.remove("open");render();window.scrollTo({top:0});return;}
  if(d.gofam){state.editIdx=d.gidx!==undefined?+d.gidx:null;const x=state.cart[state.editIdx];if(x&&x.room!=null)state.room=x.room;state.view="fiche";state.mode="choisir";goCat(d.gofam);return;}
  if(d.eqapply){tbConf();d.eqapply.split(";").forEach(p=>{const[k,v]=p.split(":");state.tb[k]=+v;});save();state.view="tableau";render();window.scrollTo({top:0});return;}
  if(d.tbset){const[k,v]=d.tbset.split(":");tbConf()[k]=/^\d+$/.test(v)?+v:v;if(k==="phase"){state.tb.kva=v==="tri"?12:9;}save();render();return;}
  if(d.tbrnorm){const tt=tbConf();tt.rooms=tbApplyNorm(tt.rooms);save();render();return;}
  if(d.tbrsync){tbConf().rooms=tbRoomsFromHouse();save();render();return;}
  if(d.tbradd){const R=tbConf().rooms;R.push({n:`Pièce ${R.length+1}`,area:10,ecl:1,prS:3,prD:0,prT:0,pt:0});save();render();const f=$(`tbr-${R.length-1}-n`);if(f){f.focus();f.select();}return;}
  if(d.tbrdel!==undefined){tbConf().rooms.splice(+d.tbrdel,1);save();render();return;}
  if(d.ondv){if(state.ondv!==d.ondv){state.ondv=d.ondv;render();}return;}
  if(d.fvv){if(state.fvv!==d.fvv){state.fvv=d.fvv;render();}return;}
  if(d.fvp){fvOpen(d.fvp);return;}
  if(d.tbpv){if(state.tbpv!==d.tbpv){state.tbpv=d.tbpv;render();}return;}
  if(d.tbv){if(state.tbv!==d.tbv){state.tbv=d.tbv;render();}return;}
  if(d.tbreset){state.tb={};save();render();return;}
  if(d.p3log){const H=p3H();if(H.log!==d.p3log){H.log=d.p3log;if(d.p3log==="appart"){H.sys.pv=0;H.sys.irve=0;H.garageBak=H.rooms.filter(r=>r.p==="garage");H.rooms=H.rooms.filter(r=>r.p!=="garage");}else{if(!H.rooms.some(r=>r.p==="garage"))H.rooms.push(...(H.garageBak&&H.garageBak.length?H.garageBak:[{p:"garage",s:20,q:1}]));H.sys.irve=1;}state.p3cam=null;}save();render();return;}
  if(d.p3mode){if(state.p3mode!==d.p3mode){state.p3mode=d.p3mode;p3Dispose();render();}return;}
  if(d.p3room!==undefined){p3RoomSel(d.p3room===""||d.p3room===state.p3room?null:d.p3room);return;}
  if(d.p3bhl!==undefined){const j=+d.p3bhl;p3SetHL(state.p3hl===j?null:j);return;}
  if(d.p3roof){state.p3roof=d.p3roof;document.querySelectorAll("[data-p3roof]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p3roof===state.p3roof));p3Apply();return;}
  if(d.p3look){state[d.p3look]=!state[d.p3look];t.setAttribute("aria-pressed",!!state[d.p3look]);p3Apply();return;}
  if(d.p3add){p3H().rooms.push({p:d.p3add,s:{sejour:25,cuisine:12,chambre:11,sdb:6,entree:8,bureau:10,wc:3,garage:20}[d.p3add]||10,q:1});save();render();return;}
  if(d.p3del!==undefined){p3H().rooms.splice(+d.p3del,1);save();render();return;}
  if(d.p3reset){const h=P3DEF();h.log=p3H().log;if(h.log==="appart")h.rooms=h.rooms.filter(r=>r.p!=="garage");state.house=h;state.p3cam=null;save();render();return;}
  if(d.p3import){p3H().rooms=state.rooms.map(r=>({p:r.p,s:+r.s||10,q:Math.max(1,+r.q||1)}));state.p3cam=null;save();render();return;}
  if(d.p3ch){p3H().sys.chauf=d.p3ch;save();render();return;}
  if(d.p3opt){const[k,v]=d.p3opt.split(":");p3H().sys[k]=v==="0"?0:v;save();render();return;}
  if(d.radd){delete state.over.chauffage;(state.rooms=state.rooms||[]).push({p:d.radd,s:{sejour:25,cuisine:12,chambre:12,sdb:6,entree:8,bureau:10,wc:3,garage:20}[d.radd]||10,t:"auto"});save();render();return;}
  if(d.rdel!==undefined){state.rooms.splice(+d.rdel,1);save();render();return;}
  if(d.rpreset){state.rooms=HPRESET.map(([p,s,q])=>({p,s,q,t:"auto"}));save();render();return;}
  if(d.rclear){state.rooms=[];save();render();return;}
  if(d.cbrand){state.cbrand=d.cbrand;state.cq="";render();return;}
  if(d.gocode){const[c,b,code]=d.gocode.split("|");state.cat=c;state.view="fiche";state.mode="probleme";state.cbrand=b;state.cq=code;state.pid=-1;$("q").value="";$("results").classList.remove("open");render();const h=$("h-codes");if(h)h.scrollIntoView({block:"start"});return;}
  if(d.otgo){state.view="outils";state.clc="tout";$("q").value="";$("results").classList.remove("open");render();setTimeout(()=>{const e=document.getElementById(d.otgo)||document.querySelector(`[data-ot="${d.otgo}"],[data-otsec="${d.otgo}"]`);if(e)e.scrollIntoView({block:"start"});else window.scrollTo({top:0});},50);return;}
  if(d.schema){state.schema=!state.schema;render();return;}
  if(d.vmcmode){state.vmcMode=d.vmcmode;render();return;}
  if(d.fonc){state.fonc=!state.fonc;render();return;}
  if(d.recalc){delete state.over[state.cat];render();return;}
  if(d.merge!==undefined){state.recapMerge=d.merge==="1";render();return;}
  if(d.cdelsec!==undefined){state.cart.splice(+d.cdelsec,1);save();render();return;}
  if(d.cdel!==undefined){const[i,j]=d.cdel.split(":").map(Number);state.cart[i].lines.splice(j,1);if(!state.cart[i].lines.length)state.cart.splice(i,1);save();render();return;}
  if(d.clear){if(state.confirmClear){state.confirmClear=false;dosDrop();}else{state.confirmClear=true;render();}return;}
  if(d.open){state.openCat=d.open;state.pane="subs";render();return;}
  if(d.back){state.pane="cats";render();return;}
  if(d.cat) goCat(d.cat);
  else if(d.mode){state.mode=d.mode;render();}
  else if(d.q){const a=answersFor(state.cat);a[d.q]=d.v;delete a[d.q+"_n"];save();render();}
  else if(d.fillex){state.answers[state.cat]={...CATS[state.cat].example,...answersFor(state.cat)};save();render();}
  else if(d.kit){state.kitMode[state.cat]=d.kit;render();}
  else if(d.tag){state.tags.has(d.tag)?state.tags.delete(d.tag):state.tags.add(d.tag);render();}
  else if(d.pid!==undefined){state.pid=state.pid===+d.pid?-1:+d.pid;render();}
  else if(d.guide){if(d.guide==="kit"){state.mode="choisir";render();const k=$("kitcard");if(k)k.scrollIntoView({block:"start"});}else{state.mode=d.guide;render();window.scrollTo({top:0});}}
  else if(d.go){const[c,i]=d.go.split(":");state.cat=c;state.view="fiche";state.mode="probleme";state.tags.clear();state.pid=+i;$("q").value="";$("results").classList.remove("open");render();window.scrollTo({top:0});}
});
document.addEventListener("change",e=>{
  const t=e.target, d=t.dataset;
  if(d.tbr){const[i,k]=d.tbr.split(":");const r=tbConf().rooms[+i];if(r){r[k]=k==="n"?(t.value.trim()||r.n):Math.max(0,parseInt(t.value,10)||0);if(k==="n")r.type=tbRoomType(r[k]);save();render();const f=$(`tbr-${i}-${k}`);if(f)f.focus();}return;}
  if(d.tb){tbConf()[d.tb]=Math.max(0,parseInt(t.value,10)||0);save();render();const f=$("tb-"+d.tb);if(f)f.focus();return;}
  if(d.qn){const v=Math.max(0,parseInt(t.value,10)||0);qOf(state.cat);state.qty[state.cat][d.qn]=d.qn==="N"?Math.max(1,v):v;delete state.over[state.cat];save();render();const f=$("qf-"+d.qn);if(f)f.focus();}
  else if(d.lq!==undefined){(state.over[state.cat]=state.over[state.cat]||{})[d.lq]=t.value===""?"":Math.max(0,+t.value);}
  else if(d.cq){const[i,j]=d.cq.split(":").map(Number);state.cart[i].lines[j].qty=t.value===""?"":Math.max(0,+t.value);save();}
  else if(t.id==="room"){state.room=t.value;}
});
$("pickbtn").onclick=e=>{e.stopPropagation();const m=$("menu");m.classList.toggle("open");$("pickbtn").setAttribute("aria-expanded",m.classList.contains("open"));};
document.addEventListener("click",e=>{if(!e.target.closest(".picker"))closeMenu();if(!e.target.closest(".searchbar"))$("results").classList.remove("open");},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeMenu();$("results").classList.remove("open");}});
$("resetbtn").onclick=()=>{state.answers[state.cat]={};state.tags.clear();save();render();};
$("themebtn").onclick=()=>{state.dark=!state.dark;save();render();};
$("panelbtn").onclick=()=>{state.panel=!state.panel;save();render();};

const norm=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
/* Recherche tolérante : mots vides ignorés, synonymes de comptoir, score par pertinence */
const SR_STOP=new Set("le la les l de du des d un une uns au aux a en et ou pour par sur sous avec sans qui que quoi qu ne pas plus est sont j je ai il elle on y ma mon mes ta ton ses son sa ce cet cette ces se s c n m t comment quel quelle quels faut fait faire mettre peut veux voudrais besoin cherche chez".split(" "));
const SR_SYN={cumulus:["chauffe-eau","ballon"],ballon:["chauffe-eau"],plombs:["disjoncteur","fusible"],plomb:["plomb","disjoncteur","fusible"],fusible:["fusible","disjoncteur"],dehors:["exterieur","etanche"],jardin:["exterieur"],terrasse:["exterieur"],garage:["exterieur","garage"],exterieure:["exterieur"],"machine":["lave-linge","lave-vaisselle"],laver:["lave-linge","lave-vaisselle"],linge:["lave-linge","seche-linge"],suspension:["luminaire","eclairage","dcl"],lustre:["luminaire","eclairage"],lampe:["ampoule","eclairage","luminaire"],fuit:["fuite"],fuite:["fuite","goutte"],goutte:["fuite","goutte"],gs:["groupe de securite"],atr:["thermostatique","mitigeur"],borne:["recharge","irve"],voiture:["recharge","irve"],vehicule:["recharge","irve"],recharge:["recharge","irve"],clim:["climatisation","pac air/air","clim"],climatiseur:["climatisation","clim"],condensats:["condensat"],condensat:["condensat"],nourrice:["nourrice","collecteur"],collecteur:["collecteur","nourrice"],saute:["saute","sautent","declenche","disjoncter"],sautent:["saute","declenche","disjoncter"],declenche:["saute","declenche"],chauffe:["chauffe-eau","chauffage","chauffe"],radiateur:["radiateur","chauffage"],wc:["wc","toilette","bati"],toilettes:["wc","toilette"],chiotte:["wc"],evier:["evier","evacuation"],bouche:["bouche","bouchon","engorge"],bouchee:["bouche","bouchon","engorge"],odeur:["odeur","siphon"],prise:["prise"],prises:["prise"],inter:["interrupteur"],tableau:["tableau","differentiel","disjoncteur"],differentiel:["differentiel","id "],pv:["photovoltaique","panneau","onduleur"],solaire:["photovoltaique","solaire","panneau"],portail:["portail","motorisation"],volet:["volet"],gaz:["gaz"],chaudiere:["chaudiere"],pression:["pression"],eau:["eau"],chaude:["chaude"],froide:["froide","froid"],froid:["froid","froide"],bruit:["bruit","claque","siffle"],fibre:["fibre","rj45","box"],internet:["rj45","box","fibre"],tv:["tv","antenne","coaxial"],thermostat:["thermostat"],vmc:["vmc","ventilation"]};
function srTerms(w){if(SR_SYN[w])return SR_SYN[w];return w.length>=6?[w,w.slice(0,w.length>=8?6:5)]:[w];}
const SR_KW={appareillage:"exterieur etanche ip44 ip55 jardin terrasse",eclairage:"suspension lustre plafonnier applique",ecs:"cumulus ballon",prot:"plombs fusible disjoncteur",irve:"voiture vehicule electrique",clim:"climatiseur",pacaa:"clim climatiseur"};

/* ===== Fiches métier complémentaires : fonctionnement, mots-clés de recherche, rayons Téréva ===== */
Object.assign(FONC,{
 sdbelec:a=>({s:["La salle de bain est découpée en volumes autour de la baignoire ou de la douche : plus on est près de l'eau, plus les appareils autorisés sont protégés.","Volume 0 : dans le bac ; volume 1 : au-dessus, jusqu'à 2,25 m ; volume 2 : une bande de 0,60 m autour.","La TBTS (12 V) est fournie par un transformateur de sécurité placé hors volumes : même en cas de défaut, la tension reste sans danger.","La classe II (double isolation) se passe de terre ; l'indice IP (IPX4, IPX5, IPX7) indique la résistance aux projections ou à l'immersion.","Le différentiel 30 mA coupe le courant dès qu'une fuite passe par le corps ; la liaison équipotentielle met toutes les parties métalliques au même potentiel."],k:["Prises 16 A et interrupteurs : hors volumes.","Volume 2 : classe II IPX4.","30 mA sur tous les circuits."]}),
 terre:a=>({s:["La prise de terre (piquet ou boucle en fond de fouille) relie l'installation au sol.","Le conducteur de terre amène cette terre à la borne principale du tableau, en passant par la barrette de coupure.","Chaque circuit porte un conducteur vert / jaune jusqu'aux prises et appareils de classe I.","En cas de défaut, le courant de fuite part à la terre : le différentiel le détecte et coupe.","La résistance de terre doit être assez basse pour que la tension de contact reste sous 50 V."],k:["R ≤ 50 V ÷ IΔn.","Barrette de coupure accessible.","Liaison équipotentielle principale 6 mm²."]}),
 incendie:a=>({s:["Le détecteur optique contient une chambre sombre traversée par un faisceau lumineux.","La fumée qui entre diffuse la lumière vers une cellule : l'alarme sonne à 85 dB.","Les détecteurs interconnectés se préviennent par radio : tous sonnent en même temps.","Le détecteur de CO mesure le gaz par une cellule électrochimique : le CO est inodore et mortel."],k:["NF EN 14604 obligatoire.","Au plafond, dans le couloir.","Test mensuel."]}),
 alarme:a=>({s:["La centrale surveille les détecteurs (mouvement, ouverture) quand le système est armé.","Le détecteur infrarouge voit la chaleur d'un corps qui se déplace ; le détecteur d'ouverture est un aimant et un contact.","À l'intrusion, la centrale déclenche les sirènes et prévient (application, télésurveillance).","L'autoprotection déclenche aussi l'alarme si on ouvre ou arrache un appareil."],k:["Détecteurs loin des sources de chaleur.","Sirène extérieure : 3 minutes maxi.","NF&A2P si l'assureur l'exige."]}),
 interphone:a=>({s:["La platine de rue capte le son (et l'image) et appelle le poste intérieur.","En 2 fils, l'alimentation, le son et l'image passent sur la même paire de conducteurs.","Depuis le poste, un bouton alimente la gâche (12 V) ou ferme un contact sec qui ouvre le portail motorisé.","En Wi-Fi, l'appel est renvoyé sur le téléphone par la box."],k:["2 fils non polarisés.","Gaine séparée du 230 V.","Contact sec pour le portail."]}),
 cuisine:a=>({s:["L'évier se vide par la bonde à panier (Ø 90), puis le siphon garde une garde d'eau contre les odeurs.","Le siphon à piquage reçoit aussi le tuyau de vidange du lave-vaisselle.","Le mitigeur reçoit l'eau froide et l'eau chaude par deux flexibles, après deux robinets d'arrêt.","Le robinet de machine à laver a un clapet qui empêche l'eau de la machine de revenir dans le réseau."],k:["Évacuation Ø 40.","Clapet anti-retour pour les machines.","Robinet basse pression avec un chauffe-eau sous évier ouvert."]}),
 cuivre:a=>({s:["La brasure est un métal d'apport qui fond à plus basse température que le cuivre et remplit le jeu entre le tube et le raccord par capillarité.","Brasure tendre (moins de 450 °C) : étain ; brasure forte (plus de 450 °C) : cuivre-phosphore ou argent.","Le décapant (ou le flux) nettoie le métal pendant la chauffe pour que la brasure accroche.","Le sertissage écrase le raccord sur le tube avec une pince : pas de flamme, joint torique intégré."],k:["Gaz et frigo : brasure forte.","Compression : toujours accessible.","Pas de galva après du cuivre."]}),
 relevage:a=>({s:["L'eau arrive dans une cuve ou un puisard.","Quand le niveau monte, le flotteur démarre la pompe.","La pompe refoule l'eau plus haut, vers le réseau d'évacuation.","Le clapet anti-retour empêche l'eau du tuyau de redescendre à l'arrêt."],k:["Clapet anti-retour.","30 mA et prise étanche.","Eaux-vannes : station ventilée."]}),
 solaire:a=>({s:["Les capteurs chauffent un liquide antigel qui circule en circuit fermé.","La régulation compare la température des capteurs et du ballon : elle lance le circulateur quand les capteurs sont plus chauds.","Le liquide cède sa chaleur à l'eau du ballon par un serpentin.","Quand le soleil ne suffit pas, l'appoint (résistance ou chaudière) chauffe le haut du ballon."],k:["≈ 1 m² de capteur par personne.","Mitigeur thermostatique en sortie.","Installateur QualiSol."]})
});
Object.assign(SR_KW,{sdbelec:"salle de bain sdb volume ip44 ipx4 classe 2 spot rasoir electricite douche",terre:"piquet terre barrette coupure fond de fouille equipotentielle lep cuivre nu",incendie:"daaf detecteur fumee co monoxyde incendie",alarme:"alarme intrusion detecteur mouvement sirene telesurveillance",interphone:"visiophone interphone portier gache sonnette carillon",cuisine:"evier bonde vidage mitigeur evier siphon lave vaisselle",cuivre:"cuivre brasure soudure brasage chalumeau etain sertir olive",relevage:"pompe relevage vide cave puisard poste relevage",solaire:"solaire thermique cesi capteur ballon solaire"});
Object.assign(SR_KW,{prot:(SR_KW.prot||"")+" diff inter diff id interdiff differentiel disj disjoncteur tableau electrique coffret peigne",irve:(SR_KW.irve||"")+" wallbox borne ve recharge",wc:"geberit bati suspendu cuvette",evac:"nicoll pvc evacuation",alim:"per multicouche alimentation eau",douche:"receveur paroi italienne"});
/* rayons Téréva par fiche (liens directs vers le catalogue) */
const TVR=(id,n)=>[n,`https://www.tereva.fr/${id}-${n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}`];
const TV_RAYON={
 robinet:[TVR("C-150474","Robinetterie")],wc:[TVR("C-150475","WC")],douche:[TVR("C-150550","Receveur de douche"),TVR("C-150547","Paroi de douche")],baignoire:[TVR("C-150443","Bain")],vasque:[TVR("C-150471","Meuble de salle de bains et céramique")],broyeur:[TVR("C-150711","Broyeur WC")],pmr:[TVR("C-442364","PMR")],cuisine:[TVR("C-150477","Cuisine"),TVR("C-150818","Vidage évier")],
 alim:[TVR("C-150526","Tubes et couronnes")],raccords:[TVR("C-150444","Raccords de plomberie")],cuivre:[TVR("C-150540","Tube et couronne cuivre"),TVR("C-150446","Raccord cuivre"),TVR("C-151379","Brasure et décapant")],vannes:[TVR("C-150529","Vannes plomberie et accessoires"),TVR("C-150673","Collecteur")],evac:[TVR("C-150577","Tube PVC évacuation"),TVR("C-454424","Raccord PVC évacuation")],relevage:[TVR("C-150724","Pompe de relevage eau froide")],protec:[TVR("C-150532","Protection des installations")],traitement:[TVR("C-361014","Traitement de l'eau")],gaz:[TVR("C-150776","Gaz")],exterieur:[TVR("C-371407","Plomberie extérieure")],etancheite:[TVR("C-554187","Etanchéité")],piscine:[TVR("C-371044","Piscine et accessoires")],supportage:[TVR("R-541922","Supportage")],
 pac:[TVR("C-150481","PAC air eau")],pacaa:[TVR("C-150574","Climatisation")],clim:[TVR("C-150574","Climatisation")],chaudiere:[TVR("C-150449","Chaudière")],ecs:[TVR("C-150462","Eau chaude sanitaire")],solaire:[TVR("C-798595","Chauffe-eau solaire thermique")],chauffage:[TVR("C-150539","Radiateur et sèche-serviettes")],radeau:[TVR("C-454607","Radiateur eau chaude"),TVR("C-150546","Robinetterie de radiateur")],regul:[TVR("C-361358","Régulation de chauffage")],vmc:[TVR("C-150552","Ventilation individuelle et collective")],plancher:[TVR("C-150535","Plancher chauffant")],plancheau:[TVR("C-485591","Plancher chauffant hydraulique")],chaufferie:[TVR("C-150533","Equipement de chaufferie")],
 irve:[TVR("C-549932","Borne de recharge")],cables:[TVR("C-151233","Fil et câble électrique")],conduits:[TVR("C-151234","Conduit et canalisation")],prot:[TVR("C-151244","Tableau électrique")],boites:[TVR("C-151242","Boite d'encastrement et de dérivation")],appareillage:[TVR("C-151246","Appareillage, prise et interrupteur")],eclairage:[TVR("C-361380","Eclairage")],ampoule:[TVR("C-395033","Lampe et source")],sdbelec:[TVR("C-442444","Eclairage de salle de bain")],terre:[TVR("C-151241","Raccordement au réseau électrique")],incendie:[TVR("C-395855","Sécurité incendie")],alarme:[TVR("C-395854","Sécurité intrusion")],interphone:[TVR("C-151305","Interphone, visiophone, sonnerie et carillon")],com:[TVR("C-671123","Coffret communication")],vdi:[TVR("C-402737","Multimédia")],
 pv:[TVR("C-402628","Photovoltaïque")],onduleur:[TVR("C-402628","Photovoltaïque")],eclco:[TVR("C-454373","Maison connectée")],priseco:[TVR("C-454373","Maison connectée")],voletco:[TVR("C-454373","Maison connectée")],domobox:[TVR("C-454381","Box connectée")],portailco:[TVR("C-454373","Maison connectée")],
 outils:[TVR("C-151215","Outillage du plombier chauffagiste"),TVR("C-151207","Outillage à main")],mesure:[TVR("C-378551","Instrument de mesure et de traçage")],fixation:[TVR("C-150860","Droguerie, Fixation et Carrelage")],carrelage:[TVR("C-150860","Droguerie, Fixation et Carrelage")],epielec:[TVR("C-394316","Protection individuelle")],epichantier:[TVR("C-394316","Protection individuelle")],pdce:[TVR("C-366438","Pièces détachées")],pdsan:[TVR("C-579340","Pièces détachées sanitaire")],exapiece:[TVR("C-366438","Pièces détachées")],detection:[TVR("C-150474","Robinetterie")],portail:[TVR("C-151303","Automatismes des ouvrants")]
};

function srWords(raw,loose){return rpWords(raw,loose).filter(w=>w&&!SR_STOP.has(w));}
function srScore(ws,title,body){let n=0,sc=0;ws.forEach(w=>{const T=srTerms(w);if(title.includes(w)){n++;sc+=4;}else if(T.some(x=>title.includes(x))){n++;sc+=3;}else if(T.some(x=>body.includes(x))){n++;sc+=1;}});return {n,sc};}
const srCode=x=>norm(String(x)).replace(/[\s\-_.\/]/g,"");
function searchHits(raw,loose){
  const ws=srWords(raw,loose); if(!ws.length) return [];
  const need=loose?1:Math.max(1,Math.ceil(ws.length*0.6)), hits=[];
  const put=(title,body,html,bonus=0)=>{const r=srScore(ws,norm(title),norm(title+" "+body));if(r.n>=need)hits.push({sc:r.sc+r.n*2+bonus,html});};
  flatOrder().forEach(k=>{
    const gam=(BRANDS[k]||[]).map(r=>r[0]+" "+r[1]).join(" ");
    put(CATS[k].name+" "+META[k].sub+" "+(SR_KW[k]||""),gam,`<button type="button" data-cat="${k}">${I(META[k].i)}<span>${esc(CATS[k].name)}<small>Fiche · ${esc((BRANDS[k]||[]).filter(r=>ws.some(w=>norm(r[0]+" "+r[1]).includes(w))).map(r=>r[0]+" "+r[1]).slice(0,3).join(", ")||META[k].sub)}</small></span></button>`,1);
    CATS[k].problems.forEach((p,i)=>put(p.t,[p.tags.join(" "),p.causes.map(c=>c.join(" ")).join(" "),p.prod.join(" "),CATS[k].name].join(" "),`<button type="button" data-go="${k}:${i}">${I(p.safety?"alert":"wrench")}<span>${esc(p.t)}<small>Panne · ${esc(CATS[k].name)}</small></span></button>`));
  });
  DIAG.forEach(d=>put(d.t,d.ref.map(r=>r[0]).join(" "),`<button type="button" data-pnq="${esc(ws.join(" "))}">${I("meter")}<span>Mesure : ${esc(d.t)}<small>Pannes et mesures</small></span></button>`));
  SUBST.forEach(r=>put(r.k,r.alt.map(a=>a[0]).join(" "),`<button type="button" data-subq="${esc(ws.join(" "))}">${I("move")}<span>Substitut : ${esc(r.k)}<small>Rupture ? ${r.alt.length} solution${r.alt.length>1?"s":""} à proposer</small></span></button>`));
  if(typeof OT_SECTIONS!=="undefined")OT_SECTIONS.forEach(([id,lab])=>put("outil "+lab+(id==="otcalc"?" calcul calculette chute de tension section longueur gaine remplissage vase expansion volume puissance":""),"",`<button type="button" data-otgo="${id}">${I("wrench")}<span>Outil : ${esc(lab)}<small>Outils et repères</small></span></button>`,2));
  hits.sort((x,y)=>y.sc-x.sc);
  return hits.map(h=>h.html);
}
/* Codes erreur : toutes marques, sans tenir compte des tirets ni des espaces */
function codeHits(raw){
  const q=srCode(raw), toks=norm(raw).split(/\s+/).map(srCode).filter(t=>t.length>=2&&/\d/.test(t)); if(!toks.length&&!/^[a-z]{1,3}\d/.test(q)) return [];
  const out=[],seen=new Set();
  Object.entries(CODESETS).forEach(([cat,SET])=>{if(seen.has(SET))return;seen.add(SET);
    Object.entries(SET).forEach(([b,B])=>B.list.forEach(([c,m])=>{const cs=String(c).split(/\s*\/\s*|\s+ou\s+/).map(srCode);
      if(cs.some(x=>x&&(x===q||toks.includes(x))))out.push(`<button type="button" data-gocode="${cat}|${esc(b)}|${esc(c)}">${I("alert")}<span>Code ${esc(c)} · ${esc(b)}<small>${esc(m)} · ${esc(CATS[cat].name)}</small></span></button>`);}));});
  return out.slice(0,8);
}
function search(){
  const raw=$("q").value.trim(), box=$("results");
  if(raw.length<2){box.classList.remove("open");return;}
  const pro=rpProHits(raw);
  let hits=searchHits(raw,false);
  if(!hits.length) hits=searchHits(raw,true);
  const all=[...codeHits(raw),...pro,...hits];
  box.innerHTML=all.length?all.slice(0,30).join(""):`<button type="button" disabled>${I("dot")}<span>Aucun résultat<small>Essaie : 3G2,5, disjoncteur 20A, PER 16, 20/27, ICTA 20, ballon 200 L, code E5…</small></span></button>`;
  box.classList.add("open");
}
$("q").addEventListener("input",search);
$("q").addEventListener("keydown",e=>{if(e.key==="Enter"){const f=$("results").querySelector("button:not([disabled])");if(f)f.click();}});
$("gobtn").onclick=()=>{search();$("q").focus();};


/* ======================= AJOUTS DU 20/11/2026 =======================
   1. Schéma de base « maison connectée » dans le bouton Fonctionnement
   2. Visuels et animations de la formation plomberie dans les fiches
   3. Page Glossaire (toutes les formations)
   4. Page Calculs (outils au choix par catégorie)                        */

/* ----- 1. Schéma de base maison connectée ----- */
const MC_ARCHI=()=>`<figure class="mcarchi"><svg viewBox="0 0 760 220" role="img" aria-label="Architecture d'une maison connectée : capteur ou appli, box, actionneur, charge 230 V, interface">
<text x="14" y="22" class="s">Trajet de l'ordre →</text>
<rect x="14" y="70" width="140" height="64" rx="10" fill="#e3f2fd" stroke="#111827" stroke-width="1.4"/><text x="84" y="96" text-anchor="middle">Capteur / émetteur</text><text x="84" y="112" text-anchor="middle" class="s">interrupteur sans fil,</text><text x="84" y="124" text-anchor="middle" class="s">détecteur, sonde</text>
<rect x="214" y="70" width="140" height="64" rx="10" fill="#fff3e0" stroke="#111827" stroke-width="1.4"/><text x="284" y="96" text-anchor="middle">Box / passerelle</text><text x="284" y="112" text-anchor="middle" class="s">Tydom Home, Control,</text><text x="284" y="124" text-anchor="middle" class="s">Wiser</text>
<rect x="414" y="70" width="140" height="64" rx="10" fill="#e8f5e9" stroke="#111827" stroke-width="1.4"/><text x="484" y="96" text-anchor="middle">Actionneur / récepteur</text><text x="484" y="112" text-anchor="middle" class="s">micromodule, récepteur</text><text x="484" y="124" text-anchor="middle" class="s">volet, prise connectée</text>
<rect x="614" y="70" width="132" height="64" rx="10" fill="#f5f5f5" stroke="#111827" stroke-width="1.4"/><text x="680" y="96" text-anchor="middle">Charge 230 V</text><text x="680" y="112" text-anchor="middle" class="s">lampe, moteur,</text><text x="680" y="124" text-anchor="middle" class="s">radiateur</text>
<path class="sig" d="M154 102h60M354 102h60" stroke="#e64980" stroke-width="2.5" fill="none"/>
<path d="M554 102h60" stroke="#111827" stroke-width="3"/><text x="584" y="94" text-anchor="middle" class="s">230 V</text>
<rect x="214" y="160" width="140" height="48" rx="10" fill="#f3e5f5" stroke="#111827" stroke-width="1.4"/><text x="284" y="181" text-anchor="middle">Interface</text><text x="284" y="196" text-anchor="middle" class="s">appli, assistant vocal</text>
<path class="sig" d="M284 160v-26" stroke="#e64980" stroke-width="2.5" fill="none"/>
<path class="sig" d="M84 70V40h400v30" stroke="#e64980" stroke-width="1.6" fill="none" opacity=".55"/><text x="284" y="34" text-anchor="middle" class="s">ou en direct, sans box (pack émetteur + récepteur)</text>
</svg><figcaption>L'ordre part d'un capteur ou de l'appli, passe par la box, et c'est l'actionneur qui coupe ou alimente la charge. Les 4 briques : capteur, actionneur, box, interface. <i>Schéma de la formation maison connectée.</i></figcaption></figure>`;

/* ----- 1 bis. Schéma du cycle de la PAC air/eau (formation chauffage) ----- */
const SCH_PAC=`<svg viewBox="0 0 760 230" role="img" aria-label="Cycle d'une pompe à chaleur air/eau : unité extérieure, compresseur, échangeur, circuit de chauffage">
<text x="14" y="20" class="s">Le fluide frigorigène tourne en boucle ; l'eau du chauffage reste dans la maison</text>
<rect x="14" y="50" width="170" height="130" rx="12" fill="#e3f2fd" stroke="#111827" stroke-width="1.4"/><text x="99" y="74" text-anchor="middle">Unité extérieure</text><circle cx="99" cy="120" r="30" fill="#fff" stroke="#111827"/><path class="pacfan" d="M99 92v56M71 120h56M79 100l40 40M119 100l-40 40" stroke="#1e63d6" stroke-width="2"/><text x="99" y="170" text-anchor="middle" class="s">capte les calories de l'air</text>
<rect x="234" y="80" width="120" height="70" rx="10" fill="#fff3e0" stroke="#111827" stroke-width="1.4"/><text x="294" y="108" text-anchor="middle">Compresseur</text><text x="294" y="124" text-anchor="middle" class="s">le fluide chauffe</text><text x="294" y="137" text-anchor="middle" class="s">(inverter)</text>
<rect x="404" y="70" width="150" height="90" rx="10" fill="#fce4ec" stroke="#111827" stroke-width="1.4"/><text x="479" y="98" text-anchor="middle">Module hydraulique</text><text x="479" y="114" text-anchor="middle" class="s">échangeur à plaques :</text><text x="479" y="127" text-anchor="middle" class="s">le fluide chaud cède</text><text x="479" y="140" text-anchor="middle" class="s">sa chaleur à l'eau</text>
<rect x="604" y="50" width="142" height="130" rx="12" fill="#f5f5f5" stroke="#111827" stroke-width="1.4"/><text x="675" y="74" text-anchor="middle">Émetteurs</text><text x="675" y="96" text-anchor="middle" class="s">plancher 30–35 °C</text><text x="675" y="112" text-anchor="middle" class="s">radiateurs BT ≈ 45 °C</text><text x="675" y="128" text-anchor="middle" class="s">radiateurs HT 65–70 °C</text><text x="675" y="160" text-anchor="middle" class="s">+ ballon d'eau chaude</text>
<path class="sig hot" d="M184 100h50M354 100h50" stroke="#e0245e" stroke-width="3" fill="none"/>
<path class="sig cold" d="M404 140H200v20" stroke="#1e63d6" stroke-width="3" fill="none"/>
<path class="sig hot" d="M554 95h50" stroke="#e0245e" stroke-width="3" fill="none"/><path class="sig cold" d="M604 145h-50" stroke="#1e63d6" stroke-width="3" fill="none"/>
<text x="210" y="212" class="s">Rouge : fluide ou eau chauds · Bleu : retour refroidi. COP 3 à 4 : 1 kWh électrique → 3 à 4 kWh de chaleur.</text>
</svg>`;
const PAC_FIG=()=>`<figure class="mcarchi">${SCH_PAC}<figcaption>L'unité extérieure capte les calories de l'air, le compresseur chauffe le fluide, le module hydraulique transmet la chaleur à l'eau des émetteurs. <i>Schéma de la formation chauffage.</i></figcaption></figure>`;

/* ----- 2. Visuels et animations de la formation plomberie ----- */
const PLV=(()=>{
/* ======================= SCHÉMA ======================= */
function chain(items,extra){
 const w=112,g=20,x0=12,h=60,y=40;let o="",x=x0;
 items.forEach(([t,s1,s2,fill],i)=>{o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="#111827" stroke-width="1.4"/><text x="${x+w/2}" y="${y+22}" text-anchor="middle">${t}</text><text x="${x+w/2}" y="${y+38}" text-anchor="middle" class="s">${s1||""}</text><text x="${x+w/2}" y="${y+51}" text-anchor="middle" class="s">${s2||""}</text>`;if(i<items.length-1)o+=`<path d="M${x+w} ${y+h/2}h${g}" stroke="#0277bd" stroke-width="2"/>`;x+=w+g;});
 const W=x-g+x0;return `<svg class="sch" viewBox="0 0 ${W} ${extra?190:120}" role="img" aria-label="Schéma de principe">${o}${extra||""}<text x="12" y="24" class="s">Sens de l'eau →</text></svg>`;
}
const SCH_ALIM=chain([["Compteur","distributeur","","#e3f2fd"],["Vanne générale","1/4 de tour","","#e8f5e9"],["Clapet EA","anti-retour","contrôlable","#fff3e0"],["Filtre","à tamis","90-100 µm","#f3e5f5"],["Réducteur","≈ 3 bar","","#fffde7"],["Adoucisseur","option","8-15 °f","#e0f7fa"],["Nourrice","1 vanne","par départ","#e8f5e9"]],`<path d="M${12+6*132+56} 100v30" stroke="#0277bd" stroke-width="2"/><rect x="${12+5*132}" y="130" width="${2*112+20}" height="46" rx="8" fill="#ffebee" stroke="#111827" stroke-width="1.4"/><text x="${12+5*132+122}" y="150" text-anchor="middle">Chauffe-eau + groupe de sécurité 7 bar</text><text x="${12+5*132+122}" y="166" text-anchor="middle" class="s">puis mitigeur thermostatique → réseau d'eau chaude</text>`);
const SCH_EVAC=chain([["Appareil","lavabo, douche…","","#e3f2fd"],["Siphon","garde d'eau","≥ 50 mm","#e0f7fa"],["Branchement","pente 1 à 3 %","Ø 32 à 100","#e8f5e9"],["Chute","verticale","Ø 100","#fff3e0"],["Ventilation","primaire","hors toiture","#f3e5f5"],["Regard / égout","tout-à-l'égout","ou assainissement","#f5f5f5"]]);

/* ======================= ILLUSTRATIONS RACCORDS ======================= */
const TU=(x,w,f,y=46,h=18)=>w===200&&x===0?`<!--2T--><rect x="0" y="${y}" width="97" height="${h}" fill="url(#${f})" stroke="#374151" stroke-width=".8"/><rect x="103" y="${y}" width="97" height="${h}" fill="url(#${f})" stroke="#374151" stroke-width=".8"/>`:`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${f})" stroke="#374151" stroke-width=".8"/>`;
/* deux tubes : flèche du sens de l'eau, repères tube 1 / tube 2 et butée centrale où chaque tube vient s'arrêter */
const TWO=`<g font-family="Inter,sans-serif" font-size="9" font-weight="600"><path d="M14 13h46" stroke="#0277bd" stroke-width="2"/><path d="M64 13l-7-4v8z" fill="#0277bd"/><text x="70" y="16" fill="#0277bd">sens de l'eau</text><text x="20" y="40" text-anchor="middle" fill="#374151">tube 1</text><text x="180" y="40" text-anchor="middle" fill="#374151">tube 2</text><path d="M95.5 43v24M104.5 43v24" stroke="#111827" stroke-width="1.3" stroke-dasharray="3 2"/><rect x="98.5" y="39" width="3" height="32" rx="1" fill="#111827" opacity=".6"/><path d="M28 55h14M172 55h-14" stroke="#0277bd" stroke-width="1.4"/><path d="M46 55l-5-3v6zM154 55l5-3v6z" fill="#0277bd"/><text x="100" y="88" text-anchor="middle" font-size="8" fill="#111827">butée</text></g>`;
const BX=(x,w,y,h,f="gBr",rx=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#${f})" stroke="#374151" stroke-width=".9"/>`;
const NUT=(x,w=30,y=32,h=46)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#gBr)" stroke="#5b4708"/><path d="M${x+w*.25} ${y}v${h}M${x+w*.75} ${y}v${h}" stroke="#8a6d12" stroke-width=".8" opacity=".7"/>`;
const GRV=(x,y=36,h=38)=>`<rect x="${x}" y="${y}" width="5" height="${h}" fill="#4b5563" opacity=".45"/>`;
const WIN=(x)=>`<rect x="${x}" y="50" width="7" height="10" rx="1.5" fill="#fff" stroke="#374151" stroke-width=".7"/>`;
const THR=(x0,x1,y=43,h=24)=>{let o="";for(let x=x0;x<x1;x+=5)o+=`<path d="M${x} ${y}l4 ${h}" stroke="#7a5d0a" stroke-width="1"/>`;return o;};
const LBL=(x,t)=>`<text x="${x}" y="100" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="600" fill="#6b7280">${t}</text>`;
const FIG=(svg,t,d)=>`<figure${CK[t]?` data-coupe="${CK[t]}" tabindex="0" role="button" aria-label="Voir en coupe : ${t}"`:""}><svg viewBox="0 0 200 110" role="img" aria-label="${t}">${svg}${svg.includes("<!--2T-->")?TWO:""}</svg><figcaption><b>${t}</b>${d}${CK[t]?`<span class="cpgo">▶ Voir comment ça tient</span>`:""}</figcaption></figure>`;
/* ======================= COUPES ANIMÉES DES RACCORDS ======================= */
const COUPES={"cmp": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Coupe animée d'un raccord à compression\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><defs><g id=\"cpA\"><rect x=\"30\" y=\"86\" width=\"232\" height=\"14\" fill=\"url(#gCu)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><path d=\"M226 52 L400 52 L400 92 L268 92 L268 86 L246 86 L226 70 Z\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><path d=\"M230 52l3 -5M236 52l3 -5M242 52l3 -5M248 52l3 -5M254 52l3 -5\" stroke=\"#5b4708\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-26 0;-26 0;0 0;0 0;-26 0\" keyTimes=\"0;0.12;0.55;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M168 34 L266 34 L266 47 L218 47 L218 70 L210 84 L168 84 Z\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><path d=\"M168 34v50M190 34v50\" stroke=\"#8a6d12\" stroke-width=\".7\" opacity=\".6\"/></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-14 0;-14 0;-14 0;0 0;0 0;-14 0\" keyTimes=\"0;0.12;0.3;0.55;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M212 86 L220 71 L238 71 L246 86 Z\" fill=\"#e0b84a\" stroke=\"#5b4708\"><animate attributeName=\"d\" values=\"M212 86 L220 71 L238 71 L246 86 Z;M212 86 L220 71 L238 71 L246 86 Z;M212 89 L220 73 L238 73 L246 89 Z;M212 89 L220 73 L238 73 L246 89 Z;M212 86 L220 71 L238 71 L246 86 Z\" keyTimes=\"0;0.52;0.6;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path></g></g></defs><use href=\"#cpA\"/><use href=\"#cpA\" transform=\"matrix(1 0 0 -1 0 200)\"/><line x1=\"20\" y1=\"100\" x2=\"410\" y2=\"100\" stroke=\"#9ca3af\" stroke-dasharray=\"6 4\" stroke-width=\".8\"/><rect x=\"262\" y=\"86\" width=\"6\" height=\"28\" fill=\"#111827\" opacity=\".25\"/><g opacity=\"0\"><animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.55;0.6;0.9;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M229 56v22M229 144v-22\" stroke=\"#dc2626\" stroke-width=\"2.5\"/><path d=\"M229 85l-5 -8h10zM229 115l-5 8h10z\" fill=\"#dc2626\"/><text x=\"239\" y=\"62\" font-size=\"11\" font-weight=\"700\" fill=\"#dc2626\">serrage</text></g><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"60\" y=\"80\" fill=\"#374151\">tube</text><text x=\"290\" y=\"44\" fill=\"#8a6d12\">corps (cône à l'entrée)</text><text x=\"150\" y=\"26\" fill=\"#8a6d12\">écrou</text><text x=\"196\" y=\"162\" fill=\"#a16207\">olive</text><path d=\"M200 152L226 116\" stroke=\"#a16207\" stroke-width=\"1\"/><text x=\"276\" y=\"132\" fill=\"#374151\">butée</text><path d=\"M280 122L267 112\" stroke=\"#374151\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. On visse l'écrou : il avance et pousse l'olive.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.55;0.56;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. Coincée dans le cône, l'olive serre le tube : bloqué et étanche.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.55;0.56;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"218\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Démontable : il doit rester accessible. Olive neuve si on refait le raccord.</text></svg>", "inst": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Coupe animée d'un raccord instantané\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><defs><g id=\"cpB\"><path d=\"M214 50 L400 50 L400 92 L304 92 L304 86 L246 86 L246 70 L226 70 L226 50 Z\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><rect x=\"196\" y=\"60\" width=\"32\" height=\"25\" rx=\"3\" fill=\"url(#gBl)\" stroke=\"#1e3a8a\"/><path d=\"M246 70 L256 70 L256 74 L250 86 L246 86 Z\" fill=\"url(#gSt)\" stroke=\"#475569\"/><circle cx=\"280\" cy=\"81\" r=\"5\" fill=\"#111827\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-80 0;-80 0;0 0;0 0;-80 0\" keyTimes=\"0;0.1;0.45;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><rect x=\"30\" y=\"86\" width=\"274\" height=\"14\" fill=\"url(#gWh)\" stroke=\"#6b7280\" stroke-width=\".6\"/></g></g></defs><use href=\"#cpB\"/><use href=\"#cpB\" transform=\"matrix(1 0 0 -1 0 200)\"/><line x1=\"20\" y1=\"100\" x2=\"410\" y2=\"100\" stroke=\"#9ca3af\" stroke-dasharray=\"6 4\" stroke-width=\".8\"/><rect x=\"304\" y=\"86\" width=\"6\" height=\"28\" fill=\"#111827\" opacity=\".25\"/><g opacity=\"0\"><animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.5;0.55;0.9;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M252 56v22M252 144v-22\" stroke=\"#dc2626\" stroke-width=\"2.5\"/><path d=\"M252 85l-5 -8h10zM252 115l-5 8h10z\" fill=\"#dc2626\"/><text x=\"262\" y=\"62\" font-size=\"11\" font-weight=\"700\" fill=\"#dc2626\">griffes</text></g><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"60\" y=\"80\" fill=\"#374151\">tube</text><text x=\"320\" y=\"42\" fill=\"#8a6d12\">corps</text><text x=\"160\" y=\"40\" fill=\"#1d4ed8\">bague de déverrouillage</text><path d=\"M164 44L210 58\" stroke=\"#1d4ed8\" stroke-width=\"1\"/><text x=\"262\" y=\"160\" fill=\"#111827\">joint torique</text><path d=\"M266 150L280 120\" stroke=\"#111827\" stroke-width=\"1\"/><text x=\"316\" y=\"132\" fill=\"#374151\">butée</text><path d=\"M320 122L306 112\" stroke=\"#374151\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. On enfonce le tube jusqu'à la butée, sans outil.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.5;0.51;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. Les griffes le retiennent, le joint torique fait l'étanchéité.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.5;0.51;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"218\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Pour démonter : appuyer sur la bague bleue et tirer le tube.</text></svg>", "sert": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Coupe animée d'un raccord à sertir\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><defs><g id=\"cpC\"><path d=\"M296 54 L400 54 L400 100 L300 100 L300 96 L296 96 Z\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><rect x=\"214\" y=\"88\" width=\"86\" height=\"12\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><circle cx=\"242\" cy=\"88\" r=\"3.2\" fill=\"#111827\"/><circle cx=\"274\" cy=\"88\" r=\"3.2\" fill=\"#111827\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-90 0;-90 0;0 0;0 0;-90 0\" keyTimes=\"0;0.08;0.35;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M30 76 L296 76 L296 88 L30 88 Z\" fill=\"url(#gWh)\" stroke=\"#6b7280\" stroke-width=\".6\"><animate attributeName=\"d\" values=\"M30 76 L296 76 L296 88 L30 88 Z;M30 76 L296 76 L296 88 L30 88 Z;M30 76 L240 76 L246 80 L262 80 L268 76 L274 76 L280 80 L292 80 L296 76 L296 88 L30 88 Z;M30 76 L240 76 L246 80 L262 80 L268 76 L274 76 L280 80 L292 80 L296 76 L296 88 L30 88 Z;M30 76 L296 76 L296 88 L30 88 Z\" keyTimes=\"0;0.5;0.62;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><path d=\"M30 82 L296 82\" stroke=\"#9ca3af\" stroke-width=\"1.2\"/></g><path d=\"M222 64 L298 64 L298 76 L222 76 Z\" fill=\"url(#gSt)\" stroke=\"#475569\"><animate attributeName=\"d\" values=\"M222 64 L298 64 L298 76 L222 76 Z;M222 64 L298 64 L298 76 L222 76 Z;M222 64 L240 64 L246 69 L262 69 L268 64 L274 64 L280 69 L292 69 L298 64 L298 76 L292 79 L280 79 L274 76 L268 76 L262 79 L246 79 L240 76 L222 76 Z;M222 64 L240 64 L246 69 L262 69 L268 64 L274 64 L280 69 L292 69 L298 64 L298 76 L292 79 L280 79 L274 76 L268 76 L262 79 L246 79 L240 76 L222 76 Z;M222 64 L298 64 L298 76 L222 76 Z\" keyTimes=\"0;0.5;0.62;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><rect x=\"232\" y=\"68\" width=\"7\" height=\"6\" rx=\"1\" fill=\"#fff\" stroke=\"#475569\" stroke-width=\".6\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 -26;0 -26;0 -26;0 0;0 0;0 -26;0 -26\" keyTimes=\"0;0.35;0.4;0.6;0.7;0.82;1\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M226 30 L296 30 L296 58 L292 64 L280 64 L274 58 L268 58 L262 64 L246 64 L240 58 L226 58 Z\" fill=\"#374151\" stroke=\"#111827\"/></g></g></defs><use href=\"#cpC\"/><use href=\"#cpC\" transform=\"matrix(1 0 0 -1 0 200)\"/><line x1=\"20\" y1=\"100\" x2=\"410\" y2=\"100\" stroke=\"#9ca3af\" stroke-dasharray=\"6 4\" stroke-width=\".8\"/><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"50\" y=\"70\" fill=\"#374151\">tube multicouche</text><text x=\"318\" y=\"46\" fill=\"#8a6d12\">corps du raccord</text><text x=\"30\" y=\"36\" fill=\"#111827\">mâchoire de la sertisseuse</text><text x=\"60\" y=\"150\" fill=\"#475569\">douille inox (fenêtre de contrôle)</text><path d=\"M64 140L232 128\" stroke=\"#475569\" stroke-width=\"1\"/><text x=\"300\" y=\"176\" fill=\"#8a6d12\">insert + joints toriques</text><path d=\"M304 166L274 114\" stroke=\"#8a6d12\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. Le tube est enfoncé sur l'insert, sous la douille inox.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.38;0.39;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. La mâchoire écrase la douille : tube pincé sur les joints.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.38;0.39;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"218\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Définitif. Mâchoire du profil prévu par le fabricant (TH, U, B…).</text></svg>", "gli": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Coupe animée d'un raccord à glissement\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><defs><g id=\"cpD\"><path d=\"M296 56 L400 56 L400 100 L300 100 L300 96 L296 96 Z\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><path d=\"M226 96 L226 88 L236 86 L246 88 L256 86 L266 88 L276 86 L286 88 L296 86 L300 86 L300 100 L226 100 Z\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-80 0;-80 0;-80 0;0 0;0 0;-80 0\" keyTimes=\"0;0.12;0.28;0.45;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M30 80 L300 80 L300 90 L30 90 Z\" fill=\"url(#gWh)\" stroke=\"#6b7280\" stroke-width=\".6\"><animate attributeName=\"d\" values=\"M30 80 L300 80 L300 90 L30 90 Z;M30 80 L300 80 L300 90 L30 90 Z;M30 80 L190 80 L206 72 L300 72 L300 82 L206 82 L190 90 L30 90 Z;M30 80 L190 80 L206 72 L300 72 L300 82 L206 82 L190 90 L30 90 Z;M30 80 L190 80 L196 76 L300 76 L300 86 L196 86 L190 90 L30 90 Z;M30 80 L190 80 L196 76 L300 76 L300 86 L196 86 L190 90 L30 90 Z;M30 80 L300 80 L300 90 L30 90 Z\" keyTimes=\"0;0.1;0.2;0.45;0.55;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path></g><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-150 0;-150 0;-150 0;0 0;0 0;-150 0\" keyTimes=\"0;0.55;0.6;0.8;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><rect x=\"226\" y=\"62\" width=\"70\" height=\"14\" rx=\"2\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><path d=\"M240 62v14M282 62v14\" stroke=\"#8a6d12\" opacity=\".6\"/></g></g></defs><use href=\"#cpD\"/><use href=\"#cpD\" transform=\"matrix(1 0 0 -1 0 200)\"/><line x1=\"20\" y1=\"100\" x2=\"410\" y2=\"100\" stroke=\"#9ca3af\" stroke-dasharray=\"6 4\" stroke-width=\".8\"/><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"50\" y=\"70\" fill=\"#374151\">tube PER</text><text x=\"318\" y=\"46\" fill=\"#8a6d12\">corps</text><text x=\"232\" y=\"176\" fill=\"#8a6d12\">embout cannelé</text><path d=\"M236 166L250 112\" stroke=\"#8a6d12\" stroke-width=\"1\"/><text x=\"120\" y=\"40\" fill=\"#8a6d12\">bague laiton</text><path d=\"M124 44L150 62\" stroke=\"#8a6d12\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. On évase le tube à la pince et on l'enfonce sur l'embout.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.5;0.51;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. Le PER se resserre sur l'embout, puis la bague glisse dessus.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.5;0.51;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"218\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Définitif. Le PER « à mémoire de forme » reprend son diamètre en serrant.</text></svg>", "bra": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Coupe animée d'un raccord à braser\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><defs><g id=\"cpE\"><rect x=\"30\" y=\"88\" width=\"270\" height=\"12\" fill=\"url(#gCu)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><path d=\"M226 70 L400 70 L400 88 L304 88 L304 84 L226 84 Z\" fill=\"url(#gCu)\" stroke=\"#7a3a12\"/><rect x=\"228\" y=\"84\" width=\"0\" height=\"4\" fill=\"#d1d5db\" stroke=\"#9ca3af\" stroke-width=\".4\"><animate attributeName=\"width\" values=\"0;0;76;76;0\" keyTimes=\"0;0.4;0.7;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/></rect></g></defs><use href=\"#cpE\"/><use href=\"#cpE\" transform=\"matrix(1 0 0 -1 0 200)\"/><line x1=\"20\" y1=\"100\" x2=\"410\" y2=\"100\" stroke=\"#9ca3af\" stroke-dasharray=\"6 4\" stroke-width=\".8\"/><g opacity=\"0\"><animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.08;0.12;0.68;0.72;1\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M150 20 L206 52 L196 58 Z\" fill=\"#f97316\" opacity=\".85\"/><path d=\"M160 26 L204 52 L198 55 Z\" fill=\"#2563eb\" opacity=\".9\"/><rect x=\"120\" y=\"10\" width=\"40\" height=\"12\" rx=\"3\" fill=\"#6b7280\" transform=\"rotate(30 140 16)\"/></g><rect x=\"304\" y=\"88\" width=\"6\" height=\"24\" fill=\"#111827\" opacity=\".25\"/><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"50\" y=\"80\" fill=\"#374151\">tube cuivre</text><text x=\"318\" y=\"62\" fill=\"#7a3a12\">manchon cuivre</text><text x=\"228\" y=\"160\" fill=\"#4b5563\">jeu rempli de brasure</text><path d=\"M232 150L250 114\" stroke=\"#4b5563\" stroke-width=\"1\"/><text x=\"80\" y=\"30\" fill=\"#c2410c\">chalumeau</text></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#c2410c\" opacity=\"0\">1. On chauffe le raccord et le tube au chalumeau.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.4;0.41;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">2. Le métal d'apport fond et file dans le jeu par capillarité.<animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.4;0.41;0.72;0.73;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">3. En refroidissant, il soude tube et raccord : étanche et définitif.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.72;0.73;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"218\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Brasure forte obligatoire en gaz. Décapant, jeu faible, tube propre.</text></svg>", "col": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Coupe animée d'un raccord à coller\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><defs><g id=\"cpF\"><path d=\"M220 66 L400 66 L400 92 L304 92 L304 86 L220 86 Z\" fill=\"url(#gPv)\" stroke=\"#374151\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"-90 0;-90 0;-90 0;0 0;0 0;-90 0\" keyTimes=\"0;0.1;0.4;0.62;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><rect x=\"30\" y=\"86\" width=\"274\" height=\"12\" fill=\"url(#gPv)\" stroke=\"#374151\" stroke-width=\".6\"/><rect x=\"222\" y=\"84\" width=\"82\" height=\"3\" fill=\"#16a34a\" opacity=\"0\"><animate attributeName=\"opacity\" values=\"0;0;1;1;0\" keyTimes=\"0;0.15;0.25;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/></rect></g></g></defs><use href=\"#cpF\"/><use href=\"#cpF\" transform=\"matrix(1 0 0 -1 0 200)\"/><line x1=\"20\" y1=\"100\" x2=\"410\" y2=\"100\" stroke=\"#9ca3af\" stroke-dasharray=\"6 4\" stroke-width=\".8\"/><rect x=\"304\" y=\"86\" width=\"6\" height=\"28\" fill=\"#111827\" opacity=\".25\"/><g opacity=\"0\"><animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.62;0.66;0.9;0.92;1\" dur=\"6s\" repeatCount=\"indefinite\"/><path d=\"M262 56v22M262 144v-22\" stroke=\"#dc2626\" stroke-width=\"2.5\"/><path d=\"M262 85l-5 -8h10zM262 115l-5 8h10z\" fill=\"#dc2626\"/><text x=\"272\" y=\"62\" font-size=\"11\" font-weight=\"700\" fill=\"#dc2626\">soudure à froid</text></g><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"50\" y=\"78\" fill=\"#374151\">tube PVC</text><text x=\"318\" y=\"44\" fill=\"#374151\">manchon (tulipe)</text><text x=\"150\" y=\"150\" fill=\"#16a34a\">décapant + colle</text><path d=\"M154 140L200 116\" stroke=\"#16a34a\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#16a34a\" opacity=\"0\">1. On décape puis on encolle le tube et la tulipe.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.4;0.41;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">2. On emboîte d'un coup jusqu'à la butée, sans tourner.<animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.4;0.41;0.64;0.65;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"198\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">3. La colle soude chimiquement le PVC : étanche et définitif.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.64;0.65;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"218\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Respecter le temps de séchage avant de mettre en eau.</text></svg>"};
const COUPE_NOMS=[["cmp", "Compression"], ["inst", "Instantané"], ["sert", "À sertir"], ["gli", "À glissement"], ["bra", "À braser"], ["col", "À coller (PVC)"]];
const CK={"Raccord à compression":"cmp","Raccord instantané":"inst","Raccord à sertir (multicouche)":"sert","Raccord à glissement":"gli","Raccord à braser":"bra","Raccord à coller (PVC)":"col"};
const COUPE_VIEW=()=>`<h3>Comment ça tient ? Clique sur un raccord</h3><style>.cpbtns{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.cpbtns button{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;color:#334155}.cpbtns button.on{background:#0277bd;border-color:#0277bd;color:#fff}figure[data-coupe]{cursor:pointer;transition:box-shadow .15s}figure[data-coupe]:hover,figure[data-coupe].on{box-shadow:0 0 0 2px #0277bd;border-radius:10px}.cpgo{display:block;margin-top:4px;color:#0277bd;font-weight:600;font-size:12px}</style><div class="cpbtns" role="group" aria-label="Choisir le raccord">${COUPE_NOMS.map(([k,n],i)=>`<button type="button" data-coupe="${k}" class="${i?"":"on"}" aria-pressed="${!i}">${n}</button>`).join("")}</div><div id="coupebox" aria-live="polite">${COUPES.cmp}</div>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-coupe]");if(!b)return;const box=document.getElementById("coupebox");if(!box)return;const k=b.dataset.coupe;box.innerHTML=COUPES[k];document.querySelectorAll("[data-coupe]").forEach(x=>{const on=x.dataset.coupe===k;x.classList.toggle("on",on);if(x.tagName==="BUTTON")x.setAttribute("aria-pressed",on);});if(b.tagName==="FIGURE")box.scrollIntoView({behavior:"smooth",block:"center"});});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("figure[data-coupe]")){e.preventDefault();e.target.click();}});
const RACC_GAL=`<h3>À quoi ressemblent-ils ?</h3><div class="gal">
${FIG(TU(0,200,"gCu")+BX(82,36,38,34)+NUT(52)+NUT(118)+LBL(67,"écrou")+LBL(100,"corps")+LBL(133,"écrou"),"Raccord à compression","Corps en laiton et deux écrous six pans ; une olive (bague) cachée sous chaque écrou serre le tube.")}
${FIG(TU(0,200,"gWh")+BX(72,56,40,30)+BX(58,16,36,38,"gBl",4)+BX(126,16,36,38,"gBl",4)+LBL(66,"bague")+LBL(134,"bague"),"Raccord instantané","On enfonce le tube jusqu'à la butée ; on appuie sur la bague de couleur pour le déverrouiller.")}
${FIG(TU(0,200,"gWh")+BX(90,20,40,30)+BX(50,42,36,38,"gSt",3)+BX(108,42,36,38,"gSt",3)+GRV(66)+GRV(78)+GRV(117)+GRV(129)+WIN(53)+WIN(140)+LBL(71,"douille inox")+LBL(129,"fenêtre"),"Raccord à sertir (multicouche)","Douilles inox avec fenêtre de contrôle ; après sertissage, les empreintes de la mâchoire sont visibles.")}
${FIG(TU(0,200,"gWh")+BX(88,24,42,26)+BX(56,32,38,34)+`<path d="M60 38v34M82 38v34M118 38v34M140 38v34" stroke="#8a6d12" stroke-width=".7" opacity=".6"/>`+BX(112,32,38,34)+LBL(72,"bague")+LBL(100,"corps")+LBL(128,"bague"),"Raccord à glissement","Le PER est évasé sur l'embout cannelé, puis la bague laiton est glissée par-dessus à la pince.")}
${FIG(TU(0,200,"gCu")+BX(68,64,41,28,"gCu",3)+`<rect x="66" y="40" width="4" height="30" rx="1" fill="#e5e7eb" stroke="#9ca3af" stroke-width=".6"/><rect x="130" y="40" width="4" height="30" rx="1" fill="#e5e7eb" stroke="#9ca3af" stroke-width=".6"/>`+LBL(100,"manchon cuivre")+LBL(68,"brasure"),"Raccord à braser","Manchon, coude ou té en cuivre ; l'alliage fondu forme un fin cordon argenté à l'entrée.")}
${FIG(TU(0,200,"gPv",42,26)+BX(62,76,34,42,"gPv",4)+`<rect x="58" y="40" width="4" height="30" fill="#374151" opacity=".35"/><rect x="138" y="40" width="4" height="30" fill="#374151" opacity=".35"/>`+LBL(100,"manchon PVC"),"Raccord à coller (PVC)","Manchon, coude ou té gris ; le tube s'emboîte dans la tulipe après décapant et colle.")}
</div>${COUPE_VIEW()}
<figure hidden class="coupe" style="margin:8px 0 6px"><svg viewBox="0 0 420 230" role="img" aria-label="Animation en coupe : l'écrou pousse l'olive dans le cône du corps, l'olive serre le tube" style="width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif">
<defs><g id="cpHalf">
 <rect x="30" y="86" width="232" height="14" fill="url(#gCu)" stroke="#7a3a12" stroke-width=".6"/>
 <path d="M226 52 L400 52 L400 92 L268 92 L268 86 L246 86 L226 70 Z" fill="url(#gBr)" stroke="#5b4708" stroke-width="1"/>
 <path d="M230 52l3 -5M236 52l3 -5M242 52l3 -5M248 52l3 -5M254 52l3 -5" stroke="#5b4708" stroke-width="1"/>
 <g><animateTransform attributeName="transform" type="translate" values="-26 0;-26 0;0 0;0 0;-26 0" keyTimes="0;0.12;0.6;0.92;1" dur="7s" repeatCount="indefinite"/>
  <path d="M168 34 L266 34 L266 47 L218 47 L218 70 L210 84 L168 84 Z" fill="url(#gBr)" stroke="#5b4708" stroke-width="1"/>
  <path d="M168 34v50M190 34v50" stroke="#8a6d12" stroke-width=".7" opacity=".6"/>
 </g>
 <g><animateTransform attributeName="transform" type="translate" values="-14 0;-14 0;-14 0;0 0;0 0;-14 0" keyTimes="0;0.12;0.3;0.6;0.92;1" dur="7s" repeatCount="indefinite"/>
  <path d="M212 86 L220 71 L238 71 L246 86 Z" fill="#e0b84a" stroke="#5b4708" stroke-width="1.1">
   <animate attributeName="d" values="M212 86 L220 71 L238 71 L246 86 Z;M212 86 L220 71 L238 71 L246 86 Z;M212 89 L220 73 L238 73 L246 89 Z;M212 89 L220 73 L238 73 L246 89 Z;M212 86 L220 71 L238 71 L246 86 Z" keyTimes="0;0.55;0.62;0.92;1" dur="7s" repeatCount="indefinite"/></path>
 </g>
</g></defs>
<use href="#cpHalf"/>
<use href="#cpHalf" transform="matrix(1 0 0 -1 0 200)"/>
<line x1="20" y1="100" x2="410" y2="100" stroke="#9ca3af" stroke-dasharray="6 4" stroke-width=".8"/>
<rect x="262" y="86" width="6" height="28" fill="#111827" opacity=".25"/>
<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.6;0.64;0.9;0.92;1" dur="7s" repeatCount="indefinite"/><path d="M229 58v20M229 142v-20" stroke="#dc2626" stroke-width="2.5"/><path d="M229 85l-5 -8h10zM229 115l-5 8h10z" fill="#dc2626"/><text x="240" y="66" font-size="11" font-weight="700" fill="#dc2626">serrage</text></g>
<g font-size="11" font-weight="600" fill="#374151">
 <text x="60" y="80">tube</text><text x="290" y="44" fill="#8a6d12">corps (cône à l'entrée)</text>
 <text x="150" y="26" fill="#8a6d12">écrou</text>
 <text x="196" y="160" fill="#a16207">olive</text><path d="M214 152l12 -36" stroke="#a16207" stroke-width="1"/>
 <text x="276" y="130">butée</text><path d="M275 126l-8 -14" stroke="#374151" stroke-width="1"/>
</g>
<g font-size="12.5" font-weight="600">
 <text x="210" y="196" text-anchor="middle" fill="#0277bd">1. On visse l'écrou : il avance et pousse l'olive.
  <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.6;0.62;0.92;1" dur="7s" repeatCount="indefinite"/></text>
 <text x="210" y="196" text-anchor="middle" fill="#dc2626" opacity="0">2. Coincée dans le cône, l'olive serre le tube : bloqué et étanche.
  <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.6;0.62;0.92;1" dur="7s" repeatCount="indefinite"/></text>
 <text x="210" y="216" text-anchor="middle" fill="#6b7280" font-size="10.5" font-weight="500">Coupe d'un côté du raccord : l'autre côté est identique.</text>
</g>
</svg><figcaption style="font-size:13.5px;color:#4b5563;margin-top:6px"><b>Ce qui tient le tube, c'est l'olive</b> : une bague en laiton enfilée sur le tube. En vissant, l'écrou la pousse dans le cône du corps ; le cône la referme sur le tube comme un collier, qui ne peut plus ressortir, et le contact métal contre métal fait l'étanchéité. Pas de filasse ni de téflon : ce n'est pas le filetage qui étanche. Sur PER ou multicouche, un <b>insert</b> glissé dans le tube l'empêche de s'écraser sous l'olive.</figcaption></figure>
<p class="lead" style="font-size:14px"><b>Comment ça s'assemble :</b> un raccord relie <b>deux tubes distincts</b>. Chaque tube s'emboîte d'un côté du raccord jusqu'à la <b>butée</b> centrale (traits pointillés) ; ils ne se touchent pas et ne passent pas l'un dans l'autre. Sur ces raccords droits, les <b>deux tubes ont le même diamètre</b> (ex. 14 et 14) ; pour deux diamètres différents, on prend un <b>raccord réduit</b> (ex. 16 × 14), et pour deux matériaux différents, une <b>passerelle</b>. Ces raccords n'ont <b>pas de sens de montage</b> : la flèche montre seulement le passage de l'eau du tube 1 vers le tube 2. Seuls les organes comme le clapet anti-retour ou le réducteur ont un sens, indiqué par une flèche sur le corps.</p><p class="src">Illustrations schématiques vues de côté : la forme et les couleurs varient selon les marques.</p>`;
const PASS_GAL=`<div class="gal">
${FIG(TU(0,100,"gCu")+TU(100,100,"gWh")+NUT(46)+BX(76,24,40,30)+BX(100,42,36,38,"gSt",3)+GRV(115)+GRV(127)+WIN(136)+LBL(40,"côté cuivre")+LBL(150,"côté PER / multicouche"),"Passerelle cuivre → PER","Compression côté cuivre, sertissage côté PER : deux diamètres à donner.")}
${FIG(TU(0,70,"gWh")+BX(20,44,36,38,"gSt",3)+GRV(34)+GRV(46)+NUT(62,30,30,50)+BX(92,48,43,24)+THR(94,138)+LBL(42,"à sertir")+LBL(116,"filetage mâle"),"Multicouche → filetage mâle","Pour visser sur une vanne, une nourrice ou un robinet (ex. 16 × 15×21).")}
${FIG(TU(0,70,"gWh")+BX(20,44,36,38,"gSt",3)+GRV(34)+GRV(46)+NUT(62,56,30,50)+`<rect x="112" y="40" width="6" height="30" fill="#5b4708" opacity=".5"/>`+LBL(42,"à sertir")+LBL(90,"filetage femelle"),"Multicouche → filetage femelle","Le filetage est à l'intérieur : on y visse un embout mâle (flexible, mamelon).")}
</div>`;


return {RACC_GAL,PASS_GAL,SCH_ALIM,SCH_EVAC};
})();
const VAN=(()=>{
/* ======================= VANNES ET ROBINETTERIE : COUPES ANIMÉES ======================= */
const VANNES={"v14": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Coupe animée d'une vanne quart de tour\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><rect x=\"20\" y=\"96\" width=\"130\" height=\"28\" fill=\"url(#gBr)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><rect x=\"270\" y=\"96\" width=\"130\" height=\"28\" fill=\"url(#gBr)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><rect x=\"140\" y=\"70\" width=\"140\" height=\"80\" rx=\"10\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><rect x=\"150\" y=\"96\" width=\"120\" height=\"28\" fill=\"#e0f2fe\"/><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"0 210 110;0 210 110;90 210 110;90 210 110;0 210 110;0 210 110\" keyTimes=\"0;0.3;0.45;0.75;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/><circle cx=\"210\" cy=\"110\" r=\"34\" fill=\"url(#gSt)\" stroke=\"#475569\"/><rect x=\"176\" y=\"98\" width=\"68\" height=\"24\" fill=\"#e0f2fe\" stroke=\"#475569\" stroke-width=\".8\"/></g><rect x=\"204\" y=\"40\" width=\"12\" height=\"32\" fill=\"#9ca3af\" stroke=\"#4b5563\"/><g transform=\"translate(210 0)\"><g><animateTransform attributeName=\"transform\" type=\"scale\" values=\"1 1;1 1;0.18 1;0.18 1;1 1;1 1\" keyTimes=\"0;0.3;0.45;0.75;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/><rect x=\"-90\" y=\"30\" width=\"110\" height=\"14\" rx=\"6\" fill=\"#dc2626\" stroke=\"#7f1d1d\"/></g></g><path d=\"M24 110H146\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"8 10\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"36\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;0;0;1;1\" keyTimes=\"0;0.3;0.45;0.75;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><path d=\"M276 110H398\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"8 10\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"36\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;0;0;1;1\" keyTimes=\"0;0.3;0.45;0.75;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"30\" y=\"88\" fill=\"#374151\">arrivée</text><text x=\"330\" y=\"88\" fill=\"#374151\">vers l'appareil</text><text x=\"300\" y=\"62\" fill=\"#8a6d12\">corps laiton</text><text x=\"40\" y=\"30\" fill=\"#b91c1c\">poignée</text><text x=\"250\" y=\"170\" fill=\"#475569\">sphère percée</text><path d=\"M254 160L224 140\" stroke=\"#475569\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. Poignée dans l'axe du tuyau : la sphère laisse passer l'eau.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.3;0.31;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. Un quart de tour : la sphère pivote et ferme le passage.<animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.3;0.31;0.9;0.91;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">3. Retour dans l'axe : on rouvre.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.9;0.91;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"222\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Passage intégral : aucune perte de débit. À manœuvrer 1 à 2 fois par an.</text></svg>", "arret": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Coupe animée d'un robinet d'arrêt à clapet\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><rect x=\"20\" y=\"120\" width=\"140\" height=\"24\" fill=\"url(#gBr)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><rect x=\"280\" y=\"96\" width=\"120\" height=\"24\" fill=\"url(#gBr)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><path d=\"M150 90 H290 V150 H150 Z\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><path d=\"M160 120 H215 V108 H230 V96 H280 V120 H232 V132 H160 Z\" fill=\"#e0f2fe\"/><rect x=\"214\" y=\"104\" width=\"18\" height=\"6\" fill=\"#5b4708\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 0;0 0;0 18;0 18;0 0;0 0\" keyTimes=\"0;0.3;0.5;0.8;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/><rect x=\"217\" y=\"40\" width=\"12\" height=\"58\" fill=\"#9ca3af\" stroke=\"#4b5563\"/><rect x=\"212\" y=\"94\" width=\"22\" height=\"8\" rx=\"2\" fill=\"#111827\"/></g><rect x=\"196\" y=\"72\" width=\"54\" height=\"20\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 0;0 0;0 18;0 18;0 0;0 0\" keyTimes=\"0;0.3;0.5;0.8;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/><rect x=\"190\" y=\"30\" width=\"66\" height=\"12\" rx=\"5\" fill=\"#2563eb\" stroke=\"#1e3a8a\"/></g><path d=\"M24 132H200\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"8 10\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"36\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;0;0;1;1\" keyTimes=\"0;0.3;0.5;0.8;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><path d=\"M232 108H398\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"8 10\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"36\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;0;0;1;1\" keyTimes=\"0;0.3;0.5;0.8;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"30\" y=\"112\" fill=\"#374151\">arrivée</text><text x=\"320\" y=\"88\" fill=\"#374151\">vers l'appareil</text><text x=\"270\" y=\"40\" fill=\"#1d4ed8\">tête à volant</text><text x=\"250\" y=\"175\" fill=\"#111827\">clapet + siège</text><path d=\"M254 165L222 112\" stroke=\"#111827\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. Ouvert : le clapet est levé, l'eau passe par le siège.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.3;0.31;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. On tourne : la tige descend, le clapet ferme le siège.<animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.3;0.31;0.95;0.96;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">3. On rouvre.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.95;0.96;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"222\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Un robinet d'arrêt devant chaque appareil (WC, lavabo, lave-linge).</text></svg>", "nourrice": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Animation d'une nourrice de distribution\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><rect x=\"20\" y=\"96\" width=\"60\" height=\"24\" fill=\"url(#gBr)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><rect x=\"80\" y=\"90\" width=\"300\" height=\"36\" rx=\"8\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><path d=\"M24 108H370\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"8 10\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"36\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;1;1;1;1\" keyTimes=\"0;0.45;0.5;0.85;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><rect x=\"112\" y=\"126\" width=\"16\" height=\"40\" fill=\"url(#gWh)\" stroke=\"#6b7280\" stroke-width=\".6\"/><rect x=\"106\" y=\"130\" width=\"28\" height=\"10\" rx=\"3\" fill=\"#2563eb\"/><path d=\"M120 142V178\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"6 8\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"28\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;1;1;1;1\" keyTimes=\"0;0.45;0.5;0.85;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><rect x=\"172\" y=\"126\" width=\"16\" height=\"40\" fill=\"url(#gWh)\" stroke=\"#6b7280\" stroke-width=\".6\"/><rect x=\"166\" y=\"130\" width=\"28\" height=\"10\" rx=\"3\" fill=\"#2563eb\"/><path d=\"M180 142V178\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"6 8\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"28\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;1;1;1;1\" keyTimes=\"0;0.45;0.5;0.85;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><rect x=\"232\" y=\"126\" width=\"16\" height=\"40\" fill=\"url(#gWh)\" stroke=\"#6b7280\" stroke-width=\".6\"/><rect x=\"226\" y=\"130\" width=\"28\" height=\"10\" rx=\"3\" fill=\"#2563eb\"/><path d=\"M240 142V178\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"6 8\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"28\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;0;0;1;1\" keyTimes=\"0;0.45;0.5;0.85;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><g opacity=\"0\"><animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.45;0.5;0.85;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/><rect x=\"226\" y=\"130\" width=\"28\" height=\"10\" rx=\"3\" fill=\"#dc2626\"/></g><rect x=\"292\" y=\"126\" width=\"16\" height=\"40\" fill=\"url(#gWh)\" stroke=\"#6b7280\" stroke-width=\".6\"/><rect x=\"286\" y=\"130\" width=\"28\" height=\"10\" rx=\"3\" fill=\"#2563eb\"/><path d=\"M300 142V178\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"6 8\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"28\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;1;1;1;1\" keyTimes=\"0;0.45;0.5;0.85;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><rect x=\"352\" y=\"126\" width=\"16\" height=\"40\" fill=\"url(#gWh)\" stroke=\"#6b7280\" stroke-width=\".6\"/><rect x=\"346\" y=\"130\" width=\"28\" height=\"10\" rx=\"3\" fill=\"#2563eb\"/><path d=\"M360 142V178\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"6 8\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"28\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;1;1;1;1\" keyTimes=\"0;0.45;0.5;0.85;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"30\" y=\"88\" fill=\"#374151\">arrivée générale</text><text x=\"150\" y=\"82\" fill=\"#8a6d12\">nourrice (collecteur)</text><text x=\"300\" y=\"60\" fill=\"#1d4ed8\">1 vanne par départ</text><path d=\"M304 64L300 128\" stroke=\"#1d4ed8\" stroke-width=\"1\"/><text x=\"120\" y=\"192\" text-anchor=\"middle\" font-size=\"10\" fill=\"#374151\">cuisine</text><text x=\"180\" y=\"192\" text-anchor=\"middle\" font-size=\"10\" fill=\"#374151\">lave-linge</text><text x=\"240\" y=\"192\" text-anchor=\"middle\" font-size=\"10\" fill=\"#374151\">SdB</text><text x=\"300\" y=\"192\" text-anchor=\"middle\" font-size=\"10\" fill=\"#374151\">WC</text><text x=\"360\" y=\"192\" text-anchor=\"middle\" font-size=\"10\" fill=\"#374151\">ext.</text></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. L'eau arrive dans la nourrice et repart vers chaque pièce.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.45;0.46;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. On ferme une seule vanne : la salle de bain est coupée, le reste fonctionne.<animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.45;0.46;0.9;0.91;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">3. On rouvre.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.9;0.91;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"222\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Un tube continu par point d'eau : aucun raccord caché dans les murs.</text></svg>", "compteur": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Animation d'un compteur d'eau\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><rect x=\"20\" y=\"98\" width=\"110\" height=\"24\" fill=\"url(#gBr)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><rect x=\"290\" y=\"98\" width=\"110\" height=\"24\" fill=\"url(#gBr)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><circle cx=\"210\" cy=\"110\" r=\"70\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><circle cx=\"210\" cy=\"110\" r=\"52\" fill=\"#e0f2fe\" stroke=\"#475569\"/><g><animateTransform attributeName=\"transform\" type=\"rotate\" from=\"0 210 110\" to=\"360 210 110\" dur=\"1.2s\" repeatCount=\"indefinite\"/><rect x=\"207\" y=\"62\" width=\"6\" height=\"44\" rx=\"2\" fill=\"#1d4ed8\" transform=\"rotate(0 210 110)\"/><rect x=\"207\" y=\"62\" width=\"6\" height=\"44\" rx=\"2\" fill=\"#1d4ed8\" transform=\"rotate(45 210 110)\"/><rect x=\"207\" y=\"62\" width=\"6\" height=\"44\" rx=\"2\" fill=\"#1d4ed8\" transform=\"rotate(90 210 110)\"/><rect x=\"207\" y=\"62\" width=\"6\" height=\"44\" rx=\"2\" fill=\"#1d4ed8\" transform=\"rotate(135 210 110)\"/><rect x=\"207\" y=\"62\" width=\"6\" height=\"44\" rx=\"2\" fill=\"#1d4ed8\" transform=\"rotate(180 210 110)\"/><rect x=\"207\" y=\"62\" width=\"6\" height=\"44\" rx=\"2\" fill=\"#1d4ed8\" transform=\"rotate(225 210 110)\"/><rect x=\"207\" y=\"62\" width=\"6\" height=\"44\" rx=\"2\" fill=\"#1d4ed8\" transform=\"rotate(270 210 110)\"/><rect x=\"207\" y=\"62\" width=\"6\" height=\"44\" rx=\"2\" fill=\"#1d4ed8\" transform=\"rotate(315 210 110)\"/></g><circle cx=\"210\" cy=\"110\" r=\"8\" fill=\"#111827\"/><rect x=\"160\" y=\"18\" width=\"100\" height=\"26\" rx=\"4\" fill=\"#111827\"/><text x=\"210\" y=\"37\" text-anchor=\"middle\" font-family=\"monospace\" font-size=\"16\" fill=\"#a3e635\">0 0 4 7 2<animate attributeName=\"opacity\" values=\"1;0.6;1\" dur=\"1.2s\" repeatCount=\"indefinite\"/></text><path d=\"M24 110H140\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"8 10\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"36\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1\" keyTimes=\"0;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><path d=\"M280 110H398\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"8 10\" stroke-linecap=\"round\"><animate attributeName=\"stroke-dashoffset\" from=\"36\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1\" keyTimes=\"0;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"30\" y=\"90\" fill=\"#374151\">arrivée</text><text x=\"330\" y=\"90\" fill=\"#374151\">départ</text><text x=\"286\" y=\"40\" fill=\"#111827\">totalisateur (m³)</text><path d=\"M290 30L262 30\" stroke=\"#111827\" stroke-width=\"1\"/><text x=\"280\" y=\"175\" fill=\"#1d4ed8\">turbine</text><path d=\"M284 165L250 140\" stroke=\"#1d4ed8\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">L'eau fait tourner la turbine ; chaque tour fait avancer le totalisateur.<animate attributeName=\"opacity\" values=\"1;1\" keyTimes=\"0;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"222\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Divisionnaire : pour suivre une dépendance, l'arrosage ou une location.</text></svg>", "incong": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Coupe animée d'un robinet extérieur incongelable\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><rect x=\"150\" y=\"40\" width=\"70\" height=\"150\" fill=\"#d6d3d1\" stroke=\"#78716c\"/><path d=\"M150 40v150M220 40v150\" stroke=\"#78716c\"/><rect x=\"20\" y=\"40\" width=\"130\" height=\"150\" fill=\"#fef3c7\" opacity=\".5\"/><rect x=\"220\" y=\"40\" width=\"190\" height=\"150\" fill=\"#dbeafe\" opacity=\".5\"/><rect x=\"20\" y=\"98\" width=\"60\" height=\"24\" fill=\"url(#gCu)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><rect x=\"80\" y=\"92\" width=\"290\" height=\"36\" rx=\"6\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><rect x=\"90\" y=\"100\" width=\"270\" height=\"20\" fill=\"#fff\"/><rect x=\"96\" y=\"102\" width=\"268\" height=\"16\" fill=\"#60a5fa\"><animate attributeName=\"width\" values=\"268;268;6;6;268;268\" keyTimes=\"0;0.3;0.45;0.85;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/></rect><g><animateTransform attributeName=\"transform\" type=\"translate\" values=\"0 0;0 0;-22 0;-22 0;0 0;0 0\" keyTimes=\"0;0.3;0.45;0.85;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/><rect x=\"110\" y=\"104\" width=\"250\" height=\"5\" fill=\"#6b7280\"/><rect x=\"104\" y=\"100\" width=\"10\" height=\"20\" rx=\"2\" fill=\"#111827\"/><rect x=\"360\" y=\"98\" width=\"30\" height=\"24\" rx=\"4\" fill=\"#dc2626\"/></g><path d=\"M360 128 v26\" stroke=\"#c9a227\" stroke-width=\"10\"/><path d=\"M360 160 v20\" stroke=\"#1e88e5\" stroke-width=\"4\" stroke-dasharray=\"5 6\"><animate attributeName=\"stroke-dashoffset\" from=\"22\" to=\"0\" dur=\"0.6s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;0.6;0;1;1\" keyTimes=\"0;0.3;0.45;0.85;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"28\" y=\"58\" fill=\"#92400e\">intérieur chauffé</text><text x=\"300\" y=\"58\" fill=\"#1d4ed8\">extérieur (gel)</text><text x=\"160\" y=\"34\" fill=\"#57534e\">mur</text><text x=\"40\" y=\"150\" fill=\"#111827\">clapet de fermeture</text><path d=\"M44 140L106 120\" stroke=\"#111827\" stroke-width=\"1\"/><text x=\"250\" y=\"178\" fill=\"#1d4ed8\">corps qui se vide</text><path d=\"M254 168L250 118\" stroke=\"#1d4ed8\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. Ouvert : l'eau traverse le mur et sort au nez du robinet.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.3;0.31;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. Fermé : le clapet ferme côté chaud, le corps se vide dehors.<animate attributeName=\"opacity\" values=\"0;0;1;1;0;0\" keyTimes=\"0;0.3;0.31;0.95;0.96;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">3. Plus d'eau côté froid : rien ne gèle.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.95;0.96;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"222\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Le pose légèrement en pente vers l'extérieur ; anti-retour sur le nez.</text></svg>", "flotteur": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Animation d'un robinet flotteur\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><rect x=\"90\" y=\"60\" width=\"260\" height=\"130\" rx=\"6\" fill=\"#f8fafc\" stroke=\"#94a3b8\" stroke-width=\"2\"/><rect x=\"92\" y=\"150\" width=\"256\" height=\"38\" fill=\"#93c5fd\"><animate attributeName=\"y\" values=\"150;95;95;95;150\" keyTimes=\"0;0.55;0.65;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/><animate attributeName=\"height\" values=\"38;93;93;93;38\" keyTimes=\"0;0.55;0.65;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></rect><rect x=\"100\" y=\"40\" width=\"20\" height=\"40\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"22 120 82;0 120 82;0 120 82;0 120 82;22 120 82\" keyTimes=\"0;0.55;0.65;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/><rect x=\"118\" y=\"80\" width=\"120\" height=\"5\" fill=\"#475569\"/><ellipse cx=\"248\" cy=\"83\" rx=\"22\" ry=\"14\" fill=\"#e5e7eb\" stroke=\"#475569\"/></g><path d=\"M110 82 V180\" stroke=\"#1e88e5\" stroke-width=\"5\" stroke-dasharray=\"6 7\"><animate attributeName=\"stroke-dashoffset\" from=\"26\" to=\"0\" dur=\"0.6s\" repeatCount=\"indefinite\"/><animate attributeName=\"opacity\" values=\"1;1;0;0;1\" keyTimes=\"0;0.55;0.65;0.9;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"30\" y=\"36\" fill=\"#374151\">arrivée d'eau</text><text x=\"150\" y=\"40\" fill=\"#8a6d12\">robinet flotteur</text><path d=\"M154 44L120 60\" stroke=\"#8a6d12\" stroke-width=\"1\"/><text x=\"280\" y=\"46\" fill=\"#475569\">flotteur</text><path d=\"M284 50L260 72\" stroke=\"#475569\" stroke-width=\"1\"/><text x=\"250\" y=\"180\" fill=\"#1d4ed8\">réservoir</text></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. Le réservoir se remplit : le flotteur monte avec l'eau.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.55;0.56;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. Arrivé en haut, le bras ferme le robinet : l'eau s'arrête.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.55;0.56;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"222\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">Réglage du niveau par le bras ou la vis ; membrane à changer si ça coule en continu.</text></svg>", "thermo": "<svg viewBox=\"0 0 420 230\" role=\"img\" aria-label=\"Animation d'un mitigeur thermostatique\" style=\"width:100%;max-width:760px;height:auto;display:block;background:#fff;border:1px solid #e5e7eb;border-radius:12px;font-family:Inter,sans-serif\"><rect x=\"20\" y=\"70\" width=\"120\" height=\"22\" fill=\"url(#gCu)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><rect x=\"20\" y=\"130\" width=\"120\" height=\"22\" fill=\"url(#gCu)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><rect x=\"140\" y=\"60\" width=\"140\" height=\"102\" rx=\"12\" fill=\"url(#gBr)\" stroke=\"#5b4708\"/><rect x=\"160\" y=\"95\" width=\"100\" height=\"32\" rx=\"6\" fill=\"#e5e7eb\" stroke=\"#6b7280\"/><rect x=\"168\" y=\"101\" width=\"60\" height=\"20\" rx=\"4\" fill=\"#f59e0b\"><animate attributeName=\"width\" values=\"60;60;76;76;60\" keyTimes=\"0;0.45;0.55;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/></rect><rect x=\"280\" y=\"100\" width=\"120\" height=\"22\" fill=\"url(#gCu)\" stroke=\"#7a3a12\" stroke-width=\".6\"/><path d=\"M24 81H136\" stroke=\"#e53935\" stroke-width=\"5\" stroke-dasharray=\"8 9\"><animate attributeName=\"stroke-dashoffset\" from=\"34\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"stroke-width\" values=\"5;5;3;3;5\" keyTimes=\"0;0.45;0.55;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><path d=\"M24 141H136\" stroke=\"#1e88e5\" stroke-width=\"5\" stroke-dasharray=\"8 9\"><animate attributeName=\"stroke-dashoffset\" from=\"34\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/><animate attributeName=\"stroke-width\" values=\"4;4;6;6;4\" keyTimes=\"0;0.45;0.55;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/></path><path d=\"M284 111H398\" stroke=\"#8e24aa\" stroke-width=\"5\" stroke-dasharray=\"8 9\"><animate attributeName=\"stroke-dashoffset\" from=\"34\" to=\"0\" dur=\"0.8s\" repeatCount=\"indefinite\"/></path><g font-size=\"12\" font-weight=\"700\"><text x=\"30\" y=\"62\" fill=\"#e53935\">EC 60 °C<animate attributeName=\"opacity\" values=\"1;1;0;0;1\" keyTimes=\"0;0.45;0.5;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"30\" y=\"62\" fill=\"#b91c1c\" opacity=\"0\">EC 75 °C<animate attributeName=\"opacity\" values=\"0;0;1;1;0\" keyTimes=\"0;0.45;0.5;0.95;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"30\" y=\"172\" fill=\"#1e88e5\">EF 12 °C</text><text x=\"320\" y=\"92\" fill=\"#8e24aa\">Sortie 50 °C</text></g><g font-size=\"11\" font-weight=\"600\" fill=\"#374151\"><text x=\"160\" y=\"52\" fill=\"#8a6d12\">corps du mitigeur</text><text x=\"170\" y=\"186\" fill=\"#b45309\">élément thermostatique (cire)</text><path d=\"M174 176L200 124\" stroke=\"#b45309\" stroke-width=\"1\"/></g><g font-size=\"12.5\" font-weight=\"600\"><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#0277bd\" opacity=\"0\">1. L'élément thermostatique dose l'eau chaude et l'eau froide.<animate attributeName=\"opacity\" values=\"1;1;0;0\" keyTimes=\"0;0.45;0.46;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text><text x=\"210\" y=\"204\" text-anchor=\"middle\" fill=\"#dc2626\" opacity=\"0\">2. L'eau chaude monte à 75 °C : la cire se dilate, moins de chaud, plus de froid.<animate attributeName=\"opacity\" values=\"0;0;1;1\" keyTimes=\"0;0.45;0.46;1\" dur=\"6s\" repeatCount=\"indefinite\"/></text></g><text x=\"210\" y=\"222\" text-anchor=\"middle\" fill=\"#6b7280\" font-size=\"10.5\">La sortie reste à 50 °C : sécurité anti-brûlure en sortie de ballon.</text></svg>"};
const VAN_NOMS=[["v14", "Vanne 1/4 de tour"], ["arret", "Robinet d'arrêt"], ["nourrice", "Nourrice"], ["compteur", "Compteur"], ["incong", "Robinet incongelable"], ["flotteur", "Robinet flotteur"], ["thermo", "Mitigeur thermostatique"]];
const VAN_VIEW=()=>`<h3>Comment ça marche ? Clique sur un produit</h3><style>.cpbtns{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.cpbtns button{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;color:#334155}.cpbtns button.on{background:#0277bd;border-color:#0277bd;color:#fff}tr[data-vanne]{cursor:pointer}tr[data-vanne]:hover,tr[data-vanne].on{background:#e1f5fe}tr[data-vanne] td:first-child{color:#01579b;font-weight:600}</style><div class="cpbtns" role="group" aria-label="Choisir le produit">${VAN_NOMS.map(([k,n],i)=>`<button type="button" data-vanne="${k}" class="${i?"":"on"}" aria-pressed="${!i}">${n}</button>`).join("")}</div><div id="vannebox" aria-live="polite">${VANNES.v14}</div>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-vanne]");if(!b)return;const box=document.getElementById("vannebox");if(!box)return;const k=b.dataset.vanne;box.innerHTML=VANNES[k];document.querySelectorAll("[data-vanne]").forEach(x=>{const on=x.dataset.vanne===k;x.classList.toggle("on",on);if(x.tagName==="BUTTON")x.setAttribute("aria-pressed",on);});if(b.tagName==="TR")box.scrollIntoView({behavior:"smooth",block:"center"});});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("tr[data-vanne]")){e.preventDefault();e.target.click();}});

return {VAN_VIEW};
})();
const SAN_VOL=`<svg class="sch" viewBox="0 0 760 250" role="img" aria-label="Volumes électriques d'une salle de bain vus de côté : volume 0 dans la baignoire, volume 1 au-dessus jusqu'à 2,25 m, volume 2 sur 60 cm autour, puis hors volume">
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
const SAN_EVAC=`<svg class="sch" viewBox="0 0 760 210" role="img" aria-label="Évacuation d'un lavabo : siphon avec garde d'eau, tube en pente vers la chute">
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
const PLV_BY={
 alim:[["Schéma de principe de l'alimentation","Du compteur au chauffe-eau : l'ordre de pose des organes, dans le sens de l'eau.",()=>PLV.SCH_ALIM]],
 evac:[["Schéma de principe de l'évacuation","De l'appareil à l'égout : siphon, branchement en pente, chute et ventilation primaire.",()=>PLV.SCH_EVAC]],
 raccords:[["Les raccords et leur coupe animée","Clique sur un raccord pour voir comment il tient le tube.",()=>PLV.RACC_GAL],["Les passerelles","Pour relier deux matériaux ou un tube à un filetage.",()=>PLV.PASS_GAL]],
 robinet:[["Évacuation d'un lavabo","Siphon avec garde d'eau, puis tube en pente vers la chute.",()=>SAN_EVAC,"Formation sanitaire"]],
 douche:[["Volumes électriques de la salle de bain","Ce qu'on peut installer autour de la douche ou de la baignoire (NF C 15-100, partie 7-701).",()=>SAN_VOL,"Formation sanitaire"],["Principe de l'évacuation","Exemple d'un lavabo, même principe pour la douche : siphon, pente de 1 à 3 cm par mètre, chute ventilée.",()=>SAN_EVAC,"Formation sanitaire"]],
 vannes:[["Vannes et robinetterie en coupe animée","Clique sur un produit pour le voir fonctionner.",()=>VAN.VAN_VIEW()]]
};
function plvCard(cat){
 const L=PLV_BY[cat]; if(!L) return "";
 return `<section class="card plv" aria-label="Visuels et animations"><div class="cardhead"><h2 class="cardtitle">${I("vplay")}Visuels et animations</h2><span class="badge">${esc(L[0][3]||"Formation plomberie")}</span></div>
 ${L.map(([t,d,f])=>`<h3 class="plvh">${esc(t)}</h3><p class="qhint" style="margin:0 0 6px">${esc(d)}</p>${f()}`).join("")}</section>`;
}

/* ----- 3. Glossaire de toutes les formations ----- */
const GL_DOM={"CET":"ccv","ACI":"ccv","COP / SCOP":"ccv","Fil pilote":"ccv","HC / J/N":"ccv","SPEC":"plomb","DTU":"plomb"};
const GLX=[
 {id:"elec",n:"Électricité",src:"Fiche de révision électricité · assistant comptoir",it:[
  ["Disjoncteur divisionnaire","Protège les câbles d'un circuit contre les surcharges et les courts-circuits ; son calibre dépend de la section du câble, pas de l'appareil."],
  ["Interrupteur différentiel 30 mA","Protège les personnes : coupe dès 30 mA de fuite à la terre. Ne protège pas contre les surcharges : toujours des disjoncteurs en aval."],
  ["Disjoncteur différentiel","Protège les personnes et les câbles : fuites, surcharges et courts-circuits. Pratique pour un circuit isolé (ajout, extension, PAC)."],
  ["Parafoudre","Protège les appareils électroniques des surtensions de la foudre. Type 1 (paratonnerre), type 2 (tableau, le plus courant), type 3 (près des appareils)."],
  ["Délesteur","Coupe un instant le chauffage quand un gros appareil tourne, pour ne pas dépasser l'abonnement (évite d'augmenter les kVA)."],
  ["Contacteur jour / nuit","Pilote le chauffe-eau sur les heures creuses ; 3 positions : Auto, Marche forcée, Arrêt."],
  ["Télérupteur / minuterie","Commande d'éclairage depuis plusieurs points (boutons-poussoirs) ou extinction automatique."],
  ["Interrupteur-sectionneur","Coupe et isole en sécurité ; obligatoire près d'une PAC et côté DC du photovoltaïque."],
  ["Fusible","Protège un circuit ou un appareil contre les courts-circuits ; courant en industriel et sur le PV (fusibles de string)."],
  ["cos φ","Facteur de puissance : en triphasé, P = √3 × U × I × cos φ."],
  ["Chute de tension","Baisse de tension le long d'un câble : 3 % maxi en éclairage, 5 % pour les autres usages. Câble long → section supérieure."],
  ["Indice IP","Étanchéité : 1er chiffre = poussières, 2e = liquides. IP44 extérieur abrité, IP55/65 extérieur exposé, IP67 immersion temporaire."],
  ["Indice IK","Résistance aux chocs, de IK00 à IK10 ; IK08 à IK10 pour les lieux exposés au vandalisme."],
  ["Classe I / II / III","I : masse reliée à la terre · II : double isolation (double carré), pas de terre · III : très basse tension de sécurité (12 V)."],
  ["Volumes de salle de bain","0 : dans la baignoire (TBTS 12 V) · 1 : au-dessus jusqu'à 2,25 m · 2 : 60 cm autour (classe II) · hors volume : prises et classe I."],
  ["Lumen (lm)","Quantité de lumière ; avec la LED, les watts ne disent plus rien."],
  ["Température de couleur (K)","2 700 K blanc chaud (salon, chambre), 4 000 K neutre (cuisine, bureau), 6 500 K froid (atelier)."],
  ["IRC","Indice de rendu des couleurs : 80 minimum, 90 et plus en cuisine, salle de bain ou commerce."],
  ["Culot","Type de fixation de l'ampoule : E27, E14, GU10, G9, GU5.3 (12 V)."],
  ["Multimètre","Mesure tension, continuité, résistance (par exemple une résistance de chauffe-eau)."],
  ["Pince ampèremétrique","Mesure le courant consommé sans couper le circuit."],
  ["Contrôleur d'isolement (mégohmmètre)","Trouve un défaut d'isolement, par exemple quand un différentiel saute."],
  ["Telluromètre","Mesure la résistance de la prise de terre."],
  ["H07V-K","Fil souple : tableau, raccordements, liaisons équipotentielles."],
  ["AR2V","Comme le R2V, mais âme aluminium : branchements, fortes sections."],
  ["H05VV-F / H07RN-F","Câbles souples : léger pour cordons d'appareils (H05VV-F), caoutchouc robuste pour extérieur et chantier (H07RN-F)."],
  ["Couleurs des conducteurs","Vert-jaune = terre, bleu = neutre, phase = toute autre couleur ; fil pilote souvent noir ou gris."]]},
 {id:"ccv",n:"Chauffage, PAC, eau chaude, VMC",src:"Formation chauffage · fiche électricité",it:[
  ["PAC air/eau","Remplace la chaudière : chauffe l'eau des radiateurs ou du plancher, souvent avec l'eau chaude sanitaire."],
  ["PAC air/air","Climatisation réversible : mono-split, multi-split ou gainable."],
  ["Géothermie","PAC sol/eau ou eau/eau : capteurs enterrés ou forage."],
  ["PAC hybride","PAC et chaudière gaz pilotées ensemble."],
  ["Inverter","Compresseur à vitesse variable ; demande un différentiel type A ou F (F recommandé)."],
  ["SG Ready","Entrée de la PAC qui permet de la piloter avec la production photovoltaïque."],
  ["Fluide frigorigène","R32, R410A (en recul), R290 (propane) ; sa manipulation exige une attestation de capacité (installateur)."],
  ["Appoint électrique","Résistance de secours de la PAC : circuit et protection séparés."],
  ["Dégivrage","L'unité extérieure inverse le cycle quelques minutes pour faire fondre le givre ; vapeur et ruissellement sont normaux."],
  ["Convecteur","Chauffe l'air ; pas cher mais inconfortable et énergivore."],
  ["Panneau rayonnant","Chaleur rayonnée + convection ; meilleur confort que le convecteur, prix modéré."],
  ["Inertie sèche","Cœur en fonte, stéatite ou céramique qui accumule puis restitue : chaleur douce et stable."],
  ["Inertie fluide","Fluide caloporteur dans le corps du radiateur : chaleur homogène, montée en température plus lente."],
  ["Les 6 ordres du fil pilote","Confort (aucun signal), Éco (alternance complète), Hors-gel (demi-alternance négative), Arrêt (demi-alternance positive), Confort −1 et −2 °C (impulsions de 3 et 7 s)."],
  ["Sortie de câble","Raccordement d'un radiateur ou d'un chauffe-eau : jamais sur une prise."],
  ["Résistance blindée / stéatite","Blindée : au contact de l'eau, pas chère, s'entartre vite. Stéatite : sous fourreau, se change sans vidanger, dure plus longtemps."],
  ["Groupe de sécurité","Soupape tarée à 7 bar + clapet + robinet sur l'arrivée d'un chauffe-eau ; obligatoire."],
  ["VMC autoréglable","Simple flux à débit constant : la plus simple, la moins chère."],
  ["VMC hygroréglable A / B","Bouches qui s'adaptent à l'humidité (A) ; bouches + entrées d'air hygro (B), meilleures économies."],
  ["VMC double flux","Insufflation + extraction avec échangeur : récupère la chaleur ; filtres à changer, by-pass pour l'été."],
  ["Circuit VMC","1,5 mm² protégé en 2 A, jamais coupé (pas d'interrupteur)."]]},
 {id:"plomb",n:"Plomberie",src:"Formation plomberie",it:[]},
 {id:"pv",n:"Photovoltaïque",src:"Formation photovoltaïque",it:[]},
 {id:"connect",n:"Maison connectée",src:"Formation maison connectée",it:[
  ["Actionneur / récepteur","Produit qui exécute l'ordre sur la charge 230 V"],["Appairage","Association d'un émetteur et d'un récepteur (ou d'un produit à la box)"],["Bidirectionnel","Le produit renvoie son état (X3D, io-homecontrol)"],["Box / passerelle","Relie les produits à Internet et à l'appli ; traduit les protocoles"],["Compensateur","Petit module qui ajoute de la charge pour les LED faibles sur un produit sans neutre"],["Contact sec","Sortie qui envoie une impulsion sans tension, pour piloter un automatisme existant"],["Dimmable","Ampoule compatible avec la variation"],["io-homecontrol","Radio 868 MHz bidirectionnelle (Somfy io)"],["KNX","Standard pro ouvert, filaire ou radio (Hager)"],["Maillé","Réseau où chaque produit secteur relaie le signal (Zigbee)"],["Matter","Standard multimarque sur Wi-Fi ou Thread ; compatibilité à vérifier produit par produit"],["Micromodule","Récepteur compact logé derrière l'interrupteur ou au point lumineux"],["Neutre","Conducteur bleu ; nécessaire à beaucoup de produits connectés"],["RTS","Radio 433 MHz unidirectionnelle (Somfy RTS) : pas de retour d'état"],["Scénario / automatisation","Déclencheur + condition facultative + une ou plusieurs actions"],["X3D","Radio 868 MHz bidirectionnelle de Delta Dore"],["Zigbee","Radio 2,4 GHz maillée (Legrand with Netatmo, Schneider Wiser)"],["Rolling code","Code tournant anti-copie des télécommandes de portail (Came, 433,92 MHz)"]]}
];
/* Glossaire de la formation plomberie */
GLX[2].it=[["ACS","Attestation de conformité sanitaire des matériaux au contact de l'eau potable"],["BA / CA","Disconnecteurs : à zone de pression réduite contrôlable / à zones différentes non contrôlable"],["Bouclage","Circulation permanente de l'eau chaude pour la maintenir en température"],["Chute","Canalisation verticale qui collecte les évacuations"],["DTU 60.1 / 60.11","Mise en œuvre / dimensionnement de la plomberie sanitaire"],["EA","Clapet anti-retour contrôlable"],["Écroui / recuit","Cuivre rigide en barre / cuivre souple en couronne"],["Garde d'eau","Hauteur d'eau d'un siphon qui bloque les odeurs"],["Groupe de sécurité","Soupape 7 bar + clapet + robinet sur l'arrivée d'un chauffe-eau"],["Multicouche","Tube PE-RT / aluminium / PE-RT"],["NF EN 1717","Norme de protection de l'eau potable contre les retours"],["Nourrice","Collecteur qui distribue un tube par point d'eau"],["PEHD","Polyéthylène haute densité (branchements enterrés)"],["PER","Polyéthylène réticulé"],["Passerelle","Raccord entre deux matériaux différents"],["TH","Titre hydrotimétrique : dureté de l'eau en °f"],["Ventilation primaire","Prolongement de la chute au-dessus du toit"]];
/* Glossaire de la formation photovoltaïque */
GLX[3].it=[["AGCP","Disjoncteur de branchement (abonné)"],["CACSI","Convention d'autoconsommation sans injection (Enedis)"],["Consuel","Organisme qui vise l'attestation de conformité électrique"],["DP","Déclaration préalable de travaux en mairie"],["EDF OA","EDF Obligation d'Achat : achète le surplus"],["EMS","Gestionnaire d'énergie qui pilote les usages"],["H1Z2Z2-K","Câble solaire DC double isolation (NF EN 50618)"],["IAB / ISB","Intégration (simplifiée) au bâti"],["kWc","Puissance crête aux conditions de test"],["LFP","Lithium fer phosphate : chimie de batterie la plus sûre"],["MC4","Connecteur DC standard ; accoupler le même fabricant"],["MPPT","Suiveur du point de puissance maximale"],["Productible","kWh produits par kWc et par an à un endroit"],["S21","Arrêté tarifaire de l'obligation d'achat"],["String","Chaîne de panneaux en série"],["Ucpv","Tension maximale de service d'un parafoudre DC"],["Voc / Isc","Tension à vide / courant de court-circuit"],["Vmp / Imp","Tension / courant au point de puissance max"]];
/* Glossaire de la formation chauffage (ajouté aux termes de la fiche électricité) */
[["Appoint électrique","Résistance de secours de la PAC, sur circuit séparé"],["Attestation de capacité","Habilitation obligatoire pour manipuler un fluide frigorigène"],["Bi-bloc / monobloc","PAC avec liaisons frigorifiques entre deux unités / tout le fluide dans l'unité extérieure"],["CET","Chauffe-eau thermodynamique : PAC sur ballon"],["COP / SCOP","Chaleur restituée / électricité consommée ; SCOP = moyenne saisonnière"],["Condensats","Eau de condensation d'une unité de climatisation, à évacuer"],["Contacteur jour / nuit","Lance le chauffe-eau en heures creuses (Auto / Marche / Arrêt)"],["Dégivrage","Inversion du cycle pour faire fondre le givre sur l'unité extérieure"],["Délesteur","Coupe un instant les circuits non prioritaires pour ne pas dépasser l'abonnement"],["F-gas","Règlement européen 2024/573 sur les gaz fluorés"],["Fil pilote","Fil qui transmet 6 ordres de chauffage aux radiateurs"],["Gainable","Climatisation cachée dans les combles, distribuée par gaines"],["Hybride","PAC + chaudière gaz pilotées ensemble"],["Hygroréglable","VMC dont les bouches (A) ou aussi les entrées d'air (B) suivent l'humidité"],["Inertie","Capacité d'un radiateur à stocker puis restituer la chaleur"],["Inverter","Compresseur à vitesse variable"],["PRG","Potentiel de réchauffement global d'un fluide (R32 : 675, R290 : 3)"],["R290","Propane : fluide naturel des PAC récentes"],["RE2020","Réglementation environnementale des constructions neuves"],["RGE","Reconnu garant de l'environnement : label requis pour les aides"],["SG Ready","Entrée qui permet de piloter la PAC avec le photovoltaïque"],["Sortie de câble","Raccordement fixe d'un radiateur ou d'un chauffe-eau"]].forEach(([k,d])=>{if(!GLX[1].it.some(([x])=>x.toLowerCase()===k.toLowerCase()))GLX[1].it.push([k,d]);});
/* Glossaire existant de l'assistant, réparti par formation */
GLOSS.forEach(([k,d])=>{const dom=GL_DOM[k]||"elec";const g=GLX.find(x=>x.id===dom);if(!g.it.some(([a])=>a===k))g.it.push([k,d]);});
GLX.forEach(g=>g.it.sort((a,b)=>a[0].localeCompare(b[0],"fr")));

function glossView(){
 const f=state.glf||"tout",tot=GLX.reduce((n,g)=>n+g.it.length,0);
 const doms=GLX.filter(g=>f==="tout"||g.id===f);
 return `<div class="cphead"><button type="button" class="ghost sm" data-view="catalogue">${I("back")}<span>Catalogue</span></button><div><h1>Glossaire</h1><p class="qhint" style="margin:0">${tot} termes tirés de toutes les formations : électricité, chauffage et PAC, plomberie, photovoltaïque, maison connectée. Il remplace le glossaire de la page Outils.</p></div></div>
 <section class="card"><div class="chips" role="group" aria-label="Formation">${[["tout","Toutes ("+tot+")"],...GLX.map(g=>[g.id,g.n+" ("+g.it.length+")"])].map(([k,l])=>`<button type="button" class="chip" data-glf="${k}" aria-pressed="${f===k}">${esc(l)}</button>`).join("")}</div>
 <input type="search" id="glxq" class="glq" placeholder="Chercher un terme (ex. fil pilote, MPPT, nourrice, Zigbee…)" style="margin-top:10px"><p class="qhint" id="glxn" style="margin:6px 0 0"></p></section>
 ${doms.map(g=>`<section class="card glxs" data-dom="${g.id}"><div class="cardhead"><h2 class="cardtitle">${esc(g.n)}</h2><span class="badge">${esc(g.src)}</span></div><div class="gloss">${g.it.map(([k,d])=>`<div class="gl" data-g="${esc(norm(k+" "+d))}"><b>${esc(k)}</b><span>${esc(d)}</span></div>`).join("")}</div></section>`).join("")}`;
}
function glossBind(){
 const q=$("glxq"),n=$("glxn"); if(!q) return;
 const run=()=>{const v=norm(q.value.trim());let c=0;document.querySelectorAll(".glxs").forEach(s=>{let k=0;s.querySelectorAll(".gl").forEach(x=>{const h=!!v&&!x.dataset.g.includes(v);x.hidden=h;if(!h)k++;});s.hidden=!k;c+=k;});n.textContent=v?`${c} terme${c>1?"s":""} trouvé${c>1?"s":""}`:"";};
 q.addEventListener("input",run); if(state.glq){q.value=state.glq;run();} q.addEventListener("change",()=>{state.glq=q.value;});
}

/* ----- 4. Page Calculs : outils au choix par catégorie ----- */
const XT=(b,l,c="")=>`<div class="xk-t ${c}"><b>${b}</b><span>${l}</span></div>`;
const XF=n=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:2});
const XF0=n=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:0});
const XF1=n=>Number(n).toLocaleString("fr-FR",{maximumFractionDigits:1,minimumFractionDigits:1});
const XAPP=[["lav","Lavabo",0.20,1],["evier","Évier",0.20,1],["douche","Douche",0.20,1],["bain","Baignoire",0.33,0],["wc","WC",0.12,1],["ll","Lave-linge",0.20,1],["lv","Lave-vaisselle",0.10,1],["ext","Robinet extérieur",0.20,0]];
const XTUBES=[["Cuivre 14×1",12],["Cuivre 16×1",14],["Cuivre 18×1",16],["Cuivre 22×1",20],["Cuivre 28×1",26],["PER 16×1,5",13],["PER 20×1,9",16.2],["PER 25×2,3",20.4],["Multicouche 16×2",12],["Multicouche 20×2",16],["Multicouche 26×3",20],["Multicouche 32×3",26]];
const XS=(...o)=>o.map(x=>Array.isArray(x)?x:[x,x]);
/* [id, titre, icône, champs [nom, libellé, défaut | options, pas], calcul(n = nombre, s = texte) → HTML, note] */
const XK=[
 ["cc3","Puissance de chauffage d'une pièce","rad",[["s","Surface (m²)",14],["h","Hauteur sous plafond (m)",2.5,0.1],["i","Isolation",XS(["25","Bonne (≈ 25 W/m³)"],["35","Moyenne (≈ 35 W/m³)"],["45","Faible (≈ 45 W/m³)"]),"35"],["b","Salle de bain",XS(["0","Non"],["1","Oui"]),"0"]],(n,s)=>{
  const vol=n("s")*n("h"),sdb=s("b")==="1",P=vol*(+s("i"))*(sdb?1.15:1),k=Math.max(1,Math.ceil(P/2000)),each=[500,750,1000,1250,1500,1750,2000].find(x=>x>=P/k)||2000,tot=k*each;
  const circ=tot<=3500?"1,5 mm² / 16 A":tot<=4500?"2,5 mm² / 20 A":"4 mm² / 25 A";
  return `<div class="xk-res">${XT(XF1(vol)+" m³","volume")+XT(XF0(P)+" W","besoin estimé")+XT(k+" × "+XF0(each)+" W","appareil(s) conseillé(s)","ok")+XT(circ,"circuit pour "+XF0(tot)+" W")}</div><p class="xk-p">${sdb?"<b>Salle de bain :</b> sèche-serviettes classe II en volume 2, sortie de câble, rien en volumes 0 et 1.":"<b>Raccordement :</b> sortie de câble avec fil pilote ; plusieurs appareils de préférence sous les fenêtres."}</p>`;},
  "Repère W/m³ de la fiche électricité (formation chauffage)."],
 ["cc4","Climatisation réversible","snow",[["s","Surface de la pièce (m²)",25],["e","Exposition",XS(["100","Normale (≈ 100 W/m²)"],["130","Plein sud / sous toiture (≈ 130 W/m²)"]),"100"],["np","Pièces à équiper",1]],(n,s)=>{
  const kw=n("s")*(+s("e"))/1000,m=[2,2.5,3.5,5,7].find(x=>x>=kw)||7,np=Math.max(1,Math.round(n("np")));
  return `<div class="xk-res">${XT(XF1(kw)+" kW","besoin de la pièce")+XT(XF0(kw*3412)+" BTU/h","équivalent")+XT(XF1(m)+" kW","modèle conseillé","ok")+XT(np===1?"Mono-split":np<=4?"Multi-split "+np+" sorties":"Gainable","système")+XT("Type F","différentiel 30 mA")}</div>`;},
  "1 kW ≈ 3 412 BTU/h ; une unité intérieure par pièce fermée."],
 ["cc5","Chauffe-eau : capacité","drop",[["p","Personnes",4],["t","Type",XS(["elec","Électrique"],["cet","Thermodynamique"]),"elec"]],(n,s)=>{
  const p=Math.max(1,Math.round(n("p"))),L=p<=1?50:p===2?125:p===3?175:p===4?225:250+(p-5)*50,cet=s("t")==="cet";
  return `<div class="xk-res">${XT(XF0(L)+" L","capacité repère (40 °C)","ok")+XT(cet?"Air ambiant, extérieur ou air extrait":"Blindée ou stéatite",cet?"source d'air à prévoir":"résistance")+XT("2,5 mm² / 20 A","circuit + contacteur heures creuses")+XT("7 bar","groupe de sécurité obligatoire")}</div>`;},
  "Repères Atlantic (T1 50 L … T5 + 250 L) ; bain ≈ 120 L, douche 40 à 80 L."],
 ["cc1","PAC air/eau : puissance et émetteurs","fan",[["s","Surface chauffée (m²)",110],["i","Isolation",XS(["50","Bonne (≈ 50 W/m²)"],["70","Moyenne (≈ 70 W/m²)"],["100","Faible (≈ 100 W/m²)"]),"70"],["e","Émetteurs",XS(["pl","Plancher chauffant eau"],["bt","Radiateurs basse température"],["ht","Radiateurs fonte / acier anciens"],["no","Aucun réseau d'eau"]),"ht"],["c","Compteur",XS(["mono","Monophasé"],["tri","Triphasé"]),"mono"]],(n,s)=>{
  const kw=n("s")*(+s("i"))/1000,lo=Math.max(3,Math.round(kw*0.9*2)/2),hi=Math.round(kw*1.15*2)/2,tri=s("c")==="tri",big=kw>12&&!tri;
  const T={pl:["30–35 °C","PAC basse température"],bt:["≈ 45 °C","PAC basse température"],ht:["65–70 °C","PAC haute température ou hybride"],no:["—","PAC air/air"]}[s("e")];
  return `<div class="xk-res">${XT(XF1(lo)+" à "+XF1(hi)+" kW","puissance repère")+XT(T[0],"température d'eau")+XT(T[1],"solution","ok")+XT(big?"Attention":"OK",big?"au-delà de 12–14 kW, triphasé souvent préférable":"alimentation",big?"ko":"ok")}</div><p class="xk-p"><b>À vendre avec :</b> différentiel 30 mA type F, interrupteur-sectionneur, câble R2V ${tri?"5G":"3G"} (section de la notice), plots anti-vibratiles.${s("e")!=="no"&&kw<=12?" <b>F-gas :</b> au 1er janvier 2027, PAC <b>monobloc</b> neuves ≤ 12 kW seulement avec un fluide de PRG < 150 (R290…) ; les bi-blocs (split) sont concernés à partir de 2035.":""}</p>`;},
  "Repère de comptoir (formation chauffage) ; la puissance exacte se fixe par l'étude thermique."],
 ["cc2","VMC : débits minimaux","wind",[["n","Pièces principales (séjour + chambres)",4]],(n)=>{
  const i=Math.min(7,Math.max(1,Math.round(n("n"))))-1;
  return `<div class="xk-res">${XT([35,60,75,90,105,120,135][i]+" m³/h","débit total mini","ok")+XT([20,30,45,45,45,45,45][i]+" m³/h","cuisine mini")+XT([75,90,105,120,135,135,135][i]+" m³/h","cuisine pointe")+XT([15,15,30,30,30,30,30][i]+" m³/h","salle de bains")+XT([15,15,15,30,30,30,30][i]+" m³/h","WC unique")+XT("1,5 mm² / 2 A","circuit dédié")}</div>`;},
  "Arrêté du 24 mars 1982 ; les VMC hygroréglables sous Avis Technique peuvent descendre sous ces débits."],
 ["pl1","Débit probable et diamètre (DTU 60.11)","drop",[...XAPP.map(([k,l,,d])=>[k,l,d]),["vm","Vitesse maxi (m/s)",2,0.1]],(n)=>{
  let x=0,q=0;XAPP.forEach(([k,,qb])=>{const c=Math.max(0,Math.round(n(k)));x+=c;q+=c*qb;});
  const y=x>=2?Math.min(1,0.8/Math.sqrt(x-1)):1,qp=q*y,vm=n("vm")||2,d=Math.sqrt(4*qp/1000/(Math.PI*vm))*1000;
  const by={};XTUBES.filter(t=>t[1]>=d).forEach(t=>{const m=t[0].split(" ")[0];if(!by[m])by[m]=t;});
  return `<div class="xk-res">${XT(x,"appareils")+XT(XF(q)+" l/s","somme des débits de base")+XT(XF(y),"simultanéité y")+XT(XF(qp)+" l/s","débit probable ("+XF0(qp*60)+" l/min)")+XT(XF1(d)+" mm","Ø intérieur minimal","ok")}</div><p class="xk-p"><b>Tubes qui conviennent :</b> ${Object.values(by).map(t=>`${t[0]} (Ø int. ${XF1(t[1])} mm)`).join(" · ")||"au-delà des tubes courants : étude"}</p>`;},
  "Qp = ΣQb × y, y = 0,8 / √(x − 1) ; Ø = √(4 Qp / π v). Repère, pas une note de calcul."],
 ["pl2","Dimensionner un adoucisseur","filter",[["p","Personnes",4],["c","Consommation (L / jour / pers.)",150,10],["th","Dureté de l'eau (°f)",35],["ts","Dureté visée en sortie (°f)",12],["j","Jours entre deux régénérations",4]],(n)=>{
  const vol=n("p")*n("c")*n("j")/1000,res=vol*Math.max(0,n("th")-n("ts"))/5,com=[10,15,20,25,30,40,50].find(s=>s>=res)||Math.ceil(res/5)*5,sel=365/Math.max(1,n("j"))*com*0.15;
  return `<div class="xk-res">${XT(XF(vol)+" m³","eau entre deux régénérations")+XT(XF1(res)+" L","résine théorique")+XT(com+" L","volume conseillé","ok")+XT(XF0(sel)+" kg","sel par an (≈ "+XF0(sel/25)+" sacs de 25 kg)")}</div>`;},
  "1 L de résine ≈ 5 °f·m³ ; sel ≈ 150 g par litre de résine et par régénération."],
 ["pl3","Pente d'évacuation","drain",[["l","Longueur horizontale (m)",4,0.1],["p","Pente (cm/m)",2,0.5],["a","Appareil",XS(["32","Lavabo (Ø 32)"],["40","Douche / évier / baignoire (Ø 40)"],["50","Plusieurs appareils (Ø 50)"],["100","WC (Ø 100)"]),"40"]],(n,s)=>{
  const L=n("l"),p=n("p"),ok=p>=1&&p<=3,lg=L>4&&+s("a")<=40;
  return `<div class="xk-res">${XT(XF1(L*p)+" cm","dénivelé départ → arrivée")+XT(XF1(p)+" cm/m",ok?"pente conforme (1 à 3 cm/m)":"hors de la plage 1 à 3 cm/m",ok?"ok":"ko")+XT("Ø "+s("a"),"diamètre PVC")+XT(lg?"Attention":"OK",lg?"long trajet en Ø 32/40 : ventilation ou diamètre supérieur":"longueur raisonnable",lg?"ko":"ok")}</div>`;}],
 ["pl4","Pression et hauteur","meter",[["b","Pression au compteur (bar)",4.5,0.1],["h","Hauteur du point d'eau (m)",5,0.5]],(n)=>{
  const pb=n("b"),pr=pb-n("h")/10;
  return `<div class="xk-res">${XT(XF1(pr)+" bar","pression au point d'eau",pr>=1?"ok":"ko")+XT(pb>3.5?"Oui":"Non","réducteur de pression conseillé",pb>3.5?"ko":"ok")+XT(pr<1?"Insuffisant":"Suffisant",pr<1?"surpresseur à étudier":"usage courant",pr<1?"ko":"ok")}</div>`;},
  "1 bar ≈ 10 m de colonne d'eau ; confort au robinet ≈ 3 bar."],
 ["pv1","Dimensionnement et rentabilité","sun",[["conso","Consommation annuelle (kWh)",6000,100],["jour","Part consommée en journée (%)",35],["kwc","Puissance installée (kWc)",4.5,0.1],["prod","Productible (kWh/kWc/an)",1200,10],["pil","Pilotage",XS(["0","Aucun"],["1","Routeur ou EMS"],["2","Batterie + routeur"]),"1"],["prix","Prix du kWh acheté (€ TTC)",0.20,0.01],["cout","Coût de l'installation (€ TTC)",9000,100]],(n,s)=>{
  const conso=n("conso"),prod=n("kwc")*n("prod"),cap=conso*(n("jour")/100+[0,0.15,0.25][+s("pil")]),auto=Math.min(prod*0.95,cap),sur=Math.max(0,prod-auto),gain=auto*n("prix")+sur*0.011,ret=gain>0?n("cout")/gain:0;
  return `<div class="xk-res">${XT(XF0(prod)+" kWh","production annuelle")+XT(XF0(auto)+" kWh","autoconsommés ("+XF0(prod?auto/prod*100:0)+" %)")+XT(XF0(conso?auto/conso*100:0)+" %","de la consommation couverte")+XT(XF0(sur)+" kWh","injectés (≈ "+XF0(sur*0.011)+" €/an)")+XT(XF0(gain)+" €","gain annuel estimé")+XT(ret?XF1(ret)+" ans":"—","retour sur investissement",ret&&ret<=15?"ok":"ko")}</div>`;},
  "Surplus valorisé à 0,011 €/kWh ; routeur/EMS ≈ +15 % d'autoconsommation, batterie ≈ +25 %. Repère, pas une étude."],
 ["pv2","Tension d'une chaîne au froid","sun",[["voc","Voc d'un panneau (V)",38.9,0.1],["vmp","Vmp d'un panneau (V)",32.4,0.1],["k","Coefficient Voc (%/°C)",-0.25,0.01],["t","Température mini (°C)",-10],["tc","Température cellule en été (°C)",70],["n","Panneaux en série",12],["vmax","Tension max onduleur (V)",600],["mmin","Plage MPPT min (V)",90],["mmax","Plage MPPT max (V)",560]],(n)=>{
  const k=n("k")/100,N=n("n"),vc=N*n("voc")*(1+k*(n("t")-25)),vh=N*n("vmp")*(1+k*(n("tc")-25)),vm=n("vmax"),ok=vc<vm;
  return `<div class="xk-res">${XT(XF0(vc)+" V","Voc de la chaîne à "+XF0(n("t"))+" °C",ok?"ok":"ko")+XT(ok?"Conforme":"Trop de panneaux","face aux "+XF0(vm)+" V de l'onduleur",ok?"ok":"ko")+XT(XF0(vh)+" V","Vmp de la chaîne en été",vh>=n("mmin")&&N*n("vmp")<=n("mmax")?"ok":"ko")+XT(XF0(Math.floor(vm/(n("voc")*(1+k*(n("t")-25)))))+" max","panneaux en série possibles")}</div>`;}],
 ["pv3","Chute de tension du câble AC","cable",[["p","Puissance de l'onduleur (W)",4600,100],["ph","Réseau",XS(["mono","Monophasé 230 V"],["tri","Triphasé 400 V"]),"mono"],["l","Longueur aller simple (m)",25],["s","Section (mm²)",XS("2.5","4","6","10","16"),"4"]],(n,s)=>{
  const tri=s("ph")==="tri",U=tri?400:230,I=tri?n("p")/(Math.sqrt(3)*U):n("p")/U,du=(tri?Math.sqrt(3):2)*0.0225*n("l")*I/(+s("s")),pc=du/U*100;
  return `<div class="xk-res">${XT(XF1(I)+" A","courant de sortie")+XT(XF(du)+" V","chute de tension")+XT(XF(pc)+" %",pc<=1?"conforme au repère de 1 %":"trop élevé : section supérieure",pc<=1?"ok":"ko")}</div>`;},
  "ΔU = b × ρ × L × I / S, ρ ≈ 0,0225 Ω·mm²/m ; b = 2 en mono, √3 en tri. Viser 1 % entre onduleur et tableau."],
 ["mc1","Choisir l'éclairage connecté","bulb",[["box","Box ou appli existante",XS(["none","Aucune"],["dd","Delta Dore (Tydom)"],["lg","Legrand with Netatmo"],["se","Schneider Wiser"]),"none"],["trav","Travaux",XS(["reno","Rénovation"],["neuf","Neuf / grosse rénovation"]),"reno"],["n","Neutre à l'interrupteur",XS(["1","Oui"],["0","Non"]),"1"],["v","Variation souhaitée",XS(["0","Non"],["1","Oui"]),"0"],["w","Puissance de la LED (W)",6]],(n,s)=>{
  const box=s("box"),neuf=s("trav")==="neuf",ne=s("n")==="1",vr=s("v")==="1",w=n("w"),comp=!ne&&w<=10;
  const brand=box==="dd"?"Delta Dore (X3D)":box==="lg"?"Legrand with Netatmo (Zigbee)":box==="se"?"Schneider Wiser (Zigbee)":(neuf?"Gamme encastrée Céliane / dooxie":"Radio : Tyxia ou Yokis");
  const prod=box==="dd"||(box==="none"&&!neuf)?(ne?"Pack va-et-vient Tyxia 501 avec neutre":"Récepteur Tyxia version sans neutre"):box==="lg"||(box==="none"&&neuf)?"Interrupteur connecté Céliane / dooxie with Netatmo":"Interrupteur / micromodule Wiser";
  return `<div class="xk-res">${XT(brand,"marque / protocole","ok")+XT(ne?"Avec neutre":"Sans neutre","type de produit")+XT(vr?"Variateur":"Marche / arrêt","récepteur")+XT(comp?"Oui":"Non","compensateur LED",comp?"ko":"ok")}</div><p class="xk-p"><b>Proposition :</b> ${esc(prod)}${vr?" en version variation":""}.<br><b>À ajouter :</b> boîte d'encastrement profonde, bornes de connexion${comp?", compensateur LED":""}${vr?", ampoule dimmable":""}${box==="none"?", box domotique si le client veut l'appli":""}.</p>`;}],
 ["mc2","Choisir le récepteur de volet","blinds",[["m","Type de moteur",XS(["fil","Filaire 3 ou 4 fils"],["rts","Radio Somfy RTS"],["io","Radio Somfy io"]),"fil"],["nm","Couple du moteur (Nm)",20],["nv","Nombre de volets",4],["c","Commande",XS(["ind","Individuelle"],["cen","Centralisée"]),"ind"],["l","Interrupteur local filaire",XS(["0","Non"],["1","Oui"]),"0"]],(n,s)=>{
  if(s("m")!=="fil") return `<div class="xk-res">${XT("Rester Somfy","moteur déjà radio ("+(s("m")==="rts"?"RTS, sans retour d'état":"io, bidirectionnel")+")","ko")+XT("Non","récepteur Tyxia / dooxie compatible","ko")}</div><p class="xk-p">Commandes et box de la marque du moteur, ou remplacement par un moteur filaire pour changer de gamme.</p>`;
  const nm=n("nm"),nv=Math.max(1,Math.round(n("nv"))),cen=s("c")==="cen",loc=s("l")==="1",tel=Math.ceil(nv/5);
  const rec=loc?(nm<=80?"Tyxia 3730 (filaire, jusqu'à 2 A)":null):nm<=30?"Tyxia 5630 (1 A, 30 Nm)":nm<=80?"Tyxia 5730 (2 A, 80 Nm)":null;
  return `<div class="xk-res">${XT(rec||"Étude","récepteur conseillé",rec?"ok":"ko")+XT(nv+" ×","récepteurs à prévoir")+XT(cen?tel+" × Tyxia 1700":"Unitaire",cen?"télécommandes (5 équipements chacune)":"commande")}</div><p class="xk-p">${rec?`<b>À ajouter :</b> câble 4 conducteurs, bornes, gaine ICTA${cen?" ; télécommande Tyxia 1700 ou prêt-à-poser de centralisation":""}. Option sécurité : pack Tyxia 642 + détecteur de fumée compatible.`:"Au-delà de 80 Nm (2 A) : vérifier le courant sur la plaque du moteur et la notice."}</p>`;}],
 ["mc3","Vérifier un circuit (NF C 15-100)","shield",[["t","Circuit",XS(["ecl","Éclairage"],["pr","Prises 2P+T"],["vol","Volets roulants"],["ded","Circuit dédié (four, lave-linge…)"]),"ecl"],["s","Section",XS(["1.5","1,5 mm²"],["2.5","2,5 mm²"]),"1.5"],["d","Disjoncteur (A)",XS("10","16","20","32"),"16"],["np","Nombre de points / prises",6]],(n,s)=>{
  const t=s("t"),S=+s("s"),D=+s("d"),np=Math.round(n("np"));
  const r={ecl:{s:[1.5],d:16,n:8,l:"8 points"},pr:{s:[1.5,2.5],d:S===2.5?20:16,n:S===2.5?12:8,l:S===2.5?"12 prises":"8 prises"},vol:{s:[1.5],d:16,n:Infinity,l:"circuit dédié, idéalement 2"},ded:{s:[2.5],d:20,n:1,l:"1 appareil"}}[t];
  const sOk=r.s.includes(S)||(t!=="ded"&&S>r.s[0]),dMax=S===1.5?16:r.d,dOk=D<=dMax,nOk=np<=r.n;
  return `<div class="xk-res">${XT(sOk?"Conforme":"Non conforme","section "+XF1(S)+" mm²",sOk?"ok":"ko")+XT(dOk?"Conforme":"Trop fort","disjoncteur "+D+" A (maxi "+dMax+" A)",dOk?"ok":"ko")+XT(nOk?"Conforme":"Trop de points",np+" sur ce circuit (maxi "+r.l+")",nOk?"ok":"ko")}</div>`;},
  "Valeurs du guide Legrand reprises dans la formation ; vérifier les changements de la version 2024."],
 ["mc4","Chauffage électrique connecté","rad",[["hn","Nombre de radiateurs",5],["hw","Puissance d'un radiateur (W)",1500,250],["r","Raccordement",XS(["sc","Sortie de câble"],["pr","Sur prise"]),"sc"]],(n,s)=>{
  const hn=Math.max(1,Math.round(n("hn"))),hw=n("hw"),tot=hn*hw,circ=Math.ceil(tot/4500),sc=s("r")==="sc",ok=sc?hw<=3000:hw<=3680;
  return `<div class="xk-res">${XT(XF0(tot)+" W","puissance totale")+XT(circ,"circuit"+(circ>1?"s":"")+" chauffage (2,5 mm², 20 A)")+XT(ok?"OK":"Trop puissant",sc?"sortie fil pilote 3000 W par radiateur":"prise connectée 3 680 W par radiateur",ok?"ok":"ko")}</div><p class="xk-p"><b>Proposition :</b> ${hn} × ${sc?"sortie de câble connectée fil pilote 3000 W":"prise connectée 16 A"}. <b>À ajouter :</b> thermostat ou gestionnaire d'énergie, sonde extérieure ; 20 % de place libre au tableau.</p>`;}]
];
/* ----- Calculs de la formation sanitaire ----- */
XK.push(
 ["sa1","Choisir le WC","drop",[["p","Projet",XS(["id","Remplacement à l'identique"],["reno","Rénovation (on peut changer)"],["add","WC supplémentaire"]),"id"],["e","Évacuation existante",XS(["h","Dans le mur (horizontale)"],["v","Dans le sol (verticale)"],["none","Loin de la chute / aucune"]),"h"],["m","Mur derrière",XS(["p","Porteur (béton, parpaing)"],["c","Cloison légère"]),"p"],["u","Utilisateur",XS(["std","Standard"],["pmr","Senior / mobilité réduite"]),"std"]],(n,s)=>{
  const p=s("p"),e=s("e"),pmr=s("u")==="pmr";let type,bati="—",list=[];
  if(e==="none"){type="WC broyeur";list=["prise dédiée hors volumes protégée 30 mA","tube d'évacuation au diamètre de la notice","clapet anti-retour si fourni à part"];}
  else if(p==="id"){type=e==="v"?"Pack WC au sol, sortie verticale":"Pack WC au sol, sortie horizontale";list=["pipe adaptée","joint","kit de fixation au sol","robinet d'arrêt","flexible","silicone"];}
  else{type="WC suspendu + bâti-support";bati=s("m")==="p"?"Mural":"Autoportant";list=["plaque de commande","plaque de plâtre hydrofuge","kit d'isolation phonique","pipe ou manchon fourni","abattant si pas fourni"];if(e==="v")list.push("coude pour reprendre l'évacuation au sol dans le bâti");}
  if(pmr)list.push("cuvette rehaussée 45–50 cm (ou bâti réglé en hauteur)","barre d'appui");
  return `<div class="xk-res">${XT(type,"conseil",e==="none"?"ko":"ok")+XT(bati,"bâti-support")+XT(pmr?"45–50 cm":"≈ 40 cm","hauteur de cuvette")}</div><p class="xk-p"><b>À préparer :</b> ${esc(list.join(", "))}.${e==="none"?"<br><b>Attention :</b> le broyeur ne doit pas être le seul WC si un raccordement gravitaire est possible (règlement sanitaire local).":""}${p==="add"&&e!=="none"?"<br>WC supplémentaire raccordable à la chute : préférer le gravitaire au broyeur.":""}</p>`;},
  "Outil 1 de la formation sanitaire."],
 ["sa2","Eau chaude : douche ou bain","drop",[["u","Usage",XS(["d","Douche"],["b","Bain"]),"d"],["q","Débit de la douche (L/min)",12,0.5],["t","Durée de la douche (min)",6],["v","Volume du bain (L)",170,10],["m","Température voulue (°C)",38],["c","Eau du ballon (°C)",55],["f","Eau froide (°C)",12],["nb","Usages par jour",4]],(n,s)=>{
  const bain=s("u")==="b",Vmix=bain?n("v"):n("q")*n("t"),Tm=n("m"),Tc=n("c"),Tf=n("f"),k=Math.max(1,Math.round(n("nb")));
  const frac=Tc>Tf?Math.min(1,Math.max(0,(Tm-Tf)/(Tc-Tf))):1,Vc=Vmix*frac,day=Vc*k,ball=[75,100,150,200,250,300].find(x=>x>=day*0.9)||300;
  return `<div class="xk-res">${XT(XF0(Vmix)+" L","eau mitigée par usage")+XT(XF0(Vc)+" L","eau chaude du ballon par usage")+XT(XF0(day)+" L","eau chaude par jour")+XT(day>300?"> 300 L":ball+" L","ballon repère",day>300?"ko":"ok")}</div><p class="xk-p"><b>Calcul :</b> part d'eau chaude = (${XF0(Tm)} − ${XF0(Tf)}) ÷ (${XF0(Tc)} − ${XF0(Tf)}) = ${XF0(frac*100)} %. Repère indicatif pour des usages successifs avec une chauffe en heures creuses.</p>`;},
  "Outil 3 de la formation sanitaire."],
 ["sa3","Économies avec une robinetterie économe","drop",[["a","Débit actuel (L/min)",15,0.5],["b","Débit après (L/min)",8,0.5],["mn","Minutes par jour (foyer)",25],["pr","Prix de l'eau (€/m³)",4.3,0.1]],(n,s)=>{
  const a=n("a"),b=n("b"),L=Math.max(0,a-b)*n("mn")*365;
  return `<div class="xk-res">${XT(XF1(L/1000)+" m³","eau économisée par an","ok")+XT(XF0(L/1000*n("pr"))+" €","sur la facture d'eau / an","ok")+XT(a?XF0((1-b/a)*100)+" %":"—","de débit en moins")}</div>`;},
  "Prix de l'eau à adapter à la facture du client ; l'économie d'énergie sur l'eau chaude s'ajoute."]
);
const XK_CATS=[
 ["elec","Électricité","zap",["pui","cdt","equip","gaine","lum"],[],"Assistant"],
 ["ccv","Chauffage, PAC, clim, eau chaude, VMC","rad",[],["cc3","cc1","cc4","cc5","cc2","mc4"],"Formation chauffage"],
 ["plomb","Plomberie","pipe",[],["pl1","pl2","pl3","pl4"],"Formation plomberie"],
 ["sani","Sanitaire","drop",[],["sa1","pl3","sa2","sa3"],"Formation sanitaire"],
 ["pv","Photovoltaïque","sun",[],["pv1","pv2","pv3"],"Formation photovoltaïque"],
 ["connect","Maison connectée","rss",[],["mc1","mc2","mc3","mc4"],"Formation maison connectée"]
];
pnAddCalcs(XK,XK_CATS);
function calcsView(){
 const f=state.clc||"elec",cats=XK_CATS.filter(c=>f==="tout"||c[0]===f);
 const field=(c,[t,k,label,def,step])=>t==="num"?`<label class="qf" for="c-${c}-${k}"><span>${label}</span><input type="number" step="${step||1}" min="0" id="c-${c}-${k}" data-c="${c}" name="${k}" value="${def}"></label>`
  :`<label class="qf" for="c-${c}-${k}"><span>${label}</span><select id="c-${c}-${k}" data-c="${c}" name="${k}">${def.map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join("")}</select></label>`;
 const xfield=(id,[k,label,def,step])=>Array.isArray(def)?`<label class="qf" for="x-${id}-${k}"><span>${esc(label)}</span><select id="x-${id}-${k}" data-xk="${id}" name="${k}">${def.map(([v,l])=>`<option value="${v}"${v===step?" selected":""}>${esc(l)}</option>`).join("")}</select></label>`
  :`<label class="qf" for="x-${id}-${k}"><span>${esc(label)}</span><input type="number" step="${step||1}" id="x-${id}-${k}" data-xk="${id}" name="${k}" value="${def}"></label>`;
 const seen=new Set();
 return `<h2 class="sub">Calculs par catégorie</h2>
 <section class="card"><div class="chips" role="group" aria-label="Catégorie">${[["tout","Toutes","list"],...XK_CATS.map(c=>[c[0],c[1],c[2]])].map(([k,l,ic])=>`<button type="button" class="chip" data-clc="${k}" aria-pressed="${f===k}">${I(ic)}${esc(l)}</button>`).join("")}</div></section>
 ${cats.map(([id,n,ic,base,xk,src])=>{const tools=[...base.map(c=>["b",c]),...xk.map(c=>["x",c])].filter(([,c])=>f!=="tout"||!seen.has(c)&&seen.add(c));
  return `<h2 class="sub xk-h">${I(ic)}${esc(n)}<span class="badge">${esc(src)}</span></h2><div class="calcgrid">${tools.map(([t,c])=>{
   if(t==="b"){const u=CALC_UI.find(x=>x[0]===c);if(!u)return"";const[,tt,ic2,fields]=u;return `<section class="card calc" data-calc="${c}"><div class="cardhead"><h2 class="cardtitle" style="display:flex;gap:8px;align-items:center;color:var(--ink);font-weight:600">${I(ic2)}${tt}</h2></div><div class="qfields">${fields.map(fl=>field(c,fl)).join("")}</div><div class="out" id="out-${c}"></div></section>`;}
   const x=XK.find(z=>z[0]===c);if(!x)return"";const[xid,tt,ic2,fields,,note]=x;
   return `<section class="card calc xk-calc" data-xcalc="${xid}"><div class="cardhead"><h2 class="cardtitle" style="display:flex;gap:8px;align-items:center;color:var(--ink);font-weight:600">${I(ic2)}${esc(tt)}</h2></div><div class="qfields">${fields.map(fl=>xfield(xid,fl)).join("")}</div><div id="xo-${xid}"></div>${note?`<p class="qhint" style="margin:8px 0 0">${esc(note)}</p>`:""}</section>`;}).join("")}</div>`;}).join("")}`;
}
function xkRun(id){
 const x=XK.find(z=>z[0]===id),o=$("xo-"+id); if(!x||!o) return;
 const el=k=>$(`x-${id}-${k}`), n=k=>{const e=el(k);return e?parseFloat(String(e.value).replace(",","."))||0:0;}, s=k=>{const e=el(k);return e?e.value:"";};
 try{o.innerHTML=x[4](n,s);}catch(e){o.innerHTML=`<p class="qhint">Valeur à vérifier.</p>`;}
}
function calcsBind(){
 document.querySelectorAll("[data-calc]").forEach(sct=>{const c=sct.dataset.calc;const el=$(`c-${c}-s`);if(el&&c==="cdt")el.value="2.5";if(CALC[c])calcRun(c);});
 document.querySelectorAll("[data-xcalc]").forEach(sct=>xkRun(sct.dataset.xcalc));
}
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.xk;if(k)xkRun(k);});
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.xk;if(k)xkRun(k);});
document.addEventListener("click",e=>{
 const b=e.target.closest&&e.target.closest("button"); if(!b) return;
 if(b.dataset.glf){const q=$("glxq");state.glq=q?q.value:"";state.glf=b.dataset.glf;render();return;}
 if(b.dataset.clc){state.clc=b.dataset.clc;render();return;}
});

/* ----- 5. Formations intégrées au site ----- */
const FORMS=[
 ["electricite","Électricité","zap","#c99700","9 modules · salle de bain, terre, sécurité, recharge · 4 calculateurs","formations/electricite.html"],
 ["chauffage","Chauffage, PAC, eau chaude, VMC, solaire","rad","#e0245e","11 modules · PAC, chaudière, solaire · 5 calculateurs","formations/chauffage.html"],
 ["plomberie","Plomberie","pipe","#43a047","14 modules · cuivre et brasure, relevage · raccords animés · 4 calculateurs","formations/plomberie.html"],
 ["photovoltaique","Photovoltaïque","sun","#f57c00","Modules, calculateurs, examen","formations/photovoltaique.html"],
 ["maison-connectee","Maison connectée","rss","#e64980","10 modules · 4 outils de choix · examen","formations/maison-connectee.html"],
 ["sanitaire","Sanitaire et salle de bain","shower","#0284c7","11 modules · évier et cuisine · 4 calculateurs","formations/sanitaire.html"]
];
function formationsView(){
 const k=state.fm||FORMS[0][0],f=FORMS.find(x=>x[0]===k)||FORMS[0];
 return `<div class="cphead"><button type="button" class="ghost sm" data-view="catalogue">${I("back")}<span>Catalogue</span></button><div><h1>Formations</h1><p class="qhint" style="margin:0">Les formations expert comptoir, avec leurs quiz et leur progression (enregistrée sur cet appareil).</p></div></div>
 <div class="fmgrid">${FORMS.map(([id,n,ic,c,d])=>`<button type="button" class="fmcard" data-fm="${id}" aria-pressed="${id===f[0]}" style="--c:${c}"><span class="fmic">${I(ic)}</span><span><b>${esc(n)}</b><small>${esc(d)}</small></span></button>`).join("")}
  <a class="fmcard fmdoc" href="https://claude.ai/artifact/VCzm9AFeGzPYhvcH7qBxPN" target="_blank" rel="noopener" style="--c:#e6a800"><span class="fmic">${I("zap")}</span><span><b>Électricité : fiche de révision ↗</b><small>Résumé à part, en complément de la formation</small></span></a></div>
 <section class="card fmframe"><div class="cardhead"><h2 class="cardtitle">${I(f[2])}Formation ${esc(f[1].toLowerCase())}</h2><a class="ghost sm" href="${f[5]}" target="_blank" rel="noopener">Ouvrir en plein écran ↗</a></div>
 <iframe src="${f[5]}" title="Formation ${esc(f[1])}" loading="lazy"></iframe></section>`;
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("button[data-fm]");if(!b)return;state.fm=b.dataset.fm;render();});

function fromHash(){if(location.hash==="#calculs"){state.view="outils";return;}const hh=location.hash.slice(1);if(!hh||hh==="catalogue"){state.view="catalogue";return;}if(hh.startsWith("famille-")&&catById(hh.slice(8))){state.view="famille";state.openCat=hh.slice(8);return;}if(["#panier","#tableau","#outils","#plan3d","#glossaire","#formations","#pannes","#substitutions","#reperes"].includes(location.hash)){state.view=location.hash.slice(1);return;}state.view="fiche";const h=location.hash.slice(1).split("-");if(CATS[h[0]])state.cat=h[0];if(h[1]==="probleme"||h[1]==="choisir")state.mode=h[1];}
window.addEventListener("hashchange",()=>{fromHash();render();});
fromHash();if(state.view!=="famille")state.openCat=catOf(state.cat);render();

/* ===== Vague 2 : téléphone (barre du bas, en-tête qui se masque, sections repliables) ===== */
(function(){
 const mq=matchMedia("(max-width:700px)"), nav=document.querySelector(".navseg"), act=document.querySelector(".navact");
 const place=()=>{if(!nav)return;if(mq.matches){if(nav.parentElement!==document.body)document.body.appendChild(nav);}else if(act&&nav.parentElement===document.body){act.parentElement.insertBefore(nav,act);}};
 place(); (mq.addEventListener?mq.addEventListener("change",place):mq.addListener(place));
 let lastY=scrollY; const top=document.querySelector("header.top");
 addEventListener("scroll",()=>{if(!mq.matches||!top){top&&top.classList.remove("hid");return;}const y=scrollY;if(Math.abs(y-lastY)<6)return;top.classList.toggle("hid",y>lastY&&y>140);lastY=y;},{passive:true});
 window.FOLD_OPEN=window.FOLD_OPEN||new Set();
 window.mobFold=function(){
  const cards=[...document.querySelectorAll("#main section.card")].filter(c=>c.id==="fvviz"||c.id==="epg"||c.querySelector("#h-codes")||/Catalogues des marques|Comment ça marche|Fonctionnement|Normes et repères/.test((c.querySelector(".cardtitle")||{}).textContent||""));
  cards.forEach(c=>{const h=c.firstElementChild;if(!h||h.querySelector(".foldbtn"))return;
   const key=((c.querySelector(".cardtitle")||h).textContent||"").trim().slice(0,40);
   const open=FOLD_OPEN.has(key)||(c.querySelector("#h-codes")&&state.cq)||(document.body.classList.contains("part")?false:false);
   if(!open)c.classList.add("fold");
   const b=document.createElement("button");b.type="button";b.className="foldbtn";b.textContent=open?"Replier":"Afficher";b.setAttribute("aria-expanded",String(!!open));
   b.onclick=e=>{e.stopPropagation();const f=c.classList.toggle("fold");b.textContent=f?"Afficher":"Replier";b.setAttribute("aria-expanded",String(!f));if(f)FOLD_OPEN.delete(key);else FOLD_OPEN.add(key);setTimeout(()=>dispatchEvent(new Event("resize")),30);};
   if(h.classList.contains("cardhead"))h.appendChild(b);else{const w=document.createElement("div");w.className="cardhead";c.insertBefore(w,h);w.appendChild(h);w.appendChild(b);}
  });
 };
 const R=render; render=function(){const out=R.apply(this,arguments);try{mobFold();}catch(e){}return out;};
 try{mobFold();}catch(e){}
})();

/* ===== Mode Particulier ===== */
(function(){
 let on=false;try{on=localStorage.getItem("atc2part")==="1"}catch(e){}
 const b=document.getElementById("partbtn");
 const apply=()=>{document.body.classList.toggle("part",on);if(b){b.setAttribute("aria-pressed",String(on));b.title=on?"Mode particulier actif (cliquer pour le mode pro)":"Mode particulier : mots simples, sécurité d'abord";}};
 apply();
 if(b)b.onclick=()=>{on=!on;try{localStorage.setItem("atc2part",on?"1":"0")}catch(e){}apply();render();};
 window.partBanner=()=>on&&state.view==="fiche"?`<div class="alert part-note" role="note">${I("alert")}<span><b>Mode particulier.</b> Ces conseils aident à choisir et à préparer le bon matériel. Les travaux sur le tableau électrique, le gaz, les fluides frigorigènes et tout ce qui touche à la sécurité se confient à un professionnel qualifié. Les mots soulignés renvoient au lexique.</span></div>`:"";
})();
