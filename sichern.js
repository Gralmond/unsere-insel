// Speichern von Hand, Abgleich mit dem Server und Aufräumen von Dingen, die übereinander gebaut wurden. Wird vor dem Hauptskript geladen.
const sich={laeuft:0,um:'',text:'',n:0};
const offenN=()=>pending.size+busy.size,warte=ms=>new Promise(r=>setTimeout(r,ms));
async function leerWarten(ms=25000){const bis=Date.now()+ms;while(offenN()){if(Date.now()>bis)return false;await warte(120)}return true}
const gleich=(a,b)=>{const s=v=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,s(v[k])])):Array.isArray(v)?v.map(s):v,j=v=>JSON.stringify(s(JSON.parse(JSON.stringify(v))));return j(a)===j(b)};
// alles, was dieser PC gerade kennt, unter seinem Speicherpfad
function hierStand(){const o=new Map();for(const k in tiles)o.set('tiles/'+k,tiles[k]);for(const k of new Set([...Object.keys(landmap),...Object.keys(bodenmap)])){const d=landDoc(k);if(d)o.set('land/'+k,d)}
 for(const h in rooms){const r=rooms[h];if(Object.keys(r.cfg||{}).length)o.set('rooms/'+h,r.cfg);for(const c in r.items)o.set('rooms/'+h+'/'+c,r.items[c])}return o}
async function sichern(){if(sich.laeuft||!mode)return false;sich.laeuft=1;sich.text='Speichere …';const zeig=()=>{if(panel==='pause')drawPanel()},ende=(t,ok)=>{sich.laeuft=0;sich.text=t;say(t,ok?3500:7000);zeig();return ok};zeig();
 try{savePlayer(+mode);const nein='⚠️ Speichern klappt gerade nicht. Bitte noch nicht neu laden, sondern Internet prüfen und noch einmal versuchen.';
  if(!await leerWarten())return ende(nein,false);const start=ep;geaendert.clear();horcht++;let r;try{r=await ladeAlles();await warte(1500)}finally{horcht--}if(r.error)return ende(nein,false);if(ep!==start)return ende('Die Insel wurde gerade zurückgesetzt.',false);
  const da=new Map(r.data.filter(q=>epOf(q.data)===ep).map(q=>{const{e,...d}=q.data;return[q.path,d]})),hier=hierStand();let neu=0;
  for(const[p,d]of hier)if(!da.has(p)&&!geaendert.has(p)){save(p,d);neu++}
  for(const[p,d]of da)if(!p.startsWith('players/')&&!geaendert.has(p)&&!pending.has(p)&&!busy.has(p)&&!(hier.has(p)&&gleich(hier.get(p),d)))apply(p,d,ep);
  if(!await leerWarten())return ende(nein,false);landCheck();sich.n=da.size+neu;sich.um=new Date().toLocaleTimeString('de-AT',{hour:'2-digit',minute:'2-digit'});
  return ende('✅ Alles gespeichert: '+sich.n.toLocaleString('de-AT')+' Einträge'+(neu?', '+neu+' davon nachgetragen':''),true)}catch(e){return ende('⚠️ Speichern klappt gerade nicht. Bitte noch einmal versuchen.',false)}}
async function sichernNeu(){if(await sichern())location.reload()}
const sichernView=()=>{const w=wirr();return[el('div',{className:'liste'},el('button',{className:'gross',disabled:!!sich.laeuft,onclick:sichern},sich.laeuft?'💾 Speichere …':'💾 Jetzt speichern'),el('button',{className:'gross',disabled:!!sich.laeuft,onclick:sichernNeu},'🔄 Speichern und neu laden')),
 el('p',{className:'info'},sich.um?'Zuletzt um '+sich.um+' Uhr geprüft: '+sich.n.toLocaleString('de-AT')+' Einträge sind sicher gespeichert.':'Das Spiel speichert auch von selbst bei jeder Änderung.'),
 ...(w.felder.length+w.moebel.length?[row('🧹','Überlagertes aufräumen',(w.felder.length?w.felder.length+(w.felder.length===1?' Ding':' Dinge')+' auf der Insel':'')+(w.felder.length&&w.moebel.length?' und ':'')+(w.moebel.length?w.moebel.length+' Möbel':'')+(w.felder.length+w.moebel.length===1?' liegt über etwas anderem.':' liegen übereinander.')+' Gebäude rücken auf den nächsten freien Platz, alles andere kommt ins Lager oder als Material zurück.',el('button',{className:'p1',onclick:()=>entwirren(+mode)},'Aufräumen'))]:[])]};
// ---------- Übereinander Gebautes ----------
function wirr(){const F=[],M=[],voll={},L=Object.entries(tiles).filter(([,t])=>t.k!=='frei'&&t.k!=='cut').map(([h,t])=>{const[x,y]=h.split('_').map(Number);return{h,t,x,y,z:felder(t.k,x,y).map(q=>q.join('_'))}});
 L.sort((a,b)=>INNEN.includes(b.t.k)-INNEN.includes(a.t.k)||b.z.length-a.z.length||(b.t.t||0)-(a.t.t||0)||(a.h<b.h?-1:1));for(const q of L){const u=q.z.find(c=>voll[c]);if(u)F.push({...q,ueber:voll[u]});else for(const c of q.z)voll[c]=q.h}
 for(const h in rooms){if(kindOf(h)==='fabrik'||festRoom(h)||!kindOf(h)&&raumNr(h)<0)continue;const o={};for(const[k,v]of Object.entries(rooms[h].items)){const it=itemOf(v.i);if(!it||it.e==='w'&&0)continue;const[x,y]=k.split('_').map(n=>parseInt(n)),[w,d]=dims(it,v.r),c=[];for(let a=0;a<w;a++)for(let b=0;b<d;b++)c.push(it.e+(x+a)+'_'+(y+b));if(c.some(q=>o[q]))M.push({h,k,v});else for(const q of c)o[q]=1}}
 return{felder:F,moebel:M}}
function entwirren(p){if(partnerDa()&&p===2)return say('Das macht am besten Figur 1, solange ihr beide spielt.',3000);const w=wirr(),s=stats[p];let weg=0,um=0;
 for(const q of w.felder){const{t,x,y,h}=q,T0=toolOf(t.k),W=weltY(y),doppelt=INNEN.includes(t.k)&&t.k!=='house'&&Object.keys(tiles).some(k=>k!==h&&tiles[k].k===t.k&&weltY(+k.split('_')[1])===W),leer=!Object.keys(rooms[h]?.items||{}).length;
  if(INNEN.includes(t.k)&&!(doppelt&&leer)){let ziel=null;for(let r=1;r<40&&!ziel;r++)for(let a=-r;a<=r&&!ziel;a++)for(let b=-r;b<=r;b++)if(Math.max(Math.abs(a),Math.abs(b))===r&&planPasst({x,y,t,r:t.r},x+a,y+b)&&felder(t.k,x+a,y+b).every(([u,v])=>!thing(u,v)||thing(u,v).k==='stump')){ziel=[x+a,y+b];break}
   if(ziel){versetzen({x,y,t},ziel[0],ziel[1],t.r|0);um++}continue}
  if(istDeko(t.k)){PFL[t.d]||dekoIt(t.d)?dekoTausch(p,t.d,1):0}else if(t.k==='truhe'){truheLeeren(p,t.c);for(const r in T0?.c||{})s.got[r]=(s.got[r]||0)+T0.c[r]}else for(const r in T0?.c||{})s.got[r]=(s.got[r]||0)+T0.c[r];
  setTile(x,y,null);if(rooms[h]&&leer&&Object.keys(rooms[h].cfg||{}).length){save('rooms/'+h,null);delete rooms[h]}weg++}
 for(const{h,k,v}of w.moebel){if(v.i==='truhe')truheLeeren(p,v.c);s.got['m:'+v.i]=(s.got['m:'+v.i]||0)+1;setItem(h,k,null);weg++}
 savePlayer(p);say('🧹 Aufgeräumt: '+(um?um+' Gebäude umgesetzt':'')+(um&&weg?', ':'')+(weg?weg+(weg===1?' Ding':' Dinge')+' weggeräumt und als Material oder Möbel zurückbekommen':''),5000);drawPanel()}
const wirrHinweis=()=>{const w=wirr(),n=w.felder.length+w.moebel.length;if(mode&&n)say('🧹 '+n+(n===1?' Ding liegt':' Dinge liegen')+' übereinander. Im Menü (Esc) könnt ihr das mit einem Klick aufräumen.',9000)};
addEventListener('beforeunload',e=>{if(typeof pending!=='undefined'&&mode&&offenN()){e.preventDefault();e.returnValue=''}});
