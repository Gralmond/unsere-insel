// Mitarbeiter in den Gebäuden, Hotel mit Gästen. Wird vor dem Hauptskript geladen.
// ---------- Arbeitsplätze: stehen am Haus des Tieres (tiles[h].j) ----------
const ARBEIT={
 rathaus:{n:'Rathaus',i:'🏛️',g:h=>10+6*h,vt:v=>'+'+v+' % Perlen für Tagesaufgaben',s:['Willkommen im Rathaus! Bitte eine Nummer ziehen. Du bist die Eins.','Alle Formulare sind ausgefüllt. Fast alle. Eins.','Neue Nachbarn gefällig? Ich kenne da jemanden.']},
 shop:{n:'Laden',i:'🛒',g:h=>2+2*h,vt:v=>'+'+v+' % beim Verkaufen',s:['Willkommen! Heute alles frisch, sogar ich.','Darf es noch ein bisschen mehr sein? Von allem?','Die Möbel dahinten habe ich alle probegesessen.']},
 boutique:{n:'Kleiderladen',i:'👗',g:h=>5+3*h,vt:v=>v+' % Rabatt auf Kleidung',s:['Oh, das würde dir ausgezeichnet stehen!','Der Spiegel lügt nie. Ich schon, aber nur aus Höflichkeit.','Hüte sind wie Freunde: Man kann nie genug haben.']},
 fabrik:{n:'Fabrik',i:'🏭',g:h=>5+3*h,vt:v=>'+'+v+' % Tempo für alle Betriebe',s:['Alles läuft! Ich habe nur einmal aus Versehen gedrückt.','Die Bänder summen heute besonders schön.','Schichtleitung! So steht es auf meinem Zettel.']},
 hotel:{n:'Hotel',i:'🏨',g:h=>10+6*h,vt:v=>'+'+v+' % Einnahmen',s:['Herzlich willkommen! Darf ich das Gepäck nehmen?','Zimmer mit Meerblick? Hier hat alles Meerblick.','Die Gäste fragen ständig nach euch. Nur Gutes!']}};
const werArbeitet=(k,w=meineWelt())=>ix().job[w][k]||null;
const jobVon=id=>{const h=hausVon(id),j=h&&tiles[h].j;return ARBEIT[j]?j:null};
const steht=(k,w=meineWelt())=>!!ix().k[w][k];
const weltVon=id=>{const h=hausVon(id);return h?weltY(+h.split('_')[1]):0};
let plusC={},plusT=0;const plus=k=>{const n=performance.now();if(n-plusT>300){plusC={};plusT=n}if(plusC[k]==null){const[a,b]=[0,1].map(w=>{const id=werArbeitet(k,w);return id&&steht(k,w)?bonusVon(id,k):0});plusC[k]=Math.max(a,b)+Math.floor(Math.min(a,b)/2)}return plusC[k]}; // Prozent, gilt rund um die Uhr
const mitPlus=(k,n)=>Math.round(n*(1+plus(k)/100)),modePreis=n=>Math.round(n*(1-plus('boutique')/100));
const amDienst=id=>{const j=jobVon(id);return!!j&&!isNight()&&steht(j,weltVon(id))};
const draussenTiere=()=>dabei().filter(id=>!amDienst(id)&&!schlaeft(id)&&!imLokal(id)&&!Object.values(kfDa).some(q=>q.id===id&&q.bis>Date.now()));
function anstellen(id,j){const h=hausVon(id);if(!h)return;const[x,y]=h.split('_').map(Number);
 alleFab(()=>{if(j){const o=werArbeitet(j,weltY(y));if(o&&o!==id){const q=hausVon(o),[a,b]=q.split('_').map(Number),{j:_,...r}=tiles[q];setTile(a,b,r)}}const{j:_,...r}=tiles[h];setTile(x,y,j?{...r,j}:r)});
 say(j?TIERE[id].n+' arbeitet jetzt hier: '+ARBEIT[j].n+' · '+ARBEIT[j].vt(bonusVon(id,j)):TIERE[id].n+' hat jetzt frei.',3500);drawPanel()}
function jobWahl(id){const s=el('select',{ariaLabel:'Arbeitsplatz von '+TIERE[id].n,onchange:e=>{e.target.blur();anstellen(id,e.target.value||null)}},el('option',{value:''},'Keine Arbeit'),...Object.entries(ARBEIT).filter(q=>!q[1].neu||weltVon(id)).map(([k,a])=>{const w=weltVon(id),o=werArbeitet(k,w);return el('option',{value:k,disabled:!steht(k,w)},a.i+' '+a.n+(steht(k,w)?o&&o!==id?' (statt '+TIERE[o].n+')':'':' (noch nicht gebaut)'))}));s.value=jobVon(id)||'';return s}
const jobText=id=>{const j=jobVon(id);return j?ARBEIT[j].i+' '+ARBEIT[j].n+': '+ARBEIT[j].vt(bonusVon(id,j)):'Hat gerade keine Arbeit'};
let personalSatz={};
// Kopfzeile in den Fenstern der Gebäude
function personalKopf(k){const id=werArbeitet(k);if(!id||!steht(k))return'';const src=window.tierBild?.(id),da=amDienst(id);personalSatz[k]=personalSatz[k]||ARBEIT[k].s[Math.floor(Math.random()*3)];
 return row(src?el('img',{src,className:'mb tierb',alt:''}):'🐾',da?TIERE[id].n+': „'+personalSatz[k]+'“':TIERE[id].n+' hat Feierabend','Vorteil durch '+TIERE[id].n+': '+ARBEIT[k].vt(plus(k)))}

// ---------- Hotel ----------
const HZ=6,HPREIS=[null,null,{coin:800,brett:10},{coin:1500,brett:15,ziegel:10},{coin:2500,brett:20,ziegel:20},{coin:4000,brett:30,ziegel:30}];
const gastRaum=i=>(90+i)+(meineWelt()?'_98':'_99'),raumNr=h=>/^9[0-5]_9[89]$/.test(h||'')?+h[1]:-1; // Gästezimmer liegen außerhalb der Karte
const hotelOrt=()=>ix().k[meineWelt()].hotel,HZK=i=>(meineWelt()?'h2:':'hz:')+i;
const zimmerDa=i=>i<2||sum('got',HZK(i))>0,zimmerZahl=()=>[0,1,2,3,4,5].filter(zimmerDa).length;
const nachtNr=(t=Date.now())=>Math.floor((t/6e4+(window.testZeit||0)-20)/40); // eine Hotelnacht = ein ganzer Spieltag
// für die Ziele: fertige Zimmer beider Hotels, egal auf welcher Insel man gerade steht
const zimmerAlle=()=>[0,1].reduce((a,w)=>a+(ix().k[w].hotel?[0,1,2,3,4,5].filter(i=>{const v=Object.values(eigen((90+i)+(w?'_98':'_99')).items);return(i<2||sum('got',(w?'h2:':'hz:')+i)>0)&&v.length>=3&&v.some(q=>/bett$/.test(itemOf(q.i).form||''))}).length:0),0);
const bezugsfertig=i=>zimmerDa(i)&&Object.keys(eigen(gastRaum(i)).items).length>=3&&Object.values(eigen(gastRaum(i)).items).some(v=>/bett$/.test(itemOf(v.i).form||''));
const sterneVon=i=>{const n=score(gastRaum(i));return n?Math.min(5,1+Math.floor(n/110)):0};
const zimmerPreis=i=>bezugsfertig(i)?mitPlus('hotel',Math.round(18+Math.min(700,score(gastRaum(i)))*.16)):0;
const proNacht=()=>[0,1,2,3,4,5].reduce((a,i)=>a+zimmerPreis(i),0);
const KNACHT=12;
function kasse(){const h=hotelOrt();if(!h)return{n:0,g:0};const t=eigen(h).cfg.t??nachtNr(tiles[h].t||Date.now()),n=Math.max(0,Math.min(KNACHT,nachtNr()-t));return{n,g:n*proNacht()}}
function kasseLeeren(p){const h=hotelOrt(),k=kasse();if(!h||!k.g)return say('In der Hotelkasse ist noch nichts.',1800);const r=eigen(h);r.cfg={t:nachtNr()};save('rooms/'+h,r.cfg);const s=stats[p];s.got.coin=(s.got.coin||0)+k.g;s.got.hotel=(s.got.hotel||0)+k.g;savePlayer(p);say('🏨 Hotelkasse geleert: +'+k.g+' Perlen',3000);drawPanel()}
// Gäste: Tiere, die nicht auf der Insel wohnen, und Reisende
const GAESTE={
 karlo:{n:'Karlo',art:'Kater auf Durchreise',v:'mimsi',f:{'#2a2731':'#e8954a','#3b3643':'#fff2dd','#7a62c4':'#3f8f6b','#ffd92e':'#8fdc5a'},s:'Ich bleibe nur eine Nacht. Das sage ich seit drei Wochen.'},
 kakao:{n:'Kakao',art:'Schaf im Urlaub',v:'wolke',f:{'#fffaf0':'#8a6248','#efe6d8':'#7a543c','#59a45f':'#5b8fd6'},s:'Endlich Meer! Zu Hause gibt es nur Wiese. Und Wiese.'},
 rosalie:{n:'Rosalie',art:'Pudel und Sängerin',v:'jessie',f:{'#fffdf8':'#ffd3df','#f3ece2':'#f9bccd','#f07fa8':'#7a62c4'},s:'Die Akustik im Flur ist fantastisch. La la laaa!'},
 emil:{n:'Emil',art:'Ente mit Koffer',v:'frida',f:{'#ffd84a':'#6fbf9a','#fff0b0':'#d8f0dc','#f7c52f':'#57a883','#e2483f':'#5b8fd6'},s:'Ich habe sieben Koffer dabei. In allen ist Brot.'},
 nanuk:{n:'Nanuk',art:'Hund aus dem Norden',v:'taro',f:{'#e2893a':'#8d98a8','#cf7729':'#77828f','#3f8f6b':'#e2483f'},s:'Warm hier! Darf ich das Fenster öffnen? Alle Fenster?'},
 nova:{n:'Lady Nova',art:'Reisende vom Nachbarplaneten',v:'orbit',f:{'#8edcc6':'#f0a8d0','#c6a4ee':'#ffd45e','#6cc4ad':'#d98ab8','#2d2a45':'#5a2f5c','#4a3d8f':'#8a3f78','#2f6b5c':'#8a3f78'},s:'Euer Mond ist so aufgeräumt. Wer putzt den?'}};
const wesen=id=>TIERE[id]||GAESTE[id];
function gaesteHeute(n=nachtNr()+(meineWelt()?'g':'')){const frei=Object.keys(TIERE).filter(id=>!hausVon(id)),pool=[...frei,...Object.keys(GAESTE)],out=[];for(let i=0;i<HZ;i++){if(!bezugsfertig(i)){out.push(null);continue}const l=pool.filter(id=>!out.includes(id));
  // Tiere, die auch einziehen könnten, kommen etwas häufiger
  const f=l.filter(id=>TIERE[id]),w=f.length&&dice(n+'art'+i,100)<55?f:l;out.push(ziehe(w,n+'gast'+i))}return out}
const WUNSCH=[['bier','ein Inselbräu',70],['berry','frisches Obst',30],['veg','eine Möhre',35],['fish','einen Fisch',55],['wood','Holz fürs Lagerfeuer',30],['brett','ein Brett als Souvenir',40]];
const wunschVon=(id,n=nachtNr())=>WUNSCH[dice(n+'wunsch'+id,WUNSCH.length)],wunschKey=(id,n=nachtNr())=>'h'+n+id;
const wunschOk=id=>count(1,wunschKey(id))+count(2,wunschKey(id))>0;
const wunschHat=k=>k==='fish'?fishStock():have(k);
function erfuellen(p,id){const w=wunschVon(id);if(wunschOk(id)||wunschHat(w[0])<1)return;const s=stats[p],k=w[0]==='fish'&&have('fish')<1?'f:'+FISH.filter(f=>have('f:'+f.id)>0).sort((a,b)=>a.p-b.p)[0].id:w[0];
 s.spent[k]=(s.spent[k]||0)+1;const g=mitPlus('hotel',w[2]);s.got.coin=(s.got.coin||0)+g;bump(p,wunschKey(id),1);if(TIERE[id])mehrFr(p,id,4);savePlayer(p);say('Danke! '+g+' Perlen Trinkgeld'+(TIERE[id]?' und ein bisschen mehr Freundschaft.':'.'),3000);drawPanel()}
const gastSatz=id=>TIERE[id]?dice(nachtNr()+id,2)?'Schön habt ihr es hier. Vielleicht ziehe ich eines Tages ein.':TIERE[id].s[dice(nachtNr()+id+'s',TIERE[id].s.length)]:GAESTE[id].s;
function gastView(p){const id=tab,I=wesen(id),i=gaesteHeute().indexOf(id);if(!I||i<0)return[el('p',{className:'info'},'Dieser Gast ist schon abgereist.')];const src=window.tierBild?.(id),w=wunschVon(id),st=sterneVon(i);
 return[el('div',{className:'garderobe'},src?el('img',{className:'spiegel',src,alt:I.n}):'',el('div',{className:'schrank'},el('p',{className:'info'},el('b',{},I.n),' · '+I.art+' · Zimmer '+(i+1)),TIERE[id]?steckbrief(id):'',el('div',{className:'sprech'},gastSatz(id)),
  el('div',{className:'sterne'},'★'.repeat(st)+'☆'.repeat(5-st)),el('small',{},st>3?'„Das schönste Zimmer meiner Reise!“':st>1?'„Gemütlich! Ein paar Möbel mehr wären fein.“':'„Ein Bett ist da. Immerhin.“'),
  el('h3',{},'Wunsch'),wunschOk(id)?el('p',{className:'info'},'Erfüllt! '+I.n+' ist rundum zufrieden.'):row(w[0]==='fish'?'🐟':RES[w[0]],I.n+' hätte gern '+w[1],'Ihr habt '+Math.max(0,wunschHat(w[0])),el('button',{className:'p1',disabled:wunschHat(w[0])<1,onclick:()=>erfuellen(p,id)},'Bringen +'+mitPlus('hotel',w[2])+' ',pearl()))))]}
function zimmerKauf(p,i){const c=HPREIS[i];if(!c||zimmerDa(i)||!zimmerDa(i-1))return;for(const k in c)if(k!=='coin'&&have(k)<c[k])return say('Es fehlt: '+Object.entries(c).filter(([k])=>k!=='coin').map(([k,n])=>n+' '+RES[k]).join(' '),2500);
 buy(p,c.coin,s=>{for(const k in c)if(k!=='coin')s.spent[k]=(s.spent[k]||0)+c[k];s.got[HZK(i)]=1;say('Zimmer '+(i+1)+' ist ausgebaut. Jetzt noch einrichten!',3000)})}
function hotelView(p){const G=gaesteHeute(),k=kasse();
 if(tab==='zimmer')return[el('p',{className:'info'},'Gäste kommen, sobald in einem Zimmer ein Bett und mindestens zwei weitere Möbel stehen. Je wohnlicher das Zimmer, desto mehr zahlen sie.'),
  ...[0,1,2,3,4,5].map(i=>{const da=zimmerDa(i),c=HPREIS[i],st=sterneVon(i),g=G[i];return row('🚪','Zimmer '+(i+1),!da?'Noch nicht ausgebaut':'★'.repeat(st)+'☆'.repeat(5-st)+' · '+(g?wesen(g).n+' zahlt '+zimmerPreis(i)+' Perlen pro Nacht':'braucht noch Bett und Möbel'),
   da?el('button',{className:'p1',onclick(){closePanel();zimmerRein(p,i)}},'Hingehen'):zimmerDa(i-1)?el('button',{className:'p1',onclick:()=>zimmerKauf(p,i)},'Ausbauen '+c.coin+' ',pearl(),' '+Object.entries(c).filter(([k])=>k!=='coin').map(([k,n])=>n+' '+RES[k]).join(' ')):el('span',{className:'zu'},'erst Zimmer '+i))})];
 return[personalKopf('hotel'),row('🔔','Hotelkasse: '+k.g+' Perlen',k.n?k.n+(k.n===1?' Nacht':' Nächte')+' abgerechnet'+(k.n>=KNACHT?' · voll, bitte leeren!':''):'Nach der nächsten Nacht wird abgerechnet',el('button',{className:'p1',disabled:!k.g,onclick:()=>kasseLeeren(p)},'Kasse leeren')),
  el('p',{className:'info'},'Einnahmen pro Nacht: '+proNacht()+' Perlen. Eine Nacht dauert einen Spieltag (40 Minuten). Die Kasse füllt sich auch, wenn ihr nicht spielt, bis zu '+KNACHT+' Nächte lang.'),
  el('h3',{},'Heutige Gäste'),...(G.some(Boolean)?G.map((id,i)=>{if(!id)return'';const src=window.tierBild?.(id),w=wunschVon(id);return row(src?el('img',{src,className:'mb tierb',alt:''}):'🧳',wesen(id).n,'Zimmer '+(i+1)+' · '+(wunschOk(id)?'wunschlos glücklich':'wünscht sich '+w[1]),el('button',{onclick:()=>openPanel('gast',id)},'Ansprechen'))}):[el('p',{className:'info'},'Noch keine Gäste. Richtet zuerst ein Zimmer ein: ein Bett und mindestens zwei weitere Möbel.')])]}
function raumWechsel(p,h,x,y,dy){const c=chars[p];if(c.leaving)return;c.leaving=true;setDeco(false);blink(()=>{c.room=h;c.sit=0;c.leaving=false;c.x=x*T;c.y=y*T;c.dx=0;c.dy=dy;sofort=1;bar()})}
function zimmerRein(p,i){if(!zimmerDa(i))return openPanel('hotel','zimmer');const h=gastRaum(i),S=sizeOf(h);raumWechsel(p,h,S.w/2,S.d-.7,-1);const g=gaesteHeute()[i];setTimeout(()=>say('Zimmer '+(i+1)+(g?' · Gast: '+wesen(g).n:' · Mit B einrichten, dann kommen Gäste'),3000),400)}
const TUERX=[0,2,4,7,9,11];
const HOTELRAUM=[...TUERX.map((x,i)=>['zt'+(i+1),x,0]),['rezeption',4,3],['laeufer',5,5],['schluessel',5,0],['schluessel',6,0],['kuschel_bild',1,0],['strand_bild',10,0],['kuschel_sofa',0,5],['retro_sofa',10,5],['kuschel_lampe',0,4],['retro_lampe',11,4],['gepaeck',2,3],['pflanze',0,8],['pflanze',11,8],['kuschel_tisch',2,6],['retro_tisch',9,6],['pflanze',9,3]];
XITEMS.push(...TUERX.map((x,i)=>({id:'zt'+(i+1),n:'Zimmertür '+(i+1),w:1,d:1,e:'',pts:0,set:'fest',zi:i,h:'E: Zimmer '+(i+1)})),{id:'rezeption',n:'Rezeption',w:4,d:1,e:'',pts:0,set:'fest',open:['hotel','kasse'],h:'E: Rezeption'},{id:'gepaeck',n:'Gepäckwagen',w:1,d:1,e:'',pts:0,set:'fest'},{id:'schluessel',n:'Schlüsselbrett',w:1,d:1,e:'w',pts:0,set:'fest'});
Object.assign(TITLE,{hotel:'🏨 Hotel',gast:'🧳 Hotelgast'});

// ---------- Wer ist gerade in diesem Raum? ----------
const HAENDLER={kunsth:'odilon',forscher:'tilda'};
const drinHalt={},theke={shop:()=>{const S=[[5,1.45],[7,2.45],[8,4.45],[12,4.45]][shopLvl()-1];return S},boutique:()=>[8,4.45],rathaus:()=>[6,1.4],hotel:()=>[6,2.45]};
function freiePlatz(h,x,z){const o=occ(h,''),S=sizeOf(h);for(let r=0;r<9;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const u=Math.floor(x)+a,v=Math.floor(z)+b;if(u>=0&&v>=0&&u<S.w&&v<S.d&&!halbFelder(u,v,1,1).some(q=>o[q]))return[u+.5,v+.5]}return[x,z]}
let drinL=[],drinT=0,drinH='';
function drinnen(h){const jetzt=performance.now();if(h===drinH&&jetzt-drinT<400)return drinL;drinT=jetzt;drinH=h;const l=[],k=kindOf(h),id=k&&werArbeitet(k),c=chars[+mode];
 if(id&&amDienst(id)){const[x,z]=k==='museum'?[7,2.45]:LADEN[k]?[sizeOf(h).w/2,.55]:theke[k]?theke[k]():freiePlatz(h,9.5,13.5);l.push({id,x,z,dx:0,dz:1,sit:0,dienst:k})}
 const G=()=>gaesteHeute(),n=nachtNr();
 if(k==='hotel'){let s=0;const orte=[[3.6,5.6,.6],[8.4,5.7,-.6],[1.6,7.5,.5],[10.3,7.5,-.5],[7.6,6.9,-.4],[4.4,7.4,.4]];G().forEach((id,i)=>{if(id&&!isNight()&&dice(n+'lobby'+i,100)<65){const o=orte[s++];l.push({id,x:o[0],z:o[1],dx:o[2],dz:1,sit:0,gast:i})}})}
 if(k==='cafe'||k==='restaurant')l.push(...lokalGaeste(k,h));if(HAENDLER[k]){const m=sizeOf(h).w/2;l.push({id:HAENDLER[k],x:m+1.55,z:1.75,dx:-.2,dz:1,sit:0,haendler:k})}if(k==='musik')l.push(...publikum(h).filter(q=>!l.some(o=>o.id===q.id)));
 if(FREIZEIT[k])l.push(...freizeitGaeste(k,h));
 if(k==='house'){const b=tiles[h].b,kf=kaffeeIn(h);if(kf&&tischeIn(h).length){const T0=tischeIn(h)[0],q=sitzPlaetze(h).sort((a,b)=>Math.hypot(a.x-T0.x,a.z-T0.z)-Math.hypot(b.x-T0.x,b.z-T0.z))[0];if(q)l.push({id:kf.id,...q,sit:1,lokal:1,kaffee:1})}else if(TIERE[b]&&schlaeft(b)){const q=bettPlatz(h);if(q)l.push({id:b,...q,sit:0,lieg:1})}}
 const r=raumNr(h);if(r>=0){const id=G()[r];if(id&&(isNight()||dice(n+'lobby'+r,100)>=65)){const[x,z]=freiePlatz(h,sizeOf(h).w-1.5,2.5);l.push({id,x,z,dx:-.3,dz:1,sit:isNight()?1:0,gast:r})}}
 if(c.room===h)gesehen(l.map(q=>q.id));
 for(const q of l)if(c.room===h&&!q.lieg&&!q.lokal&&!q.tanz&&!q.buehne){const ex=c.x/T-q.x,ez=c.y/T-q.z,d=Math.hypot(ex,ez);if(d<3.2&&(q.dienst==null||!theke[k]||ez>0)){q.dx=ex/d;q.dz=ez/d}}
 return drinL=l}
function nahDrin(c){const x=c.x/T+c.dx*.4,z=c.y/T+c.dy*.4;let b=null,m=.95;for(const q of drinnen(c.room)){const d=Math.hypot(q.x-x,q.z-z);if(d<m){m=d;b=q}}return b}
function anredenDrin(q){if(q.haendler)return openPanel(q.haendler);if(q.lieg)return say('Pst! '+TIERE[q.id].n+' schläft tief und fest.',2000);if(q.gast!=null)return openPanel('gast',q.id);tierSatz=q.dienst?ARBEIT[q.dienst].s[Math.floor(Math.random()*3)]:hausVon(q.id)?satzVon(q.id):'Hallo! Ich bin '+TIERE[q.id].n+' und nur zu Besuch. Schön habt ihr es hier!';openPanel('tier',q.id)}
// Begrüßung als Sprechblase, wenn jemand hereinkommt
const tierRuf={};function begruessen(h){if(kindOf(h)==='forscher')tierRuf.tilda={t:TSATZ[dice(nachtNr()+'tilda',TSATZ.length)],bis:Date.now()+6000};if(kindOf(h)==='kunsth')tierRuf.odilon={t:LAUNE[laune()].s[dice(nachtNr()+'satz',3)],bis:Date.now()+6000};const k=kindOf(h),id=k&&werArbeitet(k);if(id&&amDienst(id))tierRuf[id]={t:ARBEIT[k].s[Math.floor(Math.random()*3)],bis:Date.now()+5500}}
