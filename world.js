// 3D-Darstellung der Insel. Spielregeln und Speichern stehen in index.html.
// 1 Feld = 1 Einheit, x nach rechts, z nach vorn (Süden).
import * as THREE from 'three';

const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=c=>new THREE.Color(c);
const smooth=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

// Die Welt wölbt sich in der Ferne sanft weg
const bend={uFocus:{value:11},uBend:{value:.017}};
const CURVED=THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;',
 'float bd=max(0.,-mvPosition.z-uFocus);mvPosition.y-=uBend*bd*bd;gl_Position = projectionMatrix * mvPosition;');
function curved(m,extra){m.onBeforeCompile=s=>{Object.assign(s.uniforms,bend);
  s.vertexShader='uniform float uFocus,uBend;\n'+s.vertexShader.replace('#include <project_vertex>',CURVED);extra&&extra(s)};
 if(extra)m.customProgramCacheKey=()=>'x'+m.id;return m}

// ---------- Grafikstufen: Pixelbudget und Menge an Gräsern ----------
const LEVELS=[{n:'Sehr niedrig',px:.4e6,gras:.35},{n:'Niedrig',px:.8e6,gras:.6},{n:'Mittel',px:1.5e6,gras:1},{n:'Hoch',px:3.6e6,gras:1}];
let choice='auto',level=2;
try{choice=localStorage.getItem('insel-grafik')||'auto';level=choice==='auto'?+(localStorage.getItem('insel-stufe')??2):+choice}catch(e){}
if(!LEVELS[level])level=2;
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:level>1,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false; // Schatten nur neu rechnen, wenn sich etwas ändert
renderer.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#bfe6f5',24,60);
const camera=new THREE.PerspectiveCamera(36,1,.5,140);
scene.add(new THREE.HemisphereLight('#e4f4ff','#8fae62',1.75));
const sun=new THREE.DirectionalLight('#fff0d0',2.5);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=4;sun.shadow.normalBias=.03;sun.shadow.bias=-.0004;
Object.assign(sun.shadow.camera,{left:-17,right:17,top:15,bottom:-15,near:1,far:50});
sun.position.set(W/2-9,17,H/2+6);sun.target.position.set(W/2,0,H/2);scene.add(sun,sun.target);

// ---------- Gelände: weiche Masken aus dem Feldraster ----------
const N=8,GW=W*N,GH=H*N;
function mask(fn,rad,times){
 let a=new Float32Array(GW*GH);
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)a[j*GW+i]=fn(Math.floor(i/N),Math.floor(j/N))?1:0;
 const pass=(src,dx,dy)=>{const o=new Float32Array(GW*GH);
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){let s=0;
   for(let r=-rad;r<=rad;r++)s+=src[Math.min(GH-1,Math.max(0,j+dy*r))*GW+Math.min(GW-1,Math.max(0,i+dx*r))];
   o[j*GW+i]=s/(2*rad+1)}return o};
 for(let n=0;n<times;n++)a=pass(pass(a,1,0),0,1);return a}
const Lm=mask((x,y)=>ground(x,y)!=='water',4,2);      // Land
const Sm=mask((x,y)=>!land(x,y)||ground(x,y)==='sand',4,2); // Strand und Meer
const sample=(m,x,z)=>{const u=Math.min(GW-1.001,Math.max(0,x*N-.5)),v=Math.min(GH-1.001,Math.max(0,z*N-.5)),
 i=u|0,j=v|0,a=u-i,b=v-j,k=j*GW+i;return(m[k]*(1-a)+m[k+1]*a)*(1-b)+(m[k+GW]*(1-a)+m[k+GW+1]*a)*b};
const WATER=-.42;
function heightAt(x,z){const l=sample(Lm,x,z),s=smooth(.25,.7,sample(Sm,x,z));
 const bank=-1.2+1.2*smooth(.4,.54,l),beach=-1.1+1.0*smooth(.05,.95,l);
 return bank*(1-s)+beach*s}
const bridgeY=x=>.1+.22*Math.sin(Math.PI*Math.min(1,Math.max(0,(x-BRIDGE.x0)/(BRIDGE.x1-BRIDGE.x0))));
const floorAt=(x,z)=>onBridge(x,z)?bridgeY(x):Math.max(heightAt(x,z),WATER-.1);

const tex=(data,w,h)=>{const t=new THREE.DataTexture(data,w,h,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t};
const fd=new Uint8Array(GW*GH*4);
for(let i=0;i<GW*GH;i++){fd[i*4]=Lm[i]*255;fd[i*4+1]=Sm[i]*255;
 // vorberechnet: unregelmäßige Kanten (blau) und großflächige Farbschwankung (alpha)
 const x=(i%GW+.5)/N,z=((i/GW|0)+.5)/N;fd[i*4+2]=127+60*(Math.sin(x*3.1+Math.sin(z*2.3)*1.7)*Math.sin(z*3.7+x)+(R()-.5)*.8);
 fd[i*4+3]=127+127*Math.sin(x*.7+Math.sin(z*.5)*2)*Math.sin(z*.6)}
const fieldTex=tex(fd,GW,GH);
const pathData=new Uint8Array(W*H*4),pathTex=tex(pathData,W,H);

function grassTexture(){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 g.fillStyle='#e2e2e2';g.fillRect(0,0,512,512);
 for(let i=0;i<620;i++){const x=R()*512,y=R()*512,s=7+R()*11,a=R()*6.3,l=R()<.5?'255,255,255':'170,185,170';
  g.fillStyle=`rgba(${l},${.18+R()*.3})`;
  for(const ox of[0,512,-512])for(const oy of[0,512,-512]){g.beginPath();
   for(let k=0;k<3;k++){const q=a+k*2.09;g.lineTo(x+ox+Math.cos(q)*s,y+oy+Math.sin(q)*s)}g.fill()}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=2;return t}

{const geo=new THREE.PlaneGeometry(W,H,W*5,H*5);geo.rotateX(-Math.PI/2);geo.translate(W/2,0,H/2);
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,heightAt(p.getX(i),p.getZ(i)));
 geo.computeVertexNormals();
 const m=curved(new THREE.MeshLambertMaterial(),s=>{
  Object.assign(s.uniforms,{tField:{value:fieldTex},tPath:{value:pathTex},tGrass:{value:grassTexture()},uSize:{value:new THREE.Vector2(W,H)}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vW;uniform sampler2D tField,tPath,tGrass;uniform vec2 uSize;`)
  .replace('#include <color_fragment>',`
   vec2 uv=vW.xz/uSize;vec4 f=texture2D(tField,uv);
   float d=texture2D(tGrass,vW.xz/3.2).g,d2=d;
   float wob=(f.b-.5)*.12;
   vec3 grass=mix(vec3(.15,.42,.075),vec3(.235,.56,.10),smoothstep(.72,1.,d));
   grass*=.86+.14*f.a;
   vec3 sand=vec3(.86,.70,.42)*(.86+.16*d2);
   sand=mix(sand*.72,sand,smoothstep(-.42,-.22,vW.y));
   vec3 dirt=mix(vec3(.50,.21,.07),vec3(.80,.40,.15),smoothstep(-.6,-.1,vW.y));
   float isSand=smoothstep(.47,.5,f.g+wob);
   float top=smoothstep(-.17,-.14,vW.y+wob*.25);
   vec3 col=mix(mix(dirt,grass,top),sand,isSand);
   float pm=texture2D(tPath,uv).r+wob*.9;
   vec3 way=mix(vec3(.62,.41,.20),vec3(.74,.53,.29),d2);
   col=mix(col,way*.72,smoothstep(.36,.39,pm));col=mix(col,way,smoothstep(.41,.46,pm));
   diffuseColor.rgb=col;`)});
 const t=new THREE.Mesh(geo,m);t.receiveShadow=true;t.castShadow=true;t.frustumCulled=false;scene.add(t)}

// ---------- Wasser ----------
// kachelbares Rauschen, einmal vorberechnet (8 Zellen je Kachel)
const noiseTex=(()=>{const S=256,Q=32,g=[...Array(Q*Q)].map(R),d=new Uint8Array(S*S*4);
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=i*Q/S,v=j*Q/S,a=u|0,b=v|0,f=smooth(0,1,u-a),h=smooth(0,1,v-b),q=(x,y)=>g[(y%Q)*Q+x%Q];
  d[(j*S+i)*4]=((q(a,b)*(1-f)+q(a+1,b)*f)*(1-h)+(q(a,b+1)*(1-f)+q(a+1,b+1)*f)*h)*255}
 const t=tex(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t})();
const time={value:0};
{const geo=new THREE.PlaneGeometry(150,120,50,60);geo.rotateX(-Math.PI/2);geo.translate(W/2,WATER,H/2);
 const m=new THREE.ShaderMaterial({transparent:true,uniforms:{...bend,tNoise:{value:noiseTex},tField:{value:fieldTex},uTime:time,uSize:{value:new THREE.Vector2(W,H)},uHaze:{value:C('#bfe6f5')}},
 vertexShader:`uniform float uFocus,uBend;varying vec3 vW;varying float vD;void main(){vW=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);vD=-mvPosition.z;
  float bd=max(0.,-mvPosition.z-uFocus);mvPosition.y-=uBend*bd*bd;gl_Position=projectionMatrix*mvPosition;}`,
 fragmentShader:`uniform sampler2D tField;uniform float uTime;uniform vec2 uSize;uniform vec3 uHaze;varying vec3 vW;varying float vD;
  uniform sampler2D tNoise;float n(vec2 p){return texture2D(tNoise,p/32.).r;}
  void main(){vec2 p=vW.xz;vec4 f=texture2D(tField,p/uSize);
   bool inside=p.x>0.&&p.y>0.&&p.x<uSize.x&&p.y<uSize.y;if(!inside)f=vec4(0.,1.,0.,1.);
   float sea=smoothstep(.3,.75,f.g);
   float wv=n(p*1.1+vec2(uTime*.18,uTime*.32))+.5*n(p*2.7-vec2(uTime*.25,uTime*.1));
   vec3 river=mix(vec3(.035,.17,.30),vec3(.10,.34,.46),smoothstep(.02,.5,f.r)+(wv-.75)*.3);
   vec3 ocean=mix(vec3(.04,.36,.52),vec3(.20,.66,.68),smoothstep(0.,.4,f.r)+(wv-.75)*.22);
   vec3 c=mix(river,ocean,sea);
   // helle Glanzlichter
   float g=n(vec2(p.x*2.,p.y*7.)+vec2(uTime*.35,uTime*.6));c+=smoothstep(.83,.9,g)*vec3(.35,.42,.45);
   // Schaumkante, am Meer mit sanften Wellen
   float e=f.r+(wv-.75)*.07;float edge=mix(.45,.40+.05*sin(uTime*.9+p.x*.25),sea);
   float foam=smoothstep(edge-.05,edge,e)*mix(.45,.75,sea)+sea*smoothstep(.02,0.,abs(e-(.10+.2*fract(uTime*.08))))*.35*(1.-fract(uTime*.08));
   c=mix(c,vec3(.88,.97,1.),clamp(foam,0.,1.));
   c=mix(c,uHaze,smoothstep(24.,60.,vD));
   gl_FragColor=vec4(c,mix(.93,.80,smoothstep(.2,.45,f.r)));
   #include <colorspace_fragment>
  }`});
 const w=new THREE.Mesh(geo,m);w.frustumCulled=false;w.renderOrder=1;scene.add(w)}

// ---------- Himmel ----------
const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthWrite:false,depthFunc:THREE.LessEqualDepth,uniforms:{tNoise:{value:noiseTex},uTime:time,uA:{value:1.7},uX:{value:0},uH:{value:.75}},
 vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 vU;uniform float uTime,uA,uX,uH;
  uniform sampler2D tNoise;float n(vec2 p){return texture2D(tNoise,p/32.).r;}
  void main(){if(vU.y<uH-.12){gl_FragColor=vec4(.75,.90,.96,1.);return;}float y=clamp((vU.y-uH)/.3,0.,1.);vec3 c=mix(vec3(.52,.80,.93),vec3(.13,.42,.86),y);
   vec2 p=vec2(vU.x*uA*3.+uX+uTime*.012,vU.y*11.);float q=n(p)*.6+n(p*2.3)*.28+n(p*5.)*.12;
   c=mix(c,vec3(1.),smoothstep(.52,.68,q)*.9);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}));
sky.frustumCulled=false;sky.renderOrder=10;scene.add(sky);

// ---------- Modelle: Teile mit Farbe zu einem Netz verbinden ----------
function build(parts){
 const P=[],Nn=[],K=[];
 for(let{g,c,at=[0,0,0],rot=[0,0,0],s=[1,1,1],shade}of parts){
  if(typeof s==='number')s=[s,s,s];
  g=g.index?g.toNonIndexed():g.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),V(...s)));
  const p=g.attributes.position,n=g.attributes.normal,col=C(c);
  for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));Nn.push(n.getX(i),n.getY(i),n.getZ(i));
   const f=shade?shade(p.getX(i),p.getY(i),p.getZ(i)):1;K.push(col.r*f,col.g*f,col.b*f)}}
 const o=new THREE.BufferGeometry();
 o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));o.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return o}
const ball=(d=12)=>new THREE.SphereGeometry(1,d+4,d),cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
function box(w,h,d,r=.04){r=Math.min(r,w/2.01,h/2.01,d/2.01);const s=new THREE.Shape(),x=w/2-r,y=h/2-r;
 s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:3});
 g.translate(0,0,-(d-2*r)/2);return g}
function leafGeo(){ // kleines spitzes, gewölbtes Blatt
 const g=new THREE.BufferGeometry(),a=[0,-.5,0],l=[-.34,-.08,-.1],r=[.34,-.08,-.1],m=[0,0,.07],t=[0,.62,-.16];
 g.setAttribute('position',new THREE.Float32BufferAttribute([a,r,m,a,m,l,m,r,t,m,t,l].flat(),3));g.computeVertexNormals();return g}
// Laub: dunkler Kern plus viele Blätter, deren Licht wie auf einer Kugel fällt
function foliage(balls,count,size,dark,light){
 const parts=balls.map(([x,y,z,r])=>({g:ball(7),c:dark,at:[x,y,z],s:[r*.93,r*.9,r*.93]}));
 const geo=build(parts),P=[...geo.attributes.position.array],Nn=[...geo.attributes.normal.array],K=[...geo.attributes.color.array];
 const lg=leafGeo(),lp=lg.attributes.position,ln=lg.attributes.normal,a=C(dark),b=C(light);
 const lo=Math.min(...balls.map(q=>q[1]-q[3])),hi=Math.max(...balls.map(q=>q[1]+q[3]));
 let area=balls.reduce((s,q)=>s+q[3]**2,0);
 balls.forEach(([x,y,z,r],bi)=>{const n=Math.round(count*r*r/area);
  for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,ph=i*2.39996+R()*.4,q=Math.sqrt(1-u*u),d=V(q*Math.cos(ph),u,q*Math.sin(ph)),pos=V(x,y,z).addScaledVector(d,r*.97);
   if(balls.some((o,oi)=>oi!==bi&&pos.distanceTo(V(o[0],o[1],o[2]))<o[3]*.9))continue;
   const down=V(0,-1,0).addScaledVector(d,d.y).add(V(R()-.5,R()-.5,R()-.5).multiplyScalar(.7));down.addScaledVector(d,-down.dot(d)).normalize();
   const side=down.clone().cross(d).normalize(),mt=new THREE.Matrix4().makeBasis(side,down,d);
   const s=size*(.8+R()*.45),tone=Math.min(1,Math.max(0,((pos.y-lo)/(hi-lo))*.85+R()*.35-.1)),col=a.clone().lerp(b,tone);
   for(let k=0;k<lp.count;k++){const v=V(lp.getX(k),lp.getY(k),lp.getZ(k)).multiplyScalar(s).applyMatrix4(mt).add(pos).addScaledVector(d,.02);
    const nn=V(ln.getX(k),ln.getY(k),ln.getZ(k)).applyMatrix4(mt).multiplyScalar(.55).add(d).normalize();
    P.push(v.x,v.y,v.z);Nn.push(nn.x,nn.y,nn.z);K.push(col.r,col.g,col.b)}}});
 geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return geo}
function join(...gs){const o=new THREE.BufferGeometry();for(const k of['position','normal','color']){const a=[];for(const g of gs)for(const v of g.attributes[k].array)a.push(v);o.setAttribute(k,new THREE.Float32BufferAttribute(a,3))}return o}
function trunk(r,h,toes){const g=new THREE.CylinderGeometry(r*.82,r,h,20,6,true);g.translate(0,h/2,0);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),f=Math.pow(Math.max(0,1-y/(h*.42)),2.2),k=1+f*(.45+1.0*Math.pow(.5+.5*Math.cos(a*toes),2));p.setX(i,x*k);p.setZ(i,z*k)}
 g.computeVertexNormals();return g}
const bark=(x,y,z)=>.82+.18*Math.sin(Math.atan2(z,x)*9+y*3)*.5+Math.min(.18,y*.2);

const G={};
const crown=[[0,1.95,0,.62],[-.5,1.55,.1,.52],[.5,1.55,.08,.52],[0,1.5,.45,.5],[0,1.55,-.45,.52],[.05,2.35,0,.42]];
const treeBase=build([{g:trunk(.2,1.35,5),c:'#c07a35',shade:bark}]);
G.tree=join(treeBase,foliage(crown,330,.31,'#1f6a35','#5cb446'));
const orange=(x,y,z,s=.15)=>[{g:ball(7),c:'#ff8a1c',at:[x,y,z],s:[s,s*.93,s]},{g:ball(3),c:'#3f8f3a',at:[x+.03,y+s*.98,z],s:[.07,.018,.04],rot:[0,.5,.3]}];
G.fruit=join(G.tree,build([orange(0,1.95,.68),orange(-.52,1.42,.56),orange(.52,1.45,.56),orange(.1,1.8,-.72),orange(-.6,1.8,-.4)].flat()));
G.bush=join(foliage([[0,.34,0,.4],[-.24,.26,.08,.28],[.25,.27,.06,.29],[0,.24,.24,.27]],120,.235,'#1d6338','#4fae4a'),build([orange(-.2,.45,.33,.085),orange(.16,.36,.45,.085),orange(.33,.5,.14,.085),orange(-.02,.7,.18,.085)].flat()));
{const rk=(r,s,x,y,z,c)=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),k=1+.1*Math.sin(v.x*3+r)+.09*Math.sin(v.y*4+r*2)+.07*Math.sin(v.z*5+r);p.setXYZ(i,v.x*k,v.y*k,v.z*k)}g.computeVertexNormals();return{g,c,at:[x,y,z],s,shade:(a,b)=>.72+.5*Math.min(.7,b)}};
 G.rock=build([rk(1,[.42,.36,.37],0,.24,0,'#a9b0b8'),rk(3,[.2,.16,.19],.32,.1,.2,'#98a0aa'),rk(5,[.12,.09,.12],-.34,.06,.24,'#b5bbc2')])}
G.stump_tree=build([{g:trunk(.2,.26,5),c:'#b06c2e',shade:bark},{g:cyl(.165,.165,.02,24),c:'#f0cf95',at:[0,.265,0]},{g:cyl(.09,.09,.022,20),c:'#dcae6c',at:[0,.267,0]}]);
G.stump_rock=build([[-.15,.1,.09],[.13,-.06,.07],[.05,.2,.05]].map(([x,z,r])=>({g:ball(8),c:'#a3abb4',at:[x,r*.5,z],s:[r,r*.7,r]})));
G.stump_bush=foliage([[0,.1,0,.2]],50,.15,'#2f7a3c','#63b552');
{const w='#d9a866',w2='#c48f4f',ps=[];for(const x of[-.34,0,.34]){ps.push({g:box(.13,.56,.09,.035),c:w,at:[x,.28,0]},{g:new THREE.ConeGeometry(.088,.12,4),c:w,at:[x,.6,0],rot:[0,Math.PI/4,0]})}
 for(const y of[.2,.42])ps.push({g:box(1.02,.085,.05,.02),c:w2,at:[0,y,-.05]});G.fence=build(ps)}
{const w='#c88a4e',d='#54616b',ps=[];for(const z of[-.02,.12,.26])ps.push({g:box(.9,.05,.12,.02),c:w,at:[0,.32,z]});
 for(const y of[.5,.66])ps.push({g:box(.9,.12,.05,.02),c:w,at:[0,y,-.14],rot:[-.15,0,0]});
 for(const x of[-.36,.36])ps.push({g:box(.06,.32,.4,.02),c:d,at:[x,.16,.1]},{g:box(.06,.5,.05,.02),c:d,at:[x,.52,-.17],rot:[-.15,0,0]});G.bench=build(ps)}
G.lamp=build([{g:cyl(.14,.18,.1,18),c:'#4d5a63',at:[0,.05,0]},{g:cyl(.04,.055,1.15,12),c:'#4d5a63',at:[0,.65,0]},{g:cyl(.15,.1,.07,18),c:'#4d5a63',at:[0,1.22,0]},{g:new THREE.ConeGeometry(.24,.17,20),c:'#3d8a72',at:[0,1.62,0]},{g:ball(8),c:'#e8b84a',at:[0,1.72,0],s:.045}]);
G.glow=build([{g:ball(14),c:'#fff0b0',at:[0,1.4,0],s:[.15,.17,.15]}]);
{const ps=[],cols=['#ff6f93','#ffcf3a','#ffffff','#f98b4a','#b68cf0'];
 [[-.25,-.16],[.22,-.22],[0,.05],[-.24,.26],[.27,.22]].forEach(([x,z],i)=>{const h=.3+.07*(i%3);
  ps.push({g:cyl(.014,.02,h,6),c:'#4d9c3c',at:[x,h/2,z]});for(const a of[0,2.1,4.2])ps.push({g:ball(6),c:'#4aa03e',at:[x+Math.cos(a+i)*.08,.07,z+Math.sin(a+i)*.08],s:[.1,.025,.045],rot:[0,-(a+i),.5]});
  for(let k=0;k<6;k++){const a=k*Math.PI/3;ps.push({g:ball(6),c:cols[i],at:[x+Math.cos(a)*.075,h+.01+Math.sin(a)*.045,z+.03+Math.sin(a)*.05],s:[.055,.045,.045]})}
  ps.push({g:ball(6),c:i===1?'#d9842b':'#ffd75a',at:[x,h+.03,z+.065],s:.042})});G.flower=build(ps)}
function fieldGeo(s){const ps=[{g:box(.96,.1,.96,.045),c:'#7a4a28',at:[0,.02,0]}];
 for(const x of[-.3,0,.3])ps.push({g:ball(10),c:'#8d5831',at:[x,.06,0],s:[.12,.08,.44]});
 for(const x of[-.3,0,.3])for(const z of[-.27,.02,.31]){const h=.07+s*.075;
  for(const a of[0,1.26,2.5,3.8,5])ps.push({g:ball(6),c:a>2?'#4fae3f':'#66c24c',at:[x+Math.cos(a)*h*.35,.12+h*.8,z+Math.sin(a)*h*.35],s:[.022+s*.006,h,.03+s*.006],rot:[Math.sin(a)*.6,0,-Math.cos(a)*.6]});
  if(s===3)ps.push({g:ball(8),c:'#ff8a2a',at:[x,.14,z],s:[.065,.07,.065]})}return build(ps)}
for(let i=0;i<4;i++)G['field'+i]=fieldGeo(i);
const ROOFS=['#d9574a','#3f7fc4','#e59a2f','#8a63b8','#3d9a7a'];
ROOFS.forEach((roof,ri)=>{ // Häuschen auf 2x2 Feldern, Mitte im Ursprung
 const ps=[{g:box(1.66,.16,1.42,.05),c:'#a9a29a',at:[0,.08,0]},{g:box(1.54,1.08,1.3,.07),c:'#fbeed0',at:[0,.64,0]}];
 const tri=new THREE.Shape();tri.moveTo(-.76,0);tri.lineTo(.76,0);tri.lineTo(0,.78);tri.closePath();
 const ga=new THREE.ExtrudeGeometry(tri,{depth:1.28,bevelEnabled:false});ga.translate(0,0,-.64);ps.push({g:ga,c:'#fbeed0',at:[0,1.13,0]});
 const ang=Math.atan2(.78,.76);
 for(const sd of[-1,1])for(let k=0;k<5;k++){const f=(k+.5)/5.2; // Schindelreihen
  ps.push({g:box(.3,.09,1.66,.04),c:roof,at:[sd*(.93-.93*f),1.0+.96*f+.03,0],rot:[0,0,-sd*(ang-.12)],shade:()=>k%2?1:.9})}
 ps.push({g:box(.16,.12,1.72,.05),c:roof,at:[0,1.99,0],shade:()=>.8});
 ps.push({g:box(.24,.55,.24,.03),c:'#b5694a',at:[.46,1.82,-.32]},{g:box(.3,.08,.3,.03),c:'#8d8f94',at:[.46,2.1,-.32]});
 const z=.66;
 ps.push({g:box(.5,.82,.08,.05),c:'#fffaf0',at:[0,.55,z]},{g:box(.4,.74,.09,.05),c:'#9c6236',at:[0,.53,z+.02]},{g:ball(8),c:'#f3c84b',at:[.13,.52,z+.08],s:.03},{g:cyl(.075,.075,.03,18),c:'#bfe9f7',at:[0,.72,z+.06],rot:[Math.PI/2,0,0]},{g:box(.62,.07,.3,.03),c:'#c3bbb0',at:[0,.05,z+.16]});
 const win=(x,y,zz,ry=0)=>{const o=(dx,dz)=>[x+dx*Math.cos(ry)+dz*Math.sin(ry),y,zz-dx*Math.sin(ry)+dz*Math.cos(ry)];
  ps.push({g:box(.36,.36,.05,.03),c:'#fffaf0',at:o(0,0),rot:[0,ry,0]},{g:box(.27,.27,.05,.02),c:'#a6def2',at:o(0,.02),rot:[0,ry,0]},{g:box(.025,.28,.05,.01),c:'#fffaf0',at:o(0,.03),rot:[0,ry,0]},{g:box(.28,.025,.05,.01),c:'#fffaf0',at:o(0,.03),rot:[0,ry,0]})};
 win(-.5,.76,z);win(.5,.76,z);win(-.78,.76,0,-Math.PI/2);win(.78,.76,0,Math.PI/2);
 for(const x of[-.5,.5]){ps.push({g:box(.4,.1,.13,.03),c:'#a8703f',at:[x,.52,z+.07]});for(let k=0;k<4;k++)ps.push({g:ball(6),c:['#ff7a9a','#ffd34d','#fff','#ff7a9a'][k],at:[x-.14+k*.093,.61,z+.09],s:.045})}
 ps.push({g:cyl(.13,.13,.05,20),c:'#fffaf0',at:[0,1.38,.645],rot:[Math.PI/2,0,0]},{g:cyl(.095,.095,.06,20),c:'#a6def2',at:[0,1.38,.65],rot:[Math.PI/2,0,0]});
 G['house'+ri]=build(ps)});
{const ps=[],L=BRIDGE.x1-BRIDGE.x0,n=13;for(let i=0;i<n;i++){const x=BRIDGE.x0+(i+.5)*L/n;ps.push({g:box(L/n-.03,.09,1.16,.03),c:i%2?'#c98f52':'#d69c5d',at:[x,bridgeY(x)-.05,12.5],rot:[0,0,Math.atan2(bridgeY(x+.1)-bridgeY(x-.1),.2)]});
  for(const z of[11.93,13.07])ps.push({g:box(L/n+.03,.07,.07,.025),c:'#a8713b',at:[x,bridgeY(x)+.42,z],rot:[0,0,Math.atan2(bridgeY(x+.1)-bridgeY(x-.1),.2)]})}
 for(let i=0;i<5;i++){const x=BRIDGE.x0+.08+i*(L-.16)/4;for(const z of[11.93,13.07])ps.push({g:box(.12,.62,.12,.03),c:'#b67c42',at:[x,bridgeY(x)+.18,z]})}G.bridge=build(ps)}

const mat=curved(new THREE.MeshLambertMaterial({vertexColors:true}));
const ghost=curved(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.3}));
const thin=curved(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
const glowMat=curved(new THREE.MeshBasicMaterial({vertexColors:true}));
const mesh=(g,m=mat)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
scene.add(mesh(G.bridge));

// ---------- Gras, Kraut und kleine Blumen ----------
const tufts=[];
{const blade=new THREE.BufferGeometry();const P=[],Nn=[],K=[],a=C('#2f7d2c'),b=C('#79c843');
 for(let i=0;i<7;i++){const q=i*.9+R(),x=Math.cos(q)*.05,z=Math.sin(q)*.05,h=.17+R()*.13,o=.05+R()*.1,w=.022,cx=-Math.sin(q)*w,cz=Math.cos(q)*w,tx=x+Math.cos(q)*o,tz=z+Math.sin(q)*o;
  P.push(x-cx,0,z-cz,x+cx,0,z+cz,tx,h,tz);for(let k=0;k<3;k++){Nn.push(0,1,0);const c=k===2?b:a;K.push(c.r,c.g,c.b)}}
 blade.setAttribute('position',new THREE.Float32BufferAttribute(P,3));blade.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));blade.setAttribute('color',new THREE.Float32BufferAttribute(K,3));
 const wps=[];for(let i=0;i<8;i++){const a=i*.785;wps.push({g:ball(2),c:i%2?'#6fbf6a':'#4fa552',at:[Math.cos(a)*.1,.06+(i%2)*.04,Math.sin(a)*.1],s:[.11,.018,.045],rot:[0,-a,.45]})}
 wps.push({g:ball(4),c:'#cfe36a',at:[0,.14,0],s:.045});
 const dps=[{g:cyl(.01,.012,.16,5),c:'#4d9c3c',at:[0,.08,0]}];for(let k=0;k<5;k++)dps.push({g:ball(2),c:'#ffffff',at:[Math.cos(k*1.257)*.04,.17,Math.sin(k*1.257)*.04],s:[.03,.014,.03]});dps.push({g:ball(2),c:'#ffd23f',at:[0,.18,0],s:.02});
 for(const[g,n,sh]of[[blade,420,false],[build(wps),90,false],[build(dps),110,false]]){const im=new THREE.InstancedMesh(g,g===blade?thin:mat,n);im.receiveShadow=true;im.castShadow=sh;im.frustumCulled=false;im.userData.at=[];
  let i=0,guard=0;while(i<n&&guard++<9000){const x=R()*W,z=R()*H;if(ground(Math.floor(x),Math.floor(z))!=='grass'||sample(Lm,x,z)<.62||sample(Sm,x,z)>.4||onBridge(x,z))continue;im.userData.at.push([x,z,R()*6.3,.75+R()*.6]);i++}
  im.count=i;tufts.push(im);scene.add(im)}}
function placeTufts(){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=V(0,1,0);
 for(const im of tufts){im.userData.at.forEach(([x,z,a,s],i)=>{const o=thing(Math.floor(x),Math.floor(z));if(o&&o.k!=='stump'&&o.k!=='tree')s=0;
  im.setMatrixAt(i,m.compose(V(x,heightAt(x,z),z),q.setFromAxisAngle(up,a),V(s,s,s)))});im.instanceMatrix.needsUpdate=true}}

// ---------- Objekte mit dem Spielstand abgleichen ----------
const objs=new Map(),leaving=[];
function look(o,x,y){const k=o.k;
 if(k==='tree')return fruity(x,y)?'fruit':'tree';
 if(k==='stump')return'stump_'+o.was;
 if(k==='field')return'field'+Math.min(3,Math.floor(Math.max(0,Date.now()-o.t)/GROW*3));
 if(k==='house')return'house'+Math.floor(rnd(x,y)*ROOFS.length);
 return k==='path'||k==='part'?'':k}
let first=true,shadowDirty=true,shadowTick=0;
function sync(){
 let changed=false,pathChanged=false;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const o=thing(x,y),key=y*W+x,g=o?look(o,x,y):'',have=objs.get(key),pv=o&&o.k==='path'?255:0;
  if(pathData[key*4]!==pv){pathData[key*4]=pv;pathChanged=changed=true}
  if((have?have.g:'')===g)continue;changed=true;
  if(have){objs.delete(key);const grow=have.g.startsWith('field')&&g.startsWith('field');
   if(first||grow)scene.remove(have.m);else{have.m.material=mat;leaving.push({m:have.m,t:0,fall:have.g==='tree'||have.g==='fruit',dir:R()<.5?-1:1})}}
  if(!g||!G[g])continue;
  const m=mesh(G[g]),r=rnd(x+3,y+8),c=o.k==='house'?1:.5;
  m.position.set(x+c,0,y+c);m.position.y=heightAt(x+c,y+c);
  if(/tree|fruit|bush|rock/.test(g)){m.rotation.y=(r-.5)*(g==='fruit'?.5:5);const s=.92+r*.2;m.userData.s=s}
  if(g==='lamp'){const l=new THREE.Mesh(G.glow,glowMat);m.add(l)}
  const fresh=!first&&!(have&&have.g.startsWith('field'));m.userData.pop=fresh?0:1;m.scale.setScalar(fresh?.01:m.userData.s||1);
  scene.add(m);objs.set(key,{g,m,x,y})}
 if(pathChanged)pathTex.needsUpdate=true;
 if(changed){placeTufts();fences();shadowDirty=true}
 first=false}
// Zäune drehen sich so, dass sie mit den Nachbarn eine Linie bilden
function fences(){for(const o of objs.values())if(o.g==='fence'){const f=(a,b)=>{const t=thing(o.x+a,o.y+b);return t&&t.k==='fence'};
 o.m.rotation.y=(f(0,1)||f(0,-1))&&!(f(1,0)||f(-1,0))?Math.PI/2:0}}

// ---------- Figuren ----------
function makeChar(c){
 const g=new THREE.Group(),L=c.look,skin=L.s,hair=L.c,shirt=c.col,part=(ps,p=g,at)=>{const m=mesh(build(ps));if(at)m.position.set(...at);p.add(m);return m};
 const leg=x=>part([{g:cyl(.066,.07,.17,14),c:'#4f6f9f',at:[0,-.08,0]},{g:ball(10),c:'#7a4a2c',at:[0,-.18,.025],s:[.078,.05,.112]}],g,[x,.225,0]);
 const legL=leg(-.085),legR=leg(.085);
 const body=new THREE.Group();body.position.y=.2;g.add(body);
 const prof=[[0,0],[.13,0],[.185,.03],[.19,.08],[.165,.19],[.12,.28],[0,.31]].map(p=>new THREE.Vector2(...p));
 const lathe=new THREE.LatheGeometry(prof,26);
 part([{g:lathe,c:shirt},{g:new THREE.TorusGeometry(.172,.02,8,28),c:'#fff6e2',at:[0,.12,0],rot:[Math.PI/2,0,0]},{g:new THREE.TorusGeometry(.105,.03,8,24),c:'#fff6e2',at:[0,.275,0],rot:[Math.PI/2,0,0]}],body);
 const arm=s=>part([{g:new THREE.CapsuleGeometry(.05,.12,5,12),c:shirt,at:[0,-.07,0]},{g:ball(10),c:skin,at:[0,-.175,0],s:.055}],body,[s*.155,.245,0]);
 const armL=arm(-1),armR=arm(1);armL.rotation.z=-.55;armR.rotation.z=.55;
 const head=new THREE.Group();head.position.y=.56;body.add(head);head.scale.setScalar(1.06);
 const face=[{g:ball(22),c:skin,s:[.3,.265,.275]},{g:ball(8),c:skin,at:[-.295,-.03,0],s:[.04,.055,.04]},{g:ball(8),c:skin,at:[.295,-.03,0],s:[.04,.055,.04]},{g:ball(8),c:C(skin).multiplyScalar(.86).getStyle(),at:[0,-.045,.278],s:[.026,.02,.02]}];
 for(const s of[-1,1])face.push({g:ball(10),c:'#ffa09a',at:[s*.17,-.085,.212],s:[.045,.028,.02],rot:[0,s*.65,0]});
 face.push({g:new THREE.TorusGeometry(.045,.0085,6,14,Math.PI*.8),c:'#8a3b2c',at:[0,-.075,.268],rot:[.15,0,Math.PI*1.1]});
 part(face,head);
 const eyes=[];for(const s of[-1,1])eyes.push(part([{g:ball(12),c:'#33241d',s:[.034,.05,.016]},{g:ball(8),c:'#ffffff',at:[.01,.02,.013],s:[.012,.015,.006]}],head,[s*.105,-.005,.256])),eyes.at(-1).rotation.y=s*.36;
 // Haare: Kappe, Pony und Frisur
 const cap=new THREE.SphereGeometry(1,28,16,0,Math.PI*2,0,Math.PI*.56);cap.rotateX(-.42);
 const h=[{g:cap,c:hair,at:[0,.022,-.012],s:[.33,.3,.312]}];
 for(const[x,w,r]of[[-.19,.1,.5],[-.075,.105,.12],[.06,.105,-.2],[.19,.095,-.55]])h.push({g:ball(12),c:hair,at:[x,.155,.2-Math.abs(x)*.42],s:[w,.075,.075],rot:[.45,0,r]});
 if(L.h===1){for(const s of[-1,1])h.push({g:ball(14),c:hair,at:[s*.265,-.09,-.03],s:[.085,.215,.16],rot:[0,0,s*.12]});h.push({g:ball(16),c:hair,at:[0,-.09,-.15],s:[.29,.225,.18]})}
 if(L.h===0){h.push({g:ball(16),c:hair,at:[0,-.03,-.1],s:[.295,.2,.21]},{g:ball(8),c:hair,at:[.03,.325,-.03],s:[.03,.07,.05],rot:[0,0,-.5]},{g:ball(8),c:hair,at:[-.03,.32,-.05],s:[.03,.06,.05],rot:[0,0,.5]})}
 if(L.h>=2)h.push({g:ball(16),c:hair,at:[0,-.02,-.09],s:[.298,.21,.215]});
 if(L.h===2)for(const s of[-1,1])h.push({g:ball(8),c:'#fff0c8',at:[s*.31,-.03,-.07],s:.045},{g:ball(12),c:hair,at:[s*.37,-.15,-.07],s:[.075,.13,.075],rot:[0,0,s*.35]},{g:ball(8),c:hair,at:[s*.41,-.28,-.07],s:[.045,.07,.045],rot:[0,0,s*.2]});
 if(L.h===3)h.push({g:ball(14),c:hair,at:[0,.35,-.1],s:[.13,.12,.13]},{g:new THREE.TorusGeometry(.075,.022,8,18),c:'#fff0c8',at:[0,.27,-.08],rot:[Math.PI/2-.25,0,0]});
 part(h,head);
 const axe=new THREE.Group();axe.position.set(0,-.18,0);armR.add(axe);
 axe.add(mesh(build([{g:cyl(.014,.016,.42,8),c:'#b67c42',at:[0,0,.12],rot:[Math.PI/2,0,0]},{g:box(.035,.17,.12,.015),c:'#c9d2da',at:[0,-.05,.3]}])));
 const rod=new THREE.Group();rod.position.set(0,-.18,0);armR.add(rod);
 rod.add(mesh(build([{g:cyl(.006,.016,.95,8),c:'#8a5a30',at:[0,.0,.42],rot:[Math.PI/2,0,0]},{g:cyl(.022,.022,.14,10),c:'#4a7fc0',at:[0,0,.02],rot:[Math.PI/2,0,0]}])));
 rod.visible=axe.visible=false;
 g.traverse(o=>o.castShadow=false);
 const blob=new THREE.Mesh(blobGeo,blobMat);blob.position.set(0,.025,0);blob.renderOrder=2;g.add(blob);
 const tag=document.createElement('div');tag.className='tag';document.body.append(tag);
 return{g,legL,legR,armL,armR,body,head,eyes,axe,rod,tag,yaw:0,swing:1,acts:0,blink:2}}
const blobGeo=new THREE.PlaneGeometry(.78,.66).rotateX(-Math.PI/2),blobMat=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,6,32,32,32);
 r.addColorStop(0,'rgba(20,50,20,.55)');r.addColorStop(.6,'rgba(20,50,20,.32)');r.addColorStop(1,'rgba(20,50,20,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 return curved(new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}))})();
const figs={};
const lineMat=curved(new THREE.LineBasicMaterial({color:'#ffffff'}));
const bang=document.createElement('div');bang.className='tag bang';bang.textContent='!';bang.style.display='none';document.body.append(bang);
function figure(p){const c=chars[p],sig=JSON.stringify([c.look,c.col]);let f=figs[p];
 if(!f||f.sig!==sig){const old=f;if(f){scene.remove(f.g,f.line,f.bob);f.tag.remove()}
  f=figs[p]=makeChar(c);f.sig=sig;if(old)f.yaw=old.yaw;f.acts=acts[p];scene.add(f.g);
  f.line=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(27),3)),lineMat);f.line.frustumCulled=false;
  f.bob=mesh(build([{g:ball(10),c:'#ef4b3f',s:.075},{g:ball(10),c:'#ffffff',at:[0,-.03,0],s:[.07,.055,.07]}]));scene.add(f.line,f.bob)}
 return f}
const toScreen=v=>{const m=v.clone().applyMatrix4(camera.matrixWorldInverse),d=Math.max(0,-m.z-bend.uFocus.value);m.y-=bend.uBend.value*d*d;m.applyMatrix4(camera.projectionMatrix);return[(m.x+1)/2*innerWidth,(1-m.y)/2*innerHeight,m.z<1]};
const putTag=(el,v)=>{const[x,y,ok]=toScreen(v);el.style.display=ok?'block':'none';el.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`};

function animate(p,t,dt){
 const c=chars[p],f=figure(p),x=c.x/T,z=c.y/T;
 f.g.visible=true;f.g.position.set(x,floorAt(x,z),z);
 let dy=Math.atan2(c.dx,c.dy)-f.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));f.yaw+=dy*Math.min(1,dt*14);f.g.rotation.y=f.yaw;
 const w=c.walk>0,s=w?Math.sin(c.walk):0;
 f.legL.rotation.x=s*.95;f.legR.rotation.x=-s*.95;f.armL.rotation.x=-s*.9;f.armR.rotation.x=s*.9;
 f.body.position.y=.2+(w?Math.abs(Math.cos(c.walk))*.035:Math.sin(t*2+p)*.006);f.body.rotation.x=w?.1:0;
 f.head.rotation.z=w?Math.sin(c.walk)*.04:Math.sin(t*.9+p)*.03;
 f.blink-=dt;if(f.blink<0)f.blink=2+Math.random()*3;for(const e of f.eyes)e.scale.y=f.blink<.12?.1:1;
 if(acts[p]!==f.acts){f.acts=acts[p];f.swing=0}
 const fi=fishing[p];
 f.rod.visible=!!fi;f.axe.visible=f.swing<1&&!fi;
 if(f.swing<1){f.swing=Math.min(1,f.swing+dt*3.2);const q=f.swing;f.armR.rotation.x=q<.4?-2.7*(q/.4):-2.7+2.4*((q-.4)/.6)}
 else if(fi)f.armR.rotation.x=-.95;
 f.line.visible=f.bob.visible=!!fi;
 if(fi){const now=Date.now(),bite=fi.at&&now>fi.at;f.g.updateMatrixWorld(true);
  const tip=f.rod.localToWorld(V(0,0,.9)),b=V(fi.x,WATER+.03+Math.sin(t*3)*.02-(bite?.07+Math.sin(t*30)*.03:0),fi.y),a=f.line.geometry.attributes.position;f.bob.position.copy(b);
  for(let i=0;i<9;i++){const q=i/8;a.setXYZ(i,tip.x+(b.x-tip.x)*q,tip.y+(b.y+.06-tip.y)*q-Math.sin(q*Math.PI)*.16,tip.z+(b.z-tip.z)*q)}a.needsUpdate=true;
  if(bite&&mode&&p===+mode)putTag(bang,b.clone().add(V(0,.3,0)))}
 if(f.tag.textContent!==c.name)f.tag.textContent=c.name;
 putTag(f.tag,V(x,f.g.position.y+1.3,z))}

// Zielfeld vor der eigenen Figur
const marker=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.lineWidth=9;g.strokeStyle='#fff';g.lineCap='round';g.setLineDash([26,17]);g.beginPath();g.roundRect(9,9,110,110,26);g.stroke();
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),curved(new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.85})));m.renderOrder=3;m.visible=false;scene.add(m);return m})();

// Schmetterlinge
const flies=[...Array(6)].map((_,i)=>{const g=new THREE.Group(),col=['#ffffff','#ffe066','#8fd0ff'][i%3],w=s=>{const q=mesh(build([{g:ball(6),c:col,at:[s*.055,0,-.02],s:[.055,.006,.05]},{g:ball(6),c:col,at:[s*.04,0,.045],s:[.035,.006,.035]}]));q.castShadow=q.receiveShadow=false;g.add(q);return q};
 const o={g,a:w(-1),b:w(1),cx:6+R()*17,cz:5+R()*11,p:R()*9};scene.add(g);return o});

// ---------- Kamera und Hauptschleife ----------
let zoom=.35,zoomTo=.35;const cam={x:W/2,z:H/2},fade=new Set();
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomTo=Math.min(1,Math.max(0,zoomTo+Math.sign(e.deltaY)*.1))},{passive:false});
function walkable(x,z){if(onBridge(x,z))return true;
 const tx=Math.floor(x),ty=Math.floor(z),o=thing(tx,ty);
 return sample(Lm,x,z)>.57&&!(o&&['tree','rock','bush','house','part','fence','bench','lamp'].includes(o.k))}
let last=performance.now(),sent=0,hudT=0,syncT=-1e9,slow=0,frames=0,vw=0,vh=0;
function frame(ts){
 requestAnimationFrame(frame);
 const raw=ts-last,dt=Math.min(.05,raw/1000),t=ts/1000;last=ts;time.value=t;
 const p=+mode||0;
 if(p){const c=chars[p];let dx=0,dy=0;
  for(const[u,d,l,r]of MOVE){if(keys[u])dy=-1;if(keys[d])dy=1;if(keys[l])dx=-1;if(keys[r])dx=1}
  if(dx||dy){delete fishing[p];c.dx=dx;c.dy=dx?0:dy;const s=3.5*dt/Math.hypot(dx,dy),x=c.x/T,z=c.y/T,m=.16;
   const ok=(a,b)=>walkable(a-m,b)&&walkable(a+m,b)&&walkable(a,b-m)&&walkable(a,b+m),stuck=!ok(x,z);
   let nx=x,nz=z;if(stuck||ok(x+dx*s,z))nx+=dx*s;if(stuck||ok(nx,z+dy*s))nz+=dy*s;
   c.x=Math.max(1,Math.min(W-1,nx))*T;c.y=Math.max(1,Math.min(H-1,nz))*T;c.walk+=dt*11}else c.walk=0;
  const f=fishing[p];if(f&&Date.now()>f.at+1200){delete fishing[p];say('Der Fisch ist entwischt.')}
  // stillstehend nur einmal pro Sekunde senden
  if(ts-sent>(c.walk>0?100:1000)||f!==frame.f||acts[p]!==frame.a){sent=ts;frame.f=f;frame.a=acts[p];
   send('pos',{slot:p,x:Math.round(c.x),y:Math.round(c.y),dx:c.dx,dy:c.dy,walking:c.walk>0,name:c.name,col:c.col,look:c.look,a:acts[p],f:f?[f.x,f.y]:null})}}
 if(ts-syncT>200){syncT=ts;sync()}
 // Figuren
 bang.style.display='none';
 for(const q of[1,2]){let on=q===p;
  if(!on&&remote[q]&&Date.now()-remote[q].seen<4000){on=true;const c=chars[q],r=remote[q],k=Math.min(1,dt*12);
   c.x+=(r.x-c.x)*k;c.y+=(r.y-c.y)*k;c.dx=r.dx;c.dy=r.dy;c.walk=r.walking?c.walk+dt*11:0;
   if(Number.isFinite(r.a))acts[q]=r.a;
   if(Array.isArray(r.f)&&r.f.every(Number.isFinite)&&r.f.length===2)fishing[q]={x:r.f[0],y:r.f[1]};else delete fishing[q]}
  if(on)animate(q,t,dt);else if(figs[q]){const f=figs[q];f.g.visible=f.line.visible=f.bob.visible=false;f.tag.style.display='none'}}
 // Aufploppen, Umfallen, Verschwinden
 for(const o of objs.values()){const u=o.m.userData;if(u.pop<1){shadowDirty=true;u.pop=Math.min(1,u.pop+dt*2.6);const q=u.pop-1;o.m.scale.setScalar(Math.max(.01,(1+2.7*q*q*q+1.7*q*q)*(u.s||1)))}}
 for(let i=leaving.length-1;i>=0;i--){const l=leaving[i];shadowDirty=true;l.t+=dt*(l.fall?1.5:4);if(l.t>=1){scene.remove(l.m);leaving.splice(i,1);continue}
  if(l.fall){l.m.rotation.z=l.dir*1.5*l.t*l.t;if(l.t>.75)l.m.scale.setScalar((1-l.t)*4*(l.m.userData.s||1)+.001)}else l.m.scale.setScalar((1-l.t)*(l.m.userData.s||1)+.001)}
 for(const f of flies){const a=t*.35+f.p,x=f.cx+Math.sin(a)*2.6+Math.sin(a*2.7),z=f.cz+Math.cos(a*1.3)*2.2;f.g.position.set(x,.9+Math.sin(a*4)*.25,z);f.g.rotation.y=a*2;const q=Math.sin(t*16+f.p)*.9;f.a.rotation.z=-q;f.b.rotation.z=q}
 // Kamera
 let tx=W/2-2+Math.sin(t*.08)*4,tz=H/2+1;
 if(p){tx=chars[p].x/T;tz=chars[p].y/T}
 const k=1-Math.exp(-dt*(p?7:1.5));cam.x+=(tx-cam.x)*k;cam.z+=(tz-cam.z)*k;zoom+=(zoomTo-zoom)*Math.min(1,dt*8);
 const pitch=.46+zoom*.5,dist=7.2+zoom*9.5;bend.uFocus.value=dist+1.5;
 camera.position.set(cam.x,.75+Math.sin(pitch)*dist,cam.z+Math.cos(pitch)*dist);camera.lookAt(cam.x,.75,cam.z);
 sky.material.uniforms.uX.value=cam.x*.05;
 // Bäume und Häuser, die die eigene Figur verdecken, werden durchsichtig
 for(const o of objs.values()){if(!/tree|fruit|house/.test(o.g)||o.g[0]==='s')continue;const hs=o.g[0]==='h',dz=o.m.position.z-cam.z,ddx=Math.abs(o.m.position.x-cam.x);
  const hide=p&&dz>.25&&dz<(hs?3.4:3.2)&&ddx<(hs?1.35:1.15);
  if(hide!==fade.has(o)){hide?fade.add(o):fade.delete(o);o.m.material=hide?ghost:mat;o.m.renderOrder=hide?2:0}}
 if(p){const c=chars[p],s=spots(c,TOOLS[c.tool].k),b=s.length>1;marker.visible=!fishing[p];marker.scale.setScalar(b?2:1);
  const mx=s[0][0]+(b?1:.5),mz=s[0][1]+(b?1:.5);marker.position.set(mx,Math.max(heightAt(mx,mz),WATER)+.05,mz)}
 // Bildgröße richtet sich nach dem Pixelbudget der Stufe
 if(vw!==innerWidth||vh!==innerHeight||frame.l!==level){vw=innerWidth;vh=innerHeight;frame.l=level;const L=LEVELS[level];
  renderer.setPixelRatio(Math.min(level>2?2:1.25,devicePixelRatio||1,Math.sqrt(L.px/(vw*vh))));renderer.setSize(vw,vh,false);camera.aspect=vw/vh;camera.updateProjectionMatrix();sky.material.uniforms.uA.value=vw/vh;
  for(const im of tufts)im.count=Math.round(im.userData.at.length*L.gras)}
 if(raw<1500&&ts>4000){slow+=raw;frames++;if(slow>2000){const ms=slow/frames;slow=frames=0;fps(ms);
  if(choice==='auto'&&ms>25&&level>0){level--;let ok=true;try{localStorage.setItem('insel-stufe',level)}catch(e){ok=false}
   // Kantenglättung lässt sich nur beim Laden abschalten: im Startfenster einmal neu laden
   if(ok&&level===1&&!mode&&document.activeElement===document.body&&!document.getElementById('name').value)location.reload()}}}
 if(shadowDirty&&++shadowTick%2===0){renderer.shadowMap.needsUpdate=true;shadowDirty=false}
 if(ts-hudT>300){hudT=ts;hud()}
 renderer.render(scene,camera)}
// Grafik-Menü
const gfx=document.getElementById('gfx'),fpsEl=document.getElementById('fps');gfx.value=choice;
function fps(ms){fpsEl.textContent=Math.round(1000/ms)+' Bilder/s · '+LEVELS[level].n}
gfx.onchange=()=>{choice=gfx.value;if(choice!=='auto')level=+choice;else level=2;try{localStorage.setItem('insel-grafik',choice);localStorage.setItem('insel-stufe',level)}catch(e){}gfx.blur()};
{const gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),n=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
 document.getElementById('gpu').textContent=n.replace(/^ANGLE \(|, Direct3D.*|\)$/g,'').slice(0,60);
 if(/swiftshader|basic render|llvmpipe|software/i.test(n))document.getElementById('soft').hidden=false}
// alles vorab übersetzen, damit es später nicht hakt
{const a=mesh(G.stump_rock,ghost);scene.add(a);renderer.compile(scene,camera);scene.remove(a)}
window.weltLäuft=renderer.info;
requestAnimationFrame(frame);
