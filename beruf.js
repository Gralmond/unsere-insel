// Berufe: Stufen, Aufträge, Vorteile in der Fabrik und beim Sammeln. Wird vor dem Hauptskript geladen.
// hand: Erfahrung je Handgriff · ware: Erfahrung je abgeholtem Stück aus der Fabrik
const JOBS={
 holz:{n:'Holzfäller',i:'🪓',hand:{wood:4},ware:{wood:1,brett:3},best:['baum','saege'],hut:'holzm',d:'Fällt Bäume und lässt Baumschule und Sägewerk schneller laufen'},
 stein:{n:'Steinmetz',i:'⛏️',hand:{stone:5},ware:{stone:1.5,ziegel:3.5},best:['grube','ziegelei'],hut:'helm',d:'Klopft Steine und lässt Steinbruch und Ziegelei schneller laufen'},
 garten:{n:'Gärtner',i:'🌱',hand:{veg:5,berry:3},ware:{veg:1.5,berry:1.5},best:['beet','obst'],hut:'blatt',d:'Erntet mehr und lässt Gemüsebeet und Obstgarten schneller laufen'},
 brau:{n:'Braumeister',i:'🍺',hand:{veg:3,berry:3},ware:{bier:5},best:['brauerei'],hut:'braum',d:'Braut schneller und verkauft Inselbräu teurer'}};
const JMAX=10,jobAb=l=>40*l*(l-1); // Erfahrung, ab der die Stufe erreicht ist
const lvlVon=x=>{let l=1;while(l<JMAX&&x>=jobAb(l+1))l++;return l};
const jobXpOf=(p,j)=>stats[p].got['xp:'+j]||0,jobLvl=(p,j=stats[p].job)=>j?lvlVon(jobXpOf(p,j)):0;
// Tempo eines Betriebs: 10 % je Stufe; bei zwei Leuten im selben Beruf zählt die höhere Stufe
const tempo=id=>{let m=0;for(const p of[1,2]){const j=stats[p].job;if(j&&JOBS[j].best.includes(id))m=Math.max(m,jobLvl(p))}return(1+m*.1)*(1+plus('fabrik')/100)};
const tempoSig=()=>plus('fabrik')+'|'+[1,2].map(p=>(stats[p].job||'')+jobLvl(p)).join();
const handPlus=(p,r)=>JOBS[stats[p].job]?.hand[r]?Math.floor(jobLvl(p)/3):0;
const brauPreis=p=>stats[p].job==='brau'?1+.05*jobLvl(p):1;
// Bevor sich das Tempo ändert, wird in allen Fabriken festgehalten, was schon in den Kisten liegt
const alleFab=fn=>Object.keys(tiles).filter(h=>tiles[h].k==='fabrik').reduce((f,h)=>()=>umbau(h,f),fn)();
function jobXp(p,n){const s=stats[p],j=s.job;if(!j||!(n>0))return;const k='xp:'+j,a=jobLvl(p),neu=Math.round((jobXpOf(p,j)+n)*10)/10,b=lvlVon(neu);
 if(b===a){s.got[k]=neu;return}
 alleFab(()=>s.got[k]=neu);const l=60*b;s.got.coin=(s.got.coin||0)+l;const hut=a<3&&b>=3&&!sum('got','k:t'+JOBS[j].hut);if(hut)s.got['k:t'+JOBS[j].hut]=1;
 setTimeout(()=>say('🎉 '+JOBS[j].n+' Stufe '+b+'! +'+l+' Perlen'+(hut?' und eure Berufsmütze liegt in der Garderobe':''),5500),1000)}
const jobHand=(p,r)=>jobXp(p,JOBS[stats[p].job]?.hand[r]||0);
function jobWare(p,w){const m=JOBS[stats[p].job]?.ware;if(m){let n=0;for(const g in w)n+=(m[g]||0)*w[g];jobXp(p,n)}}
function setJob(p,j){if(stats[p].job===j)return;alleFab(()=>{stats[p].job=j});savePlayer(p);say(JOBS[j].i+' Du bist jetzt '+JOBS[j].n+'!',2500);drawPanel()}
// drei Lieferaufträge am Tag, wachsen mit der Stufe
const AMENGE={wood:20,stone:12,berry:12,veg:10,brett:10,ziegel:8,bier:6};
function auftraege(p){const j=stats[p].job;if(!j)return[];const l=jobLvl(p),w=Object.keys(JOBS[j].ware).concat(j==='brau'?['veg']:[]);
 return[0,1,2].map(i=>{const g=l<2&&j!=='brau'?w[j==='garten'?i%2:0]:j==='brau'&&l<2?'veg':w[dice(today()+j+i,w.length)],n=Math.round((AMENGE[g]+i*2)*(1+.3*(l-1))),c=GOODS.find(q=>q[0]===g)[2];return{i,g,n,lohn:Math.round(n*c*1.6/5)*5+20,xp:20+8*l}})}
function liefern(p,a){const s=stats[p];if(count(p,'o'+a.i)||have(a.g)<a.n)return;s.spent[a.g]=(s.spent[a.g]||0)+a.n;s.got.coin=(s.got.coin||0)+a.lohn;bump(p,'o'+a.i,1);jobXp(p,a.xp);savePlayer(p);say('Geliefert! +'+a.lohn+' Perlen, +'+a.xp+' Erfahrung',2500);drawPanel()}
function vorteil(j,l){const t=JOBS[j].best.map(b=>MACH[b].n).join(' und ')+' +'+l*10+' % Tempo',h=Math.floor(l/3);return t+(h?' · +'+h+' beim Sammeln von Hand':'')+(j==='brau'?' · Inselbräu +'+l*5+' % Preis':'')}
const JOBTABS=[['mein','Mein Beruf'],['alle','Alle Berufe']];
function jobView(p){const j=stats[p].job,q=3-p,oj=stats[q].job,out=[],anderer=el('p',{className:'info'},chars[q].name+': '+(oj?JOBS[oj].i+' '+JOBS[oj].n+' · Stufe '+jobLvl(q):'noch ohne Beruf'));
 if(tab!=='alle'){if(!j)return[el('p',{className:'info'},'Du hast noch keinen Beruf.'),el('button',{className:'gross',onclick:()=>menueTab('alle')},'🧰 Beruf aussuchen'),anderer];const J=JOBS[j],x=jobXpOf(p,j),l=jobLvl(p),a=jobAb(l),b=jobAb(l+1);
  out.push(row(J.i,J.n+' · Stufe '+l,vorteil(j,l)),el('div',{className:'balken'},el('span',{style:'width:'+(l<JMAX?(x-a)/(b-a)*100:100)+'%'}),el('b',{},l<JMAX?Math.floor(x-a)+' von '+(b-a)+' bis Stufe '+(l+1):'Höchste Stufe erreicht!')),
   l<JMAX?el('p',{className:'info'},'Nächste Stufe: '+vorteil(j,l+1)+(l<3?' · Berufsmütze ab Stufe 3':'')):'',
   el('h3',{},'Deine Aufträge heute'),...auftraege(p).map(t=>{const da=Math.max(0,have(t.g)),ok=count(p,'o'+t.i);return row(ok?'✅':RES[t.g],'Liefere '+t.n+' '+WARE[t.g],ok?'Erledigt, morgen gibt es neue':'Ihr habt '+da+' · +'+t.xp+' Erfahrung',ok?'':el('button',{className:da>=t.n?'p1':'',disabled:da<t.n,onclick:()=>liefern(p,t)},'Liefern +'+t.lohn+' ',pearl()))}))}
 else out.push(el('p',{className:'info'},'Such dir einen Beruf aus. Du kannst jederzeit wechseln, deine Stufe in jedem Beruf bleibt erhalten.'));
 if(tab!=='alle'){out.push(anderer);return out}
 out.push(...Object.entries(JOBS).map(([k,J])=>row(J.i,J.n+(jobXpOf(p,k)||k===j?' · Stufe '+jobLvl(p,k):''),J.d,k===j?el('span',{className:'ok'},'✓ Dein Beruf'):el('button',{className:'p1',onclick(){tab='mein';setJob(p,k);$('panelB').scrollTop=0}},'Annehmen'))),anderer,
  el('p',{className:'info'},'Erfahrung gibt es fürs Sammeln von Hand, für Waren eures Berufs aus den Lagerkisten und für Aufträge. Mit zwei verschiedenen Berufen läuft die Fabrik am besten.'));return out}
Object.assign(TITLE,{job:'💼 Beruf'});
