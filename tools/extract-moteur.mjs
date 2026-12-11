// Construit src/moteur/moteur.js à partir des fichiers de l'ancienne appli (public/legacy).
// Garde les données et les fonctions de calcul, retire tout ce qui touche à la page (DOM).
import {parse} from 'acorn';import fs from 'fs';import path from 'path';
const SRC=process.argv[2], OUT=process.argv[3];
const FILES=['substitutions.js','reperes.js','pannes.js','elec-plus.js','app.js'];
const DOM=/\bdocument\.|\bwindow\.|\$\(|\brender\(\)|\bfromHash\(\)|matchMedia|localStorage/;
const parts=[], names=new Map();
for(const f of FILES){
  const src=fs.readFileSync(path.join(SRC,f),'utf8');
  const ast=parse(src,{ecmaVersion:'latest',sourceType:'script'});
  for(const n of ast.body){
    const code=src.slice(n.start,n.end);
    if(n.type==='FunctionDeclaration'){parts.push({code,name:n.id.name});continue;}
    if(n.type==='VariableDeclaration'){const ns=n.declarations.map(d=>d.id.name).filter(Boolean);parts.push({code:code.replace(/^(let|var)\b/,'let'),name:ns.join(','),vars:ns});continue;}
    if(n.type==='ExpressionStatement'&&!DOM.test(code)){parts.push({code});continue;}
    if(n.type==='ForOfStatement'&&!DOM.test(code)){parts.push({code});continue;}
  }
}
// une seule déclaration par nom : la dernière gagne (comme dans un script classique)
const last=new Map();parts.forEach((p,i)=>{if(p.name&&!p.vars)last.set(p.name,i);if(p.vars)p.vars.forEach(v=>last.set('v:'+v,i));});
const seen=new Set();
const keep=parts.filter((p,i)=>{
  if(p.vars){ // variable déclarée deux fois : on garde la dernière
    if(p.vars.some(v=>last.get('v:'+v)!==i))return false;
    p.vars.forEach(v=>seen.add(v));return true;}
  if(p.name){if(last.get(p.name)!==i)return false;seen.add(p.name);return true;}
  return true;});
const exportNames=[...seen].filter(n=>!['$','esc'].includes(n)||true);
const head='/* eslint-disable */\n// FICHIER GÉNÉRÉ par tools/extract-moteur.mjs — ne pas modifier à la main.\n// Moteur de conseil : fiches (CATS), kits (KITS), repères (META), codes erreur, calculs…\n';
fs.mkdirSync(path.dirname(OUT),{recursive:true});
fs.writeFileSync(OUT,head+keep.map(p=>p.code).join('\n')+'\n\nexport {'+exportNames.join(', ')+'};\n');
console.log('moteur :',keep.length,'blocs,',exportNames.length,'noms exportés');
