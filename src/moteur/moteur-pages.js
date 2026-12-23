// Parties du moteur qui ne servent qu'aux pages chargées à la demande (plan 3D, tableau électrique, pannes,
// formations…) : elles ne pèsent pas sur le premier affichage. Découpées de moteur.js, qu'elles utilisent.
// Les pages les importent directement : import * as MP from '../moteur/moteur-pages.js'.
import {ALLTAGS, BRANDS, CALC, CALC_UI, CATALOG, CATS, CODESETS, CQ, FAMDESC, FONC, GLX, HMULTI, HPIECES, HT, I, KITS, LIAI, META, NUMCV, NUMQ, OT_CE, OT_GROUPS, OT_SECTIONS, PN_F, RP_BAL, RP_EVAC, RP_FIL_G, RP_SEC, RP_TUBE, SR_KW, STAT, SUBST, TV_SEARCH, XK, XK_CATS, answersFor, catOf, chauffSection, esc, fullAnswers, hPlan, hRoom, kitLines, norm, qDef, qOf, rpTable, srCode, srScore, srWords, state, tvq, visQ} from './moteur.js';

/* eslint-disable */
// Savoir métier de l'appli (repris de la première version) : c'est ici qu'on modifie les données et les calculs.
// Les composants React n'importent jamais ce fichier directement : ils passent par ./index.js.
// Moteur de conseil : fiches (CATS), kits (KITS), repères (META), codes erreur, calculs…
const SUBST_NORM=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function substFor(name){const v=SUBST_NORM(name);return SUBST.find(r=>r.m.test(v));}
const SUBST_LVL={eq:new Set(["Coffret / tableau|Coffret d'une rangée de plus","Interrupteur différentiel|Interrupteur différentiel de type supérieur","Interrupteur différentiel|Interrupteur différentiel 63 A à la place d'un 40 A","Interrupteur différentiel|Même produit dans la marque du peigne","Parafoudre|Parafoudre type 2 avec déconnexion intégrée","Parafoudre|Parafoudre de la marque du tableau","Contacteur jour / nuit|Contacteur de la marque du tableau","Interrupteur-sectionneur|Interrupteur-sectionneur de la marque du tableau","Câble coaxial TV|Coaxial classe A+","Réseau RJ45|Cat. 6A","Câble électrique|Section supérieure","Gaine ICTA|Gaine ICTA préfilée","Gaine ICTA|Diamètre supérieur","Fourreau TPC|TPC de diamètre supérieur","Bornes de connexion|Bornes à levier (Wago 221 ou équivalent)","Batterie|Batterie de la marque de l'onduleur","Raccord diélectrique|Manchon diélectrique","Vase d'expansion chauffage|Volume supérieur","Disconnecteur|Même type, autre marque","Vanne d'arrêt|Vanne à sphère à passage intégral","Cartouche thermostatique|Cartouche d'origine fabricant","Cartouche|Cartouche adaptable aux mêmes cotes","Cartouche|Cartouche C3 (économie d'eau)","Flexible|Flexible inox tressé plus long","Plaque de commande|Autre plaque de la même marque de bâti","Thermostat connecté|Thermostat connecté de la marque de la chaudière","Résistance de chauffe-eau|Kit d'origine fabricant (résistance + joint + anode)","Télécommande clim|Télécommande d'origine","Colle carrelage|Colle C2S1","Primaire|Primaire de la même marque que la colle","Étanchéité filetage|Ruban PTFE","Colle PVC|Colle PVC gel","Manomètre|Manomètre avec robinet","Chaussures de sécurité|S3 à la place de S1P","Masques|FFP3 à la place de FFP2"]),dep:new Set(["Disjoncteur divisionnaire|Disjoncteur de calibre inférieur","Peigne d'alimentation|Peigne plus long recoupé","Variateur|Compensateur LED","Spot encastré|Capot de protection","Raccord à sertir|Raccord à compression (à visser)","Raccord à sertir|Raccord instantané (push-fit)","Raccord|Raccord instantané","Vase d'expansion chauffage|Regonflage du vase en place","Adoucisseur|Filtre anti-calcaire à polyphosphates","Mitigeur thermostatique|Mitigeur mécanique avec butée de température","Thermostat connecté|Thermostat programmable non connecté"])};
const substLvl=(k,a)=>SUBST_LVL.eq.has(k+"|"+a)?"eq":SUBST_LVL.dep.has(k+"|"+a)?"dep":"val";
const SUBST_LVLTXT={eq:["Équivalent","Ça passe tel quel"],val:["À valider","À voir avec le client"],dep:["Dépannage","Solution provisoire ou moins bien"]};
const SUBST_FAM=[["elec","Électricité"],["pv","Photovoltaïque"],["plomberie","Plomberie"],["sanitaire","Sanitaire"],["ccv","Chauffage, clim, VMC"],["connect","Maison connectée"],["droguerie","Droguerie, fixation"],["outillage","Outillage"],["epi","EPI"]];
const SUBST_EQUIV=[
 ["Coffrets modulaires","Drivia","Resi9","Gamma, Volta","Le pas des rails est standard, mais les portes, plastrons et accessoires restent propres à chaque coffret."],
 ["Disjoncteurs et différentiels","DX3","Resi9","Gamme modulaire Hager","Ne pas mélanger deux marques sur une même rangée : peignes et raccordements par le haut ne sont pas compatibles."],
 ["Peignes d'alimentation","Peignes DX3 / Drivia","Peignes Resi9","Peignes Hager","Chaque marque a son propre peigne (dents, entraxe, détrompeurs) : peigne de la marque des appareils, toujours."],
 ["Appareillage (prises, interrupteurs)","Céliane, dooxie, Mosaic","Odace, Unica","gallery","Les plaques de finition ne vont que sur les mécanismes de leur gamme : on change mécanisme + plaque ensemble."],
 ["Boîtes d'encastrement","Batibox","Multifix","—","Les boîtes sont au standard Ø 67 mm, entraxe 71 mm : elles acceptent l'appareillage de toutes les marques."],
 ["Prises et bornes de recharge","Green'up","Mureva EVlink, EVlink","witty","Le différentiel demandé (type A ou F, protection courant continu) dépend du modèle : lire la notice de la borne choisie."],
 ["Connecté","with Netatmo","Wiser","Micromodules Hager","Protocoles différents d'une marque à l'autre : rester sur la marque de la box du client, ou passer par une box multi-protocole."]
];
const RP_FIL={"1,5":8.55,"2,5":11.9,"4":15.5,"6":22.9,"10":36.3,"16":50.3};
const RP_GAINE=[[16,30],[20,52],[25,88],[32,155]];
const RP_CAB=[
 ["U1000 R2V (« R2V »)","Câble rigide multiconducteur","Apparent, encastré, sous conduit ; enterré seulement sous fourreau (TPC)"],
 ["H07V-U / H07V-R","Fil rigide (U = un brin, R = plusieurs)","Toujours sous gaine ICTA / IRL ou en goulotte"],
 ["H07V-K","Fil souple","Raccordements en tableau, goulotte"],
 ["H07RN-F","Câble souple caoutchouc","Rallonges, chantier, extérieur, appareils mobiles"],
 ["AR2V","Comme le R2V, âme aluminium","Grosses sections (branchement) : section plus forte qu'en cuivre"],
 ["« 3G2,5 »","3 conducteurs dont 1 vert/jaune, 2,5 mm²","3G = mono (phase, neutre, terre) · 5G = tri (3 phases, neutre, terre)"]
];
const RP_SECTIONS=[
 ["rpsec","Sections et calibres","zap"],["rpcab","Désignation des câbles","cable"],["rpgaine","Gaines ICTA / IRL","cable"],
 ["rptube","Tubes : cuivre, PER, multicouche","pipe"],["rpfil","Filetages gaz (BSP)","pipe"],["rpevac","Évacuation PVC","drop"],["rpbal","Chauffe-eau électrique","drop"]
];
const rpMax=(d,s)=>Math.floor(RP_GAINE.find(g=>g[0]===d)[1]/RP_FIL[s]);
function reperesView(){
 const q=state.rpq||"";
 return `<div class="cphead"><div><h1>Repères pro</h1><p class="qhint" style="margin:0">Les correspondances qu'on te demande toute la journée : sections, calibres, diamètres, filetages, évacuations, ballons.</p></div></div>
 <section class="card"><label class="qf" for="rpq"><span>Filtrer les tableaux</span><input type="search" id="rpq" placeholder="ex. 20/27, PER 20, 2,5, ICTA 25, lave-linge…" value="${esc(q)}" autocomplete="off"></label>
 <div class="chips" style="margin-top:10px">${RP_SECTIONS.map(([id,t,ic])=>`<button type="button" class="chip" data-rpgo="${id}">${I(ic)}${esc(t)}</button>`).join("")}</div></section>
 <div class="rpgrid">
 ${rpTable("rpsec","Sections et calibres (cuivre, logement)","zap",["Section (mm²)","Disjoncteur","Usages courants"],RP_SEC.map(r=>[r[0],r[2]+" A",r[3]]),"Ligne longue (plus de 25 à 30 m) : vérifier la chute de tension dans la Boîte à outils. Plaque, lave-linge : différentiel 30 mA type A.")}
 ${rpTable("rpcab","Désignation des câbles","cable",["Désignation","C'est quoi","Pose"],RP_CAB,"Couleurs : bleu = neutre · vert/jaune = terre · phase = marron, noir, rouge…")}
 ${rpTable("rpgaine","Gaines ICTA / IRL : nombre de fils maxi","cable",["Gaine","Fils 1,5","Fils 2,5","Fils 4","Fils 6","Fils 10"],RP_GAINE.map(([d])=>["Ø "+d,...["1,5","2,5","4","6","10"].map(s=>rpMax(d,s)||"—")]),"Fils H07V-U, règle du tiers. Mélange de sections : calcul « Quelle gaine pour mes fils ? » dans la Boîte à outils.")}
 ${rpTable("rptube","Tubes : cuivre, PER, multicouche","pipe",["Ø intérieur (mm)","Cuivre","PER","Multicouche","Filetage habituel","Usage"],RP_TUBE,"Équivalence au débit (Ø intérieur proche), pas au raccord : chaque matériau garde ses propres raccords. Cuivre noté Ø intérieur / Ø extérieur, PER et multicouche Ø extérieur × épaisseur.")}
 ${rpTable("rpfil","Filetages gaz (BSP)","pipe",["Appellation","Pouces","Ø ext. du filet (mm)","Usages courants"],RP_FIL_G,"« 20/27 » = 3/4\" : le nom vient de l'ancien tube acier (Ø int. / Ø ext.), pas du filet lui-même.")}
 ${rpTable("rpevac","Évacuation PVC : diamètres","drop",["Appareil","Ø PVC (mm)","À savoir"],RP_EVAC,"")}
 ${rpTable("rpbal","Chauffe-eau électrique : repères","drop",["Personnes","Capacité","Résistance (env.)"],RP_BAL,"Repère d'environ 50 L par personne, à ajuster selon les habitudes (bain, douches longues). Raccordement : 2,5 mm² / 20 A, contacteur heures creuses, groupe de sécurité 7 bar en 20/27.")}
 </div>`;
}
function rpFilter(){const g=document.getElementById("rpq");if(!g)return;const ws=norm(g.value.trim().replace(/,/g,".")).split(/\s+/).filter(Boolean).map(w=>w.replace(/\./g,","));
 document.querySelectorAll(".rpcard").forEach(c=>{let n=0;c.querySelectorAll("tbody tr").forEach(tr=>{const ok=!ws.length||ws.every(w=>tr.dataset.rp.includes(w));tr.style.display=ok?"":"none";if(ok)n++;});c.style.display=ws.length&&!n?"none":"";});}
function reperesBind(){const g=document.getElementById("rpq");if(g){g.addEventListener("input",()=>{state.rpq=g.value;rpFilter();});rpFilter();}
 if(state.rpgo){const el=document.getElementById(state.rpgo);state.rpgo="";if(el){el.scrollIntoView({block:"start"});el.classList.add("rpflash");setTimeout(()=>el.classList.remove("rpflash"),1600);}}}
const rpNum=s=>parseFloat(String(s).replace(",","."));
const rpBtn=(go,t,sub)=>`<button type="button" class="rphit" data-view="outils" data-rpgo="${go}">${I("list")}<span>${esc(t)}<small>${esc(sub)}</small></span></button>`;
function rpProHits(raw){
 const q=norm(raw).replace(/,/g,".").replace(/\s+/g," ").trim(),out=[];
 // Câble « 3G2,5 », « 5G6 », « R2V 3G1.5 »
 const mc=q.match(/(\d+)\s*g\s*(\d+(?:\.\d+)?)/);
 if(mc){const n=+mc[1],s=rpNum(mc[2]),r=RP_SEC.find(x=>x[1]===s);
  out.push(rpBtn("rpsec",`Câble ${n}G${String(s).replace(".",",")} : ${n} conducteurs dont 1 vert/jaune`,r?`${r[0]} mm² → disjoncteur ${r[2]} A · ${r[3]}`:`Section ${String(s).replace(".",",")} mm²`+(n===5?" · triphasé (3 phases, neutre, terre)":"")));}
 // Section seule « 2,5 mm² », « 6mm2 »
 const ms=!mc&&q.match(/(\d+(?:\.\d+)?)\s*(mm2|mm²|mm\b|carre)/);
 if(ms){const r=RP_SEC.find(x=>x[1]===rpNum(ms[1]));if(r)out.push(rpBtn("rpsec",`${r[0]} mm² → disjoncteur ${r[2]} A`,r[3]));}
 // Calibre « disjoncteur 20A », « 32 A »
 const ma=q.match(/(\d+)\s*a\b/);
 if(ma&&!/pv|onduleur|batterie/.test(q)){const a=+ma[1],r=RP_SEC.find(x=>x[2]===a);
  if(r)out.push(rpBtn("rpsec",`Disjoncteur ${a} A → câble ${r[0]} mm² mini (cuivre)`,r[3]));
  else if(a===10)out.push(rpBtn("rpsec","Disjoncteur 10 A → 1,5 mm²","Ancien calibre éclairage ; aujourd'hui 16 A en 1,5 mm²"));}
 // Gaine « ICTA 20 », « IRL 25 », « gaine 16 »
 const mg=q.match(/(icta|irl|gaine|conduit)\s*(?:o|ø)?\s*(\d+)/);
 if(mg){const d=+mg[2],g=RP_GAINE.find(x=>x[0]===d);
  out.push(rpBtn("rpgaine",`Gaine Ø ${d}`,g?`Maxi ${rpMax(d,"1,5")} fils 1,5 · ${rpMax(d,"2,5")} fils 2,5 · ${rpMax(d,"4")} fils 4 · ${rpMax(d,"6")||"—"} fils 6`:"Voir le tableau des gaines"));}
 // Filetage « 20/27 », « 3/4" »
 const mf=q.match(/(\d+)\s*[\/x]\s*(\d+)/);
 const fg=mf&&RP_FIL_G.find(x=>x[0]===mf[1]+"/"+mf[2]);
 if(fg)out.push(rpBtn("rpfil",`Filetage ${fg[0]} = ${fg[1]}`,fg[3]));
 const mp=q.match(/\b(1\/4|3\/8|1\/2|3\/4)\s*("|pouce)?|(\d)\s*("|pouce)/);
 if(mp&&!fg){const p=(mp[1]||mp[3]);const f=RP_FIL_G.find(x=>x[1].replace('"',"")===p);if(f)out.push(rpBtn("rpfil",`${f[1]} = ${f[0]}`,f[3]));}
 // Cuivre « 14/16 », « cuivre 14 »
 const cu=mf&&!fg&&RP_TUBE.find(x=>x[1]===mf[1]+"/"+mf[2]);
 const mcu=!cu&&q.match(/(cuivre|cu)\s*(\d+)/),cu2=mcu&&RP_TUBE.find(x=>x[1].split("/").includes(mcu[2]));
 const tc=cu||cu2;
 if(tc)out.push(rpBtn("rptube",`Cuivre ${tc[1]} ↔ PER ${tc[2]} ↔ multicouche ${tc[3]}`,`Ø int. ${tc[0]} mm · ${tc[5]}`));
 // PER / multicouche « PER 16 », « multicouche 20 »
 const mper=q.match(/(per|pex)\s*(\d+)/),mmc=q.match(/(multicouche|mc)\s*(\d+)/);
 if(mper){const t=RP_TUBE.find(x=>x[2].startsWith(mper[2]+" "));if(t)out.push(rpBtn("rptube",`PER ${t[2]} ↔ cuivre ${t[1]} ↔ multicouche ${t[3]}`,`Ø int. ${t[0]} mm · ${t[5]}`));}
 if(mmc){const t=RP_TUBE.find(x=>x[3].startsWith(mmc[2]+" "));if(t)out.push(rpBtn("rptube",`Multicouche ${t[3]} ↔ cuivre ${t[1]} ↔ PER ${t[2]}`,`Ø int. ${t[0]} mm · ${t[5]}`));}
 // Évacuation « PVC 40 », « evacuation 32 »
 const me=q.match(/(pvc|evacuation|evac|siphon|bonde)\s*(\d+)/);
 if(me){const r=RP_EVAC.filter(x=>x[1].split(/\D+/).includes(me[2]));if(r.length)out.push(rpBtn("rpevac",`PVC Ø ${me[2]}`,r.map(x=>x[0]).join(" · ")));}
 // Ballon « ballon 200L », « chauffe-eau 150 », « 300 l »
 const mb=q.match(/(\d{2,3})\s*l\b/)||(/(ballon|chauffe|cumulus|ce\b)/.test(q)&&q.match(/(\d{2,3})/));
 if(mb){const v=+mb[1],r=RP_BAL.find(x=>parseInt(x[1])>=v)||RP_BAL[RP_BAL.length-1];if(v>=50)out.push(rpBtn("rpbal",`Chauffe-eau ${v} L : environ ${r[0]} personnes`,`Résistance env. ${r[2]} · 2,5 mm² / 20 A · groupe de sécurité 20/27`));}
 // Désignation de câble seule
 if(!mc&&/\b(r2v|u1000|h07|ar2v|h07rn|ho7)\b/.test(q)){const r=RP_CAB.find(x=>norm(x[0]).replace(/[-\s]/g,"").includes(q.match(/\b(r2v|u1000|h07rn|h07|ar2v|ho7)\b/)[1].replace("ho7","h07")));if(r)out.push(rpBtn("rpcab",r[0],r[1]+" · "+r[2]));}
 return out;
}
const OT_CAT={rpsec:"elec pv connect ccv",otpiece:"elec connect",rpcab:"elec pv connect",otrj:"elec connect",rpgaine:"elec connect",otmou:"elec connect",otpouce:"plomb sani ccv",rptube:"plomb sani ccv",rpfil:"plomb sani ccv",rpevac:"plomb sani",rpbal:"ccv plomb sani",otvmc:"ccv"};
const otShow=id=>{const f=state.clc||"elec";return f==="tout"||!OT_CAT[id]||OT_CAT[id].split(" ").includes(f);};
function outilsRpView(){
 const q=state.rpq||"";
 const bal=rpTable("rpbal","Chauffe-eau électrique : capacité","drop",["Personnes","Capacité","Résistance (env.)"],RP_BAL,"Repère d'environ 50 L par personne, à ajuster selon les habitudes (bain, douches longues). Raccordement : 2,5 mm² / 20 A, contacteur heures creuses, groupe de sécurité 7 bar en 20/27.").replace(/<\/section>$/,()=>OT_CE+"</section>");
 return `<div class="cphead"><button type="button" class="ghost sm" data-view="fiche">${I("back")}<span>Retour au conseil</span></button><div><h1>Outils et repères</h1><p class="qhint" style="margin:0">Calculs rapides et correspondances pro : sections, calibres, câbles, gaines, diamètres, filetages, évacuations, ballons. Raccourci : touche « / » pour chercher.</p></div></div>
 <section class="card"><label class="qf" for="rpq"><span>Filtrer les tableaux de repères (la catégorie choisie dans les calculs filtre aussi les tableaux)</span><input type="search" id="rpq" placeholder="ex. 20/27, PER 20, 2,5, ICTA 25, lave-linge, séjour…" value="${esc(q)}" autocomplete="off"></label>
 <div class="chips" style="margin-top:10px">${OT_SECTIONS.filter(([id])=>id==="otcalc"||otShow(id)).map(([id,t,ic])=>`<button type="button" class="chip" data-rpgo="${id}">${I(ic)}${esc(t)}</button>`).join("")}</div></section>
 <div id="otcalc" style="scroll-margin-top:90px">${calcsView()}</div>
 ${OT_GROUPS(bal).map(([g,cards])=>{const v=cards.filter(([id])=>otShow(id));return v.length?`<h2 class="sub">${g}</h2><div class="${v.length>1?"two":"rpgrid"}">${v.map(c=>c[1]).join("")}</div>`:"";}).join("")}
 <section class="card"><div class="cardhead"><h2 class="cardtitle">Glossaire</h2><button type="button" class="ghost sm" data-view="glossaire">${I("list")}<span>Ouvrir le glossaire de toutes les formations</span></button></div></section>`;
}
function rpOutBind(){document.querySelectorAll(".rpcard tbody tr:not([data-rp])").forEach(tr=>{tr.dataset.rp=norm(tr.textContent);});
 const g=document.getElementById("rpq");if(g){g.addEventListener("input",()=>{state.rpq=g.value;rpFilter();});rpFilter();}
 if(state.rpgo){const id=state.rpgo;state.rpgo="";setTimeout(()=>{const el=document.getElementById(id);if(el){el.scrollIntoView({block:"start"});el.classList.add("rpflash");setTimeout(()=>el.classList.remove("rpflash"),1600);}},30);}}
const PN_FAM=[["tout","Toutes","list"],["elec","Électricité","zap"],["ccv","Chauffage, clim, eau chaude","rad"],["plomb","Plomberie","pipe"],["pv","Photovoltaïque","sun"],["connect","Maison connectée","rss"]];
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
const pnLink=cat=>DIAG.some(d=>d.cats.includes(cat))?`<button type="button" class="ghost sm pnlink" data-pnopen="${cat}">${I("meter")}<span>Mesures à faire pour diagnostiquer</span></button>`:"";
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
const ORDER=["pac","clim","chauffage","plancher","ecs","vmc","pv","irve","prot","appareillage","cables","eclairage","regul"];
const STD_SUB={N:"N",C:"C",O:"O"};
const UNIV=CATALOG.filter(c=>c.subs.length).map(c=>[c.name,c.subs]);
const catById=id=>CATALOG.find(c=>c.id===id);
const univOf=k=>(UNIV.find(u=>u[1].includes(k))||["",[]])[0];
const sameSet=(a,b)=>Array.isArray(a)&&a.length===b.length&&b.every(x=>a.includes(x));
const flatOrder=()=>state.catOrder.flatMap(id=>state.subOrder[id]);
function cartHost(){try{return window.top!==window&&window.parent.comptoirRecap||null}catch(e){return null}}
function cartAdd(b){const h=cartHost();if(h){h.ajouter({fiche:b.fam,famille:b.catId,titre:(b.label?b.label+" — ":"")+b.title,piece:b.room||"",outil:1,lignes:b.lines.map(l=>({nom:l.name,qte:l.qty,unite:l.u}))});return;}state.cart.push(b);}
function save(){try{localStorage.setItem("atc2",JSON.stringify({answers:state.answers,panel:state.panel,dark:state.dark,catOrder:state.catOrder,subOrder:state.subOrder,qty:state.qty,cart:state.cart,tb:state.tb,rooms:state.rooms,house:state.house}));}catch(e){}}
function missingQ(cat){const a=answersFor(cat);return visQ(cat).map((q,i)=>({q,i})).filter(({q})=>a[q.id]===undefined&&!(cat==="chauffage"&&HMULTI()&&q.id==="piece"));}
function numIn(q,sel){const k=state.cat+"."+q.id,u=NUMQ[k];if(!u)return "";const cv=NUMCV[k],v=cv?(sel[q.id+"_n"]||""):(sel[q.id]!==undefined&&!q.opts.some(o=>o[0]===sel[q.id])?sel[q.id]:"");return `<label class="qnum"><span>Valeur exacte</span><input type="number" inputmode="decimal" min="0" step="any" data-qn="${q.id}" value="${esc(String(v))}" placeholder="—"><span>${u}</span></label>`;}
function chipDf(sel,q,v){return sel[q.id]===undefined&&qDef(state.cat,q)===v?' data-df="1" title="Valeur par défaut : à confirmer avec le client"':"";}
const $=id=>document.getElementById(id);
async function copy(txt,el,msg){try{await navigator.clipboard.writeText(txt);el.textContent=msg;}catch(e){el.textContent="Copie refusée par le navigateur.";}}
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
const tvA=(n,cls="tvl")=>`<a class="${cls}" href="${TV_SEARCH(tvq(n))}" target="_blank" rel="noopener" title="Voir sur Téréva">${esc(n)}<span aria-hidden="true"> ↗</span></a>`;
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
const FVL={elec:["#ff1744","Alimentation électrique"],ecl:["#ffd600","Éclairage"],pri:["#2979ff","Prises"],cmd:["#c6ff00","Commande / fil pilote"],bus:["#00e676","Bus / données"],frigo:["#00e5ff","Liaison frigorifique"],cond:["#9e9e9e","Condensats"],ef:["#1e88e5","Eau froide"],ec:["#e53935","Eau chaude"],chauf:["#ff6d00","Eau de chauffage"],evac:["#757575","Évacuation"],air:["#050505","Gaine d'air"],gaz:["#fdd835","Gaz"],pluie:["#26c6da","Eau de pluie"],dc:["#d500f9","Courant continu (DC)"],coax:["#64748b","Câble coaxial"]};
const FV_LOW={ef:1,ec:1,chauf:1,evac:1,gaz:1,pluie:1,cond:1};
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
let RC={client:"",chantier:"",date:""};
function rcSave(){try{localStorage.setItem("atc2rc",JSON.stringify(RC))}catch(e){}}
let DOS=[];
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
const TB_DEF={surface:90,phase:"mono",kva:9,hc:"oui",paraf:"oui",delest:"non",
  ecl:12,tele:0,prS:6,prD:4,prT:1,prSec:"25",cuisine:6,
  ll:1,lv:1,sl:0,four:1,plaque:1,congel:0,ce:1,vmc:1,volets:0,ext:0,
  chauf:6000,plancher:0,pacAA:1,pacAAcal:20,pacAE:0,pacAEcal:32,irve:"non",com:"oui",pcmod:"tableau"};
function tbConf(){state.tb=Object.assign({},TB_DEF,state.tb||{});const t=state.tb;
 if(!Array.isArray(t.rooms))t.rooms=tbRoomsFromHouse();
 if(t.rooms.length){const T=tbRoomTotals(t.rooms);t.ecl=T.ecl;t.prS=T.prS;t.prD=T.prD;t.prT=T.prT;t.cuisine=T.pt;t.rj=T.rj;if(T.area>0)t.surface=T.area;}
 return t;}
const SEC_OF={2:"1,5",10:"1,5",16:"1,5",20:"2,5",25:"4",32:"6",40:"10"};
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
function tbRoomType(n){const s=norm(String(n||""));
 if(/sejour|salon|living|salle a manger/.test(s))return "sejour";if(/cuisine/.test(s))return "cuisine";if(/chambre/.test(s))return "chambre";
 if(/bain|douche|salle d.eau|sdb/.test(s))return "sdb";if(/wc|toilette/.test(s))return "wc";if(/entree|couloir|degagement|circulation|palier/.test(s))return "entree";
 if(/bureau/.test(s))return "bureau";if(/garage|atelier/.test(s))return "garage";if(/cellier|buanderie/.test(s))return "cellier";return "autre";}
function tbNorm(r){const t=r.type||tbRoomType(r.n),a=+r.area||0;
 const m={sejour:{ecl:1,prS:(a>28?7:5)+2,pt:0,rj:2},cuisine:a<4?{ecl:1,prS:0,pt:3}:{ecl:1,prS:2,pt:4},chambre:{ecl:1,prS:3,pt:0,rj:1},bureau:{ecl:1,prS:3,pt:0,rj:1},
  sdb:{ecl:1,prS:1,pt:0},wc:{ecl:1,prS:0,pt:0},entree:{ecl:1,prS:a>4?1:0,pt:0},garage:{ecl:1,prS:1,pt:0},cellier:{ecl:1,prS:a>4?1:0,pt:0},autre:{ecl:1,prS:a>4?1:0,pt:0}}[t];
 m.rj=m.rj||0;return m;}
const tbSoc=r=>(+r.prS||0)+2*(+r.prD||0)+3*(+r.prT||0);
function tbNormCheck(r){const m=tbNorm(r),out=[];if((+r.ecl||0)<m.ecl)out.push(`${m.ecl} PL`);if(tbSoc(r)+(+r.pt||0)<m.prS+m.pt)out.push(`${m.prS+m.pt} PC`);if((+r.pt||0)<m.pt)out.push(`${m.pt} plan de travail`);if((+r.rj||0)<m.rj)out.push(`${m.rj} RJ45`);return out;}
function tbApplyNorm(R){return R.map(r=>{const m=tbNorm(r);return {...r,type:r.type||tbRoomType(r.n),ecl:m.ecl,prS:m.prS,prD:0,prT:0,pt:m.pt,rj:m.rj};});}
let TBP=null;
function tbpDispose(){if(TBP){cancelAnimationFrame(TBP.raf);TBP.ro&&TBP.ro.disconnect();TBP.renderer.dispose();TBP=null;}}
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
function tbpWalls(o,doors){
 const G=0.45,eq=(a,b)=>Math.abs(a-b)<1e-6,segs=[];
 [["z",o.z,o.x,o.x+o.w],["z",o.z+o.d,o.x,o.x+o.w],["x",o.x,o.z,o.z+o.d],["x",o.x+o.w,o.z,o.z+o.d]].forEach(([ax,v,a,b])=>{
  let parts=[[a,b]];doors.filter(dr=>dr.ax===ax&&eq(dr.v,v)&&dr.c>a&&dr.c<b).forEach(dr=>{parts=parts.flatMap(([p,q])=>dr.c-G>p&&dr.c+G<q?[[p,dr.c-G],[dr.c+G,q]]:[[p,q]]);});
  parts.forEach(([p,q])=>segs.push({ax,v,a:p,b:q}));
 });return segs;
}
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
function calcRun(c){const vals={};document.querySelectorAll(`[data-c="${c}"]`).forEach(x=>vals[x.name]=x.value);const o=$("out-"+c);if(o)o.innerHTML=CALC[c](vals);}
function outilsBind(){calcsBind();if(typeof rpOutBind==="function")rpOutBind();const sq=$("subq");if(sq){sq.addEventListener("input",()=>{state.subq=sq.value;substFilter();});substFilter();}CALC_UI.forEach(([c,,,fields])=>{fields.forEach(([t,k,,def])=>{if(t==="sel"){const el=$(`c-${c}-${k}`);if(el&&k==="s"&&c==="cdt")el.value="2.5";}});calcRun(c);});
  const g=$("glq");if(g)g.addEventListener("input",()=>{const v=norm(g.value.trim());document.querySelectorAll("#gloss .gl").forEach(x=>x.hidden=v&&!x.dataset.g.includes(v));});}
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
const HPRESET=[["sejour",30,1],["cuisine",12,1],["chambre",11,3],["sdb",6,1],["entree",8,1]];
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
const P3ROOM={sejour:"#fde9c8",chambre:"#dfe8fb",sdb:"#d4f0ef",cuisine:"#fbe0d5",entree:"#ece6f7",bureau:"#e3f1dc",wc:"#e9ecef",garage:"#e2e2de"};
const P3K={
 ecl:{n:"Éclairage",c:"#ffd600",h:2.55},pri:{n:"Prises",c:"#2979ff",h:0.12},chauf:{n:"Chauffage",c:"#ff1744",h:0.32},
 spec:{n:"Circuits spécialisés",c:"#ff6d00",h:0.22},vmc:{n:"VMC — extraction",c:"#050505",h:2.75},vmci:{n:"VMC — insufflation",c:"#050505",h:2.85},air:{n:"VMC — sortie de toit / air neuf",c:"#050505",h:2.95},cmd:{n:"Commandes et bus",c:"#c6ff00",h:2.35},frigo:{n:"Liaisons frigorifiques",c:"#00e5ff",h:2.25},
 hydro:{n:"Eau de chauffage",c:"#ff4081",h:0.18},com:{n:"Réseau RJ45",c:"#00e676",h:2.45},pv:{n:"Photovoltaïque",c:"#d500f9",h:2.65},
 ef:{n:"Eau froide",c:"#1565c0",h:0.07},ec:{n:"Eau chaude sanitaire",c:"#e65100",h:0.09},evac:{n:"Évacuations (EU / EV)",c:"#6d4c41",h:0.03}
};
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
const P3VMODES=[["full","Visite complète","Tour du logement puis chaque réseau tracé depuis le tableau"],["tour","Tour du logement","Rotation autour de l'installation complète"],["circ","Circuit sélectionné","Le circuit choisi dans le tableau, tracé pas à pas"]];
let P3VOUT=null;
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
function foncPanel(cat,a){
 const f=FONC[cat]; if(!f) return "";
 const F=f(a); if(!F||!F.s) return "";
 const mc=catOf(cat)==="connect";
 return `<div class="schema fonc" id="foncbox">${cat==="vmc"?vmcDemo():""}${mc?`<p class="sub" style="margin:0 0 6px">Schéma de base de la maison connectée</p>${MC_ARCHI()}`:""}${cat==="pac"?`<p class="sub" style="margin:0 0 6px">Schéma du cycle de la PAC air/eau</p>${PAC_FIG()}`:""}<p class="sub" style="margin:${cat==="vmc"||mc||cat==="pac"?"12px":"0"} 0 6px">Comment ça marche</p><ol class="fsteps">${F.s.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>${F.k&&F.k.length?`<p class="sub" style="margin:10px 0 6px">À retenir</p><ul class="list">${F.k.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}</div>`;
}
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
function tabl(yL,yN,yPE,prot){return sv.box(8,yL-30,96,yPE-yL+60,"Tableau")+sv.disj(19,yL-8,prot)+sv.tx(18,yN+4,"N")+sv.tx(18,yPE+4,"PE");}
const LEG=k=>`<div class="wleg">${k.map(c=>`<span><i style="background:${c==="LIA"?"linear-gradient(90deg,#8d5524 0 33%,#1e63d6 33% 66%,#222 66%)":c==="PE"?`repeating-linear-gradient(90deg,${WC.PE} 0 6px,#f2c200 6px 12px)`:WC[c]}"></i>${{L:"Phase (rouge / marron)",N:"Neutre (bleu)",PE:"Terre (vert-jaune)",R:"Retour lampe (orange, violet…)",R2:"2ᵉ navette / retour",FP:"Fil pilote (noir)",LIA:"Liaison UE → UI : 1 marron, 2 bleu, 3 noir (communication), terre"}[c]}</span>`).join("")}</div>`;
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
const FORMS=[
 ["electricite","Électricité","zap","#c99700","14 modules · différentiels, tableau, sections, conformité · 4 calculateurs","formations/electricite.html"],
 ["chauffage","Chauffage, PAC, eau chaude, VMC, solaire","rad","#e0245e","11 modules · PAC, chaudière, solaire · 5 calculateurs","formations/chauffage.html"],
 ["plomberie","Plomberie","pipe","#43a047","14 modules · cuivre et brasure, relevage · raccords animés · 4 calculateurs","formations/plomberie.html"],
 ["photovoltaique","Photovoltaïque","sun","#f57c00","Modules, calculateurs, examen","formations/photovoltaique.html"],
 ["maison-connectee","Maison connectée","rss","#e64980","10 modules · 4 outils de choix · examen","formations/maison-connectee.html"],
 ["sanitaire","Sanitaire et salle de bain","shower","#0284c7","11 modules · évier et cuisine · 4 calculateurs","formations/sanitaire.html"],
 ["securite","Sécurité, vidéo et portails","camera","#475569","8 modules · vidéosurveillance, alarme, accès, portails · 3 calculateurs","formations/securite.html"]
];
function formationsView(){
 const k=state.fm||FORMS[0][0],f=FORMS.find(x=>x[0]===k)||FORMS[0];
 return `<div class="cphead"><button type="button" class="ghost sm" data-view="catalogue">${I("back")}<span>Catalogue</span></button><div><h1>Formations</h1><p class="qhint" style="margin:0">Les formations expert comptoir, avec leurs quiz et leur progression (enregistrée sur cet appareil).</p></div></div>
 <div class="fmgrid">${FORMS.map(([id,n,ic,c,d])=>`<button type="button" class="fmcard" data-fm="${id}" aria-pressed="${id===f[0]}" style="--c:${c}"><span class="fmic">${I(ic)}</span><span><b>${esc(n)}</b><small>${esc(d)}</small></span></button>`).join("")}
  <a class="fmcard fmdoc" href="https://claude.ai/artifact/VCzm9AFeGzPYhvcH7qBxPN" target="_blank" rel="noopener" style="--c:#e6a800"><span class="fmic">${I("zap")}</span><span><b>Électricité : fiche de révision ↗</b><small>Résumé à part, en complément de la formation</small></span></a></div>
 <section class="card fmframe"><div class="cardhead"><h2 class="cardtitle">${I(f[2])}Formation ${esc(f[1].toLowerCase())}</h2><a class="ghost sm" href="${f[5]}" target="_blank" rel="noopener">Ouvrir en plein écran ↗</a></div>
 <iframe src="${f[5]}" title="Formation ${esc(f[1])}" loading="lazy"></iframe></section>`;
}
function fromHash(){if(location.hash==="#calculs"){state.view="outils";return;}const hh=location.hash.slice(1);if(!hh||hh==="catalogue"){state.view="catalogue";return;}if(hh.startsWith("famille-")&&catById(hh.slice(8))){state.view="famille";state.openCat=hh.slice(8);return;}if(["#panier","#tableau","#outils","#plan3d","#glossaire","#formations","#pannes","#substitutions","#reperes"].includes(location.hash)){state.view=location.hash.slice(1);return;}state.view="fiche";const h=location.hash.slice(1).split("-");if(CATS[h[0]])state.cat=h[0];if(h[1]==="probleme"||h[1]==="choisir")state.mode=h[1];}

export {SUBST_NORM, substFor, SUBST_LVL, substLvl, SUBST_LVLTXT, SUBST_FAM, SUBST_EQUIV, RP_FIL, RP_GAINE, RP_CAB, RP_SECTIONS, rpMax, reperesView, rpFilter, reperesBind, rpNum, rpBtn, rpProHits, OT_CAT, otShow, outilsRpView, rpOutBind, PN_FAM, PN_QUICK, DIAG, pnCalc, pnCard, pannesView, pnRun, pnFilter, pannesBind, pnLink, EP_KINDS, EP_SCENE, EPG_LIST, EPG_ROUND, EPG_REP, EPG, EP_GKINDS, EP_GAMME, EP_GDISPOSE, EP_GINIT, EP_G2D, ORDER, STD_SUB, UNIV, catById, univOf, sameSet, flatOrder, cartHost, cartAdd, save, missingQ, numIn, chipDf, $, copy, renderTop, mvButtons, familyCard, FAMGUIDE, crumbs, catalogueView, familleView, ficheHead, chooseView, BRAND_INFO, tvA, substList, substSay, substItem, substBlock, substText, substPage, substView, substFilter, FVK, FVL, FV_LOW, fvScene, FVR, fvDispose, fvPrep, fvRoute, fvVizCard, fvPlan, fvMake, fv3D, FVM, fvmClose, fvmKey, fvOpen, ondCtx, ondKind, ondParts, OND_W, ondVizCard, ondPlan, ONDR, ondDispose, ond3D, PFICHE, PMR, pmClose, pmKey, pmOpen, pmBuild, ondCompare, brandCard, kitView, readKit, cartBlocks, RC, rcSave, DOS, dosSave, dosLabel, dosSwitch, dosDrop, specOf, rcHead, cartCSV, dosHTML, cartPage, pickRows, pickText, cartText, safetyBanner, problemView, renderSide, TB_DEF, tbConf, SEC_OF, agcp, liaisonSec, tbCircuits, aval, tbBuild, tbNomenclature, tbRoomType, tbNorm, tbSoc, tbNormCheck, tbApplyNorm, TBP, tbpDispose, tbpLayout, tbpWalls, tbpItems, TBP_FLOOR, tbPlan3D, tbPlan2D, tbPlanCard, tbRoomsFromHouse, TBR_COLS, tbRoomTotals, tbRoomsCard, TBR, tbDispose, tbModInfo, tb3D, tbUnifilaire, tbVizCard, tbView, tbBind, calcRun, outilsBind, render, HPRESET, hQrow, roomsSummary, roomsBind, codesCard, codesFilter, P3ROOM, P3K, P3LOTS, p3Lots, p3InLot, P3NORM, P3DEF, p3H, p3Model, P3V, p3TblTitle, p3NormHTML, p3LotSet, p3Rows, p3LotSel, plan3dView, P3R, p3Load, p3Fail, p3Dispose, plan3dBind, p3Scene, p3Room, p3RoomSel, p3SetHL, p3ElInfo, p3Apply, p3BubBuild, p3BubUpdate, p3Plan, p3PlanHL, P3VMODES, P3VOUT, p3VidPanel, p3VidOut, p3Sum, p3Steps, p3Prog, p3AnimStart, p3AnimFrame, p3AnimAfter, p3AnimStop, p3RecDone, p3Download, p3VidOutBind, p3VidBind, p3VidRefresh, vmcDemo, foncPanel, WC, sv, svgWrap, tabl, LEG, wiring, lab, BW, GAP, chain, CAB, splitWiring, schemaFor, chainUE, schemaPanel, bind, skipClick, bindDrag, closeMenu, goCat, searchHits, codeHits, search, MC_ARCHI, SCH_PAC, PAC_FIG, PLV, VAN, SAN_VOL, SAN_EVAC, PLV_BY, plvCard, glossView, glossBind, calcsView, xkRun, calcsBind, FORMS, formationsView, fromHash};
