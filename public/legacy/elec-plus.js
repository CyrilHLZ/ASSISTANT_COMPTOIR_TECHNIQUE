/* Ajouts Électricité : boîtes, ampoules, gaines/moulures + calcul (chargé avant le script principal) */
/* ======================= GAINES, TUBES IRL, MOULURES + CALCUL ======================= */
const CONDW={f15:[8.55,3.3],f25:[11.9,3.9],f4:[15.5,4.4],f6:[22.9,5.4],f10:[36.3,6.8],f16:[50.3,8],
 c3g15:[64,9],c3g25:[78.5,10],c3g6:[133,13],c3g10:[201,16],c5g15:[95,11],c5g25:[123,12.5],c5g6:[201,16],c5g10:[284,19],rj:[38.5,7],coax:[36.3,6.8]};
const CONDT={icta:{n:"Gaine ICTA",u:"Ø",d:[[16,10.7],[20,14.1],[25,18.3],[32,24.3],[40,31.2],[50,39.6],[63,52.6]]},
 irl:{n:"Tube IRL",u:"Ø",d:[[16,13],[20,16.9],[25,21.4],[32,27.8],[40,35.4],[50,44.3],[63,56.5]]},
 tpc:{n:"Fourreau TPC",u:"Ø",d:[[40,32],[50,41],[63,52],[75,62],[90,75]]},
 mou:{n:"Moulure",u:"",m:[["15 × 10",13,7.5],["20 × 12,5",18,10],["24 × 14",22,11.5],["32 × 12,5",30,10],["32 × 16",30,13.5],["40 × 16",38,13.5],["50 × 20",48,17.5],["60 × 20",58,17.5],["40 × 40",38,37.5]]}};
function condSize(type,v){
 let tot=0,dmax=0,cf=false,cfo=false;Object.keys(CONDW).forEach(k=>{const n=+v[k]||0;if(!n)return;tot+=n*CONDW[k][0];dmax=Math.max(dmax,CONDW[k][1]);if(k==="rj"||k==="coax")cf=true;else cfo=true;});
 const T=CONDT[type]||CONDT.icta;let pick=null;
 if(type==="mou"){pick=T.m.find(([,w,h])=>w*h*0.4>=tot&&h>=dmax);return {tot,dmax,mix:cf&&cfo,label:pick?"Moulure "+pick[0]+" mm":"Plus de 60 × 20 : goulotte 40 × 40 ou 2 moulures",ok:!!pick,rule:"Repère : environ 40 % de l'intérieur de la moulure occupé au maximum."};}
 pick=T.d.find(([,di])=>Math.PI*di*di/4/3>=tot&&di>=dmax*1.25);
 return {tot,dmax,mix:cf&&cfo,label:pick?T.n+" Ø "+pick[0]+" mm":T.n+" : diamètre au-dessus de Ø "+T.d[T.d.length-1][0]+", ou 2 conduits",ok:!!pick,rule:"Règle du tiers : les fils ou câbles n'occupent pas plus d'un tiers de la section intérieure du conduit."};
}

function EP_CATS(){
/* ======================= BOÎTES ÉLECTRIQUES ======================= */
Object.assign(CATS,{boites:{
 name:"Boîtes d'encastrement, de dérivation et étanches",
 questions:[
  {id:"besoin",q:"Pour quel usage ?",opts:[["enc","Encastrer une prise ou un interrupteur"],["der","Dériver / connecter des circuits"],["dcl","Point lumineux au plafond ou au mur (DCL)"],["etanche","Boîte étanche en saillie (garage, extérieur)"],["enterre","Jonction de câble enterré"]]},
  {id:"support",q:"Dans quel support ?",show:a=>a.besoin==="enc"||a.besoin==="der"||a.besoin==="dcl",opts:[["placo","Cloison sèche / placo"],["macon","Maçonnerie (brique, parpaing, carreau de plâtre)"],["beton","Béton coulé (neuf)"],["isole","Doublage isolé (étanchéité à l'air RE 2020)"]]},
  {id:"postes",q:"Combien de postes côte à côte ?",show:a=>a.besoin==="enc",opts:[["1","1 poste"],["2","2 postes"],["3","3 postes et plus"]]},
  {id:"meca",q:"Appareillage prévu ?",show:a=>a.besoin==="enc",opts:[["std","Prise ou interrupteur classique"],["conn","Variateur, appareillage connecté, prise USB"]]},
  {id:"lieu",q:"Emplacement ?",show:a=>a.besoin==="etanche"||a.besoin==="der",opts:[["sec","Intérieur sec"],["humide","Garage, cave, buanderie"],["ext","Extérieur abrité"],["jet","Extérieur exposé (pluie, jet d'eau)"]]},
  {id:"nb",q:"Nombre de câbles à raccorder ?",show:a=>a.besoin==="der"||a.besoin==="etanche",opts:[["n3","Jusqu'à 3"],["n6","4 à 6"],["n9","Plus de 6"]]}
 ],
 example:{besoin:"enc",support:"placo",postes:"2",meca:"std",lieu:"sec",nb:"n3"},
 rec(a){
  const notes=[],warns=[],sup=a.support||"placo";let title,why,prod,kv;
  const supTxt={placo:"cloison sèche",macon:"maçonnerie",beton:"béton",isole:"doublage isolé"}[sup];
  if(a.besoin==="enc"){
   const n=+a.postes||1,prof=a.meca==="conn"?50:40,multi=n>1;
   const base=sup==="placo"?"à griffes pour cloison sèche":sup==="macon"?"à sceller / à plâtrer":sup==="beton"?"à noyer dans le béton":"étanche à l'air pour cloison sèche";
   title=`Boîte d'encastrement ${multi?n+" postes ":""}${base} — Ø 67 mm, prof. ${prof} mm`;
   why=`${sup==="placo"||sup==="isole"?"Perçage à la scie cloche Ø 67 mm (68 mm pour certaines marques), griffes serrées par vis.":sup==="macon"?"Saignée et trou à la cloche à béton, boîte scellée au plâtre ou au mortier adhésif.":"Boîte fixée sur la banche avant le coulage, gaines ICTA raccordées."}${multi?" Boîte multipostes : entraxe de 71 mm entre les postes, compatible avec les plaques multipostes.":""}`;
   kv=[["Support",supTxt],["Diamètre","Ø 67 mm (perçage)"],["Profondeur",`${prof} mm`],["Entraxe",multi?"71 mm":"—"]];
   prod=[`Boîte ${multi?n+" postes ":""}${base} Ø 67 prof. ${prof}`,sup==="beton"?"Gaine ICTA Ø 20 + manchons":"Scie cloche Ø 67 mm (ou 68 mm)",sup==="macon"?"Plâtre / mortier de scellement":"Embouts de gaine",sup==="isole"?"Gaine ICTA avec manchons étanches à l'air":"Bornes de connexion automatiques"];
   if(a.meca==="conn")notes.push("Variateur, connecté ou USB : la boîte de 50 mm laisse la place du mécanisme et des fils.");
   if(sup==="isole")notes.push("Doublage isolé : boîte étanche à l'air (membrane et passe-gaine) pour ne pas créer de fuite d'air (test d'infiltrométrie RE 2020).");
   notes.push("Boîtes multipostes horizontales ou verticales : vérifier le sens de la plaque choisie.");
  }else if(a.besoin==="der"){
   const sail=a.lieu&&a.lieu!=="sec",big=a.nb==="n9";
   title=sail?`Boîte de dérivation étanche IP55 en saillie${big?" grand format":""}`:sup==="placo"||sup==="isole"?`Boîte de dérivation encastrée pour cloison sèche avec couvercle${big?" (grand format)":""}`:`Boîte de dérivation à encastrer avec couvercle${big?" grand format":""}`;
   why="Une boîte de dérivation regroupe les connexions entre câbles ; son couvercle doit rester accessible, sans outil spécial pour l'atteindre.";
   kv=[["Pose",sail?"Saillie":"Encastrée"],["Protection",sail?"IP55 mini":"IP2X (intérieur)"],["Câbles",{n3:"≤ 3",n6:"4 à 6",n9:"> 6"}[a.nb]||"≤ 3"],["Connexion","Bornes automatiques ou à levier"]];
   prod=[title,a.nb==="n3"?"Bornes à levier 3 entrées":"Bornes à levier 5 entrées","Embouts / presse-étoupes",sail?"Chevilles + vis inox":"Couvercle de boîte (si non fourni)"];
   notes.push("Bornes : respecter le nombre de fils et la section admise (souvent 0,2 à 4 mm²) ; jamais deux fils dans un même logement.");
   if(big)notes.push("Plus de 6 câbles : boîte grand format ou plusieurs boîtes ; les connexions ne doivent pas être serrées.");
  }else if(a.besoin==="dcl"){
   title=`Boîte DCL ${sup==="beton"?"à noyer dans le béton":sup==="isole"?"étanche à l'air":"pour plafond / cloison sèche"} + douille DCL`;
   why="La boîte DCL (Dispositif de Connexion pour Luminaire) porte le luminaire avec son crochet et reçoit une douille ou une fiche DCL : le luminaire se branche sans outil.";
   kv=[["Usage","Point de centre ou applique"],["Crochet","Charge selon la notice de la boîte"],["Connexion","Douille / fiche DCL"],["Circuit","1,5 mm² · 16 A"]];
   prod=[title,"Douille DCL E27 ou fiche DCL","Piton / crochet de suspension",sup==="isole"?"Capot de protection pour isolant":"Bornes automatiques"];
   notes.push("Applique : boîte DCL murale avec sortie de câble ; point de centre : boîte DCL plafond.");
  }else if(a.besoin==="etanche"){
   const ip=a.lieu==="jet"?"IP66":"IP55";
   title=`Boîte étanche ${ip} en saillie ${a.nb==="n9"?"grand format ":""}avec embouts`;
   why=`${ip} : protégée contre la poussière et ${ip==="IP66"?"les jets d'eau puissants":"les jets d'eau"} ; les embouts ou presse-étoupes gardent l'étanchéité au passage des câbles.`;
   kv=[["Indice",ip],["Chocs","IK07 et plus en garage"],["Entrées","Embouts / presse-étoupes"],["Pose","Entrées de câble par le bas"]];
   prod=[title,"Presse-étoupes adaptés au diamètre des câbles","Bornes à levier","Vis et chevilles inox"];
   notes.push("Indice IP : le 1er chiffre protège des poussières (5 ou 6), le 2e de l'eau (4 projections, 5 jets, 6 jets puissants, 7 immersion temporaire, 8 immersion prolongée).");
   notes.push("Faire entrer les câbles par le bas, avec une boucle d'égouttement.");
  }else{
   title="Boîte de jonction à gel IP68 (ou manchon de jonction)";
   why="Pour un câble enterré, la jonction se fait dans une boîte ou un manchon rempli de gel isolant, étanche à l'immersion (IP68).";
   kv=[["Indice","IP68"],["Câble","U-1000 R2V / AR2V"],["Emplacement","Regard de visite conseillé"],["Grillage","Rouge, 20 cm au-dessus"]];
   prod=["Boîte de jonction à gel IP68","Bornes ou manchons à sertir","Regard de visite","Grillage avertisseur rouge"];
   notes.push("Mieux vaut un câble d'un seul tenant ; si une jonction est inévitable, la placer dans un regard pour pouvoir la contrôler.");
  }
  warns.push("Les connexions doivent rester accessibles : jamais de boîte noyée dans un mur ou un plafond sans couvercle accessible (NF C 15-100).");
  if(a.lieu==="ext"||a.lieu==="jet"||a.besoin==="etanche")warns.push("Extérieur : IP55 au minimum, matériel résistant aux UV ; circuit protégé par un différentiel 30 mA.");
  warns.push("Salle de bain : pas de boîte de dérivation dans les volumes 0, 1 et 2.");
  return {title,why,normTitle:"Repères",kv,prod,elec:["Connexions dans une boîte avec couvercle, accessible","Bornes automatiques ou à levier, une seule âme par logement","Boîte Ø 67 mm, entraxe 71 mm entre postes","IP55 minimum en extérieur, IP adapté en garage ou cave"],notes,warns};
 },
 problems:[
  {t:"La boîte tourne ou ne tient pas dans le placo",tags:["Pose"],ask:["Trou trop grand ?","Griffes serrées ?"],causes:[["Trou trop grand","Jeu autour de la boîte","Boîte de rénovation à griffes longues ou réparation à l'enduit"],["Griffes mal serrées","Vis desserrées","Resserrer en tenant la boîte"]],prod:["Boîte de rénovation à griffes","Scie cloche Ø 67"]},
  {t:"Le mécanisme ne rentre pas dans la boîte",tags:["Pose"],ask:["Profondeur de la boîte ?","Combien de fils ?"],causes:[["Boîte de 40 mm trop juste","Variateur, connecté ou USB","Boîte de 50 mm"],["Trop de fils ou de bornes","Boîte pleine","Faire la dérivation dans une boîte de dérivation à part"]],prod:["Boîte prof. 50 mm","Boîte de dérivation"]},
  {t:"Eau ou condensation dans une boîte étanche",tags:["Humidité"],ask:["Entrées par le haut ?","Embouts posés ?"],causes:[["Câbles entrant par le haut","L'eau suit le câble","Entrées par le bas avec une boucle"],["Embouts ou presse-étoupes absents","Trous ouverts","Presse-étoupes au bon diamètre"],["Boîte IP trop faible","IP44 sous la pluie","Boîte IP55 / IP66"]],prod:["Presse-étoupes","Boîte IP55"]},
  {t:"Connexion qui chauffe dans une boîte",tags:["Danger"],ask:["Odeur, trace noire ?"],causes:[["Fil mal enfoncé ou dénudage trop court","Borne noircie","Couper, dénuder à la longueur indiquée, nouvelle borne"],["Deux fils dans un même logement","Borne surchargée","Borne avec plus d'entrées"]],prod:["Bornes à levier"]}
 ]
}});
Object.assign(KITS,{boites:a=>({kit:{t:"Lot boîtes et connexions",inc:["Boîtes","Connexion","Pose"]},groups:[
 ["Boîtes",[[a.besoin==="etanche"?"Boîte étanche IP55":a.besoin==="dcl"?"Boîte DCL":a.besoin==="der"?"Boîte de dérivation":a.besoin==="enterre"?"Boîte de jonction à gel IP68":"Boîte d'encastrement Ø 67","1 par point","N"],["Couvercle / plaque","1 par boîte",a.besoin==="der"?"N":"C"],["Boîte de 50 mm pour appareillage connecté","selon besoin","O"]]],
 ["Connexion",[["Bornes à levier 3 / 5 entrées","1 par dérivation","N"],["Embouts / presse-étoupes","1 par câble",a.besoin==="etanche"||a.besoin==="enterre"?"N":"C"],["Douille DCL",a.besoin==="dcl"?"1":"—",a.besoin==="dcl"?"N":"O"]]],
 ["Pose",[["Scie cloche Ø 67 mm","1",a.support==="placo"||a.support==="isole"?"N":"O"],["Plâtre / mortier de scellement","1",a.support==="macon"?"N":"O"],["Gaine ICTA + manchons","longueur","C"]]]]})});
Object.assign(META,{boites:{i:"box",sub:"Encastrement · Dérivation · DCL · Étanche IP55",key:"Connexions toujours accessibles",norm:"NF C 15-100",specs:[["Perçage","Ø 67 mm"],["Entraxe multipostes","71 mm"],["Profondeur","40 mm · 50 mm"],["Extérieur","IP55 minimum"]]}});

/* ======================= AMPOULES ======================= */
Object.assign(CATS,{ampoule:{
 name:"Ampoules : culots, puissances et LED",
 questions:[
  {id:"culot",q:"Quel culot ?",hint:"Le culot est la partie qui se visse ou s'enfiche dans la douille.",opts:[["E27","E27 (gros culot à vis)"],["E14","E14 (petit culot à vis)"],["B22","B22 (baïonnette)"],["GU10","GU10 (spot 230 V à ergots)"],["GU53","GU5.3 / MR16 (spot 12 V à broches)"],["G9","G9 (capsule 230 V)"],["R7s","R7s (crayon halogène)"],["inconnu","Je ne sais pas"]]},
  {id:"equiv",q:"Puissance de l'ancienne ampoule ?",show:a=>!["GU10","GU53","R7s"].includes(a.culot),opts:[["40","40 W (incandescence)"],["60","60 W"],["75","75 W"],["100","100 W"]]},
  {id:"equivs",q:"Puissance de l'ancien spot halogène ?",show:a=>a.culot==="GU10"||a.culot==="GU53",opts:[["20","20 W"],["35","35 W"],["50","50 W"]]},
  {id:"r7l",q:"Longueur du crayon R7s ?",show:a=>a.culot==="R7s",opts:[["78","78 mm (≈ 100 à 150 W halogène)"],["118","118 mm (≈ 200 à 500 W halogène)"]]},
  {id:"piece",q:"Pour quelle pièce ?",opts:[["vie","Séjour, chambre"],["travail","Cuisine, bureau, atelier"],["sdb","Salle de bain"],["ext","Extérieur"]]},
  {id:"forme",q:"Forme ?",show:a=>["E27","E14","B22"].includes(a.culot),opts:[["std","Standard (poire A60)"],["flamme","Flamme / bougie"],["globe","Sphérique / globe"],["filament","Filament décoratif"],["reflec","Réflecteur"]]},
  {id:"varia",q:"Sur un variateur ?",opts:[["non","Non"],["oui","Oui"]]}
 ],
 example:{culot:"E27",equiv:"60",piece:"vie",forme:"std",varia:"non",equivs:"35",r7l:"78"},
 rec(a){
  const notes=[],warns=[],c=a.culot||"E27",spot=c==="GU10"||c==="GU53";
  if(c==="inconnu")return {title:"Identifier le culot : venir avec l'ancienne ampoule",why:"Le culot se lit souvent sur l'ampoule ou la douille ; sinon on le reconnaît à l'œil : vis (E27 gros, E14 petit), baïonnette à 2 ergots (B22), spot à ergots (GU10) ou à broches (GU5.3), capsule (G9), crayon (R7s).",normTitle:"Repères",
   kv:[["E27","Ø 27 mm à vis"],["E14","Ø 14 mm à vis"],["B22","Baïonnette Ø 22 mm"],["GU10 / GU5.3","Spots 230 V / 12 V"]],prod:["Ampoule à identifier (ramener l'ancienne)"],elec:["Comparer les lumens (lm), pas les watts","Blanc chaud 2700 K, neutre 4000 K, froid 6500 K"],notes:["Mesurer aussi la longueur et le diamètre si le luminaire est fermé ou petit."],warns:[]};
  const LM={40:[470,"4 à 5"],60:[806,"7 à 8"],75:[1055,"9 à 11"],100:[1521,"13 à 15"]},LS={20:[230,"2 à 3"],35:[345,"4 à 5"],50:[450,"5 à 7"]},LR={78:[1500,"8 à 10"],118:[3000,"15 à 20"]};
  const [lm,w]=spot?LS[a.equivs||35]:c==="R7s"?LR[a.r7l||78]:LM[a.equiv||60];
  const K=a.piece==="travail"?"3000 à 4000 K":a.piece==="sdb"?"3000 K":"2700 K";
  const forme=spot||c==="G9"||c==="R7s"?"":({std:"standard A60",flamme:"flamme",globe:"sphérique",filament:"filament",reflec:"réflecteur"}[a.forme||"std"]);
  const dim=a.varia==="oui";
  const title=`Ampoule LED ${c==="GU53"?"GU5.3 12 V":c==="R7s"?"R7s "+(a.r7l||78)+" mm":c} ${forme?forme+" ":""}≈ ${lm} lm (${w} W) — ${K}${dim?" — dimmable":""}`;
  const equivTxt=spot?`spot halogène ${a.equivs||35} W`:c==="R7s"?`crayon halogène ${(a.r7l||78)==78||(a.r7l||78)==="78"?"100 à 150":"200 à 500"} W`:`ampoule de ${a.equiv||60} W`;
  const why=`Même flux lumineux qu'une ${equivTxt} : ≈ ${lm} lumens pour ${w} W en LED. ${a.piece==="travail"?"Blanc neutre pour bien voir dans une pièce de travail.":"Blanc chaud pour une ambiance confortable."}`;
  const prod=[title];
  if(c==="GU53"){prod.push("Transformateur électronique 12 V compatible LED (si l'ancien est ferromagnétique)");notes.push("GU5.3 en 12 V : un transformateur ancien (ferromagnétique ou charge minimale trop haute) fait clignoter les LED ; le remplacer par un modèle compatible LED, ou passer en GU10 230 V.");}
  if(spot)notes.push("Spots : choisir l'angle du faisceau (≈ 36° pour éclairer un point, 60° à 120° pour un éclairage général).");
  if(c==="R7s")notes.push("R7s LED : plus épaisse que l'halogène ; vérifier la place dans le projecteur. Un projecteur LED complet est souvent plus simple.");
  if(c==="G9")notes.push("G9 LED : souvent plus grosse que la capsule halogène ; vérifier la place dans le luminaire.");
  if(dim){prod.push("Variateur compatible LED (charge minimale adaptée)");notes.push("Variateur : ampoule marquée « dimmable » et variateur prévu pour LED ; un ancien variateur pour halogène fait clignoter ou grésiller.");}
  if(a.piece==="travail")notes.push("Cuisine et atelier : IRC ≥ 90 pour bien voir les couleurs (≥ 80 suffit ailleurs).");
  if(a.piece==="ext")notes.push("Extérieur : ampoule adaptée au froid, dans un luminaire IP44 ou plus ; avec un détecteur, vérifier la compatibilité LED.");
  if(a.piece==="sdb")notes.push("Salle de bain : c'est le luminaire qui doit avoir l'IP adapté au volume (IPX4 en volume 2).");
  notes.push("Classe énergétique : la nouvelle étiquette (A à G) est plus sévère ; une bonne LED courante est classée D, E ou F.");
  warns.push("Fluocompactes et tubes fluorescents T5 / T8 ne sont plus mis sur le marché depuis 2023 : proposer l'équivalent LED.");
  warns.push("Les ampoules LED et fluo usagées se recyclent au point de collecte, pas à la poubelle.");
  return {title,why,normTitle:"Repères",
   kv:[["Culot",c==="GU53"?"GU5.3 (12 V)":c],["Flux",`≈ ${lm} lm`],["Puissance LED",`${w} W`],["Couleur",K]],
   prod,elec:["Comparer les lumens : 470 lm ≈ 40 W, 806 lm ≈ 60 W, 1055 lm ≈ 75 W, 1521 lm ≈ 100 W","Température : 2700 K blanc chaud, 4000 K neutre, 6500 K froid","IRC ≥ 80 (≥ 90 en cuisine, maquillage)","Dimmable seulement si c'est marqué, avec un variateur LED"],notes,warns};
 },
 problems:[
  {t:"La LED clignote ou reste faiblement allumée éteinte",tags:["Ne fonctionne pas"],ask:["Interrupteur à voyant ?","Variateur ?"],causes:[["Interrupteur à voyant lumineux","Le voyant laisse passer un faible courant","Retirer le voyant ou ajouter un compensateur LED"],["Variateur non compatible","Ancien variateur halogène","Variateur LED + ampoule dimmable"],["Câbles de commande longs en parallèle","Va-et-vient éloignés","Compensateur LED aux bornes de l'ampoule"]],prod:["Compensateur LED","Variateur LED"]},
  {t:"Spots 12 V qui clignotent ou ne s'allument pas",tags:["Ne fonctionne pas"],ask:["Transformateur ancien ?"],causes:[["Transformateur ferromagnétique ou électronique halogène","Charge minimale non atteinte en LED","Transformateur 12 V compatible LED"]],prod:["Transformateur LED 12 V"]},
  {t:"L'ampoule LED grille vite",tags:["Durée de vie"],ask:["Luminaire fermé ?","Variateur ?"],causes:[["Luminaire fermé : surchauffe","Chaleur, globe étanche","LED prévue pour luminaire fermé"],["Variateur sur LED non dimmable","Marquage absent","LED dimmable ou supprimer le variateur"]],prod:["Ampoule LED adaptée"]},
  {t:"Lumière trop blanche, « bleue »",tags:["Confort"],ask:["Température de couleur ?"],causes:[["Ampoule en 6500 K","Inscription 6500 K / lumière du jour","Ampoule 2700 K ou 3000 K"]],prod:["Ampoule LED 2700 K"]},
  {t:"L'ampoule ne rentre pas dans le luminaire",tags:["Pose"],ask:["Culot identique ?","Luminaire petit ou fermé ?"],causes:[["Culot différent (E14 / E27, B22)","Comparer avec l'ancienne","Bon culot ou adaptateur de culot"],["LED plus grande que l'halogène","G9, R7s, globe","Format compact ou luminaire LED"]],prod:["Adaptateur de culot"]}
 ]
}});
Object.assign(KITS,{ampoule:a=>({kit:{t:"Remplacement d'ampoules",inc:["Ampoules","Compatibilité"]},groups:[
 ["Ampoules",[["Ampoule LED au bon culot","1 par point","N"],["Ampoule de rechange","1","C"]]],
 ["Compatibilité",[["Variateur LED",a.varia==="oui"?"1":"—",a.varia==="oui"?"N":"O"],["Transformateur 12 V compatible LED",a.culot==="GU53"?"1":"—",a.culot==="GU53"?"C":"O"],["Compensateur LED (anti-clignotement)","1","O"],["Adaptateur de culot","1","O"]]]]})});
Object.assign(META,{ampoule:{i:"bulb",sub:"E27 · E14 · B22 · GU10 · GU5.3 · G9 · R7s · LED",key:"Comparer les lumens, pas les watts",norm:"Étiquette énergie A à G",specs:[["806 lm","≈ 60 W"],["2700 K","Blanc chaud"],["4000 K","Blanc neutre"],["IRC","≥ 80"]]}});
(()=>{const s=CATALOG.find(c=>c.id==="elec").subs;const ins=(after,k)=>{if(s.includes(k))return;const i=s.indexOf(after);s.splice(i<0?s.length:i+1,0,k);};if(s.includes("vdi"))ins("vdi","boites");else ins("com","boites");ins("eclairage","ampoule");})();
/* ======================= GAINES, TUBES IRL ET MOULURES ======================= */
Object.assign(CATS,{conduits:{
 name:"Gaines, tubes IRL et moulures",
 questions:[
  {id:"pose",q:"Où passent les câbles ?",opts:[["encastre","Encastrés (cloison, doublage, saignée)"],["beton","Noyés dans le béton (neuf)"],["apparent","Apparents dans une pièce de vie"],["garage","Apparents en garage, cave, atelier"],["ext","Apparents à l'extérieur"],["enterre","Enterrés"]]},
  {id:"contenu",q:"Ce qui passe dedans ?",opts:[["fils","Fils H07V (circuit)"],["cable","Câble R2V"],["cf","Courants faibles (RJ45, TV)"],["mix","Courants forts + faibles"]]},
  {id:"sect",q:"Section et nombre ?",show:a=>a.contenu==="fils"||a.contenu==="cable"||a.contenu==="mix",opts:[["e15","Éclairage : 3 × 1,5 mm²"],["p25","Prises : 3 × 2,5 mm²"],["v15","Va-et-vient : 4 × 1,5 mm²"],["c6","Plaque / borne : 3 × 6 mm²"],["c10","Tableau divisionnaire : 3 × 10 mm²"]]},
  {id:"nbc",q:"Combien de circuits dans le même conduit ?",opts:[["1","1"],["2","2"],["3","3"]]}
 ],
 example:{pose:"encastre",contenu:"fils",sect:"p25",nbc:"1"},
 rec(a){
  const notes=[],warns=[],n=+a.nbc||1,p=a.pose;
  const type=p==="enterre"?"tpc":p==="apparent"?"mou":p==="garage"||p==="ext"?"irl":"icta";
  const S={e15:[3,"15","c3g15"],p25:[3,"25","c3g25"],v15:[4,"15","c3g15"],c6:[3,"6","c3g6"],c10:[3,"10","c3g10"]}[a.sect||"p25"];
  const v={};const fil=a.contenu==="fils"&&p!=="enterre";
  if(a.contenu!=="cf"){if(fil)v["f"+S[1]]=S[0]*n;else v[S[2]]=n;}
  if(a.contenu==="cf"||a.contenu==="mix")v.rj=Math.max(1,a.contenu==="cf"?n:1);
  if(a.contenu==="mix"&&type!=="mou"){warns.push("Courants forts et faibles ne passent pas dans le même conduit : un conduit pour chaque, ou une moulure à 2 compartiments.");delete v.rj;}
  const r=condSize(type,v);
  const lab={icta:"Gaine ICTA",irl:"Tube IRL",mou:"Moulure",tpc:"Fourreau TPC rouge"}[type];
  const title=`${r.label}${type==="mou"&&a.contenu==="mix"?" à 2 compartiments":""}${p==="ext"?" anti-UV":""}`;
  const why={icta:"La gaine ICTA, souple et annelée, se pose dans les cloisons, les doublages, les saignées et peut être noyée dans le béton.",irl:"Le tube IRL rigide protège les câbles en pose apparente là où ils peuvent prendre des chocs ; il se fixe par colliers.",mou:"La moulure à couvercle clipsé se pose en apparent dans les pièces de vie, sans saignée.",tpc:"Sous terre, le câble passe dans un fourreau TPC rouge, avec un grillage avertisseur rouge au-dessus."}[type]+(fil?" Les fils H07V doivent toujours être protégés par un conduit.":"");
  const prod=[title];
  if(type==="icta")prod.push(p==="beton"?"Boîtes à noyer + manchons":"Boîtes d'encastrement Ø 67","Tire-fils (aiguille)","Gaine préfilée (option, gain de temps)");
  if(type==="irl")prod.push("Colliers de fixation","Manchons, coudes et raccords","Ressort à cintrer","Boîtes étanches en saillie");
  if(type==="mou")prod.push("Angles plats, intérieurs et extérieurs","Embouts et dérivations","Cadres d'appareillage en saillie adaptés à la moulure");
  if(type==="tpc")prod.push("Câble U-1000 R2V","Grillage avertisseur rouge","Aiguille de tirage");
  if(fil&&type!=="icta"&&type!=="irl")warns.push("Fils H07V en moulure : seulement dans une moulure prévue pour (couvercle démontable avec un outil) ; sinon câble R2V.");
  notes.push(`${r.rule} Ici : ${fr(r.tot,1)} mm² à loger.`);
  if(type==="icta"||type==="irl")notes.push("Repères : Ø 16 = 3 × 1,5 mm² · Ø 20 = 3 × 2,5 mm² · Ø 25 = 3 × 6 mm². Une gaine par circuit facilite les dépannages.");
  if(type==="irl")notes.push("Cintrer le tube IRL avec un ressort adapté au diamètre, ou utiliser des coudes.");
  if(type==="tpc")warns.push("Enterré : profondeur d'environ 50 cm (85 cm sous un passage de véhicules), grillage rouge 20 cm au-dessus.");
  if(p==="ext")warns.push("Extérieur : tube et accessoires résistant aux UV ; un PVC standard se dégrade au soleil.");
  return {title,why,normTitle:"Repères",
   kv:[["Conduit",lab],["Pose",{encastre:"Encastrée",beton:"Noyée béton",apparent:"Apparente (pièce de vie)",garage:"Apparente (chocs)",ext:"Extérieur",enterre:"Enterrée"}[p]],["À loger",`${fr(r.tot,1)} mm²`],["Règle",type==="mou"?"Tableau fabricant":"1/3 de la section"]],
   prod,elec:["Fils H07V toujours sous conduit (ICTA, IRL) ou moulure adaptée","Règle du tiers : les conducteurs occupent au plus 1/3 de la section du conduit","Courants faibles séparés des courants forts","Enterré : TPC rouge + grillage avertisseur"],notes,warns};
 },
 problems:[
  {t:"Les fils ne passent plus dans la gaine",tags:["Pose"],ask:["Diamètre ?","Coudes serrés ?"],causes:[["Gaine trop remplie","Plus d'un tiers occupé","Gaine plus grosse ou seconde gaine"],["Trop de coudes ou gaine écrasée","Tire-fils bloqué","Tire-fils + lubrifiant ; reprendre le tracé"]],prod:["Tire-fils","Lubrifiant de tirage"]},
  {t:"Le couvercle de la moulure ne ferme plus",tags:["Pose"],ask:["Combien de câbles ?","Câble plus haut que la moulure ?"],causes:[["Moulure trop petite","Câbles qui débordent","Moulure plus grande"],["Câble trop épais pour la hauteur","R2V gros diamètre","Moulure plus haute ou tube IRL"]],prod:["Moulure 32 × 16 ou plus"]},
  {t:"Le tube IRL se casse ou se déforme",tags:["Durée de vie"],ask:["Au soleil ?","Chauffé pour le cintrer ?"],causes:[["PVC non résistant aux UV","Tube jauni, cassant","Tube anti-UV"],["Cintré sans ressort","Pli écrasé","Ressort à cintrer ou coude"]],prod:["Tube IRL anti-UV","Ressort à cintrer"]}
 ]
}});
Object.assign(KITS,{conduits:a=>{const p=a.pose,t=p==="enterre"?"TPC":p==="apparent"?"moulure":p==="garage"||p==="ext"?"IRL":"ICTA";return {kit:{t:"Lot conduits ("+t+")",inc:["Conduit","Accessoires","Outillage"]},groups:[
 ["Conduit",[[t==="TPC"?"Fourreau TPC rouge":t==="moulure"?"Moulure":t==="IRL"?"Tube IRL":"Gaine ICTA","longueur","N"],[t==="TPC"?"Grillage avertisseur rouge":"Gaine préfilée (option)","longueur",t==="TPC"?"N":"O"]]],
 ["Accessoires",[[t==="moulure"?"Angles, embouts, dérivations":t==="IRL"?"Colliers, manchons, coudes":"Boîtes + manchons","selon tracé","N"],["Boîtes de dérivation","selon tracé","C"]]],
 ["Outillage",[["Tire-fils (aiguille)","1","C"],[t==="IRL"?"Ressort à cintrer":"Lubrifiant de tirage","1","O"]]]]};}});
Object.assign(META,{conduits:{i:"cable",sub:"ICTA · IRL · Moulure · TPC · Règle du tiers",key:"Fils sur 1/3 de la section au maximum",norm:"NF C 15-100",specs:[["Ø 16","3 × 1,5 mm²"],["Ø 20","3 × 2,5 mm²"],["Ø 25","3 × 6 mm²"],["Enterré","TPC rouge + grillage"]]}});
(()=>{const s=CATALOG.find(c=>c.id==="elec").subs;if(!s.includes("conduits")){const i=s.indexOf("cables");s.splice(i<0?s.length:i+1,0,"conduits");}})();
}
function EP_FONC(){
Object.assign(FONC,{boites:a=>({s:["La boîte d'encastrement reçoit le mécanisme d'une prise ou d'un interrupteur ; ses griffes (cloison sèche) ou son scellement (maçonnerie) la tiennent dans le mur.","La boîte de dérivation regroupe les connexions entre câbles, sous un couvercle accessible.","La boîte DCL porte le luminaire avec son crochet et reçoit la douille ou la fiche DCL.","La boîte étanche garde les connexions à l'abri de l'eau et des poussières ; l'indice IP donne son niveau de protection.","Sous terre, la jonction se fait dans un boîtier rempli de gel isolant (IP68)."],k:["Connexions toujours accessibles.","Ø 67 mm, entraxe 71 mm.","IP55 minimum à l'extérieur."]}),
 ampoule:a=>({s:["Le culot est la partie qui se visse (E27, E14), s'enclenche (B22, GU10) ou s'enfiche (GU5.3, G9, R7s) dans la douille.","Les lumens (lm) mesurent la quantité de lumière ; les watts mesurent la consommation. Une LED donne ≈ 100 lm par watt, contre ≈ 13 lm par watt en incandescence.","La température de couleur, en kelvins, donne la teinte : 2700 K blanc chaud, 4000 K neutre, 6500 K froid.","L'IRC indique la fidélité des couleurs (100 = lumière du jour) : 80 au minimum, 90 pour bien voir les couleurs.","Une LED a une petite électronique (driver) : elle ne se règle sur un variateur que si elle est marquée « dimmable »."],k:["Comparer les lumens, pas les watts.","806 lm ≈ ancienne 60 W.","Variateur LED + ampoule dimmable."]}),
 conduits:a=>({s:["Le conduit protège les fils contre les chocs et permet de les retirer ou de les remplacer sans casser le mur.","ICTA : souple et annelée, pour l'encastré et le béton. IRL : rigide, pour l'apparent exposé aux chocs. Moulure : apparent en pièce de vie. TPC rouge : enterré.","Règle du tiers : les fils occupent au plus un tiers de la section intérieure du conduit, pour pouvoir les tirer et éviter qu'ils chauffent.","Les courants faibles (RJ45, TV) passent dans un conduit ou un compartiment séparé, pour éviter les parasites."],k:["Ø 16 : 3 × 1,5 · Ø 20 : 3 × 2,5 · Ø 25 : 3 × 6.","Calcul dans la Boîte à outils.","Enterré : TPC + grillage rouge."]})});
}
function EP_CALC(){
CALC.gaine=v=>{const r=condSize(v.type,v);
 return `<div class="res"><span>Section occupée</span><b>${fr(r.tot,1)} mm²</b></div><div class="res"><span>Plus gros conducteur ou câble</span><b>Ø ≈ ${fr(r.dmax,1)} mm</b></div><div class="res"><span>Conseil</span><b class="${r.tot===0?"":r.ok?"okc":"badc"}">${r.tot===0?"—":r.label}</b></div>${r.mix?`<div class="alert">Courants forts et faibles (RJ45, TV) mélangés : prévoir un conduit séparé ou une moulure à 2 compartiments.</div>`:""}<p class="qhint">${r.rule} Diamètres extérieurs des câbles : valeurs moyennes, à vérifier sur la fiche du fabricant ; le tableau de remplissage du fabricant fait foi.</p>`;};
{const e=["gaine","Quelle gaine, quel tube ou quelle moulure ?","cable",[["sel","type","Conduit",[["icta","Gaine ICTA (encastré)"],["irl","Tube IRL (apparent)"],["mou","Moulure (apparent intérieur)"],["tpc","Fourreau TPC (enterré)"]]],["num","f15","Fils H07V 1,5 mm²",3],["num","f25","Fils H07V 2,5 mm²",0],["num","f4","Fils H07V 4 mm²",0],["num","f6","Fils H07V 6 mm²",0],["num","f10","Fils H07V 10 mm²",0],["num","f16","Fils H07V 16 mm²",0],["num","c3g15","Câbles R2V 3G1,5",0],["num","c3g25","Câbles R2V 3G2,5",0],["num","c3g6","Câbles R2V 3G6",0],["num","c3g10","Câbles R2V 3G10",0],["num","c5g15","Câbles R2V 5G1,5",0],["num","c5g25","Câbles R2V 5G2,5",0],["num","c5g6","Câbles R2V 5G6",0],["num","c5g10","Câbles R2V 5G10",0],["num","rj","Câbles RJ45 cat. 6",0],["num","coax","Câbles coaxiaux TV",0]]];
 const i=CALC_UI.findIndex(x=>x[0]==="gaine");if(i>=0)CALC_UI[i]=e;else CALC_UI.push(e);}
}
function EP_KINDS(){return {
 volet:{n:"Volet roulant",d:"Coffre en haut avec l'axe d'enroulement, tablier de lames, coulisses latérales ; motorisé par un moteur tubulaire dans l'axe.",s:[1.0,1.2,0.12],c:"#e5e7eb",b:(G)=>{G.box(1.0,0.18,0.18,0,0.51,0.03,"#d1d5db");G.box(0.04,1.02,0.06,-0.48,-0.09,0,"#9ca3af");G.box(0.04,1.02,0.06,0.48,-0.09,0,"#9ca3af");for(let i=0;i<20;i++)G.box(0.92,0.045,0.014,0,0.39-i*0.05,0,i%2?"#f3f4f6":"#e5e7eb");G.box(0.92,0.03,0.03,0,-0.6,0,"#6b7280");}},
 moteurtub:{n:"Moteur tubulaire de volet",d:"Moteur logé dans l'axe d'enroulement (Ø 45 ou 50 mm courant), filaire ou radio ; fins de course réglées à la pose.",s:[0.55,0.06,0.06],c:"#e5e7eb",b:(G)=>{G.cyl(0.022,0.022,0.48,0.02,0,0,"#e5e7eb","x");G.cyl(0.03,0.03,0.03,-0.24,0,0,"#374151","x");G.cyl(0.026,0.026,0.04,0.24,0,0,"#9ca3af","x");G.cyl(0.003,0.003,0.08,-0.27,-0.04,0,"#111827");}},
 boitemulti:{n:"Boîte d'encastrement 2 postes",d:"Deux boîtes Ø 67 reliées, entraxe 71 mm, pour une plaque double (prise + prise, prise + interrupteur…).",s:[0.146,0.075,0.05],c:"#f97316",b:(G)=>{[-0.0355,0.0355].forEach(x=>{G.cyl(0.034,0.034,0.045,x,0,0,"#f97316","z");G.cyl(0.037,0.037,0.004,x,0,0.023,"#ea580c","z");});G.box(0.03,0.04,0.045,0,0,0,"#f97316");G.box(0.006,0.018,0.012,-0.07,0.012,0.004,"#9ca3af");G.box(0.006,0.018,0.012,0.07,-0.012,0.004,"#9ca3af");}},
 boitedcl:{n:"Boîte DCL + douille",d:"Boîte de point lumineux avec crochet de suspension ; la douille ou la fiche DCL s'y raccorde sans outil.",s:[0.075,0.11,0.075],c:"#f8fafc",b:(G)=>{G.cyl(0.034,0.034,0.045,0,0.03,0,"#e5e7eb");G.cyl(0.04,0.04,0.004,0,0.006,0,"#f8fafc");G.tor(0.008,0.0018,0,0.0,0,"#9ca3af",{flat:1});G.box(0.022,0.018,0.022,0.012,-0.008,0,"#f8fafc");G.cyl(0.0025,0.0025,0.04,0.012,-0.037,0,"#111827");G.cyl(0.016,0.016,0.03,0.012,-0.07,0,"#f8fafc");}},
 boiteenc:{n:"Boîte d'encastrement Ø 67",d:"Boîte ronde pour prise ou interrupteur : griffes pour cloison sèche, ou à sceller en maçonnerie ; 40 ou 50 mm de profondeur.",s:[0.075,0.075,0.05],c:"#f97316",b:(G)=>{G.cyl(0.034,0.034,0.045,0,0,0,"#f97316","z");G.cyl(0.037,0.037,0.004,0,0,0.023,"#ea580c","z");G.box(0.006,0.018,0.012,-0.034,0.012,0.004,"#9ca3af");G.box(0.006,0.018,0.012,0.034,-0.012,0.004,"#9ca3af");G.cyl(0.004,0.004,0.006,-0.025,0.025,0.026,"#9ca3af","z");G.cyl(0.004,0.004,0.006,0.025,-0.025,0.026,"#9ca3af","z");}},
 boiteip:{n:"Boîte étanche IP55 en saillie",d:"Boîte grise étanche avec couvercle vissé et embouts ; les câbles entrent par le bas.",s:[0.1,0.1,0.06],c:"#9ca3af",b:(G,s)=>{G.box(...s,0,0,0,"#9ca3af");G.box(0.104,0.104,0.008,0,0,0.032,"#d1d5db");[[-0.04,-0.04],[0.04,-0.04],[-0.04,0.04],[0.04,0.04]].forEach(([x,y])=>G.cyl(0.004,0.004,0.004,x,y,0.037,"#6b7280","z"));[-0.025,0.025].forEach(x=>G.cyl(0.008,0.009,0.014,x,-0.056,0,"#374151"));}},
 gaineicta:{n:"Gaine ICTA (annelée)",d:"Conduit gris souple et annelé (marquage courant ICTA 3422) : encastré, en cloison ou noyé dans le béton. Ø 16, 20, 25, 32…",s:[0.6,0.025,0.025],c:"#6b7280",b:(G,s)=>{G.cyl(0.01,0.01,s[0],0,0,0,"#6b7280","x");for(let i=0;i<30;i++){const m=G.tor(0.0105,0.0022,-s[0]/2+0.01+i*0.02,0,0,"#4b5563",{flat:1});m.rotation.y=Math.PI/2;}}},
 tubeirl:{n:"Tube IRL (rigide)",d:"Tube PVC rigide gris (marquage courant IRL 3321) pour la pose apparente : garage, cave, local technique ; colliers, manchons et coudes.",s:[0.6,0.025,0.025],c:"#9ca3af",b:(G,s)=>{G.cyl(0.0105,0.0105,s[0],0,0,0,"#9ca3af","x");G.cyl(0.0125,0.0125,0.04,0.12,0,0,"#6b7280","x");[-0.2,0.25].forEach(x=>{G.box(0.012,0.03,0.03,x,0,-0.004,"#374151");});}},
 moulure:{n:"Moulure / goulotte",d:"Profilé PVC blanc à couvercle clipsé pour la pose apparente en intérieur ; compartiment séparé pour les courants faibles.",s:[0.6,0.032,0.016],c:"#f8fafc",b:(G,s)=>{G.box(s[0],s[1],0.003,0,0,-0.0065,"#e5e7eb");G.box(s[0],0.003,s[2],0,0.0145,0,"#e5e7eb");G.box(s[0],0.003,s[2],0,-0.0145,0,"#e5e7eb");G.box(s[0],0.002,0.012,0,0,-0.001,"#d1d5db");G.box(s[0]*0.55,0.034,0.003,-s[0]*0.22,0,0.0075,"#ffffff");}},
 tpc:{n:"Fourreau TPC rouge",d:"Fourreau annelé rouge pour câbles enterrés, avec grillage avertisseur rouge au-dessus. Ø 40, 50, 63, 75, 90.",s:[0.6,0.05,0.05],c:"#dc2626",b:(G,s)=>{G.cyl(0.021,0.021,s[0],0,0,0,"#dc2626","x");for(let i=0;i<20;i++){const m=G.tor(0.022,0.0035,-s[0]/2+0.015+i*0.03,0,0,"#b91c1c",{flat:1});m.rotation.y=Math.PI/2;}}},
 presentoir:{n:"Présentoir",d:"",s:[1.3,0.03,0.25],c:"#e5e7eb",b:(G,s)=>{G.box(...s,0,0,0,"#cbd5e1");}},
 ampE27:{n:"Ampoule LED E27 (A60)",d:"Gros culot à vis de 27 mm : le plus courant en plafonnier, suspension et lampe. Forme standard A60 (Ø 60 mm).",s:[0.06,0.11,0.06],c:"#fff7d6",b:(G)=>{G.sph(0.03,0,0.02,0,"#fff7d6",{glow:1});G.cyl(0.018,0.026,0.03,0,-0.012,0,"#f8fafc");for(let i=0;i<4;i++)G.cyl(0.0135,0.0135,0.005,0,-0.032-i*0.006,0,i%2?"#d4a017":"#c9a227");G.cyl(0.005,0.005,0.004,0,-0.057,0,"#111827");}},
 ampE14:{n:"Ampoule LED E14 (flamme)",d:"Petit culot à vis de 14 mm : lustres, appliques, lampes de chevet ; souvent en forme de flamme ou de sphère.",s:[0.035,0.1,0.035],c:"#fff7d6",b:(G)=>{G.sph(0.017,0,0.012,0,"#fff7d6",{glow:1});G.cyl(0.001,0.012,0.03,0,0.038,0,"#fff7d6",null,{glow:1});G.cyl(0.011,0.015,0.02,0,-0.012,0,"#f8fafc");for(let i=0;i<4;i++)G.cyl(0.007,0.007,0.005,0,-0.026-i*0.006,0,i%2?"#d4a017":"#c9a227");}},
 ampB22:{n:"Ampoule LED B22 (baïonnette)",d:"Culot lisse de 22 mm à 2 ergots : on enfonce puis on tourne d'un quart de tour. Fréquent dans les anciens luminaires.",s:[0.06,0.11,0.06],c:"#fff7d6",b:(G)=>{G.sph(0.03,0,0.02,0,"#fff7d6",{glow:1});G.cyl(0.018,0.026,0.03,0,-0.012,0,"#f8fafc");G.cyl(0.011,0.011,0.022,0,-0.038,0,"#c9a227");G.box(0.03,0.004,0.004,0,-0.035,0,"#9ca3af");G.cyl(0.003,0.003,0.003,-0.004,-0.05,0,"#111827");G.cyl(0.003,0.003,0.003,0.004,-0.05,0,"#111827");}},
 ampGU10:{n:"Spot LED GU10 (230 V)",d:"Spot à 2 ergots à tête : on enfonce et on tourne. Directement en 230 V, sans transformateur.",s:[0.05,0.06,0.05],c:"#f8fafc",b:(G)=>{G.cyl(0.025,0.016,0.045,0,0.005,0,"#f8fafc");G.cyl(0.023,0.023,0.002,0,0.028,0,"#fff7d6",null,{glow:1});[-0.006,0.006].forEach(x=>{G.cyl(0.0015,0.0015,0.008,x,-0.021,0,"#9ca3af");G.cyl(0.0028,0.0028,0.002,x,-0.026,0,"#9ca3af");});}},
 ampGU53:{n:"Spot LED GU5.3 / MR16 (12 V)",d:"Spot à 2 broches fines, alimenté en 12 V par un transformateur ; le transformateur doit être compatible LED.",s:[0.05,0.06,0.05],c:"#f8fafc",b:(G)=>{G.cyl(0.025,0.012,0.042,0,0.006,0,"#e5e7eb");G.cyl(0.023,0.023,0.002,0,0.028,0,"#fff7d6",null,{glow:1});[-0.0027,0.0027].forEach(x=>G.cyl(0.0008,0.0008,0.012,x,-0.021,0,"#9ca3af"));}},
 ampG9:{n:"Ampoule LED G9 (capsule)",d:"Petite capsule 230 V à 2 boucles enfichables : appliques et lustres design. La version LED est souvent plus grosse que l'halogène.",s:[0.018,0.05,0.018],c:"#fff7d6",b:(G)=>{G.cyl(0.008,0.008,0.03,0,0.008,0,"#fff7d6",{glow:1});G.sph(0.008,0,0.023,0,"#fff7d6",{glow:1});G.box(0.012,0.008,0.006,0,-0.011,0,"#e5e7eb");[-0.0045,0.0045].forEach(x=>G.tor(0.003,0.0008,x,-0.019,0,"#9ca3af",{flat:1}));}},
 ampR7s:{n:"Ampoule LED R7s (crayon)",d:"Crayon à 2 contacts aux extrémités, en 78 mm ou 118 mm : projecteurs et lampadaires halogènes.",s:[0.118,0.02,0.02],c:"#fff7d6",b:(G)=>{G.cyl(0.006,0.006,0.1,0,0,0,"#fff7d6","x",{glow:1});[-0.051,0.051].forEach(x=>G.cyl(0.004,0.004,0.01,x,0,0,"#e5e7eb","x"));[-0.057,0.057].forEach(x=>G.cyl(0.0015,0.0015,0.004,x,0,0,"#9ca3af","x"));}},
};}
function EP_SCENE(cat,a,r,I,tab){switch(cat){
 case "boites":{const b=a.besoin;
   if(b==="enterre")return {W:1.6,ext:3.6,items:[tab,I("bi","boiteip",1.9,0.45,0.3,"Sortie de câble (boîte étanche)"),I("tp","tpc",3.2,0.03,0.6,"Câble sous fourreau TPC"),I("bj","boiteip",4.6,0.06,0.6,"Boîte de jonction à gel IP68 (regard)")],links:[["tab","bi","elec"],["bi","bj","elec"]]};
   return {W:4.5,ext:1.6,items:[tab,I("bd","boite",1.7,2.3,0,"Boîte de dérivation (accessible)"),I("dc","lampe",3.1,2.38,0.6,"Boîte DCL + point lumineux"),I("be","boiteenc",1.3,1.1,0,"Boîte d'encastrement (interrupteur)"),I("bp","boiteenc",3.2,0.3,0,"Boîte d'encastrement (prise)"),I("p","prise",3.75,0.3),I("bx","boiteip",5.2,0.6,0.3,"Boîte étanche IP55 (extérieur)")],links:[["tab","bd","ecl"],["bd","be","ecl"],["bd","dc","ecl"],["tab","bp","pri"],["bp","p","pri"],["tab","bx","pri"]]};}
 case "conduits":{const p=a.pose||"encastre",K=p==="enterre"?"tpc":p==="apparent"||p==="garage"||p==="ext"?(p==="apparent"?"moulure":"tubeirl"):"gaineicta";
   if(p==="enterre")return {W:1.6,ext:3.6,items:[tab,I("bx","boiteip",1.9,0.45,0.3,"Sortie de câble"),I("c","tpc",3.3,0.03,0.6,"Fourreau TPC rouge"),I("pr","prise",4.9,0.6,0.3,"Prise extérieure")],links:[["tab","bx","elec"],["bx","pr","elec"]]};
   const ex=p==="ext";
   return {W:4.5,ext:ex?1.8:0,items:[tab,I("c",K,ex?5.1:2.4,ex?1.0:K==="moulure"?0.25:1.2,K==="gaineicta"?0.01:0.02,K==="gaineicta"?"Gaine ICTA (dans la cloison)":K==="moulure"?"Moulure (pose apparente)":"Tube IRL + colliers"),I("bt",K==="gaineicta"?"boiteenc":"boiteip",ex?5.5:3.3,ex?1.0:K==="moulure"?0.25:1.2,0,K==="gaineicta"?"Boîte d'encastrement":"Boîte en saillie"),I("pr","prise",ex?5.5:3.8,ex?0.6:0.3,ex?0.02:0)],links:[["tab","c",K==="moulure"?"pri":"elec"],["c","bt",K==="moulure"?"pri":"elec"],["bt","pr","pri"]]};}
 case "ampoule":{const map={E27:"ampE27",E14:"ampE14",B22:"ampB22",GU10:"ampGU10",GU53:"ampGU53",G9:"ampG9",R7s:"ampR7s"},all=["ampE27","ampE14","ampB22","ampGU10","ampGU53","ampG9","ampR7s"],me=map[a.culot],L=me?[me,...all.filter(k=>k!==me)]:all;
   return {W:1.0,H:0.45,D:0.5,items:[...L.map((k,i)=>I("b"+i,k,0.11+i*0.13,FVK[k].s[1]/2+0.005,0.25,k===me?"Votre culot : "+FVK[k].n:null))],links:[]};}
}}
/* ---------- Gamme : chaque produit en 3D et en plan 2D coté ---------- */
const EPG_LIST={pv:["panneau","onduleur","batterie","coffret","linky"],onduleur:["onduleur","panneau","batterie","coffret","linky"],eclco:["inter","lampe","spot","ruban","detect","box"],priseco:["prise","inter","box"],voletco:["volet","moteurtub","inter","box"],domobox:["box","thermostat","detect","prise","inter"],portailco:["portailc","cremaillere","moteurc","verin","cellule","feu","telec","clavier"],boites:["boiteenc","boitemulti","boite","boitedcl","boiteip"],ampoule:["ampE27","ampE14","ampB22","ampGU10","ampGU53","ampG9","ampR7s"],conduits:["gaineicta","tubeirl","moulure","tpc"]};
const EPG_ROUND={boiteenc:"fw fh sh",boitedcl:"fw sw",ampE27:"fw sw",ampE14:"fw sw",ampB22:"fw sw",ampGU10:"fw sw",ampGU53:"fw sw",ampG9:"fw sw",ampR7s:"fh sw sh",gaineicta:"fh sw sh",tubeirl:"fh sw sh",tpc:"fh sw sh",boitemulti:"fh sh"};
const EPG_REP={boiteenc:["Perçage Ø 67 mm (68 mm selon les marques)","Profondeur 40 mm, ou 50 mm pour variateur, connecté, USB"],boitemulti:["Entraxe 71 mm entre les postes","Perçage : 2 × Ø 67 mm, centres à 71 mm"],boite:["Formats carrés ou ronds selon le nombre de connexions","Couvercle accessible, vissé ou clipsé"],boitedcl:["Boîte Ø 67 mm avec crochet de suspension","Douille ou fiche DCL : branchement sans outil"],boiteip:["Formats courants d'environ 80 × 80 à 175 × 150 mm","IP55 ou plus, entrées par embouts ou presse-étoupes"],
 ampE27:["Culot à vis Ø 27 mm","Forme A60 : Ø 60 mm, hauteur ≈ 105 à 110 mm"],ampE14:["Culot à vis Ø 14 mm","Flamme C35 : Ø 35 mm, hauteur ≈ 100 mm"],ampB22:["Culot lisse Ø 22 mm à 2 ergots","Forme A60 : Ø 60 mm"],ampGU10:["Réflecteur Ø 50 mm","2 ergots à tête espacés de 10 mm, 230 V"],ampGU53:["Réflecteur Ø 50 mm (MR16)","2 broches espacées de 5,3 mm, 12 V"],ampG9:["2 broches en boucle espacées de 9 mm","Capsule ≈ Ø 15 mm, la LED est souvent plus longue que l'halogène"],ampR7s:["Longueur 78 mm ou 118 mm","Contacts aux deux extrémités"],
 gaineicta:["Ø nominal (extérieur) : 16, 20, 25, 32, 40, 50, 63 mm","Vendue en couronnes ; modèle dessiné : Ø 25"],tubeirl:["Ø 16 à 63 mm, en barres","Raccords : manchons, coudes, colliers ; modèle : Ø 20"],moulure:["Sections de 15 × 10 à 60 × 20 mm","Modèle dessiné : 32 × 16 mm"],tpc:["Ø 40 à 160 mm, en couronnes","Modèle dessiné : Ø 40 ; grillage avertisseur rouge au-dessus"]};
let EPG=null;
function EP_GKINDS(cat){const out=[];if(!CATS[cat])return out;
 [typeof fullAnswers==="function"?fullAnswers(cat):null,CATS[cat].example].forEach(a=>{if(!a)return;try{const S=fvScene(cat,a,CATS[cat].rec(a));(S&&S.items||[]).forEach(i=>{if(!/^(etabli|presentoir)$/.test(i.k)&&FVK[i.k]&&!out.includes(i.k))out.push(i.k);});}catch(e){}});
 if(cat!=="prot"&&out[0]==="tableau")out.push(out.shift());
 return out;}
function EP_GAMME(cat){
 const L=EPG_LIST[cat]||EP_GKINDS(cat);if(!L.length)return "";state.epg=state.epg||{};const k=L.includes(state.epg[cat])?state.epg[cat]:L[0],K=FVK[k];
 setTimeout(()=>EP_GINIT(k),0);
 return `<section class="card" id="epg"><div class="cardhead"><h2 class="cardtitle">Les produits en 3D et en plan 2D</h2></div>
 <div class="ondparts">${L.map(x=>`<button type="button" class="chip" data-epg="${x}" aria-pressed="${x===k}" style="${x===k?"background:var(--ink);color:var(--bg,#fff)":""}">${esc(FVK[x].n)}</button>`).join("")}</div>
 <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-top:10px">
  <div><p class="qhint" style="margin:0 0 4px">Vue 3D · glisser pour tourner, molette pour zoomer</p><div id="epg3d" style="height:320px;border-radius:12px;overflow:hidden;background:#f1f4f8;position:relative"></div></div>
  <div><p class="qhint" style="margin:0 0 4px">Plan 2D coté (mm) · vue de face et vue de côté</p><canvas id="epg2d" style="width:100%;height:320px;display:block;background:#fff;border-radius:12px;border:1px solid var(--line,#e5e7eb)"></canvas></div>
 </div>
 <h3 class="sub" style="margin:12px 0 4px">${esc(K.n)}</h3><p style="margin:0 0 6px">${esc(K.d)}</p>
 <ul class="list qhint">${(EPG_REP[k]||[]).map(x=>`<li>${esc(x)}</li>`).join("")}<li>Modèle de principe : les cotes sont celles du dessin ; la référence du fabricant fait foi.</li></ul></section>`;
}
function EP_GDISPOSE(){if(EPG){cancelAnimationFrame(EPG.raf);EPG.r&&EPG.r.dispose();EPG.r2&&EPG.r2.dispose();EPG=null;}}
function EP_GINIT(k){
 const box=document.getElementById("epg3d"),cv=document.getElementById("epg2d");if(!box||!cv)return;
 p3Load(()=>{if(!box.isConnected)return;EP_GDISPOSE();
  const W0=box.clientWidth||460,H0=box.clientHeight||320,r=new THREE.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));r.setSize(W0,H0);r.outputEncoding=THREE.sRGBEncoding;box.appendChild(r.domElement);
  const sc=new THREE.Scene();sc.background=new THREE.Color(state.dark?"#141821":"#f1f4f8").convertSRGBToLinear();sc.add(new THREE.HemisphereLight(0xffffff,0x8a8f98,0.85));const dl=new THREE.DirectionalLight(0xffffff,0.8);dl.position.set(2,4,3);sc.add(dl);
  const g=fvMake(k),bb=new THREE.Box3().setFromObject(g),sz=bb.getSize(new THREE.Vector3()),ctr=bb.getCenter(new THREE.Vector3());g.position.sub(ctr);sc.add(g);
  const R=Math.max(sz.x,sz.y,sz.z),cam=new THREE.PerspectiveCamera(35,W0/H0,R/100,R*40);cam.position.set(R*1.3,R*0.85,R*1.9);const ctl=new THREE.OrbitControls(cam,r.domElement);ctl.enableDamping=true;ctl.autoRotate=true;ctl.autoRotateSpeed=1.6;
  EPG={r,raf:0};const tick=()=>{if(!r.domElement.isConnected){EP_GDISPOSE();return;}ctl.update();r.render(sc,cam);EPG.raf=requestAnimationFrame(tick);};tick();
  EP_G2D(k,cv);
 });
}
function EP_G2D(k,cv){
 const dpr=Math.min(2,window.devicePixelRatio||1),CW=cv.clientWidth||600,CH=cv.clientHeight||320;cv.width=CW*dpr;cv.height=CH*dpr;const ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#fff";ctx.fillRect(0,0,CW,CH);
 const g=fvMake(k);g.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshBasicMaterial({color:0xe8edf3,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,28),new THREE.LineBasicMaterial({color:0x1f2937})));}});
 const sc=new THREE.Scene();sc.background=new THREE.Color(0xffffff);const bb=new THREE.Box3().setFromObject(g),sz=bb.getSize(new THREE.Vector3()),ctr=bb.getCenter(new THREE.Vector3());g.position.sub(ctr);sc.add(g);
 const r2=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r2.setPixelRatio(dpr);
 const views=[["Face",sz.x,sz.y,[0,0,1],"fw","fh"],["Côté",sz.z,sz.y,[1,0,0],"sw","sh"]];
 const M=46,bw=(CW-3*M)/2,bh=CH-2*M-6;
 const rd=EPG_ROUND[k]||"",mm=v=>Math.round(v*1000),T=(key,v)=>key==="fw"&&/^(gaineicta|tubeirl|moulure|tpc)$/.test(k)?"extrait de "+mm(v):(rd.includes(key)?"Ø ":"")+mm(v);
 views.forEach(([lab,a,b,dir,kw,kh],i)=>{
  const s=Math.min(bw/a,bh/b)*0.85;
  const vw=Math.max(8,Math.ceil(a*s)),vh=Math.max(8,Math.ceil(b*s));r2.setSize(vw,vh);
  const cam=new THREE.OrthographicCamera(-a/2,a/2,b/2,-b/2,0.001,10);cam.position.set(dir[0]*2,dir[1]*2,dir[2]*2);cam.lookAt(0,0,0);r2.render(sc,cam);
  const x0=M+i*(bw+M)+(bw-vw)/2,y0=M+(bh-vh)/2;ctx.drawImage(r2.domElement,x0,y0,vw,vh);
  ctx.fillStyle="#111827";ctx.font="600 12px Inter,system-ui,sans-serif";ctx.textAlign="center";ctx.fillText(lab,M+i*(bw+M)+bw/2,16);
  ctx.strokeStyle="#2563eb";ctx.fillStyle="#2563eb";ctx.lineWidth=1;ctx.font="11px Inter,system-ui,sans-serif";
  const yb=y0+vh+14;ctx.beginPath();ctx.moveTo(x0,y0+vh+3);ctx.lineTo(x0,yb+4);ctx.moveTo(x0+vw,y0+vh+3);ctx.lineTo(x0+vw,yb+4);ctx.moveTo(x0,yb);ctx.lineTo(x0+vw,yb);ctx.stroke();
  [[x0,1],[x0+vw,-1]].forEach(([x,d])=>{ctx.beginPath();ctx.moveTo(x,yb);ctx.lineTo(x+5*d,yb-3);ctx.lineTo(x+5*d,yb+3);ctx.fill();});
  ctx.fillText(T(kw,a),x0+vw/2,yb+14);
  const xl=x0-14;ctx.beginPath();ctx.moveTo(x0-3,y0);ctx.lineTo(xl-4,y0);ctx.moveTo(x0-3,y0+vh);ctx.lineTo(xl-4,y0+vh);ctx.moveTo(xl,y0);ctx.lineTo(xl,y0+vh);ctx.stroke();
  [[y0,1],[y0+vh,-1]].forEach(([y,d])=>{ctx.beginPath();ctx.moveTo(xl,y);ctx.lineTo(xl-3,y+5*d);ctx.lineTo(xl+3,y+5*d);ctx.fill();});
  ctx.save();ctx.translate(xl-6,y0+vh/2);ctx.rotate(-Math.PI/2);ctx.fillText(T(kh,b),0,0);ctx.restore();
 });
 ctx.fillStyle="#6b7280";ctx.textAlign="left";ctx.font="10px Inter,system-ui,sans-serif";ctx.fillText("Cotes en mm · chaque vue à sa propre échelle",M,CH-8);
 g.traverse(o=>{if(o.geometry)o.geometry.dispose();});r2.dispose();r2.forceContextLoss();
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-epg]");if(!b)return;state.epg=state.epg||{};state.epg[state.cat]=b.dataset.epg;const c=document.getElementById("epg");if(c){EP_GDISPOSE();c.outerHTML=EP_GAMME(state.cat);}});
