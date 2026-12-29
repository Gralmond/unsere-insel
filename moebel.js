// 3D-Modelle der Möbel. Vorderseite zeigt nach +z, Ursprung in der Mitte der Grundfläche.
// Liefert {p:Teile, g:leuchtende Teile}
const PAL={strand:{a:'#f7f3ea',b:'#57c4cf',c:'#f8e3b4',d:'#ff8f73'},wald:{a:'#a9713f',b:'#74c05a',c:'#f5e6c3',d:'#e8574a'},retro:{a:'#8a5230',b:'#f08a2e',c:'#fff0d2',d:'#2fa39a'},kuschel:{a:'#e6bd92',b:'#f5a3b8',c:'#fff6ea',d:'#a795e0'}};
export function modell(id,{THREE,box,cyl,ball}){
 const P=Math.PI,[set,form]=id.includes('_')?id.split('_'):['wald',id],{a,b,c,d}=PAL[set],p=[],g=[];
 const add=(geo,col,at,rot,s)=>p.push({g:geo,c:col,at,...(rot?{rot}:{}),...(s?{s}:{})}),cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,14),cone=(r,h,n=18)=>new THREE.ConeGeometry(r,h,n),ring=(r,t,arc)=>new THREE.TorusGeometry(r,t,8,24,arc);
 const legs=(x,z,h,r=.04)=>{for(const sx of[-1,1])for(const sz of[-1,1])add(cyl(r,set==='retro'?r*.6:r,h,10),set==='strand'?'#e8d5ae':a,[sx*x,h/2,sz*z],set==='retro'?[sz*.14,0,-sx*.14]:null)};
 const heart=(x,y,z,s,col)=>{const h=new THREE.Shape();h.moveTo(0,-.95);h.bezierCurveTo(-.35,-.6,-1.05,-.15,-1,.35);h.bezierCurveTo(-.95,.9,-.25,.95,0,.45);h.bezierCurveTo(.25,.95,.95,.9,1,.35);h.bezierCurveTo(1.05,-.15,.35,-.6,0,-.95);
  const q=new THREE.ExtrudeGeometry(h,{depth:.2,bevelEnabled:true,bevelThickness:.16,bevelSize:.12,bevelSegments:4,curveSegments:10});q.translate(0,0,-.1);add(q,col,[x,y,z],null,[s*.9,s*.9,s*.75])};
 const shell=(x,y,z,s,col)=>{for(let i=-2;i<=2;i++)add(cap(s*.2,s*.75),col,[x+Math.sin(i*.42)*s*.55,y+Math.cos(i*.42)*s*.45,z],[0,0,-i*.42],[1,1,.6]);add(ball(8),col,[x,y,z],null,s*.24)};
 const mush=(x,y,z,s,col)=>{add(cyl(s*.2,s*.28,s*.7,16),'#fff3da',[x,y+s*.35,z]);add(ball(16),col,[x,y+s*.68,z],null,[s*.6,s*.42,s*.6]);for(const[q,h]of[[.3,.85],[1.6,.92],[2.6,.8],[4,.86],[5.3,.9]])add(ball(7),'#fff',[x+Math.cos(q)*s*.42,y+s*h,z+Math.sin(q)*s*.42],null,s*.09)};
 switch(form){
 case'bett':
  add(box(.94,.2,1.88,.07),a,[0,.22,0]);legs(.38,.82,.16,.06);add(box(.88,.2,1.78,.09),'#ffffff',[0,.38,.02]);
  add(box(.93,.17,1.2,.075),b,[0,.44,.31]);add(box(.94,.09,.24,.04),c,[0,.5,-.24]);add(box(.66,.16,.36,.075),c,[0,.52,-.64]);
  if(set==='strand')shell(0,.55,-.9,.62,'#ffd2c4');else if(set==='wald')for(const x of[-.34,-.11,.12,.35])add(cap(.12,.62),a,[x,.5,-.9],null,[1,1,.7]);
  else if(set==='retro'){add(box(.98,.66,.12,.055),a,[0,.55,-.9]);for(const x of[-.27,0,.27])add(cyl(.11,.11,.04,18),b,[x,.72,-.83],[P/2,0,0])}
  else{add(box(.98,.7,.14,.065),b,[0,.52,-.9]);heart(0,.84,-.86,.2,'#fff')}break;
 case'sofa':
  legs(.8,.28,.14,.045);add(box(1.84,.24,.82,.09),set==='wald'?a:b,[0,.24,.02]);add(box(1.84,.6,.24,.1),set==='wald'?a:b,[0,.52,-.32]);
  for(const x of[-1,1]){add(box(.24,.42,.82,.1),set==='wald'?a:b,[x*.82,.42,.02]);add(box(.68,.16,.6,.07),set==='wald'?b:c,[x*.35,.4,.08]);add(box(.62,.36,.16,.075),set==='wald'?b:c,[x*.35,.66,-.2],[-.16,0,0])}
  if(set==='kuschel')heart(.42,.64,-.04,.17,d);else add(box(.32,.32,.13,.06),d,[.46,.62,-.05],[-.3,0,.2]);break;
 case'stuhl':
  if(set==='wald'){add(cyl(.27,.3,.38,20),a,[0,.19,0]);add(cyl(.24,.24,.05,20),c,[0,.39,0]);for(const x of[-.15,0,.15])add(cap(.065,.42),a,[x,.66,-.2])}
  else{legs(.24,.22,.36,.045);add(box(.62,.12,.58,.055),b,[0,.38,0]);if(set==='strand')shell(0,.44,-.25,.42,'#fff');else if(set==='kuschel')heart(0,.76,-.25,.33,b);else add(box(.56,.44,.1,.045),b,[0,.72,-.26],[-.12,0,0])}break;
 case'tisch':
  if(set==='wald'){add(cyl(.2,.27,.5,16),a,[0,.25,0]);add(cyl(.45,.45,.1,28),a,[0,.53,0]);add(cyl(.4,.4,.02,28),c,[0,.585,0]);add(cyl(.2,.2,.024,24),'#e2c48d',[0,.587,0])}
  else if(set==='retro'){legs(.3,.3,.54,.05);add(box(.92,.09,.92,.04),a,[0,.55,0]);add(box(.8,.03,.8,.012),b,[0,.6,0])}
  else{add(cyl(.07,.07,.5,14),a,[0,.27,0]);add(cyl(.26,.3,.07,24),a,[0,.04,0]);add(cyl(.45,.45,.08,30),set==='strand'?b:'#fff',[0,.54,0]);if(set==='kuschel'){add(cyl(.47,.49,.14,30),b,[0,.5,0]);add(cyl(.4,.4,.02,28),c,[0,.59,0])}}
  add(cyl(.055,.045,.12,14),'#fff',[.16,.66,.1]);add(ring(.035,.012),'#fff',[.225,.66,.1]);break;
 case'regal':{
  const w=set==='retro'?a:set==='wald'?a:set==='strand'?'#fff':a;add(box(.92,1.5,.12,.04),w,[0,.77,-.3]);for(const x of[-.42,.42])add(box(.09,1.5,.46,.035),w,[x,.77,-.12]);
  for(const y of[.07,.52,.98,1.47])add(box(.9,.08,.46,.03),w,[0,y,-.12]);
  const B=[b,d,c,'#6f9fd8','#f2c14e'];for(let r=0;r<2;r++)for(let i=0;i<5;i++)add(box(.085,.26+((i*7+r*3)%4)*.025,.26,.02),B[(i+r*2)%5],[-.32+i*.1,.14+r*.45+.13+((i*7+r*3)%4)*.0125,-.08]);
  if(set==='strand')shell(.23,.58,-.02,.17,'#ffb7a3');else if(set==='wald')mush(.24,.56,-.05,.24,d);else if(set==='retro')add(ball(12),b,[.24,.68,-.05],null,.12);else heart(.24,.7,-.05,.12,b);
  add(cyl(.09,.07,.14,14),d,[-.2,1.09,-.08]);for(const q of[0,2.1,4.2])add(ball(8),'#58b84c',[-.2+Math.cos(q)*.07,1.24,-.08+Math.sin(q)*.07],null,[.08,.11,.08]);add(box(.3,.22,.2,.05),b,[.2,1.13,-.08]);break}
 case'lampe':
  if(set==='wald'){add(cyl(.14,.2,.8,18),'#fff3da',[0,.4,0]);g.push({g:ball(18),c:'#ff9a7a',at:[0,.84,0],s:[.4,.3,.4]});for(const[q,h]of[[.4,.98],[1.7,1.04],[3,.96],[4.4,1.02],[5.5,.95]])g.push({g:ball(7),c:'#fff6d8',at:[Math.cos(q)*.3,h,Math.sin(q)*.3],s:.055})}
  else{add(cyl(.2,.24,.07,22),set==='strand'?'#e8d5ae':a,[0,.035,0]);add(cyl(.03,.03,1.15,10),set==='retro'?'#d8b25a':a,[0,.6,0]);
   if(set==='strand')for(let i=-2;i<=2;i++)g.push({g:cap(.075,.26),c:i%2?'#ffe3c8':'#fff3dd',at:[Math.sin(i*.42)*.24,1.2+Math.cos(i*.42)*.2,0],rot:[0,0,-i*.42],s:[1,1,1.1]});
   else if(set==='retro'){g.push({g:ball(16),c:'#ffc873',at:[0,1.28,0],s:[.27,.27,.27]});add(ring(.275,.03),b,[0,1.28,0],[P/2,0,0])}
   else{g.push({g:cyl(.18,.31,.34,24),c:'#ffe1e6',at:[0,1.25,0]});add(ring(.31,.025),b,[0,1.09,0],[P/2,0,0])}}break;
 case'teppich':{const l=(r,col,y)=>add(cyl(r,r,.02,40),col,[0,y,0]);
  if(set==='strand'){l(.96,b,.012);l(.8,'#fff',.018);l(.66,b,.024);l(.36,c,.03)}
  else if(set==='wald'){for(let i=0;i<8;i++){const q=i*P/4;add(ball(10),i%2?b:'#5aa848',[Math.cos(q)*.6,.014,Math.sin(q)*.6],[0,-q,0],[.38,.014,.22])}add(cyl(.42,.42,.02,30),'#8fd46e',[0,.022,0])}
  else if(set==='retro'){add(box(1.84,.03,1.84,.012),a,[0,.012,0]);add(box(1.6,.03,1.6,.012),b,[0,.018,0]);for(const x of[-.4,.4])for(const z of[-.4,.4]){add(cyl(.32,.32,.02,28),c,[x,.03,z]);add(cyl(.18,.18,.02,24),d,[x,.036,z])}}
  else{for(let i=0;i<12;i++){const q=i*P/6;add(ball(10),b,[Math.cos(q)*.78,.02,Math.sin(q)*.78],null,[.24,.03,.24])}l(.8,'#fff6ea',.04);l(.5,b,.046);l(.36,'#fff6ea',.052)}break}
 case'deko':
  if(set==='strand'){add(ball(20),'#fff',[0,.86,-.05],[.1,0,0],[.27,.86,.07]);add(ball(18),b,[0,.86,-.035],[.1,0,0],[.2,.76,.07]);add(ball(16),d,[0,.86,-.02],[.1,0,0],[.07,.7,.07]);add(ball(12),c,[0,.05,.05],null,[.36,.08,.26])}
  else if(set==='wald'){mush(-.06,0,0,1.15,d);mush(.33,0,.2,.45,'#f0a03c')}
  else if(set==='retro'){legs(.3,.24,.4,.04);add(box(.86,.24,.7,.06),a,[0,.48,0]);add(cyl(.27,.27,.03,30),'#2b2623',[-.08,.62,.02]);add(cyl(.1,.1,.034,20),b,[-.08,.622,.02]);add(cyl(.02,.02,.3,8),'#d8dde0',[.27,.67,.05],[P/2,0,.35]);add(box(.6,.09,.02,.01),d,[0,.48,.36])}
  else{const t='#c98a56';add(ball(16),t,[0,.3,0],null,[.27,.28,.24]);add(ball(14),'#f1d3ab',[0,.3,.13],null,[.17,.19,.13]);add(ball(18),t,[0,.7,.02],null,[.25,.23,.22]);for(const x of[-1,1]){add(ball(10),t,[x*.19,.88,0],null,[.09,.09,.06]);add(ball(10),t,[x*.27,.4,.08],[0,0,x*.6],[.08,.17,.09]);add(ball(12),t,[x*.17,.09,.2],null,[.11,.1,.17]);add(ball(8),'#1b1412',[x*.085,.73,.225],null,.024)}add(ball(10),'#f1d3ab',[0,.64,.2],null,[.1,.075,.07]);add(ball(8),'#3a2418',[0,.665,.265],null,[.03,.022,.02]);for(const x of[-1,1])add(cone(.07,.13,4),'#f26d86',[x*.075,.5,.2],[0,0,x*P/2])}break;
 case'bild': // hängt an der Wand, Rückseite bei z=0
  add(box(.74,.6,.07,.03),set==='strand'?'#fff':set==='retro'?a:set==='wald'?a:b,[0,0,.04]);add(box(.6,.46,.07,.012),set==='strand'?'#bfe9f7':set==='wald'?'#d9f0c0':set==='retro'?c:'#fff',[0,0,.055]);
  if(set==='strand'){add(box(.6,.17,.07,.01),'#3aa7d6',[0,-.145,.062]);add(cyl(.07,.07,.075,20),'#ffd45e',[.15,.1,.06],[P/2,0,0]);add(cone(.09,.19,3),'#fff',[-.1,.02,.1],null,[1,1,.15])}
  else if(set==='wald'){for(const[x,s]of[[-.16,1],[.08,1.25],[.22,.8]]){add(cone(.09*s,.24*s,14),'#3f9950',[x,-.04,.1],null,[1,1,.15]);add(box(.03,.07,.02,.006),a,[x,-.18,.1])}}
  else if(set==='retro')for(const[r,col]of[[.19,b],[.13,d],[.07,'#ffd45e']])add(cyl(r,r,.075+(.2-r)*.05,28),col,[0,0,.062],[P/2,0,0]);
  else heart(0,.02,.1,.17,'#f26d86');break;
 case'werkbank':legs(.8,.28,.56,.07);add(box(1.84,.14,.8,.05),'#c98f4c',[0,.62,0]);add(box(1.7,.07,.6,.03),'#a9713f',[0,.24,0]);add(box(.34,.2,.24,.03),'#e8574a',[-.55,.38,.02]);
  add(cyl(.024,.028,.42,10),'#e3b06a',[.2,.72,.12],[P/2,0,.9]);add(box(.12,.1,.24,.03),'#8b96a3',[.36,.73,.0],[0,.9,0]);add(box(.5,.02,.13,.008),'#cfd8df',[-.35,.71,.12],[0,.3,0]);add(box(.16,.08,.12,.03),'#e8574a',[-.63,.73,.2],[0,.3,0]);add(cyl(.09,.08,.16,16),'#5b8fd6',[.68,.77,-.18]);for(const x of[-.03,.03])add(cyl(.012,.012,.2,6),'#ffd45e',[.68+x,.9,-.18],[0,0,x*4]);break;
 case'herd':add(box(.9,.9,.8,.06),'#fff',[0,.47,-.04]);add(box(.92,.05,.82,.02),'#56616b',[0,.94,-.04]);for(const[x,z]of[[-.2,-.2],[.2,-.2],[-.2,.14],[.2,.14]])add(cyl(.12,.12,.02,22),'#2c3238',[x,.975,z]);add(box(.66,.4,.04,.018),'#3a4650',[0,.38,.36]);add(cap(.022,.5),'#cfd8df',[0,.64,.4],[0,0,P/2]);for(const x of[-.27,-.09,.09,.27])add(cyl(.04,.04,.05,14),'#e8574a',[x,.79,.38],[P/2,0,0]);add(cyl(.13,.13,.16,20),'#e8574a',[-.2,1.06,-.2]);add(ball(8),'#ffd45e',[-.2,1.17,-.2],null,.035);break;
 case'kuehl':add(box(.86,1.62,.78,.12),'#8fd8cc',[0,.83,-.04]);add(box(.8,.03,.02,.008),'#5fb0a3',[0,1.12,.35]);for(const y of[1.3,.86])add(cap(.028,.18),'#fff',[-.3,y,.38]);add(box(.14,.14,.02,.008),'#ffd45e',[.12,1.36,.355],[0,0,.15]);add(cyl(.05,.05,.02,14),'#e8574a',[.2,.9,.355],[P/2,0,0]);break;
 case'wanne':add(box(1.8,.5,.82,.2),'#fff',[0,.36,0]);add(box(1.52,.06,.56,.028),'#8fdcf2',[0,.6,0]);for(const x of[-.7,.7])for(const z of[-.26,.26])add(ball(8),'#f0b92e',[x,.08,z],null,.08);add(cyl(.03,.03,.3,10),'#f0b92e',[.74,.74,0]);add(cap(.03,.12),'#f0b92e',[.67,.88,0],[0,0,P/2]);for(const[x,z,r]of[[-.4,.1,.13],[-.2,-.1,.11],[-.55,-.08,.1],[-.05,.12,.08]])add(ball(10),'#fff',[x,.64,z],null,r);add(ball(10),'#ffd23f',[.25,.68,.05],null,[.1,.07,.08]);add(ball(10),'#ffd23f',[.19,.77,.05],null,.055);add(cone(.02,.05,6),'#f08a2e',[.125,.765,.05],[0,0,P/2]);break;
 case'tv':add(box(.9,.34,.5,.05),'#a9713f',[0,.2,-.05]);add(box(.34,.2,.02,.01),'#8a5230',[-.2,.2,.2]);add(box(.34,.2,.02,.01),'#8a5230',[.2,.2,.2]);add(box(.82,.62,.44,.1),'#f08a2e',[0,.7,-.06]);g.push({g:box(.54,.42,.05,.02),c:'#a7e4f5',at:[-.08,.7,.16]});add(cyl(.035,.035,.05,12),'#fff',[.3,.8,.17],[P/2,0,0]);add(cyl(.035,.035,.05,12),'#fff',[.3,.68,.17],[P/2,0,0]);for(const x of[-1,1])add(cyl(.012,.012,.4,6),'#56616b',[x*.12,1.16,-.06],[0,0,-x*.5]);break;
 case'aquarium':add(box(1.76,.5,.7,.05),'#a9713f',[0,.27,0]);add(box(1.7,.66,.62,.04),'#8fdcf5',[0,.86,0]);add(box(1.76,.08,.68,.03),'#3f4d58',[0,1.22,0]);add(box(1.72,.12,.64,.03),'#f3dca2',[0,.6,0]);
  for(const[x,y,col]of[[-.5,.95,'#ff8f2e'],[.05,.8,'#ffd23f'],[.48,1.02,'#ff6f93']]){add(ball(12),col,[x,y,.31],null,[.12,.08,.03]);add(cone(.07,.1,4),col,[x+.15,y,.31],[0,0,P/2],[1,1,.3]);add(ball(6),'#1b1412',[x-.06,y+.015,.34],null,.014)}
  for(const[x,h]of[[-.7,.3],[-.62,.2],[.25,.26],[.72,.32]])add(cap(.03,h),'#4fb845',[x,.68+h/2,.31],null,[1,1,.4]);break;
 case'kamin':add(box(1.7,.14,.8,.05),'#8f979f',[0,.07,0]);add(box(1.5,1.1,.56,.08),'#a9b0b8',[0,.62,-.1]);add(box(1.74,.14,.72,.05),'#c98f4c',[0,1.2,-.06]);add(box(.8,.62,.04,.018),'#2b2320',[0,.46,.18]);for(const[x,q]of[[-.12,.3],[.12,-.3]])add(cap(.06,.36),'#8a5230',[x,.22,.22],[0,0,P/2+q*.5]);
  for(const[x,s,col]of[[-.14,.8,'#ff8f2e'],[.12,.9,'#ff8f2e'],[0,1.15,'#ffb52e'],[0,.65,'#fff0a0']])g.push({g:cone(.13*s,.4*s,12),c:col,at:[x,.26+.2*s,.23+(s<.7?.04:0)],s:[1,1,.4]});for(const[x,y]of[[-.58,.3],[.56,.42],[-.55,.75],[.58,.82],[-.2,.95],[.25,.93]])add(box(.24,.15,.05,.022),'#c3c9cf',[x,y,.18]);break;
 case'pflanze':add(cyl(.24,.17,.32,22),'#e8805c',[0,.17,0]);add(cyl(.26,.26,.07,22),'#d96f4c',[0,.32,0]);add(cyl(.2,.2,.03,18),'#6b4630',[0,.35,0]);for(let i=0;i<9;i++){const q=i*2.4,t=i<6?.95:.35,h=i<6?.3:.42;add(ball(10),i%2?'#4fb845':'#6bcb58',[Math.cos(q)*Math.sin(t)*.26,.38+Math.cos(t)*h+.06,Math.sin(q)*Math.sin(t)*.26],[Math.sin(q)*t,0,-Math.cos(q)*t],[.085,.3,.035])}break;
 }
 return{p,g}}
