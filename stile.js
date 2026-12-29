// Stilwelten: 50 Möbel in 15 Stilen und dazu Sonderstücke. Die 3D-Formen stehen in modelle5.js. Wird vor dem Hauptskript geladen.
// Stil: Name, Kurzname, Symbol, zwei Farben für die Auswahl, Tapete [a,b,Muster], Boden [a,b,Muster]
const STILW={
 candy:['Candy Dream','Candy','🍭','#ffb3cf','#9fe3d4',['#ffe3ee','#ffd0e2','streifen'],['#fff4f8','#ffc9dd','schach']],
 pilz:['Mushroom Cottage','Pilz','🍄','#d9533f','#7f9f58',['#efe3c4','#b9c98f','blatt'],['#a9774a','#8d5f38','dielen']],
 galaxie:['Dreamy Galaxy','Galaxie','🪐','#4b3f96','#b58cf0',['#2b2560','#cfb8ff','sterne'],['#3a3278','#2f2866','schach']],
 zen:['Japanese Zen','Zen','🎋','#d9c49a','#8aa06a',['#f6f0e2','#eadfc6','streifen'],['#d8cf9c','#c3b87f','fliesen']],
 royal:['Royal Fantasy','Royal','👑','#7b3fa0','#f2c53d',['#6d3a94','#f2c53d','kreise'],['#f6eedd','#d9b566','schach']],
 neon:['Retro 80s','80er','📼','#ff3fa4','#29e0e8',['#2a1b4d','#ff3fa4','streifen'],['#221a3e','#29e0e8','fliesen']],
 beach:['Beach Paradise','Beach','🌴','#3fc1c9','#f6dca0',['#d9f3f4','#b5e6e8','streifen'],['#f6e2b0','#ecd08d','punkte']],
 dampf:['Steampunk','Steampunk','⚙️','#b8703a','#6b4a34',['#6b4a34','#7d583f','streifen'],['#5a4030','#48331f','dielen']],
 feen:['Fairy Garden','Feen','🦋','#f3a6d8','#7fc97a',['#e6f6d9','#f3a6d8','blatt'],['#a5dc85','#8fcc6e','punkte']],
 winter:['Winter Wonderland','Winter','❄️','#a9dcf5','#ffffff',['#dff2fb','#ffffff','punkte'],['#eef8fd','#c5e6f5','schach']],
 meer:['Underwater','Meer','🐚','#2f8fb8','#ff8a7a',['#2f7fae','#4b9fca','punkte'],['#e9d9a8','#d9c48a','punkte']],
 land:['Farmhouse','Landhaus','🌾','#c8473d','#fbf3e0',['#fbf3e0','#e8cfc0','streifen'],['#c89a64','#b0834f','dielen']],
 gothic:['Gothic Cute','Gothic','🦇','#3a2c40','#e0528a',['#3f3148','#54415f','streifen'],['#2f2536','#4a3a55','schach']],
 himmel:['Cloud Heaven','Himmel','☁️','#a8d4f7','#fff2b8',['#bfe2fb','#ffffff','punkte'],['#ffffff','#dcefff','punkte']],
 dino:['Dinosaur World','Dino','🦕','#7fb655','#e8953f',['#dfeac0','#a9c777','blatt'],['#c9a06b','#b58b55','punkte']]};
const SKAT={wohn:'🛋️ Wohnen',schlaf:'🛏️ Schlafen',kueche:'🍳 Küche',freizeit:'🎨 Deko',garten:'🌳 Garten',extra:'⭐ Besonderes'};
// Form: Name, Breite, Tiefe, Preis, Bereich, Eigenschaften (s Sitzhöhe, a auch draußen)
const GARD={open:['gard','stil'],h:'E: umziehen und stylen'};
const SFORM={
 wolkensofa:['Wolkensofa',2,1,420,'wohn',{s:.36}],sitzsack:['Sitzsack',1,1,120,'wohn',{s:.28,a:1}],schaukelstuhl:['Schaukelstuhl',1,1,170,'wohn',{s:.4,a:1}],bodenkissen:['Bodenkissen',1,1,60,'wohn',{s:.2,a:1}],pilzhocker:['Pilzhocker',1,1,90,'wohn',{s:.4,a:1}],
 herzsofa:['Herzsofa',2,1,460,'wohn',{s:.36}],gartenbank:['Gartenbank',2,1,190,'wohn',{s:.4,a:1}],wolkenstuhl:['Wolkenstuhl',1,1,150,'wohn',{s:.38}],lounge:['Mini-Loungesessel',1,1,220,'wohn',{s:.32,a:1}],haengesessel:['Hängesessel',1,1,280,'wohn',{s:.42,a:1}],
 himmelbett:['Himmelbett',2,2,900,'schlaf',{s:.42}],erdbeerbett:['Erdbeerbett',1,2,520,'schlaf',{s:.42}],nestbett:['Nestbett',2,2,640,'schlaf',{s:.42}],etagenbett:['Etagenbett',1,2,560,'schlaf',{s:.42}],nachttisch:['Nachttisch',1,1,100,'schlaf',{}],
 schminktisch:['Schminktisch',1,1,260,'schlaf',GARD],kleiderschrank:['Kleiderschrank',2,1,400,'schlaf',GARD],kuscheltier:['Kuscheltier-Kissen',1,1,80,'schlaf',{}],deckentruhe:['Deckentruhe',2,1,170,'schlaf',{}],buecherregal:['Bücherregal',1,1,210,'schlaf',{}],
 kuecheninsel:['Kücheninsel',2,1,420,'kueche',{}],esstisch:['Runder Esstisch',2,2,300,'kueche',{}],kuehlschrank:['Retro-Kühlschrank',1,1,380,'kueche',{}],kuechenherd:['Küchenherd',1,1,340,'kueche',{}],kuchenvitrine:['Kuchenvitrine',1,1,260,'kueche',{}],
 kaffeemaschine:['Kaffeemaschine',1,1,240,'kueche',{t:'kaffee',h:'E: Kaffee trinken'}],vorratsschrank:['Vorratsschrank',1,1,290,'kueche',{}],teewagen:['Teewagen',1,1,190,'kueche',{}],obstschale:['Obstschale',1,1,70,'kueche',{}],baeckertheke:['Bäckereitheke',2,1,480,'kueche',{}],
 miniaquarium:['Mini-Aquarium',1,1,240,'freizeit',{}],kamin:['Kamin',2,1,500,'freizeit',{}],blumenregal:['Blumenregal',1,1,170,'freizeit',{a:1}],terrarium:['Terrarium',1,1,220,'freizeit',{}],teleskop:['Teleskop',1,1,320,'freizeit',{a:1,t:'teleskop',h:'E: durchschauen'}],
 plattenspieler:['Schallplattenspieler',1,1,280,'freizeit',{ton:'grammofon',h:'E: Musik an'}],standuhr:['Standuhr',1,1,300,'freizeit',{t:'uhr',h:'E: Uhrzeit ablesen'}],naehmaschine:['Nähmaschine',1,1,250,'freizeit',GARD],eisenbahn:['Spielzeugeisenbahn',2,2,480,'freizeit',{t:'bahn',h:'E: Tuut!'}],kristall:['Kristallpodest',1,1,380,'freizeit',{a:1}],
 pavillon:['Gartenpavillon',2,2,1200,'garten',{a:1,f:1}],schaukel:['Gartenschaukel',2,1,440,'garten',{a:1,s:.42}],picknick:['Picknicktisch',2,2,280,'garten',{a:1}],blumenwagen:['Blumenwagen',2,1,320,'garten',{a:1}],vogelhaus:['Vogelhaus',1,1,120,'garten',{a:1}],
 whirlpool:['Whirlpool',2,2,1100,'garten',{a:1,s:.3}],lagerfeuer:['Lagerfeuerplatz',2,2,260,'garten',{a:1,s:.32}],limostand:['Limonadenstand',2,1,360,'garten',{a:1,t:'limo',h:'E: Limonade trinken'}],brunnen:['Gartenbrunnen',1,1,650,'garten',{a:1}],baumhaus:['Baumhaus',2,2,1500,'garten',{a:1}]};
// Sonderstücke je Stil; w = hängt an der Wand, bett = zum Hinlegen
const SEXTRA={
 candy:{donut:['Donut-Hocker',1,1,110,{s:.4,a:1}],lolli:['Lollipop-Lampe',1,1,180,{a:1}],kuchenbett:['Kuchenbett',1,2,620,{s:.42}],watte:['Zuckerwatten-Sofa',2,1,520,{s:.36}],bonbontisch:['Bonbontisch',1,1,190,{}]},
 pilz:{pilzstuhl:['Pilzstuhl',1,1,150,{s:.4,a:1}],stammtisch:['Baumstammtisch',1,1,170,{a:1}],moossofa:['Moossofa',2,1,460,{s:.36,a:1}],blumenlampe:['Blumenlampe',1,1,170,{a:1}],pilzregal:['Pilzregal',1,1,240,{}]},
 galaxie:{mondbett:['Mondbett',2,2,980,{s:.42}],sternensofa:['Sternensofa',2,1,540,{s:.36}],planetenregal:['Planetenregal',1,1,320,{}],galaxielampe:['Galaxie-Lampe',1,1,240,{a:1}],kristalltisch:['Kristalltisch',1,1,260,{}]},
 zen:{tatamibett:['Tatami-Bett',2,2,700,{s:.36}],futonbett:['Futon',1,2,360,{s:.3}],teetisch:['Teetisch',1,1,160,{a:1}],shoji:['Shoji-Schrank',2,1,420,GARD],bambusregal:['Bambusregal',1,1,220,{}]},
 royal:{thron:['Königsthron',1,1,900,{s:.44}],kristallbett:['Kristallbett',2,2,1400,{s:.42}],goldschmink:['Goldener Schminktisch',1,1,700,GARD],kronleuchter:['Kronleuchter',1,1,600,{}],maerchenschrank:['Märchenschrank',2,1,780,GARD]},
 neon:{roehrentv:['Röhrenfernseher',1,1,320,{t:'tv',h:'E: fernsehen'}],kassette:['Kassettenrekorder',1,1,260,{ton:'grammofon',h:'E: Musik an'}],neonlampe:['Neonlampe',1,1,220,{a:1}]},
 beach:{palmenregal:['Palmenregal',1,1,260,{}],muscheltisch:['Muscheltisch',1,1,200,{a:1}],liegebett:['Strandliege',1,2,280,{s:.36}]},
 dampf:{zahnraduhr:['Zahnraduhr',1,1,240,{w:1}],dampfmaschine:['Dampfmaschine',2,1,620,{t:'dampf',h:'E: Ventil öffnen'}],kupferlampe:['Kupferlampe',1,1,200,{a:1}]},
 feen:{bluetenstuhl:['Blütenstuhl',1,1,180,{s:.4,a:1}],falterlampe:['Schmetterlingslampe',1,1,210,{a:1}],feenhaus:['Feenhaus',1,1,340,{a:1,t:'feen',h:'E: anklopfen'}]},
 winter:{eisbett:['Eisbett',1,2,640,{s:.42}],flockenlampe:['Schneeflockenlampe',1,1,210,{a:1}],eiskristall:['Eiskristall',1,1,260,{a:1}]},
 meer:{korallensofa:['Korallensofa',2,1,540,{s:.36}],muschelbett:['Muschelbett',2,2,980,{s:.42}],quallenlampe:['Quallenlampe',1,1,240,{a:1}]},
 land:{karosofa:['Karosofa',2,1,440,{s:.36}],heuballen:['Heuballen',1,1,90,{s:.44,a:1}],milchkanne:['Milchkanne mit Blumen',1,1,110,{a:1}]},
 gothic:{samtsofa:['Samtsofa',2,1,540,{s:.36}],fledermauslampe:['Fledermauslampe',1,1,220,{a:1}],herzspiegel:['Herzspiegel',1,1,200,{w:1}]},
 himmel:{wolkenbett:['Wolkenbett',2,2,960,{s:.42}],regenbogenregal:['Regenbogenregal',1,1,280,{}],mobile:['Himmelsmobile',1,1,210,{a:1}]},
 dino:{dinosessel:['Dino-Sessel',1,1,260,{s:.36,a:1}],fossilregal:['Fossilienregal',1,1,280,{}],vulkanlampe:['Vulkanlampe',1,1,230,{a:1}]}};
const SBIT={};for(const s in STILW){const mach=(f,[n,w,d,p,kat,o],i)=>{const id=s+'_'+f;SBIT[id]=[s,i];ITEMS.push({id,n:n+' ('+STILW[s][1]+')',kn:n,set:s,sw:s,kat,form:f,w,d,e:o.w?'w':'',p,c:null,pts:Math.round(p/10),...(o.s?{sit:o.s}:{}),...(o.a?{aussen:1}:{}),...(o.f?{durch:1}:{}),...(o.open?{open:o.open}:{}),...(o.h?{h:o.h}:{}),...(o.ton?{ton:o.ton}:{}),...(o.t?{tut:o.t}:{})})};
 let i=0;for(const f in SFORM)mach(f,SFORM[f],i++);for(const f in SEXTRA[s]){const[n,w,d,p,o]=SEXTRA[s][f];mach(f,[n,w,d,p,'extra',o],i++)}
 const[n,,,,,W,F]=STILW[s];WALLS.push({id:s,n,a:W[0],b:W[1],m:W[2],p:180});FLOORS.push({id:s,n,a:F[0],b:F[1],m:F[2],p:180})}

// ---------- Was hattet ihr schon einmal? Als Bits gespeichert, damit der Spielstand klein bleibt ----------
function merkeStil(s,id){const q=SBIT[id];if(!q)return;const k='mh:'+q[0]+(q[1]>29?1:0),b=1<<q[1]%30;s.got[k]=(s.got[k]||0)|b}
const hatteStil=id=>{const q=SBIT[id],k='mh:'+q[0]+(q[1]>29?1:0),b=1<<q[1]%30;return!!((stats[1].got[k]|stats[2].got[k])&b)||sum('got','m:'+id)>0};

// ---------- Stilwelten im Supermarkt, im Möbelladen und im Katalog ----------
const stilW={s:'candy',k:'wohn'},stilHeute=()=>Object.keys(STILW)[dice(today()+'stil',15)],stileOffen=()=>[4,8,12,15][shopLvl()-1];
const stilPreis=(i,laden)=>{const n=i.sw===stilHeute()?i.p*.75:i.p;return laden==='moebelhaus'?rabatt('moebelhaus',Math.round(n*(ladenLvl('moebelhaus')>3?.8:1))):Math.round(n)};
function stilKauf(p,i,laden){if(JSON.stringify(stats[p]).length>14000)return say('Euer Möbellager ist voll. Stellt erst ein paar Möbel auf.',3500);const n=stilPreis(i,laden),fn=()=>{getItem(p,i);merkeStil(stats[p],i.id);say(i.kn+' gekauft! '+(i.aussen?'Drinnen beim Einrichten oder draußen unter „Garten“.':'Ihr findet es beim Einrichten.'),2200)};laden==='moebelhaus'?kauf(p,'moebelhaus',n,fn):buy(p,n,fn)}
function stilView(p,laden){const S=Object.keys(STILW),off=laden==='shop'?stileOffen():15,h=stilHeute(),s=stilW.s,zu=S.indexOf(s)>=off,alle=ITEMS.filter(i=>i.sw===s),l=alle.filter(i=>i.kat===stilW.k),W=offeneWuensche();
 return[el('p',{className:'info'},'50 Möbel in 15 Stilen und dazu Sonderstücke. Heute 25 % günstiger: ',el('b',{},STILW[h][2]+' '+STILW[h][0]),'. Passende Tapeten und Böden gibt es im Haus mit H.'),
  el('div',{className:'stile'},S.map((k,n)=>el('button',{className:k===s?'p1':'',style:`--a:${STILW[k][3]};--b:${STILW[k][4]}`,onclick(){stilW.s=k;drawPanel()}},el('span',{className:'tupf'},n>=off?'🔒':STILW[k][2]),el('small',{},STILW[k][0]+(k===h?' · −25 %':''))))),
  el('div',{className:'reihe',style:'margin-top:12px'},Object.entries(SKAT).map(([k,n])=>el('button',{className:k===stilW.k?'p1':'',onclick(){stilW.k=k;drawPanel()}},n))),
  el('p',{className:'info'},alle.filter(i=>hatteStil(i.id)).length+' von '+alle.length+' Möbeln dieses Stils schon besessen.'+(sum('got','stilh:'+s)?' ✓ Stilhaus geschafft':' Zwölf verschiedene in einem Haus bringen einmalig 1500 Perlen.')+(zu?' Dieser Stil kommt, wenn euer Laden wächst.':'')),
  el('div',{className:'lex'},l.map(i=>el('div',{className:'karte'+(hatteStil(i.id)?' r2':'')},thumb(i.id),el('b',{},i.kn),el('small',{},(i.w*i.d>1?i.w+'×'+i.d+' Felder · ':'')+'im Lager: '+stock(i.id)),i.aussen?el('small',{},'🌳 auch für draußen'):'',zu?el('span',{className:'zu'},i.p+' Perlen'):preisKnopf(stilPreis(i,laden),()=>stilKauf(p,i,laden)))))]}
function checkStil(p,h){const n={};for(const i of new Set(Object.values(roomOf(h).items).map(v=>v.i))){const s=itemOf(i).sw;if(s)n[s]=(n[s]||0)+1}for(const s in n)if(n[s]>=12&&!sum('got','stilh:'+s)){const q=stats[p];q.got['stilh:'+s]=1;q.got.coin=(q.got.coin||0)+1500;savePlayer(p);say('🎉 Stilhaus „'+STILW[s][0]+'“ geschafft: +1500 Perlen!',5000)}}

// ---------- Kleine Extras beim Benutzen ----------
const STUT={kaffee:p=>{flott[p]={bis:Date.now()+6e4,f:1.2};return'☕ Lecker! Eine Minute lang bist du schneller unterwegs.'},limo:p=>{flott[p]={bis:Date.now()+6e4,f:1.2};return'🍋 Schön sauer! Eine Minute lang bist du schneller unterwegs.'},teleskop:()=>isNight()?['🔭 Eine Sternschnuppe! Schnell etwas wünschen.','🔭 Der Mond hat heute ganz scharfe Krater.','🔭 Da blinkt etwas. Vielleicht winkt Sir Orbit nach Hause.'][Math.floor(Math.random()*3)]:'🔭 Am Tag sieht man nur eine sehr große Möwe.',uhr:()=>'🕰️ Es ist '+uhr()+' Uhr.',bahn:()=>'🚂 Tuut tuuut! Bitte zurücktreten.',tv:()=>['📺 Heute läuft: Neon-Detektiv Möwe, Folge 87.','📺 Schneegestöber. Einmal kräftig draufhauen hilft.','📺 Aerobic mit Pudeln. Sehr anstrengend.'][Math.floor(Math.random()*3)],dampf:()=>'⚙️ Pfffff! Alles unter Druck, alles im Griff.',feen:()=>isNight()?'🧚 Drinnen kichert jemand ganz leise.':'🧚 Niemand da. Auf dem Schild steht: „Bin Blumen gießen.“'};
const benutzen=(p,it)=>{if(it.open)openPanel(...it.open);else if(it.ton)klang(typeof it.ton==='string'?it.ton:it.id);else if(it.tut)say(STUT[it.tut](p),3000);else return false;return true};

// ---------- Möbel draußen: ein Feld (deko), zwei nebeneinander (dekob) oder 2x2 (dekog) ----------
let dekoR=0;const dekoIt=d=>Object.hasOwn(STADT,d)?STADT[d]:SBIT[d]?itemOf(d):null,dekoName=d=>PFL[d]?.[0]||dekoIt(d)?.n||'',dekoArt=(d,r=dekoR)=>{const i=dekoIt(d);return!i||i.w<2?'deko':i.d>1?'dekog':r&1?'dekov':'dekob'},istDeko=k=>k==='deko'||k==='dekob'||k==='dekov'||k==='dekog';
const dekoTausch=(p,d,n)=>{const s=stats[p];if(STADT[d]){const f=n>0?s.got:s.spent;f.coin=(f.coin||0)+STADT[d].p;return savePlayer(p)}const k=(PFL[d]?'d:':'m:')+d,f=n>0?s.got:s.spent;f[k]=(f[k]||0)+1;savePlayer(p)};
const basis=o=>o?.k==='part'?tiles[o.x+'_'+o.y]:o,dekoDurch=o=>{const b=basis(o);return istDeko(b?.k)&&(PWEICH.includes(b.d)||!!dekoIt(b.d)?.durch)};
function aussenNah(c){if(c.room||c.swim||c.tool)return null;const q=target(c);let o=thing(q.x,q.y),{x,y}=q;if(o?.k==='part'){({x,y}=o);o=tiles[x+'_'+y]}const it=istDeko(o?.k)&&dekoIt(o.d);return it&&(it.sit||it.open||it.ton||it.tut)?{o,x,y,it}:null}
// Sitzplätze: wo man auf einem Möbel sitzt, gemessen von seiner Mitte (vor dem Drehen)
function sitzOrt(it,mx,my,r,px,py){const q=r*Math.PI/2,s=Math.sin(q),c=Math.cos(q),dreh=(x,z)=>[mx+x*c+z*s,my-x*s+z*c],l=SPLATZ[it.id]||(it.form==='whirlpool'?[[0,-.5,0,1],[0,.5,0,-1],[-.5,0,1,0],[.5,0,-1,0]]:it.form==='lagerfeuer'?[[-.68,0,1,0],[.68,0,-1,0]]:it.w>1?[[-.42,.04,0,1],[.42,.04,0,1]]:[[0,.04,0,1]]);
 const o=chars[3-+mode],frei=l.map(([x,z,dx,dz])=>{const[a,b]=dreh(x,z);return{x:a,y:b,dx:dx*c+dz*s,dy:-dx*s+dz*c}}).filter(z=>!(partnerDa()&&(o.room||null)===(chars[+mode].room||null)&&o.sit&&Math.hypot(o.x/T-z.x,o.y/T-z.y)<.3)).sort((a,b)=>Math.hypot(a.x-px,a.y-py)-Math.hypot(b.x-px,b.y-py));return frei[0]}
function setzen(p,it,mx,my,r){const c=chars[p],z=sitzOrt(it,mx,my,r,c.x/T,c.y/T);if(!z)return say('Hier ist gerade kein Platz frei.',1500);c.back=[c.x,c.y];c.x=z.x*T;c.y=z.y*T;c.dx=Math.round(z.dx);c.dy=Math.round(z.dy);c.sit=it.sit;sofort=1}
function aussenAct(p,q){acts[p]++;if(q.it.sit)return setzen(p,q.it,q.x+(q.o.k==='dekov'?q.it.d:q.it.w)/2,q.y+(q.o.k==='dekov'?q.it.w:q.it.d)/2,q.o.r|0);benutzen(p,q.it)}
