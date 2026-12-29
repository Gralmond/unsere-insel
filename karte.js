// Zäune, Karte (klein und groß) und Stadtplaner. Wird vor dem Hauptskript geladen.
// ---------- Zäune: verbinden sich mit Nachbarn; r: 0 automatisch, 1 nur quer, 2 nur längs ----------
let zaunR=0;const ZAUNT=['verbindet sich von selbst','nur quer','nur längs'];
const zaunDarf=(x,y,q)=>{const t=tiles[x+'_'+y];return t?.k==='fence'&&(!t.r||t.r===(q?1:2))};
function zaunMaske(x,y,r=tiles[x+'_'+y]?.r|0){let m=0;if(r!==2){if(zaunDarf(x+1,y,1))m|=1;if(zaunDarf(x-1,y,1))m|=2}if(r!==1){if(zaunDarf(x,y-1,0))m|=4;if(zaunDarf(x,y+1,0))m|=8}
 if(r===1)return 3;if(r===2)return 12;return{0:3,1:3,2:3,4:12,8:12}[m]??m}
function zaunDrehen(x,y){const t=tiles[x+'_'+y];if(t?.k!=='fence')return false;const r=((t.r|0)+1)%3,{r:_,...o}=t;setTile(x,y,r?{...o,r}:o);say('Zaun: '+ZAUNT[r],1200);return true}

// Dachfarbe folgt aus dem Platz; ein versetztes Haus behält seine Farbe (f)
const dachNr=(x,y)=>{const f=tiles[x+'_'+y]?.f;return Number.isInteger(f)&&f>=0&&f<5?f:Math.floor(rnd(x,y)*5)};
// ---------- Karte ----------
const KZ=14,KFARB={path:'#dcc791',field:'#a3714a',steg:'#c98f4c',fence:'#fff6e2',bench:'#c98f4c',lamp:'#ffe27a',flower:'#ff8fb3',truhe:'#a9713f'};
const KDACH=['#e8574a','#3a86d8','#f2a02e','#9a6bd0','#35ab84'],KGEB={shop:['🛒','#35ab84'],rathaus:['🏛️','#8a70cf'],boutique:['👗','#f07fa8'],fabrik:['🏭','#7d8894'],hotel:['🏨','#5b8fd6'],moebelhaus:['🛋️','#e8803c'],angler:['🎣','#2f6f9f'],cafe:['☕','#8a5a3c'],gaertnerei:['🌻','#6bbf59'],museum:['🏺','#b59a5e'],restaurant:['🍽️','#c8443a'],musik:['🎸','#7a5fc4']};
const kBild=[{},{}];
function karteBild(w){const B=kBild[w],key=tilesV+'|'+landCheck.v+'|'+Object.keys(gebiet).length+grossFrei()+ep;if(B.k===key)return B.c;if(B.c&&performance.now()-B.t<700)return B.c;B.k=key;B.t=performance.now();const Q=REG[w],z=KZ,c=B.c=B.c||el('canvas');c.width=Q.x1*z;c.height=(Q.y1-Q.y0)*z;const g=c.getContext('2d');
 g.fillStyle='#5cbbe4';g.fillRect(0,0,c.width,c.height);g.translate(0,-Q.y0*z);
 const L=[];for(let y=Q.y0;y<Q.y1;y++)for(let x=0;x<Q.x1;x++){const r=ground(x,y);if(r!=='water')L.push([x,y,r])}
 const flaeche=(f,r,nur)=>{g.fillStyle=f;g.beginPath();for(const[x,y,q]of L){if(nur&&q!==nur)continue;g.moveTo((x+.5+r)*z,(y+.5)*z);g.arc((x+.5)*z,(y+.5)*z,r*z,0,7)}g.fill()};
 flaeche('#7fd0ee',1.9);flaeche('#a5e2f3',1.25);flaeche('#f4e0a8',.8);flaeche('#8ed25f',.74,'grass');
 if(!w)for(const k in AREAS)if(!gebiet[k]){const a=AREAS[k];g.fillStyle='#ffffff40';g.beginPath();g.ellipse(a.cx*z,a.cy*z,a.rx*z,a.ry*z,0,0,7);g.fill();g.textAlign='center';g.font='800 20px sans-serif';g.fillStyle='#17455c';g.fillText('🔒 '+a.n,a.cx*z,a.cy*z+7)}
 for(const k in tiles){const t=tiles[k],[x,y]=k.split('_').map(Number);if(y<Q.y0||y>=Q.y1)continue;const f=KFARB[t.k];if(t.k==='path'||t.k==='field'||t.k==='steg'){g.fillStyle=f;g.beginPath();g.roundRect(x*z-.5,y*z-.5,z+1,z+1,t.k==='field'?2:4);g.fill()}
  else if(t.k==='fence'){const m=zaunMaske(x,y);g.strokeStyle='#a9713f';g.lineWidth=3.4;g.beginPath();const X=(x+.5)*z,Y=(y+.5)*z;for(const[b,u,v]of[[1,.5,0],[2,-.5,0],[4,0,-.5],[8,0,.5]])if(m&b){g.moveTo(X,Y);g.lineTo(X+u*z,Y+v*z)}g.stroke()}
  else if(f){g.fillStyle=f;g.beginPath();g.arc((x+.5)*z,(y+.5)*z,z*.3,0,7);g.fill()}
  else if(istDeko(t.k)){const i=dekoIt(t.d),W=i?.w||1,D=i?.d||1;g.fillStyle=i?STILW[i.sw][3]:'#3fa95a';g.beginPath();g.roundRect(x*z+2,y*z+2,W*z-4,D*z-4,4);g.fill();g.strokeStyle='#ffffffaa';g.lineWidth=1.5;g.stroke()}}
 for(const[x,y]of L){const n=natural(x,y);if(!n)continue;const o=thing(x,y);if(!o||o.k!==n)continue;const X=(x+.5)*z,Y=(y+.5)*z;if(n==='tree'){const kir=(zone(x,y)==='ost'||y>=48&&x>47&&y<74);g.fillStyle='#2f7d3a55';g.beginPath();g.arc(X+1.5,Y+2.5,z*.5,0,7);g.fill();g.fillStyle=kir?'#f39bbd':'#3f9f4c';g.beginPath();g.arc(X,Y,z*.5,0,7);g.fill();g.fillStyle=kir?'#ffc4d8':'#62bf5b';g.beginPath();g.arc(X-2,Y-2.5,z*.26,0,7);g.fill()}else{g.fillStyle=n==='rock'?'#97a2b0':'#57b34f';g.beginPath();g.arc(X,Y,z*.27,0,7);g.fill()}}
 for(const b of BRIDGES)if(anB(b)&&weltY(b.y0)===w){g.fillStyle='#b9773e';g.beginPath();g.roundRect(b.x0*z,b.y0*z,(b.x1-b.x0)*z,(b.y1-b.y0)*z,4);g.fill();g.fillStyle='#e3b06a';const n=Math.round(Math.max(b.x1-b.x0,b.y1-b.y0)/.6);for(let i=0;i<n;i++)b.q?g.fillRect(b.x0*z+3,(b.y0+(i+.12)*(b.y1-b.y0)/n)*z,(b.x1-b.x0)*z-6,z*.42):g.fillRect((b.x0+(i+.12)*(b.x1-b.x0)/n)*z,b.y0*z+3,z*.42,(b.y1-b.y0)*z-6)}
 for(const k in tiles)if(tiles[k].k==='house'){const[x,y]=k.split('_').map(Number);if(y<Q.y0||y>=Q.y1)continue;const X=(x+1)*z,Y=(y+1)*z;g.fillStyle='#fff6e2';g.strokeStyle='#5b4a3a';g.lineWidth=1.5;g.beginPath();g.roundRect(X-z*.62,Y-z*.15,z*1.24,z*.85,3);g.fill();g.stroke();g.fillStyle=KDACH[dachNr(x,y)];g.beginPath();g.moveTo(X-z*.92,Y);g.lineTo(X,Y-z*.95);g.lineTo(X+z*.92,Y);g.closePath();g.fill();g.stroke();g.fillStyle='#a9713f';g.fillRect(X-3,Y+z*.22,6,z*.48)}
 return c}
const imBild=p=>(p===+mode||remote[p]&&Date.now()-remote[p].seen<4000);
// Ort einer Figur auf der Karte; wer drinnen ist, erscheint am Gebäude
function kOrt(p){const c=chars[p];if(!c.room)return[c.x/T,c.y/T];let h=c.room;if(+h.split('_')[0]>89){const w=raumWelt(h);h=(HALLE[h]?ix().k[w].museum:ix().k[w].hotel)||null;if(!h)return null}const[x,y]=h.split('_').map(Number);return[x+1,y+1]}
const kwelt=p=>chars[p].room?raumWelt(chars[p].room):weltY(chars[p].y/T);
let karteW=null,karteInfo='';
function grosseKarte(w=meineWelt()){const Q=REG[w],H0=Q.y1-Q.y0,b=karteBild(w),c=el('canvas',{width:b.width,height:b.height});c.getContext('2d').drawImage(b,0,0);
 const info=el('p',{className:'info karteinfo'},karteInfo||'Zeigt auf ein Gebäude oder Haus, um zu sehen, was es ist.'),box=el('div',{className:'karte2',style:`width:min(100%,calc((94vh - ${grossFrei()?250:200}px)*${(Q.x1/H0).toFixed(3)}))`},c),pin=(x,y,cls,txt,...k)=>{const e=el('button',{className:'pin '+cls,title:txt,ariaLabel:txt,style:`left:${x/Q.x1*100}%;top:${(y-Q.y0)/H0*100}%`,onclick:()=>info.textContent=karteInfo=txt,onmouseenter:()=>info.textContent=txt},...k);box.append(e);return e};
 for(const h in tiles){const t=tiles[h],[x,y]=h.split('_').map(Number);if(weltY(y)!==w)continue;const G=KGEB[t.k];if(G){const e=pin(x+1,y+1,'geb',t.k==='shop'?SHOPS[shopLvl()-1].n:LADEN[t.k]||t.k==='museum'?ladenName(t.k):toolOf(t.k).n,G[0]);e.style.background=G[1]}
  else if(t.k==='house'){const I=TIERE[t.b];pin(x+1,y+1.05,'haus',wohntIn(t),I?bildSpaeter(t.b,''):t.o?'💛':'')}}
 for(const s of STEGE)if(anB(s)&&weltY(s.y0)===w)pin(s.boot<0?s.x0-1:s.x1+1,s.y0+1,'geb boot','Boot zur '+(w?'Hauptinsel':'großen Insel'),'⛵');
 box.fig=[1,2].map(p=>{const e=el('div',{className:'ich'+(p===+mode?' selbst':'')},el('span',{},chars[p].name));e.style.setProperty('--c',chars[p].col);box.append(e);return e});box.w=w;grosseKarte.box=box;karteFiguren();
 return el('div',{},box,info)}
function karteFiguren(){const b=grosseKarte.box;if(!b)return;const Q=REG[b.w];b.fig.forEach((e,i)=>{const p=i+1,o=imBild(p)&&kwelt(p)===b.w&&kOrt(p);e.style.display=o?'block':'none';if(o){e.style.left=o[0]/Q.x1*100+'%';e.style.top=(o[1]-Q.y0)/(Q.y1-Q.y0)*100+'%'}})}
setInterval(()=>{if(grosseKarte.box?.isConnected)karteFiguren()},200);
function karteView(){const w=karteW??meineWelt();return[grossFrei()?el('div',{className:'reihe'},REG.map((q,i)=>el('button',{className:i===w?'p1':'',onclick(){karteW=i;karteInfo='';drawPanel()}},(i?'🏝️ ':'🏡 ')+q.n))):'',grosseKarte(w),
 el('p',{className:'info'},'Mit M öffnet und schließt ihr die Karte. '+(w===meineWelt()?'':'Ihr seid gerade auf der anderen Insel. ')+ix().alle.filter(id=>weltVon(id)===w).length+' Bewohner leben auf dieser Insel.')]}
TITLE.karte='🗺️ Inselkarte';
// kleine Karte rechts unten
const MW=212,MH=150,MS=6.2;let miniAn=true;try{miniAn=localStorage.getItem('insel-mini')!=='0'}catch(e){}
function miniKarte(){const e=$('mini');if(!e)return;const p=+mode||0,an=!!p&&ready&&miniAn&&!chars[p].room&&!panel;if(e.hidden===an)e.hidden=!an;if(!an)return;const w=meineWelt(),Q=REG[w],b=karteBild(w),c=e.querySelector('canvas'),d=Math.min(2,devicePixelRatio||1);if(c.width!==MW*d){c.width=MW*d;c.height=MH*d}
 const g=c.getContext('2d'),me=plan?[plan.x,plan.z]:kOrt(p),bw=MW/MS,bh=MH/MS,x0=Math.max(0,Math.min(Q.x1-bw,me[0]-bw/2)),y0=Math.max(Q.y0,Math.min(Q.y1-bh,me[1]-bh/2)),X=x=>(x-x0)*MS,Y=y=>(y-y0)*MS;g.setTransform(d,0,0,d,0,0);g.fillStyle='#5cbbe4';g.fillRect(0,0,MW,MH);g.drawImage(b,x0*KZ,(y0-Q.y0)*KZ,bw*KZ,bh*KZ,0,0,MW,MH);
 g.textAlign='center';g.textBaseline='middle';const K=ix().k[w];for(const k in KGEB){if(!K[k])continue;const[x,y]=K[k].split('_').map(Number),u=X(x+1),v=Y(y+1);if(u<-9||v<-9||u>MW+9||v>MH+9)continue;g.fillStyle=KGEB[k][1];g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(u,v,9.5,0,7);g.fill();g.stroke();g.font='11px sans-serif';g.fillStyle='#000';g.fillText(KGEB[k][0],u,v+1)}
 for(const s of STEGE)if(anB(s)&&weltY(s.y0)===w){g.font='14px sans-serif';g.fillText('⛵',X(s.boot<0?s.x0-1:s.x1+1),Y(s.y0+1))}
 for(const id of draussenTiere()){const t=tier[id];if(weltY(t.z)!==w)continue;g.fillStyle='#fff';g.beginPath();g.arc(X(t.x),Y(t.z),3,0,7);g.fill();g.fillStyle='#8a5a3c';g.beginPath();g.arc(X(t.x),Y(t.z),2,0,7);g.fill()}
 for(const q of[3-p,p]){if(!imBild(q)||kwelt(q)!==w)continue;const o=kOrt(q);if(!o)continue;const u=X(o[0]),v=Y(o[1]),U=Math.max(8,Math.min(MW-8,u)),V=Math.max(8,Math.min(MH-8,v)),c=chars[q];g.fillStyle=c.col;g.strokeStyle='#fff';g.lineWidth=2.5;if(q===p){g.save();g.translate(U,V);g.rotate(Math.atan2(c.dy,c.dx));g.beginPath();g.moveTo(9,0);g.lineTo(-6,6);g.lineTo(-3,0);g.lineTo(-6,-6);g.closePath();g.stroke();g.fill();g.restore()}else{g.beginPath();g.arc(U,V,5.5,0,7);g.stroke();g.fill()}}
 if(plan){g.strokeStyle='#ffffffcc';g.lineWidth=2;const h=plan.weit||8;g.strokeRect(X(plan.x-h*1.4),Y(plan.z-h*.8),h*2.8*MS,h*1.6*MS)}}
function miniWahl(an){miniAn=an;try{localStorage.setItem('insel-mini',an?'1':'0')}catch(e){}}

// ---------- Stadtplaner: die große Insel von oben bearbeiten ----------
const planerDa=(w=meineWelt())=>!!w||lvl()>=LEVELS.length; // auf der Hauptinsel ab der höchsten Stufe
let plan=null; // {x,z Blick, trag: angehobenes Teil, fl: Fläche, von: Startfeld, raster, rueck: Schritte, strich}
function planStart(p){const c=chars[p],h=ix().k[meineWelt()].rathaus;if(!h||plan||fishing[p]||!planerDa())return;const[x,y]=h.split('_').map(Number);closePanel();blink(()=>{c.room=null;c.sit=0;c.x=(x+1)*T;c.y=(y+2.3)*T;c.dx=0;c.dy=1;sofort=1;plan={x:x+1,z:y+2,fl:false,raster:true,rueck:[],strich:0};document.body.classList.add('plant');window.planZoom?.(1);pick(p,0);say('Stadtplaner: Mit WASD oder dem Mausrad bewegt ihr den Blick. Klickt etwas an, um es zu versetzen.',6000)})}
function planEnde(p){if(!plan)return;if(plan.trag)planAblegen();blink(()=>{plan=null;document.body.classList.remove('plant');window.planZoom?.(0);pick(p,0);const h=ix().k[meineWelt()].rathaus,c=chars[p];if(h){const[x,y]=h.split('_').map(Number);c.x=(x+1)*T;c.y=(y+2.3)*T}sofort=1;bar()})}
const planBasis=(x,y)=>{let o=thing(x,y);if(o?.k==='part'){({x,y}=o)}const t=tiles[x+'_'+y];return t&&!['cut','frei'].includes(t.k)?{x,y,t}:null};
const felder=(k,x,y)=>BIG.includes(k)?[[x,y],[x+1,y],[x,y+1],[x+1,y+1]]:k==='dekob'?[[x,y],[x+1,y]]:[[x,y]];
function planPasst(q,x,y){const eigen=(a,b)=>felder(q.t.k,q.x,q.y).some(([u,v])=>u===a&&v===b);return felder(q.t.k,x,y).every(([a,b])=>{const o=thing(a,b),g=ground(a,b);return weltY(b)===weltY(q.y)&&(q.t.k==='steg'?g==='water':g!=='water')&&!(g==='sand'&&q.t.k==='field')&&(eigen(a,b)||!o||o.k==='stump')&&!bridgeSite(a+.5,b+.5)})}
const drinWer=(h,k)=>[1,2].some(q=>q!==+mode&&remote[q]&&Date.now()-remote[q].seen<4000&&(remote[q].rm===h||k==='hotel'&&raumNr(remote[q].rm)>=0||k==='museum'&&HALLE[remote[q].rm]));
// versetzt ein Teil samt Einrichtung an einen neuen Platz
function versetzen(q,x,y,r){const a=q.x+'_'+q.y,b=x+'_'+y,{r:_,...o}=q.t,t=r?{...o,r}:o;if(t.k==='house')t.f=dachNr(q.x,q.y);if(a===b){setTile(x,y,t);return}
 setTile(q.x,q.y,natural(q.x,q.y)?{k:'frei'}:null);setTile(x,y,t);
 const R=rooms[a];if(R&&INNEN.includes(t.k)){const N=rooms[b]=rooms[b]||{cfg:{},items:{}};for(const k in N.items)if(!R.items[k])setItem(b,k,null);N.cfg={...R.cfg};N.v=(N.v||0)+1;save('rooms/'+b,Object.keys(N.cfg).length?N.cfg:null);for(const k in R.items)setItem(b,k,R.items[k]);for(const k of Object.keys(R.items))setItem(a,k,null);if(Object.keys(R.cfg).length)save('rooms/'+a,null);delete rooms[a]}}
const planSchritt=s=>{plan.rueck.push({n:plan.strich,...s});if(plan.rueck.length>400)plan.rueck.shift()};
function planAblegen(){const t=plan.trag;plan.trag=null;window.planLos?.(t);bar()}
function planKlick(p){if(!aim)return;const T0=plan.trag;
 if(T0){const{x,y}=aim;if(!planPasst(T0,x,y))return say('Hier ist kein Platz.',1200);const b=T0.x+'_'+T0.y;if(drinWer(b,T0.t.k)){planAblegen();return say('Da ist gerade jemand drin!',1800)}planSchritt({art:'zug',von:[T0.x,T0.y,T0.t.r|0],nach:[x,y]});versetzen(T0,x,y,T0.r);plan.trag=null;window.planLos?.(T0);bar();return}
 const q=planBasis(aim.x,aim.y);if(!q)return thing(aim.x,aim.y)?say('Bäume, Sträucher und Steine könnt ihr mit 🧹 entfernen.',1800):0;if(drinWer(q.x+'_'+q.y,q.t.k))return say('Da ist gerade jemand drin!',1800);plan.trag={...q,r:q.t.r|0};window.planHoch?.(plan.trag);bar()}
const PMAT=/^(wood|stone|berry|veg|fish|brett|ziegel|xwood|xstone|xberry|d:.*|m:.*)$/;
// baut mit dem gewählten Werkzeug und merkt sich, was sich geändert hat
function planAct(p,x,y){const c=chars[p],k=TOOLS[c.tool].k;aim={x,y};if(k==='fence'&&tiles[x+'_'+y]?.k==='fence')return plan.fl?0:zaunDrehen(x,y);const land=undo.length,o=planBasis(x,y),keys=[...new Set([...spots(c,k),...(o?[[o.x,o.y]]:[])].map(q=>q.join('_')))],vor=keys.map(q=>[q,tiles[q]]),s=stats[p],g0={...s.got},s0={...s.spent};act(p);
 if(k==='dig'||k==='fill'){if(undo.length!==land)planSchritt({art:'land'});return}
 const an=vor.filter(([q,t])=>tiles[q]!==t);if(!an.length)return;if(k==='remove'&&o&&['house','fabrik','truhe'].includes(o.t.k))return;const d=[];for(const f of['got','spent']){const A=f==='got'?g0:s0,B=s[f];for(const q of new Set([...Object.keys(A),...Object.keys(B)]))if(PMAT.test(q)&&(B[q]||0)!==(A[q]||0))d.push([f,q,(B[q]||0)-(A[q]||0)])}planSchritt({art:'bau',an,d,neu:an.map(([q])=>JSON.stringify(tiles[q]))})}
function planZurueck(p){const R=plan.rueck,l=R[R.length-1];if(!l)return say('Es gibt nichts rückgängig zu machen.',1200);let n=0;while(R.length&&R[R.length-1].n===l.n){const s=R.pop();if(s.art==='land')undoLand(p);else if(s.art==='zug'){const[x,y]=s.nach,t=tiles[x+'_'+y];if(!t)continue;const q={x,y,t};if(!planPasst(q,s.von[0],s.von[1])||drinWer(x+'_'+y,t.k)){say('Der alte Platz ist nicht mehr frei.',1800);continue}versetzen(q,s.von[0],s.von[1],s.von[2])}
  else{if(s.an.some(([q],i)=>JSON.stringify(tiles[q])!==s.neu[i]||Object.keys(rooms[q]?.items||{}).length)){say('Das hat sich inzwischen verändert.',1500);continue}for(const[q,t]of s.an){const[x,y]=q.split('_').map(Number);setTile(x,y,t||null)}const S=stats[p];for(const[f,q,d]of s.d)S[f][q]=(S[f][q]||0)-d;savePlayer(p)}n++}if(n)say(n>1?n+' Schritte rückgängig':'Rückgängig',1000)}
const PFLAECHE=['path','fence','field','flower','dig','fill','steg','remove','deko'],kannFlaeche=k=>PFLAECHE.includes(k)&&!(k==='deko'&&dekoArt(dekoWahl)!=='deko');
// Felder eines aufgezogenen Rechtecks; Zäune nur am Rand
function planFelder(a,b,k){const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y),l=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(k!=='fence'||x===x0||x===x1||y===y0||y===y1)l.push([x,y]);return l}
function planFlaeche(p,a,b){const k=TOOLS[chars[p].tool].k,l=planFelder(a,b,k);if(l.length>300)return say('Die Fläche ist zu groß. Höchstens 300 Felder auf einmal.',2500);
 if(k==='fill'){let rest=l,n=1;while(rest.length&&n){n=0;rest=rest.filter(([x,y])=>{if(ground(x,y)!=='water')return false;if(![[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>ground(x+u,y+v)!=='water'))return true;planAct(p,x,y);if(ground(x,y)!=='water'){n++;return false}return true})}return}
 const passt=k==='remove'?([x,y])=>!!thing(x,y):k==='dig'?([x,y])=>ground(x,y)!=='water'&&(!thing(x,y)||thing(x,y).k==='stump'):([x,y])=>window.passtHier(k,[[x,y]]);
 let n=0;for(const q of l)if(passt(q)&&TOOLS[chars[p].tool].k===k){planAct(p,...q);n++}if(n)say(n+' Felder bearbeitet',1500)}
function planTaste(p,e){const c=chars[p];if(e.code==='Escape'){if(plan.trag)return planAblegen();if(plan.von)return plan.von=null;return c.tool?pick(p,0):planEnde(p)}if(e.code==='KeyR'){if(plan.trag){const t=plan.trag;if(t.t.k==='fence')t.r=(t.r+1)%3;else if(dekoIt(t.t.d))t.r=t.t.k==='dekob'?(t.r?0:2):(t.r+1)&3;else say('Das lässt sich nicht drehen.',1200);return}}
 if(e.code==='KeyZ')return planZurueck(p);if(e.code==='KeyE'||e.code==='Space')return window.planDruck?.();if(e.code==='KeyF')return;return false}
function planBar(){const p=+mode,c=chars[p],t=TOOLS[c.tool],b=(k,s,fn,on)=>el('button',{className:on?'p1':'',onclick(e){e.currentTarget.blur();fn()}},k,el('small',{},s)),G=(k,n)=>b(n,'auswählen',()=>openPanel('bauen',k),false);
 if(plan.trag){const T0=plan.trag,n=istDeko(T0.t.k)?dekoName(T0.t.d):T0.t.k==='house'?wohntIn(T0.t):toolOf(T0.t.k)?.n||'Teil';return[el('div',{className:'aktiv'},el('div',{},el('b',{},'✋ '+n),el('small',{},'Klickt auf den neuen Platz'))),...(T0.t.k==='fence'||dekoIt(T0.t.d)?[b('🔄 Drehen','Taste R',()=>planTaste(p,{code:'KeyR'}))]:[]),b('✖ Doch nicht','Esc',planAblegen)]}
 const src=c.tool&&(t.k==='deko'&&dekoIt(dekoWahl)?window.moebelBild?.(dekoWahl):window.bauBild?.(t.k==='deko'?'d_'+dekoWahl:t.k)),f=c.tool&&kannFlaeche(t.k);
 return[b('✋ Versetzen','anklicken',()=>pick(p,0),!c.tool),...(c.tool&&c.tool!==9?[el('div',{className:'aktiv'},src?el('img',{src,className:'mb',alt:''}):el('span',{className:'gross2'},t.i),el('div',{},el('b',{},t.k==='deko'?dekoName(dekoWahl)+' ('+dekoDa(dekoWahl)+')':t.n),el('small',{},t.coin?[t.coin+' ',pearl(),' pro Feld']:t.k==='fence'?'R: '+ZAUNT[zaunR]:t.k==='deko'?dekoIt(dekoWahl)?'R dreht':'':costOf(t))))]:[]),
  G('wege','🟫 Wege'),G('garten','🌷 Garten'),G('deko','🏮 Deko'),G('haus','🏠 Gebäude'),G('land','🌊 Gelände'),b('🧹 Weg damit','Taste X',()=>pick(p,9),c.tool===9),...(f?[b('▭ Fläche',plan.fl?'an':'aus',()=>{plan.fl=!plan.fl;bar()},plan.fl)]:[]),b('↩️ Zurück','Taste Z',()=>planZurueck(p)),b('▦ Raster',plan.raster?'an':'aus',()=>{plan.raster=!plan.raster;bar()},plan.raster),b('✅ Fertig','Esc',()=>planEnde(p))]}
const planView=p=>[el('p',{className:'info'},'Von hier aus gestaltet ihr die ganze Insel aus der Vogelperspektive, ohne herumzulaufen.'),row('✋','Versetzen','Häuser samt Einrichtung, Läden, Deko und Zäune anklicken und woanders hinstellen, kostenlos'),row('🔨','Bauen','Alles aus dem Baumenü, zu den üblichen Kosten. Mit „Fläche“ zieht ihr Wege, Beete, Wasser oder Zäune als Rechteck auf'),row('↩️','Rückgängig','Taste Z nimmt den letzten Schritt zurück'),planerDa()?el('button',{className:'gross p1',onclick:()=>planStart(p)},'📐 Stadtplaner öffnen'):row('🔒','Noch nicht verfügbar','Auf der Hauptinsel öffnet der Stadtplaner mit der höchsten Stufe „'+LEVELS[LEVELS.length-1].n+'“',el('span',{className:'zu'},'Stufe '+lvl()+' von '+LEVELS.length))];
XITEMS.push({id:'planertisch',n:'Planungstisch',w:2,d:1,e:'',pts:0,set:'fest',open:['rat','plan'],h:'E: Stadtplaner'});
