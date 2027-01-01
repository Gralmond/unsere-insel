// Garten: Gemüse in vielen Sorten, Gießen, Blumen zum Züchten. Nichts verwelkt, Gegossenes wächst doppelt so schnell. Wird vor dem Hauptskript geladen.
// ---------- Sorten ---------- n Name, i Zeichen, d Minuten, e Ertrag, p Preis, ab nötige Ernten, c Beeren fürs Anpflanzen
const GEMUESE={veg:{n:'Möhre',m:'Möhren',i:'🥕',d:1,e:2,p:8,ab:0,c:1},g_radi:{n:'Radieschen',i:'🔴',d:2,e:3,p:9,ab:0,c:1},g_salat:{n:'Salat',i:'🥬',d:4,e:2,p:22,ab:10,c:1},g_weizen:{n:'Weizen',i:'🌾',d:6,e:4,p:15,ab:25,c:1},g_tomate:{n:'Tomate',m:'Tomaten',i:'🍅',d:10,e:4,p:23,ab:45,c:2},
 g_erdbeere:{n:'Erdbeere',m:'Erdbeeren',i:'🍓',d:12,e:5,p:21,ab:70,c:2},g_kohl:{n:'Rotkohl',i:'🟣',d:15,e:2,p:62,ab:100,c:2},g_mais:{n:'Mais',i:'🌽',d:20,e:4,p:40,ab:140,c:3},g_aubergine:{n:'Aubergine',m:'Auberginen',i:'🍆',d:25,e:4,p:48,ab:190,c:3},g_kuerbis:{n:'Kürbis',m:'Kürbisse',i:'🎃',d:45,e:1,p:300,ab:250,c:4},g_melone:{n:'Wassermelone',m:'Wassermelonen',i:'🍉',d:60,e:1,p:390,ab:320,c:5}};
const BLUMEN={rose:{n:'Rose',i:'🌹',ab:0,p:16},tulpe:{n:'Tulpe',i:'🌷',ab:0,p:14},gerbera:{n:'Gerbera',i:'🌼',ab:40,p:18},lilie:{n:'Lilie',i:'🌸',ab:90,p:20},glocke:{n:'Glockenblume',i:'🪻',ab:160,p:22}};
const BFARBE=[['weiß','#fffaf0',1],['rot','#e23b4a',1],['gelb','#ffd23f',1],['rosa','#ff9cc0',2],['orange','#ff8f3a',2],['blau','#5b8ff0',4],['lila','#a06ae0',5],['schwarz','#43364f',7],['gold','#f0b429',12]];
// Kreuzungen: zwei Farben nebeneinander → neue Farbe, mit Chance je Ernte
const KREUZ=[[0,1,3,.4],[1,2,4,.4],[0,0,5,.2],[3,5,6,.35],[1,5,6,.35],[1,1,7,.15],[2,7,8,.2],[4,7,8,.2]];
const blId=(a,f)=>'bl_'+a+f,blTeil=s=>{const m=/^bl_([a-z]+)(\d)$/.exec(s||'');return m&&BLUMEN[m[1]]&&BFARBE[m[2]]?{a:m[1],f:+m[2],A:BLUMEN[m[1]],F:BFARBE[m[2]]}:null};
const BLISTE2=Object.keys(BLUMEN).flatMap(a=>BFARBE.map((_,f)=>blId(a,f)));
const sorte=s=>{const b=blTeil(s);return b?{n:b.A.n+' ('+b.F[0]+')',i:b.A.i,d:5,e:2,p:b.A.p*b.F[2],c:2,bl:b}:GEMUESE[s]||GEMUESE.veg};
const saat=t=>blTeil(t?.s)||GEMUESE[t?.s]?t.s:'veg';
for(const k in GEMUESE)if(k!=='veg')GOODS.push([k,GEMUESE[k].n,GEMUESE[k].p]);for(const k of BLISTE2)GOODS.push([k,sorte(k).n,sorte(k).p]);
// Bilder für Ware und Beet, gezeichnet in world.js
const blumBild=k=>bildSpaeter('bluete_'+k.slice(3),'mb bluete',window.beetBild),beetBildE=k=>bildSpaeter('field_'+k+'~3','mb',window.beetBild);
const warenBild=k=>blTeil(k)?blumBild(k):k==='g_radi'||k==='g_kohl'?beetBildE(k):RES[k];
function gartenInit(){for(const k in GEMUESE)RES[k]=GEMUESE[k].i;for(const k of BLISTE2)RES[k]=sorte(k).i}
// ---------- Freischalten ----------
const gartenZahl=()=>sum('got','ern')+Math.min(200,Math.floor(sum('got','veg')/4));
const farbBits=a=>(stats[1].got['zu:'+a]|stats[2].got['zu:'+a]|0)|7,farbDa=(a,f)=>!!(farbBits(a)>>f&1),farbZahl=a=>BFARBE.filter((_,f)=>farbDa(a,f)).length,zuchtZahl=()=>Object.keys(BLUMEN).reduce((n,a)=>n+farbZahl(a),0),ZUCHTMAX=Object.keys(BLUMEN).length*BFARBE.length;
const sorteFrei=s=>{const b=blTeil(s);return b?gartenZahl()>=b.A.ab&&farbDa(b.a,b.f):gartenZahl()>=GEMUESE[s].ab};
let saatW='veg';
// ---------- Wachsen ---------- t gepflanzt, g gegossen. Neben einem Rasensprenger ist das Beet immer feucht
STADT.sprenger={id:'sprenger',n:'Rasensprenger',kn:'Rasensprenger',w:1,d:1,p:1200,kat:'platz',st:1,aussen:1,form:'sprenger'};
const sprM={v:-1,s:new Set(),l:[]};function sprenger(){if(sprM.v!==tilesV){sprM.v=tilesV;sprM.s.clear();sprM.l.length=0;for(const h in tiles)if(tiles[h].d==='sprenger'){const[x,y]=h.split('_').map(Number);sprM.l.push([x,y]);for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)sprM.s.add((x+a)+'_'+(y+b))}}return sprM}
const nassSeit=(t,x,y)=>sprenger().s.has(x+'_'+y)?t.t:t.g>=t.t?t.g:0;
function wuchs(t,x,y){const now=Date.now(),D=sorte(saat(t)).d*6e4,n=nassSeit(t,x,y);return Math.max(0,(now-t.t)+(n?Math.max(0,now-n):0))/D}
const reif=(t,x,y)=>wuchs(t,x,y)>=1,restMs=(t,x,y)=>Math.max(0,(1-wuchs(t,x,y))*sorte(saat(t)).d*6e4/(nassSeit(t,x,y)?2:1));
const restZeit=ms=>ms>=6e4?Math.ceil(ms/6e4)+' min':Math.ceil(ms/1000)+' s',beetForm=(t,x,y)=>{const w=Math.min(3,Math.floor(wuchs(t,x,y)*3));return'field_'+saat(t)+'~'+w+(w<3&&nassSeit(t,x,y)?'w':'')};
const regnet=()=>wetterK('regen')>.5,neuBeet=(s,x)=>{const n=Date.now();return{k:'field',t:n,...(s!=='veg'?{s}:{}),...(regnet()?{g:n}:{}),...x}};
// ---------- Gießen ----------
const KANNEN=[['Kleine Gießkanne',1,0],['Kupferkanne',2,1500],['Goldene Gießkanne',3,7500]],kanne=()=>Math.min(2,Math.max(stats[1].got.kanne|0,stats[2].got.kanne|0));
const tropfen=[];
function giessen(p,x,y){const r=KANNEN[kanne()][1],n=Date.now();let z=0;for(let a=x-r;a<=x+r;a++)for(let b=y-r;b<=y+r;b++){const t=tiles[a+'_'+b];if(t?.k!=='field'||reif(t,a,b)||nassSeit(t,a,b))continue;setTile(a,b,{...t,g:n});tropfen.push({x:a+.5,z:b+.5,t:performance.now()/1000+Math.hypot(a-x,b-y)*.08});z++}
 if(z){while(tropfen.length>60)tropfen.shift();klangSpiel('platsch')}return z}
const kannenReihe=p=>{const k=kanne(),n=KANNEN[k+1];return row('🚿',KANNEN[k][0]+(n?'':' · beste Kanne'),'Gießt '+(KANNEN[k][1]*2+1)+' × '+(KANNEN[k][1]*2+1)+' Beete auf einmal'+(n?'. Die nächste, „'+n[0]+'“, schafft '+(n[1]*2+1)+' × '+(n[1]*2+1):'')+'. Gehört euch beiden.',n?el('button',{className:'p1',disabled:coins()<n[2],onclick:()=>buy(p,n[2],s=>{s.got.kanne=k+1;say('🚿 '+n[0]+' gekauft!',2500)})},n[2].toLocaleString('de-DE')+' ',pearl()):el('span',{className:'ok'},'✓'))};
// ---------- Ernten ----------
function ernten(p,x,y,leise){const t=tiles[x+'_'+y],s=saat(t),S=sorte(s),nass=!!nassSeit(t,x,y),pracht=nass&&Math.random()<.08;let n=S.e+(S.bl?0:Math.ceil(handPlus(p,'veg')*S.e/4));if(pracht)n*=2;
 const st=stats[p];st.got.ern=(st.got.ern||0)+1;let neu=s,text='';
 if(S.bl){const f=zucht(p,x,y,S.bl);if(f!=null){neu=blId(S.bl.a,f);text='neu'}}
 st.got[s]=(st.got[s]||0)+n;jobHand(p,'veg');bump(p,'veg',S.bl?1:Math.min(n,2));neuesPrivat(p,s,n);savePlayer(p);setTile(x,y,neuBeet(neu));
 if(text)return n;if(pracht&&!leise){klangSpiel('sieg');say('🌟 Prachternte! +'+n+' '+(S.m||S.n),2500)}else if(!leise)say('+'+n+' '+S.i+(S.bl?' '+S.n:''),1300);return n}
// Züchten: steht nebenan dieselbe Art und blüht, kann eine neue Farbe entstehen
function zucht(p,x,y,b){const L=[];for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=tiles[(x+u)+'_'+(y+v)],q=t?.k==='field'&&blTeil(t.s);if(!q||q.a!==b.a||wuchs(t,x+u,y+v)<.66)continue;for(const[c,d,z,w]of KREUZ)if((c===b.f&&d===q.f||d===b.f&&c===q.f)&&!farbDa(b.a,z))L.push([z,w])}
 for(const[z,w]of L)if(Math.random()<w){const s=stats[p];s.got['zu:'+b.a]=(s.got['zu:'+b.a]|0)|1<<z;const n=farbZahl(b.a);let l=150*BFARBE[z][2];if(n===BFARBE.length)l+=5000;s.got.coin=(s.got.coin||0)+l;klangSpiel('sieg');
   say('🌸 Neue Züchtung: '+b.A.n+' in '+BFARBE[z][0]+'! +'+l+' Perlen'+(n===BFARBE.length?' · Alle Farben der '+b.A.n+' gefunden!':'')+' Sie wächst gleich hier.',7000);return z}return null}
function beetAct(p,x,y,o){if(reif(o,x,y))return ernten(p,x,y);const S=sorte(saat(o));if(nassSeit(o,x,y))return say(S.i+' '+S.n+': noch '+restZeit(restMs(o,x,y))+(sprenger().s.has(x+'_'+y)?' · der Sprenger gießt':' · gegossen'),1600);const z=giessen(p,x,y);if(z)say('💧 '+(z>1?z+' Beete gegossen':'Gegossen')+'. Wächst jetzt doppelt so schnell!',1800)}
const beetHint=(o,x,y)=>{const S=sorte(saat(o));return reif(o,x,y)?'E: '+(S.bl?'pflücken':'ernten')+' · '+S.n:nassSeit(o,x,y)?S.n+' · noch '+restZeit(restMs(o,x,y)):'E: gießen · '+S.n+', noch '+restZeit(restMs(o,x,y))};
// anderes auf ein vorhandenes Beet säen
function saatKlick(p,x,y){const t=tiles[x+'_'+y];if(saat(t)===saatW)return;const c=saatKost();for(const r in c)if(have(r)<c[r])return say('Es fehlt: '+costText(c));if(reif(t,x,y))ernten(p,x,y,1);pay(p,c);setTile(x,y,neuBeet(saatW))}
const saatKost=()=>({berry:sorte(saatW).c});
// ---------- Auswahl im Baumenü ----------
function saatNimm(p,s){saatW=s;pick(p,TOOLS.findIndex(t=>t.k==='field'));closePanel()}
function gartenKarten(p){const z=gartenZahl();return[...Object.entries(GEMUESE).map(([k,S])=>{const zu=z<S.ab;return el('button',{className:'karte'+(have('berry')<S.c?' knapp':''),disabled:zu,onclick:()=>saatNimm(p,k)},zu?el('span',{className:'gross2'},'🔒'):beetBildE(k),el('b',{},zu?'???':S.n),el('small',{},zu?'':'Reif in '+S.d+' min · '+S.e+' × '+S.p+' Perlen'),el('span',{className:'preis'},zu?'noch '+(S.ab-z)+' Ernten':S.c+' '+RES.berry))}),
 ...Object.entries(BLUMEN).map(([a,A])=>{const zu=z<A.ab,f=zu?0:blumW[a]??1;return el('div',{className:'karte'},zu?el('span',{className:'gross2'},'🔒'):el('button',{className:'nackt',ariaLabel:A.n+' pflanzen',onclick:()=>saatNimm(p,blId(a,f))},beetBildE(blId(a,f))),el('b',{},zu?'???':A.n+' '+BFARBE[f][0]),el('small',{},zu?'':farbZahl(a)+' von '+BFARBE.length+' Farben gezüchtet'),
   zu?el('span',{className:'preis'},'noch '+(A.ab-z)+' Ernten'):el('div',{className:'punkte'},BFARBE.map(([n,c],i)=>farbDa(a,i)?el('button',{className:'punkt'+(i===f?' an':''),style:'background:'+c,ariaLabel:n,title:n,onclick(){blumW[a]=i;drawPanel()}}):'')))}),
 el('button',{className:'karte'+(coins()<STADT.sprenger.p?' knapp':''),onclick(){dekoWahl='sprenger';dekoR=0;pick(p,TOOLS.findIndex(t=>t.k==='deko'));closePanel()}},bildSpaeter('sprenger','mb',window.moebelBild),el('b',{},'Rasensprenger'),el('small',{},'Gießt 5 × 5 Beete von selbst'),el('span',{className:'preis'},STADT.sprenger.p+' Perlen'))]}
const blumW={};
const gartenKopf=()=>el('div',{},el('div',{className:'reihe unter'},el('span',{className:'info'},'Bisher geerntet: ',el('b',{},gartenZahl()+'')),hilfeKnopf()),hilfe('Pflanzt etwas an und erntet mit E, danach wächst es von selbst nach. Nichts verwelkt. Mit E gießt ihr, dann geht es doppelt so schnell und manchmal gibt es eine Prachternte. Zwei gleiche Blumen direkt nebeneinander können beim Pflücken neue Farben ergeben.'));
// ---------- Lexikon ----------
function gartenLex(){const z=gartenZahl(),wie=(a,f)=>{const l=KREUZ.filter(q=>q[2]===f).map(([c,d])=>[c,d].map(i=>farbDa(a,i)?BFARBE[i][0]:'?').join(' + '));return l.join(' oder ')};
 return[el('div',{className:'balken'},el('span',{style:'width:'+zuchtZahl()/ZUCHTMAX*100+'%'}),el('b',{},zuchtZahl()+' von '+ZUCHTMAX+' Blumenfarben gezüchtet')),el('p',{className:'info'},'Pflanzt zwei Blumen derselben Art direkt nebeneinander und pflückt sie. Manchmal wächst eine neue Farbe nach. Alle Farben einer Art bringen 5000 Perlen.'),
  ...Object.entries(BLUMEN).flatMap(([a,A])=>z<A.ab?[el('h3',{},'??? · ab '+A.ab+' Ernten')]:[el('h3',{},A.i+' '+A.n+' · '+farbZahl(a)+' von '+BFARBE.length),el('div',{className:'lex zuchtl'},BFARBE.map(([n],f)=>{const da=farbDa(a,f);return el('div',{className:'karte'+(da?'':' zu')},da?blumBild(blId(a,f)):el('span',{className:'gross2'},'?'),el('b',{},da?n[0].toUpperCase()+n.slice(1):'Unbekannt'),el('small',{},f<3?'von Anfang an':wie(a,f)))}))]),
  el('h3',{},'Gemüse und Obst'),el('div',{className:'lex zuchtl'},Object.entries(GEMUESE).map(([k,S])=>z<S.ab?el('div',{className:'karte zu'},el('span',{className:'gross2'},'🔒'),el('b',{},'???'),el('small',{},'ab '+S.ab+' Ernten')):el('div',{className:'karte'},beetBildE(k),el('b',{},S.n),el('small',{},S.d+' min · '+S.e+' × '+S.p+' Perlen'))))]}
// ---------- Neue Gerichte im Restaurant ----------
REZ.push(['toast','Tomatensalat','🍅',{g_tomate:3,g_salat:1},150,1],['brot','Frisches Brot','🍞',{g_weizen:4},110,1],['erdkuchen','Erdbeerkuchen','🍰',{g_erdbeere:4,g_weizen:2},195,1],['maissuppe','Maissuppe','🌽',{g_mais:2,veg:2},165,2],['ofen','Ofenaubergine','🍆',{g_aubergine:3,g_tomate:2},310,2],['rotkohl','Rotkohl mit Fisch','🥘',{g_kohl:1,fisch:1},150,2],['ksuppe','Kürbissuppe','🎃',{g_kuerbis:1,veg:2},480,3],['eisbecher','Meloneneis','🍧',{g_melone:1,g_erdbeere:2},640,4]);
const rezFrei=r=>Object.keys(r[3]).every(k=>!GEMUESE[k]||gartenZahl()>=GEMUESE[k].ab);
