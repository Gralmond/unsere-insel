// Baukasten für Bewohner: setzt aus einem Steckbrief Körper, Kopf, Ohren, Schnauze, Schwanz und Schmuck zusammen.
const P=Math.PI,H=P/2,TINTE='#1b1412';
export function baukasten(id,o,{THREE,box,cyl,ball}){
 const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,5,12),cone=(r,h,n=14)=>new THREE.ConeGeometry(r,h,n),ring=(r,t,a)=>new THREE.TorusGeometry(r,t,8,22,a),kurve=(p,r,n=14)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q))),n,r,8);
 const C=o.c,B=o.b||'#fff6e6',D=o.d||C,[a,b,c]=o.k||[.205,.175,.165],w=o.w||1,hub=o.bh||.24,hals=o.hals||0,Z=(x,y)=>c*Math.sqrt(Math.max(.04,1-(x/a)**2-(y/b)**2)),dun=(f,k)=>'#'+new THREE.Color(f).multiplyScalar(k).getHexString();
 const R=(n,x,y,z,ra,rb,rc,s,col,col2)=>[...Array(n)].map((_,i)=>{const t=i*2.39996,h=1-2*(i+.5)/n,q=Math.sqrt(1-h*h);return{g:ball(7),c:col2&&i%4===0?col2:col,at:[x+Math.cos(t)*q*ra,y+h*rb,z+Math.sin(t)*q*rc],s}});
 const zwei=f=>[-1,1].flatMap(f);
 const auge=(x,y,z,g,i)=>zwei(s=>[...(i?[{g:ball(12),c:i,at:[s*x,y,z],rot:[0,s*.36,0],s:[.037*g,.044*g,.015]}]:[]),{g:ball(12),c:TINTE,at:[s*x,y,z+(i?.007:.001)],rot:[0,s*.36,0],s:[(i?.022:.026)*g,(i?.033:.037)*g,.012]},{g:ball(6),c:'#fff',at:[s*x-.008,y+.014*g,z+.014],s:.009*g}]);
 const mund=(z,y=-.085,m=o.mb||.036)=>({g:kurve([[-m,y+.012,z-.01],[-m*.45,y-.003,z],[0,y+.007,z+.002],[m*.45,y-.003,z],[m,y+.012,z-.01]],.0055),c:'#4a2c28'});
 const lachen=(z,y=-.055,m=o.mb||.034)=>({g:kurve([[-m,y,z-.007],[-m*.5,y-.018,z],[0,y-.024,z+.002],[m*.5,y-.018,z],[m,y,z-.007]],.006),c:'#5a3a3a'});
 const ax=o.ax||.083*(a/.205),ay=o.ay??.018,kopf=[],leib=[],art=o.art;
 // ---- Körper ----
 if(art==='geist')leib.push({g:ball(18),c:C,at:[0,.2,0],s:[.165,.2,.15]},{g:ball(16),c:C,at:[0,.06,0],s:[.18,.12,.165]},...[...Array(7)].map((_,i)=>({g:ball(9),c:i%2?C:D,at:[Math.cos(i*.898)*.115,-.04-(i%2)*.025,Math.sin(i*.898)*.1],s:[.058,.075,.058]})));
 else if(art==='schleim')leib.push({g:ball(20),c:C,at:[0,.05,0],s:[.235,.15,.215]},{g:ball(18),c:C,at:[0,.2,0],s:[.17,.17,.155]},{g:ball(12),c:B,at:[.07,.26,.1],s:[.045,.03,.03]},...[...Array(6)].map((_,i)=>({g:ball(9),c:D,at:[Math.cos(i*1.05)*.2,-.05,Math.sin(i*1.05)*.18],s:[.065,.03,.06]})),{g:ball(8),c:B,at:[-.1,.1,.16],s:.022},{g:ball(8),c:B,at:[.12,.06,.165],s:.016});
 else if(art==='wolke')leib.push({g:ball(16),c:C,at:[0,.12,0],s:[.16,.15,.14]},...R(20,0,.11,0,.14,.12,.12,.085,C,D));
 else if(art==='stern')leib.push({g:ball(16),c:C,at:[0,.14,0],s:[.125,.17,.095]},{g:ball(14),c:B,at:[0,.15,.045],s:[.08,.11,.065]});
 else{leib.push({g:ball(18),c:C,at:[0,.11,0],s:[.155*w,.165,.135*(1+(w-1)*.8)]},{g:ball(16),c:C,at:[0,.245,0],s:[.118*(1+(w-1)*.6),.12,.105]});
  if(!o.duenn||1)leib.push({g:ball(16),c:B,at:[0,.125,.045*w],s:[.112*w,.135,.1*w]},{g:ball(12),c:B,at:[0,.25,.045],s:[.078,.085,.072]})}
 if(o.fl)leib.push(...R(o.fl>1?26:16,0,o.fl>1?.14:.25,0,o.fl>1?.15*w:.11,o.fl>1?.16:.06,o.fl>1?.125*w:.09,o.fl>1?.06:.052,o.fl>1?C:B===C?C:o.fl&&o.h==='locken'?C:B,o.fl>1?D:null));
 if(o.m?.includes('flecken'))leib.push(...[[-.1,.2,.075],[.13,.08,.055],[-.12,.02,.06],[.05,.17,-.12],[-.06,.08,-.125]].map(([x,y,z],i)=>({g:ball(10),c:D,at:[x*w,y,z*w],s:[.05-.005*(i%3),.055,.05]})));
 if(o.m?.includes('streifen'))leib.push(...[.06,.14,.22].flatMap(y=>zwei(s=>[{g:cap(.012,.07),c:D,at:[s*.143*w*(1-y*.6),y,.0],rot:[H,0,0]}])));
 if(o.m?.includes('punkte'))leib.push(...[[-.09,.24,-.07],[.08,.2,-.1],[-.05,.12,-.13],[.11,.1,-.08],[-.12,.14,-.05]].map(q=>({g:ball(7),c:'#fff6e6',at:q,s:[.02,.02,.012]})));
 if(hals)leib.push({g:cyl(.062,.082,hals+.12,16),c:C,at:[0,.32+hals/2,0]},...(o.fl?R(12,0,.33+hals/2,0,.06,hals/2+.03,.06,.05,C):[]),...(o.m?.includes('flecken')?[[.05,.36,.03],[-.05,.42,.01],[.02,.4,-.06]].map(q=>({g:ball(8),c:D,at:q,s:[.026,.03,.026]})):[]));
 // ---- Schmuck ----
 {const[t,f]=o.a||[],y=art==='wolke'?.27:.335+hals*.5;
  if(t==='schal')leib.push({g:ring(.105+(hals?-.02:0),.034),c:f,at:[0,y,0],rot:[H+.1,0,0]},{g:box(.065,.14,.03,.014),c:dun(f,.86),at:[.055,y-.085,.115],rot:[-.18,0,.16]});
  if(t==='fliege')leib.push(...zwei(s=>[{g:cone(.042,.075,10),c:f,at:[s*.038,y-.03,.118],rot:[0,0,s*H],s:[1,1,.55]}]),{g:ball(8),c:dun(f,.75),at:[0,y-.03,.128],s:.019},{g:ring(.092,.012),c:f,at:[0,y+.005,.01],rot:[H,0,0]});
  if(t==='glocke')leib.push({g:ring(.1,.019),c:'#c8443a',at:[0,y,.005],rot:[H+.12,0,0]},{g:cone(.042,.06,14),c:f,at:[0,y-.06,.12]},{g:ball(7),c:dun(f,.7),at:[0,y-.093,.12],s:.016});
  if(t==='kette')leib.push({g:ring(.096,.012),c:f,at:[0,y-.005,.015],rot:[H+.35,0,0]},{g:ball(10),c:'#6cc9ff',at:[0,y-.055,.118],s:[.026,.032,.016]});
  if(t==='schleife')kopf.push(...zwei(s=>[{g:cone(.045,.085,10),c:f,at:[a*.62+s*.042,b*.82,.06],rot:[0,0,s*H-.5],s:[1,1,.5]}]),{g:ball(8),c:dun(f,.82),at:[a*.62,b*.82,.075],s:.021});
  if(t==='blatt')kopf.push({g:cyl(.006,.008,.05,6),c:'#5c9a3c',at:[0,b+.02,.02]},{g:ball(10),c:f,at:[.05,b+.055,.02],rot:[0,0,.5],s:[.065,.014,.035]});
  if(t==='brille')kopf.push(...zwei(s=>[{g:ring(.056,.008),c:f,at:[s*ax,ay,Z(ax,ay)+.024],rot:[0,s*.3,0]}]),{g:cap(.006,.03),c:f,at:[0,ay,Z(0,ay)+.022],rot:[0,0,H]})}
 // ---- Kopf ----
 if(art==='stern'){const s=new THREE.Shape();for(let i=0;i<10;i++){const t=i*P/5+H,q=i%2?.155:.285;i?s.lineTo(Math.cos(t)*q,Math.sin(t)*q):s.moveTo(Math.cos(t)*q,Math.sin(t)*q)}s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelThickness:.05,bevelSize:.045,bevelSegments:4});g.translate(0,0,-.035);kopf.push({g,c:C},{g:ball(14),c:B,at:[0,-.01,.05],s:[.13,.12,.045]})}
 else if(art==='wolke')kopf.push({g:ball(18),c:C,s:[a,b,c]},...R(22,0,.02,-.035,a*.95,b*.95,c*.75,.085,C,D).filter(q=>q.at[2]<.05||q.at[1]>.12));
 else kopf.push({g:ball(20),c:C,s:[a,b,c]});
 const zs=art==='stern'?.088:0,ZA=(x,y)=>zs||Z(x,y);
 const M=k=>o.m?.includes(k);
 if(M('gesicht'))kopf.push(...zwei(s=>[{g:ball(14),c:B,at:[s*.07,-.015,c*.34],s:[a*.56,b*.72,c*.72]}]),{g:ball(12),c:B,at:[0,-.075,c*.42],s:[a*.62,b*.5,c*.68]});
 if(M('blau'))kopf.push({g:ball(16),c:B,at:[0,-.02,c*.3],s:[a*.76,b*.78,c*.78]});
 if(M('affe'))kopf.push(...zwei(s=>[{g:ball(14),c:B,at:[s*.066,.02,c*.36],s:[a*.44,b*.56,c*.7]}]),{g:ball(14),c:B,at:[0,-.085,c*.45],s:[a*.66,b*.44,c*.74]});
 if(M('wangen'))kopf.push(...zwei(s=>[{g:ball(12),c:o.sn==='nager'||o.o!=='rundweiss'?B:D,at:[s*a*.52,-.065,c*.44],s:[.075,.062,.075]}]));
 if(M('backen'))kopf.push(...zwei(s=>[{g:ball(12),c:B,at:[s*.125,-.06,.06],s:[.1,.08,.095]}]));
 if(M('maske'))kopf.push(...zwei(s=>[{g:ball(12),c:D,at:[s*ax*1.08,ay-.008,Z(ax,ay)-.042],rot:[0,s*.4,-s*.35],s:[.07,.052,.05]}]));
 if(M('brauen'))kopf.push(...zwei(s=>[{g:ball(8),c:o.o==='rundweiss'?D:B,at:[s*.07,.09,Z(.07,.09)-.004],rot:[-.35,s*.3,0],s:[.026,.017,.01]}]));
 if(M('augenweiss'))kopf.push(...zwei(s=>[{g:ball(12),c:'#fffdf5',at:[s*ax,ay,Z(ax,ay)-.018],rot:[0,s*.4,0],s:[.062,.066,.03]}]));
 if(M('blesse'))kopf.push({g:ball(12),c:o.sn==='breit'?D:B,at:[0,.055,c*.5],s:[.036,b*.72,c*.56]});
 if(M('streifen'))kopf.push(...[-.045,0,.045].map(x=>({g:cap(.0095,.06),c:D,at:[x,.125,Z(x,.125)+.001],rot:[-.75,0,-x*3]})),...zwei(s=>[-.02,.03].map(y=>({g:cap(.009,.05),c:D,at:[s*a*.9,y,.055],rot:[H,0,0]}))));
 if(M('flecken'))kopf.push({g:ball(12),c:D,at:[-a*.52,.055,c*.42],s:[.075,.08,.085]},{g:ball(10),c:D,at:[a*.5,.1,-.04],s:[.08,.07,.09]});
 if(M('punkte'))kopf.push(...[[-.05,.14],[.05,.14],[0,.165]].map(([x,y])=>({g:ball(7),c:'#fff6e6',at:[x,y,Z(x,y)-.004],s:[.013,.013,.008]})));
 if(o.ring)kopf.push(...zwei(s=>[{g:ball(14),c:o.ring,at:[s*ax,ay,Z(ax,ay)-.022],rot:[0,s*.32,0],s:[.083,.088,.032]}]));
 kopf.push(...auge(ax,ay,ZA(ax,ay)+(M('gesicht')||M('blau')||M('affe')?.012:M('maske')?.012:M('augenweiss')||o.ring?.014:0),o.ag||1,o.i));
 if(o.rot!==0)kopf.push(...zwei(s=>[{g:ball(8),c:'#ff9d9d',at:[s*a*.66,-.055,ZA(a*.66,-.055)+(zs?0:M('gesicht')||M('wangen')||M('blau')?.02:-.002)],rot:[0,s*.6,0],s:[.022,.014,.008]}]));
 // ---- Schnauze ----
 const nase=(y,z,g=1,f=o.nz||'#2a1f22')=>({g:ball(10),c:f,at:[0,y,z],s:[.029*g,.021*g,.018*g]}),sc=o.sc||B;
 switch(o.sn){
 case'hund':kopf.push({g:ball(14),c:B,at:[0,-.058,c*.86],s:[.076,.055,.078]},nase(-.034,c*.86+.07),mund(c*.86+.066,-.082));break;
 case'lang':kopf.push({g:ball(14),c:B,at:[0,-.055,c*.9],s:[.066,.05,.105]},...(B===C?[]:[{g:ball(12),c:C,at:[0,-.03,c*.86],s:[.045,.038,.1]}]),nase(-.035,c*.9+.098,.95),mund(c*.9+.082,-.08,.03));if(o.bart)kopf.push({g:cone(.036,.075,10),c:D,at:[0,-.125,c*.9],rot:[P-.2,0,0]});break;
 case'katze':kopf.push(...zwei(s=>[{g:ball(12),c:B,at:[s*.034,-.058,Z(.034,-.058)-.012],s:[.045,.036,.034]},...[-.04,.12].map(q=>({g:cyl(.003,.003,.14,5),c:'#fffaf5',at:[s*.165,-.052+q*.22,Z(.1,-.05)-.02],rot:[0,-s*.35,H+s*q]}))]),nase(-.034,Z(0,-.034)+.018,.72,'#f58a9b'),mund(Z(0,-.07)+.022,-.074,.032));break;
 case'baer':kopf.push({g:ball(14),c:o.sc||(M('wangen')?D:B),at:[0,-.058,c*.86],s:[.083,.062,.055]},nase(-.032,c*.86+.048,1.15),mund(c*.86+.052,-.086));break;
 case'nager':kopf.push(...zwei(s=>[{g:ball(12),c:B,at:[s*.032,-.055,Z(0,-.055)-.004],s:[.046,.038,.036]}]),nase(-.032,Z(0,-.03)+.022,.7,o.nz||'#f08a98'),mund(Z(0,-.07)+.034,-.072,.026),{g:box(.026,.026,.012,.004),c:'#fffdf5',at:[0,-.094,Z(0,-.09)+.026]});break;
 case'breit':kopf.push({g:ball(16),c:sc,at:[0,-.075,c*.74],s:[.112,.072,.1]},...zwei(s=>[{g:ball(7),c:dun(sc,.5),at:[s*.04,-.05,c*.74+.09],s:[.011,.014,.008]}]),mund(c*.74+.099,-.092,.044));break;
 case'schwein':kopf.push({g:cyl(.066,.066,.06,20),c:sc,at:[0,-.04,c*.95],rot:[H,0,0],s:[1.1,1,.86]},...zwei(s=>[{g:ball(8),c:dun(sc,.62),at:[s*.026,-.038,c*.95+.031],s:[.012,.019,.006]}]),mund(Z(0,-.11)+.012,-.115,.034));break;
 case'koala':kopf.push({g:ball(14),c:'#3b3a45',at:[0,-.022,c+.004],s:[.042,.062,.03]},mund(Z(0,-.1)+.006,-.102,.032));break;
 case'affe':kopf.push(...zwei(s=>[{g:ball(7),c:dun(B,.55),at:[s*.014,-.045,c*.45+c*.74-.006],s:[.007,.009,.005]}]),lachen(c*.45+c*.7,-.085,.052));break;
 case'ruessel':kopf.push({g:kurve([[0,-.03,c*.85],[0,-.06,c+.065],[0,-.14,c+.095],[0,-.215,c+.085],[0,-.245,c+.14],[0,-.215,c+.175]],.041,22),c:C},{g:ball(9),c:dun(C,.86),at:[0,-.212,c+.18],s:.04},...zwei(s=>[{g:cone(.02,.09,10),c:'#fffaf0',at:[s*.075,-.12,c*.86],rot:[2.4,0,-s*.2]}]));break;
 case'schnabel':kopf.push({g:ball(12),c:sc,at:[0,-.035,c+.012],s:[.042,.026,.062]},{g:ball(12),c:dun(sc,.84),at:[0,-.055,c+.002],s:[.034,.017,.045]});break;
 case'krumm':{const f=o.hals?C:sc;kopf.push({g:ball(12),c:o.hals?'#fff0e4':sc,at:[0,-.03,c+.008],s:[.044,.046,.062]},{g:ball(10),c:sc,at:[0,-.068,c+.05],rot:[.5,0,0],s:[.026,.046,.028]},{g:ball(10),c:dun(sc,.8),at:[0,-.078,c-.01],s:[.03,.02,.04]});break}
 case'puffin':kopf.push({g:ball(14),c:sc,at:[0,-.03,c+.035],s:[.036,.066,.088]},{g:ball(12),c:'#ffd45e',at:[0,-.03,c+.012],s:[.038,.07,.05]},{g:ball(12),c:'#4a5f78',at:[0,-.03,c-.01],s:[.04,.072,.045]});break;
 case'drache':kopf.push({g:ball(16),c:C,at:[0,-.05,c*.84],s:[.098,.062,.095]},...zwei(s=>[{g:ball(8),c:dun(C,.8),at:[s*.036,-.018,c*.84+.075],s:.014},{g:cone(.012,.03,8),c:'#fffdf5',at:[s*.055,-.09,c*.84+.06],rot:[P,0,0]}]),mund(c*.84+.09,-.07,.05));break;
 default:kopf.push(lachen(zs?zs+.006:Z(0,-.06)+.004,-.05))}
 // ---- Ohren ----
 const IN='#f7a9a8',ohr=o.o;
 kopf.push(...zwei(s=>{switch(ohr){
  case'spitz':return[{g:cone(.07,.16,16),c:M('maske')?D:C,at:[s*a*.6,b*.92,-.015],rot:[0,0,-s*.24],s:[1,1,.62]},{g:cone(.042,.105,14),c:IN,at:[s*a*.59,b*.9,.022],rot:[-.05,0,-s*.24],s:[1,1,.45]}];
  case'fuchs':return[{g:cone(.078,.2,16),c:C,at:[s*a*.6,b*1.0,-.015],rot:[0,0,-s*.2],s:[1,1,.58]},{g:cone(.047,.13,14),c:B,at:[s*a*.59,b*.96,.024],rot:[-.05,0,-s*.2],s:[1,1,.42]},...(o.sock?[{g:cone(.034,.085,12),c:o.sock,at:[s*(a*.6+.013),b*1.0+.062,-.014],rot:[0,0,-s*.2],s:[1,1,.66]}]:[])];
  case'rund':return[{g:ball(14),c:C,at:[s*a*.7,b*.82,-.02],s:[.068,.068,.035]},{g:ball(12),c:o.fl||o.sn==='nager'?'#f9c3c0':B,at:[s*a*.7,b*.8,.006],s:[.043,.043,.02]}];
  case'rundweiss':return[{g:ball(14),c:D,at:[s*a*.68,b*.88,-.02],s:[.074,.078,.035]},{g:ball(12),c:B,at:[s*a*.68,b*.86,.008],s:[.043,.046,.02]}];
  case'klein':return[{g:ball(12),c:dun(C,.9),at:[s*a*.72,b*.72,-.02],s:[.043,.04,.026]}];
  case'haenge':return[{g:ball(14),c:dun(C,.84),at:[s*a*1.0,-.02,-.005],rot:[0,0,s*.16],s:[.046,.14,.075]}];
  case'klapp':return[{g:ball(14),c:M('flecken')?D:dun(C,.93),at:[s*a*.74,b*.8,.035],rot:[.5,0,-s*.55],s:[.064,.075,.022]}];
  case'blatt':return[{g:ball(14),c:M('flecken')&&!hals?D:C,at:[s*(a+.055),b*.42,-.015],rot:[0,0,s*.22],s:[.09,.043,.028]},{g:ball(12),c:IN,at:[s*(a+.055),b*.41,.004],rot:[0,0,s*.22],s:[.06,.026,.018]}];
  case'gross':return[{g:ball(16),c:C,at:[s*(a*.86),b*.98,-.02],rot:[0,0,-s*.55],s:[.085,.13,.03]},{g:ball(14),c:IN,at:[s*(a*.86),b*.97,.0],rot:[0,0,-s*.55],s:[.058,.1,.022]}];
  case'hase':return[{g:cap(.042,.24),c:C,at:[s*.075,b+.15,-.02],rot:[0,0,-s*.13],s:[1.1,1,.6]},{g:cap(.023,.2),c:IN,at:[s*.075,b+.145,.004],rot:[0,0,-s*.13],s:[1.1,1,.5]}];
  case'lama':return[{g:cap(.026,.1),c:C,at:[s*.085,b+.06,-.02],rot:[0,0,-s*.22],s:[1.1,1,.7]}];
  case'pferd':return[{g:cone(.04,.13,12),c:C,at:[s*a*.5,b+.03,-.01],rot:[0,0,-s*.16],s:[1,1,.65]},{g:cone(.022,.08,10),c:IN,at:[s*a*.5,b+.025,.018],rot:[0,0,-s*.16],s:[1,1,.5]}];
  case'pinsel':return[{g:cone(.05,.12,14),c:C,at:[s*a*.58,b*.98,-.015],rot:[0,0,-s*.12],s:[1,1,.6]},{g:cone(.02,.06,10),c:dun(C,.7),at:[s*(a*.58+.008),b*.98+.066,-.015],rot:[0,0,-s*.12]}];
  case'elefant':return[{g:ball(18),c:C,at:[s*(a+.085),.02,-.045],rot:[0,s*.35,0],s:[.135,.165,.03]},{g:ball(16),c:'#f3c1c8',at:[s*(a+.08),.015,-.02],rot:[0,s*.35,0],s:[.095,.12,.018]}];
  case'koala':return[{g:ball(16),c:C,at:[s*(a*.98),b*.62,-.03],s:[.1,.1,.05]},{g:ball(14),c:B,at:[s*(a*.98),b*.58,.008],s:[.062,.06,.028]},...[0,1,2].map(i=>({g:ball(8),c:B,at:[s*(a*.98+.05),b*.62-.05+i*.045,.0],s:.035}))];
  case'affe':return[{g:ball(14),c:C,at:[s*(a+.035),0,-.02],s:[.064,.07,.03]},{g:ball(12),c:B,at:[s*(a+.037),0,.0],s:[.04,.046,.02]}];
  case'uhu':return[{g:cone(.04,.15,12),c:D,at:[s*a*.62,b*.98,0],rot:[.1,0,-s*.5],s:[1,1,.6]}];
  default:return[]}}));
 // ---- Kopfschmuck, Hörner, Mähnen ----
 switch(o.h){
 case'geweih':kopf.push(...zwei(s=>[{g:kurve([[s*.06,b*.9,-.02],[s*.085,b+.07,-.03],[s*.13,b+.13,-.02]],.013),c:'#8a5f3c'},{g:kurve([[s*.08,b+.06,-.028],[s*.05,b+.11,.0]],.01,6),c:'#8a5f3c'}]));break;
 case'hoerner':kopf.push(...zwei(s=>[{g:cone(.028,.1,12),c:'#f3e3bf',at:[s*a*.5,b*1.06,-.005],rot:[0,0,-s*.55]}]));break;
 case'ziege':kopf.push(...zwei(s=>[{g:kurve([[s*.055,b*.92,0],[s*.075,b+.075,-.03],[s*.095,b+.1,-.1]],.02),c:'#a08a6c'}]));break;
 case'giraffe':kopf.push(...zwei(s=>[{g:cyl(.013,.015,.11,10),c:C,at:[s*.05,b+.045,-.01],rot:[0,0,-s*.12]},{g:ball(9),c:D,at:[s*.057,b+.105,-.01],s:.027}]));break;
 case'einhorn':kopf.push({g:cone(.03,.19,14),c:'#ffd45e',at:[0,b+.05,.075],rot:[.42,0,0]},...[.0,.045,.09].map((y,i)=>({g:ring(.024-i*.006,.004),c:'#fff3c0',at:[0,b+y,.055+y*.42],rot:[H+.42,0,0]})),...[...Array(9)].map((_,i)=>({g:ball(10),c:[D,'#ffe08a',o.d2][i%3],at:[(i%2?.035:-.035),b*.95-i*.035,-c*.55-i*.012],s:[.055,.06,.055]})),{g:ball(10),c:D,at:[-.06,b*.88,.08],s:[.06,.04,.045]},{g:ball(10),c:o.d2,at:[.045,b*.92,.07],s:[.05,.035,.04]});break;
 case'maehne':kopf.push(...[...Array(8)].map((_,i)=>({g:ball(9),c:D,at:[0,b*1.02-i*.042,-.02-c*.75*Math.min(1,i/2.5)],s:[.035,.055,.05]})),{g:ball(10),c:D,at:[.01,b*.86,.085],s:[.055,.045,.045]});break;
 case'locken':kopf.push(...R(16,0,b*.85,-.01,.09,.055,.08,.052,C,B));break;
 case'schopf':kopf.push(...[-.04,0,.045].map((x,i)=>({g:cone(.03,.11,9),c:i%2?D:C,at:[x,b+.03,.03],rot:[.35,0,-x*7]})));break;
 case'stacheln':{const n=130;for(let i=0;i<n;i++){const t=i*2.39996,h=1-2*(i+.5)/n,q=Math.sqrt(1-h*h),x=Math.cos(t)*q,z=Math.sin(t)*q;if(z>.3&&h<.55||z>-.05&&h<-.1||h<-.6)continue;const n1=new THREE.Vector3(x,h,z),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),n1));kopf.push({g:cone(.026,.095,7),c:i%3?D:dun(D,1.35),at:[x*a*1.02,h*b*1.06,z*c*1.02],rot:[e.x,e.y,e.z]})}
  for(let i=0;i<22;i++){const u=i%6-2.5,v=Math.floor(i/6);leib.push({g:cone(.026,.09,7),c:i%3?D:dun(D,1.35),at:[u*.05,.04+v*.075,-.115+Math.abs(u)*.018],rot:[-H-.25,0,-u*.18]})}break}
 case'orange':kopf.push({g:ball(12),c:'#ff9a2b',at:[0,b+.05,.0],s:.062},{g:ball(7),c:'#4f9d4a',at:[.018,b+.113,0],rot:[0,0,.4],s:[.035,.008,.02]});break;
 case'federn':kopf.push(...[-.4,0,.4].map((r,i)=>({g:ball(9),c:[B,C,D][i],at:[Math.sin(r)*.06,b+.045,-.03],rot:[-.45,0,-r],s:[.02,.075,.015]})));break;
 case'krone':kopf.push(...[-.55,-.18,.18,.55].flatMap(r=>[{g:cyl(.005,.005,.1,5),c:C,at:[Math.sin(r)*.05,b+.045,-.01],rot:[0,0,-r]},{g:ball(8),c:'#ffc93d',at:[Math.sin(r)*.1,b+.03+Math.cos(r)*.07,-.01],s:.02}]));break;
 case'drache':kopf.push(...zwei(s=>[{g:cone(.026,.11,10),c:'#fff0c8',at:[s*.085,b*1.05,-.04],rot:[-.5,0,-s*.35]}]),...[0,1,2].map(i=>({g:cone(.028,.065,4),c:D,at:[0,b*1.02-i*.07,-.03-i*.055],rot:[-.4-i*.5,P/4,0],s:[.6,1,1]})));leib.push(...[0,1,2].map(i=>({g:cone(.03,.07,4),c:D,at:[0,.28-i*.085,-.105-i*.02],rot:[-1.3,P/4,0],s:[.6,1,1]})),...zwei(s=>[{g:ball(12),c:D,at:[s*.16,.27,-.12],rot:[0,s*.5,s*.75],s:[.115,.055,.014]},{g:ball(10),c:dun(D,.85),at:[s*.2,.235,-.125],rot:[0,s*.5,s*.3],s:[.07,.045,.012]}]));break;
 case'kiemen':kopf.push(...zwei(s=>[-.45,.05,.55].flatMap((r,i)=>[{g:kurve([[s*a*.85,.03+i*.03,-.03],[s*(a+.07),.05+r*.1+i*.02,-.045],[s*(a+.13),.05+r*.24+i*.03,-.03]],.016),c:D},...[.04,.08,.12].map(q=>({g:ball(7),c:D,at:[s*(a+q),.055+r*q*1.7+i*.028,-.04],s:[.018,.034,.014]}))])));break;
 case'pilz':kopf.push({g:ball(22),c:D,at:[0,.155,-.01],s:[.29,.17,.27]},{g:cyl(.24,.2,.05,26),c:'#fff3df',at:[0,.13,-.01]},...[[0,.265,.0,.05],[.15,.2,.12,.042],[-.15,.2,.13,.045],[.02,.19,.225,.035],[-.2,.18,-.1,.045],[.2,.17,-.09,.04],[0,.2,-.2,.04]].map(([x,y,z,r])=>({g:ball(10),c:'#fffaf0',at:[x,y+.055,z],s:[r,r*.62,r]})));break;
 case'flamme':kopf.push(...[[0,.13,.05,'#ff5a2e'],[-.05,.1,.036,'#ff8f2e'],[.05,.1,.036,'#ff8f2e'],[0,.085,.03,'#ffd45e']].map(([x,h,r,f],i)=>({g:cone(r,h*1.6,10),c:f,at:[x,b+h*.55,i===3?.02:-.015],rot:[-.2,0,-x*6]})));break}
 // ---- Schwanz ----
 const S=[],t=(pts,r,f=C)=>S.push({g:kurve(pts,r),c:f});
 switch(o.s){
 case'kurz':S.push({g:ball(10),c:C,at:[0,.01,-.03],s:[.04,.045,.05]});break;case'puschel':S.push({g:ball(12),c:'#fff',at:[0,0,-.035],s:.058});break;
 case'duenn':t([[0,0,0],[0,.03,-.1],[0,.13,-.17]],.018);break;case'dick':t([[0,-.03,0],[0,-.06,-.1],[0,-.04,-.21]],.04);break;
 case'lang':t([[0,0,0],[0,.02,-.12],[0,.13,-.2],[0,.27,-.19],[0,.34,-.13]],.027);if(M('streifen'))S.push(...[[.1,-.19],[.19,-.205],[.27,-.19]].map(([y,z])=>({g:ball(9),c:D,at:[0,y,z],s:[.031,.018,.031]})));S.push({g:ball(8),c:C,at:[0,.34,-.13],s:.027});break;
 case'busch':S.push({g:ball(12),c:C,at:[0,.05,-.11],rot:[.7,0,0],s:[.062,.062,.13]},{g:ball(12),c:M('maske')?D:C,at:[0,.15,-.18],rot:[1,0,0],s:[.06,.058,.1]},{g:ball(10),c:M('maske')?D:B,at:[0,.225,-.2],s:[.042,.055,.042]});break;
 case'buschspitze':S.push({g:ball(12),c:C,at:[0,.04,-.12],rot:[.6,0,0],s:[.07,.07,.14]},{g:ball(12),c:C,at:[0,.13,-.21],rot:[1,0,0],s:[.066,.064,.1]},{g:ball(10),c:B,at:[0,.215,-.235],s:[.046,.062,.046]});break;
 case'ringel':S.push({g:ring(.07,.05,4.8),c:C,at:[0,.1,-.05],rot:[0,H,0]});break;case'kringel':S.push({g:ring(.035,.013,5.4),c:dun(C,.9),at:[0,.03,-.045],rot:[0,H,0]});break;
 case'geringelt':for(let i=0;i<6;i++)S.push({g:ball(11),c:i%2?(o.o==='rundweiss'?'#e8a06a':B):(i===0?C:o.o==='rundweiss'?C:D),at:[0,.012+i*i*.0085,-.05-i*.045+i*i*.0025],s:[.058,.056,.045]});break;
 case'quaste':t([[0,0,0],[0,.02,-.09],[0,-.05,-.15]],.012);S.push({g:ball(9),c:D===C?dun(C,.6):D,at:[0,-.075,-.155],s:[.028,.045,.028]});break;
 case'eichhorn':S.push({g:ball(12),c:C,at:[0,.07,-.12],s:[.07,.12,.08]},{g:ball(14),c:C,at:[0,.24,-.17],s:[.085,.15,.09]},{g:ball(12),c:dun(C,1.2),at:[0,.36,-.12],s:[.07,.075,.08]},{g:ball(10),c:B,at:[0,.23,-.235],s:[.05,.12,.04]});break;
 case'pferd':S.push(...[0,1,2,3].map(i=>({g:ball(10),c:[D,o.d2||D,'#ffe08a',D][o.d2?i:0],at:[0,.03-i*.045,-.07-i*.02],s:[.042,.065,.045]})));break;
 case'affe':t([[0,0,0],[0,-.02,-.12],[0,.1,-.22],[0,.24,-.19],[0,.25,-.11],[0,.18,-.12]],.019);break;
 case'federn':S.push(...[-.3,0,.3].map(r=>({g:ball(9),c:D,at:[r*.12,.01,-.07],rot:[.5,r,0],s:[.03,.02,.075]})));break;
 case'schweif':S.push(...[-.25,0,.25].map((r,i)=>({g:ball(10),c:[D,C,B][i],at:[r*.18,-.05,-.13],rot:[-.5,-r,0],s:[.026,.014,.14]})));break;
 case'pfau':for(let i=0;i<11;i++){const r=(i-5)*.27,x=Math.sin(r),y=Math.cos(r);S.push({g:ball(9),c:i%2?D:dun(D,1.25),at:[x*.27,.05+y*.27,-.08],rot:[0,0,-r],s:[.052,.2,.012]},{g:ball(10),c:'#ffc93d',at:[x*.4,.05+y*.4,-.07],rot:[0,0,-r],s:[.036,.045,.012]},{g:ball(9),c:'#2f5fb8',at:[x*.4,.05+y*.4,-.06],rot:[0,0,-r],s:[.02,.026,.012]})}break;
 case'drache':S.push({g:cone(.075,.3,14),c:C,at:[0,-.02,-.13],rot:[-H-.25,0,0]},{g:cone(.045,.08,4),c:D,at:[0,.035,-.29],rot:[-1.2,0,0],s:[1,1,.35]});break;
 case'axolotl':S.push({g:ball(12),c:C,at:[0,-.01,-.12],rot:[.15,0,0],s:[.035,.075,.15]},{g:ball(10),c:D,at:[0,.02,-.15],s:[.012,.085,.13]});break;
 case'flamme':S.push(...[[-.3,'#ff8f2e'],[.3,'#ff8f2e'],[0,'#ff5a2e'],[0,'#ffd45e']].map(([r,f],i)=>({g:ball(10),c:f,at:[r*.22,-.02+(i===3?.03:0),-.15+(i===3?.03:0)],rot:[-.35,-r,0],s:[.034-(i===3?.012:0),.018,.17-(i===3?.05:0)]})));break}
 if(!S.length)S.push({g:ball(5),c:C,s:.004});
 // ---- Beine und Arme ----
 const soc=o.sock||(o.sn==='breit'&&o.o!=='klein'||o.o==='pferd'||o.sn==='schwein'||o.h==='ziege'||o.h==='geweih'?dun(D===C?C:D,.62):o.fuss||(M('gesicht')||o.m?.includes('blesse')||o.sn==='katze'&&B!==C?B:dun(C,.86))),fuss=o.fuss,lang=hub-.075;
 let beine;if(art)beine=[-1,1].map(s=>({at:[s*.07,hub,0],p:art==='stern'||art==='wolke'?[{g:cap(.036,.08),c:art==='stern'?C:D,at:[0,-hub/2-.02,0]},{g:ball(10),c:dun(D,.92),at:[0,-hub+.035,.025],s:[.052,.036,.075]}]:[{g:ball(5),c:C,at:[0,0,0],s:.004}]}));
 else beine=[-1,1].map(s=>({at:[s*(.078*(1+(w-1)*.6)),hub,0],p:fuss?[{g:cyl(.018,.02,lang,9),c:fuss,at:[0,-lang/2,0]},{g:ball(10),c:fuss,at:[0,-hub+.022,.03],s:[.05,.022,.075]}]:[{g:cap(.047*(1+(w-1)*.5),Math.max(.01,lang-.05)),c:o.sock||C,at:[0,-lang/2,0]},{g:ball(12),c:soc,at:[0,-hub+.042,.032],s:[.064*(1+(w-1)*.4),.043,.09]}]}));
 const AR=.042*(1+(w-1)*.4),arme=[-1,1].map(s=>o.fg?[{g:ball(12),c:o.fc||(id==='flami'?D:dun(C,.9)),at:[s*.008,-.09,-.008],s:[.026,.125,.066]},{g:ball(10),c:o.fc?dun(o.fc,.8):dun(C,.8),at:[s*.01,-.175,-.028],s:[.019,.06,.038]}]:art==='schleim'?[{g:ball(10),c:D,at:[s*.02,-.04,.02],s:[.05,.045,.045]}]:[{g:cap(AR,.12),c:o.sock||C,at:[0,-.075,0]},{g:ball(10),c:o.sock||(art?D:soc===fuss?C:o.sn==='breit'||o.sn==='schwein'?soc:M('gesicht')||o.sn==='katze'?B:dun(C,.92)),at:[0,-.18,.006],s:[AR*1.12,AR*1.08,AR*1.2]}]);
 const ks=1.28,hy=.515+hals+(art==='geist'?-.01:art==='schleim'?-.03:0),oben={hase:.24,pilz:.1,gross:.08}[o.o]||({pilz:.1,geweih:.1,giraffe:.08,einhorn:.1,orange:.06,flamme:.12,ziege:.06,stacheln:.05,krone:.05}[o.h]||(o.o==='keine'?-.04:.05));
 return{hy:[0,hy,.012],ks,arm:[.12*(1+(w-1)*.85)+(art==='schleim'?.05:0),.28],hub:art==='geist'?.14:art==='schleim'?.1:hub,th:hub+hy+(b+oben)*ks+.12,wedel:['ringel','busch','buschspitze','kurz','duenn'].includes(o.s)?1:0,schwebt:art==='geist'?1:0,body:leib,kopf,beine,arme,schwanz:{at:[0,.075,-.115*w],p:S}}}
