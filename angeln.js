// Angeln: Ruten, Köder, Seltenheit, Stufen, Einholen und das Lexikon. Wird nach spiel.js geladen.
// w: Chance auf häufig, ungewöhnlich, selten, legendär; q: Chance auf die sechs Stufen; ab: Stufe im Supermarkt, an: nur im Anglershop ab dieser Stufe
const BAITS=[
 {id:'brot',n:'Brotkrumen',i:'🍞',d:'Kostenlos und immer dabei',w:[89,11,0,0],q:[96,4,0,0,0,0]},
 {id:'wurm',n:'Wurm',i:'🪱',d:'Der Klassiker, ab und zu etwas Seltenes',w:[73,24,3,0],q:[90,9,1,0,0,0],p:20,ab:1},
 {id:'mais',n:'Mais',i:'🌽',d:'Für Karpfen und andere Friedfische',w:[65,30,4,1],q:[86,11,3,0,0,0],p:25,ab:1},
 {id:'fliege',n:'Kunstfliege',i:'🪰',d:'Tanzt auf dem Wasser, für Forellen und schnelle Jäger',w:[60,33,6.5,.5],q:[82,13,4,1,0,0],p:40,ab:2},
 {id:'garnele',n:'Garnele',i:'🦐',d:'Schmeckt fast allen, gute Chance auf Ungewöhnliches',w:[52,36,11,1],q:[78,15,5,2,0,0],p:60,ab:2},
 {id:'glitzer',n:'Glitzerköder',i:'✨',d:'Lockt besonders schöne Exemplare an',w:[36,40,20,4],q:[48,26,15,7,3,1],p:160,ab:3},
 {id:'kfisch',n:'Köderfisch',i:'🐟',d:'Für große Räuber',w:[42,38,17,3],q:[74,16,7,2.5,.5,0],p:80,an:1},
 {id:'tinte',n:'Tintenfischstreifen',i:'🦑',d:'Für Meeresräuber und die Tiefsee',w:[36,39,21,4],q:[70,17,8,4,1,0],p:110,an:2},
 {id:'leucht',n:'Leuchtköder',i:'💡',d:'Leuchtet im Dunkeln, für Nacht und Tiefsee',w:[32,39,24,5],q:[66,18,9,5,1.7,.3],p:140,an:2},
 {id:'koenig',n:'Königsköder',i:'👑',d:'Für Legenden und königliche Fänge',w:[22,38,32,8],q:[30,28,20,13,6.5,2.5],p:320,an:3}];
// fe: wie viel die Schnur aushält, ei: Tempo beim Einholen, bi: wie schnell etwas beißt, q: Glück bei Stufen, gr: größere Fische
const RODS=[
 {id:'holz',n:'Holzrute',d:'Eure erste Angel',p:0,fe:1,ei:1,bi:1},
 {id:'bambus',n:'Bambusrute',d:'Holt schneller ein, Schnur hält mehr aus',p:250,fe:1.22,ei:1.16,bi:1},
 {id:'profi',n:'Profirute',d:'Fische beißen schneller',p:900,fe:1.44,ei:1.32,bi:1.7},
 {id:'gold',n:'Goldrute',d:'Bändigt auch Legenden, etwas öfter schöne Stufen',p:2800,fe:1.66,ei:1.48,bi:1.7,q:1.25},
 {id:'stipp',n:'Stipprute',d:'Fein und leicht: spürt auch die scheuen kleinen Fische',p:450,fe:1,ei:1.4,bi:1.9,an:1},
 {id:'hochsee',n:'Hochseerute',d:'Hält die ganz Großen, Fische fallen größer aus',p:2200,fe:2.1,ei:1.25,bi:1.1,gr:1.3,an:1},
 {id:'tief',n:'Tiefseerute',d:'Lange Schnur: Im Meer erreicht sie die Tiefsee',p:3600,fe:1.8,ei:1.35,bi:1.2,an:2},
 {id:'mond',n:'Mondrute',d:'Nachtfische beißen damit auch am Tag, öfter schöne Stufen',p:4200,fe:1.6,ei:1.45,bi:1.5,q:1.35,an:3}];
const koederOf=id=>BAITS.find(b=>b.id===id),ruteOf=id=>RODS.find(r=>r.id===id);
const hatRute=(p,r)=>{const i=RODS.indexOf(r);return i<4?(stats[p].rod||0)>=i:(stats[p].got['rd:'+r.id]||0)>0};
const rodOf=p=>{const r=ruteOf(stats[p].ang);return r&&hatRute(p,r)?r:RODS[stats[p].rod||0]};
// gewählter Köder; ohne Vorrat gibt es Brotkrumen
const baitOf=p=>{const b=stats[p].bait;return b&&b!=='brot'&&koederOf(b)&&have('b:'+b)>0?b:'brot'};
// ---------- Was braucht welcher Fisch? Art | Ruten | Köder | Text; - heißt egal, R am Ende: nur bei Regen ----------
const FINFO=Object.fromEntries(`stichling|-|-|Klein, stachelig und sehr von sich überzeugt.
forelle|-|wurm,fliege,garnele|Steht gern in der Strömung und tut beschäftigt.
barbe|-|-|Trägt ihren Bart mit Würde.
aesche|-|fliege,garnele|Hisst die Rückenflosse wie ein Segel.
krebs|-|wurm,garnele|Läuft rückwärts, kommt aber trotzdem an.
lachs|profi,gold,hochsee|fliege,garnele|Schwimmt gegen den Strom, aus Prinzip.
aal|-|wurm,kfisch|Glatt wie eine Ausrede.
huchen|profi,gold,hochsee|kfisch,fliege|Der heimliche Chef des Flusses.
wels|hochsee|kfisch|Schläft tagsüber und beschwert sich nachts.
rotauge|-|-|Hat nicht geweint. Sieht nur so aus.
barsch|-|wurm,garnele,kfisch|Gestreift, frech und immer hungrig.
karpfen|-|mais,brot|Kaut sehr gründlich.
schleie|-|mais,wurm|Mag Schlamm. Viel Schlamm.
goldfisch|-|mais,brot,garnele|Wünscht euch auch etwas.
hecht|bambus,profi,gold,hochsee|kfisch|Schaut immer, als hättest du etwas falsch gemacht.
zander|profi,gold|kfisch,tinte|Sieht im Dunkeln besser als ihr.
koi|gold,profi|mais,glitzer|Ein schwimmendes Kunstwerk.
goldkarpfen|gold|mais|Angeblich bringt ein Kuss von ihm Glück. Ihm nicht.
sardine|-|-|Allein selten anzutreffen, in Dosen häufig.
hering|-|-|Kennt immer jemanden, der jemanden kennt.
makrele|-|-|Hat es eilig. Wohin, weiß sie nicht.
scholle|-|wurm,garnele|Platt, aber glücklich.
dorade|-|garnele,mais|Trägt ein goldenes Stirnband.
clownfisch|-|garnele,brot|Kennt nur einen einzigen Witz.
kugelfisch|-|garnele,tinte|Regt sich schnell auf.
doktorfisch|-|mais,garnele|Vergisst ständig seine Termine.
tintenfisch|-|garnele,leucht|Schreibt gern, liest nie Korrektur.
seepferd|stipp|garnele,glitzer|Galoppiert mit vier Zentimetern pro Minute.
rochen|gold,hochsee|tinte,garnele|Gleitet, als hätte er alle Zeit der Welt.
thunfisch|hochsee|kfisch|Ein Muskel mit Flossen.
laterne|tief|leucht|Lässt immer das Licht an.
hai|hochsee|kfisch|Will nur spielen. Meistens.
seestern|-|-|Hat fünf Arme und trotzdem keine Zeit.
jakob|-|-|Klappert, wenn sie lacht.
wellhorn|-|-|Hat ihr Haus immer dabei und nie aufgeräumt.
seeigel|-|-|Bitte nicht umarmen.
qualle|-|-|Neun von zehn Teilen sind Wasser. Der Rest ist Charme.
krabbe|-|-|Winkt mit der großen Schere. Oder droht. Schwer zu sagen.
garnele|-|-|Kann rückwärts tanzen.
anemone|-|-|Vermietet Zimmer an Clownfische.
auster|-|-|Hütet ein Geheimnis und das ist rund.
hummer|-|-|Knipst alles, was nicht wegläuft.
oktopus|-|-|Drei Herzen, acht Arme, neun Ideen.
perlboot|-|-|Fährt seit 400 Millionen Jahren dasselbe Modell.
riesenmuschel|-|-|Redet wenig. Dann aber richtig.
goldstern|-|-|Ist einmal vom Himmel gefallen, sagt er.
elritze|-|-|Passt in jede Hosentasche. Bitte nicht ausprobieren.
regenb|-|wurm,fliege|Trägt den Regenbogen auch an grauen Tagen.
nase|-|-|Ja, sie heißt wirklich so. Nein, sie findet es nicht lustig.
quappe|-|wurm,kfisch|Der einzige Dorsch, der Flüsse mag.
neunauge|-|wurm,leucht|Hat zwei Augen. Zählen war nie seine Stärke.
piranha|bambus,profi,gold,hochsee|kfisch|Lächelt viel. Zu viel.
zitteraal|gold,mond|leucht,kfisch|Lädt sich selbst auf. Bitte trockene Hände.
stoer|hochsee|garnele,wurm|Trug schon Rüstung, als es noch Dinosaurier gab.
loeffel|hochsee,gold|garnele,glitzer|Rührt den Fluss einmal täglich um.
arapaima|hochsee|koenig|Der König der Flüsse. Verbeugt euch.
lieschen|-|-|Klein, aber mit ganzem Namen.
brachse|-|-|Breit gebaut und stolz darauf.
neon|stipp|-|Braucht nachts keine Lampe.
quapp|-|-|Hat noch große Pläne.
laubfrosch|-|-|Meldet Regen. Immer erst, wenn es schon regnet.R
sonnbar|-|wurm,mais|Strahlt mit der Sonne um die Wette.
kampffisch|stipp|fliege,glitzer|Streitet mit seinem Spiegelbild und verliert.
skalar|stipp|garnele,fliege|Schwimmt nur im Profil.
schildi|-|mais,wurm|Kommt an, wenn sie ankommt.
knochen|hochsee,gold|kfisch,tinte|Vorne Krokodil, hinten Fisch.
axolotl|stipp,mond|wurm,garnele|Lächelt. Immer. Auch jetzt.
mondkoi|mond|glitzer|Zeigt sich nur, wenn der Mond zusieht.
dorsch|-|-|Meint es gut, schaut aber streng.
rotbarbe|-|garnele,wurm|Wühlt mit den Barteln im Sand nach Neuigkeiten.
hornhecht|-|-|Hat grüne Gräten. Wirklich.
peter|bambus,profi,gold|kfisch,garnele|Der Punkt ist angeblich ein Fingerabdruck.
kaiser|-|garnele,mais|Regiert genau ein Riff.
papagei|-|mais,garnele|Macht aus Korallen Sand. Danke für den Strand!
koffer|stipp,bambus|garnele|Fährt nie ohne Gepäck.
druecker|-|garnele,tinte|Sieht aus wie gemalt.
flugfisch|-|fliege|Kann beides, Schwimmen und Angeben.
muraene|profi,gold,hochsee|kfisch,tinte|Wohnt zur Untermiete in einer Felsspalte.
feuer|gold,mond|tinte,garnele|Schön ansehen, nicht anfassen.
fetzen|stipp|glitzer|Hält sich für eine Alge. Alle spielen mit.
schwert|hochsee|kfisch,tinte|Öffnet keine Briefe, trotz aller Bitten.
hammer|hochsee|tinte|Trifft den Nagel nie auf den Kopf.
mondfisch|hochsee|garnele,leucht|Sieht aus, als hätte jemand vergessen, ihn fertig zu malen.
manta|hochsee,gold|glitzer|Fliegt unter Wasser.
riemen|tief|tinte|Längster Fisch der Meere und nie ganz im Bild.
quasten|tief|koenig|Galt als ausgestorben. War nur beschäftigt.
seegurke|-|-|Kein Gemüse. Wird trotzdem ständig gefragt.
einsied|-|-|Zieht um, sobald es eng wird.
blobfisch|tief|-|In der Tiefe eine Schönheit. Ehrlich.
nackt|-|-|Die eleganteste Schnecke der Welt, sagt sie.
assel|tief|tinte,kfisch|Kommt seit fünf Jahren mit einer Mahlzeit aus.
pfeil|-|-|Hat blaues Blut und benimmt sich auch so.
angler|tief|leucht|Angelt selbst. Kollegen unter sich.
fangkreb|-|-|Boxt schneller, als ihr blinzelt.
vampir|tief|leucht,tinte|Trinkt gar kein Blut. Nur Krümel.
dumbo|tief|koenig|Flattert mit den Ohren und verzaubert alle.`.split('\n').map(z=>{const[id,r,k,t]=z.split('|'),R=/R$/.test(t);return[id,{r:r==='-'?null:r.split(','),k:k==='-'?null:k.split(','),t:t.replace(/R$/,''),regen:R}]}));
Object.assign(FINFO,INFO2);
Object.assign(WATER_NAME,{x:'Tiefsee'});
const passtFisch=(f,r,b)=>{const q=FINFO[f.id];return!q||(!q.r||q.r.includes(r))&&(!q.k||q.k.includes(b))};
function pickFish(p,w){const b=koederOf(baitOf(p)),R=rodOf(p),night=isNight(),regen=wetterK('regen')>.5,ok=FISH.filter(f=>(!f.t||(f.t==='n')===night||f.t==='n'&&R.id==='mond')&&(!FINFO[f.id]?.regen||regen)&&passtFisch(f,R.id,b.id));
 let z=Math.random()*100,r=0;while(r<3&&(z-=b.w[r])>=0)r++;
 // wer genau diesen Köder oder diese Rute verlangt, beißt darauf eher als Fische, denen alles recht ist
 const zieh=l=>{const g=f=>1+(FINFO[f.id]?.k?1:0)+(FINFO[f.id]?.r?1:0);let n=Math.random()*l.reduce((a,f)=>a+g(f),0);return l.find(f=>(n-=g(f))<0)||l[0]};
 for(let q=r+1;q>0;q--){if(w==='m'&&R.id==='tief'&&Math.random()<.7){const l=ok.filter(f=>f.w==='x'&&f.r===q);if(l.length)return zieh(l)}const l=ok.filter(f=>f.w===w&&f.r===q);if(l.length)return zieh(l)}
 return FISH.find(f=>f.w===w&&f.r===1&&!f.t)}
// Stufe auswürfeln; gute Ruten machen die gewöhnlichen Stufen seltener
function stufeZiehen(q=[82,13,4,1,0,0],luck=1){const l=q.map((v,i)=>i?v*luck:v);let z=Math.random()*l.reduce((a,v)=>a+v,0),i=0;while(i<5&&(z-=l[i])>=0)i++;return i}
// ---------- Einholen: Taste halten, bei „Loslassen!“ loslassen ----------
const held={},HOLD=['KeyE','Space'];
function hook(p,f){const now=Date.now();f.fish=pickFish(p,waterAt(Math.floor(f.x),Math.floor(f.y)));fischVor(f.fish.id);const b=baitOf(p);f.q=stufeZiehen(koederOf(b).q,rodOf(p).q);f.reel={pr:.25,te:0,pull:false,next:now+1100};
 if(b!=='brot')pay(p,{['b:'+b]:1});$('reel').style.display='block'}
function endReel(p){delete fishing[p];$('reel').style.display='none'}
function reelStep(p,dt){
 const f=fishing[p];if(!f||!f.reel){if($('reel').style.display==='block')$('reel').style.display='none';return}
 const r=f.reel,now=Date.now(),rar=f.fish.r+(f.q||0)*.32,R=rodOf(p),hold=HOLD.some(k=>keys[k]);
 if(now>r.next){r.pull=!r.pull;r.next=now+(r.pull?420+rar*130+Math.random()*250:Math.max(620,1500-rar*170)+Math.random()*900)}
 if(r.pull){r.te+=hold?dt*1.15/R.fe:-dt*1.3;r.pr-=hold?0:dt*.03}
 else{r.te-=dt*.7;r.pr+=hold?dt*.36*R.ei/(1+.24*(rar-1)):-dt*.1}
 r.te=Math.max(0,r.te);
 $('reel').className='box'+(r.pull?' pull':'');$('reelT').textContent=r.pull?'Loslassen!':hold?'Einholen …':'E gedrückt halten!';
 $('reelP').style.width=Math.min(100,r.pr*100)+'%';$('reelS').style.width=Math.min(100,r.te*100)+'%';
 if(r.te>=1){endReel(p);return say('Die Schnur ist gerissen!')}
 if(r.pr<=0){endReel(p);return say('Der Fisch hat sich losgerissen.')}
 if(r.pr>=1){const x=f.fish,q=f.q;endReel(p);caught(p,x,q)}}
// Fang: Größe, Stufe und Prämie. Eine hohe Stufe zahlt ihren Mehrwert sofort aus, der Fisch selbst kommt normal ins Lager
const praemie=(x,q)=>Math.round(x.p*(STUFEN[q].m-1)),zeitZu=v=>v>1e12?v:1.7e12+v*6e4;
function caught(p,x,q=stufeZiehen()){
 const s=stats[p],cm=Math.max(x.min,Math.round(x.min+(x.max-x.min)*Math.pow(Math.random(),1.7/(x.w==='b'?1:rodOf(p).gr||1)))),all=recOf(x.id),neu=!all,neuQ=q>0&&!(all?.q>>q&1),pr=praemie(x,q);
 s.rec=s.rec||{};const o=s.rec[x.id];s.rec[x.id]=o?[Math.max(o[0],cm),o[1]+1,o[2],(o[3]||1)|1<<q]:[cm,1,Math.floor((Date.now()-1.7e12)/6e4),1<<q];
 s.got['f:'+x.id]=(s.got['f:'+x.id]||0)+1;s.got.nfish=(s.got.nfish||0)+1;neuesPrivat(p,'f:'+x.id,1);
 s.got.coin=(s.got.coin||0)+(neu?x.r*15:0)+pr;
 bump(p,'fish',1);savePlayer(p);held[p]={i:FISH.indexOf(x),cm,q,until:Date.now()+(q>2?5200:3600)};
 const best=!neu&&cm>all.cm,Z=(...k)=>el('div',{className:'neu'},...k);
 $('catch').replaceChildren(pic(x,q),el('div',{},el('b',{},x.n),el('div',{},cm+' cm · '+RARE[x.r]),q?el('div',{className:'stufe',style:'--c:'+STUFEN[q].c},'★'.repeat(q)+' '+STUFEN[q].n):'',pr?Z('Prämie +'+pr+' ',pearl()):'',neu?Z('Neu im Lexikon! +'+x.r*15+' ',pearl()):best?Z('Neuer Rekord!'):neuQ?Z('Neue Stufe im Lexikon!'):''));
 $('catch').style.display='flex';clearTimeout(caught.t);caught.t=setTimeout(()=>$('catch').style.display='none',q>2?5400:4000);if(q>2)window.klangSpiel?.('sieg')}
// ---------- Fisch zeigen: einen aus dem Inventar hochhalten und damit herumlaufen ----------
// Das Inventar kennt nur die Anzahl je Art, darum zeigt ihr Größe und Stufe aus eurem Lexikon: erst der eigene Rekord, sonst der gemeinsame
const fischHab=(p,id)=>gemein('f:'+id)+privat(p,'f:'+id);
function zeigWerte(p,f){const r=stats[p].rec?.[f.id],g=recOf(f.id),b=r?r[3]||1:g?.q||1;return{cm:r?.[0]||g?.cm||Math.round((f.min+f.max)/2),q:Math.min(STUFEN.length-1,31-Math.clz32(b))}}
function zeigFisch(p,id){const f=fishOf(id),c=chars[p];if(!f||fischHab(p,id)<1)return;if(c.swim)return say('Das geht nur an Land.',1300);if(c.sit>1)return say('Steh dafür lieber auf.',1300);if(fishing[p]?.reel)return;
 const w=zeigWerte(p,f);delete fishing[p];if(c.tool)pick(p,0);held[p]={i:FISH.indexOf(f),...w,until:Infinity,zeig:1};closePanel();say('Schaut mal: '+f.n+'! Mit '+(padAn?padK(1):'Q')+' steckst du ihn wieder weg.',2600)}
const zeigtFisch=p=>!!held[p]?.zeig;
function fischWeg(p){if(zeigtFisch(p))delete held[p]}
// von selbst weg, sobald die Hände gebraucht werden oder der Fisch nicht mehr da ist
function haltStep(p){if(!zeigtFisch(p))return;const c=chars[p];if(c.tool||c.swim||c.sit>1||fishing[p]||(plan||deco)||fischHab(p,FISH[held[p].i].id)<1)fischWeg(p)}
let fischZeig=false;
const fischModus=()=>unter([[0,'📦 Verschieben'],[1,'🐟 Herzeigen']],+fischZeig,k=>{fischZeig=!!k;drueber=null});
function zeigView(p){const l=FISH.filter(f=>fischHab(p,f.id)>0).sort((a,b)=>b.r-a.r||a.n.localeCompare(b.n,'de'));return[fischModus(),el('p',{className:'info'},l.length?'Such dir einen Fisch aus und lauf damit herum. Gezeigt wird er in deiner Rekordgröße, und er bleibt im Inventar.':'Noch kein Fisch im Inventar. Ab ans Wasser!'),
 el('div',{className:'lex bauteile zeigl'},l.map(f=>{const w=zeigWerte(p,f);return el('button',{className:'karte',onclick:()=>zeigFisch(p,f.id)},pic(f,w.q),el('b',{},f.n),el('small',{},w.cm+' cm'+(w.q?' · '+STUFEN[w.q].n:'')))})),
 zeigtFisch(p)?el('div',{className:'fuss'},el('button',{onclick(){fischWeg(p);drawPanel()}},'Fisch wegstecken')):'']}
// gemeinsamer Lexikon-Eintrag beider Spieler
function recOf(id){const a=stats[1].rec?.[id],b=stats[2].rec?.[id];if(!a&&!b)return null;
 const big=!b||(a&&a[0]>=b[0])?1:2,early=!b||(a&&zeitZu(a[2])<=zeitZu(b[2]))?1:2;
 return{cm:Math.max(a?.[0]||0,b?.[0]||0),n:(a?.[1]||0)+(b?.[1]||0),big,early,am:zeitZu((early===1?a:b)[2]),q:(a?a[3]||1:0)|(b?b[3]||1:0),je:[a?.[0]||0,b?.[0]||0],nje:[a?.[1]||0,b?.[1]||0]}}
// ---------- Angelkoffer ----------
function bagView(p){const R=rodOf(p),use=baitOf(p);
 return[el('p',{className:'info'},'Manche Fische beißen nur bei der richtigen Rute mit dem richtigen Köder. Welche, steht im Lexikon (Taste L), wenn ihr einen Fisch anklickt.'),
  ...tab!=='koeder'?RODS.map(r=>row('🎣',r.n,r.d,r===R?el('span',{className:'ok'},'✓ in der Hand'):hatRute(p,r)?el('button',{className:'p1',onclick(){stats[p].ang=r.id;savePlayer(p);drawPanel()}},'Nehmen'):el('span',{className:'zu'},r.an?'im Anglershop':'im Laden'))):BAITS.map(b=>{const n=b.id==='brot'?Infinity:Math.max(0,have('b:'+b.id));return row(b.i,b.n+(n===Infinity?'':' × '+n),b.d,use===b.id?el('span',{className:'ok'},'✓ am Haken'):n>0?el('button',{className:'p1',onclick(){stats[p].bait=b.id;savePlayer(p);drawPanel()}},'Nehmen'):el('span',{className:'zu'},b.an?'im Anglershop':'im Laden'))})]}
// ---------- Lexikon ----------
let lexAuf=null;TITLE.bag='🎣 Angelkoffer';
const punkteQ=q=>el('span',{className:'qpunkte'},...STUFEN.map((s,i)=>el('i',{title:s.n,className:q>>i&1?'an':'',style:'--c:'+s.c})));
const fangZeit=f=>({n:'nur nachts',d:'nur tagsüber'}[f.t]||'zu jeder Zeit')+(FINFO[f.id]?.regen?', nur bei Regen':'');
function lexView(){if(lexAuf)return fischSeite(fishOf(lexAuf));
 const l=FISH.filter(f=>tab==='alle'||f.w===tab),got=l.filter(f=>recOf(f.id)).length,st=l.reduce((a,f)=>{const r=recOf(f.id);return a+(r?STUFEN.filter((_,i)=>r.q>>i&1).length:0)},0);
 return[el('div',{className:'balken'},el('span',{style:'width:'+got/l.length*100+'%'}),el('b',{},got+' von '+l.length+' Arten entdeckt · '+st+' von '+l.length*6+' Stufen')),el('p',{className:'info'},'Klickt einen Fisch an. Bei unentdeckten steht dort, womit ihr ihn fangt.'),
  el('div',{className:'lex'},l.map(f=>{const r=recOf(f.id);
   return el('button',{className:'karte fkarte r'+f.r+(r?'':' zu'),onclick(){lexAuf=f.id;drawPanel();$('panelB').scrollTop=0}},pic(f),el('b',{},r?f.n:'???'),el('small',{},WATER_NAME[f.w]+' · '+RARE[f.r]),r?el('small',{},'Rekord '+r.cm+' cm'):'',r?punkteQ(r.q):'')}))]}
function fischSeite(f){const r=recOf(f.id),I=FINFO[f.id]||{},p=+mode,L=FISH.filter(q=>tab==='alle'||q.w===tab),i=L.indexOf(f),geh=d=>()=>{lexAuf=L[(i+d+L.length)%L.length].id;drawPanel()},Z=(a,...b)=>el('div',{className:'fz'},el('span',{},a),el('b',{},...b)),top=r?STUFEN.reduce((a,_,k)=>r.q>>k&1?k:a,0):0;
 const chip=(ok,...k)=>el('span',{className:'chip'+(ok?' ok2':'')},...k),R=rodOf(p),b0=baitOf(p),b=f.w==='b';
 return[el('div',{className:'reihe'},el('button',{onclick(){lexAuf=null;drawPanel()}},'← Zurück'),el('button',{onclick:geh(-1)},'◀ Voriger'),el('button',{onclick:geh(1)},'Nächster ▶')),
  el('div',{className:'fseite r'+f.r+(r?'':' zu')},el('div',{className:'fbild'},r?pic(f,top):el('div',{className:'frage'},pic(f),el('b',{},'?'))),
   el('div',{className:'fdaten'},el('h2',{},r?f.n:'???'),el('p',{},r?I.t||'':'Diese Art habt ihr noch nicht entdeckt.'),
    Z('Seltenheit',el('span',{className:'selt s'+f.r},'◆'.repeat(f.r)+' '+RARE[f.r])),Z('Zu finden',WATER_NAME[f.w]+', '+fangZeit(f)),
    ...(r?[Z('Größter Fund',r.cm+' cm von '+chars[r.big].name),Z('Eure Rekorde',[1,2].map(q=>chars[q].name+': '+(r.je[q-1]?r.je[q-1]+' cm':'noch keiner')).join(' · ')),Z('Mögliche Größe',f.min+' bis '+f.max+' cm'),Z('Gefangen',r.n+'× ('+[1,2].map(q=>chars[q].name+' '+r.nje[q-1]).join(', ')+')'),Z('Entdeckt',new Date(r.am).toLocaleDateString('de-AT',{day:'numeric',month:'long',year:'numeric'})+' von '+chars[r.early].name),Z('Wert',f.p+' ',pearl()),Z('Im Museum',sum('got','mu:'+f.id)?'✓ ausgestellt':'fehlt noch')]:[]))),
  el('h3',{},b?'So findet ihr ihn':r?'Darauf beißt er':'💡 So fangt ihr ihn'),
  b?el('p',{className:'info'},'🤿 Zieht den Taucheranzug an, springt mit F ins Meer und taucht mit E. Er lebt am Meeresboden.'):el('div',{className:'kombi'},el('div',{},el('small',{},'Angel'),...(I.r?I.r.map(q=>chip(R.id===q,'🎣 '+ruteOf(q).n)):[chip(true,'🎣 jede Angel')])),el('div',{},el('small',{},'Köder'),...(I.k?I.k.map(q=>chip(b0===q,koederOf(q).i+' '+koederOf(q).n)):[chip(true,'jeder Köder')]))),
  b?'':el('div',{className:'reihe'},...(I.r&&!I.r.includes(R.id)&&I.r.some(q=>hatRute(p,ruteOf(q)))||I.k&&!I.k.includes(b0)&&I.k.some(q=>q==='brot'||have('b:'+q)>0)?[el('button',{className:'p1',onclick(){const s=stats[p],a=I.r&&!I.r.includes(R.id)&&I.r.find(q=>hatRute(p,ruteOf(q))),k=I.k&&!I.k.includes(b0)&&I.k.find(q=>q==='brot'||have('b:'+q)>0);if(a)s.ang=a;if(k)s.bait=k;savePlayer(p);say('Bereit: '+rodOf(p).n+' mit '+koederOf(baitOf(p)).n,2500);drawPanel()}},'Passend ausrüsten')]:[]),el('button',{onclick:()=>openPanel('bag')},'🎣 Angelkoffer')),
  el('h3',{},'Stufen'),el('div',{className:'stufen'},STUFEN.map((s,k)=>{const da=r&&r.q>>k&1;return el('div',{className:'karte'+(da?'':' zu'),style:da?'border-color:'+s.c:''},pic(f,da?k:0),el('b',{},s.n),el('small',{},da?'gefangen':'fehlt noch'))}))]}
// ---------- Köder und Ruten im Laden ----------
const rutenReihe=(p,r,kauf,ab)=>{const i=RODS.indexOf(r);return row('🎣',r.n,r.d,hatRute(p,r)?el('span',{className:'ok'},'✓ gekauft'):ab||(i<4&&i>(stats[p].rod||0)+1?el('span',{className:'zu'},'erst '+RODS[i-1].n):kauf(s=>{if(i<4)s.rod=i;else s.got['rd:'+r.id]=1;s.ang=r.id;say(r.n+' gekauft! Sie ist schon in deiner Hand.',2500)})))};
// Spielerdaten klein halten: ab einer gewissen Größe werden die Zählerlisten als Text gespeichert
// Fische stehen dann je Art in einem kurzen Eintrag: Nummer, Bestand, Museum, Rekord. Neue Arten kommen in FISHNR immer ans Ende, entfernte bekommen weg=1, damit die Nummern gleich bleiben
const GEPACKT=['got','spent','rec'],z36=v=>Math.round(v).toString(36);
function packe(d){if(JSON.stringify(d).length<7500)return d;const o={...d,got:{...d.got},spent:{...d.spent},rec:{...d.rec}},fx=[];
 FISHNR.forEach((f,i)=>{const a='f:'+f.id,m='mu:'+f.id,n=(o.got[a]||0)-(o.spent[a]||0),r=o.rec[f.id];if(!n&&!o.got[m]&&!r)return;fx.push([z36(i),n?z36(n):'',o.got[m]?1:'',...(r?r.map(z36):[])].join(','));delete o.got[a];delete o.spent[a];delete o.got[m];delete o.rec[f.id]});
 o.fx=fx.join(';');for(const k of GEPACKT)o[k]=Object.entries(o[k]).map(([a,b])=>a+'='+(Array.isArray(b)?b.join(','):b)).join(';');return o}
function entpacke(d){if(!d||!GEPACKT.some(k=>typeof d[k]==='string'))return d;const o={...d};for(const k of GEPACKT)if(typeof o[k]==='string')o[k]=Object.fromEntries(o[k].split(';').filter(Boolean).map(q=>{const i=q.lastIndexOf('='),v=q.slice(i+1);return[q.slice(0,i),v.includes(',')?v.split(',').map(Number):Number(v)]}));
 if(typeof o.fx==='string')for(const q of o.fx.split(';')){const[i,n,m,...r]=q.split(','),f=FISHNR[parseInt(i,36)];if(!f)continue;const N=n?parseInt(n,36):0;if(N>0)o.got['f:'+f.id]=N;if(N<0)o.spent['f:'+f.id]=-N;if(m)o.got['mu:'+f.id]=1;if(r.length)o.rec[f.id]=r.map(v=>parseInt(v,36))}delete o.fx;return o}
