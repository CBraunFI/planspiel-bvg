// Woher kommen Vertrauen und Projekt? node tools/why.js [Partien] [Strategie] [Szenario] [Regel=Wert ...]
const fs=require('fs'),path=require('path'),vm=require('vm');const root=path.join(__dirname,'..');
const files=['grafik.js','daten.js','makingof.js','spiel.js','sim.js'].map(f=>fs.readFileSync(path.join(root,'js',f),'utf8'));
const ctx={console,Math,JSON,Date,setTimeout,clearTimeout,setInterval,clearInterval,document:{getElementById:()=>null,documentElement:{classList:{contains:()=>false}},querySelectorAll:()=>[]},localStorage:{getItem:()=>null,setItem(){},removeItem(){}}};
vm.createContext(ctx);vm.runInContext(files.join('\n;\n')+'\n;function render(){};this.__api={simulate};',ctx);
const n=+process.argv[2]||1000,st=process.argv[3]||'klug',z=process.argv[4]||'standard';const over={};process.argv.slice(5).forEach(a=>{if(a.startsWith('js:')){vm.runInContext(a.slice(3),ctx);return}const [k,v]=a.split('=');over[k]=isNaN(+v)?(v==='true'?true:v==='false'?false:v):+v});
const r=ctx.__api.simulate(n,st,{...over,szenario:z});
console.log(`${st} · ${z} · Sieg ${Math.round(100*r.won/n)} % · ØV ${r.avgStanding.toFixed(1)} · ØP ${r.avgProject.toFixed(1)} · Würfe ${(r.rolls/n).toFixed(1)} · Patzer ${(r.ones/n).toFixed(1)} · Folgekarten ${(r.follow/n).toFixed(1)}`);
Object.entries(r.why).sort().forEach(([k,v])=>console.log(k.padEnd(28),(v/n).toFixed(2).padStart(6),'je Partie'));
