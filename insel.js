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
function setLand(x,y,v){const k=x+'_'+y;v?landmap[k]=v:delete landmap[k];landV++;save('land/'+k,v?{g:v}:null);landCheck()}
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
  ['Deko (Bänke, Laternen, Blumen, Zäune)',Math.min(160,(c('bench')+c('lamp')+c('flower')+c('fence'))*4),160],['Wege und Stege',Math.min(60,c('path')+c('steg')),60],['Felder',Math.min(45,c('field')*3),45],['Stempel aus Tagesaufgaben',Math.min(300,sum('got','stamp')*15),300],['Neue Gebiete',Object.keys(gebiet).length*50,150]]}
const points=()=>worth().reduce((a,q)=>a+q[1],0);
function ascend(p){const l=lvl(),n=LEVELS[l];if(!n||points()<n.p)return;const s=stats[p];s.got['st:'+(l+1)]=1;s.got.coin=(s.got.coin||0)+n.lohn;savePlayer(p);say('🎉 Eure Insel ist jetzt: '+n.n+'! +'+n.lohn+' Perlen',6000);drawPanel();bar()}
function islandMap(){const z=9,Q=REG[meineWelt()],c=el('canvas',{width:Q.x1*z,height:(Q.y1-Q.y0)*z,className:'karteninsel'}),g=c.getContext('2d');g.fillStyle='#4fb3df';g.fillRect(0,0,c.width,c.height);g.translate(0,-Q.y0*z);
 const col={grass:'#8fd45a',sand:'#f3dca0'},ob={house:'#e8574a',shop:'#35ab84',rathaus:'#9a6bd0',boutique:'#f07fa8',fabrik:'#5b6a78',hotel:'#5b8fd6',moebelhaus:'#e8803c',angler:'#2f6f9f',cafe:'#7a4a30',gaertnerei:'#c9f0e4',museum:'#f5efe0',restaurant:'#b8382f',musik:'#ff9fc0',path:'#c9b17a',field:'#9b6a45',steg:'#c98f4c',lamp:'#ffd45e'};
 for(let y=Q.y0;y<Q.y1;y++)for(let x=0;x<Q.x1;x++){const r=ground(x,y);if(r!=='water'){g.fillStyle=col[r];g.fillRect(x*z,y*z,z,z);const n=natural(x,y),t=tiles[x+'_'+y];if(n==='tree'&&!t){g.fillStyle='#3f9950';g.beginPath();g.arc(x*z+z/2,y*z+z/2,z*.42,0,7);g.fill()}}
  else for(const k in AREAS)if(!gebiet[k]&&inArea(k,x,y)&&!land(x,y)){g.fillStyle='#ffffff55';g.fillRect(x*z+1,y*z+1,z-2,z-2)}}
 for(const k in tiles){const t=tiles[k],q=ob[t.k];if(!q)continue;const[x,y]=k.split('_').map(Number),b=BIG.includes(t.k)?2:1;g.fillStyle=q;g.beginPath();g.roundRect(x*z+1,y*z+1,b*z-2,b*z-2,3);g.fill()}
 g.fillStyle='#c98f4c';for(const b of BRIDGES)if(anB(b))g.fillRect(b.x0*z,b.y0*z,(b.x1-b.x0)*z,(b.y1-b.y0)*z);
 g.textAlign='center';g.font='800 15px sans-serif';for(const k in AREAS)if(!gebiet[k]){const a=AREAS[k];g.fillStyle='#17455c';g.fillText('🔒 '+a.n,a.cx*z,(k==='ost'?a.cy:a.cy+1.5)*z+5)}
 for(const p of[1,2])if(!chars[p].room&&(p===+mode||(remote[p]&&Date.now()-remote[p].seen<4000))){g.fillStyle=chars[p].col;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(chars[p].x/T*z,chars[p].y/T*z,7,0,7);g.fill();g.stroke()}
 return c}
function ratView(p){if(meineWelt())return ratView2(p);const l=lvl(),n=LEVELS[l],w=worth(),sumP=points();
 if(tab==='karte')return[islandMap(),...Object.entries(AREAS).map(([k,a])=>row('🗺️',a.n,a.d,gebiet[k]?el('span',{className:'ok'},'✓ gehört euch'):l<a.l?el('span',{className:'zu'},'ab Stufe '+LEVELS[a.l-1].n):k==='insel'&&!gebiet.ost&&!gebiet.sued?el('span',{className:'zu'},'erst ein anderes Gebiet'):el('button',{className:'p1',onclick:()=>buy(p,a.p,s=>{s.got['area:'+k]=1;landCheck();say('🎉 '+a.n+' gehört jetzt euch!',5000)})},a.p+' ',pearl())))];
 return[personalKopf('rathaus'),el('p',{className:'info'},'Eure Insel ist ein ',el('b',{},LEVELS[l-1].n),n?'':' – die höchste Stufe!'),
  n?el('div',{className:'balken'},el('span',{style:'width:'+Math.min(100,sumP/n.p*100)+'%'}),el('b',{},sumP+' von '+n.p+' Punkten bis '+n.n)):el('p',{className:'info'},sumP+' Punkte'),
  n?row('🏅',n.n,'Schaltet '+n.f+' frei und bringt '+n.lohn+' Perlen',sumP>=n.p?el('button',{className:'p1',onclick:()=>ascend(p)},'Aufsteigen!'):el('span',{className:'zu'},'noch '+(n.p-sumP)+' Punkte')):'',
  bootZeile(),el('h3',{},'So setzen sich eure Punkte zusammen'),...w.map(([t,v,m])=>el('div',{className:'zeile'},el('span',{},t),el('b',{},v+' / '+m)))]}
// ---------- Auswahl: Gebäude und Gelände ----------
const costOf=t=>t.coin?[t.coin+' ',pearl(),' pro Feld']:[Object.entries(t.c).map(([r,n])=>n+' '+RES[r]).join('  ')];
const GEB=['house','shop','rathaus','boutique','fabrik','hotel','moebelhaus','angler','cafe','gaertnerei','museum','restaurant','musik'],GEL=['dig','fill','steg'];
const toolOf=k=>TOOLS.find(t=>t.k===k);
const BSUB={house:'Zum Einrichten und Wohnen',shop:'Wächst, je mehr ihr einkauft',rathaus:'Inselstufen, Karte und neue Gebiete',boutique:'Hüte, Brillen, Rucksäcke und mehr',fabrik:'15×15 Felder Halle für Betriebe und Förderbänder',hotel:'Gäste wohnen in Zimmern, die ihr einrichtet',museum:'Fische, Meerestiere, Fossilien, Kunst und Porträts',...Object.fromEntries(Object.entries({moebelhaus:'Alle Möbel, auch die von der Wunschliste',angler:'Köder, Ruten, Tauchflaschen und beste Fischpreise',cafe:'Hier treffen sich die Bewohner und Besuch von weit her',gaertnerei:'Pflanzen und Schmuck für draußen',restaurant:'Kocht aus euren Vorräten für die Bewohner',musik:'Instrumente, Lieder und Konzerte mit Tanz'}))};
const GSUB={dig:'Grabt Teiche, Buchten und Flüsse',fill:'Macht Wasser zu Land',steg:'Holzsteg über das Wasser'};

// ---------- Kleidung: gehört euch beiden, jeder kann alles tragen ----------
const CLOTHES=[
 ['t','stroh','Strohhut',120],['t','muetze','Bommelmütze',100],['t','kappe','Kappe',90],['t','fischer','Anglerhut',140],['t','blume','Haarblume',60],['t','schleife','Schleife',60],['t','hase','Hasenohren',220,3],['t','krone','Krone',2500,4],
 ['t','holzm','Holzfällermütze',1,1,'holz'],['t','helm','Steinmetzhelm',1,1,'stein'],['t','blatt','Gärtnermütze',1,1,'garten'],['t','braum','Braumeisterkappe',1,1,'brau'],
 ['g','rund','Runde Brille',80],['g','sonne','Sonnenbrille',110],['g','rosa','Rosa Brille',140],
 ['b','ruck','Rucksack',160],['b','korb','Obstkorb',200],['b','panzer','Schildkrötenpanzer',350,3],['b','fluegel','Feenflügel',900,4],
 ['o',0,'Pulli',0],['o',1,'Kleid',0],['o',2,'Latzhose',0],['o',3,'Ringelshirt',120],['o',4,'Regenmantel',240]].map(a=>({s:a[0],id:a[1],n:a[2],p:a[3],l:a[4]||1,job:a[5]}));
const SLOT={t:'Kopf',g:'Brille',b:'Rücken',o:'Kleidung'};
const cloth=(s,id)=>CLOTHES.find(c=>c.s===s&&c.id===id);
const ownsC=c=>!c.p||sum('got','k:'+c.s+c.id)>0;
const cleanLook=l=>({h:l.h,c:l.c,s:l.s,o:cloth('o',l.o)?l.o:0,...Object.fromEntries(['t','g','b'].filter(s=>cloth(s,l[s])).map(s=>[s,l[s]]))});
function wear(patch,col){const p=+mode,l=cleanLook({...chars[p].look,...patch});chars[p].look=l;stats[p].look=l;if(col){chars[p].col=col;stats[p].col=col}savePlayer(p);
 try{localStorage.setItem('insel-ich',JSON.stringify({name:chars[p].name,col:chars[p].col,look:l}))}catch(e){}drawPanel()}
function clothView(p){const shop=panel==='mode',l=chars[p].look,q=3-p;
 const big=el('img',{className:'spiegel',src:window.figurBild?.(l,chars[p].col)||'',alt:'Deine Figur'});
 let right;
 if(tab==='stil'){const colIn=(v,fn)=>el('input',{type:'color',value:v,onchange:e=>fn(e.target.value)});
  right=[el('h3',{},'Frisur'),el('div',{className:'reihe'},['Kurz','Bob','Zöpfe','Dutt','Lang'].map((n,i)=>el('button',{className:l.h===i?'p1':'',onclick:()=>wear({h:i})},n))),
   el('h3',{},'Farben'),el('div',{className:'reihe farben'},el('label',{},'Kleidung ',colIn(chars[p].col,v=>wear({},v))),el('label',{},'Haare ',colIn(l.c,v=>wear({c:v}))),el('label',{},'Haut ',colIn(l.s,v=>wear({s:v})))),
   el('h3',{},'Partnerlook'),el('button',{onclick(){const o=chars[q].look;wear({o:o.o||0,t:o.t,g:o.g,b:o.b},chars[q].col);say('Partnerlook!',1500)}},'💞 Anziehen wie '+chars[q].name)]}
 else{const list=CLOTHES.filter(c=>c.s===tab&&(shop&&!c.job||ownsC(c)));
  right=[tab!=='o'&&l[tab]?el('button',{onclick:()=>wear({[tab]:null})},'Ablegen'):'',!list.length?el('p',{className:'info'},'Noch nichts im Schrank. Im Kleiderladen gibt es Neues!'):'',
   el('div',{className:'lex kleider'},list.map(c=>{const on=tab==='o'?(l.o||0)===c.id:l[tab]===c.id,own=ownsC(c),src=window.figurBild?.(cleanLook({...l,[tab]:c.id}),chars[p].col,tab);
    return el('div',{className:'karte'+(on?' r4':own?' r2':'')},src?el('img',{src,className:'mb',alt:''}):'',el('b',{},c.n),on?el('span',{className:'ok'},'✓ an'):own?el('button',{className:'p1',onclick:()=>wear({[tab]:c.id})},'Anziehen'):lvl()<c.l?el('span',{className:'zu'},'ab '+LEVELS[c.l-1].n):el('button',{className:'p1',onclick:()=>buy(p,modePreis(c.p),s=>{s.got['k:'+c.s+c.id]=1;wear({[tab]:c.id})})},modePreis(c.p)+' ',pearl()))}))]}
 return[shop?personalKopf('boutique'):'',el('div',{className:'garderobe'},big,el('div',{className:'schrank'},right))]}
Object.assign(TITLE,{rat:'🏛️ Rathaus',mode:'👗 Kleiderladen',gard:'👕 Garderobe'});
const CTABS=[...Object.entries(SLOT)];
