// Spielinhalte: Fische, Köder, Ruten, Supermarkt, Lexikon, Tagesaufgaben.
// Wird vor dem Hauptskript geladen und greift erst zur Laufzeit auf dessen Werte zu.

// ---------- Fische ----------
// id, Name, Gewässer (r Fluss, t Teich, m Meer), Seltenheit 1-4, kleinste/größte Länge in cm, Preis, Zeit ('' immer, n nachts, d tagsüber), Zeichnung
// FISHNR ist die vollständige Liste für die Nummern im Spielstand, FISH enthält nur Arten, die es im Spiel gibt
const FISHNR=[
 ['stichling','Stichling','r',1,4,9,6,''],
 ['forelle','Bachforelle','r',1,20,55,12,''],
 ['barbe','Barbe','r',1,25,80,13,''],
 ['aesche','Äsche','r',2,25,55,24,''],
 ['krebs','Flusskrebs','r',2,8,18,28,''],
 ['lachs','Lachs','r',2,50,120,34,'d'],
 ['aal','Aal','r',2,40,110,36,'n'],
 ['huchen','Huchen','r',3,60,140,85,''],
 ['wels','Wels','r',4,90,240,210,'n'],
 ['rotauge','Rotauge','t',1,12,40,9,''],
 ['barsch','Flussbarsch','t',1,12,45,11,''],
 ['karpfen','Karpfen','t',1,30,95,14,''],
 ['schleie','Schleie','t',2,20,60,24,''],
 ['goldfisch','Goldfisch','t',2,8,25,30,''],
 ['hecht','Hecht','t',2,45,130,42,'d'],
 ['zander','Zander','t',3,40,110,72,'n'],
 ['koi','Koi','t',3,35,90,95,''],
 ['goldkarpfen','Goldener Karpfen','t',4,60,120,260,''],
 ['sardine','Sardine','m',1,10,24,7,''],
 ['hering','Hering','m',1,18,40,9,''],
 ['makrele','Makrele','m',1,25,55,13,''],
 ['scholle','Scholle','m',1,20,60,15,''],
 ['dorade','Dorade','m',2,25,70,28,''],
 ['clownfisch','Clownfisch','m',2,6,12,38,''],
 ['kugelfisch','Kugelfisch','m',2,15,45,40,''],
 ['doktorfisch','Doktorfisch','m',2,12,30,42,'d'],
 ['tintenfisch','Tintenfisch','m',2,20,60,44,'n'],
 ['seepferd','Seepferdchen','m',3,6,20,78,''],
 ['rochen','Rochen','m',3,50,160,92,''],
 ['thunfisch','Thunfisch','m',3,90,260,120,''],
 ['laterne','Laternenfisch','m',4,20,70,230,'n'],
 ['hai','Blauhai','m',4,150,380,300,''],
 ['seestern','Seestern','b',1,6,28,14,''],
 ['jakob','Jakobsmuschel','b',1,5,15,16,''],
 ['wellhorn','Meeresschnecke','b',1,4,14,13,''],
 ['seeigel','Seeigel','b',1,5,14,18,''],
 ['qualle','Mondqualle','b',2,10,40,34,'n'],
 ['krabbe','Strandkrabbe','b',2,8,24,36,''],
 ['garnele','Riesengarnele','b',2,10,30,38,''],
 ['anemone','Seeanemone','b',2,8,30,32,''],
 ['auster','Auster','b',2,8,20,45,'d'],
 ['hummer','Hummer','b',3,25,60,110,''],
 ['oktopus','Oktopus','b',3,30,90,100,'n'],
 ['perlboot','Perlboot','b',3,12,26,120,''],
 ['riesenmuschel','Riesenmuschel','b',4,60,130,280,''],
 ['goldstern','Goldener Seestern','b',4,12,30,320,'']
].map(a=>({id:a[0],n:a[1],w:a[2],r:a[3],min:a[4],max:a[5],p:a[6],t:a[7]})).concat(NEUEFISCHE),FISH=FISHNR.filter(f=>!f.weg);
const fishOf=id=>FISH.find(f=>f.id===id);
const WATER_NAME={r:'Fluss',t:'Teich',m:'Meer',b:'Meeresboden'},RARE=['','Häufig','Ungewöhnlich','Selten','Legendär'];
const waterAt=(x,y)=>landmap[x+'_'+y]==='w'?'t':!land(x,y)?'m':y>=48?'t':(x-27)**2/9+(y-10)**2/5<1?'t':'r';
const savePlayer=p=>save('players/p'+p,clone(stats[p]));
const known=()=>FISH.filter(f=>recOf(f.id)).length;
const fishStock=()=>Math.max(0,have('fish'))+FISH.reduce((s,f)=>s+Math.max(0,have('f:'+f.id)),0);

// ---------- Zeichnungen ----------
// ---------- kleine Bausteine für die Oberfläche (Texte nie als HTML) ----------
function el(t,o={},...k){const e=document.createElement(t);Object.assign(e,o);for(const c of k.flat())if(c!==''&&c!=null)e.append(c);return e}
const pearl=()=>el('i',{className:'perle'});
function pic(x,q=0){const[v,n]=fischRahmen(q),i=el('img',{src:fischUrl(x.id),alt:x.n,draggable:false,loading:'lazy',decoding:'async',width:480,height:320});fischNochmal(i,x.id);return el('span',{className:'pic',style:v?`background-image:url("${v}")`:''},i,n?el('img',{src:n,alt:'',className:'vorn',draggable:false}):'')}
const money=n=>el('span',{className:'geld'},n.toLocaleString('de-AT')+' ',pearl());

let panel=null,tab='';
function openPanel(k,t){
 if(!mode||!ready)return;if(fishing[+mode])endReel(+mode);
 for(const q in keys)keys[q]=false;panel=k;drueber=null;lexAuf=null;gemAuf=null;hilfeAuf=randAuf=false;steuerArt='';if(k==='kunsth')haendlerSatz='';tab=t||{shop:'sell',lex:'alle',kat:'strand',rat:'stufe',hotel:'kasse',inv:'alles',bauen:'wege',pause:'spiel',job:stats[+mode].job?'mein':'alle',mode:'o',gard:'stil',karte:''}[k]||LTABS[k]?.[0][0]||'';if(k==='rat'&&t==='bewohner')tab=wohnTab();umzug.id=null;if(k==='karte'){karteW=null;karteInfo=''}$('panel').style.display='flex';drawPanel()}
function closePanel(){panel=null;briefAuf='';$('panel').style.display='none';if(mode)bar()}
const TITLE={shop:'🛒 Supermarkt',lex:'📖 Insel-Lexikon',day:'📋 Tagesaufgaben'};
let drawn='';
function drawPanel(){
 if(!panel)return;const top=$('panelB').scrollTop,p=+mode;
 $('panelT').textContent=TITLE[panel];document.querySelector('.fenster').classList.toggle('breit',panel==='karte'||panel==='rat'&&(tab==='karte'||WTAB.includes(tab)&&umzug.ansicht==='karte'));$('panelM').replaceChildren(money(coins()));
 const tabs={shop:[['sell','Verkaufen'],['buy','Angeln und Material'],['moebel','Möbel'],['stil','🎨 Stilwelten']],lex:[['alle','Alle'],['r','Fluss'],['t','Teich'],['m','Meer'],['x','Tiefsee'],['b','Meeresboden'],['garten','🌻 Garten'],['leute','Bewohner']],kat:[...Object.entries(SETS),['extra','Extras'],['stil','🎨 Stilwelten']],inv:INVTABS,bauen:BAUTABS,pause:PAUSETABS,job:JOBTABS,hotel:[['kasse','Empfang'],['zimmer','Zimmer']],rat:[['stufe','Inselstufe'],['karte','Karte und Gebiete'],...(grossFrei()?[['bewohner','🏡 Bewohner Basisinseln'],['bewohner2','🏝️ Bewohner Große Insel']]:[['bewohner','Bewohner']]),...(meineWelt()?[['ziel','Das große Ziel']]:[]),['plan','📐 Stadtplaner']],mode:CTABS,gard:[['stil','Aussehen'],...CTABS],...LTABS}[panel]||[];
 const neu=MENUES.includes(panel);$('panel').dataset.m=neu?panel:'';document.querySelector('.fenster').classList.toggle('menue',neu);
 if(neu)$('panelN').replaceChildren(...reiterKnoepfe(tabs));else $('panelN').replaceChildren(...tabs.map(([k,n])=>el('button',{className:k===tab?'p1':'',onclick(){tab=k;lexAuf=null;drawPanel();$('panelB').scrollTop=0}},n)));
 $('panelB').replaceChildren(...{shop:{buy:buyView,moebel:furnView,stil:p=>stilView(p,'shop')}[tab]||sellView,home:homeView,kat:tab==='stil'?p=>stilView(p,'shop'):katView,craft:craftView,rat:WTAB.includes(tab)?wohnView:tab==='plan'?planView:ratView,karte:karteView,inv:invView,bauen:bauMenu,pause:pauseView,mode:clothView,gard:clothView,lex:tab==='leute'?albumView:tab==='garten'?gartenLex:lexView,job:jobView,hotel:hotelView,gast:gastView,truhe:truheView,fab:fabView,tier:tierView,bag:bagView,day:dayView,...LVIEW}[panel](p));
 $('panelB').scrollTop=top;drawn=snap()}
// neu zeichnen, wenn der andere etwas verändert hat
const snap=()=>JSON.stringify([stats,today(),panel==='home'?[rooms[myRoom()],tiles[myRoom()]]:panel==='truhe'?kInhalt():panel==='post'?rooms[POST]?.v:panel==='album'?rooms[ALB]?.v:panel==='hotel'||panel==='gast'?[rooms,nachtNr()]:panel==='rat'?dabei().map(id=>id+jobVon(id)).concat(freieHaeuser(),nachtNr()):panel==='karte'||panel==='rat'&&tab==='karte'?[tilesV,karteW]:panel==='fab'?Math.floor(Date.now()/4000):LVIEW[panel]?[lokalBlock(),nachtNr(),!!spieltGerade()]:0]);
setInterval(()=>{if(panel&&document.activeElement?.tagName!=='TEXTAREA'&&!groesse.zieht&&!umzug.zieht&&snap()!==drawn)drawPanel()},700);

// ---------- Supermarkt ----------
const coins=()=>Math.max(0,have('coin'));
const GOODS=[['wood','Holz',2],['stone','Stein',3],['berry','Obst',4],['veg','Möhre',8],['fish','Kleiner Fisch',10],['brett','Bretter',7],['ziegel','Ziegel',10],['bier','Inselbräu',26]];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dice=(s,n)=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return(h>>>0)%n};
// jeden Tag sind eine Ware und eine Fischart besonders gefragt (doppelter Preis)
const hot=()=>[GOODS[dice(today()+'ware',4)][0],'f:'+FISH.filter(f=>f.r<3&&f.w!=='b')[dice(today()+'fisch',FISH.filter(f=>f.r<3&&f.w!=='b').length)].id];
function sell(p,key,n,price){n=Math.min(n,have(key));if(n<=0)return;const s=stats[p],g=mitPlus('shop',n*price);
 s.spent[key]=(s.spent[key]||0)+n;s.got.coin=(s.got.coin||0)+g;s.got.sold=(s.got.sold||0)+g;bump(p,'sell',g);savePlayer(p);say('Verkauft: +'+g+' Perlen',1500);drawPanel()}
function buy(p,price,fn){if(coins()<price)return say('Dafür habt ihr noch nicht genug Perlen.');
 const s=stats[p],l=shopLvl(),laden=panel==='shop';s.spent.coin=(s.spent.coin||0)+price;fn(s);if(laden){s.got.shop=(s.got.shop||0)+price;shopPaid(p,l)}savePlayer(p);drawPanel()}
const row=(icon,name,sub,...right)=>el('div',{className:'ware'},el('span',{className:'ic'},icon),el('div',{className:'mid'},el('b',{},...[name].flat()),el('small',{},sub)),...right);
// Hinweis beim Verkaufen: diese Art hängt noch nicht im Museum
const fehltM=k=>k.slice(0,2)==='f:'&&!ausg(k.slice(2))?el('span',{className:'fehltm'},' (fehlt im Museum)'):'';
function sellView(p){
 const h=hot(),out=[personalKopf('shop'),shopKopf()],items=[...GOODS.map(([k,n,c])=>({k,n,c,i:have(k)>0?warenBild(k):''})),...FISH.map(f=>({k:'f:'+f.id,n:f.n,c:f.p,i:have('f:'+f.id)>0?pic(f):''}))];
 const hs=items.filter(q=>h.includes(q.k)).map(q=>q.n);
 out.push(el('p',{className:'info'},'Heute besonders gefragt (doppelter Preis): ',el('b',{},hs.join(' und '))));
 let any=0,fishSum=0;
 for(const q of items){const n=have(q.k);if(n<=0)continue;any++;const c=Math.round(q.c*(h.includes(q.k)?2:1)*(q.k==='bier'?brauPreis(p):1));if(q.k[0]==='f')fishSum+=n*c;
  out.push(row(q.i,[q.n+' × '+n,fehltM(q.k)],c+' Perlen pro Stück'+(h.includes(q.k)?' · gefragt!':''),el('button',{onclick:()=>sell(p,q.k,1,c)},'1 verkaufen'),el('button',{className:'p1',onclick:()=>sell(p,q.k,n,c)},'Alle +'+mitPlus('shop',n*c)+' ',pearl())))}
 out.push(...privatVerkauf(p));
 if(!any)out.push(el('p',{className:'info'},'Euer Lager ist leer. Geht angeln, ernten oder sammeln und kommt wieder!'));
 return out}
function buyView(p){
 const rod=stats[p].rod||0,l=shopLvl(),out=[shopKopf(),el('h3',{},'Köder (für euch beide, je 5 Stück)')];
 for(const b of BAITS.filter(b=>b.ab))out.push(row(b.i,b.n,b.d+' · Vorrat: '+Math.max(0,have('b:'+b.id)),b.ab>l?abLaden(b.ab):el('button',{className:'p1',onclick:()=>buy(p,b.p,s=>{s.got['b:'+b.id]=(s.got['b:'+b.id]||0)+5;if(!s.bait||s.bait==='brot')s.bait=b.id;say(b.n+' × 5 gekauft',1500)})},b.p+' ',pearl())));
 out.push(el('h3',{},'Deine Angelrute'));
 RODS.slice(1,4).forEach((r,j)=>out.push(rutenReihe(p,r,fn=>el('button',{className:'p1',onclick:()=>buy(p,r.p,fn)},r.p+' ',pearl()),j+1>l&&abLaden(j+1))));out.push(el('p',{className:'info'},'Weitere Ruten und Köder gibt es im Anglershop auf der großen Insel.'));
 out.push(el('h3',{},'Zum Tauchen'),row('🤿','Taucheranzug','Nur für dich: im Meer untertauchen und Meerestiere finden',hatAnzug(p)?el('span',{className:'ok'},'✓ gekauft'):ANZUG.ab>l?abLaden(ANZUG.ab):el('button',{className:'p1',onclick:()=>buy(p,ANZUG.p,s=>{s.got.anzug=1;say('Taucheranzug gekauft! Spring mit F ins Meer und tauche mit E.',4000)})},ANZUG.p+' ',pearl())));
 out.push(el('h3',{},'Werkzeug'),kannenReihe(p),sammlerReihe(p));
 out.push(el('h3',{},'Baumaterial (je 10 Stück)'));
 for(const[k,n,c,a]of[['wood','Holz',50,1],['stone','Stein',70,2],['berry','Obst',90,3]])out.push(row(RES[k],n,'Vorrat: '+Math.max(0,have(k)),a>l?abLaden(a):el('button',{className:'p1',onclick:()=>buy(p,c,s=>{s.got['x'+k]=(s.got['x'+k]||0)+10;say('+10 '+n,1500)})},c+' ',pearl())));
 return out}
// ---------- Tagesaufgaben ----------
const TEAM=[['fish',5,n=>`Fangt zusammen ${n} Fische`],['wood',18,n=>`Sammelt zusammen ${n} Holz`],['stone',8,n=>`Sammelt zusammen ${n} Steine`],['berry',8,n=>`Pflückt zusammen ${n} Obst`],['veg',8,n=>`Erntet zusammen ${n} Gemüse oder Blumen`],['sell',120,n=>`Verdient ${n} Perlen im Supermarkt`],['build',4,n=>`Baut zusammen ${n} Dinge`]];
const BOTH=[['fish',2,n=>`Jeder von euch fängt ${n} Fische`],['wood',6,n=>`Jeder von euch sammelt ${n} Holz`],['berry',3,n=>`Jeder von euch pflückt ${n} Obst`],['veg',4,n=>`Jeder von euch erntet ${n} Gemüse oder Blumen`],['build',2,n=>`Jeder von euch baut ${n} Dinge`]];
// Schwerer und besser bezahlt mit jeder Stufe. Es zählt immer, was ihr insgesamt erreicht habt, nicht die Insel, auf der ihr steht.
const aufStufe=()=>lvl()+lvl2()-1,aufLohn=(n,s=aufStufe())=>Math.round(n*(1+1.1*(s-1)+.25*(s-1)**2)/10)*10,aufZahl=([k,n,t],s=aufStufe())=>[k,Math.round(n*(1+(k==='build'?.25:k==='sell'?1.2:.5)*(s-1))),t];
function tasks(d=today()){const a=dice(d+'a',TEAM.length);let b=dice(d+'b',TEAM.length-1);if(b>=a)b++;const c=dice(d+'c',BOTH.length);
 return[{t:aufZahl(TEAM[a]),lohn:aufLohn(40)},{t:aufZahl(TEAM[b]),lohn:aufLohn(40)},{t:aufZahl(BOTH[c]),lohn:aufLohn(90),both:true}]}
const dayOf=p=>stats[p].day?.d===today()?stats[p].day:{d:today(),c:{},done:[]};
const count=(p,k)=>dayOf(p).c[k]||0;
const isDone=i=>dayOf(1).done.includes(i)||dayOf(2).done.includes(i);
const reached=q=>q.both?count(1,q.t[0])>=q.t[1]&&count(2,q.t[0])>=q.t[1]:count(1,q.t[0])+count(2,q.t[0])>=q.t[1];
// eigene Aktion mitzählen; wer eine Aufgabe voll macht, bringt den Lohn aufs gemeinsame Konto
function bump(p,k,n){const s=stats[p];s.day=dayOf(p);s.day.c[k]=(s.day.c[k]||0)+n;checkDay(p)}
function checkDay(p){let ch=false;const s=stats[p];
 tasks().forEach((q,i)=>{if(!isDone(i)&&reached(q)){s.day=dayOf(p);s.day.done.push(i);s.got.coin=(s.got.coin||0)+mitPlus('rathaus',q.lohn);ch=true;
  setTimeout(()=>say('✅ Tagesaufgabe geschafft: +'+mitPlus('rathaus',q.lohn)+' Perlen',4000),1300);
  if([0,1,2].every(isDone)){s.got.stamp=(s.got.stamp||0)+1;const n=sum('got','stamp');if(n%5===0){s.got.coin=(s.got.coin||0)+aufLohn(400);setTimeout(()=>say('🎉 Stempelheft voll: +'+aufLohn(400)+' Perlen!',5000),5400)}}}});
 return ch}
function dayView(){
 const st=sum('got','stamp'),voll=st%5||(st&&[0,1,2].every(isDone)?5:0);
 return[el('p',{className:'info'},'Aufgabenstufe ',el('b',{},aufStufe()+' von '+(LEVELS.length+LEVELS2.length-1)),': Mit jeder Inselstufe werden die Aufgaben schwerer und der Lohn höher.'),...tasks().map((q,i)=>{const[k,n,t]=q.t,ok=isDone(i),a=count(1,k),b=count(2,k);
   return row(ok?'✅':q.both?'💞':'⭐',t(n),ok?'Geschafft!':q.both?`${chars[1].name}: ${Math.min(a,n)}/${n} · ${chars[2].name}: ${Math.min(b,n)}/${n}`:`${Math.min(a+b,n)} von ${n}`,el('span',{className:ok?'ok':'geld'},'+'+mitPlus('rathaus',q.lohn)+' ',pearl()))}),
  el('h3',{},'Stempelheft'),el('div',{className:'stempel'},[0,1,2,3,4].map(i=>el('span',{className:i<voll?'an':''},i<voll?'🐚':''))),
  el('p',{className:'info'},'Für jeden Tag mit allen drei Aufgaben gibt es einen Stempel. Fünf Stempel bringen '+aufLohn(400)+' Perlen. Verpasste Tage kosten nichts, morgen gibt es neue Aufgaben.')]}
