// Vérifie que chaque fiche du moteur calcule une recommandation et un kit sans erreur.
// Lancer : npm run test:moteur
import path from 'path';import {pathToFileURL} from 'url';
globalThis.localStorage={getItem(){return null},setItem(){}};
globalThis.document={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return []},createElement(){return {style:{},setAttribute(){},appendChild(){}}},body:{classList:{contains(){return false},toggle(){}}},documentElement:{}};
globalThis.window=globalThis;globalThis.addEventListener=()=>{};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const m=await import(pathToFileURL(path.resolve(process.argv[2]||'src/moteur/moteur.js')).href);
const erreurs=[];
for(const k of Object.keys(m.CATS)){
  try{m.state.cat=k;const a=m.fullAnswers(k);const r=m.CATS[k].rec(a);if(m.KITS[k])m.kitLines(a,r);if(!r.title)erreurs.push(k+' : pas de titre');}
  catch(e){erreurs.push(k+' : '+e.message);}
}
console.log(Object.keys(m.CATS).length+' fiches testées, '+erreurs.length+' erreur(s)');erreurs.forEach(e=>console.log(' - '+e));
process.exit(erreurs.length?1:0);
