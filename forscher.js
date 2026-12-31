// Archäologie: Funde von fünf Orten, Forscherzelt mit Dr. Tilda Tunnel, Dinosaal und Schatzkammer. Wird nach laeden.js und kunst.js geladen.
// Reihenfolge und Schlüssel der Funde nie ändern, sie stehen so in den Spielständen.
const DINOS={trex:['T-Rex',{s:'Schädel',r:'Rumpf',b:'Beine',z:'Schwanz'}],drei:['Dreihorn',{s:'Schädel',r:'Rumpf',b:'Beine',z:'Schwanz'}],plat:['Plattenrücken',{s:'Schädel',r:'Rumpf',b:'Beine',z:'Stachelschwanz'}],flug:['Flugsaurier',{s:'Schädel',r:'Rumpf',b:'Flügel',z:'Krallen'}],mamm:['Mammut',{s:'Schädel',r:'Rumpf',b:'Beine',z:'Stoßzähne'}]};
for(const d in DINOS)for(const q in DINOS[d][1])FOSS[d+'_'+q]=DINOS[d][0]+': '+DINOS[d][1][q];
const SCHATZ={maske:'Goldene Maske',muenzen:'Alte Münzen',tafel:'Schrifttafel',lampe:'Öllampe',katze:'Tempelkatze',sonne:'Sonnenscheibe',kette:'Perlenkette',kaefer:'Glückskäfer',vase1:'Tonkrug',vase2:'Blumenvase',vase3:'Blattschale',vase4:'Sternenflasche'},STRANDF={muschel:'Riesenmuschel',glocke:'Schiffsglocke',steuer:'Steuerrad',anker:'Alter Anker',rohr:'Kapitänsfernrohr'},WALDF={honig:'Biene im Bernstein',urholz:'Versteinertes Holz',pilz:'Versteinerter Pilz',nest:'Nest des Urvogels',feder:'Federabdruck'},MEERF={saeule:'Urfisch im Stein',delfin:'Schädel des Fischsauriers',mosaik:'Panzer der Urschildkröte',dreizack:'Versteinerter Seestern',krone:'Riesenseeigel'}; // Schlüssel stammen von früheren Funden und bleiben so
Object.assign(FOSS,SCHATZ,STRANDF,WALDF,MEERF);
const VASEN=['vase1','vase2','vase3','vase4'],STUECKE=3;
const ORTE={w:{n:'Wiese',i:'🦴',m:6,t:'Knochen und Fossilien'},k:{n:'Vergrabene Truhen',i:'🧰',m:3,t:'Schätze und Scherben'},s:{n:'Strand',i:'🐚',m:3,t:'Funde aus alten Schiffen'},f:{n:'Wald',i:'🍂',m:3,t:'Urzeit unter dem Laub'},m:{n:'Meeresgrund',i:'🤿',m:3,t:'Tiere aus dem Urzeitmeer, nur mit Taucheranzug'}};
// Gruppen für Museum und Fundbuch: Name, Fundort, Funde
const FGR=[['Langhals','w',DINO],...Object.entries(DINOS).map(([d,q])=>[q[0],'w',Object.keys(q[1]).map(z=>d+'_'+z)]),['Kleine Fossilien','w',KLEIN],['Alte Kulturen','k',Object.keys(SCHATZ)],['Vom Strand','s',Object.keys(STRANDF)],['Aus dem Wald','f',Object.keys(WALDF)],['Urzeitmeer','m',Object.keys(MEERF)]];
const ortFunde=t=>FGR.filter(g=>g[1]===t).flatMap(g=>g[2]).filter(k=>!VASEN.includes(k));
const foHat=k=>ausg('fo_'+k)||have('fo:'+k)>0,foFehlt=l=>l.filter(k=>!foHat(k)),foDoppelt=k=>Math.max(0,have('fo:'+k)-(ausg('fo_'+k)?0:1)),alleDoppelt=()=>Object.keys(FOSS).reduce((a,k)=>a+foDoppelt(k),0);
const fw=k=>sum('got','fw:'+k)>0; // Werkzeuge gehören euch beiden

// ---------- Grabungsstellen: jeden Tag neu auf der großen Insel, für beide dieselben ----------
let grabM={};
function grabAlle(){const k=today()+landCheck.v+ep;if(grabM.k===k)return grabM.l;const l=[],Q=REG[1],d=today(),B=(x,y)=>/tree|fruit/.test(naturalAt(x,y)||''),W0=(x,y)=>ground(x,y)==='water'&&!land(x,y)&&!landmap[x+'_'+y];
 for(const t in ORTE){const n=ORTE[t].m+7,da=[];for(let i=0;i<1500&&da.length<n;i++){const w=t==='w'?'g':t,x=5+dice(d+w+'x'+i,62),y=52+dice(d+w+'y'+i,43);if(y>=Q.y1-1||l.some(q=>Math.hypot(q.x-x,q.y-y)<(q.t===t?6:3))||bridgeSite(x+.5,y+.5))continue;
   if(t==='m'){if(!W0(x,y)||!W0(x+1,y)||!W0(x-1,y)||!W0(x,y+1)||!W0(x,y-1))continue;let nah=0;for(let a=-5;a<=5&&!nah;a++)for(let b=-5;b<=5;b++)if(ground(x+a,y+b)!=='water'){nah=1;break}if(!nah)continue}
   else{if(ground(x,y)!==(t==='s'?'sand':'grass')||natural(x,y)||ground(x+1,y)==='water'||ground(x-1,y)==='water'||t==='s'&&ground(x,y+1)==='water')continue;if(t==='f'){let b=0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])b+=B(x+a,y+c);if(b<2)continue}}
   const j=da.length,q={x,y,t,i:t==='w'?j<6?j:30+j:{k:50,s:60,f:70,m:80}[t]+j};da.push(q);l.push(q)}}
 grabM={k,l};return l}
// Reserveplätze rücken nach, wenn auf einer Stelle gebaut oder gepflastert wurde; schon ausgegrabene zählen mit
const grabOrte=()=>{const sp=fw('spaten')?1:0,n={},l=[];for(const q of grabAlle()){if((n[q.t]||0)>=ORTE[q.t].m+sp)continue;const weg=count(1,'gr'+q.i)||count(2,'gr'+q.i);if(!weg&&q.t!=='m'&&(thing(q.x,q.y)||bodenmap[q.x+'_'+q.y]))continue;n[q.t]=(n[q.t]||0)+1;if(!weg)l.push(q)}return l};
const grabNah=c=>{if(c.room||c.swim&&!c.tauch||c.y/T<48)return null;const w=!!c.swim,r=w?.3:.5,x=c.x/T+c.dx*r,y=c.y/T+c.dy*r;return grabOrte().find(q=>(q.t==='m')===w&&Math.hypot(q.x+.5-x,q.y+.5-y)<(w?1:.85))};
const zufall=l=>l[Math.floor(Math.random()*l.length)];
// ein Fund vom Ort t: meistens etwas, das noch fehlt
function fundGeben(s,t){if(t==='k'&&Math.random()<.55){const o=VASEN.filter(v=>!foHat(v)&&have('sc:'+v)<STUECKE);if(o.length){const v=zufall(o);s.got['sc:'+v]=(s.got['sc:'+v]||0)+1;return{sch:v,n:have('sc:'+v)}}}
 const L=ortFunde(t),f=foFehlt(L),neu=f.length>0&&Math.random()<.78,k=zufall(neu?f:L),war=foHat(k);s.got['fo:'+k]=(s.got['fo:'+k]||0)+1;return{k,neu:!war}}
const fundText=r=>r.sch?'Scherbe vom Fund „'+SCHATZ[r.sch]+'“ ('+r.n+' von '+STUECKE+')'+(r.n>=STUECKE?'! Tilda setzt ihn zusammen.':'')
 :FOSS[r.k]+(r.neu?', das fehlt noch im Museum!':'. Den habt ihr doppelt.');
function graben(p,q){acts[p]++;const s=stats[p],r=[fundGeben(s,q.t)];if(fw('sieb')&&Math.random()<.2)r.push(fundGeben(s,q.t));let kn=false;if(q.t!=='m'&&Math.random()<.16){kn=true;s.got.knolle=(s.got.knolle||0)+1}s.got.grab=(s.got.grab||0)+1;bump(p,'gr'+q.i,1);savePlayer(p);window.klangSpiel?.('ping');
 say(ORTE[q.t].i+' Gefunden: '+r.map(fundText).join(' Dazu: ')+(kn?' Und eine Steinknolle!':''),4500)}

// ---------- Dr. Tilda Tunnel ----------
const TSATZ=['Vorsicht, da liegt noch Geschichte auf dem Tisch!','Ich buddle. Also bin ich.','Brille? Welche Brille? Ach, die auf meiner Nase.','Das ist entweder ein Dino-Ei oder mein Frühstück.','Alt ist gut. Älter ist besser. Staubig ist am besten.','Jede Scherbe hat Freunde. Man muss sie nur finden.'];
Object.defineProperty(TIERE,'tilda',{enumerable:false,value:{n:'Dr. Tilda Tunnel',art:'Maulwurf',rar:3,s:['Buddeln!'],bau:{c:'#5a5266',b:'#8a8096',d:'#f0a8a0',sn:'lang',sc:'#f0a8a0',o:'keine',s:'kurz',w:1.12,ag:.72,k:[.2,.17,.175],fuss:'#f0a8a0',a:['schal','#e0a030']}}});
const KISTEN=3,kisteDa=()=>KISTEN-count(1,'fk')-count(2,'fk');
function vaseKleben(p,v){if(have('sc:'+v)<STUECKE)return;const s=stats[p];s.spent['sc:'+v]=(s.spent['sc:'+v]||0)+STUECKE;s.got['fo:'+v]=(s.got['fo:'+v]||0)+1;savePlayer(p);klangSpiel('sieg');say('🏺 '+SCHATZ[v]+' ist wieder ganz! Das Museum wartet schon.',4000);drawPanel()}
const alleFunde=()=>Object.keys(FOSS).filter(k=>!VASEN.includes(k));
function knolleAuf(p){if(have('knolle')<1)return;kauf(p,'forscher',KNPREIS,s=>{s.spent.knolle=(s.spent.knolle||0)+1;const f=foFehlt(alleFunde()),k=zufall(f.length&&Math.random()<.6?f:alleFunde()),war=foHat(k);s.got['fo:'+k]=(s.got['fo:'+k]||0)+1;say('💎 In der Knolle steckt: '+FOSS[k]+(war?'. Den habt ihr doppelt.':'! Der fehlte noch.'),4500)})}
const KNPREIS=40,KIPREIS=()=>rabatt('forscher',250),DPREIS=()=>mitPlus('forscher',120);
function kisteAuf(p,t){if(kisteDa()<1)return;kauf(p,'forscher',KIPREIS(),s=>{bump(p,'fk',1);say('📦 In der Kiste: '+fundText(fundGeben(s,t)),4500)})}
// n doppelte Funde weggeben, zuerst die, von denen am meisten da sind
function doppelteWeg(s,n){for(let i=0;i<n;i++){const k=Object.keys(FOSS).filter(foDoppelt).sort((a,b)=>foDoppelt(b)-foDoppelt(a))[0];if(!k)return;s.spent['fo:'+k]=(s.spent['fo:'+k]||0)+1}}
function doppeltVerkaufen(p){const n=alleDoppelt();if(!n)return;const s=stats[p],g=n*DPREIS();doppelteWeg(s,n);s.got.coin=(s.got.coin||0)+g;umsatz(p,'forscher',Math.round(g/2));savePlayer(p);say('+'+g+' Perlen für '+n+' doppelte Funde',2500);drawPanel()}
function tauschen(p,g){const f=foFehlt(g[2]);if(alleDoppelt()<3||!f.length)return;const s=stats[p],k=zufall(f);doppelteWeg(s,3);s.got['fo:'+k]=(s.got['fo:'+k]||0)+1;umsatz(p,'forscher',60);savePlayer(p);klangSpiel('sieg');say('🔁 Getauscht: '+FOSS[k]+'!',3500);drawPanel()}
const WERKZ=[['detektor','📡','Metalldetektor','Zeigt alle Grabungsstellen auf der Karte und der kleinen Karte',1200,2],['spaten','⛏️','Großer Spaten','An jedem Ort gibt es jeden Tag eine Stelle mehr',2500,3],['sieb','🧺','Feines Sieb','Bei jedem fünften Graben findet ihr gleich zwei Dinge',4000,4]];
const fImg=k=>el('img',{src:window.fossBild?.(k)||'',className:'mb',alt:''}),grau=e=>{e.style.filter='brightness(0) opacity(.28)';return e};
const fundKarte=k=>{const a=ausg('fo_'+k),h=have('fo:'+k)>0,sch=VASEN.includes(k)&&!a&&!h?have('sc:'+k):0;return el('div',{className:'karte'+(a?' r2':'')},a||h?fImg(k):grau(fImg(k)),el('b',{},FOSS[k].replace(/^.*: /,'')),el('small',{},a?'✓ ausgestellt':h?'Im Gepäck':sch?sch+' von '+STUECKE+' Scherben':'fehlt noch'),foDoppelt(k)?el('small',{},foDoppelt(k)+' doppelt'):'')};
const fundGruppen=()=>FGR.flatMap(([n,t,l])=>{const d=l.filter(k=>ausg('fo_'+k)).length;return[el('h3',{},(d===l.length?'✓ ':'')+n+' · '+d+' von '+l.length),el('p',{className:'info'},ORTE[t].i+' Fundort: '+ORTE[t].n),el('div',{className:'lex'},l.map(fundKarte))]});
const grabZeile=()=>Object.entries(ORTE).map(([t,o])=>o.i+' '+o.n+' '+grabOrte().filter(q=>q.t===t).length).join(' · ');
function forscherView(p){const src=window.tierBild?.('tilda'),kopf=row(src?el('img',{src,className:'mb tierb',alt:''}):'🔍','Dr. Tilda Tunnel, Forscherin','„'+TSATZ[dice(nachtNr()+'tilda',TSATZ.length)]+'“');
 if(tab==='werk')return[...ladenKopf('forscher'),el('p',{className:'info'},'Werkzeuge gehören euch beiden.'),...WERKZ.map(([k,i,n,t,c,ab])=>row(i,n,t,fw(k)?el('span',{className:'ok'},'✓ gekauft'):ladenLvl('forscher')<ab?abStufe('forscher',ab):preisKnopf(rabatt('forscher',c),()=>kauf(p,'forscher',rabatt('forscher',c),s=>{s.got['fw:'+k]=1;say(n+' gehört jetzt euch!',2500)}))))];
 if(tab==='tausch'){const n=alleDoppelt();return[kopf,el('p',{className:'info'},n?'Ihr habt '+n+(n===1?' doppelten Fund':' doppelte Funde')+'. Für drei davon sucht Tilda euch einen heraus, der noch fehlt.':'Ihr habt gerade nichts doppelt.'),n?row('💰','Alle Doppelten verkaufen',DPREIS()+' Perlen pro Stück',el('button',{className:'p1',onclick:()=>doppeltVerkaufen(p)},'+'+n*DPREIS()+' ',pearl())):'',el('h3',{},'3 Doppelte gegen einen fehlenden Fund'),
  ...FGR.map(g=>{const f=foFehlt(g[2]).length;return row(fImg(g[2][0]),g[0],f?'Es fehlen noch '+f+' von '+g[2].length:'Vollständig',f?el('button',{className:n>=3?'p1':'',disabled:n<3,onclick:()=>tauschen(p,g)},'Tauschen'):el('span',{className:'ok'},'✓'))})]}
 if(tab==='buch')return[el('p',{className:'info'},'Heute noch zu finden: '+grabZeile()),...fundGruppen()];
 const sch=VASEN.filter(v=>have('sc:'+v)>0),kn=have('knolle'),ki=kisteDa();
 return[kopf,el('h3',{},'Scherben'),...(sch.length?sch.map(v=>{const n=have('sc:'+v);return row(n>=STUECKE?fImg(v):fImg('scherbe'),SCHATZ[v],n+' von '+STUECKE+' Scherben',n>=STUECKE?el('button',{className:'p1',onclick:()=>vaseKleben(p,v)},'Zusammensetzen'):el('span',{className:'zu'},'noch '+(STUECKE-n)))}):[el('p',{className:'info'},'Bringt mir Scherben aus den vergrabenen Truhen, ich setze sie wieder zusammen.')]),
  el('h3',{},'Steinknollen'),row(fImg('knolle'),kn>0?kn+(kn===1?' Knolle':' Knollen')+' im Gepäck':'Keine Knolle dabei','Beim Graben findet ihr sie ab und zu. Drinnen steckt eine Überraschung.',kn>0?preisKnopf(KNPREIS,()=>knolleAuf(p),'Öffnen für '):''),
  el('h3',{},'Fundkisten von meinen Reisen'),el('p',{className:'info'},ki>0?'Heute noch '+ki+' von '+KISTEN+'. Woher soll die Kiste kommen?':'Für heute sind alle Kisten weg. Morgen kommen neue.'),...(ki>0?Object.entries(ORTE).map(([t,o])=>row(o.i,o.n,o.t+' · es fehlen noch '+foFehlt(ortFunde(t)).length,preisKnopf(KIPREIS(),()=>kisteAuf(p,t)))):[]),...ladenKopf('forscher')]}
LVIEW.forscher=forscherView;LTABS.forscher=[['best','Bestimmen'],['tausch','Tauschen'],['werk','Werkzeug'],['buch','Fundbuch']];

// ---------- Abteilung Archäologie am Empfang des Museums ----------
function fossMuseum(p){const neu=Object.keys(FOSS).filter(k=>!ausg('fo_'+k)&&have('fo:'+k)>0),dop=Object.keys(FOSS).filter(k=>ausg('fo_'+k)&&have('fo:'+k)>0),n=dop.reduce((a,k)=>a+have('fo:'+k),0);
 return[el('p',{className:'info'},'Jeden Tag gibt es auf der großen Insel neue Grabungsstellen. Heute noch offen: '+grabZeile()),
  neu.length?row('🎁','Neue Funde',neu.map(k=>FOSS[k]).join(', '),el('button',{className:'p1',onclick(){const voll=FGR.filter(g=>g[2].some(k=>!ausg('fo_'+k)));stiften(p,neu.map(k=>['fo_'+k,'fo:'+k,200]));const f=voll.filter(g=>g[2].every(k=>ausg('fo_'+k)));if(f.length){klangSpiel('sieg');say('🎉 Vollständig: '+f.map(g=>g[0]).join(', ')+'! Schaut es euch in der Archäologie an.',5000)}}},'Alle ausstellen')):'',
  n?row('🦴',n+(n===1?' doppelter Fund':' doppelte Funde'),steht('forscher')?'Dr. Tilda im Forscherzelt zahlt mehr oder tauscht sie':'80 Perlen pro Stück',el('button',{onclick(){const s=stats[p];for(const k of dop)s.spent['fo:'+k]=(s.spent['fo:'+k]||0)+have('fo:'+k);s.got.coin=(s.got.coin||0)+n*80;savePlayer(p);say('+'+n*80+' Perlen',1500);drawPanel()}},'Verkaufen')):'',...fundGruppen()]}
