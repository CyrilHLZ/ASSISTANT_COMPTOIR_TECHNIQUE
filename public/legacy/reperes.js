/* ======================= REPÈRES PRO ======================= */
/* Tableaux de correspondance rapides + recherche « langage pro » (sections, calibres, diamètres, filetages). */

/* Sections cuivre ↔ disjoncteur (logement, NF C 15-100) */
const RP_SEC=[
 ["1,5",1.5,16,"Éclairage (8 points max), prises 16 A (8 max), volets, VMC, chauffage ≤ 3 500 W"],
 ["2,5",2.5,20,"Prises 16 A (12 max), lave-linge, lave-vaisselle, four, sèche-linge, congélateur, chauffe-eau, chauffage ≤ 4 500 W, plaque en triphasé"],
 ["4",4,25,"Chauffage ≤ 5 750 W, longues lignes (chute de tension)"],
 ["6",6,32,"Plaque de cuisson en monophasé, chauffage ≤ 7 250 W, borne 7,4 kW sur courte distance"],
 ["10",10,40,"Liaison vers un tableau divisionnaire, borne de recharge selon longueur"],
 ["16",16,63,"Liaison tableau / branchement (selon puissance souscrite)"]
];
/* Gaine ICTA / IRL : section utile (règle du tiers), identique au calcul « Quelle gaine ? » */
const RP_FIL={"1,5":8.55,"2,5":11.9,"4":15.5,"6":22.9,"10":36.3,"16":50.3};
const RP_GAINE=[[16,30],[20,52],[25,88],[32,155]];
/* Tubes : diamètre intérieur proche */
const RP_TUBE=[
 ["≈ 10","10/12","12 × 1,1","—","8/13 (1/4\") ou 12/17 (3/8\")","Alimentation d'un seul appareil (lave-mains)"],
 ["≈ 12","12/14","16 × 1,5","16 × 2","12/17 (3/8\") ou 15/21 (1/2\")","Lavabo, WC, bidet, évier"],
 ["≈ 14","14/16","16 × 1,5 (un peu moins) ou 20 × 1,9","16 × 2 ou 20 × 2","15/21 (1/2\")","Distribution de 2 ou 3 appareils"],
 ["≈ 16","16/18","20 × 1,9","20 × 2","15/21 (1/2\") ou 20/27 (3/4\")","Douche, baignoire, nourrice"],
 ["≈ 20","20/22","25 × 2,3","26 × 3","20/27 (3/4\")","Alimentation générale, chauffe-eau, chaudière"],
 ["≈ 26","26/28","32 × 2,9","32 × 3","26/34 (1\")","Arrivée d'eau d'une maison, gros débit"]
];
const RP_FIL_G=[
 ["8/13","1/4\"","13,2","Petits raccords, purgeurs, manomètres"],
 ["12/17","3/8\"","16,7","Robinet d'arrêt WC / lavabo, flexibles"],
 ["15/21","1/2\"","21,0","Robinets, flexibles, vannes de radiateur, compteur"],
 ["20/27","3/4\"","26,4","Lave-linge, groupe de sécurité, chauffe-eau, compteur"],
 ["26/34","1\"","33,2","Arrivée générale, circulateur, nourrice"],
 ["33/42","1\" 1/4","41,9","Chaufferie, gros réseaux"],
 ["40/49","1\" 1/2","47,8","Chaufferie, collectif"],
 ["50/60","2\"","59,6","Collectif, industriel"]
];
const RP_EVAC=[
 ["Lavabo, bidet, lave-mains","32","Siphon 32 avec garde d'eau ≥ 50 mm"],
 ["Douche, baignoire","40","Bonde / siphon 40 (débit de la bonde à vérifier pour une douche à l'italienne)"],
 ["Évier, lave-linge, lave-vaisselle","40","Siphon ou manchette machine en 40"],
 ["WC","100 (80 mini)","Pipe ou manchon du WC ; broyeur : selon notice (souvent 32 à 40)"],
 ["Chute EU / EV","75 à 100","Ventilation primaire en toiture au même diamètre"],
 ["Pente des branchements","1 à 3 cm/m","Moins : bouchage ; plus : siphon qui se vide"]
];
const RP_BAL=[
 ["1 à 2","100 L","1 200 W"],["2 à 3","150 L","1 800 W"],["3 à 4","200 L","2 200 W"],["4 à 5","250 L","2 400 W"],["5 à 6","300 L","3 000 W"]
];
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
const rpTable=(id,title,icon,head,rows,note,cls="")=>`<section class="card rpcard" id="${id}"><h2 class="cardtitle">${I(icon)}${esc(title)}</h2><div class="rpwrap"><table class="rptab ${cls}"><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr data-rp="${esc(norm(r.join(" ")))}">${r.map((c,i)=>`<td${i===0?' class="rpk"':""}>${esc(String(c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${note?`<p class="qhint" style="margin:8px 0 0">${note}</p>`:""}</section>`;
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
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-rpgo]");if(!b||b.dataset.view)return;const el=document.getElementById(b.dataset.rpgo);if(el){el.scrollIntoView({block:"start",behavior:"smooth"});el.classList.add("rpflash");setTimeout(()=>el.classList.remove("rpflash"),1600);}});

/* ---------- Recherche « langage pro » ---------- */
/* Abréviations → mots que connaissent les fiches */
const RP_SYN={icta:"gaine",irl:"tube",tpc:"fourreau",r2v:"cable",u1000:"cable",h07:"fil",ro2v:"cable",per:"per",pex:"per",mc:"multicouche",cu:"cuivre",ce:"chauffe-eau",cet:"thermodynamique",ecs:"eau chaude",ballon:"chauffe-eau",dcl:"eclairage",id:"differentiel",dd:"differentiel",disj:"disjoncteur",pac:"pompe a chaleur",vmc:"vmc",ve:"recharge",irve:"recharge",bs:"bati-support",gs:"groupe de securite",ea:"clapet",ra:"reducteur",vtc:"thermostatique",lv:"lave-vaisselle",ll:"lave-linge"};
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
/* Mots d'une requête pour la recherche classique : abréviations traduites, nombres retirés en second essai */
function rpWords(raw,loose){
 let ws=norm(raw).replace(/[\/]/g," ").split(/\s+/).filter(Boolean).map(w=>RP_SYN[w]||w).join(" ").split(/\s+/);
 if(loose)ws=ws.filter(w=>w.length>=3&&!/\d/.test(w));
 return ws;
}

const OT_CE=`<h3 class="sub">Selon le logement (repères Atlantic)</h3>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Logement</th><th>T1</th><th>T2</th><th>T3</th><th>T4</th><th>T5</th></tr></thead><tbody>
     <tr><td>Besoin à 40 °C</td><td>50 L</td><td>100–150 L</td><td>150–200 L</td><td>200–250 L</td><td>+ 250 L</td></tr></tbody></table></div>
    <p class="qhint" style="margin:0">Consommations moyennes : bain 120 L, douche 40 à 80 L, vaisselle 30 L. Sources : xpair / Aldes (débits), fiches Atlantic Chauffeo / Zeneo, ADEME.</p>
   `;
/* ======================= PAGE FUSIONNÉE : OUTILS ET REPÈRES ======================= */
const OT_SECTIONS=[["otcalc","Calculs","wrench"],["rpsec","Sections et calibres","zap"],["otpiece","Équipement par pièce","list"],["rpcab","Câbles et fils","cable"],["otrj","RJ45","cable"],["rpgaine","Gaines","cable"],["otmou","Moulures","cable"],["otpouce","Pouces ↔ mm","pipe"],["rptube","Tubes","pipe"],["rpfil","Filetages","pipe"],["rpevac","Évacuation","drop"],["rpbal","Chauffe-eau","drop"],["otvmc","VMC","drop"]];

const OT_CAT={rpsec:"elec pv connect ccv",otpiece:"elec connect",rpcab:"elec pv connect",otrj:"elec connect",rpgaine:"elec connect",otmou:"elec connect",otpouce:"plomb sani ccv",rptube:"plomb sani ccv",rpfil:"plomb sani ccv",rpevac:"plomb sani",rpbal:"ccv plomb sani",otvmc:"ccv"};
const otShow=id=>{const f=state.clc||"elec";return f==="tout"||!OT_CAT[id]||OT_CAT[id].split(" ").includes(f);};
const RP_POUCE=[["1/8\"","un huitième","3,18","—","—"],["1/4\"","un quart","6,35","8/13 (Ø filet ≈ 13,2)","6,35"],["3/8\"","trois huitièmes","9,53","12/17 (Ø filet ≈ 16,7)","9,52"],["1/2\"","un demi","12,70","15/21 (Ø filet ≈ 21,0)","12,70"],["5/8\"","cinq huitièmes","15,88","—","15,88"],["3/4\"","trois quarts","19,05","20/27 (Ø filet ≈ 26,4)","19,05"],["7/8\"","sept huitièmes","22,23","—","22,22"],["1\"","un pouce","25,40","26/34 (Ø filet ≈ 33,2)","—"],["1\" 1/8","un pouce un huitième","28,58","—","28,58"],["1\" 1/4","un pouce un quart","31,75","33/42 (Ø filet ≈ 41,9)","—"],["1\" 1/2","un pouce et demi","38,10","40/49 (Ø filet ≈ 47,8)","—"],["2\"","deux pouces","50,80","50/60 (Ø filet ≈ 59,6)","—"]];
function OT_GROUPS(bal){
 const pouce=rpTable("otpouce","Pouces ↔ millimètres (quarts, demis, huitièmes)","pipe",["Pouces","Se dit","mm exacts","Filetage gaz du même nom","Tube cuivre frigo (Ø ext. mm)"],RP_POUCE,"1 pouce = 25,4 mm. Piège : un filetage gaz « 1/2\" » ne mesure pas 12,7 mm ; son nom vient de l'ancien tube acier, on mesure ≈ 21 mm sur le filet (d'où « 15/21 »). Le tube cuivre frigorifique (clim, PAC), lui, est vraiment au Ø extérieur en pouces : liaisons 1/4 – 3/8, 1/4 – 1/2, 3/8 – 5/8.");
 const sec=rpTable("rpsec","Sections et calibres (cuivre, logement)","zap",["Section (mm²)","Disjoncteur","Usages courants"],RP_SEC.map(r=>[r[0],r[2]+" A",r[3]]),"Ligne longue (plus de 25 à 30 m) : vérifier la chute de tension avec le calcul ci-dessus. Plaque, lave-linge : différentiel 30 mA type A.");
 const tube=rpTable("rptube","Tubes : cuivre, PER, multicouche","pipe",["Ø intérieur (mm)","Cuivre","PER","Multicouche","Filetage habituel","Usage"],RP_TUBE,"Équivalence au débit (Ø intérieur proche), pas au raccord : chaque matériau garde ses propres raccords. Cuivre noté Ø intérieur / Ø extérieur, PER et multicouche Ø extérieur × épaisseur.");
 const fil=rpTable("rpfil","Filetages gaz (BSP)","pipe",["Appellation","Pouces","Ø ext. du filet (mm)","Usages courants"],RP_FIL_G,"« 20/27 » = 3/4\" : le nom vient de l'ancien tube acier (Ø int. / Ø ext.), pas du filet lui-même.");
 const evac=rpTable("rpevac","Évacuation PVC : diamètres","drop",["Appareil","Ø PVC (mm)","À savoir"],RP_EVAC,"");
 return [["Électricité",[["rpsec",sec],["otpiece",`<section class="card rpcard" id="otpiece"><h2 class="cardtitle">Équipement minimal par pièce (NF C 15-100)</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Pièce</th><th>Prises 2P+T</th><th>Éclairage / RJ45</th></tr></thead><tbody>
     <tr><td><b>Séjour</b></td><td>5 sous 28 m², 7 au-delà, + 2 près des RJ45</td><td>1 point lumineux · 2 RJ45 juxtaposées</td></tr>
     <tr><td><b>Chambre</b></td><td>3, quelle que soit la surface</td><td>1 point lumineux commandé à l'entrée · 1 RJ45</td></tr>
     <tr><td><b>Cuisine</b></td><td>3 sous 4 m² ; 6 au-delà, dont 4 en plan de travail (circuit dédié 2,5 mm²)</td><td>1 point lumineux ; prise hotte à 1,80 m (option)</td></tr>
     <tr><td><b>Autres pièces > 4 m²</b> (hors WC)</td><td>1 (salle de bain : hors volumes)</td><td>1 point lumineux</td></tr>
     <tr><td><b>Extérieur</b></td><td>—</td><td>1 point lumineux au-dessus de chaque accès</td></tr></tbody></table></div>
    <h3 class="sub">Hauteurs</h3>
    <ul class="list"><li>Prises 16 / 20 A : axe entre 5 cm et 1,30 m du sol fini ; prises 32 A : 12 cm minimum.</li><li>Plan de travail : 8 cm minimum au-dessus ; jamais au-dessus de l'évier ou des plaques.</li><li>Interrupteurs et commandes : entre 0,90 et 1,30 m.</li><li>RJ45 et TV : 1,30 m maximum, à côté d'une prise de courant.</li></ul>
    <p class="qhint" style="margin:0">Sources : guides Legrand « prises de courant » et « hauteur des prises », 123elec, Saint-Gobain.</p>
   </section>`],["rpcab",`<section class="card rpcard" id="rpcab"><h2 class="cardtitle">Câbles et fils électriques</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Désignation</th><th>Ce que c'est</th><th>Usage</th></tr></thead><tbody>
     <tr><td><b>H07V-U / H07V-R</b></td><td>Fil rigide (unifilaire / câblé), un seul conducteur</td><td>Sous conduit (ICTA, IRL), tableau</td></tr>
     <tr><td><b>H07V-K</b></td><td>Fil souple</td><td>Tableau, liaisons, pontages</td></tr>
     <tr><td><b>U-1000 R2V</b> (« R2V », « RO2V »)</td><td>Câble rigide multiconducteur, gaine PVC noire</td><td>Encastré, apparent, enterré sous fourreau TPC</td></tr>
     <tr><td><b>AR2V</b></td><td>Comme le R2V, âme aluminium</td><td>Branchements, fortes sections</td></tr>
     <tr><td><b>H05VV-F</b></td><td>Câble souple léger</td><td>Cordons d'appareils, intérieur</td></tr>
     <tr><td><b>H07RN-F</b> (« RNF »)</td><td>Câble souple caoutchouc, robuste</td><td>Extérieur, chantier, rallonges, appareils mobiles</td></tr>
     <tr><td><b>H1Z2Z2-K</b></td><td>Câble solaire (anti-UV)</td><td>Côté courant continu du photovoltaïque</td></tr></tbody></table></div>
    <h3 class="sub" style="margin-top:4px">Lire « 3G2,5 » ou « 4X6 »</h3>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Nombre</th><th>Avec vert-jaune (<b>G</b>)</th><th>Sans vert-jaune (<b>X</b>)</th></tr></thead><tbody>
     <tr><td>3</td><td>Vert-jaune + bleu + brun</td><td>Bleu + brun + noir</td></tr>
     <tr><td>4</td><td>Vert-jaune + brun + noir + gris</td><td>Bleu + brun + noir + gris</td></tr>
     <tr><td>5</td><td>Vert-jaune + bleu + brun + noir + gris</td><td>Bleu + brun + noir + gris + noir</td></tr></tbody></table></div>
    <ul class="list qhint"><li><b>Premier chiffre</b> = nombre de conducteurs ; <b>G</b> = avec vert-jaune (terre), <b>X</b> = sans ; <b>dernier chiffre</b> = section en mm².</li><li>3G2,5 = phase + neutre + terre en 2,5 mm² (circuit prises). 5G6 = 3 phases + neutre + terre en 6 mm² (triphasé).</li><li>En logement, la terre est obligatoire : on vend du « G ». Le « X » sert aux commandes ou aux appareils de classe II.</li></ul>
   </section>`],["otrj",`<section class="card rpcard" id="otrj"><h2 class="cardtitle">Câbles de communication (RJ45)</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Appellation</th><th>Nom courant</th><th>Blindage</th></tr></thead><tbody>
     <tr><td><b>U/UTP</b></td><td>UTP</td><td>Aucun</td></tr>
     <tr><td><b>F/UTP</b></td><td>FTP</td><td>Écran aluminium (feuillard) autour des 4 paires</td></tr>
     <tr><td><b>U/FTP</b></td><td>STP</td><td>Écran sur chaque paire</td></tr>
     <tr><td><b>F/FTP</b></td><td>—</td><td>Écran global + écran par paire</td></tr>
     <tr><td><b>S/FTP</b></td><td>SFTP, S-STP</td><td>Tresse globale + écran par paire</td></tr></tbody></table></div>
    <p class="qhint" style="margin:0">Lettre avant le « / » = blindage général (U aucun, F feuillard, S tresse) ; après = blindage des paires. Les anciens noms FTP / STP prêtent à confusion : vérifier le marquage sur la gaine.</p>
    <details class="explain" open><summary>Comprendre FTP, STP… en 1 minute</summary>
     <div class="exgrid">
      <div><b>À quoi sert le blindage ?</b><p>Un câble réseau transporte des signaux très faibles. Les câbles électriques voisins, les moteurs ou les variateurs créent des parasites qui les perturbent et font baisser le débit. Le blindage est une « peau » métallique qui protège les paires de fils de ces parasites.</p></div>
      <div><b>FTP (F/UTP) : un écran autour du tout</b><p>Une feuille d'aluminium entoure les 4 paires d'un bloc. Protection correcte contre les parasites extérieurs, câble assez souple et économique. C'est le câble courant du Grade 2TV (catégorie 6).</p></div>
      <div><b>STP (U/FTP) : un écran sur chaque paire</b><p>Chaque paire a sa propre feuille d'aluminium. Les paires ne se gênent plus entre elles : meilleur pour les hauts débits (catégorie 6a, 10 Gbit/s).</p></div>
      <div><b>F/FTP et S/FTP : double protection</b><p>Un écran sur chaque paire et un écran général : feuille (F/FTP) ou tresse métallique (S/FTP, aussi appelé SFTP). Le plus protégé, pour le Grade 3TV, les longues distances ou les environnements chargés en parasites.</p></div>
      <div><b>UTP : pas de blindage</b><p>Le moins cher et le plus souple. Suffit pour un cordon court ou un environnement calme, mais à éviter dans les murs d'un logement, où le réseau longe les câbles électriques.</p></div>
      <div><b>Ce qu'on conseille au comptoir</b><p>Logement standard : catégorie 6 F/UTP (Grade 2TV). Télétravail, NAS, TV par RJ45, préparation de l'avenir : catégorie 6a F/FTP ou S/FTP (Grade 3TV). Prises, cordons et câble de la même catégorie, sinon c'est le maillon le plus faible qui fixe le débit.</p></div>
     </div>
     <p class="qhint" style="margin:0">Bonne pratique : un câble blindé se raccorde à des prises blindées, avec la continuité de l'écran jusqu'au coffret (bornier de terre), sinon le blindage perd son intérêt.</p>
    </details>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Logement</th><th>Câble</th><th>Débit</th></tr></thead><tbody>
     <tr><td><b>Grade 2TV</b></td><td>Catégorie 6, souvent F/UTP avec une paire TV écrantée</td><td>1 Gbit/s</td></tr>
     <tr><td><b>Grade 3TV</b></td><td>Catégorie 6a, souvent F/FTP</td><td>10 Gbit/s + TV</td></tr>
     <tr><td>TV / satellite</td><td>Coaxial (17 VATC…)</td><td>—</td></tr></tbody></table></div>
    <ul class="list qhint"><li>Un lien RJ45 en cuivre : 100 m maximum.</li><li>Câble rigide (monobrin) pour les liaisons murales ; cordons souples pour le brassage et les appareils.</li><li>Courants faibles dans leur propre gaine, séparés des câbles électriques.</li></ul>
   </section>`],["rpgaine",`<section class="card rpcard" id="rpgaine"><h2 class="cardtitle">Capacité des gaines ICTA (nombre maximal de fils H07V)</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Section</th><th class="num">Ø 16</th><th class="num">Ø 20</th><th class="num">Ø 25</th><th class="num">Ø 32</th><th class="num">Ø 40</th></tr></thead><tbody>
     ${[["1,5 mm²",3,6,10,"—","—"],["2,5 mm²",2,4,7,10,"—"],["4 mm²",1,3,5,10,"—"],["6 mm²",1,2,3,6,10],["10 mm²","—",1,1,4,7],["16 mm²","—",1,"—",3,5]].map(r=>`<tr><td>${r[0]}</td>${r.slice(1).map(x=>`<td class="num">${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <p class="qhint" style="margin:0">Repères courants : Ø 16 = circuit éclairage (3 × 1,5) · Ø 20 = circuit prises (3 × 2,5) ou va-et-vient · Ø 25 = 3 × 6 mm² (plaque, borne). Tableau de remplissage fabricant ; en cas de doute, prendre le diamètre au-dessus.</p>
    <table class="rtable"><thead><tr><th>Conduit</th><th>Usage</th><th>Diamètres courants</th></tr></thead><tbody>
     <tr><td><b>ICTA</b> (gris, annelé)</td><td>Encastré, cloisons, noyé dans le béton</td><td>16 · 20 · 25 · 32</td></tr>
     <tr><td><b>IRL</b> (tube rigide)</td><td>Apparent : garage, cave</td><td>16 · 20 · 25 · 32</td></tr>
     <tr><td><b>TPC</b> (rouge)</td><td>Enterré, avec grillage avertisseur</td><td>40 · 50 · 63 · 75</td></tr>
     <tr><td><b>Gaine préfilée</b></td><td>Gain de temps (ICTA + fils)</td><td>16 · 20</td></tr></tbody></table>
   </section>`],["otmou",`<section class="card rpcard" id="otmou"><h2 class="cardtitle">Moulures (pose apparente)</h2>
    <table class="rtable"><thead><tr><th>Section (l × h)</th><th>Repère d'usage</th></tr></thead><tbody>
     <tr><td>15 × 10 · 16 × 16</td><td>Un câble fin, téléphone, petite dérivation</td></tr>
     <tr><td>20 × 12,5</td><td>Un circuit éclairage ou prises en 1,5 mm²</td></tr>
     <tr><td>24 × 14 · 32 × 12,5</td><td>Circuit prises en 2,5 mm², ou deux circuits légers</td></tr>
     <tr><td>32 × 16</td><td>Plusieurs circuits</td></tr>
     <tr><td>40 × 16 (2 compartiments)</td><td>Courants forts et faibles séparés (prises + RJ45)</td></tr>
     <tr><td>50 × 20 · 60 × 20 · 40 × 40</td><td>Gros volume, départs groupés</td></tr></tbody></table>
    <p class="qhint" style="margin:0">Repères d'usage, pas des capacités : la capacité exacte (en mm² de conducteurs) est donnée par le tableau de choix du fabricant. Courants faibles toujours dans un compartiment séparé. <a href="https://www.legrand.fr/catalogue/moulures-goulottes-plinthes-et-cables/moulure-et-plinthe" target="_blank" rel="noopener">Moulures Legrand ↗</a></p>
    <ul class="list qhint"><li>Accessoires : embouts, angles plats / intérieurs / extérieurs, dérivations, joints de couvercle, kits tour de porte.</li><li>Appareillage en saillie : cadres adaptés à la hauteur de la moulure.</li></ul>
   </section>`]]],
  ["Plomberie et filetages",[["otpouce",pouce],["rpfil",fil],["rptube",tube],["rpevac",evac]]],
  ["Eau chaude et ventilation",[["rpbal",bal],["otvmc",`<section class="card rpcard" id="otvmc"><h2 class="cardtitle">Débits de VMC (arrêté du 24 mars 1982)</h2>
    <div style="overflow-x:auto"><table class="rtable"><thead><tr><th>Pièces principales</th><th class="num">1</th><th class="num">2</th><th class="num">3</th><th class="num">4</th><th class="num">5</th><th class="num">6</th><th class="num">7</th></tr></thead><tbody>
     <tr><td>Débit total mini (m³/h)</td>${[35,60,75,90,105,120,135].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>Cuisine mini</td>${[20,30,45,45,45,45,45].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>Cuisine pointe</td>${[75,90,105,120,135,135,135].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>Salle de bains</td>${[15,15,30,30,30,30,30].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>WC unique</td>${[15,15,15,30,30,30,30].map(x=>`<td class="num">${x}</td>`).join("")}</tr>
     <tr><td>WC multiples / autre salle d'eau</td>${[15,15,15,15,15,15,15].map(x=>`<td class="num">${x}</td>`).join("")}</tr></tbody></table></div>
    <ul class="list qhint"><li>Pièces principales = séjour + chambres ; un séjour ouvert sur une chambre compte pour 2.</li><li>Une hotte motorisée ne se raccorde jamais au réseau de VMC : hotte en recyclage.</li><li>Les VMC hygroréglables (sous Avis Technique) peuvent descendre sous ces débits.</li></ul>
    </section>`]]]];
}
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
