// Silvester auf der Insel: Countdown, Feuerwerk, Schnee, Wunderkerzen. Richtet sich nach der echten Uhr. Wird vor dem Hauptskript geladen.
const festJetzt=()=>new Date(Date.now()+(window.testDatum||0));
let festM={t:-1e9};
// tag: 31.12. oder 1.1. (Schnee) · nacht: ab 18 Uhr bis 2 Uhr ist auf der Insel durchgehend klare Nacht
function fest(){const n=performance.now();if(n-festM.t<500)return festM;const d=festJetzt(),m=d.getMonth(),t=d.getDate(),h=d.getHours(),s=m===11&&t===31,j=m===0&&t===1,y=d.getFullYear()+(s?1:0),um=+new Date(y,0,1);return festM={t:n,tag:s||j,vor:s,neu:j,nacht:s&&h>=18||j&&h<2,jahr:y,um}}
// Schnee: von selbst nur an Silvester und Neujahr, mit dem Schalter im Menü jederzeit ('an'/'aus', leer = von selbst). Gilt nur an diesem Gerät und ändert nur das Aussehen.
let schneeW='';try{schneeW=localStorage.getItem('insel-schnee')||'';if(schneeW==='aus'&&!fest().tag)schneeW=''}catch(e){}
const schneeAn=()=>schneeW?schneeW==='an':!!fest().tag;
function schneeWahl(an){schneeW=an===!!fest().tag&&!an?'':an?'an':'aus';try{localStorage.setItem('insel-schnee',schneeW)}catch(e){}}
const festRest=()=>fest().um-festJetzt(); // Millisekunden bis Mitternacht
// Zeiten der großen Schau: jede halbe Stunde kurz, um Mitternacht eine Viertelstunde
function schauAn(){const F=fest();if(!F.nacht)return 0;const r=-festRest();if(r>=0&&r<9e5)return r<9e4?3:2;const d=festJetzt(),s=(d.getMinutes()%30)*60+d.getSeconds();return s<90?1:0}
const RFARB=[['#ff5a7a','#ffd0dc'],['#ffd24a','#fff3c0'],['#5ad0ff','#d8f6ff'],['#7dff9a','#e6ffe0'],['#c48aff','#f3e0ff'],['#ff9a3a','#ffe2b0'],['#ffffff','#ffe9a8'],['#ff6ad5','#8af0ff']];
let raketen=[],schauN=-1,letzteR=0;
// form: 0 Kugel, 1 Ring, 2 Herz, 3 Goldregen, 4 zweifarbig; u,v: Platz im Bild oder x,z: Platz auf der Insel
function raketeLos(r){raketen.push({t:performance.now()/1000,...r});if(raketen.length>14)raketen.shift();knallTon(r.leise?.35:1)}
function schauTakt(){const a=schauAn();if(!a)return;const takt=a===3?520:a===2?900:1500,n=Math.floor(+festJetzt()/takt);if(n===schauN)return;schauN=n;const Z=(k,m)=>dice('fw'+n+k,m),z=Z('f',100);
 raketeLos({u:(Z('u',140)-70)/100,v:.3+Z('v',55)/100,c:Z('c',RFARB.length),f:z<34?0:z<50?1:z<68?2:z<82?3:4,g:a===3?1.15:1,leise:a<2});if(a===3&&n%4===0)raketeLos({u:(Z('u2',140)-70)/100,v:.35+Z('v2',45)/100,c:Z('c2',RFARB.length),f:2,g:1.2,leise:1})}
setInterval(schauTakt,120);
function eigeneRakete(){const p=+mode,c=chars[p],n=Date.now();if(!p||c.room)return say('Für Raketen müsst ihr nach draußen.',1800);if(n-letzteR<900)return;letzteR=n;const r={x:+(c.x/T+c.dx*1.2).toFixed(1),z:+(c.y/T+c.dy*1.2-.4).toFixed(1),c:Math.floor(Math.random()*RFARB.length),f:Math.floor(Math.random()*5)};raketeLos(r);send('rakete',r)}
function raketeNetz(q){if(!q||![q.x,q.z,q.c,q.f].every(Number.isFinite)||!RFARB[q.c])return;const p=+mode,c=chars[p];if(!p||c.room)return;raketeLos(Math.hypot(q.x-c.x/T,q.z-c.y/T)<16?{x:q.x,z:q.z,c:q.c,f:q.f}:{u:Math.random()-.5,v:.45,c:q.c,f:q.f,g:.7,leise:1})}
// Pfeifen und Knall, direkt im Browser erzeugt
let rausch=null;function knallTon(v){if(!mode||!ak&&!akAn()||ak.state!=='running')return;const z=lautZiel('g'),t=ak.currentTime+.02,o=ak.createOscillator(),g=ak.createGain();o.type='sine';o.frequency.setValueAtTime(500,t);o.frequency.exponentialRampToValueAtTime(1500,t+.75);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035*v,t+.1);g.gain.linearRampToValueAtTime(0,t+.8);o.connect(g);g.connect(z);o.start(t);o.stop(t+.85);
 if(!rausch){rausch=ak.createBuffer(1,ak.sampleRate,ak.sampleRate);const d=rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const b=ak.createBufferSource(),f=ak.createBiquadFilter(),h=ak.createGain();b.buffer=rausch;f.type='lowpass';f.frequency.setValueAtTime(1400,t+.85);f.frequency.exponentialRampToValueAtTime(140,t+1.5);h.gain.setValueAtTime(0,t+.84);h.gain.linearRampToValueAtTime(.3*v,t+.86);h.gain.exponentialRampToValueAtTime(.001,t+1.75);b.connect(f);f.connect(h);h.connect(z);b.start(t+.84);b.stop(t+1.8)}

// ---------- Anzeige: Uhr, Knöpfe, große Zahlen ----------
let himmel=false;const FB0=el('div',{className:'box',id:'fest',hidden:true}),FG=el('div',{id:'festgross',hidden:true});document.body.append(FB0,FG);
const himmelAn=an=>{himmel=an;festAlt='';festTakt()};
let festAlt='',festGr='',festAuto=0;
const restText=r=>{const s=Math.ceil(r/1000),h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?h+' Std. '+m+' Min.':m?m+' Min. '+String(s%60).padStart(2,'0')+' Sek.':s+' Sekunden'};
function festTakt(){const F=fest(),p=+mode,r=festRest(),da=p&&F.tag&&!plan&&!deco&&!panel&&!(SP&&window.mini3d?.an());if(himmel&&(!p||!F.nacht||chars[p].room||plan))himmel=false;
 FB0.hidden=!da||!F.nacht&&!F.vor;if(!FB0.hidden){const uhr0=r>0?'🎆 Noch '+restText(r):'🎆 Frohes neues Jahr!',k=[F.nacht,himmel,!!chars[p].room].join();if(k!==festAlt){festAlt=k;const kn=(t,fn)=>el('button',{onclick(e){e.currentTarget.blur();fn()}},t);FB0.replaceChildren(el('b',{id:'festuhr'},uhr0),...(F.nacht&&!chars[p].room?[kn(himmel?'↩️ Zurück':'🌌 In den Himmel schauen',()=>himmelAn(!himmel)),kn('🚀 Rakete zünden',eigeneRakete),kn('✨ Wunderkerze',()=>mach('funken'))]:[]))}const e=$('festuhr');if(e&&e.textContent!==uhr0)e.textContent=uhr0}
 // große Zahlen für die letzten zehn Sekunden, danach der Neujahrsgruß
 let g='';if(p&&r>0&&r<=10000)g=String(Math.ceil(r/1000));else if(p&&r<=0&&r>-14000)g='Frohes neues Jahr!|'+F.jahr;if(g!==festGr){festGr=g;FG.hidden=!g;const[a,b]=g.split('|');FG.replaceChildren(...(b?[el('small',{},a),el('b',{},b),el('span',{},'🥂 '+chars[1].name+' & '+chars[2].name)]:[el('b',{},a)]));if(b){klangSpiel('sieg');for(const id of draussenTiere())tierRuf[id]={t:['Frohes Neues!','Juhu!','Prosit Neujahr!','So schön bunt!','Ein tolles Jahr für euch!'][dice(id+'nj',5)],bis:Date.now()+15e3}}else if(g)klangSpiel('ping')}
 if(p&&r>0&&r<40000&&!festAuto){festAuto=1;if(chars[p].room)say('🎆 Gleich ist Mitternacht! Schnell nach draußen!',6000);else if(!panel&&!plan)himmelAn(true)}
 if(p&&ready&&F.tag)festGabe(p,F)}
// Hut ab Silvester, Neujahrsperlen ab Mitternacht, beides einmal pro Person
function festGabe(p,F){const s=stats[p],k='nj'+F.jahr;if(!s.got['sv'+F.jahr]){s.got['sv'+F.jahr]=1;s.got['k:tparty']=1;savePlayer(p);setTimeout(()=>say('🎉 Heute ist '+(F.vor?'Silvester':'Neujahr')+'! In der Garderobe (G) liegt ein Partyhut für euch.',6000),2500)}
 if(F.neu&&!s.got[k]){s.got[k]=1;s.got.coin=(s.got.coin||0)+F.jahr;savePlayer(p);setTimeout(()=>say('🥂 Neujahrsgeschenk: +'+F.jahr+' Perlen! Auf ein wunderschönes Jahr.',7000),festRest()>-20000?15500:9000)}}
setInterval(festTakt,250);
