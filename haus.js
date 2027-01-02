// Häuser von innen: Möbel, Katalog, Werkbank, Einrichten. Wird vor dem Hauptskript geladen.
const SETS={strand:'Strand',wald:'Wald',retro:'Retro',kuschel:'Gemütlich'};
// Form: Breite, Tiefe, Ebene ('' Boden, r Teppich, w Wand), Preis, Werkbank-Rezept, Sitzhöhe
const SHAPES={
 bett:[1,2,'',320,{wood:24},.42],sofa:[2,1,'',380,{wood:28,berry:8},.36],stuhl:[1,1,'',90,{wood:8},.4],tisch:[1,1,'',140,{wood:12}],regal:[1,1,'',220,{wood:18}],
 lampe:[1,1,'',110,{wood:6,stone:6}],teppich:[2,2,'r',130,{wood:6,berry:10}],deko:[1,1,'',180,{wood:4,berry:6}],bild:[1,1,'w',80,{wood:8}]};
const NAMES={
 strand:['Strandbett','Strandsofa','Strandstuhl','Strandtisch','Strandregal','Muschellampe','Strandteppich','Surfbrett','Meeresbild'],
 wald:['Waldbett','Waldsofa','Waldstuhl','Waldtisch','Waldregal','Pilzlampe','Blätterteppich','Riesenpilz','Waldbild'],
 retro:['Retrobett','Retrosofa','Retrostuhl','Retrotisch','Retroregal','Retrolampe','Retroteppich','Plattenspieler','Retrobild'],
 kuschel:['Kuschelbett','Kuschelsofa','Kuschelstuhl','Kuscheltisch','Kuschelregal','Kuschellampe','Kuschelteppich','Teddybär','Herzbild']};
const ITEMS=Object.keys(SETS).flatMap(s=>Object.keys(SHAPES).map((f,i)=>{const[w,d,e,p,c,sit]=SHAPES[f];
 return{id:s+'_'+f,n:NAMES[s][i],set:s,form:f,w,d,e,sit,p:s==='wald'?0:p,c:s==='wald'?c:null,pts:Math.round(p/10)}}));
for(const[id,n,w,d,p,c]of[['werkbank','Werkbank',2,1,0,{wood:10}],['herd','Herd',1,1,450],['kuehl','Kühlschrank',1,1,420],['wanne','Badewanne',2,1,500],['tv','Fernseher',1,1,600],['aquarium','Aquarium',2,1,900],['kamin','Kamin',2,1,0,{stone:40}],['pflanze','Topfpflanze',1,1,60,{wood:3,berry:4}],['truhe','Truhe',1,1,0,{wood:12}],['strand_doppelbett','Strand-Doppelbett',2,2,620],['wald_doppelbett','Wald-Doppelbett',2,2,0,{wood:45,berry:10}],['retro_doppelbett','Retro-Doppelbett',2,2,620],['kuschel_doppelbett','Kuschel-Doppelbett',2,2,620]])
 ITEMS.push({id,n,set:'extra',form:id.split('_').pop(),...(/bett$/.test(id)?{sit:.42}:{}),w,d,e:'',p,c:c||null,pts:Math.round((p||200)/10)});
const itemOf=id=>(itemOf.m=itemOf.m||new Map([...ITEMS,...XITEMS].map(i=>[i.id,i]))).get(id);
const START={werkbank:1,wald_bett:1,wald_stuhl:1,wald_tisch:1,pflanze:1}; // Willkommensgeschenk
const stock=id=>Math.max(0,have('m:'+id)+(START[id]||0));
const everHad=id=>SBIT[id]?hatteStil(id):sum('got','m:'+id)+(START[id]||0)>0;
const SIZES=[{n:'Gemütlich',w:6,d:5,p:0},{n:'Geräumig',w:8,d:6,p:600},{n:'Riesig',w:10,d:8,p:2000}];
// Tapeten und Böden: Farben und Muster; ohne Preis = von Anfang an da
const WALLS=[{id:'creme',n:'Creme',a:'#fbeed3',b:'#fbeed3'},{id:'minze',n:'Minze',a:'#bfe6d3',b:'#bfe6d3'},{id:'streifen',n:'Blaue Streifen',a:'#cfe6f5',b:'#a9d0ea',m:'streifen',p:80},{id:'punkte',n:'Rosa Punkte',a:'#fbd9de',b:'#ffffff',m:'punkte',p:80},{id:'blatt',n:'Blätter',a:'#d8eab8',b:'#8fc56a',m:'blatt',p:120},{id:'retro',n:'Retrokreise',a:'#ffdfa0',b:'#ef9440',m:'kreise',p:120},{id:'nacht',n:'Sternenhimmel',a:'#3e4a86',b:'#ffe88a',m:'sterne',p:200}];
const FLOORS=[{id:'holz',n:'Dielen',a:'#d9a566',b:'#c48d4d',m:'dielen'},{id:'hell',n:'Helle Dielen',a:'#efd9b0',b:'#dcc08d',m:'dielen'},{id:'fliesen',n:'Weiße Fliesen',a:'#f3f6f7',b:'#cfdade',m:'fliesen',p:80},{id:'schach',n:'Schachbrett',a:'#f6efe2',b:'#7d6a62',m:'schach',p:120},{id:'sand',n:'Sandstrand',a:'#f5dfa8',b:'#ecd08d',m:'punkte',p:120},{id:'gras',n:'Rasen',a:'#8fd460',b:'#7cc44f',m:'punkte',p:120},{id:'rot',n:'Teppichboden',a:'#c9606c',b:'#b85460',m:'punkte',p:160}];

let rooms={}; // je Haus: cfg (Tapete, Boden, Größe) und items (Feld+Ebene → {i,r,h}; h: 1 = halbes Feld nach rechts, 2 = halbes nach vorn)
const eigen=h=>rooms[h]=rooms[h]||{cfg:{},items:{}},roomOf=h=>festRoom(h)||eigen(h);
const sizeOf=h=>festRoom(h)?.S||(kindOf(h)==='fabrik'?FABRIK:0)||SIZES[roomOf(h).cfg.s|0]||SIZES[0];
function applyRoom(h,cell,d){if(h===POST||h===ALB){const q=eigen(h),b=cell&&(h===ALB?albumGueltig(d):briefGueltig(d));q.v=(q.v||0)+1;if(cell)b?q.items[cell]=b:delete q.items[cell];return}const r=eigen(h);r.v=(r.v||0)+1;
 if(!cell)r.cfg=d&&typeof d==='object'?d:{};
 else if(d&&itemOf(d.i))r.items[cell]={i:d.i,r:(d.r|0)&3,...((d.h|0)&3?{h:d.h&3}:{}),...(d.i==='truhe'?{c:saubereWare(d.c)}:{}),...(d.i==='kiste'?{t:Number.isFinite(d.t)?d.t:Date.now(),c:Object.fromEntries(Object.entries(d.c||{}).filter(([g,n])=>WARE[g]&&n>0&&n<=KISTE))}:{})};else delete r.items[cell]}
function setItem(h,cell,v){const q=eigen(h);q.v=(q.v||0)+1;v?q.items[cell]=v:delete q.items[cell];save('rooms/'+h+'/'+cell,v)}
function setCfg(h,o){const r=roomOf(h);r.cfg={...r.cfg,...o};save('rooms/'+h,r.cfg)}
const dims=(it,r)=>r&1?[it.d,it.w]:[it.w,it.d];
// genauer Platz eines Möbels, auch auf halben Feldern; umgekehrt Schlüssel und Halbfeld-Angabe für einen Platz
const platzVon=(k,v)=>{const[x,y]=k.split('_').map(q=>parseInt(q)),q=v.h|0;return[x+(q&1)/2,y+(q&2)/4]};
const platzHalb=(x,y)=>{const q=(x%1?1:0)|(y%1?2:0);return q?{h:q}:{}},platzKey=(x,y,e)=>Math.floor(x)+'_'+Math.floor(y)+e;
// alle Halbfelder unter einer Fläche, und das Halbfeld an einem Punkt
const halbFelder=(x,y,w,d)=>{const o=[];for(let a=0;a<w*2;a++)for(let b=0;b<d*2;b++)o.push((x*2+a)+'_'+(y*2+b));return o},halbFeld=(x,z)=>Math.floor(x*2)+'_'+Math.floor(z*2);
// welches Möbel liegt auf welchem Halbfeld einer Ebene
function occ(h,e){const R=roomOf(h);if(!R.oc||R.ov!==R.v){R.oc={};R.ov=R.v}if(R.oc[e])return R.oc[e];const o=R.oc[e]={};for(const[k,v]of Object.entries(R.items)){const it=itemOf(v.i);if(it.e!==e)continue;for(const q of halbFelder(...platzVon(k,v),...dims(it,v.r)))o[q]=k}return o}
function fits(h,it,x,y,r){const S=sizeOf(h),[w,d]=dims(it,r),o=occ(h,it.e);
 if(it.e==='w')return x>=0&&x+it.w<=S.w&&!halbFelder(x,0,it.w,.5).some(q=>o[q]);
 if(x<0||y<0||x+w>S.w||y+d>S.d)return false;
 const t=S.w%2?.5:1;if(!it.e&&y+d>S.d-1&&x<S.w/2+t&&x+w>S.w/2-t)return false; // Platz vor der Tür
 return!halbFelder(x,y,w,d).some(q=>o[q])}
function inRoomFree(h,x,z){const S=sizeOf(h),k=occ(h,'')[halbFeld(x,z)];
 return x>.12&&x<S.w-.12&&z>.2&&z<S.d-.05&&(!k||roomOf(h).items[k].i==='band')}

// ---------- Hinein und hinaus ----------
const myRoom=()=>mode?chars[+mode].room||null:null;
const ownerText=o=>o===3?'Euer gemeinsames Haus':o===1||o===2?'Haus von '+chars[o].name:'Freies Haus';
const wohntIn=t=>TIERE[t.b]?'Haus von '+TIERE[t.b].n:ownerText(t.o);
function blink(fn){const f=$('fade');f.style.opacity=1;setTimeout(()=>{fn();setTimeout(()=>f.style.opacity=0,120)},230)}
function enterHouse(p,x,y){const h=x+'_'+y,c=chars[p];
 blink(()=>{const S=sizeOf(h);c.room=h;c.sit=0;c.x=S.w/2*T;c.y=(S.d-.7)*T;c.dx=0;c.dy=-1;bar();
  const k=kindOf(h);begruessen(h);if(FREIZEIT[k])return say(FREIZEIT[k].i+' '+FREIZEIT[k].n+' · '+FREIZEIT[k].s,3500);if(k==='hotel')return say('Willkommen im Hotel!'+(kasse().g?' In der Kasse liegen '+kasse().g+' Perlen.':''),3000);if(LADEN[k]||k==='museum')return say((k==='moebelhaus'||LADEN[k]?'Willkommen! ':'Willkommen im Museum! ')+(LADEN[k]?ladenName(k):museumZahl()+' Ausstellungsstücke')+(k==='musik'&&spieltGerade()?' · Es läuft ein Konzert!':''),3000),k==='musik'&&spieltGerade()&&spielLied(konzert.l,Math.max(4,(konzert.bis-Date.now())/1000));if(k==='shop')return say('Willkommen im '+SHOPS[shopLvl()-1].n+'!',2500);if(k==='boutique')return say('Willkommen im Kleiderladen!',2500);if(k==='rathaus')return say('Willkommen im Rathaus!',2500);
  if(k==='fabrik')return say(kisten(h).length?'Willkommen in der Fabrik! E an einer Kiste öffnet sie.':'Leere Halle! Mit B baut ihr Betriebe und Förderbänder.',4000);
  if(!tiles[h]?.o&&!TIERE[tiles[h]?.b])openPanel('home');else if(wohnung(h)){const I=TIERE[tiles[h].b];say('Zu Besuch bei '+I.n+' · Stil '+STILE[I.stil]+(schlaeft(tiles[h].b)?' · Pst, hier wird geschlafen!':''),3500)}else say(wohntIn(tiles[h])+(Object.keys(roomOf(h).items).length?'':' · Mit B richtet ihr es ein'),3000)})}
function leaveHouse(p){const c=chars[p];if(c.leaving)return;
 {const i=raumNr(c.room),h=hotelOrt();if(i>=0&&h)return raumWechsel(p,h,TUERX[i]+.5,1.6,1);const fs=Object.keys(FSAAL).find(k=>FSAAL[k].h===c.room);if(fs)return raumWechsel(p,'96_98',FTOR[fs]+1,1.9,1);if(ATOR[c.room])return raumWechsel(p,'98_98',ATOR[c.room]+1,1.9,1);const m=HALLE[c.room]&&ix().k[1].museum;if(m)return raumWechsel(p,m,{'96_98':2,'98_98':7}[c.room]||12,1.9,1);if(kindOf(c.room)==='musik')musikStopp()}c.leaving=true;setDeco(false);
 blink(()=>{let[x,y]=c.room.split('_').map(Number);if(x>89)[x,y]=y===98?[60,79]:[18,12];const mg=tiles[x+'_'+y]?.k==='museumg';c.room=null;c.sit=0;c.leaving=false;c.x=(x+(mg?2:1))*T;c.y=(y+(mg?4.3:2.3))*T;c.dx=0;c.dy=1;bar()})}
function actIn(p){const c=chars[p];if(deco)return;{const b=postNah(c);if(b)return briefOeffnen(p,b.key)}if(c.sit)return standUp(c);{const q=nahDrin(c);if(q)return anredenDrin(q)}
 const o=occ(c.room,'');let k=null;for(const r of c.dx&&c.dy?[.5,.8,.25]:[.6,.95,.25])if(k=o[halbFeld(c.x/T+c.dx*r,c.y/T+c.dy*r)])break;
 if(!k){const S=sizeOf(c.room);if(c.y/T>S.d-1.3&&Math.abs(c.x/T-S.w/2)<1.2)leaveHouse(p);return}
 const v=roomOf(c.room).items[k],it=itemOf(v.i);acts[p]++;
 if(it.id==='werkbank')return openPanel('craft');if(it.id==='truhe')return truheAuf({h:c.room,k});if(it.zi!=null)return zimmerRein(p,it.zi);if(it.halle)return halleRein(p,it.halle);if(it.bild)return bildAuf(p,k,it);if(!it.sit&&(it.ton||it.tut))return benutzen(p,it);if(it.open)return openPanel(...it.open);if(it.f)return it.id==='kiste'?truheAuf({h:c.room,k}):say(dingHint(c.room,k)||it.n,1500);
 if(/bett$/.test(it.form)){const[x,y]=platzVon(k,v),[w,d]=dims(it,v.r),q=v.r*Math.PI/2,sx=Math.sin(q),sy=Math.cos(q),mx=x+w/2,my=y+d/2;c.back=[c.x,c.y];
  const lx=sy,ly=-sx,q2=chars[3-p],platz=e=>!(partnerDa()&&q2.room===c.room&&q2.sit>1&&Math.hypot((mx+lx*e+sx*.62)-q2.x/T,(my+ly*e+sy*.62)-q2.y/T)<.5);let e=it.w>1?((c.x/T-mx)*lx+(c.y/T-my)*ly>0?.46:-.46):0;if(!platz(e)){if(!e||!platz(-e)){c.back=null;return say('Hier liegt schon jemand.',1500)}e=-e}c.x=(mx+lx*e+sx*.62)*T;c.y=(my+ly*e+sy*.62)*T;c.sit=1.66;c.dx=sx;c.dy=sy;sofort=1;if(imBett(p))say('Mit C könnt ihr jetzt kuscheln.',3000);else ruf(p,'💤',4,1);return}
 if(it.sit&&it.sw){const[x,y]=platzVon(k,v),[w,d]=dims(it,v.r);return setzen(p,it,x+w/2,y+d/2,v.r)}
 if(it.sit){const[x,y]=platzVon(k,v),[w,d]=dims(it,v.r),q=v.r*Math.PI/2;c.back=[c.x,c.y];
  // auf breiten Möbeln die nähere Seite wählen
  let sx=x+w/2,sy=y+d/2;if(it.form==='sofa'){if(w>1)sx=x+(c.x/T<sx?.5:1.5);else sy=y+(c.y/T<sy?.5:1.5)}
  c.x=sx*T;c.y=sy*T;c.sit=it.sit;c.dx=Math.round(Math.sin(q));c.dy=Math.round(Math.cos(q))}}
function standUp(c){if(c.back){c.x=c.back[0];c.y=c.back[1]}c.sit=0;c.back=null}

// ---------- Einrichten mit der Maus ----------
let deco=null; // {id,r,cell:{x,y},ok}
function setDeco(on){if(on&&(!myRoom()||festRoom(myRoom())))return myRoom()&&kindOf(myRoom())==='house'&&say('Hier hat '+TIERE[tiles[myRoom()].b].n+' selbst eingerichtet.',2000);if(on&&chars[+mode].sit)standUp(chars[+mode]);deco=on?{id:null,r:0,cell:null}:null;document.body.classList.toggle('deco',!!on);if(mode)bar()}
function hold(id){if(!deco)setDeco(true);deco.id=deco.id===id?null:id;const it=id&&itemOf(id);if(it?.e==='w')deco.r=0;bar()}
// Mausposition im Zimmer: Bodenpunkt x,z oder Wandpunkt wx. Möbel rasten auf halben Feldern ein, in der Fabrik auf ganzen (sonst schließen die Bänder nicht an)
function decoMove(m){if(!deco)return;const h=myRoom();if(!deco.id){deco.over=m?itemAt(h,m):null;deco.cell=null;return}
 if(!m){deco.cell=null;return}const it=itemOf(deco.id);
 const S=sizeOf(h),n=inFab()?1:2,rast=(v,l,max)=>Math.max(0,Math.min(max-l,Math.round((v-l/2)*n)/n));
 if(it.e==='w'){const x=rast(m.wx,it.w,S.w);deco.cell={x,y:0};deco.ok=fits(h,it,x,0,0);return}
 const[w,d]=dims(it,deco.r),x=rast(m.x,w,S.w),y=rast(m.z,d,S.d);
 deco.cell={x,y};deco.ok=fits(h,it,x,y,deco.r)||it.id==='band'&&bandAt(h,x,y)}
function itemAt(h,m){if(m.wall){const k=occ(h,'w')[halbFeld(m.wx,0)];if(k)return k}
 const c=halbFeld(m.x,m.z);return occ(h,'')[c]||occ(h,'r')[c]||null}
function decoClick(m){if(!deco)return;const h=myRoom(),p=+mode;decoMove(m);if(inFab())return fabClick(h,p,m);
 if(deco.id){if(!deco.cell)return;const it=itemOf(deco.id);if(!deco.ok)return say('Hier passt es nicht hin.',1200);if(stock(it.id)<1){deco.id=null;return bar()}
  const s=stats[p];s.spent['m:'+it.id]=(s.spent['m:'+it.id]||0)+1;setItem(h,platzKey(deco.cell.x,deco.cell.y,it.e),{i:it.id,r:deco.r,...platzHalb(deco.cell.x,deco.cell.y)});savePlayer(p);checkSets(p,h);checkStil(p,h);wunschCheck(p,h);kaffeeCheck(p,h);
  if(stock(it.id)<1)deco.id=null;decoMove(m);bar();return}
 const k=itemAt(h,m);if(k){const v=roomOf(h).items[k];if(v.i==='truhe'&&truheLeeren(p,v.c))say('Der Inhalt liegt jetzt im gemeinsamen Inventar.',2500);stats[p].got['m:'+v.i]=(stats[p].got['m:'+v.i]||0)+1;setItem(h,k,null);savePlayer(p);deco.id=v.i;deco.r=v.r;decoMove(m);bar()}}
function turn(){if(!deco?.id)return drehTeil();if(deco?.id&&itemOf(deco.id).e!=='w')deco.r=(deco.r+1)&3}
// alle neun Teile eines Stils im selben Haus: einmaliger Bonus
const setCount=(h,s)=>new Set(Object.values(roomOf(h).items).map(v=>v.i).filter(i=>itemOf(i).set===s)).size;
function checkSets(p,h){for(const s in SETS)if(setCount(h,s)===9&&!sum('got','set:'+s)){const q=stats[p];q.got['set:'+s]=1;q.got.coin=(q.got.coin||0)+500;savePlayer(p);say('🎉 Stil „'+SETS[s]+'“ komplett: +500 Perlen!',5000)}}
function score(h){const v=Object.values(roomOf(h).items);let n=v.reduce((a,q)=>a+itemOf(q.i).pts,0);for(const s in SETS)if(setCount(h,s)===9)n+=150;return n}
const stars=n=>{const k=n?Math.min(5,1+Math.floor(n/110)):0;return'★'.repeat(k)+'☆'.repeat(5-k)};

// ---------- Leiste im Haus ----------
const thumb=id=>{if(/^foto/.test(id)){const f=fotoVon(itemOf(id).foto);return f?.u?el('img',{src:f.u,className:'mb mfoto',alt:''}):'🖼️'}if(SBIT[id]&&!window.moebelBild?.fertig(id))return bildSpaeter(id,'mb',window.moebelBild);const u=window.moebelBild?.(id);return u?el('img',{src:u,className:'mb',alt:''}):'🪑'};
// Möbel direkt aus dem Hotelzimmer bestellen, sobald es die Läden gibt
const ladenDa=k=>!!(ix().k[0][k]||ix().k[1][k]);
const hotelLaden=b=>raumNr(myRoom())<0?[]:[b('🛒 Laden','Taste O',zumLaden),...(ladenDa('moebelhaus')?[b('🛋️ Möbelladen','bestellen',()=>{if(deco)deco.id=null;openPanel('moebelhaus')})]:[])];
function zumLaden(){if(!ladenDa('shop'))return say('Baut zuerst den Supermarkt.',2000);if(deco)deco.id=null;openPanel('shop','moebel')}
function roomBar(){if(inFab())return fabBar();if(festRoom(myRoom()))return[knopf('🎒 Inventar','Taste I',()=>openPanel('inv')),...sozial(),knopf('🚪 Raus','oder zur Tür',()=>leaveHouse(+mode))];const b=(t,s,fn,on)=>el('button',{className:on?'p1':'',onclick(e){e.currentTarget.blur();fn()}},t,el('small',{},s));
 if(!deco)return[b('🛋️ Einrichten','Taste B',()=>setDeco(true)),b('🏠 Haus','Taste H',()=>openPanel('home')),...hotelLaden(b),b('🎒 Inventar','Taste I',()=>openPanel('inv')),...sozial(),b('🚪 Raus','oder zur Tür',()=>leaveHouse(+mode))];
 const own=ITEMS.filter(i=>stock(i.id)>0);
 return[b('✅ Fertig','Esc',()=>setDeco(false)),...hotelLaden(b),b('🔄 Drehen','Taste R',turn),...(deco.id?[b('📦 Einpacken','Taste X',()=>hold(deco.id))]:[]),
  ...own.map(i=>el('button',{className:'mbt'+(deco.id===i.id?' p1':''),title:i.n,onclick(e){e.currentTarget.blur();hold(i.id)}},thumb(i.id),el('small',{},i.n+(stock(i.id)>1?' ×'+stock(i.id):'')))),
  ...(own.length?[]:[el('small',{className:'leer'},'Alles aufgestellt. Klickt ein Möbel an, um es zu verschieben. Neue gibt es im Supermarkt und an der Werkbank.')])]}

// ---------- Fenster ----------
Object.assign(TITLE,{home:'🏠 Haus',kat:'📚 Möbelkatalog',craft:'🔨 Werkbank'});
const costText=c=>Object.entries(c).map(([r,n])=>n+' '+RES[r]).join('  ');
function getItem(p,it){const s=stats[p];s.got['m:'+it.id]=(s.got['m:'+it.id]||0)+1}
const buyBtn=(p,it)=>el('button',{className:'p1',onclick:()=>buy(p,it.p,()=>{getItem(p,it);say(it.n+' gekauft! Ihr findet es beim Einrichten.',2200)})},it.p+' ',pearl());
const swatch=(o,m)=>el('span',{className:'muster '+(o.m||''),style:`--a:${o.a};--b:${o.b}`});
function homeView(p){const h=myRoom();if(!h)return[el('p',{className:'info'},'Geht erst in ein Haus.')];
 const o=tiles[h]?.o||0,cfg=roomOf(h).cfg,n=score(h),S=cfg.s|0,wer=(k,t)=>el('button',{className:o===k?'p1':'',onclick(){const[x,y]=h.split('_').map(Number);setTile(x,y,{...tiles[h],o:k});drawPanel()}},t);
 const pickRow=(list,key,pre)=>el('div',{className:'wahl'},list.map(q=>{const own=!q.p||sum('got',pre+q.id)>0,on=(cfg[key]||list[0].id)===q.id;
  return el('button',{className:on?'p1':'',onclick(){own?(setCfg(h,{[key]:q.id}),drawPanel()):buy(p,q.p,s=>{s.got[pre+q.id]=1;setCfg(h,{[key]:q.id})})}},swatch(q),el('small',{},q.n),own?'':el('small',{},q.p+' ',pearl()))}));
 if(tab==='tapete')return[pickRow(WALLS,'w','wp:')];if(tab==='boden')return[pickRow(FLOORS,'f','fl:')];
 return[el('p',{className:'info'},raumNr(h)>=0?'Hotelzimmer '+(raumNr(h)+1)+' · '+(bezugsfertig(raumNr(h))?'Gäste zahlen '+zimmerPreis(raumNr(h))+' Perlen pro Nacht':'braucht ein Bett und mindestens zwei weitere Möbel'):TIERE[tiles[h]?.b]?'Hier wohnt '+TIERE[tiles[h].b].n+'. Über einen Auszug sprecht ihr im Rathaus, einrichten dürft ihr trotzdem.':'Wer wohnt hier? Ihr könnt jederzeit wechseln. In ein Haus, das „Noch frei“ ist, kann ein Tier einziehen (im Rathaus).'),TIERE[tiles[h]?.b]||raumNr(h)>=0?'':el('div',{className:'reihe'},wer(1,chars[1].name),wer(2,chars[2].name),wer(3,'Wir beide'),wer(0,'Noch frei')),
  weltY(+h.split('_')[1])&&TIERE[tiles[h]?.b]?wunschListe(h):'',raumNr(h)<0&&tiles[h]?.k==='house'?el('div',{className:'reihe'},el('button',{className:'p1',onclick:()=>openPanel('fassade',h)},'🎨 Haus von außen gestalten')):'',el('h3',{},'Wohnlichkeit'),el('p',{className:'info'},el('b',{className:'sterne'},stars(n)),' '+n+' Punkte'),
  el('h3',{},'Größe'),...SIZES.map((q,i)=>row('📐',q.n,q.w+' × '+q.d+' Felder',i<=S?el('span',{className:'ok'},i===S?'✓ jetzt':'✓'):i===S+1?el('button',{className:'p1',onclick:()=>buy(p,q.p,()=>setCfg(h,{s:i}))},'Ausbauen '+q.p+' ',pearl()):el('span',{className:'zu'},'erst '+SIZES[i-1].n)))]}
function katView(p){const l=ITEMS.filter(i=>i.set===tab),had=l.filter(i=>everHad(i.id)).length;
 return[el('div',{className:'balken'},el('span',{style:'width:'+had/l.length*100+'%'}),el('b',{},had+' von '+l.length+' schon besessen')),
  tab!=='extra'?el('p',{className:'info'},'Alle neun Teile im selben Haus bringen einmalig 500 Perlen und mehr Wohnlichkeit.'):'',
  el('div',{className:'lex'},l.map(i=>el('div',{className:'karte'+(everHad(i.id)?' r2':'')},thumb(i.id),el('b',{},i.n),el('small',{},(i.d*i.w>1?i.w+'×'+i.d+' Felder · ':'')+'im Lager: '+stock(i.id)),
   i.p&&everHad(i.id)?buyBtn(p,i):'',i.p&&!everHad(i.id)?el('small',{},i.p+' Perlen, ab und zu im Supermarkt'):'',i.c?el('small',{},'Werkbank: '+costText(i.c)):'')))]}
function craftView(p){return[el('p',{className:'info'},'Hier baut ihr Möbel aus euren Vorräten: '+['wood','stone','berry'].map(r=>Math.max(0,have(r))+' '+RES[r]).join('  ')),
 ...ITEMS.filter(i=>i.c).map(i=>{const ok=Object.entries(i.c).every(([r,n])=>have(r)>=n);return row(thumb(i.id),i.n,costText(i.c)+' · im Lager: '+stock(i.id),el('button',{className:ok?'p1':'',disabled:!ok,onclick(){if(!Object.entries(i.c).every(([r,n])=>have(r)>=n))return;const s=stats[p];for(const r in i.c)s.spent[r]=(s.spent[r]||0)+i.c[r];getItem(p,i);bump(p,'build',1);savePlayer(p);say(i.n+' gebaut!',1500);drawPanel()}},'Bauen'))})]}
// täglich wechselndes Möbelangebot
const offer=()=>{const l=ITEMS.filter(i=>i.p&&!i.sw),o=[];for(let n=0;o.length<SHOPS[shopLvl()-1].m;n++){const i=l[dice(today()+'moebel'+n,l.length)];if(!o.includes(i))o.push(i)}return o};
const furnView=p=>[shopKopf(),el('p',{className:'info'},'Heute im Angebot, morgen kommen andere. Was ihr schon einmal hattet, bestellt ihr jederzeit im Katalog (K) nach.'),...offer().map((i,n)=>{const deal=!n&&shopLvl()>3,c=deal?Math.round(i.p*.7):i.p;
 return row(thumb(i.id),i.n,(deal?'⭐ Tagesangebot, 30 % günstiger · ':'')+(SETS[i.set]?'Stil '+SETS[i.set]+' · ':'')+'im Lager: '+stock(i.id),el('button',{className:'p1',onclick:()=>buy(p,c,()=>{getItem(p,i);say(i.n+' gekauft! Ihr findet es beim Einrichten.',2200)})},c+' ',pearl()))})];

// kleiner Hinweis, was die Aktionstaste gerade tut
function hint(){let t='';const p=+mode;if(plan){const e=$('hint');if(e.textContent){e.textContent='';e.style.display='none'}return}
 if(p&&!panel&&!deco&&!fishing[p]){const c=chars[p];
  if(c.room){const S=sizeOf(c.room),o=occ(c.room,'');if(KF)t='';else if(postNah(c))t='E: aufheben';else if(c.sit)t='E: aufstehen';else if(nahDrin(c))t=nahDrin(c).lieg?'Pst! '+TIERE[nahDrin(c).id].n+' schläft':'E: mit '+wesen(nahDrin(c).id).n+' reden';else{let k;for(const r of c.dx&&c.dy?[.5,.8,.25]:[.6,.95,.25])if(k=o[halbFeld(c.x/T+c.dx*r,c.y/T+c.dy*r)])break;const it=k&&itemOf(roomOf(c.room).items[k].i);
    if(it)t=it.id==='werkbank'?'E: Werkbank benutzen':it.id==='truhe'?'E: Truhe öffnen':it.h||it.f?dingHint(c.room,k):it.sit?/bett$/.test(it.form)?'E: hinlegen':'E: hinsetzen':'';else if(c.y/T>S.d-1.3&&Math.abs(c.x/T-S.w/2)<1.2)t='E: hinausgehen'}}
  else if(c.swim)t=wasserHint(p);else if(c.sit)t='E: aufstehen';else if(postNah(c))t='E: aufheben';else if(!c.tool&&grabNah(c))t='E: hier graben';else if(!c.tool&&bootNah(c))t='E: mit dem Boot zur '+(meineWelt()?'Hauptinsel':'großen Insel');else if(!c.tool&&tierNah(c))t='E: mit '+TIERE[tierNah(c)].n+' reden';else if(aussenNah(c)){const i=aussenNah(c).it;t=i.sit?'E: hinsetzen':i.h}else if(!c.tool){const q=target(c);let o=thing(q.x,q.y),k=q.x+'_'+q.y;if(o?.k==='part'){k=o.x+'_'+o.y;o=tiles[k]}
   if(o?.k==='shop')t='E: '+SHOPS[shopLvl()-1].n+' betreten';if(o?.k==='rathaus')t='E: Rathaus betreten';if(o?.k==='hotel')t='E: Hotel betreten';if(o?.k==='fabrik')t='E: Fabrik betreten';if(o?.k==='boutique')t='E: Kleiderladen betreten';if(FREIZEIT[o?.k])t='E: '+FREIZEIT[o.k].n+' betreten';if(LADEN[o?.k]||mk(o?.k)==='museum')t='E: '+ladenName(mk(o.k))+' betreten';if(o?.k==='truhe')t='E: Truhe öffnen';if(o?.k==='field'&&thing(q.x,q.y))t=beetHint(o,q.x,q.y);if(o?.k==='house')t='E: eintreten · '+wohntIn(o)+' · H: Fassade';if(!t&&(!o||o.k==='stump')&&amWasser(c))t='E: angeln · N: Köder · F: schwimmen'}}
 if(p&&!panel&&zeigtFisch(p))t=(t?t+' · ':'')+'Q: Fisch wegstecken';
 t=window.padHint?.(t)??t;const e=$('hint');if(e.textContent!==t){e.textContent=t;e.style.display=t?'block':'none'}}
