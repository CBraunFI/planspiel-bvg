// ---------- Stammdaten ----------
const SCENARIO={
  bereich:'Fachgebiet Nord-Ost', vorstand:'Dr. Kessler', nachbar:'Fachgebiet Süd (Leitung Brandt)',
  intro:'Ihr seid das Fachgebiet Nord-Ost: zwei Straßenbahnlinien, ein Betriebshof, 140 Leute. Seit Montag liegt die Vorstudie „Depot der Zukunft“ auf eurem Tisch, Abgabe in vier Wochen, Dr. Kessler aus dem Vorstand hat sie persönlich bestellt. Gleichzeitig läuft die Linie weiter: Frühschicht, Störungen, Dienstpläne, Presse. Fachgebiet Süd unter Frau Brandt hat Kapazität übrig und ein Auge auf euer Thema. Euer Vertrauen beim Vorstand ist solide, nicht mehr. Jede Woche ist eine Runde. Jede Runde ruft Dr. Kessler an.',
};
// Rollen: Schwerpunkt (+2 auf passende Karten), Fähigkeit, und ein Malus (wurf = Wagnis-Modifikator je Kartentyp)
const ROLES = [
  {key:'BL', role:'Bereichsleitung', focus:'Politik', color:'--p1', ability:'Hilfe von außen: 1 Chip, ein Wagnis wird um 1 leichter (1× pro Woche)', abilityKey:'help',
   malus:'Weit weg vom Gleis: Bei Störungen sind deine Wagnisse −1.', wurf:{Störung:-1},
   goal:'Das Vertrauen des Vorstands darf nie unter 4 fallen', info:'Dr. Kessler plant eine Umstrukturierung, falls die Vorstudie kippt. Nord-Ost würde unter Süd aufgehen'},
  {key:'TB', role:'Teamleitung Linie', focus:'Linie', color:'--p2', ability:'Störung durchziehen: 2 Chips, ohne Wurf und ohne Nebenwirkung (1×/Spiel)', abilityKey:'solve',
   malus:'Der Tagesbetrieb geht vor: Projekt-Wagnisse sind bei dir −1.', wurf:{Projekt:-1},
   goal:'Jede Störung in der Runde lösen, in der sie kommt', info:'{MA} hat ein Angebot von Frau Brandt aus Süd und hat es dir im Vertrauen gesagt'},
  {key:'TP', role:'Teamleitung Projekt', focus:'Projekt', color:'--p3', ability:'Projektschub: 2 Chips für Projekt +2, ohne Wurf und ohne Nebenwirkung (1×/Spiel, erst ab Projekt 3)', abilityKey:'push',
   malus:'Du denkst in Arbeitspaketen: Bei Team-Karten sind deine Wagnisse −1.', wurf:{Team:-1},
   goal:'Das Projekt darf nie zwei Runden in Folge stehen bleiben', info:'Frau Brandt will die Vorstudie nach Süd holen. Es gab schon ein Gespräch mit Dr. Kessler'},
  {key:'MA', role:'Mitarbeitende:r', focus:'Team', color:'--p4', ability:'Störungsbereitschaft: +2 auf Wagnisse bei Störungen (passiv)', abilityKey:'standby',
   malus:'In der Vorstandsetage kennt dich keiner: Bei Politik-Karten sind deine Wagnisse −1.', wurf:{Politik:-1},
   goal:'Du hast ein Angebot aus Süd. Du bleibst, wenn du bis Ende Runde 3 zweimal „zu zweit“ gespielt hast. Sonst: Runde 4 nur ein Chip', info:'Flurfunk: Süd hat gerade Kapazität übrig und sucht Aufgaben'},
];
const FOCUS_MATCH = {Politik:['Politik'], Linie:['Störung'], Projekt:['Chance'], Team:['Team']};
// Portraits: zehn Figuren, jede aus denselben Bausteinen. Spieler wählen eine.
const PORTRAITS=[
  {id:'p1',name:'Ilka',line:'Leitstand, Nachtschicht, kennt jeden Zug',skin:'#d9b995',hair:'bun',hairc:'#4a3326',cloth:'headset',clothc:'#4f6a73',bg:'#3a5f63',acc:'#d8a93e'},
  {id:'p2',name:'Bernd',line:'Dreißig Dienstjahre, misstraut Folien',skin:'#c9a07e',hair:'cap',hairc:'#2a3a44',cloth:'jacket',clothc:'#3b4b56',bg:'#55533f',acc:'#c0392b'},
  {id:'p3',name:'Selin',line:'Hat die Vorstudie im Kopf und im Ordner',skin:'#e2c3a3',hair:'long',hairc:'#2f2420',cloth:'blazer',clothc:'#6f7a5a',bg:'#4a4f66',glasses:true,acc:'#d8a93e'},
  {id:'p4',name:'Tomasz',line:'Fahrer, in der Arbeitnehmervertretung, laut und herzlich',skin:'#d4a98a',hair:'short',hairc:'#5b4a3a',cloth:'vest',clothc:'#d8a93e',bg:'#5a4a3a',acc:'#2f6f6a'},
  {id:'p5',name:'Grete',line:'Werkstatt, repariert alles, auch Stimmungen',skin:'#e6c9ae',hair:'curly',hairc:'#9a9a9a',cloth:'overall',clothc:'#4a5f72',bg:'#3f5a52',acc:'#c0392b'},
  {id:'p6',name:'Amir',line:'Neu im Haus, stellt die richtigen Fragen',skin:'#b98c68',hair:'short',hairc:'#1f1a16',cloth:'shirt',clothc:'#d9d2c0',bg:'#52606b',glasses:true,acc:'#2f6f6a'},
  {id:'p7',name:'Hanne',line:'Assistenz, weiß vor allen, was der Vorstand will',skin:'#dfb9a0',hair:'bob',hairc:'#7a3f2a',cloth:'blazer',clothc:'#8a5a5a',bg:'#5d4a60',acc:'#d8a93e'},
  {id:'p8',name:'Kemal',line:'Disponent, ruhig, bis die Oberleitung fällt',skin:'#c99a78',hair:'beanie',hairc:'#2f6f6a',cloth:'sweater',clothc:'#5a5a4a',bg:'#3a4a5a',acc:'#c0392b'},
  {id:'p9',name:'Ruth',line:'Zahlen, Berichte, trockener Humor',skin:'#efd6bf',hair:'short',hairc:'#d6cfc0',cloth:'cardigan',clothc:'#7a6a5a',bg:'#4f5a4a',glasses:true,acc:'#d8a93e'},
  {id:'p10',name:'Jonah',line:'Azubi, schnell, will alles auf einmal',skin:'#d1a88a',hair:'curly',hairc:'#3a2a1e',cloth:'vest',clothc:'#d8a93e',bg:'#5a5a3a',acc:'#2f6f6a'},
];

// Art einer Handlung. Eigenarten verschieben den Preis je Art (preis), nie unter 1 Chip. Wagnisse haben keine Art: Bei ihnen wirkt die Eigenart auf den Würfel.
const ARTEN={
  selbst:{l:'Selbst anpacken',k:'S'},
  team:{l:'Abgeben',k:'A'},
  gespraech:{l:'Gespräch',k:'G'},
  dienstweg:{l:'Dienstweg',k:'D'},
  extern:{l:'Hilfe holen',k:'H'},
  gruendlich:{l:'Vollprogramm',k:'V'},
};

// Optionen: chips, art, payer, resolve, standing, project, later{card,delay}, nachbar, noPair, endRound, nextChips, pair, chipsAll, roll{fail}
// Jede Karte hat zwei bis vier Handlungen zu 1, 2 oder 3 Chips. Billig heißt Nebenwirkung, das Vollprogramm (3 Chips) ist sauber, kostet aber die Woche.
// read = Vorlesetext der Spielleitung, qa = Rückfrage und Antwort, out = Ausgangssatz je Option
const EVENTS = [
  {id:1,type:'Störung',title:'Oberleitungsschaden',diff:5,to:'TB',icon:'wire',text:'Auf dem Hauptabschnitt hängt die Oberleitung durch, zwei Linien stehen.',esc:'Der Ersatzverkehr läuft chaotisch, die Presse ruft an.',
   read:'Dienstag, 6:40 Uhr. Die Leitstelle meldet: Auf dem Hauptabschnitt hängt die Oberleitung durch, ein Stromabnehmer hat sie erwischt. Zwei Linien stehen, an den Haltestellen wird es voll. Die Werkstatt braucht mindestens den Vormittag.',qa:'„Wie lange dauert die Reparatur?“ Bis mittags, wenn nichts dazwischenkommt. „Haben wir Busse?“ Drei, alle anderen sind im Umlauf.',opts:[
    {id:'a',label:'Süd um Busse bitten',text:'Ein Anruf bei Frau Brandt, zwanzig Minuten später rollen fremde Busse.',chips:1,art:'extern',resolve:true,nachbar:true,out:'Frau Brandt sagt sofort zu. „Gern. Wir helfen uns doch.“ Sie sagt es so, dass du es dir merkst.'},
    {id:'b',label:'Ersatzverkehr aus eigener Kraft',text:'Alle verfügbaren Busse, die Schicht bleibt länger.',chips:2,art:'selbst',resolve:true,later:{card:101,delay:2},out:'Bis mittags fahren eure Busse im Pendel. Die Frühschicht geht um 15 Uhr nach Hause, nicht um 13. Niemand beschwert sich. Noch nicht.'},
    {id:'c',label:'Großeinsatz mit Fahrgastlenkung',text:'Busse, Leute an jeder Haltestelle, Durchsagen im Minutentakt.',chips:3,art:'gruendlich',resolve:true,out:'An jeder Haltestelle steht jemand in Warnweste und erklärt den Weg. Am Abend schreibt ein Fahrgast: „So muss das laufen.“'},
    {id:'w',label:'Provisorium',text:'Der Werkstattmeister sagt, er kriegt das mit Draht und Klemmen hin.',chips:1,roll:{fail:{escalateNow:true}},resolve:true,out:'Der Meister steht auf der Leiter und flucht leise.'}]},
  {id:2,type:'Störung',title:'Krankheitswelle Frühschicht',diff:4,to:'TB',icon:'bed',text:'Drei Kolleg:innen fallen aus, der Dienstplan hat Löcher.',esc:'Überstunden häufen sich, die Arbeitnehmervertretung beschwert sich.',
   read:'Montagmorgen, drei Krankmeldungen in der Frühschicht, alle echt, alle gleichzeitig. Der Dienstplan hat Löcher, die nächste Woche zu groß sind, um sie zu übersehen.',qa:'„Können wir Fahrten streichen?“ Könnt ihr, das merkt der Vorstand. „Wer hat frei?“ Niemand, der nicht schon letzte Woche eingesprungen ist.',opts:[
    {id:'a',label:'{MA} springt ein',text:'Doppelschicht, ohne Diskussion.',chips:1,art:'team',payer:'MA',resolve:true,noPair:'MA',out:'{MA} nickt, holt den Kaffee und fährt. Für Hilfe bei anderen Dingen ist {MA} diese Woche nicht mehr da.'},
    {id:'b',label:'Fahrten streichen',text:'Jede vierte Fahrt fällt aus, angekündigt.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Die Fahrgastinformation meldet „verringertes Angebot“. Dr. Kessler bekommt die Übersicht.'},
    {id:'c',label:'Dienstplan neu schneiden',text:'Zwei Stunden am Plan, dann passt es, und du bist den Tag los.',chips:2,art:'selbst',resolve:true,endRound:true,out:'Um 11 Uhr steht der Plan. Du hast den Rest der Woche keine Zeit mehr für anderes.'},
    {id:'w',label:'Leiharbeit anfordern',text:'Die Agentur verspricht Leute bis mittags.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Die Agentur schickt zwei Leute, die den Betriebshof noch nie gesehen haben.'}]},
  {id:3,type:'Störung',title:'Lkw blockiert die Ausfahrt',diff:4,to:'MA',icon:'truck',text:'Ein Sattelzug steht quer über den Gleisen am Depotausgang.',esc:'Verspätungen summieren sich über den ganzen Tag.',
   read:'Ein Sattelzug hat sich beim Rangieren auf die Gleise am Depotausgang gestellt und kommt nicht mehr vor und nicht zurück. Der Fahrer telefoniert, die erste Bahn wartet, die zweite auch.',qa:'„Können wir ihn abschleppen?“ Nicht ohne Polizei. „Wie lange steht er?“ Bis jemand entscheidet.',opts:[
    {id:'a',label:'Selbst hinfahren',text:'Du regelst das vor Ort, bist dafür den Rest des Tages weg.',chips:1,art:'selbst',resolve:true,endRound:true,out:'Du stehst eine Stunde neben dem Lkw und redest. Es funktioniert. Der Tag ist trotzdem weg.'},
    {id:'b',label:'Polizei und Abschleppdienst',text:'Offizieller Weg, dauert, und der Vorstand liest den Bericht.',chips:2,art:'dienstweg',resolve:true,standing:-1,out:'Nach neunzig Minuten ist die Ausfahrt frei. Der Vorfall steht im Tagesbericht, mit eurem Namen.'},
    {id:'w',label:'Durchwinken lassen',text:'Der Fahrer meint, er kommt da noch vorbei.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Die Bahn schiebt sich Zentimeter für Zentimeter am Lkw vorbei.'}]},
  {id:4,type:'Team',title:'Zwei Teams, keines fühlt sich zuständig',diff:5,to:'TP',icon:'twoq',text:'Zwei Teams halten sich für zuständig für die Vorstudie, keines arbeitet.',esc:'Beide Teams warten jetzt demonstrativ aufeinander.',
   read:'Das Planungsteam und die Werkstatt halten sich beide für die Vorstudie zuständig, seit Dr. Kessler sie „an euch“ gegeben hat. Beide warten auf eine Ansage. Bis dahin arbeitet keiner.',qa:'„Wer hat recht?“ Beide ein bisschen. „Was passiert, wenn wir nichts sagen?“ Sie warten weiter.',opts:[
    {id:'a',label:'Machtwort: Planung übernimmt',text:'Entschieden. Die Werkstatt hat es gehört.',chips:1,art:'dienstweg',resolve:true,later:{card:102,delay:1},out:'Die Planung freut sich. Die Werkstatt sagt nichts, und das ist das Problem.'},
    {id:'b',label:'Beide an einen Tisch',text:'Ein Nachmittag Moderation, danach ziehen sie gemeinsam.',chips:2,art:'gespraech',resolve:true,project:1,nextChips:-1,out:'Nach vier Stunden gibt es eine Aufgabenliste und einen Kuchen. Das Projekt macht einen Schritt. Deine nächste Woche ist schon halb verplant.'},
    {id:'c',label:'Rollen und Schnittstellen festlegen',text:'Ein Workshop, ein Papier, das alle unterschreiben.',chips:3,art:'gruendlich',resolve:true,project:1,out:'Am Ende hängt eine Tabelle an der Wand: Wer macht was, wer entscheidet was. Zum ersten Mal schaut niemand weg.'},
    {id:'w',label:'Laufen lassen',text:'Das klärt sich von selbst, sagst du.',chips:1,roll:{fail:{}},resolve:true,out:'Du schaust in zwei Tagen wieder nach.'}]},
  {id:5,type:'Team',title:'Nur eine Person kennt das alte Stellwerk',diff:4,to:'MA',icon:'folders',text:'Die Person, die das alte Stellwerk versteht, ist in drei Projekten verplant.',esc:'Sie meldet sich für die nächste Woche ab.',
   read:'Es gibt genau eine Person, die das alte Stellwerk versteht, und sie ist diese Woche in drei Projekten gleichzeitig verplant, zwei davon nicht eure. Ihre Mails werden kürzer.',qa:'„Können wir sie freistellen?“ Nur gegen Widerstand der anderen Bereiche. „Was, wenn sie ausfällt?“ Dann steht das Stellwerk.',opts:[
    {id:'a',label:'Aus den anderen Projekten rausziehen',text:'Die anderen Bereiche sind nicht begeistert.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Zwei Bereichsleiter rufen bei Dr. Kessler an. Er ruft bei dir an.'},
    {id:'b',label:'Tandem bilden, Wissen übergeben',text:'Dauert, aber danach hängt nichts mehr an einer Person.',chips:2,art:'team',resolve:true,pair:'MA',nextChips:-1,out:'{MA} sitzt zwei Tage daneben und schreibt mit. Das kostet dich nächste Woche Zeit, aber das Wissen hat jetzt zwei Köpfe.'},
    {id:'c',label:'Prioritäten mit allen drei Projekten klären',text:'Drei Gespräche, ein gemeinsamer Plan für ihre Woche.',chips:2,art:'gespraech',resolve:true,endRound:true,out:'Sie bekommt zwei freie Tage für euch. Du hast dafür die Woche am Telefon verbracht.'},
    {id:'w',label:'Sie schafft das schon',text:'Sie hat es bisher immer geschafft.',chips:1,roll:{fail:{later:{card:103,delay:1}}},resolve:true,out:'Sie sagt: „Geht schon.“ Du glaubst ihr.'}]},
  {id:6,type:'Team',title:'Konflikt in der Schicht',diff:5,to:'TB',icon:'quarrel',text:'Zwei Fahrer:innen weigern sich, gemeinsam Dienst zu tun.',esc:'Der Streit ist jetzt Thema im ganzen Depot.',
   read:'Zwei Fahrer:innen der Spätschicht reden nicht mehr miteinander, seit einem Streit um einen Dienstwechsel. Jetzt weigern sich beide, am selben Tag Dienst zu tun. Der Plan hält das nicht aus.',qa:'„Worum ging es?“ Offiziell um einen Dienstwechsel. „Und inoffiziell?“ Das weiß das ganze Depot, nur du nicht.',opts:[
    {id:'a',label:'Getrennte Dienste einteilen',text:'Schnell gelöst, aber alle reden darüber.',chips:1,art:'dienstweg',resolve:true,later:{card:104,delay:1},out:'Die beiden sehen sich nicht mehr. Der Rest redet umso mehr.'},
    {id:'b',label:'Klärungsgespräch zu dritt',text:'Eine Stunde, in der niemand gern sitzt, und die dich den Tag kostet.',chips:2,art:'gespraech',resolve:true,endRound:true,out:'Nach einer Stunde Schweigen sagt einer von beiden den ersten ganzen Satz. Dein Tag ist danach vorbei.'},
    {id:'c',label:'Mediation mit der Arbeitnehmervertretung',text:'Zwei Termine, eine Vereinbarung, alle Beteiligten am Tisch.',chips:3,art:'gruendlich',resolve:true,out:'Die Vereinbarung passt auf eine Seite. Beide haben unterschrieben, und Tomasz von der Arbeitnehmervertretung erzählt es überall herum.'},
    {id:'w',label:'Anweisung: Ihr fahrt zusammen',text:'Dienst ist Dienst.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Du schickst die Anweisung per Mail.'}]},
  {id:7,type:'Politik',title:'Vorstand will früher einen Zwischenstand',diff:6,to:'BL',icon:'warn',text:'Dr. Kessler will bis Freitag einen Zwischenstand zur Vorstudie, der nicht eingeplant war.',esc:'Die Nachfrage kommt jetzt direkt aus dem Vorstandsbüro.',
   read:'Eine Mail von Dr. Kessler, zwei Zeilen: „Ich brauche bis Freitag einen Zwischenstand zur Vorstudie für die Vorstandssitzung. Zehn Folien reichen.“ Der Zwischenstand war nie eingeplant.',qa:'„Was will er sehen?“ Fortschritt. „Können wir absagen?“ Könnt ihr. Einmal.',opts:[
    {id:'a',label:'Zwischenstand liefern',text:'Ihr nehmt die Zeit aus der Vorstudie selbst.',chips:1,art:'dienstweg',resolve:true,project:-1,out:'Die Folien sind am Freitag fertig. Die Vorstudie ist eine Woche zurück.'},
    {id:'b',label:'Termin verhandeln',text:'Zwei Telefonate, ein Kompromiss, und ein Gefallen, den du schuldest.',chips:2,art:'gespraech',resolve:true,nextChips:-1,out:'Dr. Kessler gibt dir eine Woche mehr. Dafür sitzt du nächste Woche in seinem Lenkungskreis.'},
    {id:'c',label:'Belastbaren Zwischenstand erarbeiten',text:'Ehrliche Zahlen, klare Risiken, eine Nacht Arbeit.',chips:3,art:'gruendlich',resolve:true,standing:1,out:'Dr. Kessler blättert nicht weiter als bis Folie vier. „Das reicht mir. Endlich mal jemand, der Risiken nennt.“'},
    {id:'w',label:'Schöner Foliensatz',text:'Viel Form, wenig Inhalt.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Die Folien sind bunt.'}]},
  {id:8,type:'Politik',title:'Süd will die Vorstudie übernehmen',diff:5,to:'BL',icon:'grab',text:'Frau Brandt beansprucht das Thema der Vorstudie für Süd.',esc:'Es gibt ein Meeting dazu, ohne euch.',
   read:'Frau Brandt aus Süd hat Dr. Kessler ein Papier geschickt: „Depot der Zukunft, ein Vorschlag aus Süd.“ Es liest sich wie eure Vorstudie, nur schneller. Sie hat es dir in Kopie geschickt, mit freundlichen Grüßen.',qa:'„Darf sie das?“ Ja. „Weiß der Vorstand, dass das unser Thema ist?“ Er weiß, wer zuerst liefert.',opts:[
    {id:'a',label:'Vorstudie mit Süd teilen',text:'Gemeinsame Vorstudie, halbe Kontrolle.',chips:1,art:'extern',resolve:true,project:-1,out:'Frau Brandt ist sehr freundlich. Ein Kapitel der Vorstudie gehört jetzt Süd.'},
    {id:'b',label:'Vorstand einschalten',text:'Man merkt sich, wer eskaliert.',chips:2,art:'dienstweg',resolve:true,standing:-1,out:'Dr. Kessler entscheidet für euch. Beim Rausgehen sagt er: „Das hätte ich gern nicht entscheiden müssen.“'},
    {id:'c',label:'Eigenen Plan mit Zeitplan vorlegen',text:'Ihr zeigt, wie weit ihr seid, und wann ihr liefert.',chips:3,art:'gruendlich',resolve:true,out:'Euer Papier hat einen Zeitplan, ihres nicht. Dr. Kessler antwortet Frau Brandt mit einem Satz.'},
    {id:'w',label:'Frau Brandt direkt zur Rede stellen',text:'Ein Gespräch unter vier Augen.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Du gehst rüber nach Süd. Frau Brandt hat Kaffee gekocht.'}]},
  {id:9,type:'Politik',title:'Zahlen in der Presse',diff:5,to:'BL',icon:'paper',text:'Ein Artikel über Pünktlichkeitswerte nennt euer Fachgebiet.',esc:'Die Kommunikation will bis heute Abend eine Stellungnahme.',
   read:'Die Lokalzeitung hat die Pünktlichkeitswerte des Quartals, Linie für Linie. Eure beiden Linien stehen unten. Die Überschrift nennt euren Betriebshof beim Namen. Die Unternehmenskommunikation hat schon angerufen.',qa:'„Stimmen die Zahlen?“ Ja. „Gibt es Gründe?“ Gute sogar. Sie stehen nicht im Artikel.',opts:[
    {id:'a',label:'Fehler eingestehen',text:'Kurze, ehrliche Stellungnahme.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Die Zeitung druckt deinen Satz. Dr. Kessler liest ihn beim Frühstück.'},
    {id:'b',label:'Zahlen aufbereiten und erklären',text:'Der Kontext stimmt die Geschichte, und kostet dich die Nacht.',chips:2,art:'selbst',resolve:true,endRound:true,out:'Um zwei Uhr nachts ist die Stellungnahme fertig. Sie ist gut. Du bist es nicht mehr.'},
    {id:'c',label:'Redaktion auf den Betriebshof einladen',text:'Ein Rundgang, ein Gespräch mit dem Leitstand.',chips:2,art:'gespraech',resolve:true,later:{card:104,delay:2},out:'Die Redakteurin schreibt einen zweiten Artikel, freundlicher. Im Depot fragt man sich, warum die Chefetage plötzlich Zeit für Journalisten hat.'},
    {id:'w',label:'Aussitzen',text:'Morgen ist es eine alte Zeitung.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Du antwortest nicht.'}]},
  {id:10,type:'Chance',title:'Süd bietet Hilfe an',diff:4,to:'MA',icon:'bridge',text:'Süd hat diese Woche Luft und bietet Unterstützung an.',win:'Die Kapazität aus Süd bringt das Projekt voran!',esc:'Das Angebot verfällt.',
   read:'Frau Brandt lässt ausrichten, Süd habe diese Woche zwei Leute frei, und ob ihr Hilfe bei der Vorstudie brauchen könnt. Das Angebot ist echt. Es ist auch nicht umsonst.',qa:'„Was will sie dafür?“ Nichts, sagt sie. „Und wirklich?“ Mitreden, irgendwann.',opts:[
    {id:'a',label:'Süd fest einplanen',text:'Briefing, Aufgabenpaket, Ansprechpartner. Und Süd hat einen Fuß in der Tür.',chips:2,art:'extern',resolve:true,project:1,nachbar:true,out:'Die beiden aus Süd arbeiten gut. Sie berichten auch nach Süd.'},
    {id:'b',label:'Hilfe gegen Gegenleistung',text:'Ihr nehmt die Hilfe und gebt Süd dafür ein Kapitel zum Gegenlesen.',chips:3,art:'gespraech',resolve:true,project:1,out:'Frau Brandt liest das Kapitel und schickt drei kluge Anmerkungen. Quitt.'},
    {id:'w',label:'Einfach machen lassen',text:'Die werden schon wissen, was zu tun ist.',chips:1,roll:{fail:{}},resolve:true,project:1,out:'Ihr schickt ihnen den Ordner.'}]},
  {id:11,type:'Chance',title:'Besuch aus dem Vorstand',diff:5,to:'BL',icon:'visitor',text:'Dr. Kessler will sich die Vorstudie zeigen lassen.',win:'Dr. Kessler ist beeindruckt!',esc:'Der Termin wird abgesagt.',
   read:'Dr. Kessler kommt Donnerstag persönlich auf den Betriebshof. Er will die Vorstudie sehen und, wie er sagt, „ein Gefühl für den Ort bekommen“. Er bringt seine Assistentin mit.',qa:'„Wie lange bleibt er?“ Eine Stunde. „Was erwartet er?“ Dass ihr wisst, was ihr tut.',opts:[
    {id:'a',label:'Das Team führt',text:'{MA} zeigt den Betriebshof, du hältst dich zurück.',chips:2,art:'team',resolve:true,standing:1,pair:'MA',out:'{MA} erklärt die Halle, als wäre es die eigene. Dr. Kessler fragt dich hinterher, wo du solche Leute herhast.'},
    {id:'b',label:'Vorbereiten wie eine Prüfung',text:'Probelauf, Zahlen, Rundgang. Die Woche ist damit durch.',chips:3,art:'gruendlich',resolve:true,standing:2,endRound:true,out:'Dr. Kessler bleibt zwei Stunden statt einer. Beim Gehen sagt er: „Weiter so.“'},
    {id:'w',label:'Spontan zeigen',text:'Authentisch, sagst du.',chips:1,roll:{fail:{standing:-1}},resolve:true,standing:2,out:'Ihr geht einfach los.'}]},
  {id:12,type:'Chance',title:'Erfahrene Kollegin zurück',diff:4,to:'TP',icon:'door',text:'Eine Kollegin kommt früher aus der Elternzeit zurück und kennt das Thema.',win:'Verstärkung! Alle bekommen einen Chip.',esc:'Sie wird einem anderen Projekt zugeteilt.',
   read:'Die Kollegin, die vor zwei Jahren das Depot-Konzept geschrieben hat, kommt drei Monate früher aus der Elternzeit zurück. Die Personalabteilung hat noch keine Stelle für sie. Süd hat schon gefragt.',qa:'„Kann sie sofort anfangen?“ Wenn ihr schnell seid. „Will sie zu uns?“ Sie will arbeiten.',opts:[
    {id:'a',label:'Über die Personalabteilung',text:'Formal sauber, dauert eine Woche, Süd ist schneller im Gespräch.',chips:1,art:'dienstweg',resolve:true,chipsAll:1,nachbar:true,out:'Sie fängt an. Beim Einstand erzählt sie, wie nett Frau Brandt am Telefon war.'},
    {id:'b',label:'Stelle sichern',text:'Du gehst durch die Personalabteilung, bevor Süd es tut. Das kostet dich den Tag.',chips:2,art:'selbst',resolve:true,chipsAll:1,endRound:true,out:'Drei Unterschriften, ein Telefonat mit Süd, das kurz war. Sie fängt Montag an.'},
    {id:'w',label:'Mündlich zusagen',text:'Formalien später.',chips:1,roll:{fail:{}},resolve:true,chipsAll:1,out:'Ihr gebt euch die Hand.'}]},
  {id:13,type:'Störung',title:'Signalstörung im Berufsverkehr',diff:5,to:'TB',icon:'signal',text:'Die Stellwerkstechnik meldet Fehler, auf zwei Abschnitten fahren die Bahnen auf Sicht.',esc:'Der Rückstau reicht bis in die Innenstadt.',
   read:'7:50 Uhr, Berufsverkehr. Das Stellwerk meldet Fehler auf zwei Abschnitten, die Signale fallen auf Halt. Die Bahnen fahren auf Sicht, Schrittgeschwindigkeit, und hinter jeder Bahn wird die Lücke größer.',qa:'„Was sagt die Technik?“ Vielleicht ein Reset, vielleicht eine Platine. „Wie lange?“ Bei einem Reset zehn Minuten. Sonst der Tag.',opts:[
    {id:'a',label:'Takt ausdünnen und ankündigen',text:'Weniger Bahnen, aber verlässlich.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Jede zweite Fahrt fällt aus, angekündigt. Die Fahrgäste sind sauer, aber informiert. Dr. Kessler liest es in der Zeitung.'},
    {id:'b',label:'Leitstelle übernimmt den Funk',text:'Du sitzt den Vormittag in der Leitstelle.',chips:2,art:'selbst',resolve:true,endRound:true,out:'Vier Stunden Funk. Die Bahnen kommen durch. Du nicht mehr zu viel anderem.'},
    {id:'c',label:'Technik von Süd anfordern',text:'Süd hat einen Stellwerksspezialisten im Haus.',chips:2,art:'extern',resolve:true,nachbar:true,out:'Der Spezialist aus Süd tauscht die Platine in zwanzig Minuten. Er lässt seine Visitenkarte liegen.'},
    {id:'w',label:'Stellwerk aus der Ferne neu starten',text:'Die Technik sagt, ein Neustart reicht meistens.',chips:1,roll:{fail:{escalateNow:true}},resolve:true,out:'Jemand drückt den Knopf.'}]},
  {id:14,type:'Störung',title:'Sturmwarnung',diff:4,to:'MA',icon:'storm',text:'Für die Nacht ist Sturm angesagt, Äste auf den Gleisen sind sicher.',esc:'Beide Linien stehen bis in den Vormittag.',
   read:'Der Wetterdienst warnt für die Nacht vor Sturm, Stufe drei. Entlang der Nordstrecke stehen alte Pappeln. Beim letzten Sturm lagen drei davon auf den Gleisen, bis mittags.',qa:'„Wie sicher ist die Warnung?“ So sicher wie Wetter. „Was kostet Bereitschaft?“ Leute, die nachts wach sind.',opts:[
    {id:'a',label:'{MA} übernimmt die Nacht',text:'Freiwillig, sagt {MA}.',chips:1,art:'team',payer:'MA',resolve:true,noPair:'MA',out:'{MA} sitzt mit Thermoskanne im Bereitschaftswagen. Es wird eine lange Nacht.'},
    {id:'b',label:'Bereitschaft aufstocken',text:'Zwei Trupps mehr, Material vorgelagert, und morgen fehlen sie.',chips:2,art:'selbst',resolve:true,nextChips:-1,out:'Um drei Uhr nachts fällt die erste Pappel. Um vier ist die Strecke frei. Die Trupps schlafen den Tag.'},
    {id:'c',label:'Grünflächenamt und Feuerwehr vorwarnen',text:'Ein Anruf beim Bezirk, Bäume sichern lassen, Feuerwehr informieren.',chips:2,art:'dienstweg',resolve:true,later:{card:101,delay:1},out:'Das Amt schickt einen Trupp, der Bezirk will einen Bericht. Eure Leute stehen trotzdem die halbe Nacht an der Strecke.'},
    {id:'w',label:'Wird schon nicht so schlimm',text:'Die Warnungen sind oft übertrieben.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Ihr geht schlafen.'}]},
  {id:15,type:'Team',title:'Kündigung im Leitstand',diff:5,to:'TB',icon:'chair',text:'Ein erfahrener Disponent geht zum Monatsende.',esc:'Die Nachtschichten sind nicht mehr besetzt.',
   read:'Der Disponent mit den meisten Nachtschichten kündigt zum Monatsende, ein privater Grund, kein Streit. Die Nachtschichten im Leitstand hängen an ihm. Eine Nachbesetzung dauert normalerweise vier Monate.',qa:'„Kann man ihn halten?“ Nein, er zieht weg. „Wer kann Nacht?“ Zwei Leute, beide schon am Limit.',opts:[
    {id:'a',label:'Nachbesetzung aus Süd',text:'Frau Brandt leiht jemanden aus, nicht umsonst.',chips:1,art:'extern',resolve:true,nachbar:true,out:'Ab Montag sitzt ein Disponent aus Süd im Leitstand. Er ist gut. Er grüßt von Frau Brandt.'},
    {id:'b',label:'Intern ausbilden',text:'Jemand aus dem Team wächst rein, langsam.',chips:2,art:'team',resolve:true,later:{card:105,delay:1},out:'Ein Fahrer will in den Leitstand. Er kann es lernen. Es wird dauern.'},
    {id:'c',label:'Übergabe und Ausbildung zugleich',text:'Er lernt seinen Nachfolger vier Wochen lang selbst an.',chips:3,art:'gruendlich',resolve:true,out:'Die letzten vier Wochen sitzen zwei am Pult. Beim Abschied sagt er: „Der kann das jetzt.“'},
    {id:'w',label:'Ausschreiben und warten',text:'Vielleicht meldet sich schnell jemand.',chips:1,roll:{fail:{}},resolve:true,out:'Die Anzeige ist online.'}]},
  {id:16,type:'Team',title:'Arbeitnehmervertretung fragt nach Überstunden',diff:5,to:'BL',icon:'scales',text:'Die Arbeitnehmervertretung will die Überstundenliste des Quartals sehen.',esc:'Es gibt eine förmliche Beschwerde.',
   read:'Der Vorsitzende der Arbeitnehmervertretung steht mit einem Zettel in deiner Tür. Er will die Überstundenliste des Quartals, bis Freitag, schriftlich. Er lächelt dabei. Die Liste ist nicht schön.',qa:'„Ist das sein Recht?“ Ja. „Wie schlimm ist die Liste?“ Zwei Leute über dem Limit, seit Monaten.',opts:[
    {id:'a',label:'Zahlen offenlegen',text:'Die Liste ist nicht schön.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Die Arbeitnehmervertretung bedankt sich. Die Liste geht an die Personalabteilung, und von dort weiter nach oben.'},
    {id:'b',label:'Gespräch mit Arbeitnehmervertretung und Team',text:'Ursachen statt Zahlen, und eine Zusage, die dich bindet.',chips:2,art:'gespraech',resolve:true,nextChips:-1,out:'Nach dem Gespräch gibt es einen Plan für weniger Überstunden. Du hast versprochen, ihn selbst zu überwachen.'},
    {id:'c',label:'Abbauplan mit Personalabteilung',text:'Liste, Ursachen, Plan, Termine. Alles schriftlich.',chips:3,art:'gruendlich',resolve:true,out:'Die Arbeitnehmervertretung liest den Plan zweimal und findet nichts. Das ist bei ihr ein Lob.'},
    {id:'w',label:'Formal korrekt antworten',text:'Alles im Rahmen, steht im Brief.',chips:1,roll:{fail:{later:{card:104,delay:1}}},resolve:true,out:'Der Brief ist juristisch einwandfrei.'}]},
  {id:17,type:'Team',title:'Die Neue wird ausgegrenzt',diff:5,to:'MA',icon:'alone',text:'Die neue Kollegin in der Schicht sitzt in der Pause allein.',esc:'Sie hat sich krankgemeldet.',
   read:'Seit sechs Wochen ist eine neue Fahrerin in der Spätschicht. Sie fährt gut. In der Pause sitzt sie allein, im Gruppenchat wird sie nicht erwähnt, beim Dienstwechsel bekommt sie die schlechten Touren. Niemand hat etwas gegen sie, sagen alle.',qa:'„Hat sie sich beschwert?“ Nein. „Woher weißt du es dann?“ Du hast hingeschaut.',opts:[
    {id:'a',label:'{MA} nimmt sie unter die Fittiche',text:'Pausen, Fahrten, Fragen: {MA} ist dran.',chips:1,art:'team',payer:'MA',resolve:true,noPair:'MA',out:'{MA} setzt sich in der Pause zu ihr. Beim dritten Mal setzen sich andere dazu.'},
    {id:'b',label:'Teamrunde: Rollen klären',text:'Unangenehm, wirksam, und du bist den Nachmittag los.',chips:2,art:'gespraech',resolve:true,endRound:true,out:'Eine Stunde Schweigen, dann sagt jemand, was alle denken. Danach ist es besser. Der Nachmittag ist weg.'},
    {id:'c',label:'Dienstwechsel fair regeln',text:'Eine Regel für die Touren, die für alle gilt.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Die Regel steht im Aushang. Die Schicht murrt und beschwert sich bei der Arbeitnehmervertretung, die es nach oben trägt.'},
    {id:'w',label:'Das renkt sich ein',text:'Jeder war mal neu.',chips:1,roll:{fail:{later:{card:106,delay:1}}},resolve:true,out:'Du wartest.'}]},
  {id:18,type:'Politik',title:'Zentrale will jeden Tag einen Bericht',diff:5,to:'BL',icon:'chart',text:'Ab sofort täglich ein Report, Vorlage anbei.',esc:'Die Zentrale fragt, warum nichts kommt.',
   read:'Eine Mail aus der Konzernzentrale, an alle Fachgebiete: Ab sofort täglich bis 9 Uhr ein Kennzahlenreport, Vorlage anbei, vierzehn Felder. Die Vorlage ist für Busbetriebe gemacht.',qa:'„Wer liest das?“ Ein Controller. „Was passiert, wenn wir nicht liefern?“ Eine Erinnerung. Dann eine zweite.',opts:[
    {id:'a',label:'Jemanden für den Bericht abstellen',text:'{MA} tippt ab jetzt jeden Morgen Zahlen.',chips:1,art:'team',payer:'MA',resolve:true,noPair:'MA',out:'Jeden Morgen um halb neun sitzt {MA} an der Vorlage. Die Zahlen stimmen. Die Zeit fehlt woanders.'},
    {id:'b',label:'Auf wöchentlich hochverhandeln',text:'Zwei Termine, gute Argumente, und die Zentrale merkt sich den Namen.',chips:2,art:'gespraech',resolve:true,standing:-1,out:'Wöchentlich reicht, sagt die Zentrale schließlich. Dr. Kessler hört, dass Nord-Ost „Diskussionsbedarf“ hatte.'},
    {id:'c',label:'Report automatisieren',text:'Ein Abend mit der Tabellenkalkulation, dann läuft es von allein.',chips:2,art:'selbst',resolve:true,nextChips:-1,out:'Der Report kommt jeden Morgen um 8:59 Uhr, automatisch. Du hast dafür zwei Abende gebraucht, nicht einen.'},
    {id:'w',label:'Ignorieren',text:'Das versandet, denkst du.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Die Mail bleibt ungelesen.'}]},
  {id:19,type:'Chance',title:'Interview-Anfrage Fachzeitschrift',diff:5,to:'BL',icon:'mic',text:'Eine Fachzeitschrift will über euer Fachgebiet berichten.',win:'Der Artikel erscheint, und die Vorstudie steht drin.',esc:'Die Redaktion nimmt einen anderen Bereich.',
   read:'Eine Fachzeitschrift für Nahverkehr plant ein Heft über Betriebshöfe im Umbruch. Die Redakteurin hat von eurer Vorstudie gehört und will ein Interview, nächste Woche, mit Fotos. Dr. Kessler liest das Heft.',qa:'„Dürfen wir das?“ Mit Freigabe der Kommunikation. „Was, wenn es schiefgeht?“ Dann steht es gedruckt.',opts:[
    {id:'a',label:'Über die Kommunikation',text:'Freigabe, Sprachregelung, ein Termin. Sauber, aber blass.',chips:2,art:'dienstweg',resolve:true,standing:1,out:'Der Artikel ist korrekt. Euer Name steht im dritten Absatz.'},
    {id:'b',label:'Vorbereitet antworten',text:'Kernbotschaften, Freigabe, Fotos. Die Woche ist voll damit.',chips:3,art:'gruendlich',resolve:true,standing:1,project:1,endRound:true,out:'Das Interview ist gut. Die Vorstudie steht auf Seite 12, mit Foto. Die Woche ist trotzdem vorbei.'},
    {id:'w',label:'Spontan zusagen',text:'Du redest gern.',chips:1,roll:{fail:{standing:-1}},resolve:true,standing:1,project:1,out:'Die Redakteurin kommt am Mittwoch.'}]},
  {id:20,type:'Chance',title:'Fördergeld für die Vorstudie',diff:5,to:'TP',icon:'fund',text:'Die Konzernzentrale fördert Vorstudien, Frist in zwei Wochen.',win:'Der Antrag ist durch, das Projekt hat Rückenwind.',esc:'Frist verpasst.',
   read:'Die Zentrale schreibt einen Innovationsfonds aus: Vorstudien zur Depot-Modernisierung werden gefördert. Frist in zwei Wochen, zwölf Seiten Antrag. Süd hat sich schon beworben, hört man.',qa:'„Wie groß ist die Chance?“ Gut, wenn der Antrag gut ist. „Wer schreibt ihn?“ Das ist die Frage.',opts:[
    {id:'a',label:'Gemeinsamer Antrag mit Süd',text:'Zwei Fachgebiete, ein Antrag, doppelte Chance, halber Ruhm.',chips:1,art:'extern',resolve:true,project:1,nachbar:true,out:'Der Antrag geht durch. Auf dem Bescheid steht Süd zuerst.'},
    {id:'b',label:'Antrag schreiben',text:'Zwei Abende, eine gute Chance, und zwei Abende weniger für alles andere.',chips:2,art:'selbst',resolve:true,project:2,nextChips:-1,out:'Der Antrag geht um 23:58 Uhr raus. Drei Wochen später kommt die Zusage.'},
    {id:'w',label:'Kurzantrag',text:'Eine Seite, Daumen drücken.',chips:1,roll:{fail:{}},resolve:true,project:1,out:'Eine Seite, ein Klick.'}]},
  {id:21,type:'Störung',title:'Zu wenig Bahnen: die Reserve ist leer',diff:5,to:'TB',icon:'wrench',text:'Fahrzeugmangel: Die Reserve ist aufgebraucht.',esc:'Im Berufsverkehr fallen Fahrten aus.',
   read:'Drei Bahnen stehen gleichzeitig in der Werkstatt, zwei mit Radschäden, eine mit einem Kurzschluss. Die Reserve ist aufgebraucht. Ab morgen fehlen im Berufsverkehr zwei Umläufe.',qa:'„Wann sind die Bahnen zurück?“ Eine Donnerstag, die anderen nächste Woche. „Hat Süd Reserve?“ Süd hat immer Reserve.',opts:[
    {id:'a',label:'Reserve aus Süd',text:'Zwei Bahnen geliehen, Rückgabe unklar.',chips:1,art:'extern',resolve:true,nachbar:true,out:'Zwei Bahnen mit dem Kennzeichen von Süd fahren auf euren Linien. Alle sehen es.'},
    {id:'b',label:'Umlauf neu planen',text:'Mit weniger Fahrzeugen den vollen Takt halten. Die Planer sind danach durch.',chips:2,art:'team',resolve:true,nextChips:-1,out:'Der neue Umlauf hält. Die Planung hat zwei Nächte durchgearbeitet und nimmt nächste Woche frei.'},
    {id:'c',label:'Werkstatt im Dreischichtbetrieb',text:'Sonderschichten, Teile per Kurier, du koordinierst.',chips:3,art:'gruendlich',resolve:true,out:'Donnerstag sind zwei Bahnen zurück, Freitag die dritte. Der Werkstattmeister bekommt einen Kuchen.'},
    {id:'w',label:'Fahren, bis es knallt',text:'Die Werkstatt wird schon fertig.',chips:1,roll:{fail:{later:{card:107,delay:1}}},resolve:true,out:'Ihr fahrt mit dem, was da ist.'}]},
  {id:22,type:'Team',title:'Zwei wollen in die Vorstudie',diff:5,to:'TP',icon:'arrows',text:'Zwei Teammitglieder wollen raus aus der Linie und rein ins Projekt.',esc:'Beide fahren Dienst nach Vorschrift.',
   read:'Zwei aus der Planung stehen in der Tür: Sie wollen in die Vorstudie, Vollzeit, ab sofort. Beide sind gut. Beide fehlen dann in der Linie. Und beide haben gehört, dass die andere auch gefragt hat.',qa:'„Brauchen wir sie im Projekt?“ Mindestens eine. „Und in der Linie?“ Beide.',opts:[
    {id:'a',label:'Beide reinholen',text:'Das Projekt freut sich, die Linie wird dünn.',chips:1,art:'selbst',resolve:true,project:1,standing:-1,out:'Die Vorstudie bekommt zwei kluge Köpfe. Die Planung in der Linie arbeitet ab jetzt zu zweit statt zu viert.'},
    {id:'b',label:'Eine Person, klar begründet',text:'Ein Gespräch, in dem jemand enttäuscht wird, und das dich Kraft kostet.',chips:2,art:'gespraech',resolve:true,nextChips:-1,out:'Eine geht ins Projekt, eine bleibt. Die, die bleibt, sagt: „Verstehe ich.“ Sie meint es nicht so.'},
    {id:'c',label:'Rotation: beide im Wechsel',text:'Ein Plan, der allen etwas gibt und keinem alles.',chips:3,art:'gruendlich',resolve:true,project:1,out:'Jede ist zwei Tage im Projekt, drei in der Linie. Es ist kompliziert. Es funktioniert.'},
    {id:'w',label:'Entscheidung vertagen',text:'Nächste Woche, versprochen.',chips:1,roll:{fail:{}},resolve:true,out:'Ihr vertagt.'}]},
  // ---------- neu in v3.1 ----------
  {id:23,type:'Störung',title:'Falschparker im Gleis',diff:4,to:'MA',icon:'truck',text:'Ein Lieferwagen steht mit zwei Rädern im Gleis, die Bahn kommt nicht vorbei.',esc:'Hinter der Bahn stauen sich vier weitere.',
   read:'Kurz nach acht, Hauptstraße. Ein Lieferwagen steht mit zwei Rädern im Gleisbereich, Warnblinker an, der Fahrer ist weg. Die Bahn steht davor und klingelt. Hinter ihr steht die nächste.',qa:'„Wo ist der Fahrer?“ Liefert irgendwo im dritten Stock. „Wer darf abschleppen?“ Die Polizei, auf Anforderung.',opts:[
    {id:'a',label:'Abschleppen lassen',text:'Anruf bei der Polizei, Formular, warten.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Nach fünfzig Minuten hängt der Lieferwagen am Haken. In der Abendschau sieht man eure Bahnen in einer langen Reihe.'},
    {id:'b',label:'{MA} sucht den Fahrer',text:'Klingeln, fragen, rufen. Irgendwer weiß, wo er ist.',chips:1,art:'team',payer:'MA',resolve:true,noPair:'MA',out:'{MA} findet ihn im Hinterhof. Er fährt weg, ohne sich zu entschuldigen.'},
    {id:'c',label:'Umleiten und Fahrgäste umsteigen lassen',text:'Kurzwende, Durchsagen, Leute an den Haltestellen.',chips:2,art:'selbst',resolve:true,endRound:true,out:'Die Bahnen wenden an der Kurzwende, die Fahrgäste laufen zweihundert Meter. Du stehst den Vormittag am Funk.'},
    {id:'w',label:'Langsam vorbeifahren',text:'Der Fahrer meint, es passt, wenn er ganz langsam fährt.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Zwei Zentimeter. Vielleicht drei.'}]},
  {id:24,type:'Störung',title:'Hitzewelle',diff:5,to:'TB',icon:'warn',text:'36 Grad, in drei Bahnen fällt die Klimaanlage aus.',esc:'Ein Fahrgast kollabiert, das Video ist im Netz.',
   read:'Dritter Tag über 35 Grad. In drei Bahnen ist die Klimaanlage ausgefallen, im Fahrerstand sind es 41 Grad. Das Personal fragt, ob es eine Hitzeregel gibt. Es gibt eine, von 2019, niemand findet sie.',qa:'„Können wir die Bahnen rausnehmen?“ Dann fehlen Fahrten. „Was sagt die Werkstatt?“ Kältemittel kommt Donnerstag.',opts:[
    {id:'a',label:'Bahnen rausnehmen',text:'Lieber weniger Fahrten als Kollaps im Fahrerstand.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Drei Umläufe fallen aus. Die Fahrgastinformation schreibt „wegen technischer Störung“. Alle wissen, dass es die Hitze ist.'},
    {id:'b',label:'Wasser und kurze Pausen',text:'{MA} fährt mit dem Kühlwagen die Endhaltestellen ab.',chips:1,art:'team',payer:'MA',resolve:true,noPair:'MA',out:'{MA} verteilt Wasser an jeder Endhaltestelle. Die Fahrer:innen winken. Der Tag ist für {MA} damit voll.'},
    {id:'c',label:'Hitzeplan für das ganze Fachgebiet',text:'Pausen, Wasser, Umlauftausch, Werkstatt-Priorität. Mit allen abgestimmt.',chips:3,art:'gruendlich',resolve:true,standing:1,out:'Der Hitzeplan hängt am Donnerstag in jedem Pausenraum. Die Zentrale fragt, ob ihr ihn für alle Fachgebiete freigebt.'},
    {id:'w',label:'Durchhalten bis Donnerstag',text:'Noch zwei Tage, dann kommt das Kältemittel.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Ihr hofft auf ein Gewitter.'}]},
  {id:25,type:'Politik',title:'Senat will einen dichteren Takt',diff:5,to:'BL',icon:'scales',text:'Die Senatsverwaltung will wissen, ob ihr ab Herbst den 5-Minuten-Takt fahren könnt.',esc:'Der Senat fragt jetzt direkt beim Vorstand nach.',
   read:'Ein Brief aus der Senatsverwaltung für Mobilität, über den Vorstand an euch: Ab Herbst wünscht man sich auf eurer Hauptlinie den 5-Minuten-Takt. „Ist das machbar? Antwort bis Monatsende.“ Ihr habt nicht genug Fahrpersonal für den heutigen Takt.',qa:'„Müssen wir Ja sagen?“ Nein. „Was passiert bei Nein?“ Das steht dann auch in einem Brief.',opts:[
    {id:'a',label:'Zusagen',text:'Ja, machbar. Wie, klärt ihr später.',chips:1,art:'dienstweg',resolve:true,later:{card:101,delay:2},out:'Der Senat bedankt sich. Dr. Kessler auch. Der Dienstplaner schaut dich lange an.'},
    {id:'b',label:'Ehrlich absagen',text:'Mit Begründung: zu wenig Personal.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Die Absage ist sachlich. Dr. Kessler muss sie im nächsten Gespräch mit dem Senat erklären.'},
    {id:'c',label:'Machbarkeitsplan mit Bedingungen',text:'Ja, wenn: zwölf Fahrer:innen mehr, zwei Bahnen mehr. Durchgerechnet.',chips:3,art:'gruendlich',resolve:true,standing:1,out:'Der Senat liest die Bedingungen und lädt euch zu einem Gespräch ein. Dr. Kessler sagt: „So geht Verhandeln.“'},
    {id:'w',label:'Ein Telefonat mit dem Referenten',text:'Du kennst da wen.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Du wählst die Durchwahl.'}]},
  {id:26,type:'Chance',title:'Freie Plätze im Quereinsteiger-Kurs',diff:4,to:'TB',icon:'door',text:'Im nächsten Quereinsteiger-Kurs für Fahrpersonal sind noch vier Plätze frei.',win:'Vier neue Fahrer:innen ab nächstem Monat!',esc:'Die Plätze gehen an andere Fachgebiete.',
   read:'Die Fahrschule meldet: Im Quereinsteiger-Kurs ab Montag sind vier Plätze frei. Wer sie bis Freitag belegt, bekommt die Leute in acht Wochen. Süd hat schon zwei angemeldet.',qa:'„Wer kommt in Frage?“ Ihr habt drei Bewerbungen auf dem Tisch. „Was kostet das?“ Paten aus eurer Schicht.',opts:[
    {id:'a',label:'Plätze belegen, {MA} wird Pate',text:'Drei Bewerbungen, ein Pate.',chips:1,art:'team',payer:'MA',resolve:true,chipsAll:1,noPair:'MA',out:'Drei neue Leute in acht Wochen. {MA} hat ab jetzt jeden Dienstag eine Fahrstunde.'},
    {id:'b',label:'Auswahl und Patenprogramm',text:'Gespräche mit allen Bewerbungen, Paten aus jeder Schicht.',chips:3,art:'gruendlich',resolve:true,chipsAll:1,standing:1,out:'Vier Plätze belegt, vier Paten gefunden. Die Fahrschule fragt, wie ihr das so schnell geschafft habt.'},
    {id:'w',label:'Einfach anmelden',text:'Die Fahrschule wird schon sortieren.',chips:1,roll:{fail:{}},resolve:true,chipsAll:1,out:'Drei Namen in ein Formular.'}]},
  {id:27,type:'Störung',title:'Großveranstaltung am Samstag',diff:5,to:'TB',icon:'arrows',text:'Ein Lauf durch die Innenstadt sperrt eure Hauptlinie für den ganzen Tag.',esc:'Fahrgäste stranden an gesperrten Haltestellen.',
   read:'Die Polizei schickt die Sperrpläne für den Stadtlauf am Samstag: Eure Hauptlinie ist von 7 bis 18 Uhr unterbrochen. 40.000 Läufer:innen, doppelt so viele Zuschauer:innen. Die Pläne kommen vier Tage vorher.',qa:'„Gibt es eine Umleitung?“ Eine Kurzwende und einen Bus-Ersatz. „Wer plant das?“ Noch niemand.',opts:[
    {id:'a',label:'Standard-Umleitung',text:'Die vom letzten Jahr. Passt schon.',chips:1,art:'dienstweg',resolve:true,later:{card:104,delay:1},out:'Die Umleitung vom letzten Jahr hat eine Haltestelle, die es nicht mehr gibt. Im Depot wird gelacht.'},
    {id:'b',label:'Busse von Süd',text:'Süd stellt den Ersatzverkehr, ihr die Umleitung.',chips:1,art:'extern',resolve:true,nachbar:true,out:'Der Ersatzverkehr läuft. Auf jedem Bus steht „Süd“.'},
    {id:'c',label:'Eigenes Sonderkonzept',text:'Neue Umleitung, Ersatzbusse, Leute an den Haltestellen.',chips:2,art:'selbst',resolve:true,endRound:true,out:'Am Samstag funktioniert alles. Du warst die ganze Woche damit beschäftigt.'},
    {id:'w',label:'Spontan vor Ort entscheiden',text:'Der Leitstand regelt das am Tag.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Samstag, 6:45 Uhr, der Leitstand ist voll besetzt.'}]},
  {id:28,type:'Team',title:'Übergriff auf eine Fahrerin',diff:5,to:'MA',icon:'quarrel',text:'Eine Fahrerin wurde in der Nacht von einem Fahrgast angegriffen.',esc:'Die Spätschicht verlangt Begleitschutz, sonst fährt sie nicht.',
   read:'Nachts an der Endhaltestelle: Ein betrunkener Fahrgast hat eine Fahrerin angegriffen, sie ist leicht verletzt und krankgeschrieben. In der Spätschicht ist die Stimmung gekippt. Zwei sagen, sie fahren die letzte Runde nicht mehr allein.',qa:'„Gibt es Sicherheitspersonal?“ Auf Anforderung, nicht für jede Fahrt. „Wie geht es ihr?“ Ruf sie an.',opts:[
    {id:'a',label:'Sicherheitsdienst anfordern',text:'Für die letzten Fahrten, zwei Wochen lang.',chips:1,art:'extern',resolve:true,standing:-1,out:'Der Sicherheitsdienst fährt mit. Die Rechnung geht nach oben, mit der Frage, ob das dauerhaft ist.'},
    {id:'b',label:'Anrufen und hinfahren',text:'Du rufst sie an, und dann fährst du die letzte Runde selbst mit.',chips:2,art:'selbst',resolve:true,endRound:true,out:'Sie sagt am Telefon, es geht schon. Nachts sitzt du neben dem Fahrerstand. Die Schicht sieht es.'},
    {id:'c',label:'Schichtversammlung mit Sicherheitskonzept',text:'Alle reden, dann ein Plan mit Arbeitnehmervertretung und Sicherheit.',chips:3,art:'gruendlich',resolve:true,pair:'MA',out:'Die Versammlung dauert zwei Stunden. Am Ende gibt es Notrufknöpfe, feste Begleitzeiten und einen Plan, den die Schicht selbst geschrieben hat.'},
    {id:'w',label:'Aushang und Hinweis',text:'Ein Aushang mit der Notrufnummer.',chips:1,roll:{fail:{later:{card:101,delay:1}}},resolve:true,out:'Der Aushang hängt neben dem Kaffeeautomaten.'}]},
  {id:29,type:'Politik',title:'Video geht viral',diff:5,to:'BL',icon:'bubbles',text:'Ein Fahrgast filmt, wie ein Fahrer eine Rollstuhlfahrerin stehen lässt.',esc:'Der Fahrgastverband fordert eine Entschuldigung vom Vorstand.',
   read:'Ein Video, 40 Sekunden, seit gestern Abend 300.000 Mal gesehen: Eine Rollstuhlfahrerin an der Haltestelle, die Rampe kommt nicht, die Bahn fährt weiter. Die Kommentare sind laut. Die Wahrheit ist komplizierter: Die Rampe war defekt, gemeldet seit zwei Wochen.',qa:'„War der Fahrer schuld?“ Nicht nur. „Was will die Kommunikation?“ Eine Antwort bis Mittag.',opts:[
    {id:'a',label:'Pressemitteilung über die Kommunikation',text:'Bedauern, Prüfung, Standardtext.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Die Mitteilung ist korrekt und klingt wie eine Mitteilung. Die Kommentare werden nicht leiser.'},
    {id:'b',label:'Den Fahrer schützen',text:'Du stellst dich vor ihn: Die Rampe war gemeldet.',chips:2,art:'gespraech',resolve:true,later:{card:104,delay:1},out:'Das Depot rechnet es dir hoch an. Oben fragt man, warum eine gemeldete Rampe zwei Wochen defekt war.'},
    {id:'c',label:'Entschuldigen und reparieren',text:'Anruf bei der Fahrgästin, Rampen-Check in der ganzen Flotte, öffentlich.',chips:3,art:'gruendlich',resolve:true,standing:1,out:'Die Rollstuhlfahrerin postet ein Foto mit dir an der reparierten Rampe. Der Fahrgastverband lobt euch. Das kommt nicht oft vor.'},
    {id:'w',label:'Nicht reagieren',text:'In drei Tagen kommt das nächste Video.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Ihr wartet auf das nächste Video.'}]},
  {id:30,type:'Chance',title:'Dienstplan-App: Pilot gesucht',diff:5,to:'TP',icon:'folders',text:'Die IT sucht ein Fachgebiet für den Pilot einer Dienstplan-App.',win:'Der Pilot läuft, und die Vorstudie hat ein Kapitel mehr.',esc:'Der Pilot geht nach Süd.',
   read:'Die IT ruft an: Sie sucht ein Fachgebiet, das die neue Dienstplan-App testet, sechs Wochen, ab sofort. Tauschbörse für Dienste, Krankmeldung per Klick. Für die Vorstudie wäre das ein Geschenk. Für die Schicht erst mal Arbeit.',qa:'„Will die Schicht das?“ Die Jüngeren schon. „Was sagt die Arbeitnehmervertretung?“ Sie will gefragt werden.',opts:[
    {id:'a',label:'Zusagen und loslegen',text:'Die IT kommt Montag, die Schicht erfährt es Montag.',chips:1,art:'selbst',resolve:true,project:1,later:{card:104,delay:1},out:'Die App läuft. Im Pausenraum heißt es, die Chefetage teste jetzt Apps an Menschen.'},
    {id:'b',label:'Mit Arbeitnehmervertretung und Schicht',text:'Erst fragen, dann zusagen.',chips:2,art:'gespraech',resolve:true,project:1,nextChips:-1,out:'Die Schicht stimmt zu, mit zwei Bedingungen. Die Gespräche ziehen sich in die nächste Woche.'},
    {id:'c',label:'Pilot mit Auswertung für die Vorstudie',text:'Gemeinsamer Plan, Messpunkte, ein Kapitel für die Vorstudie.',chips:3,art:'gruendlich',resolve:true,project:2,endRound:true,out:'Nach zwei Wochen gibt es die ersten Zahlen: 30 Prozent weniger Telefonate im Leitstand. Das Kapitel schreibt sich fast von allein.'},
    {id:'w',label:'Die IT macht das schon',text:'Ihr sagt zu, die IT kümmert sich.',chips:1,roll:{fail:{}},resolve:true,project:1,out:'Die IT schickt eine Einladung mit 14 Anhängen.'}]},
];
const FOLLOW = [
  {id:101,type:'Störung',title:'Erschöpfte Schicht',diff:5,to:'TB',icon:'tired',text:'Die Überstunden der letzten Wochen fordern ihren Preis.',esc:'Zwei Fahrer:innen fallen länger aus.',
   read:'Die Überstunden der letzten Wochen sind nicht vergessen. Drei Krankmeldungen in der Frühschicht, kurze Zündschnüre im Pausenraum, ein Fahrer hat am Steuer geweint. Das Team ist leer.',qa:'„Ist das unsere Schuld?“ Ja. „Was hilft?“ Zeit, die ihr nicht habt.',opts:[
    {id:'a',label:'Durchhalten',text:'Noch zwei Wochen, dann wird es ruhiger.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Die Schicht hält durch. Die Arbeitnehmervertretung schreibt an Dr. Kessler.'},
    {id:'b',label:'Freizeitausgleich',text:'Alle bekommen ihre Stunden zurück, jetzt, und der Plan wird dünn.',chips:2,art:'selbst',resolve:true,nextChips:-1,out:'Eine Woche lang fährt die Frühschicht mit Mindestbesetzung. Es geht gerade so.'},
    {id:'c',label:'Entlastung mit Süd',text:'Süd übernimmt zwei Umläufe für eine Woche.',chips:2,art:'extern',resolve:true,nachbar:true,out:'Die Frühschicht hat drei freie Tage. Süd hat zwei Umläufe mehr und erzählt es gern.'},
    {id:'w',label:'Motivationsrede',text:'Kaffee und Kuchen im Pausenraum.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Du stellst dich in den Pausenraum.'}]},
  {id:102,type:'Team',title:'Werkstatt macht Dienst nach Vorschrift',diff:5,to:'TP',icon:'doorclose',text:'Nach dem Machtwort liefert die Werkstatt nur noch das Nötigste.',esc:'Die Werkstatt hat die Mitarbeit an der Vorstudie offiziell beendet.',
   read:'Seit dem Machtwort liefert die Werkstatt nur noch, was im Auftrag steht. Mails werden kurz, Termine werden abgesagt, das Wissen über die Hallen bleibt in der Halle.',qa:'„Sind sie beleidigt?“ Sie sind übergangen worden. „Brauchen wir sie?“ Für das Depot-Kapitel: ja.',opts:[
    {id:'a',label:'Ohne sie weiter',text:'Das Projekt verliert Wissen.',chips:1,art:'selbst',resolve:true,project:-1,out:'Das Depot-Kapitel wird vom Schreibtisch aus geschrieben. Man merkt es.'},
    {id:'b',label:'Werkstatt zurückgewinnen',text:'Du gehst hin und hörst dir alles an. Das dauert.',chips:2,art:'gespraech',resolve:true,endRound:true,out:'Zwei Stunden in der Halle, der Meister redet, du hörst zu. Am Ende sagt er: „Na gut.“'},
    {id:'w',label:'Mail an alle',text:'Appell an den Teamgeist.',chips:1,roll:{fail:{project:-1}},resolve:true,out:'Die Mail hat drei Absätze.'}]},
  {id:103,type:'Störung',title:'Die Stellwerks-Expertin fällt aus',diff:6,to:'MA',icon:'puzzle',text:'Die Person mit dem Spezialwissen ist ausgefallen, niemand kennt das Stellwerk.',esc:'Ein Teilsystem steht still.',
   read:'Sie hat es nicht geschafft. Krankmeldung, sechs Wochen, Diagnose nicht euer Thema. Das alte Stellwerk meldet einen Fehler, und niemand im Haus weiß, was die Meldung bedeutet.',qa:'„Gibt es eine Doku?“ Eine, von 2019, unvollständig. „Der Hersteller?“ Existiert nicht mehr.',opts:[
    {id:'a',label:'Projekt pausieren',text:'Die Vorstudie wartet, bis jemand sich eingearbeitet hat.',chips:1,art:'team',resolve:true,project:-1,out:'Zwei Leute aus dem Projekt lesen die Doku von 2019.'},
    {id:'b',label:'Externe holen',text:'Teuer, schnell, fremd, und der Vorstand fragt, warum ihr das nicht selbst könnt.',chips:2,art:'extern',resolve:true,standing:-1,out:'Ein Ingenieurbüro kommt am Dienstag. Die Rechnung geht nach oben.'},
    {id:'w',label:'Handbuch und Hoffnung',text:'Es gibt eine Doku von 2019.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Ihr blättert.'}]},
  {id:104,type:'Politik',title:'Gerücht: Die Leitung hat die Kontrolle verloren',diff:5,to:'BL',icon:'bubbles',text:'Im Depot heißt es, die Bereichsleitung habe die Kontrolle verloren.',esc:'Das Gerücht hat Dr. Kessler erreicht.',
   read:'Im Depot wird geredet: Die Bereichsleitung wisse nicht, was in den Schichten los ist, die Vorstudie sei wichtiger als die Leute. Niemand sagt es dir ins Gesicht. Die Assistentin von Dr. Kessler hat es schon gehört.',qa:'„Wer streut das?“ Niemand streut. Es wächst. „Stimmt es?“ Ein bisschen.',opts:[
    {id:'a',label:'Offen ansprechen',text:'Du stellst dich in die Kantine.',chips:1,art:'gespraech',resolve:true,standing:-1,out:'Du sagst, was du gehört hast, und fragst, was dran ist. Es wird still. Dann redet jemand. Dr. Kessler hört von der „Krisensitzung“.'},
    {id:'b',label:'Rundgang und Gespräche',text:'Drei Tage, viele Einzelgespräche, kaum Schreibtisch.',chips:2,art:'selbst',resolve:true,endRound:true,out:'Drei Tage Pausenräume, Werkstatt, Leitstand. Am Ende weißt du mehr als vorher. Der Schreibtisch ist voll.'},
    {id:'w',label:'Aussitzen',text:'Gerüchte sterben von allein.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Du sagst nichts.'}]},
  {id:105,type:'Team',title:'Der neue Disponent braucht Einarbeitung',diff:4,to:'TB',icon:'clockman',text:'Der neue Disponent braucht jemanden an seiner Seite.',esc:'Fehler in der Disposition, zwei Ausfälle.',
   read:'Der Fahrer, der in den Leitstand wechselt, lernt schnell, aber der Leitstand verzeiht keine Fehler. Er braucht jemanden neben sich, drei Wochen lang, in jeder Schicht.',qa:'„Wer kann das?“ Die, die schon zu viel machen. „Was, wenn niemand?“ Dann lernt er an echten Fehlern.',opts:[
    {id:'a',label:'{MA} wird Pate',text:'{MA} erklärt, wie der Laden läuft.',chips:1,art:'team',payer:'MA',resolve:true,noPair:'MA',out:'{MA} sitzt neben ihm, drei Wochen, und erklärt jede Entscheidung zweimal.'},
    {id:'b',label:'Selbst einarbeiten',text:'Du sitzt daneben, und sonst nirgends.',chips:2,art:'selbst',resolve:true,endRound:true,out:'Du bist im Leitstand. Alles andere wartet.'},
    {id:'w',label:'Learning by doing',text:'Er wird es schon merken.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Er sitzt allein am Pult.'}]},
  {id:106,type:'Team',title:'Die Neue kündigt',diff:6,to:'MA',icon:'letter',text:'Die neue Kollegin hat die Kündigung auf dem Tisch.',esc:'Sie ist weg, die Schicht ist unterbesetzt.',
   read:'Die neue Fahrerin hat gekündigt, Probezeit, zwei Wochen Frist. In der Begründung steht nichts. Sie fährt weiter gut, bis zum letzten Tag, und sitzt in der Pause allein.',qa:'„Kann man sie umstimmen?“ Vielleicht. „Will sie das?“ Sie will gefragt werden.',opts:[
    {id:'a',label:'Gehen lassen',text:'Manche passen nicht.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Sie geht. Die Schicht fährt mit einer Person weniger, und Dr. Kessler fragt nach der Fluktuation.'},
    {id:'b',label:'Halten: Gespräch und Zusage',text:'Du versprichst, dass sich etwas ändert, und meinst es. Das bindet dich.',chips:2,art:'gespraech',resolve:true,nextChips:-1,out:'Sie zieht die Kündigung zurück. Du hast versprochen, selbst hinzuschauen. Das wirst du jetzt müssen.'},
    {id:'w',label:'Prämie anbieten',text:'Geld hilft, manchmal.',chips:1,roll:{fail:{standing:-1}},resolve:true,out:'Du nennst eine Zahl.'}]},
  {id:107,type:'Störung',title:'Bahn mit Fahrgästen liegen geblieben',diff:6,to:'TB',icon:'tunnel',text:'Eine Bahn ist auf der Brücke liegen geblieben, 200 Fahrgäste, keine Klimaanlage.',esc:'Bilder aus der Bahn sind in den Nachrichten.',
   read:'Es hat geknallt. Eine Bahn, die nicht in die Werkstatt durfte, steht auf der Flussbrücke, 200 Fahrgäste, Türen zu, die Lüftung aus. Die ersten Fotos sind schon draußen.',qa:'„Gefahr für die Leute?“ Nein, nur Hitze und Wut. „Wie lange bis zum Abschleppfahrzeug?“ Vierzig Minuten.',opts:[
    {id:'a',label:'Warten auf das Abschleppfahrzeug',text:'Vierzig Minuten mit geschlossenen Türen.',chips:1,art:'dienstweg',resolve:true,standing:-2,out:'Vierzig Minuten. Die Fotos aus der Bahn laufen am Abend in den Nachrichten.'},
    {id:'b',label:'Evakuierung, alle Mann',text:'Alles, was Beine hat, auf die Brücke.',chips:3,art:'gruendlich',resolve:true,endRound:true,out:'Nach zwanzig Minuten gehen die Fahrgäste begleitet über den Gleisweg zur Haltestelle. Sie klatschen sogar. Das Fachgebiet ist den Tag über leer.'},
    {id:'w',label:'Fahrer versucht Neustart',text:'Manchmal geht es wieder.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Der Fahrer dreht den Schlüssel.'}]},
  {id:108,type:'Team',title:'Nacharbeit an der Vorstudie',diff:5,to:'TP',icon:'eraser',text:'Der schnelle Abschnitt von neulich hält der Prüfung nicht stand.',esc:'Der Fehler ist Dr. Kessler aufgefallen.',
   read:'Das Kapitel, das ihr schnell geschrieben habt, ist durch die Fachprüfung gefallen: falsche Annahmen bei den Hallenmaßen, eine Tabelle aus dem alten Konzept. Es muss neu, bevor es jemand im Vorstand liest.',qa:'„Wie viel ist falsch?“ Genug. „Hat es schon jemand gesehen?“ Noch nicht.',opts:[
    {id:'a',label:'So lassen',text:'Ein Kapitel fliegt raus.',chips:1,art:'dienstweg',resolve:true,project:-1,out:'Das Kapitel wird gestrichen. Die Vorstudie ist dünner.'},
    {id:'b',label:'Nacharbeiten',text:'Diesmal gründlich, und diese Woche nichts anderes.',chips:2,art:'gruendlich',resolve:true,endRound:true,out:'Das Kapitel wird neu geschrieben. Es ist jetzt gut. Die Woche ist vorbei.'},
    {id:'w',label:'Mit Fußnote einreichen',text:'Eine Einschränkung im Kleingedruckten.',chips:1,roll:{fail:{project:-1}},resolve:true,out:'Ihr setzt eine Fußnote.'}]},
  {id:109,type:'Politik',title:'Süd will in der Vorstudie mitentscheiden',diff:5,to:'TP',icon:'point',text:'Frau Brandt erinnert an ihre Hilfe und will jetzt in der Vorstudie mitentscheiden.',esc:'Süd präsentiert eure Vorstudie als gemeinsame.',
   read:'Frau Brandt ruft an, freundlich wie immer. Süd habe ja geholfen, und jetzt wolle man gern „die Perspektive von Süd“ in der Vorstudie sehen. Ein Kapitel, ein Logo, ein Name auf dem Deckblatt.',qa:'„Hat sie ein Recht darauf?“ Kein formales. „Kann sie uns schaden?“ Sie kann bei Dr. Kessler anrufen.',opts:[
    {id:'a',label:'Mitreden lassen',text:'Ein Kapitel geht in fremde Hände.',chips:1,art:'extern',resolve:true,project:-1,out:'Das Deckblatt hat jetzt zwei Logos.'},
    {id:'b',label:'Freundlich abgrenzen',text:'Dank ja, Mitsprache nein.',chips:2,art:'gespraech',resolve:true,standing:-1,out:'Frau Brandt sagt: „Natürlich.“ Am Abend telefoniert sie mit Dr. Kessler.'},
    {id:'w',label:'Süd ein Gegenangebot machen',text:'Ihr helft Süd beim nächsten Mal.',chips:1,roll:{fail:{project:-1}},resolve:true,out:'Du bietest einen Tausch an.'}]},
];
const ALL_CARDS=[...EVENTS,...FOLLOW];
const CARD=id=>ALL_CARDS.find(c=>c.id===id);
const SEEDED_EVENTS=[8,10];
const PROJECT_OPTS=[
  {id:'g',label:'Gründlich',text:'Sauber recherchiert, sauber geschrieben, und sonst diese Woche nichts.',chips:2,project:1,endRound:true,out:'Ein Kapitel steht. Du hast es ganz geschrieben, und sonst nichts.'},
  {id:'s',label:'Schnell',text:'Erst mal etwas Vorzeigbares.',chips:1,project:1,later:{card:108,delay:1},out:'Zehn Seiten in zwei Tagen. Sie sehen gut aus.'},
  {id:'n',label:'Süd einbinden',text:'Die haben Leute und Interesse.',chips:1,project:1,nachbar:true,out:'Zwei Leute aus Süd schreiben mit. Frau Brandt bekommt den Entwurf in Kopie.'},
  {id:'w',label:'Wagnis',text:'Du setzt auf eine Idee, die entweder trägt oder nicht.',chips:1,project:1,roll:{project:true,fail:{}},out:'Du schreibst die Idee auf und zeigst sie herum.'},
];
const CALL_QUESTIONS=['Warum stehen noch Karten offen, obwohl Sie vier Leute haben?','Wer hat entschieden, die Störung liegen zu lassen?','Wie weit ist die Vorstudie, in einem Satz?','Was wusste Ihr Team, das Sie mir nicht gesagt haben?','Warum habe ich das von Frau Brandt erfahren?','Was ist Ihr Plan, falls das nächste Woche wieder passiert?','Wen in Ihrem Team haben Sie diese Woche überfordert?','Was hätten Sie anders gemacht?','Warum sehe ich keinen Fortschritt bei der Vorstudie?','Ich höre, bei Ihnen fahren Bahnen aus Süd. Stimmt das?','Sie hatten ein Wochenziel. Haben Sie es erreicht?'];

// Eigenart-Karten: jede Eigenart ist eine Stärke, die zu weit geht. Bonus und Malus kommen aus derselben Eigenschaft.
// nr = Nummer der Karte (1–25). aktiv = hat einen eigenen Knopf im Zug.
// preis = Chip-Aufschlag oder -Nachlass je Art der Handlung auf Ereigniskarten (nie unter 1)
// wurf  = Wagnis-Modifikator je Kartentyp: Störung, Team, Politik, Chance, Folge (Folgekarten), Projekt, alle
// Was nur der Text sagt (ohne preis/wurf), steckt als Sonderregel im Regelwerk (spiel.js).
const EIGENARTEN = [
  {key:'neinsagen',nr:1,name:'Kann nicht Nein sagen',quote:'„Klar mach ich das noch.“',staerke:'Hilfsbereitschaft',preis:{selbst:-1,extern:1},
   bonus:'Wenn du hilfst, zählst du +3 statt +2.',malus:'Jedes zweite Helfen in einer Woche: ein Strich auf deinem Erschöpfungsmarker.'},
  {key:'perfekt',nr:2,name:'Perfektionist:in',quote:'„Das geht noch besser.“',staerke:'Qualitätsbewusstsein',preis:{gruendlich:-1,team:1},wurf:{alle:-1},
   bonus:'„Gründlich“ bringt dir Projekt +2, kostet dich aber einen Chip mehr.',malus:'„Schnell“ ist für dich gesperrt, und deine Wagnisse sind −1.'},
  {key:'bauch',nr:3,name:'Bauchmensch',quote:'„Wird schon.“',staerke:'Mut',aktiv:true,preis:{selbst:-1,dienstweg:1},
   bonus:'Nach einem misslungenen Wagnis darfst du nachlegen: 1 Chip, Nachwurf mit denselben Boni (1× pro Woche).',malus:'Wenn du handelst, ist deine erste Handlung jeder Woche ein Wagnis. Und Begründen bringt dir nichts, du entscheidest ja aus dem Bauch.'},
  {key:'flurfunk',nr:4,name:'Flurfunk-Antenne',quote:'„Ich hab da was gehört …“',staerke:'Neugier',aktiv:true,preis:{extern:-1,gruendlich:1},
   bonus:'Du darfst die oberste Ereigniskarte ansehen (1× pro Woche, kostet keinen Zug).',malus:'Kommt genau diese Karte und bleibt liegen, kostet sie 1 Vertrauen extra: „Sie wussten es doch!“'},
  {key:'ruhe',nr:5,name:'Die Ruhe selbst',quote:'„Abwarten und Tee trinken.“',staerke:'Gelassenheit',aktiv:true,preis:{dienstweg:-1,selbst:1},
   bonus:'Eine Karte darf liegen bleiben, ohne Vertrauen zu kosten (1× pro Woche, kostet keinen Zug).',malus:'Diese Karte wird dafür doppelt schwerer: Hürde +2 statt +1.'},
  {key:'folien',nr:6,name:'Folienkönig:in',quote:'„Ich hab da mal was vorbereitet.“',staerke:'Begeisterung',preis:{dienstweg:-1,selbst:1},wurf:{Störung:-1},
   bonus:'Im Vorstands-Call darfst du statt der Bereichsleitung antworten, mit +2.',malus:'Bei Störungen sind deine Wagnisse −1. Im Leitstand helfen keine Folien.'},
  {key:'delegier',nr:7,name:'Delegier-Weltmeister:in',quote:'„Kannst du das mal eben übernehmen?“',staerke:'Führungsvermögen',aktiv:true,preis:{team:-1,selbst:1},
   bonus:'Du darfst einen Chip an jemanden weitergeben (1× pro Woche, ist ein Zug).',malus:'Selbst anpacken liegt dir nicht: Das kostet dich 1 Chip mehr.'},
  {key:'feierabend',nr:8,name:'Feierabend ist heilig',quote:'„Um vier ist Schluss.“',staerke:'Besonnenheit',preis:{team:-1,gruendlich:1},wurf:{Team:1},
   bonus:'Du schützt auch die Pausen deiner Leute: Bei Team-Karten sind deine Wagnisse +1.',malus:'Keine Überstunden: Um vier ist Schluss, auch wenn noch etwas liegt.'},
  {key:'sinn',nr:9,name:'Sinnsucher:in',quote:'„Aber wozu machen wir das eigentlich?“',staerke:'Sinnstiftung',preis:{gespraech:-1,dienstweg:1},wurf:{Störung:-1},
   bonus:'In der Reflexion schreibt ihr zwei Lernkarten statt einer.',malus:'Bei Störungen sind deine Wagnisse −1. Im Notfall ist keine Zeit für das Warum.'},
  {key:'hase',nr:10,name:'Alter Hase',quote:'„Hab ich alles schon gesehen.“',staerke:'Erfahrung',preis:{selbst:-1,extern:1},wurf:{Folge:2,Chance:-1},
   bonus:'Bei Folgekarten, den Rechnungen von früher, sind deine Wagnisse +2.',malus:'Lernkarten wirken bei dir nicht, und bei Chancen sind deine Wagnisse −1. „Haben wir immer so gemacht.“'},
  {key:'zahlen',nr:11,name:'Zahlenmensch',quote:'„Haben Sie dafür eine Quelle?“',staerke:'Klarsicht',preis:{gruendlich:-1,gespraech:1},wurf:{Politik:1,Team:-2},
   bonus:'Bei Politik-Karten sind deine Wagnisse +1.',malus:'Bei Team-Karten sind deine Wagnisse −2. Menschen sind keine Zellen.'},
  {key:'kaffee',nr:12,name:'Kaffeeküchen-Diplomat:in',quote:'„Erst mal einen Kaffee.“',staerke:'Menschengespür',preis:{gespraech:-1,dienstweg:1},wurf:{Team:2,Politik:-1},
   bonus:'Bei Team-Karten sind deine Wagnisse +2.',malus:'Bei Politik-Karten sind deine Wagnisse −1. Zu nett für die Vorstandsetage.'},
  // ---------- neu in v3.1 ----------
  {key:'krise',nr:13,name:'Krisenmodus',quote:'„Endlich passiert was.“',staerke:'Entschlossenheit',preis:{selbst:-1,gespraech:1},wurf:{Störung:2,Chance:-2},
   bonus:'Bei Störungen sind deine Wagnisse +2.',malus:'Bei Chancen sind deine Wagnisse −2. Ruhige Gelegenheiten langweilen dich.'},
  {key:'netzwerk',nr:14,name:'Netzwerker:in',quote:'„Ich kenn da wen.“',staerke:'Beziehungspflege',preis:{extern:-1,selbst:1},wurf:{Politik:1},
   bonus:'Bei Politik-Karten sind deine Wagnisse +1.',malus:'Jede Hilfe von außen merkt sich jemand: Holst du Süd, zählt die Schuld bei Süd doppelt.'},
  {key:'paragraf',nr:15,name:'Paragrafenreiter:in',quote:'„Steht so in der Dienstanweisung.“',staerke:'Verlässlichkeit',preis:{dienstweg:-1,gespraech:1},wurf:{Team:-1},
   bonus:'Der Dienstweg ist dein Revier.',malus:'Bei Team-Karten sind deine Wagnisse −1. Menschen lesen keine Anweisungen.'},
  {key:'macher',nr:16,name:'Macher:in',quote:'„Nicht reden, machen.“',staerke:'Tatkraft',preis:{selbst:-1,gespraech:1},wurf:{Projekt:1,Team:-1},
   bonus:'Projekt-Wagnisse sind bei dir +1.',malus:'Bei Team-Karten sind deine Wagnisse −1. Wer redet, ist dir zu langsam.'},
  {key:'harmonie',nr:17,name:'Harmoniebedürftig',quote:'„Hauptsache, alle sind zufrieden.“',staerke:'Teamgeist',preis:{gespraech:-1,dienstweg:1},wurf:{Team:1,Politik:-2},
   bonus:'Bei Team-Karten sind deine Wagnisse +1.',malus:'Bei Politik-Karten sind deine Wagnisse −2. Konflikte nach oben meidest du.'},
  {key:'kontrolle',nr:18,name:'Kontrollfreak',quote:'„Ich schau da lieber nochmal drüber.“',staerke:'Sorgfalt',preis:{gruendlich:-1,team:1,extern:1},
   bonus:'Das Vollprogramm kostet dich nur noch die halbe Nacht.',malus:'Aus der Hand geben fällt dir schwer: Abgeben und Hilfe holen kosten dich je 1 Chip mehr.'},
  {key:'optimist',nr:19,name:'Optimist:in',quote:'„Das wird super.“',staerke:'Zuversicht',preis:{gruendlich:1},wurf:{Chance:2,Projekt:1,Störung:-1},
   bonus:'Bei Chancen sind deine Wagnisse +2, beim Projekt +1.',malus:'Bei Störungen −1, und Vorsorge findest du übertrieben.'},
  {key:'bedenken',nr:20,name:'Bedenkenträger:in',quote:'„Haben wir an alles gedacht?“',staerke:'Vorsicht',preis:{gruendlich:-1},wurf:{Folge:1,Chance:-2,Projekt:-1},
   bonus:'Bei Folgekarten sind deine Wagnisse +1.',malus:'Bei Chancen −2, beim Projekt −1. Neues ist erst mal ein Risiko.'},
  {key:'einzel',nr:21,name:'Einzelkämpfer:in',quote:'„Mach ich lieber selbst.“',staerke:'Unabhängigkeit',preis:{selbst:-1,team:1},
   bonus:'Allein bist du schnell.',malus:'Zu zweit zählt bei dir nur halb: Wer dir hilft, gibt nur +1, und Abgeben kostet dich 1 Chip mehr.'},
  {key:'vision',nr:22,name:'Visionär:in',quote:'„Denken wir das mal größer.“',staerke:'Weitblick',preis:{dienstweg:1},wurf:{Projekt:2,Störung:-2},
   bonus:'Projekt-Wagnisse sind bei dir +2.',malus:'Bei Störungen sind deine Wagnisse −2. Das Klein-Klein ist nicht deins.'},
  {key:'erreichbar',nr:23,name:'Immer erreichbar',quote:'„Ruf einfach an, auch nachts.“',staerke:'Einsatzbereitschaft',preis:{selbst:-1},wurf:{Störung:1},
   bonus:'Bei Störungen sind deine Wagnisse +1.',malus:'Jede Überstunde bringt dir zwei Striche auf dem Erschöpfungsmarker.'},
  {key:'sparfuchs',nr:24,name:'Sparfuchs',quote:'„Geht das nicht günstiger?“',staerke:'Kostenbewusstsein',preis:{gruendlich:-1,extern:1},wurf:{Chance:-1},
   bonus:'Du findest immer einen Weg, das Vollprogramm billiger zu machen.',malus:'Fremde kosten Geld: Hilfe holen ist bei dir teurer, und Chancen sind dir verdächtig (−1).'},
  {key:'klartext',nr:25,name:'Klartext',quote:'„Das muss man doch mal sagen dürfen!“',staerke:'Ehrlichkeit',preis:{dienstweg:-1,gespraech:1},wurf:{Politik:2,Team:-1},
   bonus:'Bei Politik-Karten sind deine Wagnisse +2.',malus:'Bei Team-Karten −1. Nicht jeder verträgt deine Ehrlichkeit.'},
];
const EIG=k=>EIGENARTEN.find(x=>x.key===k);
// Preisregel einer Eigenart in Worten, z. B. „Selbst anpacken −1 · Hilfe holen +1“
const preisText=g=>Object.entries(g.preis||{}).map(([a,d])=>`${ARTEN[a].l} ${d>0?'+':'−'}${Math.abs(d)}`).join(' · ');

// Die Erzählerin der Making-of-Kommentare
const ENTWICKLERIN={id:'dev',name:'Die Entwicklerin',line:'hat das Spiel gebaut und erklärt es euch',skin:'#e0bfa0',hair:'bun',hairc:'#6a3a22',cloth:'sweater',clothc:'#b8452b',bg:'#4a4f66',glasses:true,acc:'#d0a033'};

// Kopplung der Leisten: Projekt-Meilensteine bringen Vertrauen, wenig Vertrauen bremst das Projekt.
const MILESTONES=[3,6];
const SKEPSIS=3;

// Regelstand. Steht auf jedem Druckbogen und im Simulator.
const RULES_VERSION='v3.3';

// Wochenziel: zu Beginn jeder Woche gibt Dr. Kessler das Gruppenziel vor. „Linie/Projekt“ je Woche:
// Linie = so viele Karten vom Tisch (erledigt), Projekt = so viele Felder Fortschritt in dieser Woche.
const DEFAULT_SETTINGS={dice:'d6',chips:3,standingStart:6,standingMax:10,projectTarget:8,rounds:4,diffMin:4,diffMax:6,eigenarten:true,turnTimer:false,turnSec:60,timeoutMode:'hard',
  events:'3,4,4,5',escPen:2,callFail:true,critOnce:true,helpB:2,bereit:5,pd:'5,6,7',wagnisPlus:1,
  puffer:false,overtime:true,stillstand:true,prio:true,kopplung:true,makingOf:'jeder',
  wochenziel:true,ziele:'2/2,2/2,3/2,3/2',zielBonus:1,szenario:'standard',
  // v3.2 Balancing:
  // pushGain/pushFrom: Projektschub bringt +pushGain, erst ab Projektstand pushFrom
  // bonusCap: Begründung, Helfer:in und Lernkarte zusammen höchstens +bonusCap auf einen Wurf (0 = ohne Deckel)
  // weekCap: Die Projektfigur rückt pro Woche höchstens weekCap Felder vor (0 = ohne Deckel). Am Brett: der Wochenstein
  // bereitOnce: Bereitschaft geht einmal pro Woche fürs ganze Team
  // patzer: 'fehl' = nur eine 1 bei einem misslungenen Wurf, höchstens einmal pro Woche; 'immer' = jede 1 (bis v3.1)
    // folgeEinmal: jede Folgekarte gibt es einmal. Ist sie unterwegs oder offen, ist jeder Weg gesperrt, der sie bringen würde.
  //   Kommt sie trotzdem (Fehlschlag eines Wagnisses), wird die vorhandene schwerer (Hürde +1).
  // folgeEnde: Folgekarten, die nach der letzten Woche fällig wären, kosten am Spielende je so viel Vertrauen
  // suedEnde: am Spielende kosten je so viele Süd-Marker 1 Vertrauen (0 = aus)
  // winV: Gewonnen hat das Team, wenn die Vorstudie fertig ist und das Vertrauen am Ende mindestens winV beträgt (4 = über dem roten Skepsis-Bereich)
  winV:4,pushGain:2,pushFrom:3,bonusCap:3,weekCap:3,bereitOnce:true,patzer:'fehl',folgeEinmal:true,folgeEnde:1,suedEnde:2};

// ---------- Szenarien ----------
// Ein Szenario ist die Lage in Berlin, in der die vier Wochen spielen. Es ändert
// (a) den Stapel: plus = kommt sicher und früh (die eigene Szenario-Karte 2xx zuerst), minus = fliegt raus,
// (b) die Wochenziele (ziele, „Linie/Projekt“ je Woche) und ggf. das Projektziel,
// (c) Sonderregeln für alle: wurf (Wagnis je Kartentyp), preis (Chips je Art der Handlung), escTyp (Vertrauen extra, wenn eine Karte dieses Typs liegen bleibt).
const SZEN_CARDS=[
  {id:201,type:'Politik',title:'Staatsbesuch sperrt die Hauptlinie',diff:5,to:'BL',icon:'visitor',text:'Die Polizei sperrt eure Hauptlinie für eine Staatskolonne, mit zwei Stunden Vorlauf.',esc:'Fahrgäste stehen an gesperrten Haltestellen, die Presse hat Bilder.',
   read:'Das Lagezentrum der Polizei ruft an: Um 14 Uhr fährt die Kolonne des Staatsgasts vom Hotel zum Kanzleramt. Eure Hauptlinie wird an drei Kreuzungen für jeweils zwanzig Minuten gesperrt. Mehr wird nicht verraten. Es ist 12:05 Uhr.',qa:'„Dürfen wir es ankündigen?“ Nur „Behinderungen“, keine Uhrzeit. „Wie oft noch?“ Jeden Tag, solange der Besuch dauert.',opts:[
    {id:'a',label:'Nach Vorschrift sperren',text:'Bahnen stehen lassen, wo die Polizei es sagt.',chips:1,art:'dienstweg',resolve:true,standing:-1,out:'Die Bahnen stehen zwanzig Minuten an jeder Kreuzung. Die Abendschau zeigt volle Haltestellen.'},
    {id:'b',label:'Verbindungsperson ins Lagezentrum',text:'{MA} sitzt bei der Polizei und funkt jede Sperrung durch.',chips:2,art:'team',payer:'MA',resolve:true,noPair:'MA',out:'{MA} funkt im Minutentakt. Die Bahnen warten an den Haltestellen statt auf der Kreuzung.'},
    {id:'c',label:'Sonderfahrplan für die Besuchstage',text:'Kurzwenden, Busbrücke, Fahrgastinfo, mit Polizei abgestimmt.',chips:3,art:'gruendlich',resolve:true,standing:1,out:'Der Sonderfahrplan hält. Das Protokoll schickt ein Dankesschreiben, über den Vorstand.'},
    {id:'w',label:'Durchfahren, solange es geht',text:'Die Polizei ist ja noch nicht da.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Die erste Bahn fährt über die Kreuzung, als die Motorräder kommen.'}]},
  {id:202,type:'Team',title:'Die Hälfte der Werkstatt ist krank',diff:5,to:'TB',icon:'bed',text:'Die Welle hat die Werkstatt erreicht. Wartungen bleiben liegen.',esc:'Zwei Bahnen müssen wegen überzogener Fristen abgestellt werden.',
   read:'Die Welle ist jetzt in der Werkstatt angekommen: sieben von vierzehn krank, die anderen arbeiten in zwei getrennten Gruppen, damit es nicht alle trifft. Die Prüffristen laufen trotzdem.',qa:'„Dürfen wir Fristen verlängern?“ Mit Antrag bei der Aufsicht. „Und die anderen Fachgebiete?“ Haben dasselbe Problem.',opts:[
    {id:'a',label:'Fristverlängerung beantragen',text:'Antrag bei der Aufsicht, Begründung Pandemie.',chips:1,art:'dienstweg',resolve:true,later:{card:107,delay:2},out:'Die Aufsicht genehmigt vier Wochen. Danach wird es eng.'},
    {id:'b',label:'Wartung nach Dringlichkeit',text:'Ihr macht nur, was die Bahnen auf der Strecke hält.',chips:2,art:'selbst',resolve:true,nextChips:-1,out:'Die Liste hat drei Farben. Grün wird verschoben, und du gehst sie jeden Morgen mit dem Meister durch.'},
    {id:'c',label:'Getrennte Teams und Leih-Mechaniker',text:'Feste Schichten, zwei Teams, Hilfe vom Hersteller.',chips:3,art:'gruendlich',resolve:true,out:'Zwei Teams, die sich nie begegnen, plus zwei Mechaniker vom Hersteller. Nach zwei Wochen sind die Fristen wieder grün.'},
    {id:'w',label:'Die Gesunden machen es',text:'Wer da ist, schafft das schon.',chips:1,roll:{fail:{later:{card:101,delay:1}}},resolve:true,out:'Sieben Leute, vierzehn Aufgaben.'}]},
  {id:203,type:'Störung',title:'Unterwerk ohne Strom',diff:6,to:'TB',icon:'wire',text:'Das Unterwerk Nord hat keinen Strom, die Oberleitung ist auf zwei Abschnitten tot.',esc:'Die Bahnen stehen bis zum Abend, Fahrgäste laufen über die Gleise.',
   read:'Seit 9:12 Uhr ist der Nordosten dunkel: Ampeln aus, Läden zu, und das Unterwerk Nord liefert keinen Strom mehr. Auf zwei Abschnitten stehen Bahnen mit Fahrgästen. Der Netzbetreiber sagt: „Heute Abend, vielleicht.“',qa:'„Gibt es Notstrom?“ Für den Leitstand, nicht für die Oberleitung. „Funk?“ Geht, solange die Akkus halten.',opts:[
    {id:'a',label:'Bahnen räumen, Busse auf die Strecke',text:'Alles, was rollt und keinen Fahrdraht braucht.',chips:1,art:'selbst',resolve:true,later:{card:101,delay:1},out:'Zwanzig Busse pendeln bis in die Nacht. Die Fahrer:innen auch.'},
    {id:'b',label:'Süd schickt Busse und Leute',text:'Süd hat Strom und freie Fahrer:innen.',chips:1,art:'extern',resolve:true,nachbar:true,out:'Die Busse aus Süd sind in vierzig Minuten da. Frau Brandt ruft abends an und fragt, ob alles gut gegangen ist.'},
    {id:'c',label:'Notbetrieb mit Krisenstab',text:'Leitstand, Netzbetreiber, Polizei, Fahrgastinfo an einem Tisch.',chips:3,art:'gruendlich',resolve:true,standing:1,out:'Um 18 Uhr fließt der Strom wieder, und eure Bahnen fahren in zwanzig Minuten an. Der Krisenstab wird in der Zentrale zum Vorbild.'},
    {id:'w',label:'Auf den Netzbetreiber warten',text:'Die kriegen das schon wieder hin.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Ihr wartet. Die Akkus im Funk werden schwächer.'}]},
  {id:204,type:'Störung',title:'Fanmeile verlegt',diff:5,to:'MA',icon:'arrows',text:'Die Fanmeile zieht kurzfristig an eure Endhaltestelle. 60.000 Menschen, heute Abend.',esc:'Die Haltestelle wird wegen Überfüllung von der Polizei gesperrt.',
   read:'Wegen eines Unwetters an der alten Stelle zieht die Fanmeile für das Viertelfinale an den Park an eurer Endhaltestelle. Anpfiff 21 Uhr, erwartet werden 60.000 Menschen. Nach Abpfiff wollen alle gleichzeitig nach Hause.',qa:'„Wie viele passen in eine Bahn?“ 250, wenn alle freundlich sind. „Wer steuert die Massen?“ Die Polizei, wenn ihr euch einig seid.',opts:[
    {id:'a',label:'Verstärkerfahrten, so viele es gibt',text:'Jede freie Bahn, jede:r freie Fahrer:in, ab 22:30 Uhr.',chips:1,art:'selbst',resolve:true,later:{card:101,delay:1},out:'Bahnen im Drei-Minuten-Takt bis zwei Uhr nachts. Die Spätschicht fährt durch.'},
    {id:'b',label:'Fans auf Süd verteilen',text:'Süd fährt die andere Seite des Parks an.',chips:1,art:'extern',resolve:true,nachbar:true,out:'Die Hälfte der Fans fährt mit Süd. Die Lokalzeitung lobt „die gute Zusammenarbeit im Süden“.'},
    {id:'c',label:'Lenkungskonzept mit Polizei und Veranstalter',text:'Absperrgitter, Wartezonen, Durchsagen, Personal an jeder Tür.',chips:3,art:'gruendlich',resolve:true,standing:1,out:'Nach Abpfiff läuft alles in Wellen. Um 0:40 Uhr ist der Park leer, und niemand musste über ein Gitter steigen.'},
    {id:'w',label:'Wird schon',text:'Fans sind geduldig, wenn ihr Team gewinnt.',chips:1,roll:{fail:{standing:-2}},resolve:true,out:'Das Spiel geht in die Verlängerung.'}]},
  {id:205,type:'Störung',title:'Eisregen über Nacht',diff:5,to:'MA',icon:'storm',text:'Eisregen hat Oberleitung und Weichen überzogen. Die erste Bahn kommt nicht aus dem Depot.',esc:'Die Linien fahren bis mittags nicht, Fahrgäste stürzen an Haltestellen.',
   read:'4:30 Uhr, minus drei Grad, Eisregen seit Mitternacht. Die Oberleitung hat eine Eisschicht, die Stromabnehmer funken, drei Weichen im Depot sind festgefroren. Die erste Bahn soll um 4:50 Uhr raus.',qa:'„Haben wir Enteiser?“ Ein Fahrzeug, es steht in Süd. „Weichenheizung?“ An zwei von drei Weichen.',opts:[
    {id:'a',label:'{MA} hackt die Weichen frei',text:'Mit Schaufel, Salz und Gasbrenner.',chips:1,art:'team',payer:'MA',resolve:true,noPair:'MA',out:'{MA} steht zwei Stunden im Eisregen. Um 6:40 Uhr fährt die erste Bahn.'},
    {id:'b',label:'Enteiser aus Süd holen',text:'Süd hat das Fahrzeug, ihr habt das Problem.',chips:1,art:'extern',resolve:true,nachbar:true,out:'Der Enteiser aus Süd fährt die Strecke zweimal ab. Frau Brandt lässt fragen, ob ihr euch nicht selbst einen anschaffen wollt.'},
    {id:'c',label:'Winterdienst mit Leerfahrten',text:'Leerfahrten im Viertelstundentakt die ganze Nacht, Weichen mit Heizlüftern.',chips:3,art:'gruendlich',resolve:true,out:'Die Leerfahrten halten den Draht frei. Um 4:50 Uhr fährt die erste Bahn, pünktlich.'},
    {id:'w',label:'Langsam anfahren und hoffen',text:'Mit wenig Strom bricht das Eis vielleicht.',chips:1,roll:{fail:{escalateNow:true}},resolve:true,out:'Der Stromabnehmer knistert.'}]},
];
SZEN_CARDS.forEach(c=>ALL_CARDS.push(c));
const SZENARIEN=[
  {key:'standard',name:'Ganz normale Wochen',kurz:'Kein besonderes Ereignis. Der Alltag reicht.',intro:'',ziele:null,plus:[8,10],minus:[],regeln:[]},
  {key:'staatsbesuch',name:'Staatsbesuch in Berlin',kurz:'Vier Tage Sicherheitszonen, Kolonnen und Sperrungen. Der Vorstand will keine Schlagzeilen.',
   intro:'Diese Woche kommt ein Staatsgast nach Berlin, vier Tage lang. Das Regierungsviertel ist Sicherheitszone, die Polizei sperrt kurzfristig, und eure Hauptlinie fährt mitten hindurch. Dr. Kessler sagt es knapp: „Die Welt schaut auf Berlin. Ich will keine Bilder von wartenden Fahrgästen.“',
   ziele:'2/1,3/2,3/2,3/2',projectTarget:7,plus:[201,13,23,27,9],minus:[20,30,12],
   wurf:{Politik:-1},preis:{dienstweg:-1},escTyp:{Politik:1},
   regeln:['Alle Augen auf Berlin: Politik-Wagnisse sind für alle −1.','Die Behörden sind im Einsatzmodus: Der Dienstweg kostet 1 Chip weniger.','Projektziel 7 statt 8: Diese Woche gehört der Straße. Jede Politik-Karte, die liegen bleibt, kostet 1 Vertrauen extra.']},
  {key:'pandemie',name:'Pandemie in Berlin',kurz:'Eine neue Welle. Personal fällt aus, Nähe wird zum Risiko, das Projekt muss trotzdem fertig werden.',
   intro:'Eine neue Welle rollt durch die Stadt. Die Krankmeldungen verdoppeln sich, im Pausenraum sitzen alle mit Abstand, Besprechungen laufen per Video. Dr. Kessler: „Fahren hat Vorrang. Die Vorstudie bitte trotzdem.“',
   ziele:'2/1,2/2,2/2,3/2',projectTarget:7,plus:[202,2,15,17,16],minus:[11,19,26],
   wurf:{Team:-1},preis:{gespraech:1,team:-1},escTyp:{Team:1},
   regeln:['Abstand: Team-Wagnisse sind für alle −1.','Gespräche laufen per Video: Gespräch kostet 1 Chip mehr. Abgeben kostet 1 Chip weniger, aus der Ferne entscheiden alle mehr selbst.','Projektziel 7 statt 8. Jede Team-Karte, die liegen bleibt, kostet 1 Vertrauen extra.']},
  {key:'stromausfall',name:'Stromausfall in Berlin',kurz:'Ein durchtrenntes Kabel legt den Nordosten lahm. Ohne Strom keine Straßenbahn.',
   intro:'Bei Bauarbeiten ist ein Hochspannungskabel durchtrennt worden. Der Nordosten der Stadt hat keinen Strom, der Netzbetreiber spricht von Tagen. Eure Bahnen brauchen Fahrstrom. Dr. Kessler: „Sie halten die Leute mobil. Wie, ist Ihre Sache.“',
   ziele:'3/1,3/2,3/2,4/2',projectTarget:7,plus:[203,1,13,21,24],minus:[19,20,10],
   wurf:{Störung:-1},preis:{selbst:-1,gruendlich:1},escTyp:{Störung:1},
   regeln:['Ohne Strom ist alles schwerer: Störungs-Wagnisse sind für alle −1.','Jede Hand zählt: Selbst anpacken kostet 1 Chip weniger. Das Vollprogramm kostet 1 Chip mehr, Notbetrieb ist teuer.','Projektziel 7 statt 8. Jede Störung, die liegen bleibt, kostet 1 Vertrauen extra.']},
  {key:'fussball',name:'Fußball-Sommer',kurz:'Ein Turnier, eine Fanmeile, Hunderttausende Gäste. Die Stadt feiert, die Linie fährt am Limit.',
   intro:'Berlin ist Gastgeber eines großen Fußballturniers. Fanmeile, Public Viewing, Hunderttausende Gäste. Die Stimmung ist großartig, die Bahnen sind voll bis zum letzten Platz. Dr. Kessler: „Das ist unsere Visitenkarte. Und die Vorstudie ist die nächste.“',
   ziele:'2/2,3/2,3/2,3/2',plus:[204,27,23,29,26],minus:[16,18,22],
   wurf:{Chance:1},preis:{extern:-1},escTyp:{Störung:1},
   regeln:['Rückenwind: Chance-Wagnisse sind für alle +1.','Alle helfen sich: Hilfe holen kostet 1 Chip weniger.','Jede Störung, die liegen bleibt, kostet 1 Vertrauen extra. Die Welt schaut zu.']},
  {key:'eiswinter',name:'Eiswinter',kurz:'Zwei Wochen Frost, Eisregen, Schnee. Weichen frieren fest, Leute fallen aus.',
   intro:'Der Wetterdienst sagt zwei Wochen Dauerfrost voraus, mit Eisregen zum Auftakt. Weichen frieren fest, Fahrdraht vereist, und wer morgens zur Frühschicht muss, rutscht auf dem Weg dahin. Dr. Kessler: „Winter ist kein Ausnahmezustand. Zeigen Sie das.“',
   ziele:'2/1,3/2,3/2,3/2',projectTarget:7,plus:[205,14,2,21,3],minus:[11,19,30],
   wurf:{Störung:-1,Team:1},preis:{team:1},escTyp:{},
   regeln:['Glatteis: Störungs-Wagnisse sind für alle −1.','Im Winter rückt das Team zusammen: Team-Wagnisse sind für alle +1.','Wer abgibt, schickt jemanden in die Kälte: Abgeben kostet 1 Chip mehr.','Projektziel 7 statt 8.']},
];
const SZEN=k=>SZENARIEN.find(x=>x.key===k)||SZENARIEN[0];
