/* eslint-disable */
// Contenu de la formation (modules, quiz, calculateurs). Le déroulé (navigation, quiz, progression, examen)
// est géré par src/pages/Formations.jsx ; les calculateurs gardent leurs id et sont relancés à chaque saisie.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fr = (n, d = 0) => Number(n).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });
import { VANNES, VAN_NOMS, VAN_VIEW } from './vannes-anim.js';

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

/* ======================= CONTENU ======================= */
const M=[
{id:"bases",t:"Les bases : pression, débit, diamètres",sec:"Comprendre",html:`
<p class="kicker">Module 1</p><h2>Les bases à maîtriser</h2><p class="lead">Quatre notions suffisent pour parler juste avec un client et choisir la bonne pièce.</p>
<div class="grid2">
 <div class="box"><b>Pression — bar</b><small>Force de l'eau dans le réseau. 1 bar ≈ 10 m de colonne d'eau. Confort au robinet : environ 3 bar. Au-delà de 3 à 4 bar, on pose un réducteur de pression.</small></div>
 <div class="box"><b>Débit — l/s ou l/min</b><small>Quantité d'eau qui passe. Un lavabo demande 0,20 l/s (12 l/min), une baignoire 0,33 l/s. C'est le débit qui fixe le diamètre du tube.</small></div>
 <div class="box"><b>Diamètre intérieur / extérieur</b><small>Un tube se vend par son diamètre extérieur (cuivre 14, PER 16, multicouche 20…). L'eau, elle, ne voit que le diamètre intérieur.</small></div>
 <div class="box"><b>Filetage — gaz ou pouces</b><small>Les raccords filetés se nomment en « pas du gaz » : 15×21 = 1/2", 20×27 = 3/4", 26×34 = 1". Le chiffre désigne les diamètres intérieur × extérieur du tube acier d'origine, pas le filetage lui-même.</small></div>
</div>
<h3>Table des filetages à connaître par cœur</h3>
<table><thead><tr><th>Appellation</th><th>Pouce</th><th>Usage typique</th></tr></thead><tbody>
<tr><td>8×13</td><td>1/4"</td><td>Manomètre, petits accessoires</td></tr>
<tr><td>12×17</td><td>3/8"</td><td>Robinet d'arrêt de lavabo, flexibles de robinetterie</td></tr>
<tr><td>15×21</td><td>1/2"</td><td>Robinets d'appareil, flexibles, chauffe-eau (fréquent)</td></tr>
<tr><td>20×27</td><td>3/4"</td><td>Arrivée générale, robinet de lave-linge, nourrice</td></tr>
<tr><td>26×34</td><td>1"</td><td>Arrivée générale de maison, compteur</td></tr>
<tr><td>33×42</td><td>1"1/4</td><td>Gros débits, petit collectif</td></tr>
</tbody></table>
<div class="key"><b>Réflexe comptoir :</b> demandez toujours au client de venir avec la pièce, ou de mesurer le diamètre extérieur du filetage : ≈ 21 mm → 15×21, ≈ 27 mm → 20×27, ≈ 33 mm → 26×34.</div>
<h3>Codes couleur</h3>
<p>Bleu = eau froide, rouge = eau chaude, vert / jaune = gaz (tube jaune), gris = évacuation PVC, bande bleue = PEHD eau potable enterré, bande jaune = gaz enterré.</p>`,
quiz:[["Quelle est la pression de confort habituelle au robinet ?",["1 bar","Environ 3 bar","8 bar"],1,"Autour de 3 bar ; au-delà de 3 à 4 bar on pose un réducteur pour protéger la robinetterie et limiter le bruit."],
["Un client parle d'un raccord 3/4\". C'est quel calibre ?",["15×21","20×27","26×34"],1,"3/4\" = 20×27 ; 1/2\" = 15×21 ; 1\" = 26×34."],
["Ce qui fixe le diamètre d'un tube d'alimentation, c'est d'abord…",["La couleur du tube","Le débit à faire passer","La longueur du tube seule"],1,"Le débit (avec une vitesse limitée à environ 2 m/s) donne le diamètre intérieur nécessaire."],
["1 bar correspond environ à…",["1 m de colonne d'eau","10 m de colonne d'eau","100 m de colonne d'eau"],1,"1 bar ≈ 10 m de colonne d'eau : utile pour comprendre la pression d'un château d'eau ou d'une pompe."]]},

{id:"tubes",t:"Tubes et couronnes",sec:"Comprendre",html:`
<p class="kicker">Module 2</p><h2>Choisir le bon tube</h2><p class="lead">Chez Téréva, la famille « Tubes et couronnes » couvre le cuivre, le PER, le multicouche, le PVC pression et le polyéthylène.</p>
<table><thead><tr><th>Tube</th><th>Points forts</th><th>Limites</th><th>Raccords</th></tr></thead><tbody>
<tr><td><b>Cuivre</b> (barre écrouie ou couronne recuite)</td><td>Rigide, durable, résiste à la chaleur, référence en gaz</td><td>Prix, savoir-faire de brasure, corrosion si eau agressive</td><td>À souder, à sertir, à compression, instantanés</td></tr>
<tr><td><b>PER</b> nu ou prégainé (bleu / rouge)</td><td>Souple, rapide à poser, remplaçable dans sa gaine</td><td>Ne tient pas sa forme, dilatation, craint les UV</td><td>À glissement, à sertir, à compression</td></tr>
<tr><td><b>Multicouche</b> (PE-RT / alu / PE-RT)</td><td>Se cintre et garde la forme, faible dilatation, idéal en rénovation</td><td>Raccords plus chers ; mâchoire de sertissage au bon profil</td><td>À sertir, à glissement, à compression, instantanés</td></tr>
<tr><td><b>PVC pression</b></td><td>Économique, eau froide, piscine, arrosage</td><td>Pas d'eau chaude, cassant au choc et au gel</td><td>À coller, unions filetées</td></tr>
<tr><td><b>PEHD</b> (bande bleue)</td><td>Branchement enterré, longues longueurs en couronne</td><td>Extérieur / enterré seulement</td><td>Raccords à compression PE (« à serrage »), électrosoudage</td></tr>
</tbody></table>
<h3>Correspondances de diamètres utiles</h3>
<table><thead><tr><th>Usage</th><th>Cuivre</th><th>PER</th><th>Multicouche</th></tr></thead><tbody>
<tr><td>Un appareil (lavabo, WC)</td><td>12 ou 14</td><td>12 ou 16</td><td>16</td></tr>
<tr><td>Douche, évier, baignoire</td><td>14 ou 16</td><td>16</td><td>16 ou 20</td></tr>
<tr><td>Distribution / alimentation de nourrice</td><td>18 ou 22</td><td>20 ou 25</td><td>20 ou 26</td></tr>
</tbody></table>
<div class="key"><b>Règle de pose :</b> un tube encastré passe sous fourreau (PER prégainé) ou est protégé, sans raccord démontable noyé. Le PER s'utilise par tronçons continus de la nourrice jusqu'à l'appareil.</div>
<div class="warn">Plomb : on ne raccorde pas du neuf sur du plomb pour l'eau de boisson ; on conseille de remplacer la conduite jusqu'au compteur.</div>`,
quiz:[["Quel tube se cintre à la main et garde sa forme ?",["PER","Multicouche","PVC pression"],1,"La couche d'aluminium du multicouche lui fait garder la forme cintrée."],
["Quel tube convient à un branchement enterré depuis le compteur en limite de propriété ?",["PEHD bande bleue","PVC d'évacuation gris","PER nu"],0,"Le polyéthylène haute densité à bande bleue est fait pour l'eau potable enterrée."],
["Le PVC pression convient-il à l'eau chaude sanitaire ?",["Oui","Non"],1,"Non : le PVC pression est réservé à l'eau froide (et aux usages comme la piscine ou l'arrosage)."],
["Qu'apporte le PER prégainé ?",["Il résiste aux UV","Il se remplace en le tirant dans sa gaine et le tube est protégé dans la dalle","Il se soude"],1,"La gaine protège le tube encastré et permet de le remplacer sans casser."]]},

{id:"raccords",t:"Raccords et passerelles",sec:"Comprendre",html:`
<p class="kicker">Module 3</p><h2>Raccorder sans fuite</h2><p class="lead">Le rayon « Raccords de plomberie » est le plus gros du comptoir : on y gagne la confiance du client en posant les bonnes questions.</p>
<table><thead><tr><th>Mode</th><th>Principe</th><th>Encastrable ?</th><th>Outillage</th></tr></thead><tbody>
<tr><td>Compression (olive / bague)</td><td>Un écrou serre l'olive sur le tube</td><td>Non : doit rester accessible</td><td>2 clés</td></tr>
<tr><td>Instantané (push-fit)</td><td>Le tube s'emboîte et est retenu par des griffes</td><td>Non en règle générale</td><td>Coupe-tube, ébavureur</td></tr>
<tr><td>Sertissage</td><td>Une mâchoire écrase la douille sur le tube</td><td>Oui, si l'avis technique du fabricant l'autorise</td><td>Sertisseuse + mâchoire du bon profil</td></tr>
<tr><td>Glissement</td><td>Le tube est évasé, une bague glisse dessus</td><td>Oui, selon le fabricant</td><td>Pince à glissement / expandeur</td></tr>
<tr><td>Brasure (soudure capillaire)</td><td>L'alliage fondu remplit le jeu tube / raccord</td><td>Oui</td><td>Chalumeau, décapant, métal d'apport</td></tr>
<tr><td>Collage</td><td>Décapant + colle (PVC)</td><td>Oui</td><td>—</td></tr>
</tbody></table>
${RACC_GAL}
<h3>Les passerelles</h3>
<p>Une passerelle relie deux matériaux : cuivre / PER, cuivre / multicouche, multicouche / filetage mâle ou femelle, PVC / laiton fileté… Il faut deux informations : <b>matériau et diamètre de chaque côté</b>.</p>
${PASS_GAL}
<div class="key"><b>Profils de sertissage :</b> TH, U, B en multicouche ; M ou V en cuivre / inox. Un raccord serti avec la mauvaise mâchoire peut tenir à l'essai et fuir plus tard : même marque et même profil que le fabricant du raccord.</div>
<h3>Bonnes pratiques à rappeler au client</h3>
<ul><li>Couper d'équerre au coupe-tube, jamais à la scie pour le multicouche.</li><li>Ébavurer et calibrer (PER, multicouche) pour ne pas abîmer les joints toriques.</li><li>Insérer à fond : la plupart des raccords à sertir ont une fenêtre de contrôle.</li><li>Acier galvanisé + cuivre : cuivre en aval ou raccord diélectrique (corrosion galvanique).</li></ul>`,
quiz:[["Un client veut noyer un raccord dans une dalle. Lequel est envisageable ?",["Raccord à compression","Raccord à sertir agréé pour l'encastrement","Raccord instantané"],1,"Seuls les raccords à sertir ou à glissement autorisés par l'avis technique du fabricant peuvent être encastrés ; les démontables restent accessibles."],
["Pour sertir un raccord multicouche, il faut…",["N'importe quelle mâchoire du bon diamètre","La mâchoire du profil prévu par le fabricant (TH, U, B…)","Une pince multiprise"],1,"Le profil compte autant que le diamètre."],
["Pourquoi ébavurer un tube PER avant de l'insérer ?",["Pour l'esthétique","Pour ne pas couper les joints toriques du raccord","Pour le rendre plus souple"],1,"Une bavure coupe ou déplace le joint : fuite assurée."],
["Raccorder du cuivre à un ancien réseau acier galvanisé : quelle précaution ?",["Aucune","Cuivre en aval ou raccord diélectrique","Peindre le raccord"],1,"Le couple acier / cuivre crée une corrosion galvanique ; l'eau ne doit pas passer du cuivre vers l'acier."]]},

{id:"alim",t:"Alimentation et DTU 60.11",sec:"Concevoir",html:`
<p class="kicker">Module 4</p><h2>Dimensionner une alimentation</h2><p class="lead">Le NF DTU 60.11 donne les débits de base et les diamètres minimaux. Le DTU 60.1 décrit la mise en œuvre.</p>
${SCH_ALIM}
<h3>Débits de base et diamètres intérieurs minimaux</h3>
<table><thead><tr><th>Appareil</th><th>Débit de base</th><th>Ø intérieur mini</th></tr></thead><tbody>
<tr><td>Évier</td><td>0,20 l/s</td><td>12 mm</td></tr>
<tr><td>Lavabo</td><td>0,20 l/s</td><td>10 mm</td></tr>
<tr><td>Douche</td><td>0,20 l/s</td><td>12 mm</td></tr>
<tr><td>Baignoire</td><td>0,33 l/s</td><td>13 mm</td></tr>
<tr><td>WC (réservoir de chasse)</td><td>0,12 l/s</td><td>10 mm</td></tr>
<tr><td>Lave-linge</td><td>0,20 l/s</td><td>10 mm</td></tr>
<tr><td>Lave-vaisselle</td><td>0,10 l/s</td><td>10 mm</td></tr>
</tbody></table>
<div class="key"><b>Simultanéité :</b> tous les robinets ne coulent pas en même temps. Débit probable = somme des débits de base × y, avec y = 0,8 / √(x − 1), x = nombre d'appareils (x ≥ 2). Exemple : 8 appareils, y = 0,8 / √7 ≈ 0,30.</div>
<h3>Les trois architectures</h3>
<div class="grid2">
 <div class="box"><b>Nourrice (pieuvre)</b><small>Un tube par appareil depuis un collecteur : pas de raccord caché, pression stable, une vanne par départ. La solution du neuf.</small></div>
 <div class="box"><b>En série (ramifiée)</b><small>Un tube principal avec des tés : moins de tube, mais raccords sur le parcours et chutes de débit quand plusieurs points coulent.</small></div>
 <div class="box"><b>Mixte</b><small>Distribution principale vers des nourrices par étage ou par pièce d'eau.</small></div>
</div>
<p>Vitesse de l'eau limitée à environ 2 m/s (bruit, coups de bélier). Isolation des tubes d'eau chaude, et des tubes d'eau froide en local non chauffé.</p>`,
quiz:[["Quel est le débit de base d'une baignoire ?",["0,12 l/s","0,20 l/s","0,33 l/s"],2,"0,33 l/s pour la baignoire ; 0,20 l/s pour lavabo, évier, douche."],
["Quel est le diamètre intérieur minimal pour un WC ?",["10 mm","13 mm","16 mm"],0,"10 mm pour WC, lavabo, lave-linge, lave-vaisselle."],
["Le coefficient de simultanéité pour 5 appareils vaut…",["0,8 / √4 = 0,40","1","0,8 × 5"],0,"y = 0,8 / √(x − 1) = 0,8 / 2 = 0,40."],
["Avantage principal de la distribution par nourrice ?",["Moins de tube","Aucun raccord caché et une vanne par point d'eau","Pas besoin de vanne générale"],1,"Chaque départ est continu de la nourrice à l'appareil."]]},

{id:"evac",t:"Évacuation des eaux usées",sec:"Concevoir",html:`
<p class="kicker">Module 5</p><h2>Évacuer sans odeur ni bouchon</h2><p class="lead">L'évacuation fonctionne par gravité : pente, diamètre et ventilation font tout.</p>
${SCH_EVAC}
<table><thead><tr><th>Appareil</th><th>Ø PVC courant</th></tr></thead><tbody>
<tr><td>Lavabo, bidet</td><td>32</td></tr><tr><td>Évier, douche, baignoire, lave-linge, lave-vaisselle</td><td>40</td></tr>
<tr><td>Collecteur de plusieurs appareils</td><td>50 (voire 63)</td></tr><tr><td>WC</td><td>100 (80 minimum pour certains broyeurs : voir notice)</td></tr><tr><td>Chute</td><td>100</td></tr></tbody></table>
<div class="key"><b>Pente :</b> 1 à 3 cm par mètre. Trop faible, l'eau stagne ; trop forte, l'eau part sans entraîner les matières et peut vider les siphons par aspiration.</div>
<h3>Ventilation et siphons</h3>
<ul><li>Chaque appareil a un siphon : la garde d'eau (≈ 50 mm) bloque les odeurs.</li><li>La chute est prolongée en ventilation primaire au-dessus de la toiture ; sans possibilité, un clapet aérateur (en volume accessible) évite le désiphonnage.</li><li>Eaux pluviales : réseau séparé des eaux usées.</li><li>Collage PVC : couper, ébavurer, décaper, encoller les deux parties, emboîter sans tourner, laisser sécher.</li></ul>
<div class="warn">Une odeur d'égout = souvent un siphon vidé (appareil peu utilisé, désiphonnage) ou un joint de WC mal posé.</div>`,
quiz:[["Quelle pente pour une évacuation ?",["0,1 cm/m","1 à 3 cm/m","10 cm/m"],1,"1 à 3 cm par mètre."],
["Diamètre PVC d'une évacuation de douche ?",["32","40","100"],1,"Ø 40 pour la douche, l'évier, la baignoire."],
["Rôle du clapet aérateur ?",["Faire entrer l'air pour éviter de vider les siphons","Faire sortir les odeurs dans la pièce","Augmenter la pente"],0,"Il laisse entrer l'air quand l'eau descend, ce qui protège les gardes d'eau."],
["Odeur d'égout dans une salle de bains peu utilisée : première piste ?",["Siphon sec","Pression trop forte","Tube PER"],0,"Sans usage, la garde d'eau s'évapore ; faire couler un peu d'eau."]]},

{id:"protec",t:"Protection du réseau · NF EN 1717",sec:"Concevoir",html:`
<p class="kicker">Module 6</p><h2>Protéger l'eau potable</h2><p class="lead">La famille Téréva « Protection des installations » : réducteurs, clapets, disconnecteurs, groupes de sécurité, anti-béliers.</p>
<h3>Les 5 catégories de fluides (NF EN 1717)</h3>
<table><thead><tr><th>Catégorie</th><th>Exemple</th><th>Protection type</th></tr></thead><tbody>
<tr><td>1</td><td>Eau potable du réseau</td><td>—</td></tr>
<tr><td>2</td><td>Eau potable modifiée (chauffée)</td><td>Clapet anti-retour EA</td></tr>
<tr><td>3</td><td>Eau de chauffage sans additif</td><td>Disconnecteur CA (zones de pression différentes non contrôlable)</td></tr>
<tr><td>4</td><td>Eau de chauffage avec additifs, arrosage avec engrais</td><td>Disconnecteur BA (zone de pression réduite contrôlable)</td></tr>
<tr><td>5</td><td>Eaux usées, risque microbien</td><td>Surverse (rupture de charge AA / AB)</td></tr>
</tbody></table>
<h3>Les organes du comptoir</h3>
<div class="grid2">
 <div class="box"><b>Clapet anti-retour EA</b><small>Après le compteur et sur les points à risque faible ; contrôlable par un bouchon de purge.</small></div>
 <div class="box"><b>Réducteur de pression</b><small>Ramène la pression vers 3 bar ; à poser avec un manomètre et un filtre en amont.</small></div>
 <div class="box"><b>Groupe de sécurité (NF EN 1487)</b><small>Obligatoire sur chauffe-eau à accumulation : soupape tarée à 7 bar, clapet, robinet. Il « goutte » pendant la chauffe : c'est normal (dilatation), d'où le siphon raccordé à l'égout. S'il coule en permanence : pression trop forte (réducteur) ou groupe à remplacer.</small></div>
 <div class="box"><b>Anti-bélier</b><small>Absorbe le coup de bélier des électrovannes (lave-linge) et des robinets à fermeture rapide.</small></div>
</div>
<div class="key"><b>Remplissage d'un circuit de chauffage :</b> jamais un simple robinet ; un disconnecteur (CA sans additif, BA si additifs) entre l'eau potable et le circuit.</div>`,
quiz:[["Protection de base sur le remplissage d'un chauffage sans additif ?",["Clapet EA seul","Disconnecteur CA","Aucune"],1,"Fluide de catégorie 3 : disconnecteur CA. Avec additifs (catégorie 4) : BA."],
["Le groupe de sécurité d'un chauffe-eau est taré à…",["3 bar","7 bar","12 bar"],1,"7 bar (NF EN 1487)."],
["Le groupe de sécurité goutte pendant la chauffe. C'est…",["Normal : dilatation de l'eau","Une panne certaine","Un défaut de la résistance"],0,"Quelques gouttes pendant la chauffe sont normales ; un écoulement permanent ne l'est pas."],
["Où placer le filtre par rapport au réducteur de pression ?",["En amont","En aval","Peu importe"],0,"Le filtre protège le réducteur des particules : il se place en amont."]]},

{id:"robinet",t:"Vannes et robinetterie de bâtiment",sec:"Concevoir",html:`
<p class="kicker">Module 7</p><h2>Vannes, nourrices, compteurs, robinets</h2><p class="lead">Familles Téréva « Vannes plomberie et accessoires » et « Robinetterie de bâtiment ».</p>
<table><thead><tr><th>Produit</th><th>Rôle</th><th>Conseil</th></tr></thead><tbody>
<tr data-vanne="v14" tabindex="0" title="Voir l'animation"><td>▶ Vanne 1/4 de tour à sphère</td><td>Couper franchement, sans perte de charge (passage intégral)</td><td>À manœuvrer une à deux fois par an</td></tr>
<tr data-vanne="arret" tabindex="0" title="Voir l'animation"><td>▶ Robinet d'arrêt d'appareil</td><td>Isoler un WC, un lavabo, un lave-linge</td><td>Un par appareil</td></tr>
<tr data-vanne="nourrice" tabindex="0" title="Voir l'animation"><td>▶ Nourrice / collecteur</td><td>Distribuer un tube par point d'eau</td><td>Choisir le nombre de départs + 1 de réserve</td></tr>
<tr data-vanne="compteur" tabindex="0" title="Voir l'animation"><td>▶ Compteur divisionnaire</td><td>Suivre une consommation (dépendance, arrosage, location)</td><td>Ne remplace pas le compteur du distributeur</td></tr>
<tr data-vanne="incong" tabindex="0" title="Voir l'animation"><td>▶ Robinet de puisage incongelable</td><td>Point d'eau extérieur hors gel</td><td>Fermeture à l'intérieur du mur, avec anti-retour</td></tr>
<tr data-vanne="flotteur" tabindex="0" title="Voir l'animation"><td>▶ Robinet flotteur</td><td>Remplissage de réservoir de WC, cuve</td><td>Silencieux, à alimentation latérale ou basse</td></tr>
<tr data-vanne="thermo" tabindex="0" title="Voir l'animation"><td>▶ Mitigeur thermostatique d'installation</td><td>Limiter la température distribuée</td><td>En sortie de ballon, pour la sécurité anti-brûlure</td></tr>
</tbody></table>
<p class="src">Clique sur une ligne du tableau ou sur un bouton pour voir le produit fonctionner en coupe.</p>
${typeof VAN_VIEW==="function"?VAN_VIEW():""}
<div class="key"><b>À retenir :</b> une vanne générale accessible après le compteur, une vanne par appareil, un anti-retour sur chaque point d'eau extérieur.</div>`,
quiz:[["Quel avantage pour la vanne à passage intégral ?",["Elle ne réduit pas le débit","Elle ne gèle jamais","Elle ne s'entretient pas"],0,"Le passage de la sphère a le diamètre du tube : pas de perte de charge."],
["Un compteur divisionnaire sert à…",["Remplacer le compteur du distributeur","Suivre la consommation d'une partie de l'installation","Réduire la pression"],1,"Il mesure un réseau secondaire."],
["Pourquoi un robinet extérieur incongelable résiste-t-il au gel ?",["Il est chauffé","Il ferme à l'intérieur du mur et le corps se vide","Il est en plastique"],1,"Le clapet de fermeture est côté chaud, la partie extérieure se vide."],
["Que conseiller avec une nourrice de 6 points d'eau ?",["5 départs","6 départs + 1 de réserve si possible","3 départs"],1,"Prévoir un départ de réserve facilite un ajout futur."]]},

{id:"ecs",t:"Eau chaude et légionelles",sec:"Concevoir",html:`
<p class="kicker">Module 8</p><h2>Eau chaude sanitaire en sécurité</h2><p class="lead">Deux risques opposés : la brûlure (eau trop chaude) et la légionelle (eau tiède qui stagne).</p>
<table><thead><tr><th>Règle (arrêté du 30 novembre 2005)</th><th>Valeur</th></tr></thead><tbody>
<tr><td>Points de puisage des pièces destinées à la toilette</td><td>50 °C maximum</td></tr>
<tr><td>Autres pièces (cuisine…)</td><td>60 °C maximum (90 °C dans certains locaux spécifiques)</td></tr>
<tr><td>Stockage ≥ 400 L : sortie de production</td><td>≥ 55 °C en permanence, ou élévation quotidienne</td></tr>
<tr><td>Réseau dont le volume entre production et puisage le plus éloigné dépasse 3 L</td><td>≥ 50 °C en tout point (bouclage)</td></tr>
</tbody></table>
<div class="key"><b>La solution du comptoir :</b> produire chaud (≈ 55-60 °C) et distribuer tempéré avec un mitigeur thermostatique en sortie de ballon ou sur les points de puisage.</div>
<h3>Raccorder un chauffe-eau</h3>
<ul><li>Arrivée d'eau froide : groupe de sécurité 7 bar + siphon raccordé à l'évacuation ; aucun organe d'arrêt entre groupe et ballon.</li><li>Raccords diélectriques sur la cuve en acier émaillé (sortie eau chaude).</li><li>Réducteur de pression si le réseau dépasse 3 à 4 bar.</li><li>Vase d'expansion sanitaire possible pour limiter les pertes d'eau du groupe.</li></ul>
<div class="warn">La légionelle se développe entre 25 et 45 °C environ, dans l'eau stagnante : bras morts, ballons réglés trop bas, résidences secondaires. Après une longue absence, faire couler l'eau chaude.</div>`,
quiz:[["Température maximale aux points de puisage d'une salle de bains ?",["38 °C","50 °C","70 °C"],1,"50 °C dans les pièces destinées à la toilette."],
["Que poser entre le groupe de sécurité et le ballon ?",["Une vanne d'arrêt","Rien qui puisse isoler le ballon de la soupape","Un réducteur"],1,"Aucun robinet ou clapet ne doit isoler le ballon de sa soupape de sécurité."],
["Plage où la légionelle prolifère ?",["0 à 10 °C","Environ 25 à 45 °C","Au-dessus de 70 °C"],1,"L'eau tiède stagnante est le terrain favorable."],
["Comment concilier anti-légionelle et anti-brûlure ?",["Régler le ballon à 40 °C","Produire chaud et distribuer tempéré par mitigeur thermostatique","Couper le chauffe-eau la nuit"],1,"Production à 55-60 °C, distribution limitée à 50 °C par mitigeur."]]},

{id:"traitement",t:"Traitement de l'eau",sec:"Conseiller",html:`
<p class="kicker">Module 9</p><h2>Calcaire, particules, goût</h2><p class="lead">Famille Téréva « Traitement de l'eau » : adoucisseurs, filtres, anticalcaires, osmoseurs.</p>
<div class="grid2">
 <div class="box"><b>Dureté (TH) en °f</b><small>1 °f = 10 mg/L de carbonate de calcium. Douce &lt; 15 °f, dure &gt; 30 °f. La valeur figure sur la facture d'eau ou se mesure à la bandelette.</small></div>
 <div class="box"><b>Adoucisseur</b><small>La résine échange calcium et magnésium contre du sodium, puis se régénère au sel. Sortie réglée à 8-15 °f par la vanne de mélange.</small></div>
 <div class="box"><b>Filtres</b><small>Tamis lavable (particules) en tête ; cartouche sédiments ; charbon actif (chlore, goût) ; osmoseur (eau de boisson très peu minéralisée).</small></div>
 <div class="box"><b>Anticalcaire sans sel</b><small>Polyphosphates (dosés, surtout sur l'eau chaude) ou dispositifs physiques : ils limitent l'entartrage sans retirer le calcaire.</small></div>
</div>
<div class="key"><b>Dimensionner la résine :</b> volume d'eau entre deux régénérations (m³) × (TH entrée − TH sortie) ÷ 5 ≈ litres de résine (1 L de résine ≈ 5 °f·m³). Exemple : 4 personnes × 150 L × 4 jours = 2,4 m³ ; à 35 °f → 2,4 × 23 ÷ 5 ≈ 11 L ; en pratique on vend 15 à 20 L.</div>
<h3>Règles d'installation</h3>
<ul><li>Après le compteur, le clapet, le filtre et le réducteur ; avant le chauffe-eau.</li><li>Kit by-pass pour l'entretien.</li><li>Évacuation de régénération à l'égout avec garde d'air (rupture de charge).</li><li>Robinet d'eau non adoucie à la cuisine pour la boisson ; ne pas adoucir le circuit d'arrosage.</li><li>Désinfection de la résine chaque année, sel en pastilles adapté.</li></ul>`,
quiz:[["1 °f correspond à…",["1 mg/L de CaCO₃","10 mg/L de CaCO₃","100 mg/L de CaCO₃"],1,"1 degré français = 10 mg/L de carbonate de calcium."],
["Dureté conseillée en sortie d'adoucisseur ?",["0 °f","8 à 15 °f","30 °f"],1,"Une eau à 0 °f devient agressive pour les métaux."],
["Où se raccorde l'évacuation de l'adoucisseur ?",["Directement au tube d'égout sans garde d'air","À l'égout avec une rupture de charge","Au jardin"],1,"La garde d'air empêche tout retour d'eaux usées (NF EN 1717)."],
["Pour un goût de chlore à l'eau du robinet de cuisine ?",["Adoucisseur","Filtre à charbon actif","Réducteur de pression"],1,"Le charbon actif retient le chlore et les goûts."]]},

{id:"gaz",t:"Gaz : flexibles, détendeurs, sécurité",sec:"Conseiller",maj:"novembre 2026",verif:["Normes des flexibles gaz et numéro d'urgence gaz naturel"],html:`
<p class="kicker">Module 10</p><h2>Le gaz au comptoir</h2><p class="lead">Famille Téréva « Gaz ». Au comptoir on vend les raccordements d'appareils ; la modification d'une installation intérieure relève d'un professionnel qualifié.</p>
<table><thead><tr><th>Gaz</th><th>Pression d'utilisation</th><th>Où</th></tr></thead><tbody>
<tr><td>Butane</td><td>28 mbar</td><td>Bouteille à l'intérieur (ne se vaporise plus sous 0 °C)</td></tr>
<tr><td>Propane</td><td>37 mbar</td><td>Bouteille ou citerne à l'extérieur, jamais en sous-sol</td></tr>
<tr><td>Gaz naturel</td><td>≈ 20 mbar (réseau)</td><td>Pas de détendeur côté client</td></tr>
</tbody></table>
<h3>Tuyaux et flexibles</h3>
<div class="grid2">
 <div class="box"><b>Tuyau caoutchouc à embouts</b><small>Porte la mention « À remplacer avant… » : il a une date limite, à changer avant échéance.</small></div>
 <div class="box"><b>Flexible métallique onduleux inox</b><small>Embouts mécaniques vissés, mention « pas de date limite » (normes NF D 36-121 / 36-125). Le meilleur conseil.</small></div>
</div>
<ul><li>Détendeur butane et détendeur propane ne sont pas interchangeables.</li><li>Joints neufs à chaque démontage.</li><li>Flexible visible sur toute sa longueur, loin des parois chaudes.</li><li>Changement de gaz sur un appareil : injecteurs du gaz concerné (notice).</li><li>Inverseur automatique : deux bouteilles de propane, bascule sans coupure.</li></ul>
<div class="warn"><b>Odeur de gaz :</b> ne rien allumer, ne pas actionner d'interrupteur, fermer le robinet (bouteille ou compteur), aérer, sortir, appeler le numéro d'urgence (gaz naturel : 0 800 47 33 33). Recherche de fuite au produit moussant, jamais à la flamme.</div>`,
quiz:[["Pression d'utilisation du propane ?",["20 mbar","28 mbar","37 mbar"],2,"Propane 37 mbar ; butane 28 mbar."],
["Un tuyau caoutchouc gaz porte « À remplacer avant 2025 ». Nous sommes en 2026 :",["Il est encore bon","Il faut le remplacer, idéalement par un flexible inox sans date limite","On peut le scotcher"],1,"La date est dépassée ; le flexible inox onduleux n'a pas de date limite."],
["Butane dehors en hiver : la flamme faiblit. Pourquoi ?",["Le butane ne se vaporise plus vers 0 °C","Le détendeur est trop neuf","Le flexible est trop court"],0,"À l'extérieur on utilise le propane."],
["Comment rechercher une fuite de gaz ?",["Avec un briquet","Avec un produit moussant","À l'odeur seulement"],1,"Produit moussant (ou eau savonneuse) : jamais de flamme."]]},

{id:"exterieur",t:"Extérieur, supportage et étanchéité",sec:"Conseiller",html:`
<p class="kicker">Module 11</p><h2>Plomberie extérieure, supportage, étanchéité</h2><p class="lead">Familles Téréva « Plomberie extérieure », « Supportage », « Étanchéité » (et « Piscine » pour les clients concernés).</p>
<h3>Extérieur</h3>
<ul><li><b>Récupération d'eau de pluie :</b> aérienne pour le jardin (collecteur filtrant sur la descente) ; enterrée + pompe pour les usages intérieurs autorisés (WC, lavage des sols…). Réseau entièrement séparé, robinets repérés « eau non potable », aucun lien avec le réseau public.</li><li><b>Pompes :</b> vide-cave (eaux claires) avec flotteur ; relevage d'eaux usées : poste spécifique. Clapet anti-retour au refoulement. Choisir sur la courbe débit / hauteur.</li><li><b>Gouttières :</b> zinc, PVC ou aluminium ; naissance, descente, crapaudine, dauphin ; pente faible vers la descente.</li><li><b>Arrosage :</b> anti-retour sur chaque robinet, purge avant l'hiver.</li></ul>
<h3>Supportage</h3>
<p>Colliers et rails : écartement selon le matériau (le PER et le PVC demandent des appuis plus rapprochés que le cuivre), colliers isophoniques contre les bruits, points fixes et coulissants pour la dilatation.</p>
<h3>Étanchéité des raccords</h3>
<table><thead><tr><th>Situation</th><th>Produit</th></tr></thead><tbody>
<tr><td>Filetage conique sans joint, démontable</td><td>Filasse + pâte, ou fil d'étanchéité téflonné</td></tr>
<tr><td>Filetage définitif</td><td>Résine anaérobie</td></tr>
<tr><td>Raccord à écrou et joint plat</td><td>Joint neuf seul (fibre, EPDM, joint gaz) — jamais de filasse en plus</td></tr>
<tr><td>Gaz</td><td>Produits certifiés NF EN 751, joints gaz</td></tr>
<tr><td>Finition autour d'un sanitaire</td><td>Silicone sanitaire anti-moisissure (ne tient pas la pression)</td></tr>
</tbody></table>`,
quiz:[["Peut-on relier une cuve d'eau de pluie au réseau d'eau potable avec une vanne ?",["Oui","Non, les réseaux restent totalement séparés"],1,"Aucune liaison n'est admise ; l'appoint se fait par surverse dans la cuve si besoin."],
["Sur un raccord à écrou avec joint plat, on met…",["Filasse + joint","Le joint seul","Du silicone"],1,"La filasse empêche le joint de porter : fuite."],
["Pompe vide-cave qui redémarre sans cesse : il manque souvent…",["Un clapet anti-retour au refoulement","Un réducteur","Un compteur"],0,"Sans clapet, l'eau du tuyau redescend dans le puisard."],
["Produit d'étanchéité pour un filetage gaz ?",["N'importe quel téflon","Un produit certifié NF EN 751 (gaz)","Du silicone"],1,"Seuls les produits certifiés gaz sont admis."]]},

{id:"cuivre",t:"Cuivre et brasure",sec:"Comprendre",html:`
<p class="kicker">Module</p><h2>Travailler le cuivre</h2><p class="lead">Le cuivre reste le tube de référence en gaz, en frigorifique et en rénovation ; tout se joue sur l'assemblage.</p>
<div class="grid2">
 <div class="box"><b>Tube NF EN 1057</b><small>Désigné diamètre extérieur × épaisseur (12 × 1, 14 × 1, 16 × 1, 22 × 1). Écroui en barres (rigide), recuit en couronnes (se cintre).</small></div>
 <div class="box"><b>Brasure tendre (&lt; 450 °C)</b><small>Étain-cuivre ou étain-argent sans plomb + décapant : eau sanitaire et chauffage.</small></div>
 <div class="box"><b>Brasure forte (&gt; 450 °C)</b><small>Cuivre-phosphore ou argent + flux : gaz (obligatoire) et frigorifique (sous balayage d'azote).</small></div>
 <div class="box"><b>Sans flamme</b><small>Raccords à sertir (pince et mâchoires du bon profil) ou à compression (olive), ces derniers toujours accessibles, jamais encastrés.</small></div>
</div>
<div class="warn"><b>Gaz :</b> brasure tendre interdite (NF DTU 61.1) ; essai d'étanchéité avant mise en service.</div>
<div class="key"><b>Corrosion :</b> jamais d'acier galvanisé après du cuivre dans le sens de l'eau ; relier les canalisations métalliques à la liaison équipotentielle.</div>
<div class="tip"><b>Réussir une brasure :</b> couper d'équerre, ébavurer, poncer tube et raccord, décaper, chauffer le raccord (pas la brasure) et laisser la brasure être aspirée par capillarité.</div>`,
quiz:[["Quel assemblage pour un réseau gaz en cuivre ?",["Brasure tendre","Brasure forte (ou raccord certifié gaz)","Colle"],1,"La brasure tendre est interdite en gaz."],
["Un raccord à compression peut-il être noyé dans une chape ?",["Oui","Non, il doit rester accessible"],1,"Raccord mécanique démontable : toujours visible et accessible."],
["Peut-on mettre du galva après du cuivre ?",["Oui","Non, le galva percerait"],1,"Le cuivre dissous attaque le zinc en aval."]]},
{id:"relevage",t:"Pompes et postes de relevage",sec:"Concevoir",html:`
<p class="kicker">Module</p><h2>Relever les eaux</h2><p class="lead">Quand l'évacuation est plus haute que l'appareil, une pompe refoule l'eau. Le choix dépend de ce qu'elle transporte.</p>
<table><thead><tr><th>Eaux</th><th>Solution</th><th>Points clés</th></tr></thead><tbody>
<tr><td>Claires (pluie, infiltration, cave)</td><td>Pompe vide-cave ou de drainage à flotteur</td><td>Rejet au réseau pluvial ou en infiltration</td></tr>
<tr><td>Usées sans matières (évier, lave-linge, douche)</td><td>Poste de relevage eaux grises</td><td>Tube PVC pression Ø 32 / 40</td></tr>
<tr><td>Eaux-vannes (WC)</td><td>Station de relevage (roue vortex ou dilacérateur)</td><td>Cuve ventilée ; le broyeur derrière WC reste l'exception</td></tr></tbody></table>
<div class="key"><b>Toujours :</b> clapet anti-retour + vanne d'isolement sur le refoulement ; refoulement vertical d'abord, puis horizontal avec pente ; alimentation protégée 30 mA par prise ou boîtier étanche hors zone inondable.</div>
<div class="tip"><b>Choisir la pompe :</b> sur sa courbe, à la hauteur manométrique totale (hauteur à monter + pertes de charge du tuyau), pas seulement sur la hauteur maxi annoncée.</div>`,
quiz:[["Pour vider une cave inondée ?",["Station eaux-vannes","Pompe vide-cave à flotteur","Broyeur WC"],1,"Eaux claires : simple pompe de drainage."],
["Organe obligatoire sur le refoulement ?",["Clapet anti-retour","Réducteur de pression","Disconnecteur"],0,"Il empêche l'eau du tuyau de redescendre dans la cuve."],
["Les eaux claires vont…",["Au réseau d'eaux usées","Au réseau pluvial ou en infiltration"],1,"En réseau séparatif, on ne charge pas les eaux usées avec la pluie."]]},
{id:"comptoir",t:"Au comptoir : diagnostic et vente",sec:"Conseiller",html:`
<p class="kicker">Module 12</p><h2>Les situations du quotidien</h2><p class="lead">Les questions à poser et la vente complémentaire qui évite au client de revenir.</p>
<h3>Les 5 questions systématiques</h3>
<ol><li>Quel matériau et quel diamètre (de chaque côté) ?</li><li>Eau froide, eau chaude, chauffage ou gaz ?</li><li>Le raccord sera-t-il accessible ou encastré ?</li><li>Quel outillage le client possède-t-il ?</li><li>Avez-vous la pièce ou une photo ?</li></ol>
<h3>Dépannages fréquents</h3>
<table><thead><tr><th>Symptôme</th><th>Cause probable</th><th>Vente</th></tr></thead><tbody>
<tr><td>Chasse d'eau qui coule en continu</td><td>Joint de clapet, robinet flotteur</td><td>Mécanisme ou joint, flotteur</td></tr>
<tr><td>Groupe de sécurité qui coule en permanence</td><td>Pression trop forte ou groupe usé</td><td>Réducteur, groupe de sécurité neuf</td></tr>
<tr><td>Coup de bélier à la fermeture du lave-linge</td><td>Électrovanne + pression</td><td>Anti-bélier, réducteur</td></tr>
<tr><td>Débit faible partout</td><td>Filtre colmaté, réducteur réglé bas, entartrage</td><td>Cartouche, réducteur, adoucisseur</td></tr>
<tr><td>Odeur d'égout</td><td>Siphon sec, ventilation absente</td><td>Siphon, clapet aérateur</td></tr>
<tr><td>Raccord vissé qui suinte</td><td>Filasse, joint</td><td>Filasse + pâte, joints</td></tr>
</tbody></table>
<div class="key"><b>Vente complémentaire réflexe :</b> raccord → joints / olives de rechange + coupe-tube ; chauffe-eau → groupe de sécurité + siphon + raccords diélectriques + réducteur ; adoucisseur → by-pass + filtre + sel ; gaz → joints neufs + produit de détection de fuite.</div>
<p class="lead">Côté assistant comptoir, chaque sous-famille de Plomberie propose ces kits automatiquement.</p>`,
quiz:[["Un client remplace son chauffe-eau. Que lui proposer en plus ?",["Rien","Groupe de sécurité neuf, siphon, raccords diélectriques","Un adoucisseur obligatoirement"],1,"Le groupe de sécurité se change avec le ballon ; siphon et raccords diélectriques complètent."],
["Première question pour vendre un raccord ?",["La couleur souhaitée","Matériau et diamètre de chaque côté","La marque du robinet"],1,"Sans ces deux données, impossible de choisir la passerelle."],
["Coup de bélier quand le lave-linge ferme son électrovanne : solution ?",["Anti-bélier (et réducteur si la pression est forte)","Un tube plus long","Un clapet aérateur"],0,"L'anti-bélier absorbe la surpression."],
["Chasse d'eau qui coule en continu : on vérifie d'abord…",["Le joint de clapet et le robinet flotteur","Le compteur général","Le chauffe-eau"],0,"Ce sont les deux causes de loin les plus fréquentes."]]}
];
const GLO=[["ACS","Attestation de conformité sanitaire des matériaux au contact de l'eau potable"],["BA / CA","Disconnecteurs : à zone de pression réduite contrôlable / à zones différentes non contrôlable"],["Bouclage","Circulation permanente de l'eau chaude pour la maintenir en température"],["Chute","Canalisation verticale qui collecte les évacuations"],["DTU 60.1 / 60.11","Mise en œuvre / dimensionnement de la plomberie sanitaire"],["EA","Clapet anti-retour contrôlable"],["Écroui / recuit","Cuivre rigide en barre / cuivre souple en couronne"],["Garde d'eau","Hauteur d'eau d'un siphon qui bloque les odeurs"],["Groupe de sécurité","Soupape 7 bar + clapet + robinet sur l'arrivée d'un chauffe-eau"],["Multicouche","Tube PE-RT / aluminium / PE-RT"],["NF EN 1717","Norme de protection de l'eau potable contre les retours"],["Nourrice","Collecteur qui distribue un tube par point d'eau"],["PEHD","Polyéthylène haute densité (branchements enterrés)"],["PER","Polyéthylène réticulé"],["Passerelle","Raccord entre deux matériaux différents"],["TH","Titre hydrotimétrique : dureté de l'eau en °f"],["Ventilation primaire","Prolongement de la chute au-dessus du toit"]];
const SOURCES=[["Catalogue plomberie Téréva (11 familles)","https://www.tereva.fr/C-150441-plomberie"]];
const NORMS="NF DTU 60.1 et 60.11 (plomberie sanitaire), NF EN 1717 (protection contre la pollution par retour), NF EN 1487 (groupes de sécurité), arrêté du 30 novembre 2005 (températures d'eau chaude), NF D 36-121 / 36-125 (flexibles gaz), NF EN 751 (produits d'étanchéité gaz).";

/* Banque de l'examen final : questions de cas pratiques, en plus des quiz des modules (tirage au hasard) */
const EXAM=[
["Le client mesure environ 27 mm sur le filetage. Quelle appellation ?",["15×21","20×27","26×34"],1,"≈ 27 mm de diamètre extérieur → 20×27 (3/4\")."],
["Le manomètre indique 5 bar au robinet. Que proposer ?",["Rien","Un réducteur de pression réglé vers 3 bar","Un clapet anti-retour"],1,"Au-delà de 3 à 4 bar, réducteur de pression."],
["Le groupe de sécurité goutte pendant la chauffe. Que dire au client ?",["C'est normal : dilatation de l'eau","Changer le chauffe-eau","Fermer le groupe"],0,"S'il coule en permanence, c'est la pression ou le clapet."],
["Remplir un circuit de chauffage avec additifs depuis l'eau potable : quelle protection ?",["Clapet EA","Disconnecteur BA","Rien"],1,"Catégorie 4 : disconnecteur BA à zone de pression réduite contrôlable."],
["Quelle brasure pour un tube cuivre de gaz ?",["Brasure tendre","Brasure forte"],1,"Brasure tendre interdite en gaz (NF DTU 61.1)."],
["Où placer une bouteille de propane ?",["Dans le sous-sol","À l'extérieur, jamais en sous-sol","Dans la cuisine"],1,"Propane : bouteille ou citerne à l'extérieur."],
["Diamètre d'évacuation PVC d'une douche ?",["32","40","100"],1,"Douche, baignoire, évier, lave-linge : Ø 40."],
["Pente d'une évacuation d'eaux usées ?",["0,5 cm par mètre","1 à 3 cm par mètre","10 cm par mètre"],1,"1 à 3 % : trop faible, ça stagne ; trop forte, les matières restent."],
["Dans quelle plage de température la légionelle se développe-t-elle ?",["5 à 15 °C","25 à 45 °C","Au-dessus de 70 °C"],1,"D'où la règle : produire chaud, distribuer tempéré."],
["À quelle dureté régler la sortie d'un adoucisseur ?",["0 °f","8 à 15 °f","40 °f"],1,"Une eau à 0 °f devient agressive pour les canalisations."],
["Peut-on encastrer un raccord à compression dans un mur ?",["Oui","Non, il doit rester accessible"],1,"Raccord démontable : toujours accessible."],
["Installation en acier galvanisé et cuivre : quel ordre dans le sens de l'eau ?",["Cuivre puis galvanisé","Galvanisé puis cuivre"],1,"Jamais de galvanisé après du cuivre (corrosion)."],
["Raccord à écrou avec joint plat qui fuit : que vendre ?",["Filasse en plus du joint","Un joint neuf seul","De la résine"],1,"Jamais de filasse sur un raccord à joint plat."],
["Odeur de gaz chez le client. Premier conseil ?",["Chercher la fuite avec un briquet","Ne rien allumer, fermer le robinet, aérer, sortir, appeler l'urgence","Allumer la lumière pour mieux voir"],1,"Recherche de fuite au produit moussant, jamais à la flamme."]
];

const EXTRA=[{id:"calc",t:"Calculateurs",sec:"Pratiquer"},{id:"exam",t:"Examen final",sec:"Valider"},{id:"glossaire",t:"Glossaire et sources",sec:"Valider"}];
const ALL=[...M,...EXTRA];

/* ======================= CALCULATEURS ======================= */
const APP=[["lav","Lavabo",0.20],["evier","Évier",0.20],["douche","Douche",0.20],["bain","Baignoire",0.33],["wc","WC",0.12],["ll","Lave-linge",0.20],["lv","Lave-vaisselle",0.10],["ext","Robinet extérieur",0.20]];
const TUBES=[["Cuivre 14×1",12],["Cuivre 16×1",14],["Cuivre 18×1",16],["Cuivre 22×1",20],["Cuivre 28×1",26],["PER 16×1,5",13],["PER 20×1,9",16.2],["PER 25×2,3",20.4],["Multicouche 16×2",12],["Multicouche 20×2",16],["Multicouche 26×3",20],["Multicouche 32×3",26]];
function calcHTML(){return `
<section class="card"><p class="kicker">Outil 1</p><h2>Débit probable et diamètre (DTU 60.11)</h2><p class="lead">Nombre d'appareils desservis par le tronçon (ou par toute la maison pour l'arrivée générale).</p>
<div class="calc">${APP.map(([k,n],i)=>`<label>${n}<input type="number" id="n_${k}" value="${[1,1,1,0,1,1,1,0][i]}" min="0" max="20"></label>`).join("")}
 <label>Vitesse maximale (m/s)<input type="number" id="n_v" value="2" step="0.1" min="0.5"></label></div>
<div class="res" id="r1"></div><div id="r1t"></div>
<p class="lead" style="margin-top:10px;font-size:13px">Qp = ΣQb × y, y = 0,8 / √(x − 1) (x ≥ 2) ; Ø intérieur = √(4 Qp / π v). Un seul appareil : son diamètre minimal DTU s'applique. Repère, pas une note de calcul.</p></section>
<section class="card"><p class="kicker">Outil 2</p><h2>Dimensionner un adoucisseur</h2>
<div class="calc">
 <label>Personnes<input type="number" id="a_p" value="4" min="1"></label>
 <label>Consommation (L / jour / personne)<input type="number" id="a_c" value="150" step="10"></label>
 <label>Dureté de l'eau (°f)<input type="number" id="a_th" value="35"></label>
 <label>Dureté visée en sortie (°f)<input type="number" id="a_ts" value="12"></label>
 <label>Jours entre deux régénérations<input type="number" id="a_j" value="4" min="1"></label>
</div><div class="res" id="r2"></div><p class="lead" style="margin-top:10px;font-size:13px">1 L de résine ≈ 5 °f·m³ ; sel ≈ 150 g par litre de résine et par régénération. Volumes commerciaux arrondis.</p></section>
<section class="card"><p class="kicker">Outil 3</p><h2>Pente d'évacuation</h2>
<div class="calc">
 <label>Longueur horizontale (m)<input type="number" id="e_l" value="4" step="0.1"></label>
 <label>Pente (cm/m)<input type="number" id="e_p" value="2" step="0.5"></label>
 <label>Appareil<select id="e_a"><option value="32">Lavabo (Ø 32)</option><option value="40" selected>Douche / évier / baignoire (Ø 40)</option><option value="50">Plusieurs appareils (Ø 50)</option><option value="100">WC (Ø 100)</option></select></label>
</div><div class="res" id="r3"></div></section>
<section class="card"><p class="kicker">Outil 4</p><h2>Pression et hauteur</h2>
<div class="calc"><label>Pression au compteur (bar)<input type="number" id="p_b" value="4.5" step="0.1"></label><label>Hauteur du point d'eau au-dessus du compteur (m)<input type="number" id="p_h" value="5" step="0.5"></label></div>
<div class="res" id="r4"></div></section>`;}
const v=id=>parseFloat(String($(id).value).replace(",","."))||0;
const R=(b,l,c="")=>`<div class="${c}"><b>${b}</b><span>${l}</span></div>`;
function calcRun(){
 if(!$("r1"))return;
 let x=0,q=0;APP.forEach(([k,,qb])=>{const n=Math.max(0,Math.round(v("n_"+k)));x+=n;q+=n*qb;});
 const y=x>=2?Math.min(1,0.8/Math.sqrt(x-1)):1,qp=q*y,vm=v("n_v")||2,d=Math.sqrt(4*qp/1000/(Math.PI*vm))*1000;
 $("r1").innerHTML=R(x,"appareils")+R(fr(q,2)+" l/s","somme des débits de base")+R(fr(y,2),"coefficient de simultanéité")+R(fr(qp,2)+" l/s","débit probable ("+fr(qp*60,0)+" l/min)")+R(fr(d,1)+" mm","Ø intérieur minimal","ok");
 const ok=TUBES.filter(t=>t[1]>=d);const by={};ok.forEach(t=>{const m=t[0].split(" ")[0];if(!by[m])by[m]=t;});
 $("r1t").innerHTML=`<p style="margin:10px 0 0"><b>Tubes qui conviennent :</b> ${Object.values(by).map(t=>`${t[0]} (Ø int. ${fr(t[1],1)} mm)`).join(" · ")||"au-delà des tubes courants : étude"}</p>`;
 const vol=v("a_p")*v("a_c")*v("a_j")/1000,dth=Math.max(0,v("a_th")-v("a_ts")),res=vol*dth/5,sizes=[10,15,20,25,30,40,50],com=sizes.find(s=>s>=res)||Math.ceil(res/5)*5,regen=365/Math.max(1,v("a_j")),sel=regen*com*0.15;
 $("r2").innerHTML=R(fr(vol,2)+" m³","eau traitée entre deux régénérations")+R(fr(res,1)+" L","résine théorique")+R(com+" L","volume commercial conseillé","ok")+R(fr(sel,0)+" kg","sel par an (≈ "+fr(sel/25,0)+" sacs de 25 kg)");
 const L=v("e_l"),p=v("e_p"),dz=L*p,okp=p>=1&&p<=3;
 $("r3").innerHTML=R(fr(dz,1)+" cm","dénivelé entre départ et arrivée")+R(fr(p,1)+" cm/m",okp?"pente conforme (1 à 3 cm/m)":"hors de la plage 1 à 3 cm/m",okp?"ok":"ko")+R("Ø "+$("e_a").value,"diamètre PVC")+R(L>4&&+$("e_a").value<=40?"Attention":"OK",L>4&&+$("e_a").value<=40?"long trajet en Ø 32/40 : prévoir ventilation ou passer au diamètre supérieur":"longueur raisonnable",L>4&&+$("e_a").value<=40?"ko":"ok");
 const pb=v("p_b"),pr=pb-v("p_h")/10;
 $("r4").innerHTML=R(fr(pr,1)+" bar","pression statique au point d'eau",pr>=1?"ok":"ko")+R(pb>3.5?"Oui":"Non","réducteur de pression conseillé",pb>3.5?"ko":"ok")+R(pr<1?"Insuffisant":"Suffisant",pr<1?"surpresseur à étudier":"pour un usage courant",pr<1?"ko":"ok");
}

function gloHTML(){return `<section class="card"><p class="kicker">Référence</p><h2>Glossaire</h2><div class="glo">${GLO.map(([a,b])=>`<div><b>${esc(a)}</b> — ${esc(b)}</div>`).join("")}</div></section>
<section class="card"><h2>Normes et sources</h2><p class="src">Textes de référence : ${NORMS} Les normes, les avis techniques et les notices fabricants font foi ; revérifier les règles avant un chantier. Contenu à jour au 18 novembre 2026.</p><ul class="src">${SOURCES.map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></section>`;}

const badge = pct => ({ titre: "Expert plomberie comptoir", texte: `Score de ${pct} % : tu maîtrises les tubes, raccords, la protection du réseau, l'eau chaude, le gaz et le conseil client.` });
const entete = { titre: "Formation plomberie", sous: "Devenir l'expert plomberie du comptoir · catalogue Téréva · règles en vigueur en novembre 2026", logo: "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12z\"/></svg>" };

export { M, EXAM, EXTRA, ALL, calcHTML, calcRun, gloHTML, badge, entete };
