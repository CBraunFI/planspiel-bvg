// ---------- Auto-Sim zum Balancing ----------
// Spielt ganze Partien mit der echten Regel-Engine aus spiel.js durch, ohne Oberfläche.
// Damit misst die Sim jede Regel, die im Spiel gilt, auch neue, ohne eigene Nachbildung.
// Gespielt wird von vier Bots mit einer gemeinsamen Spielweise (strat):
//   klug    – kooperativ: begründen, zu zweit, Wagnis ab 67 %, sonst ein Weg ohne Nebenwirkung, Fähigkeiten und Puffer nutzen
//   allein  – wie klug, aber ohne Helfen und ohne Begründen
//   sicher  – immer der teuerste saubere Weg, Wagnis nur, wenn nichts anderes geht
//   billig  – immer der billigste Weg, Nebenwirkungen egal
//   wagnis  – immer Wagnis, allein
const SIM_STRATS={klug:'klug: begründen, zu zweit, Wagnis ab 67 %, sonst sauber',allein:'allein: wie klug, ohne Helfen und Begründen',sicher:'sicher: immer der teure, saubere Weg',billig:'billig: immer der billigste Weg',wagnis:'wagnis: immer Wagnis, allein'};

function simulate(n,strat,settings){
  const keep={S,UI};
  const res={why:{},games:n,won:0,lostStanding:0,projectReached:0,avgProject:0,avgStanding:0,rolls:0,ones:0,follow:0,zielOk:0,weeks:0,doneWeek:0,doneCount:0,stuck:0};
  SIM.on=true;
  try{
    for(let g=0;g<n;g++){
      const r=simGame(strat||'klug',{...DEFAULT_SETTINGS,...settings,makingOf:'aus',turnTimer:false});
      Object.entries(r.why).forEach(([k,v])=>res.why[k]=(res.why[k]||0)+v);
      if(S.won)res.won++;if(S.restructuring)res.lostStanding++;if(S.project>=S.settings.projectTarget)res.projectReached++;
      res.avgProject+=S.project;res.avgStanding+=S.standing;res.rolls+=S.stats.rolls;res.ones+=S.stats.ones;res.follow+=r.follow;
      res.zielOk+=r.zielOk;res.weeks+=r.weeks;if(r.doneWeek){res.doneWeek+=r.doneWeek;res.doneCount++}if(r.stuck)res.stuck++;
    }
  } finally {SIM.on=false;S=keep.S;UI=keep.UI}
  res.avgProject/=n;res.avgStanding/=n;res.zielRate=res.weeks?res.zielOk/res.weeks:0;res.avgDoneWeek=res.doneCount?res.doneWeek/res.doneCount:null;
  return res;
}

function simGame(strat,settings){
  const eigs=shuffle(EIGENARTEN.map(x=>x.key));
  const players=ROLES.map((r,i)=>({name:PORTRAITS[i].name,eig:eigs[i],portrait:PORTRAITS[i].id}));
  S=newState(settings,players);
  UI={...UI,act:null,lastRoll:null,peek:null,call:{q:CALL_QUESTIONS[0],done:false},refl:['',''],flashQ:[],flashBusy:false};
  const out={why:{},follow:0,zielOk:0,weeks:0,doneWeek:0,stuck:false};
  let guard=0;
  while(!S.over&&guard++<2000){
    if(S.phase==='event'){drawRound();out.follow+=S.open.filter(e=>e.id>=100&&e.id<200).length;startCommit()}
    else if(S.phase==='commit'){const p=S.players[S.turn];chooseSide(p,simSide(p,strat),false)}
    else if(S.phase==='play'){
      const p=S.players[S.turn];const before=simSnap();
      simTurn(p,strat);
      if(S.phase==='play'&&S.players[S.turn]===p&&simSnap()===before){
        // Bot fand keinen Zug: Woche für diese Person beenden
        if(p.rolled||p.chips<1)passTurn();else{p.passed=true;advanceTurn()}
      }
    }
    else if(S.phase==='escalation'){escalate();out.weeks++;if(S.zielErgebnis&&S.zielErgebnis.okL&&S.zielErgebnis.okP)out.zielOk++}
    else if(S.phase==='abrechnung'){S.week.forEach(x=>{const k=x.k+':'+simWhy(x.why);out.why[k]=(out.why[k]||0)+x.d});toCall()}
    else if(S.phase==='call'){const c=callers();callAnswer(c[c.length-1].key);next()}
    else if(S.phase==='reflection'){if(!out.doneWeek&&S.project>=S.settings.projectTarget)out.doneWeek=S.round;finishReflection(['Erst reden, dann würfeln.','Hilfe holen, bevor es brennt.'])}
    else break;
  }
  if(!S.over)out.stuck=true;
  return out;
}
const simSnap=()=>JSON.stringify([S.turn,S.phase,S.players.map(p=>[p.chips,p.passed,p.rolled]),S.open.length,S.project,S.standing,S.puffer,S.waitReroll]);
const simDone=()=>S.project>=S.settings.projectTarget;

// ---------- Ansage ----------
function simSide(p,strat){
  // Ist die Vorstudie fertig, gehen alle in die Linie, außer die Regel sperrt das Projekt nicht: dann hält die Projektleitung es fest
  if(simDone())return typeof projectLocked==='function'||p.focus!=='Projekt'?'standing':'project';
  const heavy=S.open.filter(e=>e.type!=='Chance').length;
  const linie=sideCount('standing'),proj=sideCount('project'),left=S.players.filter(x=>!x.side).length;
  // Niemand darf eine Seite brachliegen lassen: die letzte Person füllt eine leere Seite
  if(left===1&&linie===0)return 'standing';
  if(left===1&&proj===0)return 'project';
  if(p.focus==='Projekt')return 'project';
  if(p.focus==='Linie')return 'standing';
  if(p.focus==='Politik')return heavy>=3?'standing':'project';
  return heavy>=1?'standing':'project';
}

// ---------- Ein Zug ----------
function simTurn(p,strat){
  const coop=strat==='klug';
  if(S.waitReroll){doAction(p,p.chips>0?'reroll':'keep');return}
  // Kein Chip mehr: Puffer oder Überstunden, wenn es noch etwas zu tun gibt
  if(p.chips<1){
    const work=p.side==='standing'?S.open.some(e=>e.type!=='Chance'):!simDone();
    if(work&&strat!=='wagnis'&&S.settings.puffer&&S.puffer>0&&!has(p,'feierabend')){doAction(p,'puffer');return}
    if(work&&coop&&S.settings.overtime&&!p.overtimeUsed&&p.erschoepfung<2&&!has(p,'feierabend')){doAction(p,'overtime');return}
    passTurn();return;
  }
  const helperFor=()=>coop?S.players.filter(h=>h!==p&&h.side===p.side&&!h.noPair&&!h.out&&h.chips>1).sort((a,b)=>helpVal(b,p)-helpVal(a,p)||b.chips-a.chips)[0]:null;
  const reason=strat!=='allein'&&strat!=='billig';
  const chance=(diff,base,h,lern)=>pSuccess(diff,simBonus(p,base,h,reason,lern));
  if(p.side==='project')return simProject(p,strat,helperFor,reason,chance);
  return simLinie(p,strat,helperFor,reason,chance);
}
// Summe der Boni so, wie wagnisRoll sie rechnen würde (mit Deckel, falls die Regel gilt)
function simBonus(p,base,h,reason,lern){
  const extra=[];if(reason&&!has(p,'bauch'))extra.push({v:1,l:'Begründung'});if(h)extra.push({v:helpVal(h,p),l:h.name});if(lern&&canLern(p))extra.push({v:1,l:'Lernkarte'});
  return sumParts(base)+(typeof capExtra==='function'?capExtra(extra):sumParts(extra));
}
function simProject(p,strat,helperFor,reason,chance){
  if(typeof sideBlocked==='function'&&sideBlocked(p)){passTurn();return}
  if(simDone()){const o=PROJECT_OPTS.find(o=>o.id==='s')||PROJECT_OPTS[0];if(!p.rolled&&!optBlock(p,o,true))return doAction(p,'popt',{optId:o.id,helpers:[]});return passTurn()}
  const bauch=has(p,'bauch')&&!p.rolled;
  if(strat!=='wagnis'&&p.abilityKey==='push'&&!p.abilityUsed&&p.chips>=2&&!bauch&&simCanPush()){doAction(p,'ability',{});if(p.abilityUsed)return}
  const diff=projectDiff(),base=wagBase(p,null);const h=helperFor();const lern=canLern(p)&&strat==='klug';
  const pc=chance(diff,base,h,lern);
  const opts=PROJECT_OPTS.map(o=>projOpt(p,o)).filter(o=>!optBlock(p,o,true));
  const cost=o=>optCost(p,o,null,null).cost;
  const afford=o=>p.chips>=cost(o)-(h&&!o.roll&&cost(o)>=2?1:0);
  const W=opts.find(o=>o.roll);if(!W){passTurn();return}
  const go=(o,useH)=>doAction(p,'popt',{optId:o.id,reason,lern:lern&&o.roll,helpers:useH&&h?[h.key]:[]});
  if(bauch||strat==='wagnis')return go(W,false);
  if(strat==='billig'){const o=opts.filter(o=>!o.roll&&afford(o)).sort((a,b)=>cost(a)-cost(b))[0];return o?go(o,false):go(W,false)}
  if(strat==='sicher'){const g=opts.find(o=>o.id==='g');if(g&&afford(g))return go(g,true);return go(W,false)}
  if(W&&pc>=0.67)return go(W,true);
  const g=opts.find(o=>o.id==='g');if(g&&afford(g)&&S.round<S.settings.rounds)return go(g,true);
  const s=opts.find(o=>o.id==='s');if(s&&S.round>=S.settings.rounds-1)return go(s,false); // Nacharbeit kommt erst nach dem Spiel
  if(W&&pc>=0.5)return go(W,true);
  const nb=opts.find(o=>o.id==='n');if(nb&&!S.nachbarDebt)return go(nb,false);
  if(s)return go(s,false);
  return go(W,true);
}
// Projektschub erlaubt? Neue Regel: erst ab der Kernarbeit (siehe PUSH_FROM in daten.js)
const simCanPush=()=>typeof pushOk==='function'?pushOk():true;
function simLinie(p,strat,helperFor,reason,chance){
  const bauch=has(p,'bauch')&&!p.rolled;
  if(!S.open.length){
    if(typeof bereitOk==='function'&&!bereitOk())return passTurn();
    return doAction(p,'bereit',{reason,helpers:[]});
  }
  // Fähigkeiten
  if(strat!=='wagnis'&&p.abilityKey==='solve'&&!p.abilityUsed&&p.chips>=2&&!bauch){const e=S.open.find(e=>e.type==='Störung');if(e){doAction(p,'ability',{eventId:e.id});if(p.abilityUsed)return}}
  if(strat==='klug'&&has(p,'ruhe')&&!p.eigUsed){
    const heavy=S.open.filter(e=>e.type!=='Chance'&&!e.protected);const teamChips=S.players.filter(x=>x.side==='standing').reduce((a,x)=>a+x.chips,0);
    if(heavy.length>teamChips){const e=heavy.sort((a,b)=>penFor(b)-penFor(a))[0];doAction(p,'eig',{eventId:e.id})}
  }
  const h=helperFor();const lern=canLern(p)&&strat==='klug';
  const cands=[];
  for(const e of S.open){
    if(e.protected)continue;
    const match=FOCUS_MATCH[p.focus].includes(e.type)?1:0;const pen=e.type==='Chance'?0.5:penFor(e);
    for(const o of e.opts){
      if(optBlock(p,o,false))continue;
      const c=optCost(p,o,{helpers:h&&!o.roll?[h.key]:[]},e);
      if(c.payer.chips<c.payerCost||c.payer.out)continue;
      const side=(o.later?1:0)+(o.nachbar?1:0)+(o.standing<0?-o.standing:0)+(o.project<0?-o.project:0)+(o.noPair?0.3:0)+(o.nextChips<0?0.5:0)+(o.endRound?0.3:0);
      const gain=(o.standing>0?o.standing:0)+(o.project>0?o.project:0)+(o.chipsAll?1:0);
      const pc=o.roll?chance(wagDiff(e),wagBase(p,e),h,lern):1;
      cands.push({e,o,c,side,gain,pc,pen,match});
    }
  }
  if(!cands.length)return passTurn();
  const go=x=>doAction(p,'opt',{eventId:x.e.id,optId:x.o.id,reason,lern:lern&&!!x.o.roll,helpers:h&&(x.o.roll?strat==='klug':x.c.helperPays)?[h.key]:[]});
  const wag=cands.filter(x=>x.o.roll),det=cands.filter(x=>!x.o.roll);
  if(bauch&&wag.length)return go(wag.sort((a,b)=>b.pc-a.pc)[0]);
  if(strat==='wagnis')return go(wag.sort((a,b)=>b.pc-a.pc)[0]||det[0]);
  if(strat==='billig')return go(det.sort((a,b)=>a.c.cost-b.c.cost)[0]||wag[0]);
  if(strat==='sicher')return go(det.sort((a,b)=>a.side-b.side||b.c.cost-a.c.cost)[0]||wag[0]);
  // klug / allein: Wert = vermiedener Verlust + Gewinn − Nebenwirkung, pro Chip, mal Erfolgschance
  const val=x=>(x.pc*(x.pen+x.gain)-x.side)/Math.max(1,x.c.payerCost)+(x.match?0.1:0);
  const good=cands.filter(x=>!x.o.roll||x.pc>=0.67);
  const best=(good.length?good:cands).sort((a,b)=>val(b)-val(a))[0];
  return go(best);
}

// Grund einer Bewegung auf der Leiste, zusammengefasst (für die Auswertung)
const simWhy=w=>/Glanzwurf/.test(w)?'Glanzwurf':/Meilenstein/.test(w)?'Meilenstein':/Wochenziel/.test(w)?'Wochenziel':/Vorstands-Call/.test(w)?'Call':/Bereitschaft/.test(w)?'Bereitschaft':/bleibt liegen|Flurfunk/.test(w)?'liegen geblieben':/Stillstand/.test(w)?'Stillstand':/Priorität/.test(w)?'Priorität':/eskaliert sofort/.test(w)?'sofort eskaliert':/Projektschub/.test(w)?'Projektschub':/Projekt-Wagnis|Nachwurf/.test(w)?'Projekt-Wagnis':/^Projekt /.test(w)?'Projektkarte':'Kartenwirkung';
