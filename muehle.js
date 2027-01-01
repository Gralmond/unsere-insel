// Mühle in der Spielhalle: Regeln, Tiergegner in drei Stärken (gleiche Einstellung wie beim Schach), Brett und Züge zu zweit. Gehört zu BRETT aus spiele.js.
// Punkte 0–23: Ring (0 außen) mal 8 plus Platz im Uhrzeigersinn ab oben links. Stand z: b Steine (1 hell beginnt, −1 dunkel), w am Zug, r noch zu setzen [hell, dunkel], h Züge ohne Schlagen
// Zug: (von+1)·625 + nach·25 + (weg+1); von −1 heißt setzen, weg −1 heißt nichts wegnehmen
const MUEHLE={
 XY:[0,1,2].flatMap(r=>[[r,r],[3,r],[6-r,r],[6-r,3],[6-r,6-r],[3,6-r],[r,6-r],[r,3]]),
 NB:[...Array(24).keys()].map(i=>{const r=i>>3,k=i&7,l=[r*8+(k+1)%8,r*8+(k+7)%8];if(k&1){if(r)l.push(i-8);if(r<2)l.push(i+8)}return l}),
 DREI:[...[0,8,16].flatMap(r=>[0,2,4,6].map(k=>[r+k,r+k+1,r+(k+2)%8])),...[1,3,5,7].map(k=>[k,k+8,k+16])],
 start:()=>({b:Array(24).fill(0),w:1,r:[9,9],h:0}),
 zu:(b,i)=>MUEHLE.VON[i].some(d=>d.every(q=>b[q]===b[i])),
 zahl:(z,w)=>z.b.filter(f=>f===w).length,
 zuege(z){const{b,w}=z,l=[],rest=z.r[w>0?0:1],neu=(von,nach)=>{const c=b.slice();if(von>=0)c[von]=0;c[nach]=w;const k=(von+1)*625+nach*25;if(!MUEHLE.zu(c,nach))return l.push(k);const g=[];for(let i=0;i<24;i++)if(c[i]===-w)g.push(i);const frei=g.filter(i=>!MUEHLE.zu(c,i));for(const i of frei.length?frei:g)l.push(k+i+1)};
  if(rest){for(let i=0;i<24;i++)if(!b[i])neu(-1,i);return l}const n=MUEHLE.zahl(z,w);if(n<3)return l;for(let i=0;i<24;i++)if(b[i]===w)for(const t of n===3?b.keys():MUEHLE.NB[i])if(!b[t])neu(i,t);return l},
 teile:m=>[Math.floor(m/625)-1,Math.floor(m/25)%25,m%25-1],
 zieh(z,m){const[v,n,g]=MUEHLE.teile(m),b=z.b.slice(),r=z.r.slice();if(v<0)r[z.w>0?0:1]--;else b[v]=0;b[n]=z.w;if(g>=0)b[g]=0;return{b,w:-z.w,r,h:v<0||g>=0?0:z.h+1}},
 ende(z,alt=[]){const w=z.w;if(MUEHLE.zahl(z,w)+z.r[w>0?0:1]<3)return'wenig';if(!MUEHLE.zuege(z).length)return'fest';if(z.h>=60)return'lang';const k=z.b.join()+z.w;if(!z.r[0]&&!z.r[1]&&alt.filter(q=>!q.r[0]&&!q.r[1]&&q.b.join()+q.w===k).length>=3)return'dreimal';return''},
 wert(z){let s=0;const{b}=z;for(let i=0;i<24;i++){const f=b[i];if(!f)continue;s+=f*(100+MUEHLE.NB[i].length*4);for(const t of MUEHLE.NB[i])if(!b[t])s+=f*4}s+=(z.r[0]-z.r[1])*100;for(const d of MUEHLE.DREI){const q=b[d[0]]+b[d[1]]+b[d[2]];if(Math.abs(q)===3)s+=q*9;else if(Math.abs(q)===2&&d.some(i=>!b[i]))s+=q*11}return s*z.w},
 denk(z,stufe,zeit=300){const M=MUEHLE,L=M.zuege(z);if(L.length<2)return L[0];if(!stufe&&Math.random()<.3)return L[Math.floor(Math.random()*L.length)];const bis=performance.now()+zeit,stop={};let n=0;const ord=l=>l.slice().sort((a,b)=>(b%25>0)-(a%25>0));
  const such=(z,t,a,b,ab)=>{if(!(++n&31)&&performance.now()>bis&&stufe>1)throw stop;const w=z.w;if(M.zahl(z,w)+z.r[w>0?0:1]<3)return-50000+ab;const l=t>0?ord(M.zuege(z)):null;if(l&&!l.length)return-50000+ab;if(!l)return M.wert(z);for(const m of l){const v=-such(M.zieh(z,m),t-1,-b,-a,ab+1);if(v>=b)return v;if(v>a)a=v}return a};
  const laut=new Map(L.map(m=>[m,Math.random()*[90,14,4][stufe]]));let R=ord(L),best=R[0];for(let t=1;t<=(stufe>1?9:stufe+1);t++){const W=[];let a=-1e9;try{for(const m of R){const v=-such(M.zieh(z,m),t-1,-1e9,-(a-100),1)+laut.get(m);W.push([v,m]);if(v>a)a=v}}catch(e){if(e!==stop)throw e;break}W.sort((p,q)=>q[0]-p[0]);best=W[0][1];R=W.map(q=>q[1]);if(W[0][0]>40000)break}return best}};
MUEHLE.VON=MUEHLE.XY.map((_,i)=>MUEHLE.DREI.filter(d=>d.includes(i)));
const MENDE={wenig:['Nur noch zwei Steine übrig.'],fest:['Kein Zug mehr möglich.'],lang:['Lange nichts mehr geschlagen.'],dreimal:['Dreimal dieselbe Stellung.']};
const steinBild=w=>el('i',{className:'mstein'+(w>0?'':' dkl')});
Object.assign(BRETT,{
 muehle(){const ich=SP.mit==='p'?SP.seed%2+1===+mode:SP.seed%2===0;Object.assign(SP,{z:MUEHLE.start(),hist:[],zug:-1,ich:ich?1:-1,dran:ich?1:2,wahl:-1,nimm:null,sicher:0,stufe:schachStufe});
  SP.netz=q=>{if(q.a==='zug'&&q.n===SP.hist.length&&SP.dran===2)BRETT.ziehM(q.c,2)};SP.weg=()=>spielFertig('sieg',[gegName()+' hat aufgehört.']);BRETT.view=BRETT.muehleView;openPanel('brett');drawPanel();if(SP.dran===2)BRETT.kiMuehle()},
 ziehM(m,wer){if(!SP||SP.k!=='muehle'||SP.fertig||SP.reihe||SP.dran!==wer||!Number.isInteger(m)||!MUEHLE.zuege(SP.z).includes(m))return;const n=SP.hist.length;SP.hist.push(SP.z);SP.z=MUEHLE.zieh(SP.z,m);SP.zug=m;SP.wahl=-1;SP.nimm=null;SP.dran=3-wer;klangSpiel(m%25?'loch':'tock');
  if(wer===1&&SP.mit==='p'){const o={a:'zug',c:m,n,p:+mode,s:SP.seed};SP.letzte=o;for(const t of[0,700,2000])setTimeout(()=>send('spiel',o),t)}
  const e=MUEHLE.ende(SP.z,[...SP.hist,SP.z]);if(e)return BRETT.aus(e==='wenig'||e==='fest'?wer===1?'sieg':'verloren':'remis',MENDE[e][0]);drawPanel();if(SP.dran===2)BRETT.kiMuehle()},
 kiMuehle(){if(SP.mit==='p')return;const S=SP,n=SP.hist.length;setTimeout(()=>{if(SP===S&&SP.dran===2&&SP.hist.length===n&&!SP.reihe)BRETT.ziehM(MUEHLE.denk(SP.z,SP.stufe),2)},850)},
 zurueckM(){if(SP.mit==='p'||SP.dran!==1||SP.reihe||SP.hist.length<2)return;SP.hist.pop();SP.z=SP.hist.pop();SP.zug=-1;SP.wahl=-1;SP.nimm=null;drawPanel()},
 // Ein Tipp aufs Brett: setzen, Stein wählen, Ziel wählen oder nach einer Mühle wegnehmen
 tippM(i){if(SP.dran!==1||SP.reihe||SP.fertig)return;const L=MUEHLE.zuege(SP.z),T=MUEHLE.teile;if(SP.nimm){const m=SP.nimm.find(q=>T(q)[2]===i);if(m)return BRETT.ziehM(m,1);if(T(SP.nimm[0])[0]>=0||T(SP.nimm[0])[1]===i){SP.nimm=null;SP.wahl=-1;drawPanel()}return}
  const setzen=SP.z.r[SP.ich>0?0:1]>0,l=L.filter(m=>{const[v,n]=T(m);return n===i&&v===(setzen?-1:SP.wahl)});if(l.length&&(setzen||SP.wahl>=0)){if(T(l[0])[2]>=0){SP.nimm=l;klangSpiel('ping');return drawPanel()}return BRETT.ziehM(l[0],1)}
  if(setzen)return;SP.wahl=SP.z.b[i]===SP.ich&&SP.wahl!==i&&L.some(m=>T(m)[0]===i)?i:-1;drawPanel()},
 muehleView(){if(!SP)return[];const T=MUEHLE.teile,an=SP.dran===1&&!SP.reihe,L=an?MUEHLE.zuege(SP.z):[],nehm=SP.nimm,zn=nehm?T(nehm[0]):null,b=SP.z.b.slice(),k=SP.ich>0?0:1,setzen=SP.z.r[k]>0,[v0,n0,g0]=SP.zug>=0?T(SP.zug):[-1,-1,-1],r=SP.z.r.slice();if(zn){if(zn[0]>=0)b[zn[0]]=0;else r[k]--;b[zn[1]]=SP.ich}
  const ziel=new Set(nehm?nehm.map(m=>T(m)[2]):L.filter(m=>T(m)[0]===(setzen?-1:SP.wahl)).map(m=>T(m)[1])),kann=new Set(!setzen&&!nehm?L.map(m=>T(m)[0]):[]),P=q=>(q*15+5)+'%';
  const punkt=([x,y],i)=>el('button',{className:'mpunkt'+(b[i]?' voll':'')+(nehm&&ziel.has(i)?' nimm':!nehm&&ziel.has(i)&&(!setzen||an)?' ziel':'')+(i===SP.wahl&&!nehm?' sel':'')+(kann.has(i)?' kann':'')+(!nehm&&(i===v0||i===n0)?' zuletzt':'')+(!nehm&&i===g0?' fort':''),style:`left:${P(x)};top:${P(y)}`,ariaLabel:'Punkt '+(i+1)+(b[i]?b[i]>0?', heller Stein':', dunkler Stein':''),padNach:(dx,dy)=>{const j=MUEHLE.NB[i].find(j=>{const[u,v]=MUEHLE.XY[j];return Math.sign(u-x)===dx&&Math.sign(v-y)===dy});return j==null?null:document.querySelectorAll('.mpunkt')[j]},onclick:()=>BRETT.tippM(i)},b[i]?steinBild(b[i]):'');
  const linien='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke="#7a5230" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><rect x="5" y="5" width="90" height="90"/><rect x="20" y="20" width="60" height="60"/><rect x="35" y="35" width="30" height="30"/><path d="M50 5v30M50 65v30M5 50h30M65 50h30"/></g></svg>';
  const vorrat=w=>el('div',{className:'mvor'},el('b',{},w===SP.ich?'Du':gegName()),el('span',{},r[w>0?0:1]?[...Array(r[w>0?0:1])].map(()=>steinBild(w)):b.filter(f=>f===w).length+' Steine')),drei=MUEHLE.zahl(SP.z,SP.ich)===3&&!setzen;
  return[brettKopf(SP.ich>0?'⚪':'⚫',SP.ich>0?'⚫':'⚪'),el('div',{className:'schach'},el('div',{className:'mbrett'+(an?' dran':''),style:`background-image:url("data:image/svg+xml,${encodeURIComponent(linien)}")`},MUEHLE.XY.map(punkt)),el('div',{className:'sseite'},
   el('div',{className:'sprech'},SP.reihe?'Die Partie ist vorbei.':!an?gegName()+' denkt nach …':nehm?'Mühle! Nimm einen markierten Stein weg.':setzen?'Setze einen Stein auf einen freien Punkt.':SP.wahl>=0?'Wohin? Die Punkte zeigen, was geht.':drei?'Nur noch drei Steine: Du darfst springen!':'Wähle einen Stein zum Ziehen.'),
   vorrat(SP.ich),vorrat(-SP.ich),
   hilfe('Setzt abwechselnd eure neun Steine. Danach zieht ihr entlang der Linien zum nächsten freien Punkt. Drei Steine in einer Reihe sind eine Mühle: Ihr dürft einen fremden Stein wegnehmen, aber keinen aus einer Mühle, solange es andere gibt. Mit nur drei Steinen dürft ihr springen. Wer nur noch zwei Steine hat oder nicht mehr ziehen kann, verliert.'),
   el('div',{className:'reihe sknopf'},SP.mit==='p'?'':el('button',{disabled:!an||SP.hist.length<2,onclick:()=>BRETT.zurueckM()},'↩️ Zug zurück'),el('button',{onclick(){if(!SP.sicher&&SP.hist.length>1){SP.sicher=1;return drawPanel()}spielEnde()}},SP.sicher?'Wirklich aufgeben?':'🏳️ Aufgeben'),hilfeKnopf())))]}});
// Ging der letzte Zug unterwegs verloren, kommt er noch einmal
setInterval(()=>{if(SP?.k==='muehle'&&SP.mit==='p'&&SP.dran===2&&SP.letzte&&!SP.reihe&&!SP.allein)send('spiel',SP.letzte)},5000);
