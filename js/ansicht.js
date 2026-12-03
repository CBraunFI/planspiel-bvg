// ---------- Darstellung: Brett, Karten, Tableaus ----------
const PORT=id=>PORTRAITS.find(x=>x.id===id)||PORTRAITS[0];
const pf=(p,cls)=>`<div class="pf ${cls||''}">${portraitSVG(PORT(p.portrait),150)}</div>`;
const chipRow=(n,max,cls)=>`<span class="tokens ${cls||''}">${Array.from({length:Math.max(n,max||0)},(_,k)=>`<i class="tok ${k<n?'':'off'}"></i>`).join('')}</span>`;
const PHASES=[['event','Ereignis'],['commit','Ansage'],['play','Spielphase'],['escalation','Wochenende'],['call','Vorstands-Call'],['abrechnung','Abrechnung'],['reflection','Reflexion']];

function render(){
  if(SIM.on)return;
  if(!S){showSetup();return}
  renderBoard();renderTable();renderStage();renderTeam();renderLog();renderTimer();
  try{localStorage.setItem(STORE,JSON.stringify(S))}catch(e){}
  MO.flush();
}

// Ampel für die beiden Punktestände: Wo steht das Team gerade?
// Linie: rot im Skepsis-Bereich, gelb knapp über der Siegschwelle, grün darüber.
// Projekt: grün im Plan, gelb knapp (nur mit mehr als dem Wochenschnitt), rot, wenn das Ziel selbst mit dem Wochenstein nicht mehr erreichbar ist.
function ampel(){
  const st=S.settings,v=S.standing,winV=st.winV||4;
  const L=v<=SKEPSIS?{c:'rot',t:v===0?'kommissarische Leitung':'Vorstand skeptisch'}:v<winV+2?{c:'gelb',t:'knapp'}:{c:'gruen',t:'gut'};
  const tgt=st.projectTarget,left=Math.max(0,tgt-S.project);
  const done=['escalation','call','abrechnung','reflection'].includes(S.phase);
  const wl=Math.max(0,st.rounds-S.round+(done?0:1));const need=wl?left/wl:(left?Infinity:0);const pace=tgt/st.rounds,cap=st.weekCap||99;
  const P=!left?{c:'gruen',t:'fertig'}:need<=pace?{c:'gruen',t:'im Plan'}:need<=cap?{c:'gelb',t:`knapp: ${Math.ceil(need)} pro Woche nötig`}:{c:'rot',t:wl?'kaum noch zu schaffen':'nicht geschafft'};
  return {L,P};
}
function scoreBadges(cls){
  const a=ampel(),st=S.settings;
  return `<span class="sb sb-${a.L.c} ${cls||''}" title="Linie: ${a.L.t}. Am Ende braucht ihr mindestens ${st.winV||4}.">${glyph('v',18)}<span class="sbk">Linie</span><b class="num">${S.standing}</b><i>${a.L.t}</i></span>
    <span class="sb sb-${a.P.c} ${cls||''}" title="Projekt: ${a.P.t}. Ziel: ${st.projectTarget}.">${glyph('p',18)}<span class="sbk">Projekt</span><b class="num">${S.project}/${st.projectTarget}</b><i>${a.P.t}</i></span>`;
}
// Klappzustand von Punktestand und Protokoll, im Browser gemerkt
const FOLD=(()=>{let f={score:(window.innerHeight||900)>=800,log:false};try{f={...f,...JSON.parse(localStorage.getItem('pl-fold')||'{}')}}catch(e){}return f})();
function setFold(k,v){FOLD[k]=v;try{localStorage.setItem('pl-fold',JSON.stringify(FOLD))}catch(e){}}
// Punktestand: Woche und Phase, Gruppenziel, die beiden Leisten, Süd und Puffer. Werkzeuge stehen in der Kopfleiste darüber.
function renderBoard(){
  const st=S.settings;
  const weeks=Array.from({length:st.rounds},(_,i)=>{const r=i+1;const sch=S.scheduled.filter(x=>x.round===r);
    const zr=S.settings.wochenziel?zielFor(r):null;
    return `<div class="wk ${r===S.round?'cur':r<S.round?'past':''}"><div class="wn">W${r}</div>${zr?`<div class="wz" title="Gruppenziel: Linie ${zr.l} Karten, Projekt +${zr.p}">L${zr.l} · P+${zr.p}</div>`:''}${r===S.round&&S.prio?`<div class="wp" title="Priorität der Woche">☎ ${SIDE[S.prio]}</div>`:''}<div class="wf">${sch.map(x=>`<span class="mini-back" title="Folgekarte kommt in Woche ${r}: ${esc(CARD(x.card).title)}">${cardBackSVG(18,'!')}<i>${esc(CARD(x.card).title)}</i></span>`).join('')}</div></div>`}).join('');
  const pi=PHASES.findIndex(x=>x[0]===S.phase);
  const ph=PHASES.map(([k,l],i)=>`<span class="${i===pi?'on':i<pi?'done':''}">${l}</span>`).join('<i>›</i>');
  const bowl=Array.from({length:2},(_,k)=>`<i class="tok puf ${k<S.puffer?'':'off'}"></i>`).join('');
  const clock=timed()&&st.turnTimer?`<div id="timer" class="clock"><i id="hand"></i><b id="tnum"></b></div>`:'';
  const open=FOLD.score;$('board').classList.toggle('folded',!open);
  const zs=S.ziel?(S.zielErgebnis||zielStand()):null;
  const mini=`<span class="b-mini">${scoreBadges()}${open?'':`
      <span class="bm"><span class="bmk">Phase</span><b>${(PHASES[pi]||[0,''])[1]}</b></span>
      ${zs?`<span class="bm"><span class="bmk">Ziel</span><b class="num">Linie ${zs.l}/${S.ziel.l} · Projekt ${sgn(zs.p)}/+${S.ziel.p}</b></span>`:''}`}</span>`;
  $('board').innerHTML=`<div class="zhead"><button class="fold" id="fold-score" aria-expanded="${open}" title="${open?'Punktestand einklappen':'Punktestand ausklappen'}"><span class="zlabel">Punktestand</span><span class="chev" aria-hidden="true"></span></button><span class="zsub">Woche ${S.round} von ${st.rounds}</span>${mini}
      <span class="b-side">${S.suedWoche?`<span class="mat sued" title="Hilfe von Süd: Der Vorstand hört davon"><span class="ml">Hilfe von Süd</span><span class="bd down">${glyph('v',18)}<b>−${S.suedWoche}</b></span><span class="ml">am Wochenende</span></span>`:''}
      ${st.puffer?`<span class="mat" title="Puffer: übrige Zeit des Teams"><span class="ml">Puffer</span><span class="bowl">${bowl}</span></span>`:''}${clock}</span></div>
    <div class="b-grid">
      <div class="b-weeks"><div class="weeks">${weeks}</div></div>
      ${zielHtml()}
      <div class="phases" aria-label="Ablauf der Woche">${ph}</div>
      ${trackHtml('v')}${trackHtml('p')}
    </div>`;
  $('fold-score').addEventListener('click',()=>{setFold('score',!FOLD.score);renderBoard();renderTimer()});
  renderTop();
}
// Kopfleiste: nur Titel und Menüknopf. Die Werkzeuge (Making-of, Edition, Regel, Druck, Einstellungen)
// liegen in einer Seitenleiste, die sich erst auf Klick öffnet, damit sie nie mit dem Spiel verwechselt werden.
function renderTop(){
  const st=S.settings;
  $('topbar').innerHTML=`<div class="tb-title">Planspiel <span class="muted">· ${esc(SCENARIO.bereich)}</span></div>
    <button class="menu-btn" id="btn-menu" aria-expanded="${!!UI.menuOpen}" aria-controls="menu" title="Menü: Werkzeuge der Spielleitung"><span class="burger" aria-hidden="true"><i></i><i></i><i></i></span> Menü</button>`;
  let m=$('menu');
  if(!m){m=document.createElement('div');m.id='menu';m.className='menu';m.setAttribute('role','dialog');m.setAttribute('aria-label','Werkzeuge der Spielleitung');document.body.appendChild(m);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&UI.menuOpen)toggleMenu(false)})}
  m.hidden=!UI.menuOpen;
  m.innerHTML=`<div class="menu-shade" id="menu-shade"></div><aside class="menu-panel">
    <div class="menu-h"><span>Werkzeuge der Spielleitung</span><button class="menu-x" id="menu-x" title="Schließen (Esc)">✕</button></div>
    <div class="menu-sec"><div class="menu-k">Making-of-Kommentare</div>
      <div class="menu-seg">${[['jeder','bei jedem Zug'],['erst','nur beim 1. Mal'],['aus','aus']].map(([k,l])=>`<button data-mo="${k}" class="${st.makingOf===k?'on':''}">${l}</button>`).join('')}</div>
      <button class="menu-i" id="btn-komp">Alle Kommentare nachlesen</button></div>
    <div class="menu-sec"><div class="menu-k">Gestaltung</div><button class="menu-i ed-btn" id="btn-ed">${edLabel()}</button></div>
    <div class="menu-sec"><div class="menu-k">Material</div><button class="menu-i" id="btn-regel">Spielregel</button><button class="menu-i" id="btn-druck">Druckvorlagen</button></div>
    <div class="menu-sec"><div class="menu-k">Spiel</div><button class="menu-i" id="btn-gear">Einstellungen, Regeln, Neustart</button></div>
  </aside>`;
  $('btn-menu').addEventListener('click',()=>toggleMenu());
  $('menu-x').addEventListener('click',()=>toggleMenu(false));
  $('menu-shade').addEventListener('click',()=>toggleMenu(false));
  const shut=f=>()=>{toggleMenu(false);f()};
  $('btn-gear').addEventListener('click',shut(showSettings));
  $('btn-komp').addEventListener('click',shut(()=>MO.kompendium()));
  $('btn-druck').addEventListener('click',shut(()=>window.open('druckbogen.html','_blank')));
  $('btn-regel').addEventListener('click',shut(()=>window.open('druckbogen.html?nur=rg&rueck=0&marken=0','_blank')));
  $('btn-ed').addEventListener('click',toggleEdition);
  m.querySelectorAll('[data-mo]').forEach(b=>b.addEventListener('click',()=>{S.settings.makingOf=b.dataset.mo;setupSettings.makingOf=b.dataset.mo;renderTop()}));
}
function toggleMenu(open){UI.menuOpen=open===undefined?!UI.menuOpen:open;renderTop();if(UI.menuOpen)$('menu').querySelector('.menu-x')?.focus();else $('btn-menu')?.focus()}
// Gruppenziel der Woche, gut sichtbar über den Leisten, mit Stand
function zielHtml(){
  if(!S.settings.wochenziel||!S.ziel)return S.settings.wochenziel?`<div class="ziel pend"><b>Gruppenziel Woche ${S.round}</b><span>kommt mit dem Anruf beim Ziehen</span></div>`:'';
  const z=S.zielErgebnis||zielStand();const okL=z.l>=S.ziel.l,okP=z.p>=S.ziel.p;
  const sz=szen();
  return `<div class="ziel ${okL&&okP?'done':''}"><b>Gruppenziel Woche ${S.round}</b>
    <span class="zg ${okL?'ok':''}">${glyph('v',18)} Linie: <b>${S.ziel.l}</b> ${S.ziel.l===1?'Karte':'Karten'} vom Tisch <i class="num">${z.l}/${S.ziel.l}${okL?' ✓':''}</i></span>
    <span class="zg ${okP?'ok':''}">${glyph('p',18)} Projekt: <b>+${S.ziel.p}</b> <i class="num">${sgn(z.p)}/+${S.ziel.p}${okP?' ✓':''}</i></span>
    <span class="muted">je erfüllt: +1 im Call</span>${sz.key!=='standard'?`<span class="zsz" title="${esc(sz.regeln.join(' '))}">Szenario: ${esc(sz.name)}</span>`:''}</div>`;
}
function zielBox(){
  if(!S.settings.wochenziel||!S.ziel)return '';
  return `<div class="zielbox"><div class="h">Gruppenziel Woche ${S.round} · der Vorstand gibt vor</div><div class="zz"><span>Linie<b>${S.ziel.l}</b><small>${S.ziel.l===1?'Karte':'Karten'} vom Tisch</small></span><span>Projekt<b>+${S.ziel.p}</b><small>Felder Fortschritt</small></span></div><div class="muted">Der Vorstand bewertet beides. Jedes erfüllte Ziel: +1 auf den Vorstands-Call, übertroffen: +2.${S.settings.zielBonus?` Beides erfüllt: ${pill('v','+'+S.settings.zielBonus)} Linie.`:''}</div></div>`;
}
function trackHtml(k){
  const v=k==='v';const max=v?S.settings.standingMax:S.settings.projectTarget;const cur=v?S.standing:S.project;
  const fc=forecast(null);const pv=UI.preview;
  const f=fc?(v?fc.v:fc.p):null,ok=pv?.ok?(v?pv.ok.v:pv.ok.p):null,fl=pv?.fail?(v?pv.fail.v:pv.fail.p):null;
  const cells=Array.from({length:max+1},(_,i)=>{
    const cls=[];
    if(v){if(i===0)cls.push('z-zero');else if(S.settings.kopplung&&i<=SKEPSIS)cls.push('z-low')}
    else{cls.push(i<3?'z-a':i<6?'z-k':'z-s');if(i===max)cls.push('goal')}
    const stone=!v&&S.settings.weekCap&&!projectLocked()&&S.weekStart&&['commit','play','event'].includes(S.phase)&&S.eventDone!==false&&i===weekCapAt()?`<span class="wstone" title="Wochenstein: weiter rückt die Vorstudie diese Woche nicht">▲</span>`:'';
    const star=!v&&S.settings.kopplung&&MILESTONES.includes(i)?`<span class="ms ${S.milestones.includes(i)?'got':''}" title="Meilenstein: +1 Linie">★</span>`:'';
    return `<div class="cell ${cls.join(' ')}"><span class="cn">${i}</span>${star}${stone}${f===i&&f!==cur&&ok==null?'<span class="ring fc"></span>':''}${ok===i?'<span class="ring ok"></span>':''}${fl===i&&fl!==ok?'<span class="ring fail"></span>':''}${i===cur?pawnSVG(v?TEAL:OLIVE,22):''}</div>`}).join('');
  const now=Date.now();
  const deltas=UI.deltas.filter(d=>d.k===k&&now-d.t<2800).slice(-2).map(d=>`<span class="delta ${d.d>0?'up':'down'}" style="animation-delay:${-(now-d.t)}ms">${sgn(d.d)} ${esc(d.why)}</span>`).join('');
  let info='';
  if(pv&&ok!=null&&(ok!==f||(fl!=null&&fl!==f)))info=`<span class="okl" title="mit „${esc(pv.label)}“">damit: ${ok}${fl!=null?` <span class="fl">· scheitert: ${fl}</span>`:''}</span>`;
  else if(f!=null&&f!==cur)info=`<span class="fcl" title="Was am Wochenende passiert, wenn ab jetzt niemand mehr etwas tut">Wochenende: ${f}</span>`;
  else if(f!=null)info=`<span class="fcl" title="Prognose fürs Wochenende">Wochenende: hält</span>`;
  const legend=v?`<span class="z-low-l">${S.settings.kopplung?`1–${SKEPSIS} Skepsis: Projekt-Wagnis −1`:''}</span><span>0 Übernahme</span>`:`<span>Anlauf · Kern · Abschluss</span>${S.settings.weekCap?`<span>▲ Wochenstein: höchstens +${S.settings.weekCap} pro Woche</span>`:''}${S.settings.kopplung?'<span>★ Meilenstein +1 Linie</span>':''}`;
  return `<div class="track ${k}"><div class="tl">${glyph(k,22)}<b>${v?'Linie':'Projekt · '+projectPhaseName()}</b><span class="num tv">${cur}${v?'':'/'+max}</span>${info}<span class="deltas">${deltas}</span></div><div class="cells">${cells}</div><div class="legend">${legend}</div></div>`;
}
function renderTimer(){
  const el=$('timer'),nb=$('tnum'),hand=$('hand');if(!el)return;
  if(!timed()||!S.settings.turnTimer){nb.textContent=timed()?'∞':'';el.className='clock off';hand.style.transform='rotate(180deg)';$('stage').classList.remove('crit');return}
  if(!UI.turnEnd){nb.textContent='';return}
  const ms=Math.max(0,UI.turnEnd-Date.now()),s=Math.ceil(ms/1000),f=Math.min(1,ms/(S.settings.turnSec*1000));const crit=s<=10&&!MO.busy();
  nb.textContent=MO.busy()?'II':s;el.className='clock'+(crit?' critt':'');hand.style.transform=`rotate(${180+(1-f)*360}deg)`;$('stage').classList.toggle('crit',crit);
}

// ---------- Karten ----------
function fxList(o,isProj,e){
  const t=[];const f=(g,v,txt,title)=>t.push(`<span class="fx">${pill(g,v,title||txt)}${txt?` ${esc(txt)}`:''}</span>`);
  if(o.resolve&&!isProj){f('ok','','erledigt');if(e&&e.type!=='Chance'&&!e.protected)t.push(`<span class="fx" title="Diesen Verlust auf der Linie am Wochenende gibt es dann nicht">${pill('shield','')} verhindert ${pill('v',sgn(-penFor(e)))}</span>`)}
  if(o.project)f('p',sgn(o.project),'','Projekt');
  if(o.standing)f('v',sgn(o.standing),'','Linie');
  if(o.chipsAll)f('chip','+'+o.chipsAll,'für alle','Chips');
  if(o.later)f('folge','W'+(S.round+o.later.delay),'„'+CARD(o.later.card).title+'“','Folgekarte');
  if(o.nachbar)f('v',sgn(-(S.settings.suedPen||1)),'Hilfe von Süd, am Wochenende','Linie');
  if(o.noPair)f('lock','',P(o.noPair).name+' gebunden');
  if(o.endRound)f('moon','','danach fertig für die Woche');
  if(o.nextChips)f('next',sgn(o.nextChips),'Chip nächste Woche');
  if(o.pair)f('pair','','zählt als „zu zweit“');
  if(o.escalateNow)f('boom','','eskaliert sofort','Hürde +1 und Linie −'+(S.settings.escPen||1));
  if(o.escalateNow)f('v',sgn(-(S.settings.escPen||1)),'','Linie');
  return t.length?`<span class="fxl">${t.join('')}</span>`:'';
}
function gameCard(e,o){
  o=o||{};const to=P(e.to);const pen=penFor(e);
  return `<div class="gcard t-${e.type} ${o.cls||''}" data-ev="${e.id}" ${o.pick?'tabindex="0" role="button"':''}>
    <div class="gc-head"><span class="gc-type">${e.type}${e.id>=200?' · Szenario':e.id>=100?' · Folge':''}</span><span class="gc-h" title="Wagnis gelingt ab dieser Augenzahl">${hurdleSVG(wagDiff(e),28)}</span></div>
    <div class="gc-art">${iconSVG(e.icon,o.big?84:54)}</div>
    <div class="gc-title">${esc(e.title)}</div>
    ${o.big?'':`<div class="gc-text">${esc(fill(e.text))}</div>`}
    <div class="gc-to">${pf(to,'mini')}<span>an ${esc(to.name)}</span>${e.peeked?'<span class="tag" title="Flurfunk-Antenne hat sie angekündigt">angekündigt</span>':''}</div>
    <div class="gc-foot">${e.type==='Chance'?'<span>verfällt am Wochenende</span>':e.protected?`<span class="fx">${pill('shield','','darf liegen bleiben')} darf liegen bleiben, wird aber doppelt schwerer</span>`:`<span>liegen lassen</span> ${pill('v',sgn(-pen),'Linie am Wochenende')}`}</div>
  </div>`;
}
function renderTable(){
  const el=$('evs');
  $('deck').innerHTML=`<span class="stack" title="Ereignisstapel">${cardBackSVG(22,'NO')}</span><span>Stapel <b class="num">${S.deck.length}</b> · Ablage <b class="num">${S.discard.length}</b></span>`;
  if(!S.open.length){el.innerHTML='<div class="empty">Tisch frei. Nichts liegt offen.</div>';return}
  const p=S.phase==='play'&&S.turn!==null?S.players[S.turn]:null;
  const picking=UI.act&&['help','solve','ruhe'].includes(UI.act.kind);
  const canPick=e=>picking?(UI.act.kind==='solve'?e.type==='Störung':UI.act.kind==='ruhe'?e.type!=='Chance':true):(p&&p.side==='standing'&&!S.waitReroll);
  const sel=UI.act?.eventId;
  el.innerHTML=S.open.map((e,i)=>gameCard(e,{cls:`${canPick(e)?'pick':''} ${sel===e.id?'sel':''} ${picking&&!canPick(e)?'dim':''} rot${i%3}`,pick:canPick(e)})).join('');
  el.querySelectorAll('.gcard.pick').forEach(c=>{const go=()=>{const id=+c.dataset.ev;if(picking)UI.act.eventId=id;else UI.act={id:'ev:'+id,kind:'event',eventId:id,reason:false,lern:false,helpers:[]};render()};c.addEventListener('click',go);c.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();go()}})});
}
function dmBox(e,titel){return `<div class="dmbox ${titel?'t-'+e.type:''}">${titel?`<div class="dmt"><span class="dmty">${e.type}</span> ${esc(e.title)}</div>`:''}<div class="h">Spielleitung liest vor</div><div class="r">${esc(fill(e.read||e.text))}</div>${e.qa?`<div class="q">Rückfragen: ${esc(fill(e.qa))}</div>`:''}</div>`}
function eigCard(p,small){
  const g=EIG(p.eig);if(!g||!S.settings.eigenarten)return '';
  return `<div class="kcard eig ${small?'small':''}"><div class="kh">Eigenart · ${g.nr}</div><div class="kt">${esc(g.name)}</div><div class="kq">${esc(g.quote)}</div><div class="kb">${pill('ok','')} ${esc(g.bonus)}</div><div class="km">${pill('boom','')} ${esc(g.malus)}</div>${g.preis?`<div class="kp">${pill('chip','')} Preise: ${esc(preisText(g))}</div>`:''}${p.eigUsed&&g.aktiv?'<div class="used">diese Woche genutzt</div>':''}</div>`;
}
function roleCard(p){return `<div class="kcard role" style="--pc:var(${p.color})"><div class="kh">Rolle · ${esc(p.focus)}</div><div class="kt">${esc(p.role)}</div><div class="kb"><b>Schwerpunkt:</b> +2 bei ${esc(FOCUS_MATCH[p.focus].join(', '))}${p.focus==='Projekt'?' und beim Projekt-Wagnis':''}</div><div class="kb"><b>Fähigkeit:</b> ${esc(p.ability)}${p.abilityUsed?' <span class="used">verbraucht</span>':''}</div>${p.malus?`<div class="km">${pill('boom','')} ${esc(p.malus)}</div>`:''}</div>`}
function secretCard(p){return `<button class="kcard secret ${UI.secretOpen?'open':''}" id="s-secret" aria-pressed="${UI.secretOpen}"><span class="inner"><span class="front"><span class="kh">Verdeckte Seite</span><span class="kt">nur für ${esc(p.name)}</span><span class="muted">antippen zum Umdrehen</span></span><span class="back"><span class="kh">Geheimes Ziel</span><span class="kb">${esc(fill(p.goal))}</span><span class="kh">Geheiminfo</span><span class="kb">${esc(fill(p.info))}</span></span></span></button>`}
function exhaust(p){return `<span class="exh" title="Erschöpfung ${p.erschoepfung}/3">${[0,1,2].map(i=>`<i class="${i<p.erschoepfung?'on':''}"></i>`).join('')}</span>`}

// ---------- Bühne ----------
function renderStage(){
  const el=$('stage');UI.bodyScroll=el.querySelector('.body')?.scrollTop||0;
  if(S.over){el.style.setProperty('--pc','var(--ink)');el.innerHTML=renderEnd();return}
  el.classList.remove('sl');
  if(S.phase==='play'&&S.turn!==null){const p=S.players[S.turn];el.style.setProperty('--pc',`var(${p.color})`);el.innerHTML=renderPlayerStage(p);bindStage(p);return}
  if(S.phase==='commit'&&S.turn!==null){
    const p=S.players[S.turn];el.style.setProperty('--pc',`var(${p.color})`);
    const n=S.open.filter(e=>e.type!=='Chance').length;const pen=basePen();
    el.innerHTML=`${whoHtml(p,'sagt an')}<div class="body">
      ${zielBox()}${S.prio?`<div class="prompt narr">Der Vorstand will diese Woche vor allem: ${SIDE[S.prio]}.</div>`:''}
      <div class="prompt">Worauf setzt du diese Woche? Leg deine Ansagekarte offen.</div>
      <div class="sides">
        <button class="side st" id="c-standing"><span class="kh">Ansagekarte</span><span class="big">Linie</span><span>${S.open.length} Karte${S.open.length===1?'':'n'} auf dem Tisch${n?` · ${n}× ${pill('v',sgn(-pen))} wenn sie liegen bleiben`:''}</span><span class="muted">bisher ${sideCount('standing')}${S.settings.stillstand&&!sideCount('standing')?` · ohne Linie: ${pill('v',sgn(-(S.prio==='standing'?2:1)))}`:''}</span></button>
        <button class="side pr" id="c-project" ${projectLocked()?'disabled title="Die Vorstudie ist abgegeben"':''}><span class="kh">Ansagekarte</span><span class="big">Projekt</span><span>${projectLocked()?'Die Vorstudie ist abgegeben. Alle Hände in die Linie.':`Die Vorstudie voranbringen · ${projectPhaseName()}`}${S.settings.weekCap&&!projectLocked()?` · Wochenstein bei Feld ${weekCapAt()}`:''}${S.project>=6?' · gründlich kostet 3 Chips':''}${openStoerungen()?` · ${openStoerungen()} Störung${openStoerungen()>1?'en':''} bremsen das Wagnis`:''}</span><span class="muted">bisher ${sideCount('project')}${S.settings.stillstand&&!sideCount('project')?` · ohne Projekt: ${pill('p',sgn(-(S.prio==='project'?2:1)))}`:''}</span></button>
      </div>
      <div class="muted">Die Ansage gilt für die ganze Woche. In der Spielphase ist jede Person einmal dran.</div></div>`;
    $('c-standing').addEventListener('click',()=>chooseSide(p,'standing'));
    $('c-project').addEventListener('click',()=>chooseSide(p,'project'));
    return;
  }
  el.style.setProperty('--pc','var(--ink)');el.classList.add('sl');
  let h=`<div class="who"><div><div class="kick"><span class="zlabel">Spielleitung</span> ist dran</div><div class="nm">${(PHASES.find(x=>x[0]===S.phase)||[0,''])[1]}</div></div></div><div class="body">`;
  if(S.phase==='event'){
    const n=eventsFor(S.round);const due=S.scheduled.filter(x=>x.round<=S.round).length;
    if(S.eventDone){
      h+=zielBox()+`<div class="drawn">${S.open.map(e=>dmBox(e,true)).join('')}</div>`;
      const first=S.open.find(x=>x.id===UI.focus)||S.open[0];
      h+=`<div class="row"><button class="big primary" id="s-next">Zur Ansage</button>${first?`<span class="muted">${esc(P(first.to).name)} ist adressiert und sagt zuerst an.</span>`:''}</div>`;
    } else {
      h+=S.round===1?`<div class="dmbox"><div class="h">Spielleitung liest vor</div><div class="r">${esc(SCENARIO.intro)}</div>${szen().intro?`<div class="r" style="margin-top:6px"><b>${esc(szen().name)}.</b> ${esc(szen().intro)}</div><ul class="szr">${szen().regeln.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</div>`:'';
      if(S.settings.wochenziel){const z=zielFor(S.round);h+=`<div class="prompt">Gleich ruft der Vorstand an und gibt das Gruppenziel vor: Linie ${z.l} Karten, Projekt +${z.p}.</div>`}
      h+=`<div class="row" style="gap:18px"><div class="stack big">${cardBackSVG(70,'NO')}</div><div><div class="prompt">Woche ${S.round}: ${n} Ereignis${n>1?'se':''}${due?` und ${due} Folge${due>1?'n':''} von früher`:''}.</div><div class="muted">Zieh die Karten vom Stapel, lies sie vor, leg sie auf den Tisch.</div></div></div><div class="row"><button class="big primary" id="s-draw">Ziehen</button></div>`;
    }
  }
  if(S.phase==='escalation'){
    const pen=basePen();const lying=S.open.filter(e=>e.type!=='Chance');const fc=forecast(null);
    const rows=lying.map(e=>`<tr><td>${esc(e.title)}</td><td>${e.protected?pill('shield','','darf liegen bleiben')+' Hürde +2':pill('v',sgn(-penFor(e)))+' · Hürde +1'}</td></tr>`).join('');
    const still=[];if(S.settings.stillstand){if(!S.projectActed)still.push(`<tr><td>Niemand war am Projekt</td><td>${pill('p',sgn(-(S.prio==='project'?2:1)))}</td></tr>`);if(!S.standingActed)still.push(`<tr><td>Niemand war in der Linie</td><td>${pill('v',sgn(-(S.prio==='standing'?2:1)))}</td></tr>`)}
    if(S.prio==='project'&&S.project<=S.projectAtStart)still.push(`<tr><td>Priorität Projekt, kein Fortschritt</td><td>${pill('v','−1')}</td></tr>`);
    h+=`<div class="prompt">Die Woche ist um. Was noch liegt, kommt jetzt auf die Rechnung.</div>
      ${rows||still.length?`<table class="rev">${rows}${still.join('')}</table>`:'<div class="prompt narr">Nichts liegt mehr auf dem Tisch.</div>'}
      ${S.open.filter(e=>e.type!=='Chance'&&!e.protected).map(e=>`<div class="prompt narr">„${esc(e.title)}“: ${esc(fill(e.esc))}</div>`).join('')}
      ${fc?`<div class="muted">Danach: Linie ${fc.v}, Projekt ${fc.p}.</div>`:''}
      <div class="row"><button class="big primary" id="s-next">Woche abrechnen</button></div>`;
  }
  if(S.phase==='call'){
    // Vor dem Wurf sichtbar: Was die Woche bringt, ab wann der Vorstand überzeugt ist, wie groß die Chance ist
    const parts=callParts(),b=sumParts(parts),thr=callThreshold();
    h+=`<div class="prompt narr">☎ Der Vorstand ruft an (${esc(SCENARIO.vorstand)}). Er bewertet eure Woche: Linie und Projekt.</div><textarea id="s-q" ${UI.call.done?'disabled':''}>${esc(UI.call.q)}</textarea>
      <div class="callbox"><div class="cb-h">Überzeugt ab <b>${thr}</b> · Würfel ${two()?'2W6':'W6'} plus Boni aus der Woche</div>
        <div class="cb-parts">${parts.length?parts.map(x=>`<span class="wt g">+${x.v} ${esc(x.l)}</span>`).join(''):'<span class="wt r">keine Boni: kein Gruppenziel erfüllt, Karten liegen geblieben</span>'}</div>
        <div class="cb-out"><span class="bd up">${glyph('v',20)}<b>+1</b></span> Linie, wenn überzeugt · <span class="bd down">${glyph('v',20)}<b>−1</b></span> Linie, wenn nicht</div></div>`;
    if(!UI.call.done)h+=`<div class="row">${callers().map(p=>{const bb=b+(has(p,'folien')?2:0);return `<button class="big primary" data-ans="${p.key}" style="color:var(${p.color})">${esc(p.name)} antwortet <small>${has(p,'folien')?'+2 Folien · ':''}${pct(pSuccess(thr,bb))}</small></button>`}).join('')}<span class="muted">oder offener Widerspruch (Linie −1, nächste Woche +1 Chip):</span>${S.players.slice(1).map(p=>`<button data-obj="${p.key}" style="color:var(${p.color});font-weight:800">${esc(p.name)}</button>`).join('')}</div>`;
    else if(S.callErgebnis)h+=`<div class="result ${S.callErgebnis.ok?'ok':'fail'}">${S.callErgebnis.obj?'Widerspruch: Linie −1':S.callErgebnis.ok?`Überzeugt (${S.callErgebnis.total} gegen ${thr}): Linie +1`:`Nicht überzeugt (${S.callErgebnis.total} gegen ${thr})${S.settings.callFail?': Linie −1':''}`}</div>`;
    h+=`<div class="row"><button class="${UI.call.done?'big primary':'ghost'}" id="s-next">${UI.call.done?'Zur Abrechnung':'Überspringen'}</button></div>`;
  }
  if(S.phase==='abrechnung'){h+=abrechnungHtml()}
  if(S.phase==='reflection'){
    const twoL=lernCount()>1;
    h+=`<div class="prompt narr">Pause im Fachgebiet. Sprecht über die Woche, aufgeschrieben wird nichts.</div><ol class="qs"><li>Welche Entscheidung war die schwerste, und wer hat sie getroffen?</li><li>Was wusste jemand, das die anderen nicht wussten? Hat er es gesagt?</li><li>Was machen wir nächste Woche anders?</li>${S.settings.eigenarten?'<li>Wo hat dir deine Eigenart geholfen, wo hat sie dir geschadet?</li>':''}</ol>
      ${lastRound()?'':`<div class="opts"><b>${twoL?'Zwei Lernkarten':'Eine Lernkarte'}</b> fürs Team${twoL?' (Sinnsucher:in)':''}: +1 auf ein Wagnis oder 1 Chip sparen, je einmal.</div>`}
      <div class="row"><button class="big primary" id="s-refl">${lastRound()?'Spiel beenden':'Zurück ins Fachgebiet'}</button></div>`;
  }
  el.innerHTML=h+'</div>';
  $('s-draw')?.addEventListener('click',()=>{drawRound();render()});
  $('s-next')?.addEventListener('click',next);
  el.querySelectorAll('[data-ans]').forEach(b=>b.addEventListener('click',()=>{UI.call.q=$('s-q').value;callAnswer(b.dataset.ans)}));
  el.querySelectorAll('[data-obj]').forEach(b=>b.addEventListener('click',()=>{UI.call.q=$('s-q').value;callObject(b.dataset.obj)}));
  $('s-q')?.addEventListener('input',e=>UI.call.q=e.target.value);
  $('s-refl')?.addEventListener('click',()=>finishReflection());
}
// Kopf der Bühne: Portrait, Name, Ansage und die Chips dieser Woche, groß und in der Farbe der Person
function whoHtml(p,was){
  return `<div class="who">${pf(p)}<div class="whon"><div class="kick"><span class="zlabel">Am Zug</span> ${was}</div><div class="nm">${esc(p.name)}</div><div class="rl">${esc(p.role)}${p.side?` · Ansage <span class="sidetag ${p.side==='standing'?'st':'pr'}">${SIDE[p.side]}</span>`:''}</div></div>
    <div class="whochips"><div class="kh">Chips diese Woche</div>${chipRow(p.chips,S.settings.chips,'big')}${p.erschoepfung?`<div class="kh">Erschöpfung ${exhaust(p)}</div>`:''}</div></div>`;
}
// Abrechnung: Der Vorstand bewertet die Woche. Je Leiste Start → Ende mit allen Bewegungen,
// dazu das Gruppenziel als Soll/Ist mit verfehlt / erfüllt / übertroffen und was daraus folgte.
function abrechnungHtml(){
  const w=S.week,a=ampel();const dv=S.standing-S.weekStart.v,dp=S.project-S.weekStart.p;
  const col=(k,name,from,to,d,am)=>{const rows=w.filter(x=>x.k===k);
    return `<div class="ab-col sb-${am.c}"><div class="ab-h">${glyph(k,22)}<b>${name}</b><span class="ab-v num">${from} → ${to}</span><span class="bd ${d>0?'up':d<0?'down':''}"><b>${d?sgn(d):'±0'}</b></span></div>
      <div class="ab-st">${am.t}</div>
      ${rows.length?rows.map(x=>`<div class="ab-r"><span class="bd ${x.d>0?'up':'down'}"><b>${sgn(x.d)}</b></span><span>${esc(x.why)}</span></div>`).join(''):'<div class="ab-r muted">keine Bewegung</div>'}</div>`};
  const z=S.zielErgebnis;
  const zrow=(name,soll,ist,ok,plus,einheit)=>{const st=plus?['plus','übertroffen']:ok?['ok','erfüllt']:['fail','verfehlt'];
    return `<tr><td><b>${name}</b></td><td class="num">${soll}</td><td class="num">${ist}</td><td><span class="zs zs-${st[0]}">${st[1]}</span></td><td>${plus?'+2 auf den Vorstands-Call':ok?'+1 auf den Vorstands-Call':'kein Bonus im Call'}</td></tr>`};
  const ce=S.callErgebnis;const callTxt=!ce?'übersprungen':ce.obj?`${P(ce.who).name} hat widersprochen: Linie −1`:ce.ok?'überzeugt: Linie +1':`nicht überzeugt${S.settings.callFail?': Linie −1':''}`;
  return `<div class="abr"><div class="rh">Der Vorstand bewertet Woche ${S.round}</div>
    ${z?`<table class="ztab"><thead><tr><th>Gruppenziel</th><th>Soll</th><th>Ist</th><th>Ergebnis</th><th>Folge</th></tr></thead><tbody>
      ${zrow('Linie',`${S.ziel.l} ${S.ziel.l===1?'Karte':'Karten'} vom Tisch`,z.l,z.okL,z.plusL)}
      ${zrow('Projekt',`+${S.ziel.p} Felder`,sgn(z.p),z.okP,z.plusP)}
      <tr><td><b>Vorstands-Call</b></td><td colspan="3">${callParts().map(x=>`+${x.v} ${esc(x.l)}`).join(' · ')||'keine Boni aus der Woche'}</td><td><span class="zs zs-${!ce||ce.obj||!ce.ok?'fail':'ok'}">${callTxt}</span></td></tr></tbody></table>`:''}
    <div class="ab-cols">${col('v','Linie',S.weekStart.v,S.standing,dv,a.L)}${col('p','Projekt',S.weekStart.p,S.project,dp,a.P)}</div>
    <div class="muted">Jede Zeile ist eine Entscheidung oder eine Unterlassung dieser Woche.</div></div>
    <div class="row"><button class="big primary" id="s-next">Zur Reflexion</button></div>`;
}
function renderPlayerStage(p){
  let h=`${whoHtml(p,'Spielphase')}<div class="body">`;
  h+=`<div class="tabwrap"><div class="tableau ${UI.tabOpen||UI.secretOpen?'':'compact'}" aria-label="Karten von ${esc(p.name)}">${roleCard(p)}${eigCard(p)}${secretCard(p)}</div><button class="ghost small tabtog" id="s-tab" aria-expanded="${!!UI.tabOpen}">${UI.tabOpen?'Karten zuklappen':'Karten ganz lesen'}</button></div>`;
  if(UI.peek)h+=`<div class="opts"><b>Flurfunk:</b> ${esc(UI.peek)} <button class="ghost small" id="s-peek">ok</button></div>`;
  if(S.waitReroll){
    const lr=UI.lastRoll;
    h+=`<div class="result fail">${lr.total} gegen ${lr.diff}: daneben</div><div class="prompt">Bauchmensch: nachlegen? Ein Chip, Nachwurf mit denselben Boni · Chance ${pct(pSuccess(lr.diff,lr.bonus))}</div><div class="acts"><button class="primary" id="s-reroll">Nachlegen</button><button id="s-keep">Dabei belassen</button></div>`;
    return h+'</div>';
  }
  h+=`<div class="optlabel">${S.settings.zug==='reihum'?'Dein Zug: eine Handlung oder passen':`Dein Zug für diese Woche: handle, solange deine Chips reichen${p.rolled?'':', und sag vor jeder Handlung laut, warum'}. Dann „Fertig“.`}${has(p,'bauch')&&!p.rolled?' · Bauchmensch: Wenn du handelst, zuerst ein Wagnis':''}</div>
    <div class="zm">
    <div class="zm-h" aria-hidden="true"><span>Zug</span><span>Kostet</span><span class="g">Gewinn</span><span class="r">Risiko</span></div>`;
  for(const o of options(p)){
    const sel=UI.act&&UI.act.id===o.id;
    if(o.disabled){h+=`<div class="optc zm-off dis" data-o="${o.id}"><span class="ot"><span class="onr">${o.nr}</span>${esc(o.title)}</span><span class="why">${esc(fill(o.why||''))}</span></div>`;continue}
    h+=`<div class="optc zm-row ${o.cls||''} ${sel?'sel':''}" data-o="${o.id}" tabindex="0" role="button" aria-expanded="${sel}">
      <div class="zc-name">${o.icon?iconSVG(o.icon,34):'<span class="noi"></span>'}<div><div class="ot"><span class="onr">${o.nr}</span>${esc(o.title)}</div>${o.sub?`<div class="os">${esc(fill(o.sub))}</div>`:''}</div></div>
      <div class="zc-cost">${o.cost||''}</div>
      <div class="zc-gain">${o.gainH||''}</div>
      <div class="zc-loss">${o.lossH||''}</div>
      ${sel?`<div class="zc-sel">${renderSel(p,o)}</div>`:''}</div>`;
  }
  return h+`</div></div>`;
}
function extraParts(p){const a=UI.act;if(!a)return [];const r=[];if(a.reason&&S.settings.begruendung&&!has(p,'bauch'))r.push({v:1,l:'Begründung'});a.helpers.forEach(k=>r.push({v:helpVal(P(k),p),l:P(k).name}));if(a.lern&&canLern(p))r.push({v:1,l:'Lernkarte'});const t=sumParts(r),c=capExtra(r);if(c<t)r.push({v:c-t,l:`Deckel +${S.settings.bonusCap}`});return r}
function extraBonus(p){return sumParts(extraParts(p))}
// ---------- Wirkung auf einen Blick ----------
// Netto gegenüber „nichts tun mit dieser Karte“: Eine erledigte Karte rettet ihren Verlust auf der Linie am Wochenende.
function wirkung(o,e){
  // gv/gp: was du gewinnst, lv/lp: was du dafür verlierst; v/p: netto
  const r={v:0,p:0,gv:0,gp:0,lv:0,lp:0,good:[],bad:[]};if(!o)return r;
  const add=(k,n)=>{if(!n)return;r[k]+=n;r[(n>0?'g':'l')+k]+=n};
  if(o.resolve&&e){if(e.type!=='Chance'&&!e.protected)add('v',penFor(e));r.good.push('Karte erledigt')}
  add('v',o.standing||0);add('p',o.project||0);
  if(o.escalateNow){add('v',-(S.settings.escPen||1));r.bad.push('eskaliert sofort, Hürde +1')}
  if(o.later)r.bad.push(`Folgekarte kommt in W${S.round+o.later.delay}`);
  if(o.nachbar){add('v',-(S.settings.suedPen||1));r.bad.push('Hilfe von Süd: Der Vorstand hört davon')}
  if(o.noPair)r.bad.push(`${P(o.noPair).name} ist diese Woche gebunden`);
  if(o.nextChips<0)r.bad.push(`${o.nextChips} Chip nächste Woche`);if(o.nextChips>0)r.good.push(`+${o.nextChips} Chip nächste Woche`);
  if(o.endRound)r.bad.push('danach fertig für die Woche');
  if(o.chipsAll)r.good.push(`+${o.chipsAll} Chip für alle`);
  if(o.pair)r.good.push('zählt als „zu zweit“');
  return r;
}
// Große Zahlen auf den Leisten, nur was sich bewegt
function bigD(r,leer){
  const d=(k,n)=>`<span class="bd ${n>0?'up':'down'} k-${k}">${glyph(k,20)}<b>${n>0?'+':'−'}${Math.abs(n)}</b></span>`;
  const t=(r.v?d('v',r.v):'')+(r.p?d('p',r.p):'');
  return t||(leer?`<span class="bd0">${leer}</span>`:'');
}
const tags=(a,cls)=>a.map(x=>`<span class="wt ${cls}">${esc(x)}</span>`).join('');
// Gewinn- und Risikospalte einer Handlung (auch für Wagnisse: Erfolg links, Fehlschlag rechts)
function gainLoss(p,x,e,isProj,chance){
  const ok=wirkung(isProj?{...x,resolve:false}:x,e);
  let gain,loss;
  if(x.roll){
    const f=isProj?{}:(x.roll.fail||{});const w=wirkung(f,e);
    if(!isProj&&!f.escalateNow)w.bad.unshift('Karte bleibt liegen');
    w.bad.unshift('Chip weg');
    gain=`<div class="wh">bei Erfolg <b>${pct(chance)}</b></div>${bigD({v:ok.gv,p:ok.gp})}${bigD({v:ok.lv,p:ok.lp})}${tags(ok.good,'g')}${tags(ok.bad,'r')}`;
    loss=`<div class="wh">bei Fehlschlag <b>${pct(1-chance)}</b></div>${bigD(w)}${tags(w.bad,'r')}`;
  } else {
    const neg={v:ok.lv,p:ok.lp},pos={v:ok.gv,p:ok.gp};
    gain=`${bigD(pos,'keine Punkte')}${tags(ok.good,'g')}`;
    loss=(neg.v||neg.p||ok.bad.length)?`${bigD(neg)}${tags(ok.bad,'r')}`:'<span class="bd0 ok">kein Risiko</span>';
  }
  return {gain,loss};
}
// Das Zug-Menü: immer dieselben sieben Züge in derselben Reihenfolge wie auf der Spielhilfe.
// Was gerade nicht geht, bleibt sichtbar, ausgegraut, mit dem Grund in einer Zeile (why).
const ZUG=['','Karte bearbeiten','Projekt voranbringen','Bereitschaft','Fähigkeit','Eigenart','Zeit holen','Fertig'];
function options(p){
  const o=[];const c=p.chips;const bauch=has(p,'bauch')&&!p.rolled;const L=p.side==='standing',Pj=p.side==='project';
  const chip=n=>`${n} ${glyph('chip',14)}`;
  const BAUCH='Bauchmensch: Deine erste Handlung der Woche ist ein Wagnis';
  // 1 · Karte bearbeiten
  if(L&&S.open.length){
    S.open.forEach(e=>{
      const cheapest=Math.min(...e.opts.map(x=>optCost(p,x,null,e).cost));
      const payable=c>0||e.opts.some(x=>x.payer&&x.payer!==p.key&&P(x.payer).chips>0);
      const ws=e.opts.map(x=>wirkung(x,e));const best={v:Math.max(...ws.map(w=>w.v)),p:Math.max(...ws.map(w=>w.p))};
      const pen=e.type!=='Chance'&&!e.protected?penFor(e):0;
      o.push({nr:1,id:'ev:'+e.id,kind:'event',eventId:e.id,icon:e.icon,title:e.title,sub:`${e.type} · ${e.opts.length} Wege`,why:payable?'':'Keine Chips mehr',cost:`ab ${chip(cheapest)}`,
        gainH:`<span class="wpre">bis</span>${bigD({v:Math.max(0,best.v),p:Math.max(0,best.p)},'keine Punkte')}`,
        lossH:pen?`<span class="wpre">liegt sie am Wochenende</span>${bigD({v:-pen,p:0})}`:`<span class="wt r">verfällt am Wochenende</span>`,cls:'t-'+e.type,disabled:!payable});
    });
  } else o.push({nr:1,id:'ev',kind:'none',title:ZUG[1],why:!L?'Nur mit Ansage Linie':'Keine Karte auf dem Tisch',disabled:true});
  // 2 · Projekt voranbringen
  {const stn=openStoerungen();
   const why=!Pj?'Nur mit Ansage Projekt':projectLocked()?'Die Vorstudie ist abgegeben':weekCapReached()?`Wochenstein erreicht: diese Woche nicht weiter als Feld ${weekCapAt()}`:c<1?'Keine Chips mehr':'';
   o.push({nr:2,id:'proj',kind:'projectD',title:ZUG[2],sub:`${projectPhaseName()} · 4 Wege${S.project>=6?' · gründlich kostet jetzt 3 Chips':''}${stn?` · ${stn} offene Störung${stn>1?'en':''} bremsen das Wagnis`:''}`,why,cost:`ab ${chip(1)}`,
     gainH:bigD({v:0,p:has(p,'perfekt')?2:1}),lossH:'<span class="wt r">je nach Weg: Folgekarte, Süd-Schuld oder Wurf</span>',cls:'t-Chance',icon:'paper',disabled:!!why})}
  // 3 · Bereitschaft
  {const why=!L?'Nur mit Ansage Linie':S.open.length?'Erst, wenn keine Karte mehr auf dem Tisch liegt':!bereitOk()?'Diese Woche hat schon jemand Bereitschaft gehalten':c<1?'Keine Chips mehr':'';
   o.push({nr:3,id:'bereit',kind:'bereit',title:ZUG[3],sub:'Tisch frei: die Linie am Laufen halten (Wagnis, einmal pro Woche fürs Team)',why,cost:chip(1),gainH:`<div class="wh">bei Erfolg <b>${pct(pSuccess(bereitDiff(),sumParts(wagBase(p,{type:'Bereit'}))))}</b></div>${bigD({v:1,p:0})}`,lossH:'<span class="wt r">Chip weg, sonst nichts</span>',disabled:!!why})}
  // 4 · Fähigkeit der Rolle
  if(p.abilityKey==='help'){const why=!L?'Nur mit Ansage Linie':p.helpUsed?'Diese Woche schon eingesetzt':!S.open.length?'Keine Karte auf dem Tisch':c<1?'Keine Chips mehr':bauch?BAUCH:'';
    o.push({nr:4,id:'help',kind:'help',title:'Hilfe von außen',sub:'Fähigkeit · einmal pro Woche · ein Wagnis wird um 1 leichter',why,cost:chip(1),gainH:'<span class="wt g">ein Wagnis auf dem Tisch wird um 1 leichter</span>',lossH:'<span class="bd0 ok">kein Risiko</span>',disabled:!!why})}
  if(p.abilityKey==='solve'){const why=p.abilityUsed?'Schon eingesetzt (einmal pro Spiel)':!L?'Nur mit Ansage Linie':!S.open.some(e=>e.type==='Störung')?'Keine Störung auf dem Tisch':c<2?'Braucht 2 Chips':bauch?BAUCH:'';
    o.push({nr:4,id:'solve',kind:'solve',title:'Störung durchziehen',sub:'Fähigkeit · einmal pro Spiel · eine Störung weg, ohne Wurf und ohne Nebenwirkung',why,cost:chip(2),gainH:`${bigD({v:basePen(),p:0})}<span class="wt g">Störung weg, ohne Wurf</span>`,lossH:'<span class="bd0 ok">kein Risiko</span>',disabled:!!why})}
  if(p.abilityKey==='push'){const why=p.abilityUsed?'Schon eingesetzt (einmal pro Spiel)':!Pj?'Nur mit Ansage Projekt':projectLocked()?'Die Vorstudie ist abgegeben':S.project<(S.settings.pushFrom||0)?`Erst ab Projekt ${S.settings.pushFrom}`:weekCapReached()?'Wochenstein erreicht':c<2?'Braucht 2 Chips':bauch?BAUCH:'';
    o.push({nr:4,id:'push',kind:'push',title:'Projektschub',sub:`Fähigkeit · einmal pro Spiel · Projekt +${S.settings.pushGain||3} ohne Wurf`,why,cost:chip(2),gainH:bigD({v:0,p:S.settings.pushGain||3}),lossH:'<span class="bd0 ok">kein Risiko</span>',disabled:!!why})}
  if(p.abilityKey==='standby')o.push({nr:4,id:'standby',kind:'none',title:'Störungsbereitschaft',why:'Wirkt von selbst: +2 auf deine Wagnisse bei Störungen',disabled:true,info:true});
  // 5 · Eigenart-Aktion
  {const k=eigOf(p);const g=k&&EIG(k);
   if(k==='flurfunk')o.push({nr:5,id:'flurfunk',kind:'flurfunk',title:'Flurfunk',sub:'Eigenart · oberste Ereigniskarte ansehen',why:p.eigUsed?'Diese Woche schon gehört':'',cost:'kein Zug',gainH:'<span class="wt g">du weißt, was kommt</span>',lossH:`<span class="wpre">bleibt sie liegen</span>${bigD({v:-1,p:0})}<span class="wt r">extra</span>`,disabled:p.eigUsed});
   else if(k==='ruhe'){const why=p.eigUsed?'Diese Woche schon eingesetzt':!S.open.some(e=>e.type!=='Chance')?'Keine Karte, die die Linie belasten würde':'';
     o.push({nr:5,id:'ruhe',kind:'ruhe',title:'Die Ruhe selbst',sub:'Eigenart · eine Karte darf diese Woche liegen bleiben',why,cost:'kein Zug',gainH:'<span class="wt g">eine Karte kostet am Wochenende nichts auf der Linie</span>',lossH:'<span class="wt r">sie wird doppelt schwerer</span>',disabled:!!why})}
   else if(k==='delegier'){const why=p.eigUsed?'Diese Woche schon eingesetzt':c<1?'Keine Chips mehr':bauch?BAUCH:'';
     o.push({nr:5,id:'delegier',kind:'delegier',title:'Delegieren',sub:'Eigenart · einen Chip an jemand anderen geben',why,cost:`${chip(1)}, ist ein Zug`,gainH:'<span class="wt g">jemand anderes hat einen Zug mehr</span>',lossH:'<span class="wt r">dein Zug ist weg</span>',disabled:!!why})}
   else if(k==='bauch')o.push({nr:5,id:'eig',kind:'none',title:'Nachlegen',why:p.eigUsed?'Diese Woche schon nachgelegt':'Geht direkt nach einem misslungenen Wagnis: 1 Chip, Nachwurf mit denselben Boni',disabled:true,info:true});
   else o.push({nr:5,id:'eig',kind:'none',title:ZUG[5],why:g?`${g.name} wirkt über Boni, Mali und Preise, eine eigene Aktion gibt es nicht`:'Ohne Eigenarten gespielt',disabled:true,info:true});}
  // 6 · Zeit holen (kein Zug)
  {const ff=has(p,'feierabend');
   if(S.settings.puffer){const why=ff?'Feierabend ist heilig: Du nimmst nichts aus der Schale':S.puffer<1?'Die Puffer-Schale ist leer':'';
     o.push({nr:6,id:'puffer',kind:'puffer',title:'Puffer nehmen',sub:`Gemeinsame Schale · ${S.puffer} Chip${S.puffer===1?'':'s'} drin`,why,cost:'kein Zug',gainH:'<span class="wt g">+1 Chip für dich</span>',lossH:'<span class="wt r">fehlt dann den anderen</span>',disabled:!!why})}
   if(S.settings.overtime){const why=ff?'Feierabend ist heilig: keine Überstunden':p.overtimeUsed?'Diese Woche schon gemacht':c>0?'Erst, wenn du keine Chips mehr hast':'';
     o.push({nr:6,id:'overtime',kind:'overtime',title:'Überstunden',sub:`Einen Chip aus der nächsten Woche holen · Erschöpfung ${p.erschoepfung}/3`,why,cost:'kein Zug',gainH:'<span class="wt g">+1 Chip jetzt</span>',lossH:`<span class="wt r">−1 Chip nächste Woche</span><span class="wt r">Erschöpfung ${p.erschoepfung+1}/3${p.erschoepfung>=2?', dann fällst du aus':''}</span>`,disabled:!!why})}}
  // 7 · Passen: geht immer
  o.push({nr:7,id:'pass',kind:'pass',title:ZUG[7],sub:S.settings.zug==='reihum'?'Du bist für diese Woche fertig':'Die nächste Person ist dran',cost:'',gainH:c>0&&S.settings.puffer?'<span class="wt g">übrige Zeit wird Puffer fürs Team</span>':'<span class="bd0">nichts</span>',lossH:c>0&&!S.settings.puffer?`<span class="wt r">${c} Chip${c===1?'':'s'} ${c===1?'verfällt':'verfallen'}</span>`:'<span class="bd0 ok">kein Risiko</span>',cls:'pass'});
  return o;
}
function modRow(p,a,hasLern,extra){
  const helpers=S.players.filter(h=>h.key!==p.key&&h.side===p.side&&!h.noPair&&!h.out);
  return `<div class="opts">${!S.settings.begruendung?'<span class="ritual">Sag laut, warum du das tust.</span>':has(p,'bauch')?'<span class="muted">Bauchmensch: Begründen zählt bei dir nicht</span>':`<label><input type="checkbox" id="o-reason" ${a.reason?'checked':''}> Begründet (laut sagen, warum) +1 auf Wagnisse</label>`}${hasLern?`<label><input type="checkbox" id="o-lern" ${a.lern?'checked':''}> Lernkarte: +1 auf Wagnis oder 1 Chip sparen</label>`:''}
    <span class="muted">Zu zweit:</span>${helpers.length?helpers.map(h=>`<label><input type="radio" name="helper" data-h="${h.key}" ${a.helpers.includes(h.key)?'checked':''} ${h.chips<1?'disabled':''}> <span style="color:var(${h.color})">${esc(h.name)}</span> +${helpVal(h,p)} oder zahlt 1 Chip</label>`).join('')+`<label><input type="radio" name="helper" data-h="" ${!a.helpers.length?'checked':''}> allein</label>`:'<span class="muted">niemand auf deiner Seite</span>'}${extra||''}</div>`;
}
// Eine Option als Zeile (Ereigniskarte) oder als Aktionskarte (Projekt)
function optRow(p,x,e,isProj){
  const a=UI.act;const c=optCost(p,x,a,e);const block=optBlock(p,x,isProj);const avail=!block&&c.payer.chips>=c.payerCost&&!(c.payer!==p&&c.payer.out);
  const wag=!!x.roll;const parts=wag?[...wagBase(p,e),...extraParts(p)]:[];const diff=e?wagDiff(e):projectDiff();const bonus=sumParts(parts);const ch=wag?pSuccess(diff,bonus):null;
  const toks=`<span class="ctoks">${Array.from({length:c.payerCost},()=>glyph('chip',18)).join('')}</span>`;
  const costTxt=c.payer!==p?`${toks}<small>zahlt ${esc(c.payer.name)}</small>`:`${toks}${c.helperPays?`<small>+1 von ${esc(c.helper.name)}</small>`:''}${c.notes.length?`<small class="pn">${esc(c.notes.join(', '))}</small>`:''}`;
  const gl=gainLoss(p,x,e,isProj,ch);
  return `<div class="orow hrow ${wag?'wag':''} ${avail?'':'dis'}" data-prev="${x.id}" tabindex="-1">
    <div class="h-name"><div class="ol">${esc(fill(x.label))}${wag?` <span class="wtag">${dieSVG(5,16)} Wagnis</span>`:x.art&&ARTEN[x.art]?` <span class="atag a-${x.art}" title="Art der Handlung: Ein Szenario kann ihren Preis für alle verschieben">${esc(ARTEN[x.art].l)}</span>`:''}</div><div class="ox">${esc(fill(x.text))}</div>
      ${wag?`<div class="wl">${hurdleSVG(diff,20)} Wurf ${sgn(bonus)}${parts.length?` <span class="muted">(${esc(partsTxt(parts))})</span>`:''}</div>`:''}
      ${block?`<div class="blk">${esc(block)}</div>`:''}</div>
    <div class="h-cost">${costTxt}</div>
    <div class="h-gain">${gl.gain}</div>
    <div class="h-loss">${gl.loss}</div>
    <div class="h-go"><button class="small ${wag?'':'primary'}" data-opt="${x.id}" ${avail?'':'disabled'}>Wählen</button></div></div>`;
}
function previewFor(p,x,e,isProj){
  const hOk={resolve:!isProj&&x.resolve&&e?e.id:null,v:x.standing||0,p:isProj?(x.project||0):(x.project||0),side:p.side,sued:x.nachbar?(S.settings.suedPen||1)+(has(p,'netzwerk')?1:0):0};
  let hFail=null;
  if(x.roll){const f=x.roll.fail||{};hFail={resolve:null,v:(f.standing||0)-(f.escalateNow?(S.settings.escPen||1):0),p:f.project||0,side:p.side}}
  return {label:fill(x.label),ok:forecast(hOk),fail:hFail?forecast(hFail):null};
}
function renderSel(p,o){
  const a=UI.act;const hasLern=canLern(p);
  if(o.kind==='event'||o.kind==='projectD'){
    const e=o.kind==='event'?S.open.find(x=>x.id===o.eventId):null;
    const list=o.kind==='event'?e.opts:PROJECT_OPTS.map(x=>projOpt(p,x));
    return `${e?`<details class="readtxt"><summary>Vorlesetext der Karte</summary>${dmBox(e)}</details>`:''}<div class="orows hl"><div class="hl-h" aria-hidden="true"><span>${e?'Wege für diese Karte':'Wege fürs Projekt'}</span><span>Kostet</span><span class="g">Gewinn</span><span class="r">Risiko</span><span></span></div>${list.map(x=>optRow(p,x,e,!e)).join('')}</div>${modRow(p,a,hasLern)}<div class="acts"><button class="ghost" id="o-cancel">Zurück</button></div>`;
  }
  if(o.kind==='bereit'){
    const parts=wagBase(p,{type:'Bereit'});const bonus=sumParts(parts)+extraBonus(p);
    return modRow(p,a,hasLern,`<span class="sum num">${sgn(bonus)} gegen ${bereitDiff()} → ${pct(pSuccess(bereitDiff(),bonus))}</span>`)+`<div class="acts"><button class="primary" id="o-go">Würfeln</button><button class="ghost" id="o-cancel">Abbrechen</button></div>`;
  }
  if(o.kind==='help'||o.kind==='solve'||o.kind==='ruhe'){
    const list=S.open.filter(e=>o.kind==='solve'?e.type==='Störung':o.kind==='ruhe'?e.type!=='Chance':true);
    return `<div class="opts"><span class="muted">Welche Karte? (auch links auf dem Tisch antippen)</span>${list.map(e=>`<button class="small ${a.eventId===e.id?'primary':''}" data-pick="${e.id}">${esc(e.title)}</button>`).join('')}</div>
      <div class="acts"><button class="primary" id="o-go" ${a.eventId?'':'disabled'}>Einsetzen</button><button class="ghost" id="o-cancel">Abbrechen</button></div>`;
  }
  if(o.kind==='delegier')return `<div class="opts"><span class="muted">An wen?</span>${S.players.filter(h=>h.key!==p.key&&!h.out).map(h=>`<button class="small" data-t="${h.key}" style="color:var(${h.color})">${esc(h.name)}</button>`).join('')}<button class="ghost small" id="o-cancel">Abbrechen</button></div>`;
  if(o.kind==='push')return `<div class="acts"><button class="primary" id="o-go">Projektschub einsetzen</button><button class="ghost" id="o-cancel">Abbrechen</button></div>`;
  if(o.kind==='puffer')return `<div class="acts"><button class="primary" id="o-go">Chip nehmen</button><button class="ghost" id="o-cancel">Abbrechen</button></div>`;
  if(o.kind==='overtime')return `<div class="prompt">Du holst dir Zeit aus der nächsten Woche. Das merkt man.</div><div class="acts"><button class="primary" id="o-go">Überstunden machen</button><button class="ghost" id="o-cancel">Abbrechen</button></div>`;
  if(o.kind==='pass')return `<div class="acts"><button class="primary" id="o-go">Fertig für diese Woche</button><button class="ghost" id="o-cancel">Doch nicht</button></div>`;
  return '';
}
function bindStage(p){
  const el=$('stage');
  $('s-tab')?.addEventListener('click',()=>{UI.tabOpen=!UI.tabOpen;render()});
  $('s-secret')?.addEventListener('click',()=>{UI.secretOpen=!UI.secretOpen;if(UI.secretOpen)MO.note('verdeckt',{p});render()});
  $('s-peek')?.addEventListener('click',()=>{UI.peek=null;render()});
  $('s-reroll')?.addEventListener('click',()=>doAction(p,'reroll'));
  $('s-keep')?.addEventListener('click',()=>doAction(p,'keep'));
  el.querySelectorAll('.optc:not(.dis)').forEach(c=>{const go=e=>{
    if(e.target.closest('.opts,.acts,.orows,.dmbox,.selcard,.zc-sel,details,button,label,input'))return;
    const o=options(p).find(x=>x.id===c.dataset.o);if(!o)return;
    if(o.kind==='flurfunk'){doAction(p,'eig');return}
    UI.act={id:o.id,kind:o.kind,eventId:o.eventId||null,reason:false,lern:false,helpers:[]};render();
  };c.addEventListener('click',go);c.addEventListener('keydown',e=>{if(e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go(e)}})});
  const a=UI.act;if(!a)return;
  // Die geöffnete Karte nach oben holen, damit ihre Handlungen ohne Suchen zu sehen sind
  {const sel=el.querySelector('.optc.sel'),body=el.querySelector('.body');if(sel&&body){if(UI.scrolledTo!==a.id){UI.scrolledTo=a.id;body.scrollTop=sel.offsetTop-body.offsetTop-8}else body.scrollTop=UI.bodyScroll}}
  // Vorschau auf dem Brett, solange eine Option unter dem Zeiger liegt
  el.querySelectorAll('[data-prev]').forEach(r=>{const show=()=>{const e=a.kind==='event'?S.open.find(x=>x.id===a.eventId):null;const list=e?e.opts:PROJECT_OPTS.map(x=>projOpt(p,x));const x=list.find(y=>y.id===r.dataset.prev);if(!x)return;UI.preview=previewFor(p,x,e,!e);renderBoard();renderTimer()};
    r.addEventListener('mouseenter',show);r.addEventListener('focusin',show);r.addEventListener('mouseleave',()=>{UI.preview=null;renderBoard();renderTimer()})});
  $('o-reason')?.addEventListener('change',e=>{a.reason=e.target.checked;render()});
  $('o-lern')?.addEventListener('change',e=>{a.lern=e.target.checked;render()});
  el.querySelectorAll('[data-h]').forEach(c=>c.addEventListener('change',()=>{const k=c.dataset.h;a.helpers=k?[k]:[];render()}));
  el.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',()=>{a.eventId=+b.dataset.pick;render()}));
  el.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>doAction(p,'eig',{target:b.dataset.t})));
  el.querySelectorAll('[data-opt]').forEach(b=>b.addEventListener('click',()=>{const opt={optId:b.dataset.opt,eventId:a.eventId,reason:a.reason,lern:a.lern,helpers:a.helpers};if(a.kind==='event')doAction(p,'opt',opt);else doAction(p,'popt',opt)}));
  $('o-cancel')?.addEventListener('click',()=>{UI.act=null;UI.preview=null;render()});
  $('o-go')?.addEventListener('click',()=>{
    const opt={eventId:a.eventId,reason:a.reason,lern:a.lern,helpers:a.helpers};
    if(a.kind==='bereit')doAction(p,'bereit',opt);
    else if(a.kind==='help'||a.kind==='solve'||a.kind==='push')doAction(p,'ability',{eventId:a.eventId});
    else if(a.kind==='ruhe')doAction(p,'eig',{eventId:a.eventId});
    else if(a.kind==='puffer')doAction(p,'puffer');
    else if(a.kind==='overtime')doAction(p,'overtime');
    else if(a.kind==='pass')passTurn();
  });
}
// Sitzreihe: klein, nur Bild, Name und Chips. Wer am Zug ist, steht farbig hervor.
function renderTeam(){
  const cur=(S.phase==='play'||S.phase==='commit')?S.turn:null;
  $('team').innerHTML=S.players.map((p,i)=>{
    const g=EIG(p.eig);const active=cur===i;const done=S.phase==='play'&&p.passed&&!active;
    const st=active?(S.phase==='commit'?'sagt an':'am Zug'):done?'fertig':p.out?'erschöpft':'';
    const tip=[p.name,p.role,p.side&&(S.phase==='commit'||S.phase==='play')?'Ansage '+SIDE[p.side]:'',st,`${p.chips} Chip${p.chips===1?'':'s'}`,S.settings.eigenarten&&g?g.name:''].filter(Boolean).join(' · ');
    return `<div class="seat-t ${active?'active':''} ${done?'passed':''}" style="--pc:var(${p.color})" title="${esc(tip)}">
      ${pf(p)}<span class="n">${esc(p.name)}</span>${chipRow(p.chips,S.settings.chips)}</div>`}).join('');
  $('lk').innerHTML=S.lern.length?`<div class="lkh">Lernkarten</div>${S.lern.map(k=>`<span class="k ${k.used?'used':''}">${esc(k.text)}</span>`).join('')}`:'';
}
function renderLog(){
  const t=$('logtog');
  const apply=()=>{$('logbox').classList.toggle('open',FOLD.log);t.setAttribute('aria-expanded',FOLD.log);t.title=FOLD.log?'Protokoll einklappen':'Protokoll ausklappen';const l=$('log');l.scrollTop=l.scrollHeight};
  if(t&&!t.dataset.b){t.dataset.b='1';apply();t.addEventListener('click',()=>{setFold('log',!FOLD.log);apply()})}
  const el=$('log');const atBottom=el.scrollHeight-el.scrollTop-el.clientHeight<40||!el.dataset.f;
  el.innerHTML=S.log.map(l=>`<div class="l ${l.k}">${l.h||esc(l.t)}</div>`).join('');el.dataset.f='1';if(atBottom)el.scrollTop=el.scrollHeight;
}
function goalHint(p){
  if(p.key==='MA')return `${p.paired}× zu zweit${p.left?', gewechselt':''}`;
  if(p.key==='TP'){let s=0;for(let i=1;i<S.projectHist.length;i++)if(S.projectHist[i]===S.projectHist[i-1])s++;return s?`Projekt stand ${s}× still`:'nie stehen geblieben'}
  if(p.key==='BL')return 'Verlauf der Linie im Protokoll';return 'siehe Protokoll';
}
// Warum gewonnen oder verloren, in einem Satz, dazu die Schlussrechnung
function endReason(){
  const sr=S.log.filter(l=>/Schlussrechnung/.test(l.t)).map(l=>l.t.replace(/^Linie sinkt auf \d+ \(Schlussrechnung: /,'').replace(/\)\.?$/,'')).join(', ');
  const why=S.won?`Die Vorstudie ist fertig, und die Linie steht bei ${S.standing} (Ziel: mindestens ${S.settings.winV}).`:
    S.restructuring?'Die Linie ist auf 0 gefallen: Der Vorstand hat eine kommissarische Leitung eingesetzt.':
    S.project<S.settings.projectTarget?`Die Vorstudie ist nicht fertig: Projekt ${S.project} von ${S.settings.projectTarget}.`:
    `Die Vorstudie ist fertig, aber die Linie steht nur bei ${S.standing} (Ziel: mindestens ${S.settings.winV}).`;
  return why+(sr?` Schlussrechnung: ${esc(sr)}.`:'');
}
function renderEnd(){
  const st=S.stats;
  return `<div class="who"><div><div class="nm" style="color:var(${S.won?'--good':'--crit'})">${S.won?'Teamziel erreicht':'Teamziel verfehlt'}</div><div class="rl">Nach Woche ${S.round}</div></div></div><div class="body">
    <div class="prompt">${endReason()}</div>
    <div class="tiles"><div class="tile"><div class="v num">${S.project}/${S.settings.projectTarget}</div><div class="k">Projekt</div></div><div class="tile"><div class="v num">${S.standing}</div><div class="k">Linie</div></div><div class="tile"><div class="v num">${st.sicher}</div><div class="k">sichere Wege</div></div><div class="tile"><div class="v num">${st.wagnis}</div><div class="k">Wagnisse</div></div><div class="tile"><div class="v num">${st.succ+st.fails?Math.round(100*st.succ/(st.succ+st.fails)):0}%</div><div class="k">Würfe ok</div></div><div class="tile"><div class="v num">${S.suedGesamt||0}</div><div class="k">Hilfe von Süd</div></div><div class="tile"><div class="v num">${st.timeouts}</div><div class="k">Zeit abgelaufen</div></div></div>
    <div class="prompt">Verdeckte Seiten auf den Tisch. Wer hat sein Ziel geschafft, wer hat es geopfert, wer hat geschwiegen?</div>
    <table class="rev">${S.players.map(p=>`<tr><td style="color:var(${p.color});font-weight:800;white-space:nowrap">${esc(p.name)}${S.settings.eigenarten&&EIG(p.eig)?`<div class="muted" style="font-weight:600">${esc(EIG(p.eig).name)}</div>`:''}</td><td>${esc(fill(p.goal))}<div class="muted">${esc(fill(p.info))}</div></td><td class="muted" style="white-space:nowrap">${goalHint(p)}</td></tr>`).join('')}</table>
    <div class="muted">Wo hast du etwas getan, weil es Punkte brachte, das du im echten Fachgebiet nie tun würdest?</div>
    <div class="row"><button class="big primary" id="s-new">Neues Spiel</button><button id="s-copy">Protokoll kopieren</button></div></div>`;
}
document.addEventListener('click',e=>{if(e.target.id==='s-new')resetGame();if(e.target.id==='s-copy')copyLog(e.target)});

// ---------- Overlay: Aufbau & Einstellungen ----------
function settingsHtml(s){
  return `<div class="grid">
    <label>Würfel<select id="s-dice"><option value="d6" ${s.dice==='d6'?'selected':''}>W6 · Hürden 4–6</option><option value="2d6" ${s.dice==='2d6'?'selected':''}>2W6 · Hürden 7–9</option></select></label>
    <label>Making-of-Kommentare<select id="s-mo"><option value="jeder" ${s.makingOf==='jeder'?'selected':''}>bei jedem Zug</option><option value="erst" ${s.makingOf==='erst'?'selected':''}>nur beim ersten Mal</option><option value="aus" ${s.makingOf==='aus'?'selected':''}>aus</option></select></label>
    <label>Chips pro Woche<input id="s-chips" type="number" min="1" max="6" value="${s.chips}"></label>
    <label>Wochen<input id="s-rounds" type="number" min="2" max="8" value="${s.rounds}"></label>
    <label>Linie Start<input id="s-standing" type="number" min="1" max="10" value="${s.standingStart}"></label>
    <label>Linie Max<input id="s-standingmax" type="number" min="5" max="15" value="${s.standingMax}"></label>
    <label>Projektziel<input id="s-project" type="number" min="3" max="15" value="${s.projectTarget}"></label>
    <label>Hürde min<input id="s-diffmin" type="number" min="2" max="12" value="${s.diffMin}"></label>
    <label>Hürde max<input id="s-diffmax" type="number" min="2" max="12" value="${s.diffMax}"></label>
    <label>Ereignisse pro Woche<input id="s-events" value="${esc(s.events)}" placeholder="3,4,4,5"></label>
    <label>Projekt-Hürden (Wagnis)<input id="s-pd" value="${esc(s.pd)}" placeholder="5,6,7"></label>
    <label>Linie-Verlust je liegengebliebener Karte<input id="s-escpen" type="number" min="1" max="3" value="${s.escPen}"></label>
    <label>Wagnis-Aufschlag<input id="s-wagplus" type="number" min="0" max="3" value="${s.wagnisPlus}"></label>
    <label>Bereitschaft-Hürde<input id="s-bereit" type="number" min="2" max="6" value="${s.bereit}"></label>
    <label>Helfer-Bonus (Wagnis)<input id="s-helpb" type="number" min="1" max="3" value="${s.helpB}"></label>
    <label>Sekunden pro Zug<input id="s-turnsec" type="number" min="5" max="180" value="${s.turnSec}"></label>
    <label>Zeit abgelaufen<select id="s-timeout"><option value="hard" ${s.timeoutMode==='hard'?'selected':''}>Chip verloren</option><option value="mild" ${s.timeoutMode==='mild'?'selected':''}>Zug verfällt</option></select></label>
    <label class="ck"><input id="s-eig" type="checkbox" ${s.eigenarten?'checked':''}> Eigenart-Karten</label>
    <label class="ck"><input id="s-kopplung" type="checkbox" ${s.kopplung?'checked':''}> Leisten gekoppelt (Meilensteine, Skepsis)</label>
    <label class="ck"><input id="s-puffer" type="checkbox" ${s.puffer?'checked':''}> Puffer (übrige Chips werden Teamzeit)</label>
    <label class="ck"><input id="s-overtime" type="checkbox" ${s.overtime?'checked':''}> Überstunden erlaubt</label>
    <label>Züge in der Spielphase<select id="s-zug"><option value="block" ${s.zug!=='reihum'?'selected':''}>ein Zug pro Person und Woche</option><option value="reihum" ${s.zug==='reihum'?'selected':''}>reihum, eine Handlung pro Zug (v3.3)</option></select></label>
    <label class="ck"><input id="s-begr" type="checkbox" ${s.begruendung?'checked':''}> Begründung als Häkchen (+1 aufs Wagnis, v3.3)</label>
    <label class="ck"><input id="s-stillstand" type="checkbox" ${s.stillstand?'checked':''}> Stillstand kostet</label>
    <label class="ck"><input id="s-prio" type="checkbox" ${s.prio?'checked':''}> Priorität der Woche</label>
    <label class="ck"><input id="s-callfail" type="checkbox" ${s.callFail?'checked':''}> Call-Fehlschlag kostet die Linie 1</label>
    <label class="ck"><input id="s-critonce" type="checkbox" ${s.critOnce?'checked':''}> Glanzwurf nur 1× pro Woche</label>
    <label class="ck"><input id="s-turntimer" type="checkbox" ${s.turnTimer?'checked':''}> Zugtimer (Stoppuhr)</label>
    <label class="ck"><input id="s-wz" type="checkbox" ${s.wochenziel?'checked':''}> Gruppenziel je Woche</label>
    <label>Wochenziele Linie/Projekt<input id="s-ziele" value="${esc(s.ziele)}" placeholder="2/2,2/2,3/2,3/2"></label>
    <label>Bonus bei erreichtem Ziel<input id="s-zbonus" type="number" min="0" max="3" value="${s.zielBonus}"></label>
    <label>Sieg ab Linie<input id="s-winv" type="number" min="1" max="10" value="${s.winV}"></label>
    <label>Projektschub: Projekt +<input id="s-pushgain" type="number" min="1" max="4" value="${s.pushGain}"></label>
    <label>Projektschub ab Projekt<input id="s-pushfrom" type="number" min="0" max="8" value="${s.pushFrom}"></label>
    <label>Bonus-Deckel (Begründung, Hilfe, Lernkarte; 0 = aus)<input id="s-bonuscap" type="number" min="0" max="6" value="${s.bonusCap}"></label>
    <label>Wochenstein: Projekt höchstens + je Woche (0 = aus)<input id="s-weekcap" type="number" min="0" max="8" value="${s.weekCap}"></label>
    <label>Patzer<select id="s-patzer"><option value="fehl" ${s.patzer==='fehl'?'selected':''}>nur bei misslungenem Wurf, 1× pro Woche</option><option value="immer" ${s.patzer==='immer'?'selected':''}>jede 1</option></select></label>
    <label>Hilfe von Süd kostet die Linie<input id="s-suedpen" type="number" min="0" max="3" value="${s.suedPen}"></label>
    <label>Vorstands-Call gelingt ab<input id="s-calldiff" type="number" min="2" max="9" value="${s.callDiff}"></label>
    <label>Schlussrechnung: je Folgekarte nach Spielende<input id="s-folgeende" type="number" min="0" max="3" value="${s.folgeEnde}"></label>
    <label class="ck"><input id="s-bereitonce" type="checkbox" ${s.bereitOnce?'checked':''}> Bereitschaft 1× pro Woche fürs Team</label>
    <label class="ck"><input id="s-folgeeinmal" type="checkbox" ${s.folgeEinmal?'checked':''}> Jede Folgekarte nur einmal im Spiel</label></div>`;
}
function readSettings(){
  const g=id=>$(id);const s={...DEFAULT_SETTINGS,...setupSettings};if(!g('s-dice'))return s;
  s.dice=g('s-dice').value;s.makingOf=g('s-mo').value;s.chips=+g('s-chips').value;s.rounds=+g('s-rounds').value;s.standingStart=+g('s-standing').value;s.standingMax=+g('s-standingmax').value;s.projectTarget=+g('s-project').value;
  s.diffMin=+g('s-diffmin').value;s.diffMax=+g('s-diffmax').value;s.turnSec=+g('s-turnsec').value;s.timeoutMode=g('s-timeout').value;s.turnTimer=g('s-turntimer').checked;s.eigenarten=g('s-eig').checked;s.kopplung=g('s-kopplung').checked;
  s.events=g('s-events').value||DEFAULT_SETTINGS.events;s.pd=g('s-pd').value||DEFAULT_SETTINGS.pd;s.escPen=+g('s-escpen').value||1;s.bereit=+g('s-bereit').value||5;s.helpB=+g('s-helpb').value||1;s.callFail=g('s-callfail').checked;s.critOnce=g('s-critonce').checked;s.wagnisPlus=+g('s-wagplus').value||0;s.puffer=g('s-puffer').checked;s.overtime=g('s-overtime').checked;s.zug=g('s-zug').value;s.begruendung=g('s-begr').checked;s.stillstand=g('s-stillstand').checked;s.prio=g('s-prio').checked;s.wochenziel=g('s-wz').checked;s.ziele=g('s-ziele').value||'2/2,2/2,3/2,3/2';s.zielBonus=+g('s-zbonus').value||0;if(g('s-szen'))s.szenario=g('s-szen').value;
  s.winV=+g('s-winv').value||1;s.pushGain=+g('s-pushgain').value||1;s.pushFrom=+g('s-pushfrom').value||0;s.bonusCap=+g('s-bonuscap').value||0;s.weekCap=+g('s-weekcap').value||0;s.patzer=g('s-patzer').value;s.suedPen=+g('s-suedpen').value||0;s.callDiff=+g('s-calldiff').value||5;s.folgeEnde=+g('s-folgeende').value||0;s.bereitOnce=g('s-bereitonce').checked;s.folgeEinmal=g('s-folgeeinmal').checked;return s;
}
function bindDice(){$('s-dice')?.addEventListener('change',e=>{if(e.target.value==='2d6'){$('s-diffmin').value=7;$('s-diffmax').value=9}else{$('s-diffmin').value=4;$('s-diffmax').value=6}})}
function simHtml(){return `<details><summary>Balancing: Auto-Sim</summary><div class="row" style="margin-top:8px"><label class="muted">Partien <input id="sim-n" type="number" value="500" min="10" max="5000" style="width:80px"></label>
  <select id="sim-strat">${Object.entries(SIM_STRATS).map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</select><button class="primary" id="btn-sim">Simulieren</button></div><div class="muted">Spielt ganze Partien mit denselben Regeln wie oben, vier Bots, eine Spielweise. Bots rechnen genauer als Menschen: Echte Runden gewinnen seltener.</div><div id="simres" class="tiles sim"></div></details>`}
function bindSim(){$('btn-sim')?.addEventListener('click',()=>{const s=readSettings();const r=simulate(Math.max(10,Math.min(5000,+$('sim-n').value||500)),$('sim-strat').value,s);const pc=x=>Math.round(100*x/r.games)+'%';
  $('simres').innerHTML=`<div class="tile"><div class="v">${pc(r.won)}</div><div class="k">Teamziel</div></div><div class="tile"><div class="v">${pc(r.projectReached)}</div><div class="k">Projekt voll</div></div><div class="tile"><div class="v">${pc(r.lostStanding)}</div><div class="k">Linie 0</div></div><div class="tile"><div class="v num">${r.avgProject.toFixed(1)}</div><div class="k">Ø Projekt</div></div><div class="tile"><div class="v num">${r.avgStanding.toFixed(1)}</div><div class="k">Ø Linie</div></div><div class="tile"><div class="v num">${r.avgDoneWeek?'W'+r.avgDoneWeek.toFixed(1):'–'}</div><div class="k">Vorstudie fertig in</div></div><div class="tile"><div class="v num">${(r.follow/r.games).toFixed(1)}</div><div class="k">Folgekarten/Partie</div></div><div class="tile"><div class="v num">${(r.rolls/r.games).toFixed(0)}</div><div class="k">Würfe/Partie</div></div><div class="tile"><div class="v">${Math.round(100*r.zielRate)}%</div><div class="k">Wochenziel erreicht</div></div>`})}
function eigOptions(sel){return EIGENARTEN.map(g=>`<option value="${g.key}" ${sel===g.key?'selected':''}>${g.nr} · ${g.name}</option>`).join('')}
function eigPreview(k){const g=EIG(k);return `<div class="kcard eig small"><div class="kh">Eigenart · ${g.nr} · steckt dahinter: ${esc(g.staerke)}</div><div class="kt">${esc(g.name)}</div><div class="kq">${esc(g.quote)}</div><div class="kb">${pill('ok','')} ${esc(g.bonus)}</div><div class="km">${pill('boom','')} ${esc(g.malus)}</div>${g.preis?`<div class="kp">${pill('chip','')} Preise: ${esc(preisText(g))}</div>`:''}</div>`}
// Zufällig aus dem Eigenart-Stapel. Ist die Eigenart schon vergeben: nochmal.
function rollEig(i){const taken=setupPlayers.filter((x,j)=>j!==i).map(x=>x.eig);let n,g,t=0;do{n=1+Math.floor(Math.random()*EIGENARTEN.length);g=EIGENARTEN.find(x=>x.nr===n);t++}while(taken.includes(g.key)&&t<50);return {n,g}}
function szInfo(k){const z=SZEN(k);return `<div class="muted">${esc(z.kurz)}</div>${z.regeln.length?`<ul class="szr">${z.regeln.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${z.ziele?`<div class="muted">Wochenziele (Linie/Projekt): ${esc(z.ziele.split(',').join(' · '))}${z.projectTarget?` · Projektziel ${z.projectTarget}`:''}</div>`:''}`}
function showSetup(){
  const ov=$('ov');ov.hidden=false;$('app').style.visibility='hidden';
  ov.innerHTML=`<div class="box"><h1>Planspiel Hot-Seat</h1><div class="muted">Vier Rollen, eine Spielleitung, ein Bildschirm. Figur wählen, Namen eintragen, Eigenart wählen oder ziehen, Szenario wählen, los. Regelstand ${RULES_VERSION}, Prototyp für die Brettspielfassung.</div>
    <div class="scen">${esc(SCENARIO.intro)}</div>
    <div class="szpick"><label><b>Szenario</b> <select id="s-szen">${SZENARIEN.map(z=>`<option value="${z.key}" ${setupSettings.szenario===z.key?'selected':''}>${esc(z.name)}</option>`).join('')}</select></label><div id="sz-info">${szInfo(setupSettings.szenario)}</div></div>
    <div class="row"><button id="btn-rollall">${d12SVG(EIGENARTEN.length,22)} Alle Eigenarten ziehen</button><span class="muted">${EIGENARTEN.length} Eigenart-Karten, jede mit Bonus, Malus und Preisen. Doppelt gezogen? Nochmal.</span></div>
    <div class="seats">${ROLES.map((r,i)=>{const sp=setupPlayers[i];sp.portrait=sp.portrait||PORTRAITS[i].id;return `<div class="seat" style="--pc:var(${r.color})"><div class="r">${r.role}</div>
      <div class="pick"><div class="pf" id="pf-${i}">${portraitSVG(PORT(sp.portrait),150)}</div><div><input data-n="${i}" value="${esc(sp.name)}" aria-label="Name" style="width:120px"><div class="muted" style="font-size:12px" id="pl-${i}">${esc(PORT(sp.portrait).line)}</div></div></div>
      <div class="pgrid" data-pg="${i}">${PORTRAITS.map(pt=>`<div class="pp ${sp.portrait===pt.id?'on':''}" data-pid="${pt.id}" title="${esc(pt.name)}: ${esc(pt.line)}">${portraitSVG(pt,44)}</div>`).join('')}</div>
      <div class="eigpick"><select data-s="${i}" aria-label="Eigenart">${eigOptions(sp.eig)}</select><button class="small" data-roll="${i}" title="Zufällig ziehen" aria-label="Eigenart zufällig ziehen">${d12SVG(sp.eig?EIG(sp.eig).nr:EIGENARTEN.length,22)}</button></div>
      <div id="sd-${i}">${eigPreview(sp.eig)}</div></div>`}).join('')}</div>
    <details><summary>Regeln anpassen</summary><div style="margin-top:8px">${settingsHtml({...DEFAULT_SETTINGS,...setupSettings})}</div></details>${simHtml()}
    <div class="row"><button class="big primary" id="btn-start">Spiel starten</button>${hasSaved()?'<button id="btn-resume">Spielstand fortsetzen</button>':''}<button class="ghost" id="btn-komp0">Making-of lesen</button><button class="ghost" id="btn-regel0">Spielregel</button><button class="ghost" id="btn-druck0">Druckvorlagen</button><button class="ghost ed-btn" id="btn-ed0" title="Gestaltung umschalten: Grunddesign oder BVG-Edition">${edLabel()}</button></div></div>`;
  ov.querySelectorAll('[data-n]').forEach(i=>i.addEventListener('input',e=>setupPlayers[+i.dataset.n].name=e.target.value));
  ov.querySelectorAll('.pgrid').forEach(g=>g.querySelectorAll('.pp').forEach(pp=>pp.addEventListener('click',()=>{const i=+g.dataset.pg;const pt=PORT(pp.dataset.pid);setupPlayers[i].portrait=pt.id;const inp=ov.querySelector(`[data-n="${i}"]`);if(!inp.value||PORTRAITS.some(x=>x.name===inp.value)){setupPlayers[i].name=pt.name;inp.value=pt.name}$('pf-'+i).innerHTML=portraitSVG(pt,150);$('pl-'+i).textContent=pt.line;g.querySelectorAll('.pp').forEach(x=>x.classList.toggle('on',x.dataset.pid===pt.id))})));
  const setEig=(i,k,rolled)=>{setupPlayers[i].eig=k;ov.querySelector(`[data-s="${i}"]`).value=k;$('sd-'+i).innerHTML=eigPreview(k);const b=ov.querySelector(`[data-roll="${i}"]`);b.innerHTML=d12SVG(EIG(k).nr,22,rolled?'roll':'')};
  ov.querySelectorAll('[data-s]').forEach(i=>i.addEventListener('change',e=>setEig(+i.dataset.s,e.target.value)));
  ov.querySelectorAll('[data-roll]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.roll;const r=rollEig(i);setEig(i,r.g.key,true)}));
  $('btn-rollall').addEventListener('click',()=>{setupPlayers.forEach(x=>x.eig=null);ROLES.forEach((r,i)=>{const x=rollEig(i);setEig(i,x.g.key,true)})});
  $('s-szen').addEventListener('change',e=>{setupSettings.szenario=e.target.value;$('sz-info').innerHTML=szInfo(e.target.value)});
  bindDice();bindSim();
  $('btn-start').addEventListener('click',startGame);
  $('btn-komp0').addEventListener('click',()=>MO.kompendium());
  $('btn-druck0').addEventListener('click',()=>window.open('druckbogen.html','_blank'));
  $('btn-regel0').addEventListener('click',()=>window.open('druckbogen.html?nur=rg&rueck=0&marken=0','_blank'));
  $('btn-ed0').addEventListener('click',toggleEdition);
  $('btn-resume')?.addEventListener('click',()=>{try{S=JSON.parse(localStorage.getItem(STORE));migrate();UI.call=UI.call||{q:CALL_QUESTIONS[0],done:false};closeOverlay();if(timed()&&S.turn!==null)startTurnTimer();render()}catch(e){}});
}
function showSettings(){
  const ov=$('ov');ov.hidden=false;
  ov.innerHTML=`<div class="box"><h1>Einstellungen</h1><div class="muted">Regeländerungen gelten ab dem nächsten Spiel, die Making-of-Einstellung sofort. Regelstand ${RULES_VERSION}. Das Szenario wählt ihr beim Aufbau.</div>${settingsHtml({...DEFAULT_SETTINGS,...(S?S.settings:setupSettings)})}${simHtml()}
    <div class="row"><button class="primary" id="btn-apply">Übernehmen</button><button id="btn-copy">Protokoll kopieren</button><button id="btn-new">Neues Spiel</button><button class="ghost" id="btn-close">Schließen</button></div></div>`;
  bindDice();bindSim();
  $('btn-apply').addEventListener('click',()=>{setupSettings=readSettings();if(S){S.settings.makingOf=setupSettings.makingOf;render()}closeOverlay()});
  $('btn-copy').addEventListener('click',e=>copyLog(e.target));
  $('btn-new').addEventListener('click',()=>{setupSettings=readSettings();resetGame()});
  $('btn-close').addEventListener('click',closeOverlay);
  ov.addEventListener('click',e=>{if(e.target===ov)closeOverlay()},{once:true});
}
function closeOverlay(){$('ov').hidden=true;$('app').style.visibility=''}
function hasSaved(){try{const s=JSON.parse(localStorage.getItem(STORE)||'null');return s&&!s.over&&s.scheduled}catch(e){return false}}
function migrate(){if(S){S.settings={...DEFAULT_SETTINGS,...S.settings};S.weekResolved=S.weekResolved||0;S.ziel=S.ziel||null;S.zielErgebnis=S.zielErgebnis||null;S.milestones=S.milestones||[];S.week=S.week||[];S.weekStart=S.weekStart||{v:S.standing,p:S.project}}}
function startGame(){
  setupSettings=readSettings();setupPlayers.forEach((sp,i)=>{if(!sp.eig)sp.eig=rollEig(i).g.key});
  S=newState(setupSettings,setupPlayers);MO.reset();
  UI={...UI,act:null,lastRoll:null,peek:null,timerId:null,turnEnd:null,call:{q:CALL_QUESTIONS[0],done:false},refl:['',''],flashQ:[],flashBusy:false,secretOpen:false,focus:null,preview:null,deltas:[]};
  logRound(1);logNarr(SCENARIO.intro);
  logSys(`Am Tisch: ${S.players.map(p=>`${p.name} (${p.role}${S.settings.eigenarten?', '+EIG(p.eig).name:''})`).join(', ')}.`);if(szen().key!=='standard')logSys(`Szenario: ${szen().name}.`);logPhase('Ereignis');
  MO.note('start',{players:S.players});
  closeOverlay();flash('Woche 1','round',2000);render();
}
function resetGame(){stopTurnTimer();if(S){setupPlayers=S.players.map(p=>({name:p.name,eig:p.eig,portrait:p.portrait}))}S=null;try{localStorage.removeItem(STORE)}catch(e){}render()}
function copyLog(btn){
  if(!S)return;const txt=S.log.map(l=>l.k==='round'?`\n=== ${l.t} ===`:l.k==='phase'?`--- ${l.t} ---`:l.t).join('\n');
  const done=()=>{const t=btn.textContent;btn.textContent='Kopiert';setTimeout(()=>btn.textContent=t,1500)};
  const fb=()=>{const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){}document.body.removeChild(ta)};
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(txt).then(done).catch(fb);else fb();
}

// ---------- Start ----------
function boot(data){if(data&&data.S){S=data.S;migrate();UI={...UI,...(data.UI||{}),timerId:null,turnEnd:null,flashQ:[],flashBusy:false,menuOpen:false};if(timed()&&S.turn!==null)startTurnTimer()}render()}
try{window.claude?.hot?.snapshot?.(()=>({S,UI:{call:UI.call,refl:UI.refl}}))}catch(e){}
document.addEventListener('keydown',e=>{if(MO.open&&(e.key==='Escape'||e.key==='Enter')){e.preventDefault();MO.close()}});
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
