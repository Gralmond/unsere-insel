// Wege: Arten, Auswahl und welche Felder zusammenwachsen. Die Steine formt modelle10.js. Wird vor dem Hauptskript geladen.
// f: Form (v Naturstein, z Ziegel, p Platten, h Bohlen, t Trittsteine, k einzelne Kiesel) · c: Steinfarben · b: Sandbett, a: dessen Deckkraft
const WART={natur:{n:'Naturstein warm',f:'v',c:['#e6d5b3','#d3c09a','#dccaa4','#efe3c8','#cbb48c'],b:'#a78a5c',a:1},grau:{n:'Naturstein grau',f:'v',c:['#c3c5c6','#a9adb1','#b6babc','#d3d5d4','#9da3a9'],b:'#77756f',a:1},
 platten:{n:'Helle Platten',f:'p',c:['#e9dfca','#ddd0b6','#f1e9d8'],b:'#a99a7c',a:1},ziegel:{n:'Ziegelweg',f:'z',c:['#c9765c','#bb674e','#d58a6e','#c27056'],b:'#8f6049',a:1},holz:{n:'Holzbohlen',f:'h',c:['#c99a62','#b98650','#d6aa72'],b:'#7a5636',a:1},
 tritt:{n:'Trittsteine im Gras',f:'t',c:['#d8d3c4','#c6c0b0','#e4dfd1'],b:'#6f9a3c',a:0},sand:{n:'Sandweg',f:'k',c:['#d9c596','#cbb584','#f3e6c4'],b:'#ecd7a2',a:1},erde:{n:'Waldweg',f:'k',c:['#9c7a55','#c0a27a','#8a6a48'],b:'#ab7c50',a:1}};
const WLISTE=Object.keys(WART);let wegA='natur';const wegArt=t=>WART[t?.a]?t.a:'natur',wegKost=k=>k==='holz'?{wood:1}:{stone:1};
// Unter Laternen, Bänken und Deko mitten im Weg läuft er einfach weiter
const WDARAUF=['lamp','bench','truhe','deko'];
function wegAuf(x,y){const t=tiles[x+'_'+y];if(!t)return'';if(t.k==='path')return wegArt(t);if(!WDARAUF.includes(t.k)||bodenmap[x+'_'+y])return'';const w=(a,b)=>{const q=tiles[(x+a)+'_'+(y+b)];return q?.k==='path'?wegArt(q):''},N=w(0,-1),S=w(0,1),O=w(1,0),W=w(-1,0);
 return W&&O?W:N&&S?N:[[N,O,1,-1],[O,S,1,1],[S,W,-1,1],[W,N,-1,-1]].find(([a,b,u,v])=>a&&b&&w(u,v))?.[0]||''}
// gleiche Art noch einmal: nichts · andere Art: wird ausgetauscht
function wegKlick(p,x,y){const t=tiles[x+'_'+y];if(wegArt(t)===wegA)return;const c=wegKost(wegA);if(wegA==='holz'!==(wegArt(t)==='holz')){for(const r in c)if(have(r)<c[r])return say('Es fehlt: '+costText(c));pay(p,c)}const{a:_,...o}=t;setTile(x,y,wegA==='natur'?o:{...o,a:wegA})}
function wegeAlle(){const w=meineWelt(),l=Object.entries(tiles).filter(([h,t])=>t.k==='path'&&weltY(+h.split('_')[1])===w&&wegArt(t)!==wegA);for(const[h,t]of l){const[x,y]=h.split('_').map(Number),{a:_,...o}=t;setTile(x,y,wegA==='natur'?o:{...o,a:wegA})}say(l.length?l.length+' Wegfelder sind jetzt: '+WART[wegA].n:'Alle Wege sehen schon so aus.',2500);drawPanel()}
const wegKarten=p=>[...WLISTE.map(k=>{const c=wegKost(k),nimm=()=>{wegA=k;pick(p,TOOLS.findIndex(t=>t.k==='path'));closePanel()};return el('button',{className:'karte'+(Object.entries(c).some(([r,z])=>have(r)<z)?' knapp':''),onclick:nimm},el('img',{src:window.bauBild?.('path~'+k)||'',className:'mb',alt:''}),el('b',{},WART[k].n),el('small',{},'Wächst von selbst zusammen'),el('span',{className:'preis'},costText(c)))})];
const wegZeile=()=>{const n=Object.values(tiles).filter(t=>t.k==='path').length;return n?el('div',{className:'reihe wegalle'},el('span',{className:'info'},'Alle Wege auf dieser Insel kostenlos umwandeln in:'),...WLISTE.map(k=>el('button',{onclick(){wegA=k;wegeAlle()}},WART[k].n))):''};
// ---------- Runde Innenecken für gemalte Straßen ----------
// D je Feld: r Wegart+1, g Weg liegt hier, b Seiten-Enden neben einer gefüllten Ecke, a gefüllte Ecken (oben) und angrenzende Spitzen (unten)
const WECK=[[0,-1,1,0],[1,0,0,1],[0,1,-1,0],[-1,0,0,-1]]; // NO SO SW NW: zwei Nachbarn
function eckDaten(D,B,W0,Q){for(let y=Q.y0;y<Q.y1;y++)for(let x=0;x<Q.x1;x++){const o=(y*W0+x)*4;D[o+2]=D[o+3]=0}
 for(let y=Q.y0+1;y<Q.y1-1;y++)for(let x=1;x<Q.x1-1;x++){if(bodenmap[x+'_'+y])continue;let n=0;WECK.forEach(([a,b,c,d],i)=>{const p=bodenmap[(x+a)+'_'+(y+b)],q=p&&bodenmap[(x+c)+'_'+(y+d)],r=q&&bodenmap[(x+a+c)+'_'+(y+b+d)];if(!r)return;const P=BODEN[p.b],e=p.q??P[3],gl=z=>BODEN[z.b][2]===P[2]&&(z.q??BODEN[z.b][3])===e;if(!gl(q)||!gl(r))return;if(!n&&ground(x,y)==='water')return;n=1;
   const X=(y*W0+x)*4,k=(u,v)=>((y+v)*W0+x+u)*4;D[X+3]|=16<<i;const G=P[2]==='st'?'asphalt':p.b;B[X]=BNR[G]+1;B[X+1]=(p.r||0)|e<<2;
   // an den beiden Nachbarn: Seite (N O S W) und Ende (0 links oder oben, 1 rechts oder unten); an der Spitze gegenüber: deren Ecke
   const S={0:[[0,-1,2,1],[1,0,3,0]],1:[[1,0,3,1],[0,1,0,1]],2:[[0,1,0,0],[-1,0,1,1]],3:[[-1,0,1,0],[0,-1,2,0]]}[i];for(const[u,v,seite,ende]of S)D[k(u,v)+2]|=1<<seite*2+ende;D[k(a+c,b+d)+3]|=1<<[2,3,0,1][i]})}}
