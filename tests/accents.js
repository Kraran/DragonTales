// Accents et majuscules dans les commandes, sans navigateur :
// - Machine.ascii ne laisse partir vers le Dragon que de l'ASCII (la machine garde 7 bits : « É » deviendrait « I ») ;
// - dans chaque aventure, un mot français accentué ou en minuscules donne la même commande que sa forme sans accent
//   en majuscules, et la commande traduite est en ASCII. Les mots essayés sont ceux des fichiers de l'aventure.
//   node tests/accents.js
const fs=require('fs'), path=require('path'), Machine=require('../moteur/machine.js'), charger=require('./charger.js');
let fautes=0;
const faute=m=>{ fautes++; if(fautes<=40) console.log('  ✗ '+m); };
const ascii=s=>/^[\x00-\x7F]*$/.test(s);
const sansAccent=s=>s.toUpperCase().replace(/Œ/g,'OE').normalize('NFD').replace(/[̀-ͯ]/g,'');

for(const [entree,attendu] of [['épée','epee'],['ÉPÉE','EPEE'],['Cœur','Coeur'],['ŒUF','OEUF'],['l’échelle','l\'echelle'],['« ça »','" ca "'],['naïve','naive'],['août','aout'],['€','']]){
  const r=Machine.ascii(entree);
  if(r!==attendu) faute('Machine.ascii('+JSON.stringify(entree)+') = '+JSON.stringify(r)+', attendu '+JSON.stringify(attendu));
}

for(const nom of fs.readdirSync(path.join(__dirname,'..','aventures')).sort()){
  const dir=path.join(__dirname,'..','aventures',nom);
  if(!fs.existsSync(path.join(dir,'aventure.js'))) continue;
  const adv=charger(nom), frToEn=adv.FR.frToEn;
  // mots accentués présents dans les fichiers de l'aventure (traductions, lieux, indices…)
  const src=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join(' ');
  const mots=[...new Set(src.match(/[A-Za-zÀ-ÖØ-öø-ÿŒœ]*[À-ÖØ-öø-ÿŒœ][A-Za-zÀ-ÖØ-öø-ÿŒœ]*/g)||[])].filter(w=>w.length>1);
  let essais=0;
  for(const w of mots) for(const verbe of ['prendre','examiner','ouvrir','aller']){
    const accent=frToEn(verbe+' '+w), base=frToEn(verbe.toUpperCase()+' '+sansAccent(w)), haut=frToEn((verbe+' '+w).toUpperCase());
    essais++;
    if(!ascii(accent)) faute(nom+' : « '+verbe+' '+w+' » donne une commande non ASCII : '+accent);
    if(accent!==base) faute(nom+' : « '+verbe+' '+w+' » donne '+accent+', mais sans accent '+base);
    if(accent!==haut) faute(nom+' : « '+verbe+' '+w+' » donne '+accent+', mais en majuscules '+haut);
    if(adv.nounEn){ const n=adv.nounEn(w); if(n&&!ascii(n)) faute(nom+' : nounEn('+w+') non ASCII : '+n);
      if((n||'')!==(adv.nounEn(sansAccent(w))||'')) faute(nom+' : nounEn('+w+') = '+n+', mais sans accent '+adv.nounEn(sansAccent(w))); }
  }
  console.log(nom+' : '+mots.length+' mots accentués, '+essais+' commandes essayées');
}
console.log(fautes?fautes+' faute(s)':'Accents : tout est bon');
process.exit(fautes?1:0);
