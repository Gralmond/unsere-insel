// Formt die Steine der Wege: einzelne, abgerundete Steine, die am Wegrand weich auslaufen.
const zuf=(x,y,n)=>{const v=Math.sin(x*127.1+y*311.7+n*74.7)*43758.5453;return v-Math.floor(v)};
const FORM={v:{n:3,h:.05,f:.02},z:{h:.04,f:.013},p:{h:.045,f:.022},h:{h:.05,f:.014},t:{n:2,h:.06,f:0},k:{n:3,h:.022,f:0}};
// Zellen, deren Mitte im Feld x,y liegt: Mitte und Umriss
function zellen(art,x,y){const F=FORM[art],l=[];
 if(art==='z'){for(let j=0;j<5;j++){const v=((y*5+j)%2)*.5;for(let i=0;i<3;i++)l.push(eck(x+(i+v)/3+(v?0:1/6),y+(j+.5)/5,1/3,1/5))}return l}
 if(art==='p'){for(let j=0;j<2;j++)for(let i=0;i<2;i++){const g=zuf(x,y,j)<.4;if(g){if(!i)l.push(eck(x+.5,y+.25+j*.5,1,.5))}else l.push(eck(x+.25+i*.5,y+.25+j*.5,.5,.5))}return l}
 if(art==='h'){for(let j=0;j<4;j++)l.push(eck(x+.5,y+(j+.5)/4,1,1/4));return l}
 if(art==='t'||art==='k'){for(let j=0;j<F.n;j++)for(let i=0;i<F.n;i++){const a=x*F.n+i,b=y*F.n+j;if(art==='k'&&zuf(a,b,1)>.4)continue;const cx=(a+.5+(zuf(a,b,2)-.5)*(art==='t'?.22:.8))/F.n,cy=(b+.5+(zuf(a,b,3)-.5)*(art==='t'?.22:.8))/F.n,r=art==='t'?.19+zuf(a,b,4)*.035:.028+zuf(a,b,4)*.03,q=zuf(a,b,5)*3,p=[];for(let k=0;k<9;k++){const w=k/9*6.283,s=r*(.93+zuf(a+k,b,6)*.14),u=Math.cos(w)*s*1.12,v=Math.sin(w)*s*.92;p.push([cx+u*Math.cos(q)-v*Math.sin(q),cy+u*Math.sin(q)+v*Math.cos(q)])}l.push({c:[cx,cy],p})}return l}
 const n=F.n,P=(a,b)=>[(a+.5+(zuf(a,b,7)-.5)*.62)/n,(b+.5+(zuf(a,b,8)-.5)*.62)/n];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=x*n+i,b=y*n+j,c=P(a,b);let p=[[c[0]-1,c[1]-1],[c[0]+1,c[1]-1],[c[0]+1,c[1]+1],[c[0]-1,c[1]+1]];
  for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){if(!u&&!v)continue;const q=P(a+u,b+v),nx=q[0]-c[0],ny=q[1]-c[1],L=Math.hypot(nx,ny);p=schnitt(p,nx/L,ny/L,((q[0]*q[0]+q[1]*q[1])-(c[0]*c[0]+c[1]*c[1]))/2/L-F.f)}
  if(p.length>2)l.push({c,p})}return l}
const eck=(x,y,w,h)=>({c:[x,y],p:[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]].map(([a,b])=>[x+a*(w/2-.016),y+b*(h/2-.016)]),r:1});
function schnitt(p,nx,ny,d){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],s=a[0]*nx+a[1]*ny-d,t=b[0]*nx+b[1]*ny-d;if(s<=0)o.push(a);if(s<0!==t<0&&s!==t){const u=s/(s-t);o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}}return o}
const rund=(p,n,s=.25)=>{for(let k=0;k<n;k++)p=p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return[[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s],[a[0]+(b[0]-a[0])*(1-s),a[1]+(b[1]-a[1])*(1-s)]]});return p};
// env: art(x,y) Wegart am Feld, s(x,z) Nähe zur Wegmitte (.5 am Rand), y(x,z) Höhe; felder: Liste der Felder
export function wegSteine(THREE,WART,env,felder,rand=.57){const pos=[],nor=[],col=[],idx=[],C=new THREE.Color();
 for(const[x,y]of felder){const k=env.art(x,y);if(!k)continue;const A=WART[k],F=FORM[A.f],gut=q=>env.s(q[0],q[1])>rand&&env.art(Math.floor(q[0]),Math.floor(q[1]))===k;
  for(const z of zellen(A.f,x,y)){const c=z.c;if(!gut(c))continue;let zu=0;
   let p=z.p.map(q=>{if(gut(q))return q;zu++;let a=0,b=1;for(let i=0;i<6;i++){const m=(a+b)/2;gut([c[0]+(q[0]-c[0])*m,c[1]+(q[1]-c[1])*m])?a=m:b=m}return[c[0]+(q[0]-c[0])*a,c[1]+(q[1]-c[1])*a]});
   let fl=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];fl+=a[0]*b[1]-b[0]*a[1]}if(Math.abs(fl)/2<(A.f==='k'?.0008:.011))continue;
   p=A.f==='t'||A.f==='k'?rund(p,1):rund(p,2,z.r?.17:.24);const mx=p.reduce((a,q)=>a+q[0],0)/p.length,my=p.reduce((a,q)=>a+q[1],0)/p.length;
   const h0=env.y(mx,my),h=F.h*(.85+zuf(mx,my,9)*.3),n=p.length,B=pos.length/3,f=.93+zuf(mx,my,10)*.14;C.set(A.c[Math.floor(zuf(mx,my,11)*A.c.length)]);const kipp=A.f==='h'?0:.02;
   const kx=(zuf(mx,my,12)-.5)*kipp,ky=(zuf(mx,my,13)-.5)*kipp;
   // drei Ringe: Fuß, Kante, Oberseite
   for(const[r,yy,ny,hell]of[[0,-.03,.15,.62],[.004,h*.62,.55,.9],[.024,h,.96,1]])for(const q of p){const dx=q[0]-mx,dy=q[1]-my,L=Math.hypot(dx,dy)||1,s=Math.max(.3,1-r/L),X=mx+dx*s,Y=my+dy*s,w=Math.sqrt(1-ny*ny);pos.push(X,h0+yy+(r?dx*kx+dy*ky:0),Y);nor.push(dx/L*w,ny,dy/L*w);col.push(C.r*f*hell,C.g*f*hell,C.b*f*hell)}
   pos.push(mx,h0+h,my);nor.push(0,1,0);col.push(C.r*f*1.03,C.g*f*1.03,C.b*f*1.03);
   for(let i=0;i<n;i++){const j=(i+1)%n;for(const r of[0,1]){const a=B+r*n+i,b=B+r*n+j,c2=a+n,d=b+n;idx.push(a,c2,b,b,c2,d)}idx.push(B+2*n+i,B+3*n,B+2*n+j)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);
 // Umlaufsinn der Umrisse ist nicht überall gleich, deshalb je Dreieck nach oben oder außen drehen
 const I=g.index.array,P=pos,N=nor;for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3],ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];if((uy*vz-uz*vy)*(N[a]+N[b]+N[c])+(uz*vx-ux*vz)*(N[a+1]+N[b+1]+N[c+1])+(ux*vy-uy*vx)*(N[a+2]+N[b+2]+N[c+2])<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}
 return g}
