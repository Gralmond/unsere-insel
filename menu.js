// Hauptmenü mit Anmeldung, Pausenmenü, Inventar und Baumenü. Wird vor dem Hauptskript geladen.

// ---------- Hauptmenü ----------
let mySlot=0; // Figur des angemeldeten Kontos (0 = ohne Konto)
const mail=()=>sb.auth.getSession().then(r=>r.data?.session?.user?.email||'');
function screen(...ids){for(const s of['login','join','home','look','guest','help'])$('s-'+s).hidden=!ids.includes(s)}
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
 if(s.name){$('name').value=s.name;if(s.col)$('col').value=s.col;const l=chars[mySlot].look;$('hs').value=l.h;$('hc').value=l.c;$('sk').value=l.s;if(l.o>2)$('of').append(new Option(cloth('o',l.o).n,l.o));$('of').value=l.o||0;extra={t:l.t,g:l.g,b:l.b};
  note('hello','Willkommen zurück, '+s.name+'!')}
 else{$('name').value='';extra={};note('hello','Schön, dass du da bist! Gestalte zuerst deine Figur.');screen('home','look')}
 $('playB').disabled=false}
function play(){if(!$('name').value.trim()){screen('home','look');$('name').focus();return say('Gib zuerst deinen Namen ein.')}startGame(mySlot)}
const copyLink=()=>navigator.clipboard.writeText(location.href).then(()=>say('Link kopiert. Schick ihn an deine zweite Person.'),()=>say('Kopiere die Adresse oben aus der Adresszeile.'));
function setupMenu(){
 $('loginF').onsubmit=login;$('guestB').onclick=guestMode;$('playB').onclick=play;$('lookB').onclick=()=>screen('home',$('s-look').hidden?'look':'');$('helpB').onclick=()=>screen('home',$('s-help').hidden?'help':'');
 $('inviteB').onclick=$('link').onclick=copyLink;$('outB').onclick=$('outB2').onclick=logout;$('resetB').onclick=askReset;$('newB').onclick=()=>join(1,newCode());$('backB').onclick=showLogin;boot()}

// ---------- Insel zurücksetzen ----------
function askReset(){if(!ready)return say('Die Insel lädt noch …');
 const w=el('input',{placeholder:'NEU',autocomplete:'off',ariaLabel:'Zur Bestätigung NEU eintippen'}),ok=el('button',{className:'weg',disabled:true},'Alles zurücksetzen'),q=chars[3-(+mode||mySlot||1)].name;
 const d=el('dialog',{},el('h2',{},'🔄 Insel zurücksetzen?'),el('p',{},'Alles beginnt von vorn: Gebäude, Möbel, Perlen, Vorräte, Fische, Kleidung, Gebiete und Inselstufe. Das gilt für euch beide, also auch für '+q+'. Rückgängig machen geht nicht.'),el('p',{},'Eure Konten, Namen und das Grundaussehen bleiben.'),
  el('label',{},'Tippe zur Bestätigung ',el('b',{},'NEU'),' ein:',w),el('div',{className:'reihe'},el('button',{onclick:()=>d.close()},'Abbrechen'),ok));
 w.oninput=()=>ok.disabled=w.value.trim().toUpperCase()!=='NEU';ok.onclick=()=>{d.close();if(panel)closePanel();resetIsland()};d.onclose=()=>d.remove();document.body.append(d);d.showModal();w.focus()}

// ---------- Pausenmenü (Esc) ----------
const OPT=()=>OPT.e=OPT.e||$('opt');
function pauseView(){const pw=el('input',{type:'password',placeholder:'Neues Passwort',autocomplete:'new-password',minLength:8});
 return[el('div',{className:'liste'},el('button',{className:'gross p1',onclick:closePanel},'▶ Weiterspielen'),el('button',{className:'gross',onclick:copyLink},'🔗 Einladungslink kopieren'),
   el('button',{className:'gross',onclick:()=>location.reload()},'🏝️ Zum Hauptmenü'),mySlot?el('button',{className:'gross',onclick:logout},'🚪 Abmelden'):''),
  el('div',{className:'liste'},el('button',{className:'gross',onclick:askReset},'🔄 Insel zurücksetzen')),el('h3',{},'Grafik'),OPT(),el('h3',{},'Steuerung'),keysHelp(),
  ...(mySlot?[el('h3',{},'Passwort ändern'),el('form',{className:'reihe',onsubmit:async e=>{e.preventDefault();if(pw.value.length<8)return say('Mindestens 8 Zeichen, bitte.');const{error}=await sb.auth.updateUser({password:pw.value});pw.value='';say(error?FEHLER(error.message):'Passwort geändert.',4000)}},pw,el('button',{},'Ändern'))]:[])]}
const KEYS=[['WASD / Pfeile','Laufen'],['E','Aktion: hacken, ernten, angeln, eintreten'],['I','Inventar'],['B','Bauen, im Haus einrichten'],['F','Ins Wasser springen, auftauchen'],['T / Enter','Nachricht schreiben'],['C','Gesten: winken, umarmen, anstupsen …'],['Q','Letztes Bauteil wieder nehmen'],['X','Entfernen: Gebautes, Bäume, Sträucher, Steine'],['Maus','Beim Bauen: zeigen und klicken, am Bildrand wandert der Blick'],['L','Lexikon'],['G','Garderobe'],['J','Aufgaben'],['P','Beruf und Aufträge'],['K','Möbelkatalog'],['Mausrad','Kamera näher oder weiter'],['Esc','Fertig, schließen, Menü']];
const keysHelp=()=>el('div',{className:'tasten'},KEYS.flatMap(([k,t])=>[el('kbd',{},k),el('span',{},t)]));

// ---------- Inventar ----------
const fach=(icon,n,name,o={})=>el(o.onclick?'button':'div',{className:'fach'+(o.on?' p1':''),title:name,...(o.onclick?{onclick:o.onclick}:{})},el('span',{className:'ic'},icon),n===''?'':el('b',{className:'zahl'},n),el('small',{},name));
const leer=(l,min=12)=>[...l,...[...Array(Math.max(0,min-l.length))].map(()=>el('div',{className:'fach leer2'}))];
function invView(p){
 if(tab==='fisch'){const l=FISH.filter(f=>have('f:'+f.id)>0).map(f=>fach(pic(f),have('f:'+f.id),f.n));if(have('fish')>0)l.unshift(fach('🐟',have('fish'),'Kleiner Fisch'));
  return[el('div',{className:'faecher'},leer(l)),el('p',{className:'info'},l.length?'Fische verkauft ihr im Supermarkt.':'Noch keine Fische. Stellt euch ans Wasser und drückt E.')]}
 if(tab==='koeder')return bagView(p);
 if(tab==='moebel'){const l=ITEMS.filter(i=>stock(i.id)>0),da=!!myRoom();
  return[el('div',{className:'faecher'},leer(l.map(i=>fach(thumb(i.id),stock(i.id),i.n,da?{onclick(){closePanel();setDeco(true);hold(i.id)}}:{})))),el('p',{className:'info'},da?'Klickt ein Möbel an, um es hier aufzustellen.':'Geht in ein Haus, um Möbel aufzustellen.'),el('button',{onclick:()=>openPanel('kat')},'📚 Möbelkatalog öffnen')]}
 if(tab==='kleid'){const l=CLOTHES.filter(c=>c.p&&ownsC(c));
  return[el('div',{className:'faecher'},leer(l.map(c=>{const src=window.figurBild?.(cleanLook({...chars[p].look,[c.s]:c.id}),chars[p].col,c.s);return fach(src?el('img',{src,className:'mb',alt:''}):'👕','',c.n,{on:chars[p].look[c.s]===c.id,onclick:()=>wear({[c.s]:chars[p].look[c.s]===c.id?(c.s==='o'?0:null):c.id})})}))),el('p',{className:'info'},l.length?'Anklicken zum An- und Ausziehen.':'Noch nichts gekauft. Baut einen Kleiderladen!'),el('button',{onclick:()=>openPanel('gard')},'👕 Garderobe öffnen')]}
 return[el('div',{className:'faecher'},leer([...GOODS.filter(q=>q[0]!=='fish').map(([k,n])=>fach(RES[k],Math.max(0,have(k)),n)),fach('🐟',fishStock(),'Fische',{onclick(){tab='fisch';drawPanel()}})])),el('p',{className:'info'},'Alles hier gehört euch beiden. Bäume, Steine und Büsche wachsen nach.')]}

// ---------- Baumenü ----------
const BGROUP={wege:['path','fence','steg'],garten:['field','flower'],deko:['bench','lamp'],haus:GEB,land:['dig','fill']};
const BINFO={path:'Steinplatten',fence:'Verbindet sich von selbst',steg:'Holzsteg über das Wasser',field:'Möhren, wachsen in einer Minute',flower:'Bunte Blüten',bench:'Zum Ausruhen',lamp:'Gemütliches Licht',...BSUB,...GSUB};
let lastTool=0;
function bauMenu(p){const l=lvl();
 return[tab==='land'&&l<2?el('p',{className:'info'},'Wasser und Land formt ihr ab der Stufe ',el('b',{},'Dorf'),'. Steigt im Rathaus auf!'):'',
  el('div',{className:'lex bauteile'},BGROUP[tab].map(k=>{const t=toolOf(k),da=['shop','rathaus','boutique'].includes(k)&&Object.values(tiles).some(q=>q.k===k),zu=t.coin&&l<2,fehlt=t.coin?coins()<t.coin:Object.entries(t.c).some(([r,n])=>have(r)<n),src=window.bauBild?.(k);
   return el('button',{className:'karte'+(fehlt?' knapp':''),disabled:da||zu,onclick(){pick(p,TOOLS.indexOf(t));closePanel()}},src?el('img',{src,className:'mb',alt:''}):el('span',{className:'gross2'},t.i),el('b',{},t.n==='Wasser'?'Wasser graben':t.n==='Land'?'Land aufschütten':t.n),el('small',{},BINFO[k]),
    el('span',{className:'preis'},da?'steht schon':zu?'ab Dorf':costOf(t)))})),
  tab==='land'&&undo.length?row('↩️','Letzte Änderung rückgängig','Ihr bekommt die Perlen zurück',el('button',{className:'p1',onclick:()=>undoLand(p)},'Rückgängig')):'',
  el('div',{className:'reihe'},el('button',{onclick(){pick(p,9);closePanel()}},'🧹 Entfernen (X)'),el('span',{className:'info'},'Entfernt auch Bäume, Sträucher und Steine. Vorrat: '+['wood','stone','berry'].map(r=>Math.max(0,have(r))+' '+RES[r]).join('  ')))]}
Object.assign(TITLE,{inv:'🎒 Inventar',bauen:'🔨 Bauen',pause:'🏝️ Pause'});
const INVTABS=[['vorrat','Vorräte'],['fisch','Fische'],['koeder','Köder'],['moebel','Möbel'],['kleid','Kleidung']],BAUTABS=[['wege','Wege und Zäune'],['garten','Garten'],['deko','Deko'],['haus','Gebäude'],['land','Gelände']];

// Unten steht nur, was gerade gebraucht wird
function outBar(){const p=+mode,i=p?chars[p].tool:0,t=TOOLS[i],b=(k,s,fn,on)=>el('button',{className:on?'p1':'',onclick(e){e.currentTarget.blur();fn()}},k,el('small',{},s));
 if(!i)return[b('🎒 Inventar','Taste I',()=>openPanel('inv')),b('🔨 Bauen','Taste B',()=>openPanel('bauen')),...sozial()];
 lastTool=i;const src=window.bauBild?.(t.k),fehlt=t.coin?coins()<t.coin:Object.entries(t.c).some(([r,n])=>have(r)<n);
 return[el('div',{className:'aktiv'},src?el('img',{src,className:'mb',alt:''}):el('span',{className:'gross2'},t.i),el('div',{},el('b',{},t.n),el('small',{className:fehlt?'rot':''},t.k==='remove'?'Gebautes, Bäume, Sträucher, Steine':t.coin?[t.coin+' ',pearl(),' pro Feld']:Object.entries(t.c).map(([r,n])=>n+' '+RES[r]+' (habt '+Math.max(0,have(r))+')').join('  ')))),
  b('🔨 Anderes','Taste B',()=>openPanel('bauen')),b('✅ Fertig','Esc',()=>pick(p,0))]}
