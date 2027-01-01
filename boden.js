// Gemalter Boden: eigene Ebene unter allen Gebäuden und Möbeln. Muster werden hier gezeichnet, world.js legt sie auf das Gelände.
// ---------- Ränder: Farbe, Breite, Fugen pro Feld, Art (0 Band, 1 weich, 2 Linie mit Abstand) ----------
const RAND=[['Ohne',[90,80,70],0,0,0],['Bordstein grau',[176,174,168],.13,2,0],['Heller Stein',[236,226,200],.15,2,0],['Weicher Übergang',[0,0,0],0,0,1],['Ziegelkante',[176,84,62],.13,4,0],['Holzkante',[168,113,63],.1,1,0],['Goldkante',[232,184,64],.1,0,0],['Weiße Linie',[245,240,222],.09,0,2],['Dunkler Stein',[84,86,94],.14,2,0]];
const BKAT={strasse:'🛣️ Straße',gehweg:'🚶 Gehweg',pflaster:'🧱 Pflaster',platten:'◻️ Platten und Holz',natur:'🌿 Natur',stil:'✨ Besonderes'};
const BZ=224; // Zeichenfläche eines Musters
let bseed=1;const br=()=>{bseed=(bseed*16807)%2147483647;return bseed/2147483647};
const bton=(c,f)=>{const n=parseInt(c.slice(1),16),g=v=>Math.max(0,Math.min(255,Math.round(v*f)));return`rgb(${g(n>>16)},${g(n>>8&255)},${g(n&255)})`};
// zeichnet an allen Rändern noch einmal, damit das Muster nahtlos weiterläuft
const bw=(g,fn)=>{for(const x of[-BZ,0,BZ])for(const y of[-BZ,0,BZ]){g.save();g.translate(x,y);fn(g);g.restore()}};
const bfl=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,BZ,BZ)},korn=(g,c,n,s=3,a=.35)=>{g.globalAlpha=a;for(let i=0;i<n;i++){g.fillStyle=bton(c,.75+br()*.6);g.fillRect(Math.floor(br()*(BZ-s)),Math.floor(br()*(BZ-s)),s*(1+br()|0||1),s)}g.globalAlpha=1};
const stein=(g,x,y,w,h,c,r=5,v=.16)=>{const f=1-v/2+br()*v;g.fillStyle=bton(c,f*.8);g.beginPath();g.roundRect(x,y,w,h,r);g.fill();g.fillStyle=bton(c,f);g.beginPath();g.roundRect(x,y,w,h-3,r);g.fill();g.fillStyle=bton(c,f*1.09);g.beginPath();g.roundRect(x+2,y+2,w-4,Math.max(3,Math.min(9,h*.3)),r);g.fill()};
const linie=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
const asphalt=(g,c='#747179')=>{bfl(g,c);korn(g,c,420,3,.22);korn(g,'#96939a',50,3,.35)},WEISS='#f3eed9',GELBL='#f0a92c',marke=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.globalAlpha=.35;for(let i=0;i<w*h/260;i++){g.fillStyle='#5d5a5c';g.fillRect(x+br()*(w-4),y+br()*(h-4),4,3)}g.globalAlpha=1};
const reihen=(g,fuge,c,n,m,r=4)=>{bfl(g,fuge);const h=BZ/n,w=BZ/m;for(let j=0;j<n;j++)for(let i=0;i<m;i++){const x=(i+(j%2)/2)*w,s=bseed;stein(g,x+2,j*h+2,w-4,h-4,c,r);if(x+w>BZ+1){bseed=s;stein(g,x+2-BZ,j*h+2,w-4,h-4,c,r)}}};
const raster2=(g,fuge,c,n,r=4,f=3)=>{bfl(g,fuge);const h=BZ/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++)stein(g,i*h+f/2,j*h+f/2,h-f,h-f,Array.isArray(c)?c[(i+j)%c.length]:c,r,.1)};
const fisch=(g,fuge,c,n=8)=>{bfl(g,fuge);const h=BZ/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=((x-y)%4+4)%4,s=bseed;if(k===0){for(const d of x===n-1?[0,-BZ]:[0]){bseed=s;stein(g,x*h+2+d,y*h+2,2*h-4,h-4,c,3)}}else if(k===3)for(const d of y===n-1?[0,-BZ]:[0]){bseed=s;stein(g,x*h+2,y*h+2+d,h-4,2*h-4,c,3)}}};
// unregelmäßige Natursteine: Zellen um zufällige Punkte, Fugen dort, wo zwei Zellen fast gleich nah sind
const natur2=(g,fuge,c,n,breit=9,v=.2)=>{const P=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)P.push([(i+.5+(br()-.5)*.75)*BZ/n,(j+.5+(br()-.5)*.75)*BZ/n,1-v/2+br()*v]);const d=g.getImageData(0,0,BZ,BZ),D=d.data,H=q=>[parseInt(q.slice(1,3),16),parseInt(q.slice(3,5),16),parseInt(q.slice(5),16)],F=H(fuge),C=Array.isArray(c)?c.map(H):[H(c)];
 for(let y=0;y<BZ;y++)for(let x=0;x<BZ;x++){let a=1e9,b=1e9,k=0;for(let i=0;i<P.length;i++){let u=Math.abs(P[i][0]-x),w=Math.abs(P[i][1]-y);if(u>BZ/2)u=BZ-u;if(w>BZ/2)w=BZ-w;const q=Math.sqrt(u*u+w*w);if(q<a){b=a;a=q;k=i}else if(q<b)b=q}const e=b-a,t=Math.max(0,Math.min(1,(e-breit*.6)/5)),f=P[k][2]*(e<breit*1.7?.88:1)+((x*7+y*13)%5-2)*.008,o=(y*BZ+x)*4,q=C[k%C.length];for(let z=0;z<3;z++)D[o+z]=F[z]*(1-t)+q[z]*f*t;D[o+3]=255}g.putImageData(d,0,0)};
const bstern=(g,x,y,r,c,n=5,i=.46)=>{g.fillStyle=c;g.beginPath();for(let k=0;k<n*2;k++){const a=k*Math.PI/n-Math.PI/2,q=k%2?r*i:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()},bherz=(g,x,y,s,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<30;i++){const t=i/30*6.283;g.lineTo(x+s*Math.sin(t)**3,y-s*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16)}g.fill()},bblume=(g,x,y,r,c,m='#ffe08a')=>{g.fillStyle=c;for(let i=0;i<5;i++){g.beginPath();g.arc(x+Math.cos(i*1.257)*r*.6,y+Math.sin(i*1.257)*r*.6,r*.48,0,7);g.fill()}g.fillStyle=m;g.beginPath();g.arc(x,y,r*.3,0,7);g.fill()};
const blatt=(g,x,y,r,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.ellipse(0,0,r,r*.45,0,0,7);g.fill();g.strokeStyle=bton('#806040',1);g.globalAlpha=.4;g.lineWidth=1.5;g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.stroke();g.restore()};
const streu=(n,fn)=>{for(let i=0;i<n;i++)fn(br()*BZ,br()*BZ,i)},GRAS='#5f9e35',M=BZ/2,textB=(g,t,s,c=WEISS)=>{g.fillStyle=c;g.font='900 '+s+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,M,M+s*.05)};
// Muster: Name, Bereich, Gruppe (gleiche Gruppe wächst zusammen), Rand, Farbe auf der Karte, Zeichnung
const BODEN={
 asphalt:['Asphalt','strasse','st',1,'#77747a',g=>asphalt(g)],
 mitte:['Mittellinie weiß','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,WEISS,M-9,40,18,144)}],
 mittegelb:['Mittellinie gelb','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,GELBL,M-9,40,18,144)}],
 durch:['Linie weiß','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,WEISS,M-8,0,16,BZ)}],
 doppel:['Doppellinie gelb','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,GELBL,M-20,0,12,BZ);marke(g,GELBL,M+8,0,12,BZ)}],
 randl:['Seitenlinie','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,WEISS,22,0,18,BZ)}],
 ecke:['Seitenlinie Ecke','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,WEISS,22,22,18,BZ-22);marke(g,WEISS,22,22,BZ-22,18)}],
 eckein:['Seitenlinie Innenecke','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,WEISS,22,0,18,40);marke(g,WEISS,0,22,40,18)}],
 zebra:['Zebrastreifen','strasse','st',1,'#b9b6b0',g=>{asphalt(g);for(let i=0;i<4;i++)marke(g,WEISS,0,14+i*56,BZ,28)}],
 halt:['Haltelinie','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,WEISS,0,30,BZ,34)}],
 pfeil:['Pfeil geradeaus','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,WEISS,M-9,86,18,110);g.fillStyle=WEISS;g.beginPath();g.moveTo(M,24);g.lineTo(M+36,92);g.lineTo(M-36,92);g.fill()}],
 pfeila:['Abbiegepfeil','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,WEISS,72,96,18,104);marke(g,WEISS,72,96,64,18);g.fillStyle=WEISS;g.beginPath();g.moveTo(196,105);g.lineTo(130,70);g.lineTo(130,140);g.fill()}],
 park:['Parkplatz','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,WEISS,0,0,12,BZ);marke(g,WEISS,BZ-12,0,12,BZ);textB(g,'P',120)}],
 dreissig:['Tempo 30','strasse','st',1,'#77747a',g=>{asphalt(g);g.strokeStyle=WEISS;g.lineWidth=14;g.beginPath();g.ellipse(M,M,84,92,0,0,7);g.stroke();textB(g,'30',96)}],
 bus:['Bushaltestelle','strasse','st',1,'#77747a',g=>{asphalt(g);marke(g,GELBL,0,0,BZ,12);marke(g,GELBL,0,BZ-12,BZ,12);textB(g,'BUS',92,GELBL)}],
 gully:['Kanaldeckel','strasse','st',1,'#77747a',g=>{asphalt(g);g.fillStyle='#3d3b3e';g.beginPath();g.arc(M,M,66,0,7);g.fill();g.fillStyle='#6c6a6e';g.beginPath();g.arc(M,M,58,0,7);g.fill();g.strokeStyle='#454347';g.lineWidth=6;for(const r of[44,28,12]){g.beginPath();g.arc(M,M,r,0,7);g.stroke()}for(let i=0;i<12;i++){const a=i*.5236;linie(g,'#454347',5,[M+Math.cos(a)*14,M+Math.sin(a)*14],[M+Math.cos(a)*56,M+Math.sin(a)*56])}}],
 riss:['Rissiger Asphalt','strasse','st',1,'#77747a',g=>{asphalt(g);for(const p of[[[60,40],[88,74],[80,108],[120,130],[112,176]],[[120,130],[158,120],[180,146]],[[80,108],[48,124]]])linie(g,'#37353a',5,...p);streu(5,(x,y)=>blatt(g,x*.5+50,y*.5+60,8,x,'#6da34a'))}],
 rot:['Radweg','strasse','rad',7,'#b96a52',g=>{bfl(g,'#b4614b');korn(g,'#b4614b',420,3,.35)}],
 rad:['Radweg mit Zeichen','strasse','rad',7,'#b96a52',g=>{bfl(g,'#b4614b');korn(g,'#b4614b',420,3,.35);g.strokeStyle=WEISS;g.lineWidth=9;for(const x of[70,154]){g.beginPath();g.arc(x,134,32,0,7);g.stroke()}linie(g,WEISS,9,[70,134],[98,88],[142,88],[154,134]);linie(g,WEISS,9,[98,88],[116,134],[142,88]);linie(g,WEISS,9,[116,134],[70,134]);linie(g,WEISS,9,[142,88],[136,68],[156,66]);linie(g,WEISS,9,[86,74],[110,74])}],
 ziegelst:['Rote Straße','strasse','zst',2,'#a8604a',g=>{bfl(g,'#a35c45');korn(g,'#a35c45',500,4,.3)}],
 ziegelmitte:['Rote Straße Mittellinie','strasse','zst',2,'#a8604a',g=>{bfl(g,'#a35c45');korn(g,'#a35c45',500,4,.3);marke(g,'#f1e3cf',M-10,36,20,152)}],
 ziegelzebra:['Rote Straße Zebra','strasse','zst',2,'#c99a86',g=>{bfl(g,'#a35c45');korn(g,'#a35c45',500,4,.3);for(let i=0;i<4;i++)marke(g,'#f1e3cf',0,14+i*56,BZ,28)}],

 platte:['Gehwegplatte','gehweg','gw',1,'#c9c3b6',g=>{raster2(g,'#8f897c','#bdb6a8',1,8,8);korn(g,'#bdb6a8',160,4,.3)}],
 platte4:['Kleine Platten','gehweg','gw',1,'#c9c3b6',g=>{raster2(g,'#8f897c','#bfb8aa',2,6,6);korn(g,'#bfb8aa',120,3,.25)}],
 platteb:['Beige Platten','gehweg','gw',1,'#d9c8a8',g=>{raster2(g,'#a58f6d','#d8c39c',2,6,6);korn(g,'#d8c39c',120,3,.25)}],
 platteg:['Platte mit Unkraut','gehweg','gw',1,'#c0c4a8',g=>{raster2(g,'#7f8a62','#bdb6a8',1,8,8);streu(9,(x,y,i)=>blatt(g,30+x*.72,30+y*.72,10,i,i%2?'#4f8f3a':'#6fae4c'))}],
 gitter:['Gitterrost','gehweg','gw',1,'#8d8a86',g=>{raster2(g,'#8f897c','#a8a297',1,8,8);g.fillStyle='#34322f';g.beginPath();g.roundRect(28,28,168,168,8);g.fill();g.strokeStyle='#8b867c';g.lineWidth=9;for(let i=0;i<7;i++){linie(g,'#8b867c',9,[40+i*24,30],[40+i*24,194]);linie(g,'#8b867c',7,[30,40+i*24],[194,40+i*24])}}],
 noppen:['Leitstreifen Noppen','gehweg','gw',1,'#e3b04a',g=>{bfl(g,'#d99f33');for(let j=0;j<6;j++)for(let i=0;i<6;i++){const x=(i+.5)*BZ/6,y=(j+.5)*BZ/6;g.fillStyle='#b47d1e';g.beginPath();g.arc(x,y+2,12,0,7);g.fill();g.fillStyle='#f2c25c';g.beginPath();g.arc(x,y-1,11,0,7);g.fill()}}],
 rillen:['Leitstreifen Rillen','gehweg','gw',1,'#e3b04a',g=>{bfl(g,'#d99f33');for(let i=0;i<4;i++){g.fillStyle='#b47d1e';g.beginPath();g.roundRect(i*56+16,8,26,BZ-16,12);g.fill();g.fillStyle='#f2c25c';g.beginPath();g.roundRect(i*56+16,6,22,BZ-18,11);g.fill()}}],
 rosap:['Rosa Platten','gehweg','gw',2,'#eab9bd',g=>{raster2(g,'#c48f95','#eab4ba',2,6,6);korn(g,'#eab4ba',100,3,.25)}],

 zgrau:['Graue Ziegel','pflaster','zg',2,'#8d887c',g=>reihen(g,'#5c574c','#857e6e',8,4,3)],
 zstreif:['Ziegel mit Mittelstreifen','pflaster','zg',2,'#a39d8d',g=>{reihen(g,'#5c574c','#857e6e',8,4,3);g.fillStyle='#5c574c';g.fillRect(M-36,0,72,BZ);for(let i=0;i<3;i++)stein(g,M-33,i*BZ/3+2,66,BZ/3-4,'#e2dac4',6,.08)}],
 zrot:['Rote Ziegel','pflaster','zr',2,'#b0664f',g=>reihen(g,'#7c4636','#b8644b',8,4,3)],
 zbraun:['Braune Ziegel','pflaster','zb',8,'#8e6a50',g=>reihen(g,'#57402f','#93694d',6,3,4)],
 fischr:['Fischgrät rot','pflaster','fr',1,'#b0664f',g=>fisch(g,'#7c4636','#bb6b52')],
 fischb:['Fischgrät beige','pflaster','fb',2,'#d8c4a0',g=>fisch(g,'#a08a66','#d9c39a')],
 fischg:['Fischgrät grau','pflaster','fg',1,'#a5a39e',g=>fisch(g,'#6e6c68','#a9a6a0')],
 kopfg:['Kopfsteinpflaster grau','pflaster','kg',1,'#98989a',g=>natur2(g,'#5d5d60','#a3a2a4',6,7,.26)],
 kopfw:['Kopfsteinpflaster warm','pflaster','kw',2,'#b9a68a',g=>natur2(g,'#756449',['#c2ab87','#b39a78','#cdb999'],6,7,.18)],
 schiefer:['Dunkler Naturstein','pflaster','sf',8,'#66747a',g=>natur2(g,'#3c484c',['#6d7f83','#5f7176','#788a8c'],4,7,.14)],
 schieferb:['Naturstein mit Blüten','pflaster','sf',8,'#6f86a0',g=>{natur2(g,'#3c484c',['#6d7f83','#5f7176','#788a8c'],4,7,.14);for(const[x,y,r]of[[46,54,20],[168,40,15],[120,120,17],[50,176,15],[182,168,21]]){bblume(g,x,y,r,'#5f8fe0','#dce9ff');blatt(g,x+r*1.1,y+r*.6,9,.7,'#8fb35a')}}],
 bach:['Heller Naturstein','pflaster','bn',2,'#d5ccb8',g=>natur2(g,'#968c76',['#ddd3bd','#cfc4ab','#e6deca'],4,8,.1)],
 ziegelr:['Langziegel hell','pflaster','lh',8,'#b7b0a6',g=>reihen(g,'#7a746a','#b9b1a5',6,2,9)],
 faecher:['Fächerpflaster','pflaster','fa',1,'#9aa0a6',g=>{bfl(g,'#5f656b');for(let j=-1;j<5;j++)for(let i=-1;i<4;i++){const cx=(i+(j&1)/2)*BZ/2+BZ/4,cy=(j+1)*BZ/4;for(let k=4;k>0;k--){const r=k*14;g.fillStyle=bton('#a2a8ae',.86+((k*7+(i+4)*3+(j+4)*5)%5)*.05);g.beginPath();g.arc(cx,cy,r,Math.PI,0);g.fill();g.strokeStyle='#5f656b';g.lineWidth=3;g.stroke();for(let q=1;q<k*2;q++){const a=Math.PI+q*Math.PI/(k*2);linie(g,'#5f656b',3,[cx+Math.cos(a)*(r-14),cy+Math.sin(a)*(r-14)],[cx+Math.cos(a)*r,cy+Math.sin(a)*r])}}}}],
 kreis:['Kreismosaik','pflaster','km',1,'#bcae98',g=>{bfl(g,'#8a7d68');for(let k=4;k>=0;k--){const r=[24,48,72,96,108][k],n=[1,8,14,20,26][k];for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,q=k?[24,48,72,96][k-1]:0;g.fillStyle=bton(k%2?'#d9caae':'#b98f72',.92+br()*.14);g.beginPath();if(k){g.arc(M,M,r-3,a+.03,b-.03);g.arc(M,M,q+1,b-.05,a+.05,true)}else g.arc(M,M,r-3,0,7);g.fill()}}}],

 diag:['Diagonale Sandsteinplatten','platten','ds',2,'#dccfb4',g=>{bfl(g,'#d9ccaf');korn(g,'#d9ccaf',260,4,.35);const c='#9c8d70';bw(g,g=>{for(let i=0;i<3;i++)linie(g,c,5,[i*M,0],[i*M-M,M],[i*M-BZ,BZ]);for(let j=0;j<4;j++)for(let i=0;i<4;i++)if((i+j)%2===0){const x=i*M/2,y=j*M/2;if((i+j)%4===0)linie(g,c,5,[x,y],[x+M/2,y+M/2])}})}],
 gross:['Große Steinplatten','platten','gs',8,'#a9a69f',g=>{bfl(g,'#73706a');for(const[x,y,w,h]of[[0,0,144,96],[144,0,80,96],[0,96,80,128],[80,96,144,72],[80,168,144,56]])stein(g,x+3,y+3,w-6,h-6,'#aeaaa1',7,.1);korn(g,'#aeaaa1',160,3,.25)}],
 marmor:['Marmor','platten','mm',6,'#f0ece4',g=>{raster2(g,'#cfc8ba','#f3efe7',2,3,3);g.globalAlpha=.5;for(let i=0;i<7;i++){let x=br()*BZ,y=br()*BZ;const p=[[x,y]];for(let k=0;k<5;k++)p.push([x+=(br()-.3)*34,y+=br()*26]);linie(g,'#c5bdb0',2,...p)}g.globalAlpha=1}],
 schach:['Schachbrett','platten','sb',8,'#9a958e',g=>raster2(g,'#777','x',1)||raster2(g,'#8a857c',['#f1ede2','#4c4a50'],2,3,3)],
 schachb:['Schachbrett blau','platten','sbl',2,'#9db8d0',g=>raster2(g,'#8aa0b4',['#f4f1e8','#6f97bd'],4,3,3)],
 terra:['Terrakotta','platten','tk',2,'#cf8a5e',g=>{raster2(g,'#8f5535','#cf8255',3,5,5);korn(g,'#cf8255',90,3,.25)}],
 sechs:['Sechseck-Fliesen','platten','sx',2,'#cfd2cf',g=>{bfl(g,'#8d918e');const w=BZ/3,h=BZ/4;bw(g,g=>{for(let j=0;j<4;j++)for(let i=0;i<3;i++){const x=(i+(j%2)/2+.5)*w,y=(j+.5)*h;g.fillStyle=bton('#d8dbd6',.9+((i*5+j*3)%4)*.05);g.beginPath();for(const[u,v]of[[0,-.63],[.47,-.31],[.47,.31],[0,.63],[-.47,.31],[-.47,-.31]])g.lineTo(x+u*w,y+v*h);g.fill()}})}],
 mosaik:['Buntes Mosaik','platten','mo',2,'#9fc4c0',g=>raster2(g,'#e9e2d0',['#5fb3b3','#f2c879','#e78a6b','#7f9fd0','#cfe0b0'],7,3,4)],
 dielen:['Holzdielen','platten','hd',5,'#c79a62',g=>{bfl(g,'#7d5631');for(let j=0;j<5;j++){const h=BZ/5,o=(j*97)%BZ;for(const x of[o,o-BZ]){const s=bseed;stein(g,x+2,j*h+2,BZ-4,h-4,'#c4935b',3,.16);bseed=s}br();linie(g,'#a87a47',2,[0,j*h+h*.45],[BZ,j*h+h*.52])}}],
 dielend:['Dunkle Dielen','platten','hdd',5,'#7d5a3f',g=>{bfl(g,'#3e2b1e');for(let j=0;j<5;j++){const h=BZ/5,o=(j*97)%BZ;for(const x of[o,o-BZ]){const s=bseed;stein(g,x+2,j*h+2,BZ-4,h-4,'#7b563b',3,.18);bseed=s}br();linie(g,'#674630',2,[0,j*h+h*.45],[BZ,j*h+h*.52])}}],

 erde:['Erdweg','natur','er',3,'#b07c4e',g=>{bfl(g,'#a9744a');korn(g,'#a9744a',420,5,.4);streu(7,(x,y)=>{g.fillStyle='#c79c74';g.beginPath();g.ellipse(x,y,5,4,0,0,7);g.fill()})}],
 spur:['Feldweg mit Grasnarbe','natur','er',3,'#9c8450',g=>{bfl(g,'#a9744a');korn(g,'#a9744a',420,5,.4);for(let i=0;i<260;i++){const x=M+(br()+br()+br()-1.5)*46;g.fillStyle=['#5f9e35','#74b043','#4c8a2c'][i%3];g.fillRect(x,br()*BZ,6,8)}}],
 sandw:['Sandweg','natur','sw',3,'#ecd9a0',g=>{bfl(g,'#e6cf94');korn(g,'#e6cf94',420,4,.3)}],
 kies:['Kies','natur','ks',2,'#c5beb0',g=>natur2(g,'#8d8677',['#d4cdbd','#b9b2a3','#c9bca4','#e2dccd'],11,3,.2)],
 laub:['Herbstlaub','natur','lb',3,'#cf8a4a',g=>{bw(g,()=>{});streu(70,(x,y,i)=>blatt(g,x,y,12+i%6,i*1.7,['#d9702f','#e8a33a','#b8482c','#c98a3a'][i%4]))}],
 bluetr:['Rosa Blütenblätter','natur','bl',3,'#f0bfd0',g=>{streu(110,(x,y,i)=>blatt(g,x,y,8+i%4,i*2.1,['#ffc4da','#ff9fc2','#ffe3ee'][i%3]))}],
 bluetb:['Blaue Blüten','natur','bb',3,'#8fb0dc',g=>{streu(16,(x,y,i)=>bblume(g,20+x*.82,20+y*.82,13+i%4,['#6f9cf0','#a9c6ff','#ffffff'][i%3]))}],
 wiese:['Blumenwiese','natur','bw',3,'#a6cf6a',g=>{bfl(g,'#6aaa3b');korn(g,'#6aaa3b',300,5,.35);streu(18,(x,y,i)=>bblume(g,18+x*.84,18+y*.84,10+i%4,['#fff','#ffd95e','#ff8fb3','#b49af0'][i%4],i%4===1?'#e09a2e':'#ffd95e'))}],
 moos:['Moos','natur','ms',3,'#7ea04c',g=>{bfl(g,'#6e9440');streu(80,(x,y,i)=>{g.fillStyle=['#7fa64c','#5f8536','#93b85e'][i%3];g.beginPath();g.arc(x,y,9+i%9,0,7);g.fill()})}],
 tritt:['Trittsteine','natur','ts',3,'#a9b88a',g=>{for(const[x,y,a,b,r]of[[66,58,40,30,.2],[160,86,36,30,-.4],[82,160,44,31,.1],[180,184,28,24,.5]]){g.fillStyle='#6f706c';g.beginPath();g.ellipse(x,y+4,a,b,r,0,7);g.fill();g.fillStyle='#b5b3ab';g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill();g.fillStyle='#c8c6be';g.beginPath();g.ellipse(x-4,y-5,a*.7,b*.55,r,0,7);g.fill()}}],
 schnee:['Schnee','natur','sn',3,'#f4f9fd',g=>{bfl(g,'#eef6fb');korn(g,'#dceaf4',200,5,.4);streu(8,(x,y)=>bstern(g,x,y,6,'#fff',4,.3))}],
 rasen:['Gemähter Rasen','natur','ra',0,'#8fd45a',g=>{bfl(g,'#69ab3a');g.fillStyle='#7cbd49';g.fillRect(0,0,M,BZ);korn(g,'#69ab3a',260,4,.25)}],
 beet:['Beeterde','natur','be',4,'#7a5236',g=>{bfl(g,'#6d4529');for(let i=0;i<4;i++){g.fillStyle='#7f5434';g.beginPath();g.roundRect(0,i*56+8,BZ,30,0);g.fill()}korn(g,'#6d4529',260,5,.4)}],

 candy:['Candy-Karo','stil','cd',2,'#ffd0e0',g=>{raster2(g,'#fff',['#ffc4dc','#fff1f7'],2,8,5);for(const[x,y]of[[56,56],[168,168]])bstern(g,x,y,18,'#ff8fbb',5,.5)}],
 herzen:['Herzchenweg','stil','hz',2,'#ffb3c8',g=>{raster2(g,'#e89ab4','#ffd9e4',1,10,8);bherz(g,M,M,54,'#ff7fa8')}],
 pilzw:['Pilzpfad','stil','pp',3,'#c98a5e',g=>{bfl(g,'#9c7446');korn(g,'#9c7446',300,5,.35);for(const[x,y,r]of[[66,70,36],[160,150,42],[170,54,22],[56,170,24]]){g.fillStyle='#d9533f';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#fff3da';for(const[u,v]of[[-.4,-.3],[.35,-.4],[.1,.35],[-.45,.4],[.5,.2]]){g.beginPath();g.arc(x+u*r,y+v*r,r*.16,0,7);g.fill()}}}],
 galaxie:['Sternenboden','stil','gx',0,'#4b3f96',g=>{const v=g.createRadialGradient(M,M,10,M,M,150);bfl(g,'#2b2560');v.addColorStop(0,'#5b48a8');v.addColorStop(1,'#2b256000');g.fillStyle=v;g.fillRect(0,0,BZ,BZ);streu(26,(x,y,i)=>bstern(g,10+x*.9,10+y*.9,i%6?4:12,i%3?'#fff':'#ffe27a'))}],
 neon:['Neonraster','stil','ne',0,'#3a2a72',g=>{bfl(g,'#1c1338');for(let i=0;i<4;i++){for(const[c,w]of[['#ff3fa455',12],['#ff6fc0',4]]){linie(g,c,w,[i*56+28,0],[i*56+28,BZ])}for(const[c,w]of[['#29e0e855',12],['#7ff4f8',4]])linie(g,c,w,[0,i*56+28],[BZ,i*56+28])}}],
 zen:['Zen-Kies','stil','ze',2,'#e6e0d0',g=>{bfl(g,'#e2dccb');for(let i=0;i<8;i++){linie(g,'#bdb59f',4,...[...Array(9)].map((_,k)=>[k*28,i*28+14+Math.sin(k/8*6.283)*8]));linie(g,'#f6f2e6',3,...[...Array(9)].map((_,k)=>[k*28,i*28+20+Math.sin(k/8*6.283)*8]))}}],
 royal:['Königsteppich','stil','ry',6,'#a8324f',g=>{bfl(g,'#a5304c');bw(g,g=>{for(const[x,y]of[[0,0],[M,M]]){g.save();g.translate(x,y);g.rotate(.785);g.strokeStyle='#e0b04a';g.lineWidth=5;g.strokeRect(-34,-34,68,68);g.restore();bstern(g,x,y,18,'#e8bd55',4,.4)}})}],
 regen:['Regenbogenweg','stil','rb',2,'#ffd9a0',g=>['#ff8f9f','#ffb868','#ffe37f','#8fdb9f','#86c8f5','#b8a0f2'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*BZ/6,0,BZ/6+1,BZ)})],
 huepf:['Hüpfkästchen','stil','gw',1,'#d8d2c5',g=>{raster2(g,'#8f897c','#bdb6a8',1,8,8);g.strokeStyle='#ff8fb3';g.lineWidth=9;g.strokeRect(34,34,156,156);textB(g,String(3),110,'#6fb8e8')}],
 kreide:['Kreidebilder','stil','gw',1,'#d8d2c5',g=>{raster2(g,'#8f897c','#a9a297',1,8,8);bstern(g,64,68,26,'#ffe08a');bherz(g,160,64,22,'#ff9fc0');bblume(g,70,158,28,'#9fd6ff');linie(g,'#b9f0b0',8,[126,176],[146,140],[168,176],[190,142])}],
 dino:['Dinospuren','stil','di',3,'#c9a06b',g=>{bfl(g,'#c1935d');korn(g,'#c1935d',320,5,.35);for(const[x,y]of[[70,78],[156,160]]){g.fillStyle='#8a6237';g.beginPath();g.ellipse(x,y+12,24,20,0,0,7);g.fill();for(const a of[-.6,0,.6]){g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(0,-24,9,20,0,0,7);g.fill();g.restore()}}}],
 zahn:['Kupferplatten','stil','zp',8,'#a8703f',g=>{raster2(g,'#5a3a24','#b0713f',2,4,6);g.fillStyle='#e8b45c';for(const x of[14,98,126,210])for(const y of[14,98,126,210]){g.beginPath();g.arc(x,y,6,0,7);g.fill()}}],
 meer:['Muschelboden','stil','mu',2,'#a8dbe0',g=>{bfl(g,'#8fd0d8');bw(g,g=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=(i+(j%2)/2)*56+28,y=j*56+56;for(const[r,c]of[[30,'#5fb0bd'],[25,'#b8e6ea'],[16,'#7fc6d0'],[9,'#d8f3f5']]){g.fillStyle=c;g.beginPath();g.arc(x,y,r,Math.PI,0);g.fill()}}})}]};
BODEN.schach[5]=g=>raster2(g,'#8a857c',['#f1ede2','#4c4a50'],2,3,3);BODEN.laub[5]=g=>{streu(70,(x,y,i)=>blatt(g,x,y,12+i%6,i*1.7,['#d9702f','#e8a33a','#b8482c','#c98a3a'][i%4]))};
const BNR0={};Object.values(BODEN).forEach(q=>BNR0[q[2]]??=Object.keys(BNR0).length);const BLISTE=Object.keys(BODEN),BNR=Object.fromEntries(BLISTE.map((k,i)=>[k,i])),bKach={};
function bKachel(id){if(bKach[id])return bKach[id];const c=document.createElement('canvas');c.width=c.height=BZ;const g=c.getContext('2d',{willReadFrequently:true});bseed=BNR[id]*7919+17;g.save();BODEN[id][5](g);g.restore();return bKach[id]=c}
// Alle Muster auf einem Blatt, jedes mit 16 Pixeln nahtlosem Rand
const BSP=10,BREI=Math.ceil(BLISTE.length/10),BFELD=256;function bodenBlatt(){const c=document.createElement('canvas');c.width=BSP*BFELD;c.height=BREI*BFELD;const g=c.getContext('2d');BLISTE.forEach((id,i)=>{const k=bKachel(id),x=i%BSP*BFELD,y=Math.floor(i/BSP)*BFELD;g.save();g.beginPath();g.rect(x,y,BFELD,BFELD);g.clip();for(const a of[-1,0,1])for(const b of[-1,0,1])g.drawImage(k,x+16+a*BZ,y+16+b*BZ);g.restore()});return c}
const bPics={};function bodenBild(id,cls='mb'){const f=()=>bPics[id]=bPics[id]||(()=>{const c=document.createElement('canvas');c.width=c.height=112;const g=c.getContext('2d');g.beginPath();g.roundRect(2,2,108,108,16);g.clip();g.fillStyle='#86ca49';g.fillRect(0,0,112,112);g.drawImage(bKachel(id),0,0,112,112);return c.toDataURL()})();f.fertig=()=>bPics[id];return bildSpaeter(id,cls,f)}

// ---------- Spielstand: steht zusammen mit dem Gelände in land/x_y ----------
let bodenmap={},bodenV=0,bodenWahl='asphalt',bodenR=0,bodenE=-1,bodenKat='strasse';const BPREIS=2; // bodenE -1: Rand passend zum Muster
const bodenGueltig=b=>b&&Object.hasOwn(BODEN,b.b)?{b:b.b,...(b.r&3?{r:b.r&3}:{}),...(Number.isInteger(b.q)&&RAND[b.q]?{q:b.q}:{})}:null;
const landDoc=k=>{const g=landmap[k],b=bodenmap[k];return g||b?{...(g?{g}:{}),...(b||{})}:null};
function setBoden(x,y,b){const k=x+'_'+y;b?bodenmap[k]=b:delete bodenmap[k];bodenV++;save('land/'+k,landDoc(k))}
const bodenNeu=()=>bodenWahl?{b:bodenWahl,...(bodenR?{r:bodenR}:{}),...(bodenE>=0?{q:bodenE}:{})}:null,bodenGleich=(x,y)=>JSON.stringify(bodenmap[x+'_'+y]||null)===JSON.stringify(bodenNeu());
function malen(p,x,y){if(ground(x,y)==='water')return say('Bemalen könnt ihr nur Land.',1200);if(bodenGleich(x,y))return;if(bodenWahl){if(coins()<BPREIS)return say('Dafür habt ihr noch nicht genug Perlen.');const s=stats[p];s.spent.coin=(s.spent.coin||0)+BPREIS;bump(p,'build',1);savePlayer(p)}else if(!bodenmap[x+'_'+y])return;setBoden(x,y,bodenNeu())}
// Nachbarn gleicher Gruppe als Bits: N O S W NO SO SW NW
const BNACH=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
const BRANG={strasse:0,natur:1,gehweg:3,pflaster:2,platten:2,stil:2},bRang=B=>BRANG[B[1]]*1000+BNR0[B[2]];
function bodenDaten(D,W0,Q){for(let y=Q.y0;y<Q.y1;y++)for(let x=0;x<Q.x1;x++){const o=(y*W0+x)*4,b=bodenmap[x+'_'+y];if(!b){D[o]=0;continue}const B=BODEN[b.b],e=b.q??B[3];let m=0,frei=0;BNACH.forEach(([u,v],i)=>{const n=bodenmap[(x+u)+'_'+(y+v)];if(!n){frei|=1<<i;return}const N=BODEN[n.b];if(N[2]===B[2]?(n.q??N[3])===e||(n.q??N[3])>e:bRang(N)>bRang(B))m|=1<<i});
 let r=0;[[0,1,4],[1,2,5],[2,3,6],[3,0,7]].forEach((l,i)=>{if(l.every(q=>frei&1<<q))r|=1<<i;if(frei&1<<i)r|=16<<i});D[o]=BNR[b.b]+1;D[o+1]=(b.r||0)|e<<2;D[o+2]=m;D[o+3]=r}}
function bodenKarten(p){const R=[[-1,'Passend'],...RAND.map((r,i)=>[i,r[0]])];return[unter(Object.entries(BKAT),bodenKat,k=>bodenKat=k,el('button',{className:'auf'+(randAuf?' p1':''),onclick(){randAuf=!randAuf;drawPanel()}},'Rand: '+R.find(q=>q[0]===bodenE)[1]+(randAuf?' ▴':' ▾')),hilfeKnopf()),
 randAuf?el('div',{className:'reihe hilfe'},R.map(([i,n])=>el('button',{className:i===bodenE?'p1':'',onclick(){bodenE=i;randAuf=false;drawPanel()}},n))):'',
 hilfe(BPREIS+' Perlen pro Feld. Gleiche Muster wachsen zusammen und bekommen runde Ecken. Beim Malen dreht R das Muster, und ihr könnt mit gedrückter Maustaste ziehen. Möbel, Laternen und Autos stehen einfach darauf.'),
 el('div',{className:'lex bauteile'},el('button',{className:'karte',onclick(){bodenWahl=null;pick(p,BTOOL());closePanel()}},el('span',{className:'gross2'},'🧽'),el('b',{},'Boden entfernen'),el('small',{},'Zurück zum Gras')),...BLISTE.filter(k=>BODEN[k][1]===bodenKat).map(k=>el('button',{className:'karte',onclick(){bodenWahl=k;pick(p,BTOOL());closePanel()}},bodenBild(k),el('b',{},BODEN[k][0]))))]}
const BTOOL=()=>TOOLS.findIndex(t=>t.k==='boden');
// so viele bemalte Felder zählen für die Inselstufe
const bodenZahl=w=>{let n=0;for(const k in bodenmap)if(weltY(+k.slice(k.indexOf('_')+1))===w)n++;return n};
