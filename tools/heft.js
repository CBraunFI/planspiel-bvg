// Spielleitungsheft aus denselben Daten wie Simulator und Druckbogen erzeugen.
// Aufruf: node tools/heft.js   → schreibt docs/Spielleitungsheft_v1.md
// Ändert sich eine Karte, eine Regel oder ein Making-of-Text, einfach neu erzeugen.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const src=['grafik.js','daten.js','makingof.js'].map(f=>fs.readFileSync(path.join(root,'js',f),'utf8')).join('\n;\n');
const ctx={console,Math,JSON,Date,S:null,setupSettings:{},document:{documentElement:{classList:{contains:()=>false}}}};
vm.createContext(ctx);
vm.runInContext(src+';this.D={ROLES,EVENTS,FOLLOW,SZEN_CARDS,SZENARIEN,EIGENARTEN,PROJECT_OPTS,CALL_QUESTIONS,MO_TEXTS,ARTEN,FOCUS_MATCH,DEFAULT_SETTINGS,SCENARIO,MILESTONES,SKEPSIS,RULES_VERSION,CARD,preisText}',ctx);
const D=ctx.D,ST=D.DEFAULT_SETTINGS;
const MA='Mitarbeitende:r';
const fill=t=>String(t).replace(/\{MA\}/g,MA);
const role=k=>D.ROLES.find(r=>r.key===k);
const short=k=>({BL:'Bereichsleitung',TB:'TL Linie',TP:'TL Projekt',MA})[k]||k;
const sg=n=>(n>0?'+':'−')+Math.abs(n);
const wag=e=>e.diff+(ST.wagnisPlus||0);
const PEN=ST.escPen,HURD=String(ST.pd).split(',').map(n=>+n+(ST.wagnisPlus||0));
const EVC=String(ST.events).split(',');
const ZIELE=String(ST.ziele).split(',');
const today=new Date().toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit',year:'numeric'});

function fx(o,isProj){
  const t=[];
  if(o.resolve&&!isProj)t.push('erledigt');
  if(o.project)t.push(`Projekt ${sg(o.project)}`);
  if(o.standing)t.push(`Linie ${sg(o.standing)}`);
  if(o.chipsAll)t.push(`alle +${o.chipsAll} Chip`);
  if(o.later)t.push(`Folgekarte „${D.CARD(o.later.card).title}“ in ${o.later.delay} ${o.later.delay>1?'Wochen':'Woche'}`);
  if(o.nachbar)t.push(`Hilfe von Süd: am Wochenende Linie −${ST.suedPen}`);
  if(o.noPair)t.push(`${role(o.noPair).role} gebunden`);
  if(o.endRound)t.push('danach fertig für die Woche');
  if(o.nextChips)t.push(`nächste Woche ${sg(o.nextChips)} Chip`);
  if(o.pair)t.push('zählt als „zu zweit“');
  if(o.escalateNow)t.push(`Karte eskaliert sofort (Linie −${PEN}, Hürde +1)`);
  return t.join(', ');
}
function optRow(x,isProj){
  const w=!!x.roll;
  const art=w?'Wagnis':x.art?D.ARTEN[x.art].l:'–';
  const cost=`${x.chips} ${x.chips>1?'Chips':'Chip'}${x.payer?` (zahlt ${role(x.payer).role})`:''}`;
  const ok=fx(w?{...x,roll:null}:x,isProj)||(isProj?'':'erledigt');
  const fail=w?(Object.keys(x.roll.fail||{}).length?fx(x.roll.fail,isProj):'Chip weg, Karte bleibt'):'';
  const folge=w?`Wurf gegen die Hürde · Erfolg: ${ok} · Fehlschlag: ${fail}`:ok;
  return `| **${fill(x.label)}** · ${fill(x.text)} | ${art} | ${cost} | ${folge} | ${fill(x.out||'')} |`;
}
function cardMd(e){
  const folge=e.id>=100&&e.id<200;
  let h=`### ${e.id} · ${e.title} (${e.type}, an ${short(e.to)}, Wagnis-Hürde ${wag(e)})\n\n`;
  if(e.read)h+=`**Vorlesen:** ${fill(e.read)}\n\n`;
  if(e.qa)h+=`**Rückfragen:** ${fill(e.qa)}\n\n`;
  h+=`**Wenn sie liegen bleibt:** ${fill(e.esc)}${e.type==='Chance'?'':` (Linie −${PEN}, bei Priorität Linie −${PEN+1}, Hürde +1)`}\n\n`;
  if(e.win)h+=`**Wenn sie gelingt:** ${fill(e.win)}\n\n`;
  h+=`| Handlung | Art | Kosten | Folge | Ausgang (vorlesen) |\n|---|---|---|---|---|\n${e.opts.map(x=>optRow(x,false)).join('\n')}\n`;
  return h;
}
const callCond=q=>q.startsWith('Warum stehen')?'nur wenn Karten offen liegen':q.startsWith('Wer hat entschieden')?'nur wenn eine Störung offen liegt':(q.includes('Süd')||q.includes('Frau Brandt'))?'nur wenn ihr Süd geholt habt':q.startsWith('Warum sehe ich keinen Fortschritt')?'nur wenn das Projekt diese Woche nicht vorankam':'';

const L=[];const P=s=>L.push(s);
P(`# Spielleitungs-Heft – Fachgebiet Nord-Ost\n\nStand: ${today} · Regelstand ${D.RULES_VERSION} · zum Vorlesen und Nachschlagen während des Spiels. Erzeugt mit \`node tools/heft.js\` aus \`js/daten.js\` und \`js/makingof.js\`, genau wie Simulator und Druckbogen.\n`);
P(`## Szenario (zu Beginn vorlesen)\n\n${D.SCENARIO.intro}\n\n**Figuren der Welt:** Dr. Kessler (Vorstand, ruft jede Woche an) · Frau Brandt (Leitung Fachgebiet Süd, freundlich, merkt sich alles) · der Vorsitzende der Arbeitnehmervertretung (lächelt, hat immer einen Zettel) · die Redakteurin einer Fachzeitschrift.\n\nVor dem Spiel wählt die Spielleitung die **Lage in Berlin** (siehe „Szenarien“). Ohne besondere Lage spielt ihr „Ganz normale Wochen“.\n`);

// ---------- Spielregel ----------
P(`## Spielregel auf einen Blick

Dieselbe Regel liegt als A4-Blatt im Druckbogen (Bereich „Spielregel“) und als Spielhilfe bei jeder Person.

**Ziel.** Ihr gewinnt gemeinsam, wenn nach Woche ${ST.rounds} die Vorstudie fertig ist (Projekt ${ST.projectTarget}, das Szenario kann 7 sagen) **und** die Linie mindestens ${ST.winV} beträgt, also außerhalb des roten Bereichs. Fällt die Linie auf 0, setzt der Vorstand eine kommissarische Leitung ein: noch eine letzte Woche mit je einem Chip weniger, dann ist das Spiel verloren.

**Aufbau.** Linie ${ST.standingStart}, Projekt 0, Sterne auf ${D.MILESTONES.join(' und ')}. Szenario-Tafel offen, Stapel nach der Tafel. Jede Person: Tableau, Rollen- und Eigenart-Karte offen, Zielkarte verdeckt, zwei Ansagekarten, ${ST.chips} Chips. Folgekarten liegen getrennt, jede einmal.

**Eine Woche.**
1. **Anruf und Ereignisse:** Prioritätswürfel (1–3 Linie, 4–6 Projekt). Gruppenziel auf die Zieltafel (Linie/Projekt: ${ZIELE.map((z,i)=>`W${i+1} ${z}`).join(' · ')}). Wochenstein ${ST.weekCap} Felder vor die Projektfigur. ${EVC.join(' / ')} Ereignisse ziehen, dazu die Folgekarten der Woche.
2. **Ansage:** reihum, beginnend bei der Person, an die die erste Karte adressiert ist: Linie oder Projekt, offen. Gilt die ganze Woche. Nach Abgabe der Vorstudie sagen alle Linie an.
3. **Spielphase:** Jede Person ist einmal dran, beginnend bei der adressierten. In ihrem Zug handelt sie, so oft die Chips reichen, und sagt vor jeder Handlung laut, warum. Dann „fertig“, die nächste Person ist dran. Übrige Chips verfallen.
4. **Wochenende:** Jede offene Karte Linie −${PEN} (Priorität Linie −${PEN+1}, Szenario ggf. −1 extra) und Hürde +1. Chancen verfallen. Niemand am Projekt: Projekt −1 (Priorität Projekt −2). Niemand in der Linie: Linie −1 (Priorität Linie −2). Priorität Projekt ohne Fortschritt: Linie −1. Je Süd-Marker Linie −${ST.suedPen}.${ST.zielBonus?` Gruppenziel ganz erreicht: Linie +${ST.zielBonus}.`:''} Gruppenziel abhaken: verfehlt, erfüllt, übertroffen. ${ST.puffer?'Je 2 übrige Chips: 1 Puffer-Chip (höchstens 2).':'Übrige Chips verfallen.'} Bereitschaftsfeld leeren.
5. **Vorstands-Call:** Der Vorstand bewertet Linie und Projekt. W6 plus Boni (je Gruppenziel erfüllt +1, übertroffen +1 mehr, nichts liegen geblieben +1), ab ${ST.callDiff}: Linie +1, sonst −1; Widerspruch −1, nächste Woche +1 Chip. 6. **Abrechnung** vorlesen: Gruppenziel, Call, alle Bewegungen. 7. **Reflexion:** Fragen besprechen, eine Lernkarte fürs Team.

**Dein Zug: handeln, solange die Chips reichen, dann fertig.** Immer dieselben sieben Möglichkeiten, wie auf Spielhilfe und Bildschirm:
1. *Karte bearbeiten* (nur Ansage Linie): drei Wege, schnell (billig, mit Haken), gründlich (teurer) oder Wagnis. Der Preis steht auf der Karte und gilt für alle (ein Szenario kann ihn für alle ändern, nie unter 1); ab 2 Chips zahlt jemand mit gleicher Ansage 1 Chip mit.
2. *Projekt voranbringen* (nur Ansage Projekt): Aktionskarte; Hürden ${HURD.join(' / ')}, je offene Störung −1, Skepsis −1, nie über den Wochenstein.
3. *Bereitschaft* (Linie, Tisch leer): 1 Chip, W6 ab ${ST.bereit}: Linie +1, einmal pro Woche fürs Team.
4. *Fähigkeit* der Rolle (siehe Rollenkarte).
5. *Eigenart-Aktion*: nur Flurfunk, Die Ruhe selbst, Delegieren und Bauchmensch (nachlegen).
6. *Zeit holen* (kein Zug): ${ST.puffer?'Puffer-Chip nehmen; ':''}ohne Chips Überstunden (einmal pro Woche).
7. *Fertig*: geht immer, die nächste Person ist dran.

**Wagnis.** 1 Chip, W6 gegen die Hürde; Schwerpunkt +2, Rolle/Eigenart/Szenario je Kartentyp; Helfer:in +2 (zahlt 1 Chip), Lernkarte +1${ST.bonusCap?`, zusammen **höchstens +${ST.bonusCap}**`:''}. Glanzwurf (6): Linie +1, 1× pro Woche. Patzer (1 bei misslungenem Wurf): ein Ereignis mehr, 1× pro Woche. Höchstens eine Lernkarte pro Person und Woche.

**Folgekarten und Hilfe von Süd.** Jede Folgekarte gibt es einmal: Liegt sie nicht im Folgestapel, ist jeder Weg gesperrt, der sie bringen würde; kommt sie durch einen Fehlschlag trotzdem, Hürde +1 auf die vorhandene. Wer Süd holt, legt einen Marker aufs Süd-Feld; am Wochenende kostet jeder Marker die Linie ${ST.suedPen} (Netzwerker:in 1 mehr), dann gehen die Marker zurück.

**Leisten.** Meilensteine ${D.MILESTONES.join(' und ')}: Linie +1 einmalig. Linie 1–${D.SKEPSIS}: Projekt-Wagnisse −1. Projekt am Ziel: abgegeben, Leiste gesperrt, kein Stillstand und keine Projekt-Priorität mehr, Projekt-Wochenziel gilt als erreicht.

**Spielende.** Schlussrechnung: jede Folgekarte noch auf der Wochenleiste Linie −${ST.folgeEnde}. Dann Ziel prüfen und verdeckte Seiten aufdecken.
`);

P(`## Die Rollen (offene Seite und verdeckte Seite)\n\nJede Rolle hat einen Schwerpunkt (+2 auf Wagnisse bei passenden Karten), eine Fähigkeit und einen Malus.\n\n| Rolle | Schwerpunkt | Fähigkeit | Malus | Geheimes Ziel | Geheiminfo |\n|---|---|---|---|---|---|\n${D.ROLES.map(r=>`| ${r.role} | +2 bei ${D.FOCUS_MATCH[r.focus].join(', ')}${r.focus==='Projekt'?' und beim Projekt-Wagnis':''} | ${fill(r.ability)} | ${r.malus} | ${fill(r.goal)} | ${fill(r.info)} |`).join('\n')}\n`);

P(`## Handlungen und ihre Preise\n\nJede Ereigniskarte hat drei Wege, immer in derselben Reihenfolge: **schnell** (meist 1 Chip, mit Haken: Nebenwirkung, Folgekarte, Süd, gebunden), **gründlich** (2 oder 3 Chips, sauber oder „danach fertig für die Woche“) und das **Wagnis** für 1 Chip, bei dem der Würfel entscheidet. Der Preis steht auf der Karte und gilt für alle.\n\nJede Handlung (außer dem Wagnis) hat eine **Art**. Sie ist Erzählung, und ein Szenario kann den Preis einer Art für alle um einen Chip verschieben, nie unter 1 Chip:\n\n${Object.values(D.ARTEN).map(a=>`- **${a.l}** (${a.k})`).join('\n')}\n\nWer sich helfen lässt („zu zweit“), lässt bei Handlungen ab 2 Chips einen Chip von der helfenden Person bezahlen. Eine Lernkarte spart ebenfalls einen Chip. Ein Weg mit Folgekarte geht nur, wenn diese Folgekarte im Folgestapel liegt.\n`);

P(`## Eigenart-Karten (${D.EIGENARTEN.length} Stück)\n\nJede Person wählt zu Beginn eine Eigenart für ihre Figur oder zieht sie verdeckt vom gemischten Stapel. Doppelt gezogen: nochmal. Jede Eigenart ist eine Stärke, die zu weit geht: Bonus und Malus kommen aus derselben Eigenschaft. Eigenarten ändern keine Preise, sie wirken auf Würfel und Sonderregeln. In der Reflexion fragt die Spielleitung: Wo hat dir deine Eigenart geholfen, wo hat sie dir geschadet?\n\n| Nr. | Eigenart | Bonus | Malus | Stärke dahinter |\n|---|---|---|---|---|\n${D.EIGENARTEN.map(g=>`| ${g.nr} | **${g.name}** ${g.quote} | ${g.bonus} | ${g.malus} | ${g.staerke} |`).join('\n')}\n`);

P(`## Spielmaterial der Brett- und Kartenfassung

- Spielregel (A4, beidseitig) und vier Spielhilfen (Eine Woche / Dein Zug)
- Spielbrett: Wochenleiste (${ST.rounds} Wochen, mit Gruppenziel je Woche, Feldern für verdeckte Folgekarten und dem Telefon-Plättchen für die Priorität), Linienleiste 0 bis ${ST.standingMax} (Felder 1 bis ${D.SKEPSIS} rot: Skepsis; Ziel am Ende mindestens ${ST.winV}), Projektleiste 0 bis ${ST.projectTarget} (Anlauf, Kernarbeit, Abschluss, Sterne bei ${D.MILESTONES.join(' und ')}), Süd-Feld, Bereitschaftsfeld, Puffer-Schale
- Zieltafel (abwischbar) für das Gruppenziel der Woche, Wochenstein
- Zwei Spielfiguren für die Leisten
- ${D.EVENTS.length} Ereigniskarten, ${D.FOLLOW.length} Folgekarten (eigene Rückseite, jede einmal), ${D.SZEN_CARDS.length} Szenario-Karten, ${D.SZENARIEN.length-1} Szenario-Tafeln
- Je Person: Tableau, Rollenkarte, Eigenart-Karte, verdeckte Zielkarte, zwei Ansagekarten (Linie, Projekt), Erschöpfungsmarker mit drei Feldern
- ${D.PROJECT_OPTS.length} Projekt-Aktionskarten (${D.PROJECT_OPTS.map(o=>o.label).join(', ')})
- ${D.EIGENARTEN.length} Eigenart-Karten, zwei W6 und der Prioritätswürfel
- Chips (Führungszeit), ${ST.puffer?'Puffer-Chips, ':''}Süd-Marker, Hürde-Plättchen +1 und −1, Plättchen Schloss, Teetasse, Ohr, Mond
- Lernkarten, Abrechnungsblock, optional eine 60-Sekunden-Sanduhr
`);

P(`## Projektoptionen\n\nNie über den Wochenstein: Die Projektfigur rückt pro Woche höchstens ${ST.weekCap} Felder vor. Projektschub der Teamleitung Projekt: Projekt +${ST.pushGain}, erst ab Projekt ${ST.pushFrom}.\n\n| Weg | Kosten | Folge | Ausgang |\n|---|---|---|---|\n${D.PROJECT_OPTS.map(x=>{const w=!!x.roll;const cost=x.id==='g'?`${x.chips} Chips (3 im Abschluss ab Projekt 6; Perfektionist:in je +1)`:`${x.chips} Chip`;const f=w?`Wurf gegen die Projekt-Hürde je Phase (${HURD.join(' / ')}) · Erfolg: Projekt +1 · Fehlschlag: Chip weg`:fx(x,true)+(x.later?` (nur wenn sie im Folgestapel liegt)`:'');return `| **${x.label}** · ${x.text} | ${cost} | ${f} | ${x.out} |`}).join('\n')}\n`);

P(`## Szenarien: die Lage in Berlin\n\nDas Szenario wird vor dem Spiel gewählt und gilt alle ${ST.rounds} Wochen. Es ändert den Stapel (eine eigene Szenario-Karte kommt in Woche 1 als erste, einige Karten werden früh eingemischt, andere fliegen raus), die Gruppenziele und gibt Sonderregeln für alle. Die Szenario-Tafel liegt offen neben dem Brett.\n`);
D.SZENARIEN.filter(z=>z.key!=='standard').forEach(z=>{
  const k=D.CARD(z.plus[0]);const plus=z.plus.filter(id=>id<200).map(D.CARD).filter(Boolean);const minus=z.minus.map(D.CARD).filter(Boolean);
  P(`### ${z.name}\n\n*${z.kurz}*\n\n**Vorlesen:** ${z.intro}\n\n**Sonderregeln:**\n${z.regeln.map(t=>`- ${t}`).join('\n')}\n\n**Gruppenziele (Linie/Projekt):** ${z.ziele.split(',').map((x,i)=>`W${i+1} ${x.replace('/','/+')}`).join(' · ')}${z.projectTarget?` · Projektziel ${z.projectTarget}`:''}\n\n**Stapel:** zuerst „${k.title}“ (${k.id}); früh einmischen: ${plus.map(c=>`${c.title} (${c.id})`).join(', ')}; heraus: ${minus.map(c=>`${c.title} (${c.id})`).join(', ')}.\n`);
});
P(`## Grundstapel (${D.EVENTS.length} Karten)\n`);D.EVENTS.forEach(e=>P(cardMd(e)));
P(`## Folgekarten (kommen nur über Entscheidungen, jede einmal)\n`);D.FOLLOW.forEach(e=>P(cardMd(e)));
P(`## Szenario-Karten (je Szenario eine)\n`);D.SZEN_CARDS.forEach(e=>P(cardMd(e)));
P(`## Vorstands-Call: Fragen von Dr. Kessler\n\nDie Bereichsleitung antwortet. Wer die Eigenart Folienkönig:in hat, darf stattdessen antworten, mit +2. Gewürfelt wird mit W6 plus Boni aus der Woche: je Gruppenziel erfüllt +1, übertroffen +1 mehr, nichts liegen geblieben +1. Überzeugt ab ${ST.callDiff}: Linie +1, sonst −1. Der Call kommt vor der Abrechnung und steht darin. Wer offen widerspricht: Linie −1, nächste Woche +1 Chip. Fragen nach Spielstand wählen. Eine gestellte Frage kommt auf die Ablage und erst wieder, wenn keine andere passende mehr übrig ist:\n\n${D.CALL_QUESTIONS.map(q=>`- „${q}“${callCond(q)?` *(${callCond(q)})*`:''}`).join('\n')}\n`);
P(`## Designnotizen (Making-of)\n\nDieselben Texte erscheinen im Simulator als Making-of-Kommentare. Je Spielelement steht hier, warum es so gebaut ist und wie es am echten Tisch aussieht.\n`);
Object.values(D.MO_TEXTS).forEach(d=>P(`### ${d.t}\n\n${d.warum}\n\n*Am echten Tisch:* ${d.tisch}\n${d.sl?`\n*Für die Spielleitung:* ${d.sl}\n`:''}`));

const out=path.join(root,'docs','Spielleitungsheft_v1.md');
fs.writeFileSync(out,L.join('\n'));
console.log('geschrieben:',path.relative(root,out),L.join('\n').split('\n').length,'Zeilen');
