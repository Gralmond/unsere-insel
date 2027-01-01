// Schach in der Spielhalle: alle Regeln, der Tiergegner in drei Stärken, Brett und Züge zu zweit. Gehört zu BRETT aus spiele.js.
// Stellung z: b 64 Felder (oben links a8; + weiß, − schwarz; 1 Bauer 2 Springer 3 Läufer 4 Turm 5 Dame 6 König), w am Zug (1/−1), r Rochaderechte (1 2 weiß kurz/lang, 4 8 schwarz), e Feld für en passant, h Halbzüge ohne Schlagen
// Zug: von + nach·64 + Umwandlung·4096
const SCHACH={
 start:()=>({b:[-4,-2,-3,-5,-6,-3,-2,-4,...Array(8).fill(-1),...Array(32).fill(0),...Array(8).fill(1),4,2,3,5,6,3,2,4],w:1,r:15,e:-1,h:0}),
 SPR:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],GER:[[1,0],[-1,0],[0,1],[0,-1]],DIA:[[1,1],[1,-1],[-1,1],[-1,-1]],
 // Wird Feld i von Farbe w angegriffen?
 bedroht(b,i,w){const x=i&7,y=i>>3;for(const s of[-1,1]){const u=x+s,v=y+w;if(u>=0&&u<8&&v>=0&&v<8&&b[v*8+u]===w)return true}
  for(const[a,c]of SCHACH.SPR){const u=x+a,v=y+c;if(u>=0&&u<8&&v>=0&&v<8&&b[v*8+u]===2*w)return true}
  for(const[R,f]of[[SCHACH.GER,4],[SCHACH.DIA,3]])for(const[a,c]of R)for(let u=x+a,v=y+c,n=1;u>=0&&u<8&&v>=0&&v<8;u+=a,v+=c,n++){const q=b[v*8+u];if(!q)continue;if(q===f*w||q===5*w||n===1&&q===6*w)return true;break}
  return false},
 imSchach:(z,w=z.w)=>SCHACH.bedroht(z.b,z.b.indexOf(6*w),-w),
 // alle Züge nach Gangart, ohne auf das eigene Schach zu achten; nur: nur Schlagen und Umwandeln
 roh(z,nur){const{b,w,r,e}=z,l=[];for(let i=0;i<64;i++){const f=b[i]*w;if(f<=0)continue;const x=i&7,y=i>>3;
   if(f===1){const n=i-8*w,um=n<8||n>55,da=t=>um?l.push(i+t*64+5*4096,i+t*64+2*4096,i+t*64+4*4096,i+t*64+3*4096):l.push(i+t*64);if(!b[n]){if(!nur||um)da(n);if(!nur&&y===(w>0?6:1)&&!b[n-8*w])l.push(i+(n-8*w)*64)}for(const s of[-1,1])if(x+s>=0&&x+s<8&&(b[n+s]*w<0||n+s===e))da(n+s);continue}
   for(const[a,c]of f===2?SCHACH.SPR:f===3?SCHACH.DIA:f===4?SCHACH.GER:[...SCHACH.GER,...SCHACH.DIA])for(let u=x+a,v=y+c;u>=0&&u<8&&v>=0&&v<8;u+=a,v+=c){const t=v*8+u,q=b[t]*w;if(q>0)break;if(q<0||!nur)l.push(i+t*64);if(q<0||f===2||f===6)break}
   if(f===6&&!nur){const k=w>0?60:4,R=w>0?r:r>>2;if(i===k&&R&3&&!SCHACH.bedroht(b,k,-w)){if(R&1&&!b[k+1]&&!b[k+2]&&b[k+3]===4*w&&!SCHACH.bedroht(b,k+1,-w))l.push(k+(k+2)*64);if(R&2&&!b[k-1]&&!b[k-2]&&!b[k-3]&&b[k-4]===4*w&&!SCHACH.bedroht(b,k-1,-w))l.push(k+(k-2)*64)}}}
  return l},
 RECHT:{0:8,7:4,4:12,56:2,63:1,60:3},
 zieh(z,m){const b=z.b.slice(),w=z.w,i=m&63,t=m>>6&63,u=m>>12,f=b[i],s=b[t],a=f*w;let e=-1;b[i]=0;b[t]=u?u*w:f;if(a===1){if(t===z.e&&!s)b[t+8*w]=0;if(Math.abs(t-i)===16&&((t&7)>0&&b[t-1]===-w||(t&7)<7&&b[t+1]===-w))e=(i+t)/2}
  if(a===6&&Math.abs(t-i)===2){const g=t>i;b[g?t+1:t-2]=0;b[g?t-1:t+1]=4*w}
  return{b,w:-w,r:z.r&~(SCHACH.RECHT[i]|0)&~(SCHACH.RECHT[t]|0),e,h:a===1||s?0:z.h+1}},
 zuege:z=>SCHACH.roh(z).filter(m=>!SCHACH.imSchach(SCHACH.zieh(z,m),z.w)),
 schluessel:z=>z.b.join()+z.w+'|'+z.r+'|'+z.e,
 // matt, patt, oder ein Grund für Remis
 ende(z,alt=[]){if(!SCHACH.zuege(z).length)return SCHACH.imSchach(z)?'matt':'patt';if(z.h>=100)return'fuenfzig';const k=SCHACH.schluessel(z);if(alt.filter(q=>SCHACH.schluessel(q)===k).length>=3)return'dreimal';
  const R=z.b.map((f,i)=>[Math.abs(f),i]).filter(q=>q[0]&&q[0]!==6);if(!R.length||R.length===1&&(R[0][0]===2||R[0][0]===3)||R.every(q=>q[0]===3)&&new Set(R.map(([,i])=>(i>>3)+(i&7)&1)).size===1)return'material';return''},
 WERT:[0,100,320,330,500,900,0],
 wert(z){let s=0,n=0;for(const f of z.b)if(f)n+=SCHACH.WERT[Math.abs(f)];const spaet=n<2700;for(let i=0;i<64;i++){const f=z.b[i];if(!f)continue;const w=f>0?1:-1,a=f*w,x=i&7,y=w>0?i>>3:7-(i>>3),m=Math.abs(x-3.5)+Math.abs(y-3.5);
   s+=w*(SCHACH.WERT[a]+(a===1?(6-y)*(spaet?14:5)+(x>1&&x<6?(y===4?16:y===3?22:0):0):a===2?30-m*9:a===3?16-m*4:a===4?(y===1?18:0)+(x===3||x===4?6:0):a===5?6-m*2:spaet?24-m*8:(y===7?18:-14*(7-y))+(x===6||x===2?16:0)))}return s*z.w},
 // Gegner: 0 leicht, 1 mittel, 2 schwer (rechnet höchstens so viele Millisekunden)
 denk(z,stufe,zeit=320){const L=SCHACH.zuege(z);if(L.length<2)return L[0];const bis=performance.now()+zeit,stop={},S=SCHACH;let n=0;if(!stufe&&Math.random()<.3)return L[Math.floor(Math.random()*L.length)];
  const ord=(z,l)=>{const v=m=>{const g=Math.abs(z.b[m>>6&63]);return(g?g*10-Math.abs(z.b[m&63])+20:0)+(m>>12)*9};return l.map(m=>[v(m),m]).sort((a,b)=>b[0]-a[0]).map(q=>q[1])};
  const ruhe=(z,a,b,t)=>{const w=S.wert(z);if(w>=b||!t)return w;if(w>a)a=w;for(const m of ord(z,S.roh(z,true))){if(Math.abs(z.b[m>>6&63])===6)return 90000;const q=S.zieh(z,m);if(S.imSchach(q,z.w))continue;const v=-ruhe(q,-b,-a,t-1);if(v>=b)return v;if(v>a)a=v}return a};
  const such=(z,t,a,b,ab)=>{if(!(++n&63)&&stufe>1&&performance.now()>bis)throw stop;if(z.h>=100)return 0;if(t<=0)return ruhe(z,a,b,stufe?5:0);let da=0;for(const m of ord(z,S.roh(z))){const q=S.zieh(z,m);if(S.imSchach(q,z.w))continue;da=1;const v=-such(q,t-1,-b,-a,ab+1);if(v>=b)return v;if(v>a)a=v}return da?a:S.imSchach(z)?-50000+ab:0};
  let best=L[0],R=ord(z,L);const streu=[150,24,0][stufe],laut=new Map(L.map(m=>[m,Math.random()*(streu||5)]));
  for(let t=1;t<=(stufe>1?6:stufe+1);t++){let W=[],a=-1e9;try{for(const m of R){const v=-such(S.zieh(z,m),t-1,-1e9,stufe>1?-(a-6):1e9,1)+laut.get(m);W.push([v,m]);if(v>a)a=v}}catch(e){if(e!==stop)throw e;break}W.sort((p,q)=>q[0]-p[0]);best=W[0][1];R=W.map(q=>q[1]);if(W[0][0]>40000)break}
  return best}};
// ---------- Figuren: selbst gezeichnet, rund und schlicht ----------
const SFIGUR=['','<circle cx="50" cy="33" r="15"/><path d="M40 46h20q1 19 11 33H29q10-14 11-33z"/>',
 '<path d="M35 79q-3-17 12-31-9 1-14 10-8 1-11-8 5-19 22-28l2-11 9 8q23 9 19 36-2 12 1 24z"/><circle cx="45" cy="35" r="2.5"/>',
 '<circle cx="50" cy="14" r="6"/><path d="M50 20q21 17 12 35H38q-9-18 12-35z"/><path d="M42 55h16q1 14 9 24H33q8-10 9-24z"/><path d="M50 31v14M43 38h14" fill="none"/>',
 '<path d="M27 18h11v9h7v-9h10v9h7v-9h11v20l-8 7 4 34H31l4-34-8-7z"/>',
 '<path d="M21 31l13 15 4-26 12 23 12-23 4 26 13-15-9 48H30z"/><circle cx="20" cy="28" r="5"/><circle cx="38" cy="17" r="5"/><circle cx="62" cy="17" r="5"/><circle cx="80" cy="28" r="5"/>',
 '<path d="M46 7h8v8h8v8h-8v10h-8V23h-8v-8h8z"/><path d="M28 47q0-15 22-14 22-1 22 14 0 16-7 32H35q-7-16-7-32z"/><path d="M36 58h28" fill="none"/>'];
const SNAME=['','Bauer','Springer','Läufer','Turm','Dame','König'],sBild={};
const figur=f=>{const a=Math.abs(f),w=f>0;return sBild[f]=sBild[f]||'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="'+(w?'#fffaf0':'#5c4033')+'" stroke="'+(w?'#7a5636':'#2b1a12')+'" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">'+SFIGUR[a]+'<path d="M23 92q0-12 11-13h32q11 1 11 13z"/></g></svg>')};
const figurBildS=f=>el('img',{src:figur(f),alt:SNAME[Math.abs(f)],draggable:false});
// ---------- Partie ----------
const SSTUFE=['Leicht','Mittel','Schwer'];let schachStufe=1;try{schachStufe=Math.max(0,Math.min(2,+(localStorage.getItem('insel-schach')??1)||0))}catch(e){}
const schachStufen=()=>el('div',{className:'reihe unter'},el('span',{className:'info'},'So stark spielen die Tiere:'),...SSTUFE.map((n,i)=>el('button',{className:i===schachStufe?'p1':'',onclick(){schachStufe=i;try{localStorage.setItem('insel-schach',i)}catch(e){}drawPanel()}},n)));
const SENDE={matt:'Schachmatt!',patt:'Patt: kein Zug mehr möglich.',fuenfzig:'50 Züge lang nichts geschlagen.',dreimal:'Dreimal dieselbe Stellung.',material:'Zu wenige Figuren zum Mattsetzen.'};
Object.assign(BRETT,{
 schach(){const ich=SP.mit==='p'?SP.seed%2+1===+mode:SP.seed%2===0;Object.assign(SP,{z:SCHACH.start(),hist:[],zug:-1,ich:ich?1:-1,dran:ich?1:2,wahl:-1,umw:0,sicher:0,stufe:schachStufe});
  SP.netz=q=>{if(q.a==='zug'&&q.n===SP.hist.length&&SP.dran===2)BRETT.zieh(q.c,2);if(SP.fertig||SP.reihe)return;if(q.a==='remis'){SP.angebot=1;drawPanel()}if(q.a==='remisnein'&&SP.gefragt){SP.gefragt=0;say(gegName()+' möchte weiterspielen.',2500);drawPanel()}if(q.a==='remisja'&&SP.gefragt)BRETT.aus('remis','Ihr habt euch auf ein Remis geeinigt.')};
  SP.weg=()=>spielFertig('sieg',[gegName()+' hat aufgehört.']);BRETT.view=BRETT.schachView;openPanel('brett');drawPanel();if(SP.dran===2)BRETT.kiSchach()},
 aus(erg,text){SP.reihe=[];const S=SP;drawPanel();setTimeout(()=>{if(SP===S)spielFertig(erg,[text])},1600)},
 zieh(m,wer){if(!SP||SP.k!=='schach'||SP.fertig||SP.reihe||SP.dran!==wer||!Number.isInteger(m)||!SCHACH.zuege(SP.z).includes(m))return;const schlag=SP.z.b[m>>6&63],n=SP.hist.length;SP.hist.push(SP.z);SP.z=SCHACH.zieh(SP.z,m);SP.vor=SP.zug;SP.zug=m;SP.wahl=-1;SP.umw=0;SP.angebot=SP.gefragt=0;SP.dran=3-wer;klangSpiel(schlag?'pins':'tock');
  if(wer===1&&SP.mit==='p'){const o={a:'zug',c:m,n,p:+mode,s:SP.seed};SP.letzte=o;for(const t of[0,700,2000])setTimeout(()=>send('spiel',o),t)}
  const e=SCHACH.ende(SP.z,[...SP.hist,SP.z]);if(e)return BRETT.aus(e==='matt'?wer===1?'sieg':'verloren':'remis',SENDE[e]);if(SCHACH.imSchach(SP.z))klangSpiel('ping');drawPanel();if(SP.dran===2)BRETT.kiSchach()},
 kiSchach(){if(SP.mit==='p')return;const S=SP,n=SP.hist.length;setTimeout(()=>{if(SP===S&&SP.dran===2&&SP.hist.length===n&&!SP.reihe)BRETT.zieh(SCHACH.denk(SP.z,SP.stufe),2)},800)},
 zurueck(){if(SP.mit==='p'||SP.dran!==1||SP.reihe||SP.hist.length<2)return;SP.hist.pop();SP.z=SP.hist.pop();SP.zug=-1;SP.wahl=-1;SP.umw=0;drawPanel()},
 tipp(i){if(SP.dran!==1||SP.reihe||SP.fertig)return;const L=SCHACH.zuege(SP.z).filter(m=>(m&63)===SP.wahl&&(m>>6&63)===i);SP.umw=0;if(SP.wahl>=0&&L.length){if(L.length>1){SP.umw=L;return drawPanel()}return BRETT.zieh(L[0],1)}SP.wahl=SP.z.b[i]*SP.ich>0&&SP.wahl!==i?i:-1;drawPanel()},
 schachView(){if(!SP)return[];const z=SP.z,an=SP.dran===1&&!SP.reihe,L=an?SCHACH.zuege(z):[],ziel=new Set(L.filter(m=>(m&63)===SP.wahl).map(m=>m>>6&63)),kann=new Set(L.map(m=>m&63)),schach=SCHACH.imSchach(z)?z.b.indexOf(6*z.w):-1,weg=w=>{const voll=[0,8,2,2,2,1],l=[];for(let f=5;f;f--){const n=z.b.filter(q=>q===f*w).length;for(let k=n;k<voll[f];k++)l.push(f*w)}return l};
  const feld=i=>{const f=z.b[i],x=i&7,y=i>>3;return el('button',{className:'feld'+((x+y)%2?' dkl':'')+(i===SP.wahl?' sel':'')+(ziel.has(i)?f?' nimm':' ziel':'')+(SP.zug>=0&&((SP.zug&63)===i||(SP.zug>>6&63)===i)?' zuletzt':'')+(i===schach?' bedroht':'')+(kann.has(i)?' kann':''),ariaLabel:'abcdefgh'[x]+(8-y)+(f?' '+(f>0?'weiß ':'schwarz ')+SNAME[Math.abs(f)]:''),onclick:()=>BRETT.tipp(i)},f?figurBildS(f):'')};
  const R=[...Array(64).keys()];if(SP.ich<0)R.reverse();const zeile=w=>el('div',{className:'sweg'},weg(w).map(figurBildS)),p=SP.mit==='p';
  const lage=SP.reihe?'':schach>=0?an?'Schach! Rette deinen König.':gegName()+' steht im Schach.':an?SP.umw?'Der Bauer ist am Ziel! Was soll er werden?':SP.wahl>=0?'Wohin? Die Punkte zeigen, was geht.':'Wähle eine Figur.':'';
  return[brettKopf(SP.ich>0?'⚪':'⚫',SP.ich>0?'⚫':'⚪'),el('div',{className:'schach'},el('div',{className:'sbrett'+(an?' dran':'')},R.map(feld)),el('div',{className:'sseite'},
   el('div',{className:'sprech'},SP.reihe?'Die Partie ist vorbei.':lage||gegName()+' denkt nach …'),
   SP.umw?el('div',{className:'reihe unter'},SP.umw.map(m=>el('button',{className:'sumw',ariaLabel:SNAME[m>>12],onclick:()=>BRETT.zieh(m,1)},figurBildS((m>>12)*SP.ich)))):'',
   SP.angebot?el('div',{className:'hilfe'},gegName()+' bietet ein Remis an.',el('div',{className:'reihe'},el('button',{className:'p1',onclick(){spSend({a:'remisja'});BRETT.aus('remis','Ihr habt euch auf ein Remis geeinigt.')}},'Annehmen'),el('button',{onclick(){SP.angebot=0;spSend({a:'remisnein'});drawPanel()}},'Weiterspielen'))):'',
   el('small',{},'Geschlagen'),zeile(-SP.ich),zeile(SP.ich),
   hilfe('Bauern gehen geradeaus und schlagen schräg. Türme ziehen gerade, Läufer schräg, die Dame beides. Springer hüpfen zwei vor und eins zur Seite. Der König geht ein Feld weit. Wer den gegnerischen König so bedroht, dass er nicht mehr entkommt, gewinnt. Rochade: den König zwei Felder zur Seite ziehen.'),
   el('div',{className:'reihe sknopf'},p?el('button',{disabled:SP.gefragt||!!SP.reihe,onclick(){SP.gefragt=1;spSend({a:'remis'});say('Remis angeboten.',1800);drawPanel()}},SP.gefragt?'Remis angeboten …':'🤝 Remis anbieten'):el('button',{disabled:!an||SP.hist.length<2,onclick:()=>BRETT.zurueck()},'↩️ Zug zurück'),
    el('button',{onclick(){if(!SP.sicher&&SP.hist.length>1){SP.sicher=1;return drawPanel()}spielEnde()}},SP.sicher?'Wirklich aufgeben?':'🏳️ Aufgeben'),hilfeKnopf())))]}});
// Ging der letzte Zug unterwegs verloren, kommt er noch einmal
setInterval(()=>{if(SP?.k==='schach'&&SP.mit==='p'&&SP.dran===2&&SP.letzte&&!SP.reihe&&!SP.allein)send('spiel',SP.letzte)},5000);
