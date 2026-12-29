// Spielinhalte: Fische, Köder, Ruten, Supermarkt, Lexikon, Tagesaufgaben.
// Wird vor dem Hauptskript geladen und greift erst zur Laufzeit auf dessen Werte zu.

// ---------- Fische ----------
// id, Name, Gewässer (r Fluss, t Teich, m Meer), Seltenheit 1-4, kleinste/größte Länge in cm, Preis, Zeit ('' immer, n nachts, d tagsüber), Zeichnung
const FISH=[
 ['stichling','Stichling','r',1,4,9,6,'',{c:'#8fb3a0',b:'#f0c8a8',l:.8,h:.7}],
 ['forelle','Bachforelle','r',1,20,55,12,'',{c:'#a98a4e',b:'#f3e3b8',p:'dots',pc:'#c8483a'}],
 ['barbe','Barbe','r',1,25,80,13,'',{c:'#9a8a5a',b:'#efe2bd',l:1.1,h:.75,bart:1}],
 ['aesche','Äsche','r',2,25,55,24,'',{c:'#7f97ad',b:'#e6edf2',fin:'#b0608a',f:1.6}],
 ['krebs','Flusskrebs','r',2,8,18,28,'',{art:'krebs',c:'#b5532f'}],
 ['lachs','Lachs','r',2,50,120,34,'d',{c:'#8fa0b5',b:'#f6b6a0',l:1.15}],
 ['aal','Aal','r',2,40,110,36,'n',{art:'aal',c:'#4f5b46'}],
 ['huchen','Huchen','r',3,60,140,85,'',{c:'#a8745a',b:'#f2ddc6',l:1.25,h:.75,p:'dots',pc:'#5a3a30'}],
 ['wels','Wels','r',4,90,240,210,'n',{c:'#59606a',b:'#c9c6b4',l:1.25,h:.95,bart:1}],
 ['rotauge','Rotauge','t',1,12,40,9,'',{c:'#9fb4c4',b:'#eef4f7',fin:'#e0573f',eye:'#e0573f'}],
 ['barsch','Flussbarsch','t',1,12,45,11,'',{c:'#8f9f4d',b:'#eee7bd',fin:'#e8703a',p:'bars',pc:'#4f5f2e'}],
 ['karpfen','Karpfen','t',1,30,95,14,'',{c:'#b98a45',b:'#f0dcab',h:1.15,p:'scales'}],
 ['schleie','Schleie','t',2,20,60,24,'',{c:'#6d8045',b:'#c9c77e',h:1.05}],
 ['goldfisch','Goldfisch','t',2,8,25,30,'',{c:'#ff8f2e',b:'#ffd08a',l:.8,h:1.05,f:1.4}],
 ['hecht','Hecht','t',2,45,130,42,'d',{c:'#6f8f5a',b:'#e9e6bd',l:1.35,h:.62,p:'dots',pc:'#dfe39a'}],
 ['zander','Zander','t',3,40,110,72,'n',{c:'#8a9584',b:'#ece9d6',l:1.2,h:.75,p:'bars',pc:'#5c6758'}],
 ['koi','Koi','t',3,35,90,95,'',{c:'#fff6ec',b:'#ffffff',p:'koi',pc:'#ee5a35',fin:'#f7b79f'}],
 ['goldkarpfen','Goldener Karpfen','t',4,60,120,260,'',{c:'#f2b928',b:'#fff0a8',h:1.15,p:'scales',f:1.4}],
 ['sardine','Sardine','m',1,10,24,7,'',{c:'#5f8fb8',b:'#e8f1f7',l:.95,h:.6}],
 ['hering','Hering','m',1,18,40,9,'',{c:'#6fa0a8',b:'#eef5f5',l:1.05,h:.68}],
 ['makrele','Makrele','m',1,25,55,13,'',{c:'#3f86a0',b:'#e9f3f3',l:1.15,h:.68,p:'bars',pc:'#23566e'}],
 ['scholle','Scholle','m',1,20,60,15,'',{art:'flach',c:'#b08a5a',pc:'#f08a3a'}],
 ['dorade','Dorade','m',2,25,70,28,'',{c:'#a8b6c2',b:'#f4f7f9',h:1.15,fin:'#e0b34a'}],
 ['clownfisch','Clownfisch','m',2,6,12,38,'',{c:'#ff7f2a',b:'#ff9a4d',l:.8,h:1,p:'white'}],
 ['kugelfisch','Kugelfisch','m',2,15,45,40,'',{art:'kugel',c:'#e2b94f'}],
 ['doktorfisch','Doktorfisch','m',2,12,30,42,'d',{c:'#2f6fe0',b:'#4f90f5',fin:'#ffd23a',h:1.1}],
 ['tintenfisch','Tintenfisch','m',2,20,60,44,'n',{art:'tinte',c:'#e58ca6'}],
 ['seepferd','Seepferdchen','m',3,6,20,78,'',{art:'pferd',c:'#f2a93c'}],
 ['rochen','Rochen','m',3,50,160,92,'',{art:'rochen',c:'#7a86a0'}],
 ['thunfisch','Thunfisch','m',3,90,260,120,'',{c:'#34557f',b:'#d9e3ea',l:1.2,h:.95,fin:'#f0c23f'}],
 ['laterne','Laternenfisch','m',4,20,70,230,'n',{c:'#4a3f6b',b:'#6d5f95',h:1.25,l:.9,lampe:1}],
 ['hai','Blauhai','m',4,150,380,300,'',{art:'hai',c:'#5d86b8'}]
].map(a=>({id:a[0],n:a[1],w:a[2],r:a[3],min:a[4],max:a[5],p:a[6],t:a[7],d:a[8]}));
const fishOf=id=>FISH.find(f=>f.id===id);
const WATER_NAME={r:'Fluss',t:'Teich',m:'Meer'},RARE=['','Häufig','Ungewöhnlich','Selten','Legendär'];
const BAITS=[
 {id:'brot',n:'Brotkrumen',i:'🍞',d:'Kostenlos und immer dabei',w:[72,25,3,0]},
 {id:'wurm',n:'Wurm',i:'🪱',d:'Mehr ungewöhnliche Fische',w:[45,40,13,2],p:20},
 {id:'garnele',n:'Garnele',i:'🦐',d:'Gute Chance auf seltene Fische',w:[22,40,30,8],p:60},
 {id:'glitzer',n:'Glitzerköder',i:'✨',d:'Lockt Legenden an',w:[5,25,45,25],p:160}];
const RODS=[
 {n:'Holzrute',d:'Eure erste Angel',p:0},
 {n:'Bambusrute',d:'Holt schneller ein, Schnur hält mehr aus',p:250},
 {n:'Profirute',d:'Fische beißen schneller',p:900},
 {n:'Goldrute',d:'Bändigt auch Legenden',p:2800}];

const isNight=()=>{const h=new Date().getHours();return h>=18||h<6};
const waterAt=(x,y)=>landmap[x+'_'+y]==='w'?'t':!land(x,y)?'m':(x-27)**2/9+(y-10)**2/5<1?'t':'r';
function pickFish(p,w){
 const b=BAITS.find(q=>q.id===baitOf(p)),night=isNight(),ok=FISH.filter(f=>f.w===w&&(!f.t||(f.t==='n')===night));
 let z=Math.random()*100,r=0;while(r<3&&(z-=b.w[r])>=0)r++;
 for(let q=r+1;q>0;q--){const l=ok.filter(f=>f.r===q);if(l.length)return l[Math.floor(Math.random()*l.length)]}
 return ok[0]}
// gewählter Köder; ohne Vorrat gibt es Brotkrumen
const baitOf=p=>{const b=stats[p].bait;return b&&b!=='brot'&&have('b:'+b)>0?b:'brot'};

// ---------- Einholen: Taste halten, bei „Loslassen!“ loslassen ----------
const held={};
const HOLD=['KeyE','Space','Enter','NumpadEnter'];
function hook(p,f){
 const now=Date.now();f.fish=pickFish(p,waterAt(Math.floor(f.x),Math.floor(f.y)));f.reel={pr:.25,te:0,pull:false,next:now+1100};
 const b=baitOf(p);if(b!=='brot')pay(p,{['b:'+b]:1});
 $('reel').style.display='block'}
function endReel(p){delete fishing[p];$('reel').style.display='none'}
function reelStep(p,dt){
 const f=fishing[p];if(!f||!f.reel){if($('reel').style.display==='block')$('reel').style.display='none';return}
 const r=f.reel,now=Date.now(),rar=f.fish.r,rod=stats[p].rod||0,hold=HOLD.some(k=>keys[k]);
 if(now>r.next){r.pull=!r.pull;r.next=now+(r.pull?420+rar*130+Math.random()*250:1500-rar*170+Math.random()*900)}
 if(r.pull){r.te+=hold?dt*1.15/(1+rod*.22):-dt*1.3;r.pr-=hold?0:dt*.03}
 else{r.te-=dt*.7;r.pr+=hold?dt*.36*(1+rod*.16)/(1+.24*(rar-1)):-dt*.1}
 r.te=Math.max(0,r.te);
 $('reel').className='box'+(r.pull?' pull':'');$('reelT').textContent=r.pull?'Loslassen!':hold?'Einholen …':'E gedrückt halten!';
 $('reelP').style.width=Math.min(100,r.pr*100)+'%';$('reelS').style.width=Math.min(100,r.te*100)+'%';
 if(r.te>=1){endReel(p);return say('Die Schnur ist gerissen!')}
 if(r.pr<=0){endReel(p);return say('Der Fisch hat sich losgerissen.')}
 if(r.pr>=1){const x=f.fish;endReel(p);caught(p,x)}}
function caught(p,x){
 const cm=Math.round(x.min+(x.max-x.min)*Math.pow(Math.random(),1.7)),s=stats[p],all=recOf(x.id),neu=!all;
 s.rec=s.rec||{};const o=s.rec[x.id];s.rec[x.id]=o?[Math.max(o[0],cm),o[1]+1,o[2]]:[cm,1,Date.now()];
 s.got['f:'+x.id]=(s.got['f:'+x.id]||0)+1;s.got.nfish=(s.got.nfish||0)+1;
 if(neu)s.got.coin=(s.got.coin||0)+x.r*15;
 bump(p,'fish',1);savePlayer(p);held[p]={i:FISH.indexOf(x),until:Date.now()+3200};
 const best=!neu&&cm>all.cm;
 $('catch').replaceChildren(pic(x),el('div',{},el('b',{},x.n),el('div',{},cm+' cm · '+RARE[x.r]),neu?el('div',{className:'neu'},'Neu im Lexikon! +'+x.r*15+' ',pearl()):best?el('div',{className:'neu'},'Neuer Rekord!'):''));
 $('catch').style.display='flex';clearTimeout(caught.t);caught.t=setTimeout(()=>$('catch').style.display='none',3600)}
// gemeinsamer Lexikon-Eintrag beider Spieler
function recOf(id){const a=stats[1].rec?.[id],b=stats[2].rec?.[id];if(!a&&!b)return null;
 const big=!b||(a&&a[0]>=b[0])?1:2,early=!b||(a&&a[2]<=b[2])?1:2;
 return{cm:Math.max(a?.[0]||0,b?.[0]||0),n:(a?.[1]||0)+(b?.[1]||0),big,early}}
const savePlayer=p=>save('players/p'+p,clone(stats[p]));
const known=()=>FISH.filter(f=>recOf(f.id)).length;
const fishStock=()=>Math.max(0,have('fish'))+FISH.reduce((s,f)=>s+Math.max(0,have('f:'+f.id)),0);

// ---------- Zeichnungen ----------
function fishSvg({d}){
 const c=d.c,b=d.b||c,ink='#3c2b22',eye=(x,y,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${d.eye||'#fff'}"/><circle cx="${x-.6}" cy="${y}" r="${r*.62}" fill="#1b1412"/>`,
  wrap=s=>`<svg viewBox="0 0 120 76" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
 if(d.art==='aal')return wrap(`<path d="M12 40C28 18 42 58 60 40S92 22 108 38" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/><path d="M14 43C28 24 42 62 60 45S92 28 106 42" fill="none" stroke="#d8d3a0" stroke-width="4" stroke-linecap="round"/>${eye(13,37,3)}`);
 if(d.art==='krebs')return wrap(`<g stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M46 48l-12 12M56 50l-6 14M68 50l6 14M78 48l12 12M44 34L28 24M80 34l16-10"/></g><ellipse cx="22" cy="19" rx="12" ry="9" fill="${c}"/><ellipse cx="102" cy="19" rx="12" ry="9" fill="${c}"/><path d="M14 13l9 6-11 3zM110 13l-9 6 11 3z" fill="#fff8e6"/><ellipse cx="62" cy="42" rx="24" ry="16" fill="${c}"/><ellipse cx="62" cy="38" rx="16" ry="7" fill="#fff" opacity=".22"/>${eye(54,28)}${eye(70,28)}`);
 if(d.art==='flach')return wrap(`<path d="M92 38l20-13v26z" fill="${c}"/><ellipse cx="55" cy="38" rx="42" ry="26" fill="${c}"/><ellipse cx="55" cy="38" rx="33" ry="18" fill="#fff" opacity=".18"/>${[[44,26],[62,46],[74,30],[40,50],[58,33]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="3.4" fill="${d.pc}"/>`).join('')}${eye(22,32,3.6)}${eye(29,25,3.6)}`);
 if(d.art==='kugel')return wrap(`${[...Array(14)].map((_,i)=>{const a=i/14*6.283,x=56+Math.cos(a)*30,y=38+Math.sin(a)*30;return`<path d="M${x} ${y}L${56+Math.cos(a)*38} ${38+Math.sin(a)*36}" stroke="#b98a2c" stroke-width="3" stroke-linecap="round"/>`}).join('')}<path d="M84 38l22-11v22z" fill="#c99a38"/><circle cx="56" cy="38" r="30" fill="${c}"/><path d="M28 46a30 30 0 0 0 56 0z" fill="#fff6dc"/>${eye(38,32,5.5)}<ellipse cx="29" cy="43" rx="3.5" ry="4.5" fill="#c0703a"/>`);
 if(d.art==='tinte')return wrap(`<g stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M44 48c-4 10-12 8-14 18M53 50c-2 10-6 10-6 20M64 50c2 10 6 10 6 20M74 48c4 10 12 8 14 18"/></g><path d="M59 4c22 6 24 48 0 50-24-2-22-44 0-50z" fill="${c}"/><path d="M42 22L28 14l8 18zM76 22l14-8-8 18z" fill="${c}"/><ellipse cx="52" cy="20" rx="5" ry="9" fill="#fff" opacity=".3"/>${eye(50,40,5)}${eye(68,40,5)}`);
 if(d.art==='pferd')return wrap(`<path d="M52 20c-6 16 18 20 12 36-3 9-15 9-15 1 0-5 6-6 8-2" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/><path d="M56 16L34 22" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="57" cy="16" r="11" fill="${c}"/><path d="M58 4l3-3 3 5 5-1-1 7zM68 36l11-5-1 14z" fill="#ffd98a"/>${eye(53,14,3.6)}`);
 if(d.art==='rochen')return wrap(`<path d="M74 40q26 4 40 20" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 6C74 14 98 30 84 44 72 56 34 72 44 48 20 50 8 44 14 34 24 28 38 24 50 6z" fill="${c}"/><ellipse cx="52" cy="34" rx="14" ry="9" fill="#fff" opacity=".18"/>${eye(28,33,3.4)}${eye(36,44,3.4)}`);
 if(d.art==='hai')return wrap(`<path d="M88 38l22-22-4 22 6 14z" fill="${c}"/><path d="M48 20l12-18 10 20z" fill="${c}"/><path d="M4 40C24 14 70 14 96 38 70 60 26 58 4 40z" fill="${c}"/><path d="M4 41c22 6 60 8 88 0-24 18-66 18-88 0z" fill="#eef4f8"/><path d="M50 50l-6 18 18-14z" fill="${c}"/><path d="M36 32v12M41 32v12M46 32v12" stroke="#3f6694" stroke-width="2"/><path d="M14 45q8 5 16 1" stroke="${ink}" stroke-width="2" fill="none"/>${eye(22,34,3.4)}`);
 const l=(d.l||1)*35,h=(d.h||1)*21,cx=54,cy=39,x0=cx-l,x1=cx+l*.9,fin=d.fin||c,f=d.f||1,
  body=`M${x0} ${cy}C${x0+l*.35} ${cy-h*1.15} ${cx+l*.35} ${cy-h*1.1} ${x1} ${cy-3}V${cy+3}C${cx+l*.35} ${cy+h*1.1} ${x0+l*.35} ${cy+h*1.15} ${x0} ${cy}z`,id='k'+Math.random().toString(36).slice(2);
 let p='';const pc=d.pc;
 if(d.p==='dots')p=[[-.3,-.35],[0,-.5],[.3,-.3],[.5,-.05],[.12,-.08],[-.12,.1],[.32,.22]].map(q=>`<circle cx="${cx+q[0]*l}" cy="${cy+q[1]*h}" r="2.6" fill="${pc}"/>`).join('');
 if(d.p==='bars')p=[-.25,.05,.35,.6].map(q=>`<path d="M${cx+q*l} ${cy-h}q5 ${h*.7} 0 ${h*1.25}" stroke="${pc}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
 if(d.p==='white')p=[-.4,.12,.62].map(q=>`<path d="M${cx+q*l} ${cy-h}q6 ${h} 0 ${h*2}" stroke="#fff" stroke-width="8" fill="none"/>`).join('');
 if(d.p==='koi')p=`<circle cx="${cx-l*.5}" cy="${cy-h*.45}" r="9" fill="${pc}"/><ellipse cx="${cx+l*.1}" cy="${cy-h*.35}" rx="13" ry="8" fill="${pc}"/><circle cx="${cx+l*.62}" cy="${cy-1}" r="6" fill="${pc}"/>`;
 if(d.p==='scales')p=[...Array(9)].map((_,i)=>`<path d="M${cx-l*.2+(i%3)*l*.26} ${cy-h*.4+Math.floor(i/3)*h*.32}q5 4 0 8" stroke="#fff" opacity=".5" stroke-width="2" fill="none"/>`).join('');
 return wrap(`${d.lampe?`<path d="M${cx-l*.5} ${cy-h*.7}C${cx-l*.6} 2 ${x0-4} 4 ${x0-6} 16" stroke="${c}" stroke-width="3" fill="none"/><circle cx="${x0-6}" cy="18" r="8" fill="#fff27a" opacity=".45"/><circle cx="${x0-6}" cy="18" r="4.5" fill="#fff9b8"/>`:''}
 <path d="M${x1-6} ${cy}L${x1+17*f} ${cy-15*f}Q${x1+9*f} ${cy} ${x1+17*f} ${cy+15*f}z" fill="${fin}"/><path d="M${cx-l*.25} ${cy-h*.7}Q${cx+l*.1} ${cy-h*.8-13*f} ${cx+l*.5} ${cy-h*.45}z" fill="${fin}"/><path d="M${cx-l*.05} ${cy+h*.7}l7 ${10*f} 10 ${-12*f}z" fill="${fin}"/>
 <clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${c}" stroke="#3c2b2233" stroke-width="1.6"/><g clip-path="url(#${id})"><ellipse cx="${cx-3}" cy="${cy+h*.95}" rx="${l}" ry="${h*.72}" fill="${b}"/>${p}<ellipse cx="${cx-l*.1}" cy="${cy-h*.62}" rx="${l*.5}" ry="${h*.16}" fill="#fff" opacity=".4"/></g>
 <path d="M${cx-l*.2} ${cy+3}q12 2 ${10} ${9*f}q-9 1 -12 -6z" fill="${fin}" stroke="#0002"/>${d.bart?`<path d="M${x0+3} ${cy+3}q-4 8 -9 9M${x0+6} ${cy+5}q0 8 -3 12" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`:''}${eye(x0+l*.36,cy-h*.18,Math.max(3.4,h*.22))}`)}

// ---------- kleine Bausteine für die Oberfläche (Texte nie als HTML) ----------
function el(t,o={},...k){const e=document.createElement(t);Object.assign(e,o);for(const c of k.flat())if(c!==''&&c!=null)e.append(c);return e}
const pearl=()=>el('i',{className:'perle'});
function pic(x){const e=el('span',{className:'pic'});e.innerHTML=fishSvg(x);return e} // nur eigene, feste Zeichnungen
const money=n=>el('span',{className:'geld'},n.toLocaleString('de-AT')+' ',pearl());

let panel=null,tab='';
function openPanel(k,t){
 if(!mode||!ready)return;if(fishing[+mode])endReel(+mode);
 for(const q in keys)keys[q]=false;panel=k;tab=t||{shop:'sell',lex:'alle',kat:'strand',rat:'stufe',inv:'vorrat',bauen:'wege',mode:'t',gard:'stil'}[k]||'';$('panel').style.display='flex';drawPanel()}
function closePanel(){panel=null;$('panel').style.display='none';if(mode)bar()}
const TITLE={shop:'🛒 Supermarkt',lex:'📖 Insel-Lexikon',day:'📋 Tagesaufgaben'};
let drawn='';
function drawPanel(){
 if(!panel)return;const top=$('panelB').scrollTop,p=+mode;
 $('panelT').textContent=TITLE[panel];$('panelM').replaceChildren(money(coins()));
 const tabs={shop:[['sell','Verkaufen'],['buy','Angeln und Material'],['moebel','Möbel']],lex:[['alle','Alle'],['r','Fluss'],['t','Teich'],['m','Meer']],kat:[...Object.entries(SETS),['extra','Extras']],inv:INVTABS,bauen:BAUTABS,rat:[['stufe','Inselstufe'],['karte','Karte und Gebiete']],mode:CTABS,gard:[['stil','Aussehen'],...CTABS]}[panel]||[];
 $('panelN').replaceChildren(...tabs.map(([k,n])=>el('button',{className:k===tab?'p1':'',onclick(){tab=k;drawPanel();$('panelB').scrollTop=0}},n)));
 $('panelB').replaceChildren(...{shop:{buy:buyView,moebel:furnView}[tab]||sellView,home:homeView,kat:katView,craft:craftView,rat:ratView,inv:invView,bauen:bauMenu,pause:pauseView,mode:clothView,gard:clothView,lex:lexView,job:jobView,fab:fabView,tier:tierView,bag:bagView,day:dayView}[panel](p));
 $('panelB').scrollTop=top;drawn=snap()}
// neu zeichnen, wenn der andere etwas verändert hat
const snap=()=>JSON.stringify([stats,today(),panel==='home'?[rooms[myRoom()],tiles[myRoom()]]:panel==='fab'?Math.floor(Date.now()/4000):0]);
setInterval(()=>{if(panel&&snap()!==drawn)drawPanel()},700);

// ---------- Supermarkt ----------
const coins=()=>Math.max(0,have('coin'));
const GOODS=[['wood','Holz',2],['stone','Stein',3],['berry','Obst',4],['veg','Möhre',8],['fish','Kleiner Fisch',10],['brett','Bretter',7],['ziegel','Ziegel',10],['bier','Inselbräu',26]];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dice=(s,n)=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return(h>>>0)%n};
// jeden Tag sind eine Ware und eine Fischart besonders gefragt (doppelter Preis)
const hot=()=>[GOODS[dice(today()+'ware',4)][0],'f:'+FISH.filter(f=>f.r<3)[dice(today()+'fisch',FISH.filter(f=>f.r<3).length)].id];
function sell(p,key,n,price){n=Math.min(n,have(key));if(n<=0)return;const s=stats[p],g=n*price;
 s.spent[key]=(s.spent[key]||0)+n;s.got.coin=(s.got.coin||0)+g;s.got.sold=(s.got.sold||0)+g;bump(p,'sell',g);savePlayer(p);say('Verkauft: +'+g+' Perlen',1500);drawPanel()}
function buy(p,price,fn){if(coins()<price)return say('Dafür habt ihr noch nicht genug Perlen.');
 const s=stats[p],l=shopLvl(),laden=panel==='shop';s.spent.coin=(s.spent.coin||0)+price;fn(s);if(laden){s.got.shop=(s.got.shop||0)+price;shopPaid(p,l)}savePlayer(p);drawPanel()}
const row=(icon,name,sub,...right)=>el('div',{className:'ware'},el('span',{className:'ic'},icon),el('div',{className:'mid'},el('b',{},name),el('small',{},sub)),...right);
function sellView(p){
 const h=hot(),out=[shopKopf()],items=[...GOODS.map(([k,n,c])=>({k,n,c,i:RES[k]})),...FISH.map(f=>({k:'f:'+f.id,n:f.n,c:f.p,i:pic(f)}))];
 const hs=items.filter(q=>h.includes(q.k)).map(q=>q.n);
 out.push(el('p',{className:'info'},'Heute besonders gefragt (doppelter Preis): ',el('b',{},hs.join(' und '))));
 let any=0,fishSum=0;
 for(const q of items){const n=have(q.k);if(n<=0)continue;any++;const c=Math.round(q.c*(h.includes(q.k)?2:1)*(q.k==='bier'?brauPreis(p):1));if(q.k[0]==='f')fishSum+=n*c;
  out.push(row(q.i,q.n+' × '+n,c+' Perlen pro Stück'+(h.includes(q.k)?' · gefragt!':''),el('button',{onclick:()=>sell(p,q.k,1,c)},'1 verkaufen'),el('button',{className:'p1',onclick:()=>sell(p,q.k,n,c)},'Alle +'+n*c+' ',pearl())))}
 if(!any)out.push(el('p',{className:'info'},'Euer Lager ist leer. Geht angeln, ernten oder sammeln und kommt wieder!'));
 return out}
function buyView(p){
 const rod=stats[p].rod||0,l=shopLvl(),out=[shopKopf(),el('h3',{},'Köder (für euch beide, je 5 Stück)')];
 for(const b of BAITS.slice(1))out.push(row(b.i,b.n,b.d+' · Vorrat: '+Math.max(0,have('b:'+b.id)),BAITS.indexOf(b)>l?abLaden(BAITS.indexOf(b)):el('button',{className:'p1',onclick:()=>buy(p,b.p,s=>{s.got['b:'+b.id]=(s.got['b:'+b.id]||0)+5;if(!s.bait||s.bait==='brot')s.bait=b.id;say(b.n+' × 5 gekauft',1500)})},b.p+' ',pearl())));
 out.push(el('h3',{},'Deine Angelrute'));
 RODS.forEach((r,i)=>{if(i)out.push(row('🎣',r.n,r.d,i<=rod?el('span',{className:'ok'},'✓ gekauft'):i>l?abLaden(i):i===rod+1?el('button',{className:'p1',onclick:()=>buy(p,r.p,s=>{s.rod=i;say(r.n+' gekauft!',2000)})},r.p+' ',pearl()):el('span',{className:'zu'},'erst '+RODS[i-1].n)))});
 out.push(el('h3',{},'Baumaterial (je 10 Stück)'));
 for(const[k,n,c,a]of[['wood','Holz',50,1],['stone','Stein',70,2],['berry','Obst',90,3]])out.push(row(RES[k],n,'Vorrat: '+Math.max(0,have(k)),a>l?abLaden(a):el('button',{className:'p1',onclick:()=>buy(p,c,s=>{s.got['x'+k]=(s.got['x'+k]||0)+10;say('+10 '+n,1500)})},c+' ',pearl())));
 return out}
// ---------- Angelkoffer ----------
function bagView(p){
 const rod=RODS[stats[p].rod||0],use=baitOf(p);
 return[el('p',{className:'info'},'Deine Rute: ',el('b',{},rod.n),' – '+rod.d),el('h3',{},'Welchen Köder nimmst du?'),
  ...BAITS.map(b=>{const n=b.id==='brot'?Infinity:Math.max(0,have('b:'+b.id));return row(b.i,b.n+(n===Infinity?'':' × '+n),b.d,use===b.id?el('span',{className:'ok'},'✓ am Haken'):n>0?el('button',{className:'p1',onclick(){stats[p].bait=b.id;savePlayer(p);drawPanel()}},'Nehmen'):el('span',{className:'zu'},'im Supermarkt'))})]}
// ---------- Lexikon ----------
function lexView(){
 const l=FISH.filter(f=>tab==='alle'||f.w===tab),got=l.filter(f=>recOf(f.id)).length;
 return[el('div',{className:'balken'},el('span',{style:'width:'+got/l.length*100+'%'}),el('b',{},got+' von '+l.length+' Arten entdeckt')),
  el('div',{className:'lex'},l.map(f=>{const r=recOf(f.id),zeit={n:' · nur nachts',d:' · nur tagsüber'}[f.t]||'';
   return el('div',{className:'karte r'+f.r+(r?'':' zu')},pic(f),el('b',{},r?f.n:'???'),el('small',{},WATER_NAME[f.w]+' · '+RARE[f.r]+zeit),
    r?el('small',{},'Rekord '+r.cm+' cm ('+chars[r.big].name+')'):'',r?el('small',{},r.n+'× gefangen · entdeckt von '+chars[r.early].name):'')}))]}
// ---------- Tagesaufgaben ----------
const TEAM=[['fish',5,n=>`Fangt zusammen ${n} Fische`],['wood',18,n=>`Sammelt zusammen ${n} Holz`],['stone',8,n=>`Sammelt zusammen ${n} Steine`],['berry',8,n=>`Pflückt zusammen ${n} Obst`],['veg',8,n=>`Erntet zusammen ${n} Möhren`],['sell',120,n=>`Verdient ${n} Perlen im Supermarkt`],['build',4,n=>`Baut zusammen ${n} Dinge`]];
const BOTH=[['fish',2,n=>`Jeder von euch fängt ${n} Fische`],['wood',6,n=>`Jeder von euch sammelt ${n} Holz`],['berry',3,n=>`Jeder von euch pflückt ${n} Obst`],['veg',4,n=>`Jeder von euch erntet ${n} Möhren`],['build',2,n=>`Jeder von euch baut ${n} Dinge`]];
function tasks(d=today()){const a=dice(d+'a',TEAM.length);let b=dice(d+'b',TEAM.length-1);if(b>=a)b++;const c=dice(d+'c',BOTH.length);
 return[{t:TEAM[a],lohn:40},{t:TEAM[b],lohn:40},{t:BOTH[c],lohn:90,both:true}]}
const dayOf=p=>stats[p].day?.d===today()?stats[p].day:{d:today(),c:{},done:[]};
const count=(p,k)=>dayOf(p).c[k]||0;
const isDone=i=>dayOf(1).done.includes(i)||dayOf(2).done.includes(i);
const reached=q=>q.both?count(1,q.t[0])>=q.t[1]&&count(2,q.t[0])>=q.t[1]:count(1,q.t[0])+count(2,q.t[0])>=q.t[1];
// eigene Aktion mitzählen; wer eine Aufgabe voll macht, bringt den Lohn aufs gemeinsame Konto
function bump(p,k,n){const s=stats[p];s.day=dayOf(p);s.day.c[k]=(s.day.c[k]||0)+n;checkDay(p)}
function checkDay(p){let ch=false;const s=stats[p];
 tasks().forEach((q,i)=>{if(!isDone(i)&&reached(q)){s.day=dayOf(p);s.day.done.push(i);s.got.coin=(s.got.coin||0)+q.lohn;ch=true;
  setTimeout(()=>say('✅ Tagesaufgabe geschafft: +'+q.lohn+' Perlen',4000),1300);
  if([0,1,2].every(isDone)){s.got.stamp=(s.got.stamp||0)+1;const n=sum('got','stamp');if(n%5===0){s.got.coin+=400;setTimeout(()=>say('🎉 Stempelheft voll: +400 Perlen!',5000),5400)}}}});
 return ch}
function dayView(){
 const st=sum('got','stamp'),voll=st%5||(st&&[0,1,2].every(isDone)?5:0);
 return[...tasks().map((q,i)=>{const[k,n,t]=q.t,ok=isDone(i),a=count(1,k),b=count(2,k);
   return row(ok?'✅':q.both?'💞':'⭐',t(n),ok?'Geschafft!':q.both?`${chars[1].name}: ${Math.min(a,n)}/${n} · ${chars[2].name}: ${Math.min(b,n)}/${n}`:`${Math.min(a+b,n)} von ${n}`,el('span',{className:ok?'ok':'geld'},'+'+q.lohn+' ',pearl()))}),
  el('h3',{},'Stempelheft'),el('div',{className:'stempel'},[0,1,2,3,4].map(i=>el('span',{className:i<voll?'an':''},i<voll?'🐚':''))),
  el('p',{className:'info'},'Für jeden Tag mit allen drei Aufgaben gibt es einen Stempel. Fünf Stempel bringen 400 Perlen. Verpasste Tage kosten nichts, morgen gibt es neue Aufgaben.')]}
