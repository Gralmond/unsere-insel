// „Ab nach Hause!“: Würfel-Laufspiel in der Spielhalle für zwei bis vier, mit Tieren als Mitspielern. Eigenes Brett und eigener Name. Gehört zu BRETT aus spiele.js.
// Stand S: pos[Platz][Figur] −1 zu Hause, 0–39 Schritte ab eigenem Start, 40–43 im Ziel · wer am Zug · wurf 0 = muss würfeln · vers Versuche, solange keine Figur draußen ist
// Gewürfelt wird aus der gemeinsamen Zahl der Runde, darum rechnen beide Geräte dasselbe. Verschickt werden nur Nummer und Art der eigenen Handlungen (9 würfeln, 0–3 Figur).
const LBAHN=[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[7,4],[8,4],[9,4],[10,4],[10,5],[10,6],[9,6],[8,6],[7,6],[6,6],[6,7],[6,8],[6,9],[6,10],[5,10],[4,10],[4,9],[4,8],[4,7],[4,6],[3,6],[2,6],[1,6],[0,6],[0,5]],
 LZIEL=[[[1,5],[2,5],[3,5],[4,5]],[[5,1],[5,2],[5,3],[5,4]],[[9,5],[8,5],[7,5],[6,5]],[[5,9],[5,8],[5,7],[5,6]]],LECK=[[0,0],[7,0],[7,7],[0,7]],LFARB=[['#ef7a5f','#c9503a','Koralle'],['#5aa9e6','#2f78b8','Meer'],['#ffc93d','#cf9412','Sonne'],['#62c06a','#37883f','Wiese']];
const LUDO={
 start:(s,aktiv,figuren)=>({pos:[0,1,2,3].map(p=>aktiv.includes(p)?Array(figuren).fill(-1):[]),wer:aktiv[dice(s+'anfang',aktiv.length)],wurf:0,vers:0,n:0,sieger:-1}),
 feld:(p,f)=>(f+10*p)%40,
 ort:(p,i,v)=>v<0?[LECK[p][0]+1+i%2,LECK[p][1]+1+(i>>1)]:v>39?LZIEL[p][v-40]:LBAHN[LUDO.feld(p,v)],
 // welche Figuren dürfen mit diesem Wurf ziehen?
 darf(S){const p=S.wer,l=S.pos[p],w=S.wurf,k=l.length,ok=i=>{const v=l[i];if(v<0)return w===6&&!l.includes(0);const z=v+w;if(z>39+k||l.includes(z))return false;for(let q=Math.max(40,v+1);q<z;q++)if(l.includes(q))return false;return true},a=l.map((_,i)=>i).filter(ok);if(!w||!a.length)return[];
  if(l.includes(-1)){const raus=a.filter(i=>l[i]<0);if(raus.length)return raus.slice(0,1);const s=l.indexOf(0);if(s>=0&&a.includes(s))return[s]}return a},
 // Handlung ausführen: liefert den neuen Stand und was passiert ist
 tu(S,c,s){S={...S,pos:S.pos.map(l=>l.slice()),n:S.n+1};const p=S.wer,l=S.pos[p],naechste=()=>{do S.wer=(S.wer+1)%4;while(!S.pos[S.wer].length);S.vers=0;S.wurf=0};
  if(c===9){const w=dice(s+'wurf'+S.n+'x'+p,6)+1;S.wurf=w;if(LUDO.darf(S).length)return{S,a:'wurf',p,w};
   const fest=l.every((v,i)=>v<0||v>39&&l.every(u=>u<=v||u>39)&&[...Array(39+l.length-v)].every((_,q)=>l.includes(v+1+q)));S.vers++;if(w!==6&&!(fest&&S.vers<3))naechste();else S.wurf=0;return{S,a:'nichts',p,w}}
  const v=l[c],z=v<0?0:v+S.wurf;l[c]=z;let raus=null;if(z<40)S.pos.forEach((m,q)=>{if(q!==p)m.forEach((u,i)=>{if(u>=0&&u<40&&LUDO.feld(q,u)===LUDO.feld(p,z)){m[i]=-1;raus=[q,i]}})});
  const sechs=S.wurf===6;if(l.every(u=>u>39)){S.sieger=p;S.wurf=0}else if(sechs){S.wurf=0;S.vers=0}else naechste();return{S,a:'zug',p,i:c,von:v,bis:z,raus}},
 // Tiere: schlagen, heimkommen, weglaufen, sonst vorwärts
 wahl(S){const p=S.wer,L=LUDO.darf(S),nah=f=>S.pos.reduce((a,m,q)=>a+(q===p?0:m.filter(u=>u>=0&&u<40&&(f-LUDO.feld(q,u)+40)%40<=6&&LUDO.feld(q,u)!==f).length),0);let b=L[0],bw=-1e9;for(const i of L){const v=S.pos[p][i],z=v<0?0:v+S.wurf;let w=z*.25;if(z>39)w+=v<40?45:4;else{const f=LUDO.feld(p,z);S.pos.forEach((m,q)=>{if(q!==p)m.forEach(u=>{if(u>=0&&u<40&&LUDO.feld(q,u)===f)w+=40+u})});w-=nah(f)*(6+z*.3);if(v>=0)w+=nah(LUDO.feld(p,v))*(6+v*.3)}if(w>bw){bw=w;b=i}}return b}};
// ---------- Wahl vor dem Spiel (steckt in der gemeinsamen Zahl: 1 mit Tieren, 2 lange Runde) ----------
let ludoArt=1;try{ludoArt=(+(localStorage.getItem('insel-ludo')??1)||0)&3}catch(e){}
const ludoZahl=()=>Math.floor(Math.random()*2e8)*4+ludoArt;
const ludoWahl=()=>{const w=(bit,l)=>l.map(([v,n])=>el('button',{className:(ludoArt&bit)===v?'p1':'',onclick(){ludoArt=ludoArt&~bit|v;try{localStorage.setItem('insel-ludo',ludoArt)}catch(e){}drawPanel()}},n));return el('div',{},el('h3',{},'So möchtet ihr spielen'),el('div',{className:'reihe'},w(1,[[1,'🐾 Zu viert, mit Tieren'],[0,'Nur zwei Farben']])),el('div',{className:'reihe'},w(2,[[0,'Kurze Runde: 2 Figuren'],[2,'Lange Runde: 4 Figuren']])))};
const figurL=p=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><ellipse cx="50" cy="90" rx="30" ry="8" fill="#0003"/><path d="M24 86q0-10 9-15 9-9 9-24h16q0 15 9 24 9 5 9 15 0 5-26 5t-26-5z" fill="'+LFARB[p][0]+'" stroke="'+LFARB[p][1]+'" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="31" r="20" fill="'+LFARB[p][0]+'" stroke="'+LFARB[p][1]+'" stroke-width="5"/><circle cx="43" cy="24" r="5" fill="#fff9"/></svg>');
const AUGEN=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],wuerfelBild=n=>el('span',{className:'lwuerfel'},[...Array(9).keys()].map(i=>el('i',{className:AUGEN[n]?.includes(i)?'an':''})));
// ---------- Runde ----------
Object.assign(BRETT,{
 ludo(){const art=SP.seed&3,ich=(+mode-1)*2,geg=2-ich,T=Object.keys(TIERE).filter(i=>i!==SP.mit).sort((a,b)=>dice(SP.seed+a,99991)-dice(SP.seed+b,99991)||(a<b?-1:1)),wer=[];wer[ich]='ich';wer[geg]=SP.mit==='p'?'p':SP.mit;if(art&1){wer[1]=T[0];wer[3]=T[1]}
  const aktiv=[0,1,2,3].filter(p=>wer[p]),S=LUDO.start(SP.seed+'l',aktiv,art&2?4:2);Object.assign(SP,{S,zeig:S.pos.map(l=>l.slice()),platz:ich,wer,taten:[],post:{},bis:Date.now()+900,rollt:0,letzter:null,lauf:null,sicher:0,text:''});
  SP.netz=q=>{if(q.a==='zuege'&&Array.isArray(q.l))for(const z of q.l.slice(0,12))if(Array.isArray(z)&&Number.isInteger(z[0])&&z[0]>=SP.S.n&&(z[1]===9||z[1]>=0&&z[1]<4))SP.post[z[0]]=z[1]};
  SP.weg=()=>{const t=T.find(i=>!SP.wer.includes(i));SP.wer[geg]=t;SP.text=TIERE[t].n+' übernimmt die Figuren.';drawPanel()};
  BRETT.view=BRETT.ludoView;openPanel('brett');drawPanel();BRETT.ludoZeiger()},
 ludoName:p=>SP.wer[p]==='ich'?chars[+mode].name:SP.wer[p]==='p'?chars[3-mode].name:TIERE[SP.wer[p]].n,
 ludoZeiger(){requestAnimationFrame(()=>{if(SP?.k==='ludo'&&typeof padAn!=='undefined'&&padAn&&panel==='brett'&&SP.S.wer===SP.platz){const e=document.querySelector('.lbrett .lkann')||document.querySelector('.lwurf:not(:disabled)');if(e)padAuf({e})}})},
 ludoSende(oft=[0,800]){if(SP.mit!=='p'||SP.allein)return;const o={a:'zuege',l:SP.taten.slice(-10),p:+mode,s:SP.seed};for(const t of oft)setTimeout(()=>send('spiel',o),t)},
 ludoTat(c){const S0=SP.S;if(c===9?S0.wurf:!LUDO.darf(S0).includes(c))return false;if(SP.wer[S0.wer]==='ich'){SP.taten.push([S0.n,c]);}const r=LUDO.tu(S0,c,SP.seed+'l');SP.S=r.S;delete SP.post[S0.n];const n=BRETT.ludoName(r.p),ich=r.p===SP.platz,jetzt=Date.now();
  if(r.a==='zug'){SP.lauf={p:r.p,i:r.i,bis:r.bis};SP.text=r.S.sieger>=0?'':r.raus?(r.raus[0]===SP.platz?'Oje, du musst zurück nach Hause!':(ich?'Erwischt! ':'')+BRETT.ludoName(r.raus[0])+' muss zurück nach Hause.'):r.von<0?(ich?'Los geht es!':n+' kommt heraus.'):r.bis>39&&r.von<40?(ich?'Eine Figur ist im Ziel!':n+' hat eine Figur im Ziel.'):'';SP.bis=jetzt+250}
  else{SP.letzter=r;SP.rollt=jetzt+520;SP.bis=jetzt+(r.a==='nichts'?1500:950);SP.text=r.a==='wurf'?'':r.S.wer===r.p?(ich?'Noch ein Versuch!':''):ich?'Leider kein Zug möglich.':'';klangSpiel('tock')}
  if(SP.wer[S0.wer]==='ich')BRETT.ludoSende(SP.S.sieger>=0?[0,700,2000,4000]:undefined);drawPanel();return true},
 ludoTakt(){if(SP?.k!=='ludo'||SP.fertig||SP.reihe)return;const t=Date.now();if(SP.rollt){if(t<SP.rollt)return drawPanel();SP.rollt=0;drawPanel();BRETT.ludoZeiger();return}
  const l=SP.lauf;if(l){const v=SP.zeig[l.p][l.i];if(v<l.bis){SP.zeig[l.p][l.i]=v<0?0:v+1;klangSpiel('tock')}else{const weg=SP.S.pos.some((m,q)=>m.some((u,i)=>u<0&&SP.zeig[q][i]>=0));SP.zeig=SP.S.pos.map(m=>m.slice());SP.lauf=null;if(weg)klangSpiel('platsch');else if(l.bis>39)klangSpiel('loch');SP.bis=t+450;if(SP.S.sieger>=0){SP.reihe=[];const S=SP,g=SP.S.sieger,ich=g===SP.platz;SP.siegerName=BRETT.ludoName(g);drawPanel();return setTimeout(()=>{if(SP===S)spielFertig(ich?'sieg':'verloren',['Im Ziel: '+[0,1,2,3].filter(p=>SP.wer[p]).map(p=>BRETT.ludoName(p)+' '+SP.S.pos[p].filter(u=>u>39).length).join(' · ')])},1300)}BRETT.ludoZeiger()}return drawPanel()}
  if(t<SP.bis)return;const S=SP.S,w=SP.wer[S.wer];if(w==='ich'){const L=LUDO.darf(S);if(L.length===1)BRETT.ludoTat(L[0]);else if(SP.bis){SP.bis=0;drawPanel();BRETT.ludoZeiger()}return}
  if(w==='p'){const c=SP.post[S.n];if(c!=null&&!BRETT.ludoTat(c))delete SP.post[S.n];return}
  BRETT.ludoTat(S.wurf?LUDO.wahl(S):9)},
 ludoView(){if(!SP)return[];const S=SP.S,ruhig=!SP.rollt&&!SP.lauf&&!SP.reihe&&Date.now()>=SP.bis,dran=S.wer===SP.platz&&ruhig,L=dran&&S.wurf?LUDO.darf(S):[],z=(x,y)=>'grid-area:'+(y+1)+'/'+(x+1),B=[];
  LECK.forEach(([x,y],p)=>B.push(el('div',{className:'leck'+(SP.wer[p]?'':' leer4')+(S.wer===p&&!SP.reihe?' an':''),style:`grid-area:${y+1}/${x+1}/span 4/span 4;--f:${LFARB[p][0]}`})));
  LBAHN.forEach(([x,y],i)=>B.push(el('div',{className:'lfeld'+(i%10?'':' los'),style:z(x,y)+(i%10?'':';--f:'+LFARB[i/10][0])})));
  LZIEL.forEach((l,p)=>l.forEach(([x,y],i)=>B.push(el('div',{className:'lfeld lz'+(i>=(SP.seed&2?4:2)?' zu4':''),style:z(x,y)+';--f:'+LFARB[p][0]}))));for(let p=0;p<4;p++)for(let i=0;i<(SP.seed&2?4:2);i++){const[x,y]=LUDO.ort(p,i,-1);B.push(el('div',{className:'lfeld lh',style:z(x,y)}))}
  B.push(el('div',{className:'lmitte',style:z(5,5)},'🏝️'));
  SP.zeig.forEach((m,p)=>m.forEach((v,i)=>{const[x,y]=LUDO.ort(p,i,v),k=p===SP.platz&&L.includes(i),o={className:'lfigur'+(k?' lkann':'')+(SP.lauf?.p===p&&SP.lauf.i===i?' geht':''),style:z(x,y)};B.push(el(k?'button':'div',k?{...o,ariaLabel:'Figur '+(i+1)+' ziehen',onclick:()=>{if(SP.S===S&&S.wer===SP.platz)BRETT.ludoTat(i)}}:o,el('img',{src:figurL(p),alt:'',draggable:false})))}));
  const zahl=SP.rollt?1+Math.floor(Math.random()*6):SP.letzter?.w||6,jetzt=SP.rollt?SP.letzter.p:S.wer,ich=jetzt===SP.platz;
  return[el('div',{className:'ludo'},el('div',{className:'lbrett'},B),el('div',{className:'sseite'},...[0,1,2,3].filter(p=>SP.wer[p]).map(p=>el('div',{className:'lspieler'+(p===jetzt&&!SP.reihe?' an':''),style:'--f:'+LFARB[p][0]},el('img',{src:figurL(p),alt:''}),el('b',{},BRETT.ludoName(p)),el('span',{},S.pos[p].filter(v=>v>39).length+' / '+S.pos[p].length))),
   el('button',{className:'lwurf'+(dran&&!S.wurf?' p1':''),ariaLabel:'Würfeln',disabled:!dran||!!S.wurf,onclick:()=>{if(SP.S===S)BRETT.ludoTat(9)}},wuerfelBild(zahl),el('b',{},SP.reihe?'Geschafft!':SP.rollt?'…':dran?S.wurf?'Wähle eine Figur':'Würfeln':ich?'Du bist dran':BRETT.ludoName(jetzt)+' ist dran')),
   el('div',{className:'sprech'},SP.reihe?SP.siegerName+' ist zu Hause!':SP.rollt?'Der Würfel rollt …':SP.text||(S.wurf?'Eine '+S.wurf+'!':'Wer zuerst alle Figuren im Ziel hat, gewinnt.')),
   hilfe('Mit einer 6 darf eine Figur heraus, und ihr würfelt noch einmal. Ist keine Figur unterwegs, habt ihr drei Versuche. Landet ihr genau auf einer fremden Figur, muss sie zurück nach Hause. Das Startfeld müsst ihr frei machen, solange noch Figuren zu Hause sind. Ins Ziel geht es nur mit passender Zahl, überspringen dürft ihr dort nicht.'),
   el('div',{className:'reihe sknopf'},el('button',{onclick(){if(!SP.sicher&&SP.S.n>3){SP.sicher=1;return drawPanel()}spielEnde()}},SP.sicher?'Wirklich aufhören?':'Aufhören'),hilfeKnopf())))]}});
setInterval(()=>BRETT.ludoTakt(),130);
// Ging eine Nachricht verloren, kommen die letzten Handlungen noch einmal
setInterval(()=>{if(SP?.k==='ludo'&&SP.mit==='p'&&SP.taten?.length&&!SP.fertig)BRETT.ludoSende([0])},4000);
