// Tierbewohner: Bounty und Mimsi. Wird vor dem Hauptskript geladen.
const TIERE={
 bounty:{n:'Bounty',art:'Border Collie',v:1.75,lieb:['wood'],mag:['veg','brett'],liebT:'Stöckchen (Holz)',
  s:['Wuff! Ich habe heute schon dreimal die ganze Insel umrundet!','Soll ich etwas hüten? Schmetterlinge vielleicht?','Wirf ein Stöckchen! Bitte! Nur eins! Na gut, zwei!','Ich habe alle Steine gezählt. Dann bin ich umgefallen vor Glück.','Du riechst nach Abenteuer. Und ein bisschen nach Fisch.','Mimsi tut so, als würde sie mich nicht mögen. Ich weiß es besser.','Wenn du losläufst, laufe ich mit. Das ist ein Versprechen.'],
  nacht:'Ich passe nachts auf euch auf. Mit einem Auge. Das andere schläft.',lieblich:'EIN STÖCKCHEN! Das ist das beste Stöckchen der Welt!'},
 mimsi:{n:'Mimsi',art:'Schwarze Katze',v:1.05,lieb:['fish','f:'],mag:['berry'],liebT:'Fisch',
  s:['Mrau. Du darfst mich jetzt bewundern.','Ich habe nicht geschlafen. Ich habe mit geschlossenen Augen nachgedacht.','Dieser Sonnenfleck gehört mir. Der da drüben auch.','Bounty ist laut. Aber warm. Das ist praktisch.','Angelst du heute noch? Ich frage für eine Freundin.','Ich könnte helfen. Aber ich sehe dir lieber zu.','Eure Insel gefällt mir. Ich bleibe. Sag es nicht weiter.'],
  nacht:'Nachts leuchten meine Augen. Praktisch, wenn man Fische beobachtet.',lieblich:'Fisch. Für mich. Du bist also doch klug. Schnurr.'}};
Object.assign(TIERE,{
 jessie:{n:'Jessie',art:'Weißer Pudel',v:1.35,treu:.35,ruhe:.5,lieb:['berry'],mag:['bier','veg'],liebT:'Obst',
  s:['Oh, hallo! Sitzt meine Frisur? Sei ehrlich. Aber nett.','Ich habe heute schon zweimal meine Pompons gezählt. Alle da!','Der Wind hier ist eine Katastrophe für meine Locken.','Der Kleiderladen und ich, wir verstehen uns.','Man kann nie zu viele Schleifen besitzen.','Bounty ist süß. Aber hat er je einen Kamm gesehen?','Du siehst heute zauberhaft aus. Fast so wie ich.'],
  nacht:'Schönheitsschlaf ist kein Witz. Ich stehe trotzdem hier, deinetwegen.',lieblich:'Obst! Gut für den Glanz. Du hast Geschmack!'},
 wolke:{n:'Wolke',art:'Weißes Schaf',v:.95,treu:.2,ruhe:.8,lieb:['veg'],mag:['berry','brett'],liebT:'Möhren',
  s:['Mäh. Das heißt heute: Ich bin zufrieden.','Ich zähle abends Menschen, um einzuschlafen. Ihr seid nur zwei. Reicht mir.','Von oben sehe ich aus wie eine Wolke. Von unten auch.','Möhrenfelder schaue ich nur an. Ehrenwort.','Wenn es regnet, werde ich dreimal so groß.','Ich habe nachgedacht. Dann habe ich weitergekaut.','Ganz ruhig heute. Genau richtig.'],
  nacht:'Nachts bin ich gut zu sehen. Falls ihr eine Lampe braucht: mäh.',lieblich:'Eine Möhre. Eine ganze Möhre. Mäh ist gar kein Ausdruck.'},
 taro:{n:'Taro',art:'Shiba Inu',v:1.6,treu:.4,ruhe:.5,lieb:['fish','f:'],mag:['wood','brett'],liebT:'Fisch',
  s:['Ich komme, wenn ich will. Zufällig wollte ich gerade.','Dieser Weg wurde von mir geprüft. Note: ausreichend.','Ich habe nicht gebellt. Das war eine Meinung.','Mimsi und ich schweigen uns an. Wir sind beste Freunde.','Mein Schwanz ist nicht gekringelt. Er ist kunstvoll.','Heute bewache ich nichts. Das aber sehr gründlich.','Darfst du mich streicheln? Reich zuerst den Antrag ein.'],
  nacht:'Der Mond schuldet mir noch einen Knochen.',lieblich:'Fisch. Antrag auf Freundschaft: bewilligt.'},
 frida:{n:'Frida',art:'Ente',v:1.2,treu:.5,ruhe:.35,lieb:['berry'],mag:['veg','fish'],liebT:'Obst',
  s:['Quak! Ich wollte nur sagen: quak!','Regen? Das nennt ihr schlechtes Wetter? Ich nenne es Wellness!','Meine Gummistiefel sind nur Mode. Ich bin ja wasserdicht.','Ich schwimme schneller als ihr. Wollen wir wetten? Quak!','Heute watschle ich mal links herum um den Teich.','Habt ihr Brotkrumen? Ich frage nur. Ganz allgemein.','Tauchen ist einfach: Kopf runter, Popo hoch!'],
  nacht:'Nachts quake ich leiser. Quak. Siehst du?',lieblich:'Obst! Quak quak quak! Das heißt danke, danke, danke!'},
 orbit:{n:'Sir Orbit',art:'Vornehmer Außerirdischer',v:1.1,treu:.3,ruhe:.6,lieb:['bier'],mag:['ziegel','stone','berry'],liebT:'Inselbräu',
  s:['Guten Tag, verehrte Inselbewohner. Darf ich sagen, wie reizend Sie heute leuchten?','Auf meinem Planeten verbeugt man sich vor Bäumen. Ich halte daran fest.','Verzeihen Sie die Störung. Ich bewundere lediglich Ihre Laterne.','Ihre Gravitation ist ausgesprochen höflich. Man bleibt gern.','Ich habe drei Galaxien bereist. Nirgends war der Tee so nah am Meer.','Nach Ihnen. Nein, bitte, ich bestehe darauf.','Sollte ich je stören, genügt ein dezentes Räuspern.'],
  nacht:'Der helle Punkt dort oben? Meine Tante. Sie lässt herzlich grüßen.',lieblich:'Inselbräu! Sie sind zu gütig. Ich erhebe mein Glas auf Sie.'}});
Object.assign(TIERE.bounty,{treu:.6,ruhe:.45});Object.assign(TIERE.mimsi,{treu:.15,ruhe:.8});
// ---------- Wer wohnt wo: der Name steht am Haus ----------
const hausVon=id=>Object.keys(tiles).find(h=>tiles[h].k==='house'&&tiles[h].b===id);
const freieHaeuser=()=>Object.keys(tiles).filter(h=>tiles[h].k==='house'&&!tiles[h].o&&!TIERE[tiles[h].b]);
let daL=[],daT=0;const dabei=()=>{const n=performance.now();if(n-daT>250){daT=n;daL=Object.keys(TIERE).filter(hausVon)}return daL};
const vorHaus=id=>{const[x,y]=(hausVon(id)||'18_12').split('_').map(Number);return[x+1,y+2.45]};
function einziehen(id,h){if(hausVon(id)||!freieHaeuser().includes(h))return;const[x,y]=h.split('_').map(Number);setTile(x,y,{...tiles[h],o:0,b:id});daT=0;const t=tier[id];[t.x,t.z]=[x+1,y+2.45];t.go=null;t.wait=3;t.net=null;say('🏡 '+TIERE[id].n+' zieht ein! Sagt doch gleich Hallo.',4000);drawPanel()}
function ausziehen(id){const h=hausVon(id);if(!h)return;const[x,y]=h.split('_').map(Number),{b,j,...r}=tiles[h];alleFab(()=>setTile(x,y,r));daT=0;say(TIERE[id].n+' packt die Koffer und kommt gern wieder zu Besuch.',3500);drawPanel()}
function wohnView(){const frei=freieHaeuser(),da=dabei(),wo=h=>{const[x,y]=h.split('_').map(Number);return['rotes','blaues','oranges','lila','grünes'][Math.floor(rnd(x,y)*5)]+' Dach'+(y<11?' im Norden':y>17?' im Süden':'')},bild=id=>{const s=window.tierBild?.(id);return s?el('img',{src:s,className:'mb tierb',alt:''}):'🐾'};
 return[el('p',{className:'info'},frei.length?el('b',{},frei.length===1?'Ein Haus ist frei.':frei.length+' Häuser sind frei.'):'Gerade ist kein Haus frei. Baut ein neues Haus oder stellt bei einem „Noch frei“ ein, damit jemand einziehen kann.'),
  el('h3',{},'Eure Nachbarn'),da.length?el('p',{className:'info'},'Tagsüber stehen Angestellte in ihrem Gebäude, nachts haben sie frei. Der Vorteil gilt immer und wächst mit den Herzen.'):'',...(da.length?da.map(id=>row(bild(id),TIERE[id].n+' '+'♥'.repeat(herzen(id))+'♡'.repeat(5-herzen(id)),jobText(id),jobWahl(id),el('button',{onclick(e){if(e.currentTarget.dataset.ja)ausziehen(id);else{e.currentTarget.dataset.ja=1;e.currentTarget.textContent='Wirklich?'}}},'Ausziehen lassen'))):[el('p',{className:'info'},'Noch wohnt niemand hier.')]),
  el('h3',{},'Möchten einziehen'),...Object.keys(TIERE).filter(id=>!da.includes(id)).map(id=>row(bild(id),TIERE[id].n,TIERE[id].art+' · mag '+TIERE[id].liebT+(fr(id)?' · kennt euch schon':''),frei.length?el('button',{className:'p1',onclick:()=>{const l=freieHaeuser();if(l.length<2)return einziehen(id,l[0]);wohnView.w=wohnView.w===id?null:id;drawPanel()}},wohnView.w===id?'Abbrechen':'Einziehen'):el('span',{className:'zu'},'kein Haus frei'),...(wohnView.w===id&&frei.length>1?[el('div',{className:'reihe'},frei.map(h=>el('button',{onclick(){wohnView.w=null;einziehen(id,h)}},'🏠 '+wo(h))))]:[]))),
  el('p',{className:'info'},'Wer auszieht, behält seine Herzen für euch und kann jederzeit zurückkommen, auch als Gast im Hotel.')]}
const HERZ=[10,30,60,100,160];
const HLOHN=[['80 Perlen',s=>s.got.coin=(s.got.coin||0)+80],['eine Muschellampe',s=>s.got['m:strand_lampe']=(s.got['m:strand_lampe']||0)+1],['300 Perlen',s=>s.got.coin=(s.got.coin||0)+300],['einen Teddybären',s=>s.got['m:kuschel_deko']=(s.got['m:kuschel_deko']||0)+1],['1000 Perlen',s=>s.got.coin=(s.got.coin||0)+1000]];
const fr=id=>sum('got','fr:'+id),herzen=id=>HERZ.filter(n=>fr(id)>=n).length;
const tier={};for(const id in TIERE)tier[id]={x:18,z:15,dx:0,dz:1,walk:0,wait:2,sit:0,go:null};
let tierMsg=0,tierSent=0,tierSatz='';
// Eine Person führt die Tiere, die andere sieht dieselben Bewegungen
const partnerDa=()=>mode&&remote[3-mode]&&Date.now()-remote[3-mode].seen<4000;
function tierPos(l){if(!Array.isArray(l))return;tierMsg=Date.now();l.slice(0,20).forEach(z=>{if(!Array.isArray(z)||!tier[z[0]])return;const q=z.slice(1);if(q.length===6&&q.every(Number.isFinite)){const t=tier[z[0]];t.net=q;if(Math.hypot(q[0]-t.x,q[1]-t.z)>4){t.x=q[0];t.z=q[1]}}})}
function tierStep(dt,draussenFrei){if(!mode)return;const free=(x,z)=>{const k=thing(Math.floor(x),Math.floor(z))?.k;return k!=='field'&&draussenFrei(x,z)};const folgt=partnerDa()&&+mode===2&&Date.now()-tierMsg<5000,ich=chars[+mode];
 for(const id of draussenTiere()){const t=tier[id],I=TIERE[id],spricht=panel==='tier'&&tab===id;
  if(folgt){if(!t.net)continue;const[x,z,dx,dz,w,s]=t.net,ex=x-t.x,ez=z-t.z,d=Math.hypot(ex,ez),k=Math.min(1,dt*(d>1?5:2.6));t.x+=ex*k;t.z+=ez*k;t.walk=w||d>.12?t.walk+dt*I.v*6:0;t.sit=s;if(d>.12){t.dx=ex/d;t.dz=ez/d}else{t.dx=dx;t.dz=dz}continue}
  if(!free(t.x,t.z)){ // zugebaut: nächster freier Platz
   let b=null;for(let r=1;r<14&&!b;r++)for(let a=0;a<12&&!b;a++){const x=t.x+Math.cos(a*.524)*r,z=t.z+Math.sin(a*.524)*r;if(free(x,z))b=[x,z]}if(b){t.x=b[0];t.z=b[1]}else[t.x,t.z]=vorHaus(id);t.go=null}
  if(spricht||t.halt>Date.now()){t.walk=0;t.go=null;t.wait=2;continue}
  if(t.go){const ex=t.go[0]-t.x,ez=t.go[1]-t.z,d=Math.hypot(ex,ez),s=I.v*dt;
   if(d<.15){t.go=null;t.wait=2+Math.random()*(2+I.ruhe*9);t.sit=Math.random()<I.ruhe?1:0;t.walk=0;continue}
   t.dx=ex/d;t.dz=ez/d;const nx=t.x+t.dx*s,nz=t.z+t.dz*s;if(free(nx+t.dx*.25,nz+t.dz*.25)){t.x=nx;t.z=nz;t.walk+=dt*I.v*6}else{t.go=null;t.wait=.4;t.walk=0}}
  else{t.walk=0;t.wait-=dt;if(t.wait>0)continue;t.sit=0;const px=ich.x/T,pz=ich.y/T,nah=!ich.room&&Math.hypot(px-t.x,pz-t.z);
   // Bounty läuft gern mit, Mimsi bleibt lieber für sich
   if(nah&&nah>1.6&&nah<11&&Math.random()<I.treu)t.go=[px+(Math.random()-.5)*2.4,pz+1+Math.random()];
   else{const hv=vorHaus(id);if(Math.hypot(hv[0]-t.x,hv[1]-t.z)>12&&Math.random()<.6){const w=Math.atan2(hv[1]-t.z,hv[0]-t.x)+(Math.random()-.5)*1.4;t.go=[t.x+Math.cos(w)*4,t.z+Math.sin(w)*4];continue}const a=Math.random()*6.283,r=1.5+Math.random()*4;t.go=[t.x+Math.cos(a)*r,t.z+Math.sin(a)*r]}}}
 if(partnerDa()&&!folgt&&Date.now()-tierSent>450){tierSent=Date.now();const f=v=>Math.round(v*100)/100;send('tiere',{l:draussenTiere().map(id=>[id,tier[id]]).map(([id,t])=>[id,f(t.x),f(t.z),f(t.dx),f(t.dz),t.walk>0?1:0,t.sit])})}}
function tierNah(c){if(c.room)return null;const x=c.x/T+c.dx*.5,z=c.y/T+c.dy*.5;let b=null,m=.95;for(const id of draussenTiere()){const d=Math.hypot(tier[id].x-x,tier[id].z-z);if(d<m){m=d;b=id}}return b}
function anreden(id){const t=tier[id],c=chars[+mode],ex=c.x/T-t.x,ez=c.y/T-t.z,d=Math.hypot(ex,ez)||1;t.dx=ex/d;t.dz=ez/d;t.halt=Date.now()+4000;
 const I=TIERE[id];tierSatz=!fr(id)?'Hallo! Ich bin '+I.n+'. Ich wohne jetzt hier, wenn das für euch passt.':isNight()&&Math.random()<.3?I.nacht:I.s[Math.floor(Math.random()*I.s.length)];openPanel('tier',id)}
function mehrFr(p,id,n){const s=stats[p],a=herzen(id);alleFab(()=>{s.got['fr:'+id]=(s.got['fr:'+id]||0)+n;plusT=0});const b=herzen(id); if(b>a&&!sum('got','fl:'+id+b)){s.got['fl:'+id+b]=1;HLOHN[b-1][1](s);setTimeout(()=>say('💛 '+TIERE[id].n+' hat euch noch lieber und schenkt euch '+HLOHN[b-1][0]+'!',5500),900)}}
function plaudern(p,id){const I=TIERE[id],s=stats[p];if(!count(p,'q'+id)){bump(p,'q'+id,1);mehrFr(p,id,3);
  const f=[['3 Holz','wood',3],['2 Steine','stone',2],['3 Obst','berry',3],['5 Würmer','b:wurm',5]][dice(today()+id+p,4)],k=f[1][1]===':'?f[1]:'x'+f[1];s.got[k]=(s.got[k]||0)+f[2];savePlayer(p);tierSatz='Schau, das habe ich heute für dich gefunden: '+f[0]+'!'}
 else{let n;do n=I.s[Math.floor(Math.random()*I.s.length)];while(n===tierSatz);tierSatz=n}drawPanel()}
function schenken(p,id,k){const I=TIERE[id];if(count(p,'g'+id)||have(k)<1)return;const lieb=I.lieb.some(q=>q===k||(q==='f:'&&k.startsWith('f:'))),mag=I.mag.includes(k);
 stats[p].spent[k]=(stats[p].spent[k]||0)+1;bump(p,'g'+id,1);mehrFr(p,id,lieb?7:mag?4:2);savePlayer(p);tierSatz=lieb?I.lieblich:mag?'Oh, das mag ich. Danke dir!':'Hm, interessant. Danke, ich hebe es auf.';drawPanel()}
function tierView(p){const id=tab,I=TIERE[id];if(!I)return[];const h=herzen(id),n=HERZ[h],src=window.tierBild?.(id),da=[...GOODS.map(([k,t])=>[k,t,RES[k]]),...FISH.map(f=>['f:'+f.id,f.n,pic(f)])].filter(q=>have(q[0])>0);
 return[el('div',{className:'garderobe'},src?el('img',{className:'spiegel',src,alt:I.n}):'',el('div',{className:'schrank'},
  el('p',{className:'info'},I.art+' · mag am liebsten '+I.liebT+(jobVon(id)?' · arbeitet hier: '+ARBEIT[jobVon(id)].n:'')),el('div',{className:'sprech'},tierSatz),
  el('div',{className:'sterne'},'♥'.repeat(h)+'♡'.repeat(5-h)),el('small',{},n?'Noch '+(n-fr(id))+' Punkte bis zum nächsten Herz':'Beste Freunde!'),
  el('div',{className:'reihe'},el('button',{className:'p1',onclick:()=>plaudern(p,id)},'💬 Plaudern')),
  el('h3',{},'Etwas schenken'),count(p,'g'+id)?el('p',{className:'info'},'Heute hat '+I.n+' schon etwas von dir bekommen. Morgen wieder!'):da.length?el('div',{className:'faecher'},da.map(([k,t,i])=>fach(i,have(k),t,{onclick:()=>schenken(p,id,k)}))):el('p',{className:'info'},'Du hast gerade nichts zum Verschenken.')))]}
Object.assign(TITLE,{tier:'🐾 Tierbewohner'});
