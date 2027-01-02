// Tageszeit, Wetter, Schwimmen und Tauchen, Gesten und Chat. Wird vor dem Hauptskript geladen.
// ---------- Uhr und Wetter: folgen aus der echten Zeit, damit beide dasselbe sehen ----------
const jetztM=()=>mode&&fest().nacht?29:mode?(Date.now()/6e4+(window.testZeit||0))%40:echtM(); // 20 Minuten Tag, 20 Minuten Nacht
// Im Hauptmenü gilt die echte Uhr: Sonnenauf- und -untergang ungefähr wie in Mitteleuropa, je nach Jahreszeit
function echtM(){const d=new Date(),h=window.testUhr??d.getHours()+d.getMinutes()/60,tag=(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5,win=Math.max(new Date(d.getFullYear(),0,1).getTimezoneOffset(),new Date(d.getFullYear(),6,1).getTimezoneOffset()),mit=12.1+(d.getTimezoneOffset()<win?1:0),halb=6.1+2*Math.cos((tag-172)/365*2*Math.PI),auf=mit-halb,ab=mit+halb;return h>=auf&&h<ab?(h-auf)/(ab-auf)*20:20+((h-ab+24)%24)/(24-(ab-auf))*20}
const isNight=()=>jetztM()>=20;
const nachtK=()=>{const m=jetztM();return m<1?.5-m/2:m<19?0:m<21?(m-19)/2:m<39?1:1-(m-39)/2}; // 0 Tag, 1 Nacht
const WETTER={sonne:['☀️','Sonnenschein'],regen:['🌧️','Regen'],nebel:['🌫️','Nebel']},WSLOT=10*6e4;
const wetterIn=s=>{const r=dice('wetter'+s,100);return r<58?'sonne':r<83?'regen':'nebel'};
const wetter=()=>window.testWetter||fest().tag&&'sonne'||!mode&&'sonne'||wetterIn(Math.floor(Date.now()/WSLOT));
const wetterK=art=>{if(!mode||fest().tag&&!window.testWetter)return art==='sonne'?1:0;if(window.testWetter)return window.testWetter===art?1:0;const s=Math.floor(Date.now()/WSLOT),u=Math.min(1,(Date.now()%WSLOT)/4e4),a=wetterIn(s-1)===art?1:0,b=wetterIn(s)===art?1:0;return a+(b-a)*u};
const uhr=()=>{if(fest().nacht&&mode){const d=festJetzt();return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')}const h=6+jetztM()*.6,s=Math.floor(h%24),m=Math.floor(h%1*6)*10;return s+':'+String(m).padStart(2,'0')};
const zeitText=()=>{const w=wetter();return(w==='sonne'&&isNight()?'🌙':WETTER[w][0])+' '+uhr()};
const zeitTitel=()=>(isNight()?'Nacht':'Tag')+' · '+(isNight()&&wetter()==='sonne'?'Klarer Himmel':WETTER[wetter()][1])+' · noch '+Math.ceil(20-jetztM()%20)+' Minuten bis '+(isNight()?'Sonnenaufgang':'Sonnenuntergang');

// ---------- Schwimmen und Tauchen ----------
const ANZUG={p:1200,ab:2},hatAnzug=p=>!!(stats[p]?.got.anzug>0),LUFT=16;
function springen(p){const c=chars[p];if(c.room||c.swim||c.sit||fishing[p]?.reel)return;
 for(const r of[.7,1.1,1.5]){const x=c.x/T+c.dx*r,z=c.y/T+c.dy*r;if(window.istWasser?.(x,z)){delete fishing[p];if(c.tool)pick(p,0);c.x=x*T;c.y=z*T;c.swim=1;c.tauch=0;sofort=1;bar();
   if(!springen.s){springen.s=1;say(hatAnzug(p)?'E taucht unter. Schwimmt ans Ufer, um herauszukommen.':'Schwimmt ans Ufer, um herauszukommen. Zum Tauchen braucht ihr einen Taucheranzug.',4000)}return}}
 say('Stell dich ans Wasser und schau hinein.',1500)}
let sofort=0;
function tauchen(p,an){const c=chars[p];c.tauch=an?1:0;if(an)c.luft=luftMax(p);sofort=1}
function wasserAct(p){const c=chars[p];if(!c.tauch){if(!hatAnzug(p))return say('Zum Tauchen braucht ihr einen Taucheranzug aus dem Laden.',2200);return tauchen(p,1)}
 const gr=grabNah(c);if(gr)return graben(p,gr);const q=tierImWasser(p);if(q){weg.add(q.key);send('tief',{k:q.key});tauchen(p,0);return caught(p,q.f)}tauchen(p,0)}
// Meerestiere am Boden: Plätze wechseln alle vier Minuten und sind für beide gleich
const weg=new Set();let grund={k:''};
function meeresGrund(){const s=Math.floor(Date.now()/24e4),Q=REG[meineWelt()],k=s+'|'+landCheck.v+Q.n;if(grund.k===k)return grund.l;const l=[],nacht=isNight();if(weg.size>200)weg.clear();
 const see=(x,y)=>ground(x,y)==='water'&&!land(x,y)&&!landmap[x+'_'+y];
 for(let i=0;i<260&&l.length<30;i++){const x=2+dice(s+'x'+i,Q.x1-4),y=Q.y0+2+dice(s+'y'+i,Q.y1-Q.y0-4);let ok=see(x,y)&&see(x+1,y)&&see(x-1,y)&&see(x,y+1)&&see(x,y-1),nah=false;if(!ok)continue;
  for(let a=-5;a<=5&&!nah;a++)for(let b=-5;b<=5;b++)if(ground(x+a,y+b)!=='water'){nah=true;break}if(!nah)continue;
  const z=dice(s+'r'+i,100),r=z<50?1:z<81?2:z<95?3:4,f=FISH.filter(q=>q.w==='b'&&q.r===r&&(!q.t||(q.t==='n')===nacht));if(f.length)l.push({key:s+'_'+x+'_'+y,x:x+.5,y:y+.5,i,f:f[dice(s+'f'+i,f.length)]})}
 grund={k,l};return l}
const grundOrt=(q,t=Date.now()/1000)=>{const v=.2+q.f.r*.16,r=.25+q.f.r*.2;return[q.x+Math.sin(t*v+q.i)*r,q.y+Math.cos(t*v*.8+q.i*2)*r]};
function tierImWasser(p){const c=chars[p],x=c.x/T+c.dx*.25,z=c.y/T+c.dy*.25;let b=null,m=.85;for(const q of meeresGrund()){if(weg.has(q.key))continue;const[a,d]=grundOrt(q),e=Math.hypot(a-x,d-z);if(e<m){m=e;b=q}}return b}
function luftStep(p,dt){const c=chars[p],e=$('luft');if(!c.tauch){if(e.style.display!=='none')e.style.display='none';return}c.luft-=dt;e.style.display='block';$('luftB').style.width=Math.max(0,c.luft/luftMax(p)*100)+'%';if(c.luft<=0){tauchen(p,0);say('Luft holen!',1200)}}
const wasserHint=p=>{const c=chars[p];return c.tauch?grabNah(c)?'E: hier graben':tierImWasser(p)?'E: fangen!':'E: auftauchen':hatAnzug(p)?'E: untertauchen':'Zum Ufer schwimmen, um herauszukommen'};
function amWasser(c){return[.7,1.1,1.5].some(r=>window.istWasser?.(c.x/T+c.dx*r,c.y/T+c.dy*r))}

// ---------- Gesten ----------
const EMOS=[['winken','👋','Winken',2.4],['jubeln','🎉','Jubeln',2.4],['tanzen','🎵','Tanzen',9],['lachen','😂','Lachen',2.6],['weinen','😢','Weinen',3],['herz','❤️','Herz zeigen',2.6],['denken','🤔','Nachdenken',3],['verbeugen','🙇','Verbeugen',1.8],['hinsetzen','😌','Hinsetzen',30],['schmollen','😤','Schmollen',3],
 ['stupsen','👉','Anstupsen',1.6,1],['highfive','🙌','High Five',1.6,1],['umarmen','🤗','Umarmen',3,1],['kuss','😘','Küsschen',2.4,1],['klaps','🍑','Klaps auf den Po',1.7,1],['kitzeln','🤭','Kitzeln',2.4,1],['paartanz','💃','Zusammen tanzen',9,1],
 ['kuscheln','🥰','Kuscheln',90,2],['loeffel','🥄','Löffelchen',90,2],['lehnen','😌','Anlehnen',90,2],['haendchen','🤝','Händchen halten',90,2],['nachtkuss','😘','Gutenachtkuss',3,2],['kissen','🪶','Kissenschlacht',5,2],['funken','✨','Wunderkerze',25],['anstossen','🥂','Anstoßen',3,1]]
 .map(a=>({k:a[0],i:a[1],n:a[2],d:a[3],paar:!!a[4],bett:a[4]===2}));
const EREAKT={stupsen:'❗',highfive:'🙌',umarmen:'💞',kuss:'😊',klaps:'😳',kitzeln:'😂',paartanz:'💃',kuscheln:'💞',loeffel:'💞',lehnen:'🥰',haendchen:'💗',nachtkuss:'😊',kissen:'😆',anstossen:'🥂'},emoOf=k=>EMOS.find(e=>e.k===k);
const emo={},blase={};let emoMenu=false;
const ruf=(p,t,s,gross)=>blase[p]={t,bis:Date.now()+s*1000,gross};
function emoStart(p,k,x){const e=emoOf(k);if(!e)return;const now=Date.now();emo[p]={k,t:now,d:e.d,r:'a'};if(!(blase[p]&&!blase[p].gross&&blase[p].bis>now))ruf(p,e.i,Math.min(e.d,3),1);
 if(e.paar){const q=3-p;emo[q]={k,t:now,d:e.d,r:'b'};setTimeout(()=>{if(!(blase[q]&&!blase[q].gross&&blase[q].bis>Date.now()))ruf(q,EREAKT[k],1.8,1)},k==='umarmen'||k==='paartanz'||e.bett?0:450);
  if(q===+mode){const c=chars[q],a=chars[p];if(k!=='klaps'&&!e.bett){const ex=(x?x[0]:a.x)-c.x,ey=(x?x[1]:a.y)-c.y,d=Math.hypot(ex,ey)||1;c.dx=ex/d;c.dy=ey/d}delete fishing[q];sofort=1;say(a.name+': '+e.n+' '+e.i,1800)}}}
// liegen beide im selben Bett?
const imBett=p=>{const a=chars[p],b=chars[3-p];return!!(partnerDa()&&a.room&&a.room===b.room&&a.sit>1&&b.sit>1&&Math.hypot(a.x-b.x,a.y-b.y)/T<1.2)};
function mach(k){zeigEmos(false);const p=+mode,e=emoOf(k),c=chars[p];if(!e||fishing[p]?.reel)return;fischWeg(p);if(c.swim&&k!=='winken')return say('Das geht nur an Land.',1300);
 if(e.bett){if(!imBett(p))return say('Legt euch zuerst zusammen in ein Doppelbett.',2000);sofort=1;emoStart(p,k);send('emo',{p,k});return}
 if(c.sit){if(e.paar||k!=='winken')standUp(c)}
 if(e.paar){const q=3-p,o=chars[q],da=partnerDa()&&(o.room||null)===(c.room||null);if(!da)return say(o.name+' ist gerade nicht in der Nähe.',1800);
  if(Math.hypot(o.x-c.x,o.y-c.y)/T>2.2)return say('Geh etwas näher zu '+o.name+'.',1500);if(o.sit||o.swim)return say(o.name+' sitzt oder schwimmt gerade.',1500);
  // passenden Platz einnehmen: gegenüber, beim Klaps hinter der anderen Figur
  const ab={umarmen:.42,kuss:.44,klaps:.5,paartanz:.6}[k]||.66;let ex=c.x-o.x,ey=c.y-o.y;if(k==='klaps'){ex=-o.dx;ey=-o.dy}const d=Math.hypot(ex,ey)||1;if(!(Math.abs(ex)+Math.abs(ey)))ex=1;
  const x=o.x+ex/d*ab*T,y=o.y+ey/d*ab*T;if(window.gehbar?.(x/T,y/T)){c.x=x;c.y=y}c.dx=-ex/d;c.dy=-ey/d}
 delete fishing[p];c.walk=0;sofort=1;emoStart(p,k);send('emo',{p,k,x:[c.x,c.y]})}
function zeigEmos(an){emoMenu=an;const b=$('emos');b.style.display=an?'block':'none';if(!an)return;closeChat();
 const kn=(e,i)=>el('button',{onclick:()=>mach(e.k)},el('span',{className:'gross2'},e.i),el('small',{},e.n+(i<10?' ('+(i+1)%10+')':'')));
 b.replaceChildren(...(imBett(+mode)?[el('b',{},'Im Bett'),el('div',{className:'emo'},EMOS.filter(e=>e.bett).map(e=>kn(e,99)))]:[]),el('b',{},'Gesten'),el('div',{className:'emo'},EMOS.filter(e=>!e.paar&&(e.k!=='funken'||fest().tag)).map(kn),el('button',{onclick(){zeigEmos(false);fischZeig=true;openPanel('inv','fisch')}},el('span',{className:'gross2'},'🐟'),el('small',{},'Fisch zeigen'))),el('b',{},'Mit '+chars[3-mode].name+' (stellt euch nah zusammen)'),el('div',{className:'emo'},EMOS.filter(e=>e.paar&&!e.bett&&(e.k!=='anstossen'||fest().tag)).map(e=>kn(e,99))))}

// ---------- Chat ----------
let chatAuf=false;const verlauf=[];
function openChat(){if(!mode)return;zeigEmos(false);for(const k in keys)keys[k]=false;chatAuf=true;$('chat').style.display='flex';$('chatI').value='';$('chatI').focus()}
function closeChat(){if(!chatAuf)return;chatAuf=false;$('chat').style.display='none';$('chatI').blur()}
function chatZeig(p,t){t=String(t).replace(/\s+/g,' ').trim().slice(0,140);if(!t)return;ruf(p,t,Math.min(12,3.5+t.length*.07));verlauf.push({p,t,bis:Date.now()+16e3});if(verlauf.length>5)verlauf.shift();malVerlauf()}
function malVerlauf(){const l=verlauf.filter(v=>v.bis>Date.now());$('verlauf').replaceChildren(...l.map(v=>el('div',{},el('b',{style:'color:'+chars[v.p].col},chars[v.p].name+': '),v.t)));$('verlauf').style.display=l.length?'block':'none'}
function sendeChat(e){e.preventDefault();const t=$('chatI').value.trim();closeChat();if(!t)return;chatZeig(+mode,t);send('chat',{p:+mode,t});if(!partnerDa())say(chars[3-mode].name+' ist gerade nicht online und sieht die Nachricht nicht.',2500)}
const vonAnderem=p=>(p===1||p===2)&&p!==+mode;
function lebenKanal(ch){ch.on('broadcast',{event:'musik'},({payload:q})=>musikNetz(q));ch.on('broadcast',{event:'foto'},({payload:q})=>fotoNetz(q));ch.on('broadcast',{event:'spiel'},({payload:q})=>spielNetz(q));return ch.on('broadcast',{event:'chat'},({payload:q})=>{if(vonAnderem(q?.p)&&typeof q.t==='string')chatZeig(q.p,q.t)})
 .on('broadcast',{event:'rakete'},({payload:q})=>raketeNetz(q)).on('broadcast',{event:'emo'},({payload:q})=>{if(vonAnderem(q?.p)&&emoOf(q.k))emoStart(q.p,q.k,Array.isArray(q.x)&&q.x.every(Number.isFinite)?q.x:null)})
 .on('broadcast',{event:'tief'},({payload:q})=>{if(typeof q?.k==='string'&&q.k.length<40)weg.add(q.k)})}
const sozial=()=>[knopf('💬 Chat','Taste T',openChat),knopf('😄 Gesten','Taste C',()=>zeigEmos(!emoMenu),emoMenu),knopf('📸 Foto','Taste Y',fotoStart)];
setInterval(()=>{if(verlauf.length)malVerlauf()},1000);
