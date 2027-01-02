// Hauptmenü mit Anmeldung, Pausenmenü, Inventar und Baumenü. Wird vor dem Hauptskript geladen.

// ---------- Hauptmenü ----------
let mySlot=0; // Figur des angemeldeten Kontos (0 = ohne Konto)
const mail=()=>sb.auth.getSession().then(r=>r.data?.session?.user?.email||'');
function screen(...ids){for(const s of['login','join','home','look','guest','help'])$('s-'+s).hidden=!ids.includes(s);menuKarte()}
// Karte rechts nur zeigen, wenn etwas darin steht; dann rückt die Kamera die beiden nach links
function menuKarte(){const offen=['login','join','look','guest','help'].some(s=>!$('s-'+s).hidden);$('menuKarte').classList.toggle('leer3',!offen&&!$('net').textContent.replace(/^✅.*/,'')&&$('soft').hidden);$('lookOk').hidden=$('s-home').hidden;$('lookB').classList.toggle('an',!$('s-look').hidden);$('helpB').classList.toggle('an',!$('s-help').hidden);$('menuKarte').classList.toggle('weit',!$('s-help').hidden);return offen}
function menuTakt(){if(mode)return;const n=nachtK(),b=document.body.classList,z=new Date();b.toggle('nacht',n>=.75);b.toggle('abend',n>.06&&n<.75);menuKarte();
 $('menuZeit').textContent=z.getHours()+':'+String(z.getMinutes()).padStart(2,'0')+' Uhr · '+(fest().vor?'Heute ist Silvester! Um Mitternacht gibt es ein Feuerwerk':fest().neu?'Frohes neues Jahr!':n>=.75?'Die Sterne sind draußen':n>.06?(z.getHours()<12?'Die Sonne geht auf':'Die Sonne geht unter'):z.getHours()<11?'Guten Morgen':z.getHours()<17?'Schöner Tag heute':'Ein schöner Abend');
 const q=mySlot?3-mySlot:0,da=q&&remote[q]&&Date.now()-remote[q].seen<4000;$('menuDa').hidden=!da;if(da)$('menuDa').textContent=(stats[q].name||'Deine zweite Person')+' ist gerade auf der Insel'}
setInterval(menuTakt,1000);
function menuZu(){const f=$('fade');f.style.transitionDuration='0s';f.style.opacity=1;window.nachMenu?.();setTimeout(()=>{f.style.transitionDuration='.8s';f.style.opacity=0;setTimeout(()=>f.style.transitionDuration='',900)},260)}
const note=(id,t)=>{$(id).textContent=t||''};
const FEHLER=m=>/invalid login/i.test(m)?'E-Mail oder Passwort stimmt nicht.':/not confirmed/i.test(m)?'Dieses Konto ist in Supabase noch nicht bestätigt (Haken bei „Auto Confirm User“).':/rate|many/i.test(m)?'Zu viele Versuche. Wartet kurz und probiert es noch einmal.':/SCHON_VERGEBEN/.test(m)?'Diese Figur hat schon jemand. Nimm die andere.':/fetch|network/i.test(m)?'Keine Verbindung. Prüft euer Internet.':'Das hat nicht geklappt: '+m;
async function boot(){
 if(!window.supabase)return note('net','Verbindung nicht möglich. Bitte Seite neu laden.');
 sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'insel-konto'}});
 const{data}=await sb.auth.getSession();data?.session?loggedIn():showLogin()}
async function showLogin(){
 screen('login');note('net','');
 // Solange auf der Insel kein Konto wohnt, geht es auch noch ohne
 $('guestB').hidden=true;if(island){const{data,error}=await sb.rpc('island_info',{p_island:island});if(!error&&!mySlot)$('guestB').hidden=(data||[]).some(q=>q.taken)}else $('guestB').hidden=false}
function guestMode(){if(!island)setIsland(newCode());screen('look','guest');connect()}
async function login(e){e.preventDefault();note('loginE','Anmelden …');$('loginB').disabled=true;
 const{error}=await sb.auth.signInWithPassword({email:$('mail').value.trim(),password:$('pass').value});$('loginB').disabled=false;$('pass').value='';
 if(error)return note('loginE',FEHLER(error.message));note('loginE','');document.activeElement.blur();loggedIn()}
async function loggedIn(){
 note('net','Lade deine Insel …');const{data,error}=await sb.rpc('my_island');
 if(error){note('net',FEHLER(error.message));return showLogin()}
 if(data?.length){setIsland(data[0].island);mySlot=data[0].slot;screen('home');note('hello','');return connect()}
 joinScreen()}
async function joinScreen(){
 screen('join');note('net','');note('joinE','');const box=$('joinL');box.replaceChildren();
 if(island){const{data,error}=await sb.rpc('island_info',{p_island:island});if(error)return note('joinE',FEHLER(error.message));
  if(data.some(q=>!q.taken))box.append(el('p',{},'Welche Figur gehört zu deinem Konto? Das gilt dann dauerhaft, der Spielstand der Figur bleibt erhalten.'),
   ...data.map(q=>el('button',{className:'gross',disabled:q.taken,onclick:()=>join(q.slot)},'Figur '+q.slot+(q.name?' · '+q.name:' · noch neu')+(q.taken?' (vergeben)':''))));
  else box.append(el('p',{},'Auf dieser Insel wohnen schon zwei Leute. Öffne deinen eigenen Einladungslink oder gründe eine neue Insel.'))}
 else box.append(el('p',{},'Dein Konto hat noch keine Insel. Öffne den Einladungslink deiner Mitspielerin oder deines Mitspielers, oder gründe eine neue Insel.'))}
async function join(s,code=island){const{error}=await sb.rpc('join_island',{p_island:code,p_slot:s});if(error)return note('joinE',FEHLER(error.message));loggedIn()}
async function logout(){if(channel){try{await sb.removeChannel(channel)}catch(e){}}await sb.auth.signOut();location.reload()}
const newCode=()=>[...crypto.getRandomValues(new Uint8Array(20))].map(v=>(v%36).toString(36)).join('');
function setIsland(c){island=c;history.replaceState(null,'','#'+c);try{localStorage.setItem('insel-code',c)}catch(e){}}
// nach dem Laden des Spielstands: Eingaben mit der eigenen Figur füllen
function fillLook(){if(!mySlot||mode||fillLook.done)return;fillLook.done=true;const s=stats[mySlot];
 if(s.name){$('name').value=s.name;if(s.col)$('col').value=s.col;const l=chars[mySlot].look;$('hs').value=l.h;$('hc').value=l.c;$('sk').value=l.s;if(l.o>2)$('of').append(new Option(cloth('o',l.o).n,l.o));$('of').value=l.o||0;extra={l:l.l,u:l.u,t:l.t,g:l.g,b:l.b,...eigenFarben(l)};
  note('hello','Willkommen zurück, '+s.name+'!')}
 else{$('name').value='';extra={};note('hello','Schön, dass du da bist! Gestalte zuerst deine Figur.');screen('home','look')}
 $('playB').disabled=false}
function play(){if(!$('name').value.trim()){screen('home','look');$('name').focus();return say('Gib zuerst deinen Namen ein.')}startGame(mySlot)}
const copyLink=()=>navigator.clipboard.writeText(location.href).then(()=>say('Link kopiert. Schick ihn an deine zweite Person.'),()=>say('Kopiere die Adresse oben aus der Adresszeile.'));
function setupMenu(){
 $('loginF').onsubmit=login;$('guestB').onclick=guestMode;$('playB').onclick=play;$('lookB').onclick=()=>screen('home',$('s-look').hidden?'look':'');$('helpB').onclick=()=>{hilfeKarte();screen('home',$('s-help').hidden?'help':'')};
 $('inviteB').onclick=$('link').onclick=copyLink;$('outB').onclick=$('outB2').onclick=logout;$('lookOk').onclick=()=>screen('home');$('newB').onclick=()=>join(1,newCode());$('backB').onclick=showLogin;boot()}

// ---------- Insel zurücksetzen ----------
function askReset(){if(!ready)return say('Die Insel lädt noch …');
 const w=el('input',{placeholder:'NEU',autocomplete:'off',ariaLabel:'Zur Bestätigung NEU eintippen'}),ok=el('button',{className:'weg',disabled:true},'Alles zurücksetzen'),q=chars[3-(+mode||mySlot||1)].name;
 const d=el('dialog',{},el('h2',{},'🔄 Insel zurücksetzen?'),el('p',{},'Alles beginnt von vorn: Gebäude, Möbel, Perlen, Vorräte, Fische, Kleidung, Gebiete und Inselstufe. Das gilt für euch beide, also auch für '+q+'. Rückgängig machen geht nicht.'),el('p',{},'Eure Konten, Namen und das Grundaussehen bleiben.'),
  el('label',{},'Tippe zur Bestätigung ',el('b',{},'NEU'),' ein:',w),el('div',{className:'reihe'},el('button',{onclick:()=>d.close()},'Abbrechen'),ok));
 w.oninput=()=>ok.disabled=w.value.trim().toUpperCase()!=='NEU';ok.onclick=()=>{d.close();if(panel)closePanel();resetIsland()};d.onclose=()=>d.remove();document.body.append(d);d.showModal();w.focus()}

// ---------- Pausenmenü (Esc) ----------
// ---------- Größe der Oberfläche (jeder PC merkt sich seine eigene) ----------
const groesse={f:100,l:100,b:'auto',r:100,zieht:0},GMIN=80,GMAX=160;try{Object.assign(groesse,JSON.parse(localStorage.getItem('insel-groesse'))||{})}catch(e){}
// Breitbild: b auto/an/aus, r wie weit die Anzeigen vom Rand zur Mitte rücken (100 = mittlerer Bereich wie auf einem normalen Bildschirm)
const istBreit=()=>groesse.b==='an'||groesse.b!=='aus'&&innerWidth/innerHeight>2.2;
function groesseAn(){groesse.r=Math.max(0,Math.min(100,Number.isFinite(+groesse.r)?+groesse.r:100));const w=istBreit();document.body.classList.toggle('breitbild',w);document.documentElement.style.setProperty('--rand',(w?Math.round(Math.max(0,innerWidth-1.9*innerHeight)/2*groesse.r/100):0)+'px');for(const k of'fl'){groesse[k]=Math.max(GMIN,Math.min(GMAX,+groesse[k]||100));document.documentElement.style.setProperty('--z'+k,groesse[k]/100)}document.documentElement.style.setProperty('--zk',groesse.f/100);document.body.classList.toggle('eng',innerWidth/groesse.l*100<1020)}
function groesseSetzen(o){Object.assign(groesse,o);groesseAn();try{localStorage.setItem('insel-groesse',JSON.stringify({f:groesse.f,l:groesse.l,b:groesse.b,r:groesse.r}))}catch(e){}}
groesseAn();addEventListener('resize',groesseAn);
// Beim Ziehen zeigt nur die Zahl den neuen Wert, sonst würde der Regler unter der Maus wegrutschen
const groesseView=()=>[el('h3',{},'Größe der Oberfläche'),el('div',{className:'regler'},...[['f','Fenster'],['l','Leisten und Knöpfe']].flatMap(([k,n])=>{const z=el('output',{},groesse[k]+' %'),i=el('input',{type:'range',min:GMIN,max:GMAX,step:5,value:groesse[k],ariaLabel:'Größe: '+n,onpointerdown(){groesse.zieht=1},oninput(){z.textContent=i.value+' %'},onchange(){groesse.zieht=0;groesseSetzen({[k]:+i.value})},onpointerup(){groesse.zieht=0;setTimeout(()=>i.blur())},onpointercancel(){groesse.zieht=0}});return[el('span',{},n),i,z]})),
 el('div',{className:'reihe'},el('button',{onclick(){groesseSetzen({f:100,l:100});drawPanel()}},'Normale Größe')),
 el('h3',{},'Ultrawide-Bildschirm'),el('div',{className:'reihe'},...[['auto','Automatisch'],['an','An'],['aus','Aus']].map(([k,n])=>el('button',{className:groesse.b===k?'p1':'',onclick(){groesseSetzen({b:k});drawPanel()}},n)),el('span',{className:'info'},istBreit()?'Gerade an: breitere Fenster, Anzeigen näher an der Mitte.':'Gerade aus.')),
 ...(istBreit()?[el('div',{className:'regler'},el('span',{},'Anzeigen'),(()=>{const i=el('input',{type:'range',min:0,max:100,step:5,value:groesse.r,ariaLabel:'Anzeigen vom Rand zur Mitte rücken',onpointerdown(){groesse.zieht=1},oninput(){groesse.r=+i.value;groesseAn();i.nextSibling.textContent=i.value+' %'},onchange(){groesse.zieht=0;groesseSetzen({r:+i.value})},onpointerup(){groesse.zieht=0;setTimeout(()=>i.blur())},onpointercancel(){groesse.zieht=0}});return i})(),el('output',{},groesse.r+' %')),el('p',{className:'info'},'0 % = ganz außen am Rand, 100 % = nah an der Mitte.')]:[])];
const OPT=()=>OPT.e=OPT.e||$('opt');
// ---------- Leiste links und Bausteine für alle Fenster ----------
// Heute und Aufgaben gehören zusammen: Die Leiste wechselt dort zwischen zwei Fenstern
const GRUPPE=[['heute','Heute'],['day','Aufgaben']],inGruppe=()=>GRUPPE.some(q=>q[0]===panel);
const PAUSETABS=[['spiel','Spiel'],['ton','Ton'],['grafik','Grafik'],['anzeige','Anzeige'],['steuer','Steuerung'],['konto','Konto']];
const RICON={spiel:'🏝️',ton:'🔊',grafik:'🖼️',anzeige:'🔍',steuer:'🎮',konto:'👤',alles:'🎒',vorrat:'🪵',garten:'🌷',fisch:'🐟',koeder:'🪱',moebel:'🛋️',kleid:'👕',boden:'🎨',stadt:'🏙️',natur:'🌳',wege:'🪨',deko:'🏮',haus:'🏠',land:'⛏️',
 'gard:stil':'💇','gard:o':'👕','gard:l':'👖','gard:u':'👟','gard:t':'🎩','gard:g':'👓','gard:b':'🎒','post:ein':'📬','post:neu':'✏️','post:aus':'📤','job:mein':'💼','job:alle':'🧰',
 'lex:alle':'📖','lex:r':'🏞️','lex:t':'🪷','lex:m':'🌊','lex:x':'🦑','lex:b':'🐚','lex:leute':'🐾','lex:garten':'🌷',
 'home:boden':'🟫',tapete:'🖼️',rute:'🎣',stand:'📦',betrieb:'⚙️',heute:'🗓️',day:'📋',sell:'💰',buy:'🎣',strand:'🏖️',wald:'🌲',retro:'📻',kuschel:'🧸',extra:'✨',wunsch:'💛',kasse:'🛎️',zimmer:'🛏️',stufe:'⭐',karte:'🗺️',bewohner:'🐾',ziel:'🏆',kauf:'🛒',best:'🔍',tausch:'🔁',werk:'⛏️',buch:'📖',samml:'🖼️',
 'museum:f':'🐟','museum:b':'🐚','museum:o':'🏺','museum:g':'🖼️','museum:k':'🎨','museum:p':'🐾'};
// Bild zum Reiter: eigenes für dieses Fenster, sonst das aus der Beschriftung, sonst das allgemeine
const reiterBild=(k,n)=>RICON[(panel==='mode'?'gard':panel)+':'+k]||/^[^A-Za-zÄÖÜ]+/.exec(n)?.[0].trim()||RICON[k]||'▫️';
let hilfeAuf=false,steuerArt='',randAuf=false;
function reiterKnoepfe(tabs){return tabs.map(([k,n])=>el('button',{className:'reiter'+(k===(inGruppe()?panel:tab)?' p1':''),title:n,onclick(){inGruppe()?openPanel(k):menueTab(k)}},el('span',{className:'ri'},reiterBild(k,n)),el('span',{className:'rt'},n.replace(/^[^A-Za-zÄÖÜ]+/,''))))}
function menueTab(k){tab=k;lexAuf=null;hilfeAuf=randAuf=false;drawPanel();$('panelB').scrollTop=0}
// Erklärungen stecken hinter dem Fragezeichen, damit die Auswahl weiter oben beginnt
const hilfeKnopf=()=>el('button',{className:'frage'+(hilfeAuf?' p1':''),ariaLabel:'Erklärung',title:'Erklärung',onclick(){hilfeAuf=!hilfeAuf;drawPanel()}},'?');
const hilfe=(...t)=>hilfeAuf?el('p',{className:'info hilfe'},...t):'';
const unter=(l,jetzt,setze,...mehr)=>el('div',{className:'reihe unter'},...l.map(([k,n])=>el('button',{className:k===jetzt?'p1':'',onclick(){setze(k);drawPanel()}},n)),...mehr);
const schalter=(n,an,fn)=>el('button',{className:'schalter'+(an?' an':''),ariaPressed:String(!!an),onclick:fn},el('span',{},n+': '),el('b',{},an?'an':'aus'));
const wertAendern=(e,v)=>{if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));drawPanel()};
const PAUSE={
 spiel:()=>[el('div',{className:'liste'},el('button',{className:'gross p1 ganz',onclick:closePanel},'▶ Weiterspielen')),...sichernView(),el('div',{className:'liste'},el('button',{className:'gross',onclick:copyLink},'🔗 Einladungslink kopieren'),el('button',{className:'gross',onclick:()=>location.reload()},'🏝️ Zum Hauptmenü'))],
 ton:()=>lautView(),
 grafik(){const g=OPT().querySelector('#gfx'),a=OPT().querySelector('#akku');return[el('h3',{},'Qualität'),el('div',{className:'reihe stufen'},[...g.options].map(o=>el('button',{className:o.value===g.value?'p1':'',onclick(){wertAendern(g,o.value)}},o.textContent))),
  el('h3',{},'An und aus'),el('div',{className:'schalterreihe'},schalter('❄️ Schnee',schneeAn(),()=>{schneeWahl(!schneeAn());drawPanel()}),schalter('🗺️ Kleine Karte',miniAn,()=>{miniWahl(!miniAn);drawPanel()}),schalter('🔋 Akku sparen',a.checked,()=>wertAendern(a,!a.checked))),
  el('p',{className:'info'},'Gilt nur an diesem Gerät. An Silvester und Neujahr schneit es von selbst. Akku sparen heißt 30 Bilder pro Sekunde.'),OPT()]},
 anzeige:()=>groesseView(),
 steuer:()=>[keysHelp(drawPanel)],
 konto(){const pw=el('input',{type:'password',placeholder:'Neues Passwort',autocomplete:'new-password',minLength:8});
  return[...(mySlot?[el('h3',{},'Passwort ändern'),el('form',{className:'reihe',onsubmit:async e=>{e.preventDefault();if(pw.value.length<8)return say('Mindestens 8 Zeichen, bitte.');const{error}=await sb.auth.updateUser({password:pw.value});pw.value='';say(error?FEHLER(error.message):'Passwort geändert.',4000)}},pw,el('button',{},'Ändern')),el('h3',{},'Abmelden'),el('button',{onclick:logout},'🚪 Abmelden')]:[el('p',{className:'info'},'Du spielst gerade ohne Konto.')]),
   el('h3',{style:'margin-top:34px'},'Neu anfangen'),el('p',{className:'info'},'Löscht alles, was ihr aufgebaut habt, für euch beide.'),el('button',{className:'rot',onclick:askReset},'Insel zurücksetzen …')]}};
const pauseView=()=>(PAUSE[tab]||PAUSE.spiel)();
const KEYS=[['WASD / Pfeile','Laufen'],['Shift','Gedrückt halten: rennen'],['E','Aktion: hacken, gießen, ernten, angeln, eintreten'],['E halten','Mit dem Sammler: alles um dich herum abbauen'],['U','Heute: was es gerade alles gibt'],['V','Erfolge'],['I','Inventar'],['B','Bauen, im Haus einrichten'],['F','Ins Wasser springen, auftauchen'],['T / Enter','Nachricht schreiben'],['C','Gesten: winken, umarmen, Fisch zeigen …'],['Q','Letztes Bauteil wieder nehmen, gezeigten Fisch wegstecken'],['X','Entfernen: Gebautes, Bäume, Sträucher, Steine'],['Maus','Beim Bauen: zeigen und klicken, am Bildrand wandert der Blick'],['L','Lexikon'],['N','Angelkoffer: Rute und Köder wählen'],['G','Garderobe'],['Y','Fotomodus, Album oben mit 📚'],['J','Aufgaben'],['P','Beruf und Aufträge'],['K','Möbelkatalog'],['O','Post: Briefe und Geschenke, im Hotelzimmer: Laden'],['M','Inselkarte'],['R','Beim Bauen: Boden, Möbel und Zäune drehen'],['F','Beim Aufstellen: Farbe wechseln'],['H','Vor einem Haus: Fassade gestalten, im Haus: Haus-Menü'],['Mausrad','Kamera näher oder weiter'],['1 bis 3','Beim Kaffeebesuch: antworten'],['Esc','Fertig, schließen, Menü']];
// neu: zeichnet nach dem Umschalten zwischen Tastatur und Controller neu
const keysHelp=neu=>{const s=steuerArt||(padAn?'pad':'tasten'),l=s==='pad'?PADHILFE():KEYS;return el('div',{},el('div',{className:'reihe unter'},[['tasten','⌨️ Tastatur und Maus'],['pad','🎮 Controller']].map(([k,n])=>el('button',{type:'button',className:k===s?'p1':'',onclick(){steuerArt=k;neu()}},n))),
 s==='pad'?el('p',{className:'info'},'Einfach anschließen und einen Knopf drücken.'):'',el('div',{className:'tastenfeld f'+s},l.map(([k,t])=>el('div',{},el('kbd',{},k),el('span',{},t)))))};
const hilfeKarte=()=>$('s-help').replaceChildren(keysHelp(hilfeKarte));

// ---------- Inventar ----------
const fach=(icon,n,name,o={})=>el(o.onclick?'button':'div',{className:'fach'+(o.on?' p1':''),title:name,...(o.onclick?{onclick:o.onclick}:{})},el('span',{className:'ic'},icon),n===''?'':el('b',{className:'zahl'},n),el('small',{},name));
const leer=(l,min=12)=>[...l,...[...Array(Math.max(0,min-l.length))].map(()=>el('div',{className:'fach leer2'}))];
function invView(p){
 if(tab!=='kleid')return invZwei(p);
 if(tab==='kleid'){const l=CLOTHES.filter(c=>c.p&&ownsC(c));
  return[el('div',{className:'faecher'},leer(l.map(c=>{return fach(kleidBild(cleanLook({...chars[p].look,[c.s]:c.id}),chars[p].col,c.s),'',c.n,{on:chars[p].look[c.s]===c.id,onclick:()=>wear({[c.s]:chars[p].look[c.s]===c.id?(c.s==='o'?0:null):c.id})})}))),el('p',{className:'info'},l.length?'Anklicken zum An- und Ausziehen.':'Noch nichts gekauft. Baut einen Kleiderladen!'),el('button',{onclick:()=>openPanel('gard')},'👕 Garderobe öffnen')]}
}

// ---------- Baumenü ----------
const BGROUP={wege:['path','steg'],garten:['field','flower'],deko:['bench','lamp','truhe'],haus:GEB,land:['dig','fill']};
const BINFO={path:'Steinplatten',fence:'Verbindet sich von selbst, R dreht',steg:'Holzsteg über das Wasser',field:'Möhren, wachsen in einer Minute',flower:'Bunte Blüten',bench:'Zum Ausruhen',lamp:'Gemütliches Licht',truhe:'Lagert, was ihr hineinlegt',...BSUB,...GSUB};
let lastTool=0;
const bauFuss=p=>el('div',{className:'fuss'},el('button',{onclick(){pick(p,9);closePanel()}},'🧹 Entfernen'),el('span',{},...['wood','stone','berry','brett','ziegel'].map(r=>el('span',{className:'vor'},Math.max(0,have(r))+' '+RES[r]))));
function bauMenu(p){return[...(tab==='boden'?bodenKarten(p):tab==='stadt'?stadtKarten(p,SKATS,stadtKat,k=>stadtKat=k):tab==='natur'?stadtKarten(p,NKATS,naturKat,k=>naturKat=k):bauTeile(p)),bauFuss(p)]}
function bauTeile(p){const l=lvl();
 return[tab==='garten'?gartenKopf():'',tab==='land'&&l<2?el('p',{className:'info'},'Wasser und Land formt ihr ab der Stufe ',el('b',{},'Dorf'),'. Steigt im Rathaus auf!'):'',
  el('div',{className:'lex bauteile'},...(tab==='garten'?[...gartenKarten(p),...dekoKarten(p)]:tab==='wege'?[...wegKarten(p),...zaunKarten(p)]:[]),BGROUP[tab].filter(k=>k!=='path'&&k!=='field'&&(!toolOf(k).ab2||meineWelt())).map(k=>{const t=toolOf(k),wl=meineWelt(),da=EINMAL.includes(k)&&!!ix().k[wl][k],zu=t.coin&&l<2||t.ab>l||t.ab2>lvl2(),fehlt=t.coin?coins()<t.coin:Object.entries(t.c).some(([r,n])=>have(r)<n),src=window.bauBild?.(k);
   return el('button',{className:'karte'+(fehlt?' knapp':''),disabled:da||zu,onclick(){pick(p,TOOLS.indexOf(t));closePanel()}},src?el('img',{src,className:'mb',alt:''}):el('span',{className:'gross2'},t.i),el('b',{},t.n==='Wasser'?'Wasser graben':t.n==='Land'?'Land aufschütten':t.n),el('small',{},BINFO[k]),
    el('span',{className:'preis'},da?'steht schon':zu?'ab '+(t.ab2?LEVELS2[t.ab2-1].n:'Dorf'):costOf(t)))})),
  tab==='wege'?wegZeile():'',tab==='land'&&undo.length?row('↩️','Letzte Änderung rückgängig','Ihr bekommt die Perlen zurück',el('button',{className:'p1',onclick:()=>undoLand(p)},'Rückgängig')):'']}
Object.assign(TITLE,{inv:'🎒 Inventar',bauen:'🔨 Bauen',pause:'🏝️ Pause'});
const INVTABS=[['alles','Alles'],['vorrat','Vorräte'],['garten','Garten'],['fisch','Fische'],['koeder','Köder'],['moebel','Möbel'],['kleid','Kleidung']],BAUTABS=[['boden','🎨 Boden malen'],['stadt','🏙️ Stadt'],['natur','🌳 Natur'],['wege','Wege und Zäune'],['garten','Garten'],['deko','Deko'],['haus','Gebäude'],['land','Gelände']];

// Unten steht nur, was gerade gebraucht wird
function outBar(){const p=+mode,i=p?chars[p].tool:0,t=i?{...TOOLS[i],n:toolName(TOOLS[i])}:TOOLS[i],b=(k,s,fn,on)=>el('button',{className:on?'p1':'',onclick(e){e.currentTarget.blur();fn()}},k,el('small',{},s));
 if(!i)return[b('🎒 Inventar','Taste I',()=>openPanel('inv')),b('🔨 Bauen','Taste B',()=>openPanel('bauen')),...sozial()];
 lastTool=i;const src=t.k==='boden'?bodenSrc():t.k==='deko'?dekoIt(dekoWahl)?window.moebelBild?.(stadtId(dekoWahl)):window.bauBild?.('d_'+dekoWahl):window.bauBild?.(t.k),fehlt=t.k==='deko'?!dekoDa(dekoWahl):t.coin?coins()<t.coin:Object.entries(t.c).some(([r,n])=>have(r)<n);
 return[el('div',{className:'aktiv'},src?el('img',{src,className:'mb',alt:''}):el('span',{className:'gross2'},t.i),el('div',{},el('b',{},t.n),el('small',{className:fehlt?'rot':''},t.k==='remove'?'Gebautes, Bäume, Sträucher, Steine':t.coin?[t.coin+' ',pearl(),' pro Feld']:t.k==='deko'?dekoInfo():t.k==='fence'?costText(ZART[zaunA][2])+' · R: '+ZAUNT[zaunR]:Object.entries(t.c).map(([r,n])=>n+' '+RES[r]+' (habt '+Math.max(0,have(r))+')').join('  ')))),
  b('🔨 Anderes','Taste B',()=>openPanel('bauen',tabVon(t))),b('✅ Fertig','Esc',()=>pick(p,0))]}
