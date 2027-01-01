// Inselstufen, neue Gebiete, Gelände formen, Kleidung. Wird vor dem Hauptskript geladen.
// ---------- Gebiete und Gelände ----------
const AREAS={
 ost:{n:'Kirschblütenufer',d:'Rosa Kirschbäume und viel Platz im Osten',cx:51,cy:14,rx:8,ry:6.5,p:1200,l:2},
 sued:{n:'Palmenstrand',d:'Warmer Sand und Palmen im Süden',cx:18,cy:38.5,rx:9,ry:5.5,p:2800,l:3},
 insel:{n:'Kleine Nebeninsel',d:'Euer Rückzugsort im Südosten, verbunden mit dem Kirschblütenufer und dem Palmenstrand',cx:45,cy:35.5,rx:6.5,ry:4.6,p:5000,l:4}};
let gebiet={},landmap={},landV=0; // freigeschaltet · umgeformte Felder ('w' Wasser, 'l' Land)
const inArea=(k,x,y)=>{const a=AREAS[k],dx=(x+.5-a.cx)/a.rx,dy=(y+.5-a.cy)/a.ry;return dx*dx+dy*dy+(rnd(x,y)-.5)*.12<1};
const baseLand=(x,y)=>{const dx=(x-19)/16,dy=(y-14)/11.2;return dx*dx+dy*dy+(rnd(x,y)-.5)*.12<1};
function land(x,y){if(baseLand(x,y)||gross(x,y))return true;for(const k in gebiet)if(inArea(k,x,y))return true;return false}
const zone=(x,y)=>baseLand(x,y)||y>=48?'':Object.keys(gebiet).find(k=>inArea(k,x,y))||'';
const sea=(x,y)=>!land(x,y)&&landmap[x+'_'+y]!=='l';
const solid=(x,y)=>{const o=landmap[x+'_'+y];return o?o==='l':land(x,y)&&!(baseLand(x,y)&&pond(x,y))&&!(y>=48&&seen2(x,y))};
const groundAt=(x,y)=>!solid(x,y)?'water':sea(x+1,y)||sea(x-1,y)||sea(x,y+1)||sea(x,y-1)?'sand':'grass';
function landCheck(){const s=Object.keys(AREAS).filter(k=>sum('got','area:'+k)>0).join()+'|'+landV;if(s===landCheck.s)return;landCheck.s=s;landCheck.v=(landCheck.v||0)+1;
 gebiet={};for(const k in AREAS)if(sum('got','area:'+k)>0)gebiet[k]=1;
 for(let i=0;i<W*H;i++)GR[i]=groundAt(i%W,Math.floor(i/W));for(let i=0;i<W*H;i++)NT[i]=naturalAt(i%W,Math.floor(i/W))}
function setLand(x,y,v){const k=x+'_'+y;v?landmap[k]=v:delete landmap[k];landV++;if(v==='w'&&bodenmap[k]){delete bodenmap[k];bodenV++}save('land/'+k,landDoc(k));landCheck()}
const undo=[];
function shape(p,k,x,y){const id=x+'_'+y,o=thing(x,y),gr=ground(x,y),cost=TOOLS.find(t=>t.k===k).coin;
 if(lvl()<2)return say('Das Gelände formt ihr ab der Stufe „Dorf“.');
 if(x<2||x>regVon(y).x1-3||y<regVon(y).y0+2||y>regVon(y).y1-3||bridgeSite(x+.5,y+.5))return say('Hier lässt sich nichts verändern.');
 if(o&&o.k!=='stump')return say('Räumt das Feld zuerst frei.');
 if(k==='dig'&&gr==='water')return say('Hier ist schon Wasser.');
 if(k==='fill'){if(gr!=='water')return say('Hier ist schon Land.');if(![[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>ground(x+a,y+b)!=='water'))return say('Neues Land muss an Land grenzen.')}
 if(coins()<cost)return say('Dafür habt ihr noch nicht genug Perlen.');
 const prev=landmap[id]||null,s=stats[p];undo.push({x,y,prev,cost});if(undo.length>60)undo.shift();
 s.spent.coin=(s.spent.coin||0)+cost;setLand(x,y,k==='dig'?(prev==='l'?null:'w'):(prev==='w'?null:'l'));bump(p,'build',1);savePlayer(p)}
function undoLand(p){const u=undo.pop();if(!u)return;if(tiles[u.x+'_'+u.y]&&tiles[u.x+'_'+u.y].k!=='cut'){undo.push(u);return say('Auf dem Feld steht inzwischen etwas.')}
 setLand(u.x,u.y,u.prev);stats[p].got.coin=(stats[p].got.coin||0)+u.cost;savePlayer(p);say('Rückgängig: +'+u.cost+' Perlen',1300);drawPanel()}

// ---------- Rathaus und Inselstufen ----------
const LEVELS=[{n:'Lager',p:0},{n:'Dorf',p:220,lohn:300,f:'Gelände formen und das Kirschblütenufer'},{n:'Kleinstadt',p:500,lohn:800,f:'den Palmenstrand und neue Kleidung'},{n:'Inselstadt',p:900,lohn:2000,f:'die Nebeninsel, Krone und Feenflügel'}];
const lvl=()=>1+[2,3,4].filter(k=>sum('got','st:'+k)>0).length;
function worth(){const n={};for(const k in tiles){if(weltY(+k.slice(k.indexOf('_')+1)))continue;const t=tiles[k].k;n[t]=(n[t]||0)+1}const c=k=>n[k]||0;
 return[['Häuser',Math.min(6,c('house'))*40,240],['Laden, Rathaus, Kleiderladen, Fabrik, Hotel',Math.min(5,c('shop')+c('rathaus')+c('boutique')+c('fabrik')+c('hotel'))*40,200],['Wohnlichkeit',Math.min(300,Math.round(Object.keys(rooms).filter(h=>tiles[h]?.k==='house'&&!festRoom(h)&&!weltY(+h.split('_')[1])).reduce((a,h)=>a+score(h),0)/5)),300],['Entdeckte Fische',known()*10,FISH.length*10],
  ['Deko (Bänke, Laternen, Blumen, Zäune)',Math.min(160,(c('bench')+c('lamp')+c('flower')+c('fence')+c('deko')+c('dekob')+c('dekov')+c('dekog'))*4),160],['Wege und Stege',Math.min(60,c('path')+c('steg')+bodenZahl(0)),60],['Felder',Math.min(45,c('field')*3),45],['Stempel aus Tagesaufgaben',Math.min(300,sum('got','stamp')*15),300],['Neue Gebiete',Object.keys(gebiet).length*50,150]]}
const points=()=>worth().reduce((a,q)=>a+q[1],0);
function ascend(p){const l=lvl(),n=LEVELS[l];if(!n||points()<n.p)return;const s=stats[p];s.got['st:'+(l+1)]=1;s.got.coin=(s.got.coin||0)+n.lohn;savePlayer(p);say('🎉 Eure Insel ist jetzt: '+n.n+'! +'+n.lohn+' Perlen',6000);drawPanel();bar()}
const islandMap=()=>grosseKarte();
function ratView(p){if(meineWelt())return ratView2(p);const l=lvl(),n=LEVELS[l],w=worth(),sumP=points();
 if(tab==='karte')return[islandMap(),...Object.entries(AREAS).map(([k,a])=>row('🗺️',a.n,a.d,gebiet[k]?el('span',{className:'ok'},'✓ gehört euch'):l<a.l?el('span',{className:'zu'},'ab Stufe '+LEVELS[a.l-1].n):k==='insel'&&!gebiet.ost&&!gebiet.sued?el('span',{className:'zu'},'erst ein anderes Gebiet'):el('button',{className:'p1',onclick:()=>buy(p,a.p,s=>{s.got['area:'+k]=1;landCheck();say('🎉 '+a.n+' gehört jetzt euch!',5000)})},a.p+' ',pearl())))];
 return[personalKopf('rathaus'),el('p',{className:'info'},'Eure Insel ist ein ',el('b',{},LEVELS[l-1].n),n?'':' – die höchste Stufe!'),
  n?el('div',{className:'balken'},el('span',{style:'width:'+Math.min(100,sumP/n.p*100)+'%'}),el('b',{},sumP+' von '+n.p+' Punkten bis '+n.n)):el('p',{className:'info'},sumP+' Punkte'),
  n?row('🏅',n.n,'Schaltet '+n.f+' frei und bringt '+n.lohn+' Perlen',sumP>=n.p?el('button',{className:'p1',onclick:()=>ascend(p)},'Aufsteigen!'):el('span',{className:'zu'},'noch '+(n.p-sumP)+' Punkte')):'',
  bootZeile(),el('h3',{},'So setzen sich eure Punkte zusammen'),...w.map(([t,v,m])=>el('div',{className:'zeile'},el('span',{},t),el('b',{},v+' / '+m)))]}
// ---------- Auswahl: Gebäude und Gelände ----------
const costOf=t=>t.coin?[t.coin+' ',pearl(),' pro Feld']:[Object.entries(t.c).map(([r,n])=>n+' '+RES[r]).join('  ')];
const GEB=['house','shop','rathaus','boutique','fabrik','hotel','moebelhaus','angler','cafe','gaertnerei','museumg','kunsth','forscher','restaurant','musik'],GEL=['dig','fill','steg'];
const toolOf=k=>TOOLS.find(t=>t.k===(k==='museum'?'museumg':k));
const BSUB={house:'Zum Einrichten und Wohnen',shop:'Wächst, je mehr ihr einkauft',rathaus:'Inselstufen, Karte und neue Gebiete',boutique:'Hüte, Brillen, Rucksäcke und mehr',fabrik:'15×15 Felder Halle für Betriebe und Förderbänder',hotel:'Gäste wohnen in Zimmern, die ihr einrichtet',museumg:'Drei Abteilungen: Fische, Archäologie und Kunst. Braucht 4×4 Felder',...Object.fromEntries(Object.entries({moebelhaus:'Alle Möbel, auch die von der Wunschliste',angler:'Köder, Ruten, Tauchflaschen und beste Fischpreise',cafe:'Hier treffen sich die Bewohner und Besuch von weit her',gaertnerei:'Pflanzen und Schmuck für draußen',restaurant:'Kocht aus euren Vorräten für die Bewohner',musik:'Instrumente, Lieder und Konzerte mit Tanz',kunsth:'Jeden Spieltag andere berühmte Gemälde für das Museum',forscher:'Bestimmt Funde, setzt Scherben zusammen, tauscht Doppelte'}))};
const GSUB={dig:'Grabt Teiche, Buchten und Flüsse',fill:'Macht Wasser zu Land',steg:'Holzsteg über das Wasser'};

// ---------- Kleidung: gehört euch beiden, jeder kann alles tragen ----------
const CLOTHES=[
 ['t','stroh','Strohhut',120],['t','muetze','Bommelmütze',100],['t','kappe','Kappe',90],['t','fischer','Anglerhut',140],['t','blume','Haarblume',60],['t','schleife','Schleife',60],['t','hase','Hasenohren',220,3],['t','krone','Krone',2500,4],
 ['t','holzm','Holzfällermütze',1,1,'holz'],['t','helm','Steinmetzhelm',1,1,'stein'],['t','blatt','Gärtnermütze',1,1,'garten'],['t','braum','Braumeisterkappe',1,1,'brau'],
 ['g','rund','Runde Brille',80],['g','sonne','Sonnenbrille',110],['g','rosa','Rosa Brille',140],
 ['b','ruck','Rucksack',160],['b','korb','Obstkorb',200],['b','panzer','Schildkrötenpanzer',350,3],['b','fluegel','Feenflügel',900,4],
 ['o',0,'Pulli',0],['o',1,'Kleid',0],['o',2,'Latzhose',0],['o',3,'Ringelshirt',120],['o',4,'Regenmantel',240],
 // Alltag
 ['o',6,'T-Shirt',80],['o',7,'Kapuzenpulli',160],['o',8,'Karohemd',150],['o',9,'Jeansjacke',220],['o',10,'Strickjacke',170],
 ['l','jeans','Jeanshose',110],['l','jeansk','Kurze Jeans',90],['l','stoff','Stoffhose',90],['l','jogg','Jogginghose',100],['l','rock','Faltenrock',120],['l','jrock','Jeansrock',120],
 ['u','sneaker','Turnschuhe',80],['u','gummi','Gummistiefel',90],['u','sandale','Sandalen',70],['u','stiefel','Lederstiefel',120],['u','ballerina','Ballerinas',80],['u','hase','Hasenpantoffeln',130],
 ['t','party','Partyhut',1,1,'fest'],['t','kapuze','Kapuze',110],['t','beanie','Beanie',90],['t','barett','Baskenmütze',100],['t','kopfh','Kopfhörer',180],['t','katze','Katzenohren',160],['t','haarb','Herzspange',60],
 ['g','lese','Lesebrille',70],['g','herzb','Herzbrille',130],['g','sternb','Sternbrille',140],['g','katzb','Katzenaugenbrille',120],['g','klappe','Augenklappe',90],
 ['b','gitarre','Gitarrenkoffer',320],['b','schul','Schulranzen',150],['b','tasche','Umhängetasche',130],['b','teddy','Teddy-Rucksack',260],
 // passend zu den Stilwelten
 ...[['candy',['o',12,'Bonbonkleid',260],['l','tutu','Tutu',180],['t','lolli','Lolli-Haarreif',130],['b','lollir','Riesenlolli',240]],['pilz',['o',13,'Pilzkleid',260],['l','blatt','Blätterrock',160],['t','pilzhut','Pilzhut',180],['b','pilzr','Pilzrucksack',230]],
  ['galaxie',['o',14,'Raumanzug',320],['l','galaxie','Galaxie-Leggings',160],['u','stern','Sternenschuhe',180],['t','fuehler','Sternenfühler',140],['b','jet','Jetpack',900]],['zen',['o',15,'Kimono',300],['u','geta','Holzsandalen',110],['t','nadel','Blütenhaarnadel',120],['b','schirm','Papierschirm',240]],
  ['royal',['o',16,'Königsrobe',800],['l','pluder','Pluderhose',200],['t','diadem','Diadem',900],['g','monokel','Monokel',160],['b','umhang','Königsumhang',700]],['neon',['o',17,'Neon-Trainingsjacke',240],['l','neon','Neon-Leggings',140],['u','roller','Rollschuhe',220],['t','stirn','Schweißband',70],['g','neonb','Neonbrille',150],['b','rekorder','Kassettenrekorder',280]],
  ['beach',['o',11,'Hawaiihemd',180],['t','strohb','Strandhut',140],['b','surf','Surfbrett',300]],['dampf',['o',18,'Steampunk-Weste',280],['t','zylinder','Zahnrad-Zylinder',240],['g','zahnb','Schutzbrille',180],['b','dampfr','Dampfrucksack',380]],
  ['feen',['o',19,'Feenkleid',280],['t','kranz','Blumenkranz',130],['g','blumeb','Blumenbrille',130],['b','falterf','Schmetterlingsflügel',600]],['winter',['o',20,'Winterparka',260],['u','fell','Fellstiefel',140],['t','ohrw','Ohrenschützer',110],['g','skib','Skibrille',160],['b','schlitten','Schlitten',260]],
  ['meer',['o',21,'Matrosenkleid',240],['t','koralle','Korallenkrone',190],['b','muschelr','Muschelrucksack',240]],['land',['o',22,'Schürzenkleid',240],['l','karo','Karohose',120],['t','tuch','Kopftuch',90],['b','picknick','Picknickkorb',180]],
  ['gothic',['o',23,'Gothic-Kleid',300],['l','niete','Nietenhose',180],['u','plateau','Plateaustiefel',160],['t','fleder','Fledermaus-Haarreif',140],['b','flederf','Fledermausflügel',650]],['himmel',['o',24,'Wolkenpulli',240],['t','schein','Heiligenschein',260],['b','engel','Wolkenflügel',800]],['dino',['o',25,'Dino-Einteiler',300],['u','tatzen','Dinotatzen',160],['t','dinok','Dino-Kapuze',240],['b','dinos','Dinoschwanz',260]]].flatMap(([s,...l])=>l.map(a=>[...a,1,null,s]))].map(a=>({s:a[0],id:a[1],n:a[2],p:a[3],l:a[4]||1,job:a[5],st:a[6]}));
const SLOT={o:'Oberteile',l:'Hosen',u:'Schuhe',t:'Kopf',g:'Brillen',b:'Rücken'},ZUS=['t','g','b','l','u'];
const cloth=(s,id)=>CLOTHES.find(c=>c.s===s&&c.id===id);
const ownsC=c=>!c.p||sum('got','k:'+c.s+c.id)>0;
// Eigene Farben für Hut, Hose, Schuhe und Oberteile mit fester Farbe: tc, lc, uc, oc im Aussehen (die übrigen Oberteile nehmen col). Fehlt der Wert, gilt die Farbe des Stücks.
const FARBFELD={t:['tc','Kopf'],l:['lc','Hose'],u:['uc','Schuhe'],o:['oc','Oberteil']},istFarbe=v=>/^#[0-9a-f]{6}$/i.test(v||''),eigenFarben=l=>Object.fromEntries(['tc','lc','uc','oc'].filter(k=>istFarbe(l?.[k])).map(k=>[k,l[k]]));
const hexHsl=x=>{const[r,g,b]=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;return[Math.round((!d?0:M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4)*60),Math.round(100*(d?d/(1-Math.abs(2*l-1)):0)),Math.round(l*100)]};
const hslHex=(h,s,l)=>{s/=100;l/=100;const a=s*Math.min(l,1-l);return'#'+[0,8,4].map(n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}).join('')};
// drei Regler für ein Kleidungsstück; beim Ziehen ändert sich nur das große Bild, gespeichert wird beim Loslassen
function farbRegler(p,s,bild){const k=FARBFELD[s][0],l=chars[p].look,fest=window.kleidFarbe?.(l,chars[p].col)?.[s],frei=s==='o'&&!fest,jetzt=frei?chars[p].col:l[k]||fest||'#c98f4c',w=hexHsl(jetzt),feld=el('span',{className:'farbprobe'}),regler=[];let los=0;
 const zeig=()=>{const[h,sa,he]=w,f=hslHex(...w);feld.style.background=f;const B=['linear-gradient(90deg,'+[0,60,120,180,240,300,360].map(q=>hslHex(q,Math.max(45,sa),55)).join()+')',`linear-gradient(90deg,${hslHex(h,0,he)},${hslHex(h,100,he)})`,`linear-gradient(90deg,${hslHex(h,sa,12)},${hslHex(h,sa,50)},${hslHex(h,sa,95)})`];regler.forEach((r,i)=>r.style.setProperty('--bahn',B[i]));return f};
 const zeilen=[['Farbton',355],['Kräftigkeit',100],['Helligkeit',95]].map(([n,max],i)=>{const r=el('input',{type:'range',className:'farbzug',min:i===2?12:0,max,step:i?1:5,value:w[i],ariaLabel:n,onpointerdown(){groesse.zieht=1},onpointerup(){groesse.zieht=0},onpointercancel(){groesse.zieht=0},oninput(){w[i]=+r.value;const f=zeig();if(!los)los=requestAnimationFrame(()=>{los=0;if(bild.isConnected)bild.src=window.figurProbe?.(cleanLook({...chars[p].look,...(frei?{}:{[k]:hslHex(...w)})}),frei?hslHex(...w):chars[p].col)||bild.src})},onchange(){groesse.zieht=0;const f=zeig();frei?wear({},f):wear({[k]:f})}});r.dataset.schritt=i?6:15;regler.push(r);return el('label',{className:'farbzeile'},el('span',{},n),r)});zeig();
 return el('div',{className:'farbkasten'},el('div',{className:'reihe'},feld,el('b',{},'Farbe'),frei?'':l[k]?el('button',{onclick:()=>wear({[k]:null})},'Originalfarbe'):el('small',{},'Originalfarbe')),...zeilen)}
const cleanLook=l=>({...eigenFarben(l),h:l.h,c:l.c,s:l.s,o:cloth('o',l.o)?l.o:0,...Object.fromEntries(ZUS.filter(s=>cloth(s,l[s])).map(s=>[s,l[s]]))});
function wear(patch,col){const p=+mode,l=cleanLook({...chars[p].look,...patch});chars[p].look=l;stats[p].look=l;if(col){chars[p].col=col;stats[p].col=col}savePlayer(p);
 try{localStorage.setItem('insel-ich',JSON.stringify({name:chars[p].name,col:chars[p].col,look:l}))}catch(e){}drawPanel()}
let kStil='alle';
function kleidBild(look,col,s){const f=()=>window.figurBild?.(look,col,s);f.fertig=()=>window.figurBild?.fertig?.(look,col,s);return bildSpaeter('','mb',f)}
function clothView(p){const shop=panel==='mode',l=chars[p].look,q=3-p;
 const big=el('img',{className:'spiegel',src:window.figurBild?.(l,chars[p].col)||'',alt:'Deine Figur'});
 let right;
 if(tab==='stil'){const colIn=(v,fn)=>el('input',{type:'color',value:v,onchange:e=>fn(e.target.value)});
  right=[el('h3',{},'Frisur'),el('div',{className:'reihe'},['Kurz','Bob','Zöpfe','Dutt','Lang'].map((n,i)=>el('button',{className:l.h===i?'p1':'',onclick:()=>wear({h:i})},n))),
   ...(()=>{const feld=(n,v,fn)=>el('label',{},n+' ',colIn(v,fn)),stueck=s=>{const[k,n]=FARBFELD[s];return feld(n,l[k]||window.kleidFarbe?.(l,chars[p].col)?.[s]||'#8a4f2e',v=>wear({[k]:v}))};return[
    el('h3',{},'Farben: Charakter'),el('div',{className:'reihe farben'},feld('Haare',l.c,v=>wear({c:v})),feld('Haut',l.s,v=>wear({s:v}))),
    el('h3',{},'Farben: Kleidung'),el('div',{className:'reihe farben'},l.t?stueck('t'):'',window.kleidFarbe?.(l,chars[p].col)?.o?stueck('o'):feld('Oberteil',chars[p].col,v=>wear({},v)),stueck('l'),stueck('u'))]})(),
   el('h3',{},'Partnerlook'),el('button',{onclick(){const o=chars[q].look;wear({o:o.o||0,...Object.fromEntries([...ZUS,'tc','lc','uc','oc'].map(k=>[k,o[k]]))},chars[q].col);say('Partnerlook!',1500)}},'💞 Anziehen wie '+chars[q].name)]}
 else{const list=CLOTHES.filter(c=>c.s===tab&&(shop&&!c.job||ownsC(c))&&(kStil==='alle'||(c.st||'')===kStil));
  right=[el('div',{className:'reihe'},el('select',{ariaLabel:'Stil',onchange:e=>{e.target.blur();kStil=e.target.value;drawPanel()}},...[['alle','Alle Stile'],['','Alltag'],...Object.entries(STILW).map(([k,v])=>[k,v[2]+' '+v[0]])].map(([v,n])=>el('option',{value:v,selected:v===kStil},n)))),tab==='l'&&[1,4,12,13,15,16,19,20,21,22,23].includes(l.o)?el('p',{className:'info'},'Unter Kleidern und langen Mänteln sieht man Hosen nur am Bein, Röcke gar nicht.'):'',tab!=='o'&&l[tab]?el('button',{onclick:()=>wear({[tab]:null})},'Ablegen'):'',FARBFELD[tab]&&(tab!=='t'||l.t)?farbRegler(p,tab,big):'',!list.length?el('p',{className:'info'},shop?'In diesem Stil gibt es hier nichts.':'Noch nichts im Schrank. Im Kleiderladen gibt es Neues!'):'',
   el('div',{className:'lex kleider'},list.map(c=>{const on=tab==='o'?(l.o||0)===c.id:l[tab]===c.id,own=ownsC(c);
    return el('div',{className:'karte'+(on?' r4':own?' r2':'')},kleidBild(cleanLook({...l,[tab]:c.id}),chars[p].col,tab),el('b',{},c.n),c.st?el('small',{},STILW[c.st][2]+' '+STILW[c.st][0]):'',on?el('span',{className:'ok'},'✓ an'):own?el('button',{className:'p1',onclick:()=>wear({[tab]:c.id})},'Anziehen'):lvl()<c.l?el('span',{className:'zu'},'ab '+LEVELS[c.l-1].n):el('button',{className:'p1',onclick:()=>buy(p,modePreis(c.p),s=>{s.got['k:'+c.s+c.id]=1;wear({[tab]:c.id})})},modePreis(c.p)+' ',pearl()))}))]}
 return[shop?personalKopf('boutique'):'',shop?row('👠','Modenschau','Motto, 90 Sekunden Umkleide, Laufsteg und Jury. Zu zweit oder allein.',el('button',{className:'p1',onclick:()=>openPanel('spiel','schau')},'Mitmachen')):'',el('div',{className:'garderobe'},big,el('div',{className:'schrank'},right))]}
Object.assign(TITLE,{rat:'🏛️ Rathaus',mode:'👗 Kleiderladen',gard:'👕 Garderobe'});
const CTABS=[...Object.entries(SLOT)];
