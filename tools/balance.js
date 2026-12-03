// Balancing ohne Browser: node tools/balance.js [Partien] [Strategien] [Szenarien] [Regel=Wert ...]
// Lädt dieselben Dateien wie index.html (ohne Oberfläche) und spielt mit der echten Engine.
// Beispiel: node tools/balance.js 2000 klug,allein,sicher,billig,wagnis standard,eiswinter pd=5,6,7
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const files=['grafik.js','daten.js','makingof.js','spiel.js','sim.js'].map(f=>fs.readFileSync(path.join(root,'js',f),'utf8'));
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,setInterval,clearInterval,
  document:{getElementById:()=>null,documentElement:{classList:{contains:()=>false}},querySelectorAll:()=>[]},localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};
vm.createContext(ctx);
vm.runInContext(files.join('\n;\n')+'\n;function render(){};this.__api={simulate,SZENARIEN,DEFAULT_SETTINGS,SIM_STRATS};',ctx);
const {simulate,SZENARIEN,SIM_STRATS}=ctx.__api;
const n=+process.argv[2]||1000;
const strats=(process.argv[3]||'klug,allein,sicher,billig,wagnis').split(',');
const szens=(process.argv[4]&&process.argv[4]!=='alle'?process.argv[4].split(','):SZENARIEN.map(z=>z.key));
const over={};process.argv.slice(5).forEach(a=>{if(a.startsWith('js:')){vm.runInContext(a.slice(3),ctx);return}const [k,v]=a.split('=');over[k]=isNaN(+v)?(v==='true'?true:v==='false'?false:v):+v});
const pc=(x,g)=>String(Math.round(100*x/g)).padStart(3)+' %';
console.log(`Partien je Zelle: ${n}${Object.keys(over).length?' · Änderungen: '+JSON.stringify(over):''}`);
console.log('Szenario'.padEnd(14)+strats.map(s=>s.padEnd(30)).join(''));
console.log(''.padEnd(14)+strats.map(()=>'Sieg  Übern. ØP   ØV  fertig'.padEnd(30)).join(''));
for(const z of szens){
  let line=z.padEnd(14);
  for(const st of strats){
    const r=simulate(n,st,{...over,szenario:z});
    line+=`${pc(r.won,n)} ${pc(r.lostStanding,n)} ${r.avgProject.toFixed(1)} ${r.avgStanding.toFixed(1).padStart(4)} ${r.avgDoneWeek?('W'+r.avgDoneWeek.toFixed(1)):' –  '}${r.stuck?' !'+r.stuck:''}`.padEnd(30);
  }
  console.log(line);
}
