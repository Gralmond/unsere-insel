// 3D-Darstellung der Insel. Spielregeln und Speichern stehen in index.html.
// 1 Feld = 1 Einheit, x nach rechts, z nach vorn (Süden).
import * as THREE from 'three';
import {modell} from './moebel.js?v=9';
import {kleidung} from './kleider.js?v=84';
import {modell5} from './modelle5.js?v=84';
import {modell6} from './modelle6.js?v=84';
import {modell7,gebaeude7} from './modelle7.js?v=84';
import {museumHaus,museumMoebel,museumDeko,kunstHaus} from './museum3d.js?v=84';
import {macheSpiele} from './spiele3d.js?v=84';
import {fund8,zeltHaus,stelle8} from './modelle8.js?v=84';
import {modell9} from './modelle9.js?v=84';
import {wegSteine} from './modelle10.js?v=84';
import {modell11} from './modelle11.js?v=84';
import {modell4,gebaeude4,deko4,foss4} from './modelle4.js?v=84';
import {modell2,waren,tierTeile,gefaerbt} from './modelle2.js?v=84';
import {baukasten} from './modelle3.js?v=84';

const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=c=>new THREE.Color(c);
const smooth=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

// Die Welt wölbt sich in der Ferne sanft weg
const uSchneeB={value:0};
const bend={uFocus:{value:11},uBend:{value:.017}};
const CURVED=THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;',
 'float bd=max(0.,-mvPosition.z-uFocus);mvPosition.y-=uBend*bd*bd;gl_Position = projectionMatrix * mvPosition;');
function curved(m,extra){m.onBeforeCompile=s=>{Object.assign(s.uniforms,bend);
  s.vertexShader='uniform float uFocus,uBend;\n'+s.vertexShader.replace('#include <project_vertex>',CURVED);extra&&extra(s)};
 if(extra)m.customProgramCacheKey=()=>'x'+m.id;return m}

// ---------- Grafikstufen: Pixelbudget und Menge an Gräsern ----------
const GFX=[{n:'Sehr niedrig',px:.4e6,gras:.35},{n:'Niedrig',px:.8e6,gras:.6},{n:'Mittel',px:1.5e6,gras:1},{n:'Hoch',px:3.6e6,gras:1}];
let choice='auto',level=2;
try{choice=localStorage.getItem('insel-grafik')||'auto';level=choice==='auto'?+(localStorage.getItem('insel-stufe')??2):+choice}catch(e){}
if(!GFX[level])level=2;
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:level>1,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false; // Schatten nur neu rechnen, wenn sich etwas ändert
renderer.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#bfe6f5',24,60);
const camera=new THREE.PerspectiveCamera(28,1,.5,170);
const hemi=new THREE.HemisphereLight('#eaf4ff','#b5b878',1.85);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff1d6',2.45);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=4;sun.shadow.normalBias=.03;sun.shadow.bias=-.0004;
Object.assign(sun.shadow.camera,{left:-17,right:17,top:15,bottom:-15,near:1,far:50});
scene.add(sun,sun.target);
// der Schattenbereich folgt der Kamera in großen Schritten
function moveSun(x,z){sun.position.set(x-8,15.5,z+10);sun.target.position.set(x,0,z);shadowDirty=true}

// ---------- Gelände: weiche Masken aus dem Feldraster ----------
const N=8,GW=W*N,GH=H*N;
// jede Insel hat ihren eigenen Streifen der Karte und wird für sich berechnet
function mask(ziel,q,fn,rad,times){const j0=REG[q].y0*N,gh=(REG[q].y1-REG[q].y0)*N;
 let a=new Float32Array(GW*gh);
 for(let j=0;j<gh;j++)for(let i=0;i<GW;i++)a[j*GW+i]=fn(Math.floor(i/N),Math.floor((j+j0)/N))?1:0;
 const pass=(src,dx,dy)=>{const o=new Float32Array(GW*gh);
  for(let j=0;j<gh;j++)for(let i=0;i<GW;i++){let s=0;
   for(let r=-rad;r<=rad;r++)s+=src[Math.min(gh-1,Math.max(0,j+dy*r))*GW+Math.min(GW-1,Math.max(0,i+dx*r))];
   o[j*GW+i]=s/(2*rad+1)}return o};
 for(let n=0;n<times;n++)a=pass(pass(a,1,0),0,1);ziel.set(a,j0*GW)}
const Lm=new Float32Array(GW*GH),Sm=new Float32Array(GW*GH).fill(1); // Land · Strand und Meer
const masks=q=>{mask(Lm,q,(x,y)=>ground(x,y)!=='water',3,2);mask(Sm,q,(x,y)=>sea(x,y)||ground(x,y)==='sand',4,2)};masks(0);masks(1);
const sample=(m,x,z)=>{const u=Math.min(GW-1.001,Math.max(0,x*N-.5)),v=Math.min(GH-1.001,Math.max(0,z*N-.5)),
 i=u|0,j=v|0,a=u-i,b=v-j,k=j*GW+i;return(m[k]*(1-a)+m[k+1]*a)*(1-b)+(m[k+GW]*(1-a)+m[k+GW+1]*a)*b};
const WATER=-.42;
function heightAt(x,z){const l=sample(Lm,x,z),s=smooth(.25,.7,sample(Sm,x,z));
 const bank=-1.2+1.2*smooth(.4,.54,l),beach=-1.1+1.0*smooth(.05,.95,l);
 return bank*(1-s)+beach*s}
const bLen=b=>b.q?b.y1-b.y0:b.x1-b.x0,bArc=(b,u)=>.1+Math.min(.62,.045*bLen(b))*Math.sin(Math.PI*Math.min(1,Math.max(0,u)));
const bridgeY=(b,x,z)=>bArc(b,b.q?(z-b.y0)/(b.y1-b.y0):(x-b.x0)/(b.x1-b.x0));
const isSteg=(x,y)=>tiles[x+'_'+y]?.k==='steg';
const floorAt=(x,z)=>{const b=bridgeAt(x,z);return b?bridgeY(b,x,z):groundY(x,z)},groundY=(x,z)=>isSteg(Math.floor(x),Math.floor(z))?.075:Math.max(heightAt(x,z),WATER-.1);
// Auftritte: vor Stegen und Brücken steigt die Figur über eine kleine Rampe hinauf, statt erst einzusinken und dann zu springen.
const RAMPE=.8,AUFTRITT=.5,stegFuss=(x,z)=>Math.min(0,Math.max(WATER,heightAt(x,z)));
function standAt(x,z){const g=floorAt(x,z),tx=Math.floor(x),tz=Math.floor(z);if(bridgeAt(x,z)||isSteg(tx,tz))return g;let y=g;
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if((i||j)&&isSteg(tx+i,tz+j)){const a=i<0?x-tx:i?tx+1-x:0,b=j<0?z-tz:j?tz+1-z:0,d=Math.hypot(a,b);if(d<RAMPE){const k=i&&j?RAMPE/Math.max(d,.01):0,fx=i&&j?x+(i*a)-i*a*k:i?tx+(i<0?RAMPE:1-RAMPE):tx+.5,fz=i&&j?z+(j*b)-j*b*k:j?tz+(j<0?RAMPE:1-RAMPE):tz+.5;y=Math.max(y,.075+(stegFuss(fx,fz)-.075)*d/RAMPE)}}
 for(const b of BRIDGES){const u=b.q?z:x,v=b.q?x:z,[a0,a1,c0,c1]=b.q?[b.y0,b.y1,b.x0,b.x1]:[b.x0,b.x1,b.y0,b.y1];if(v<c0||v>c1||!anB(b))continue;const d=u<=a0?a0-u:u-a1;if(d>=0&&d<AUFTRITT&&!(b.boot&&(b.boot<0?u<=a0:u>=a1)))y=Math.max(y,.1*(1-d/AUFTRITT))}
 return y}
// gleitet zur neuen Höhe; nach einem Sprung an einen anderen Ort sofort
function weich(f,x,z,dt,S,schwimmt){const y=schwimmt?floorAt(x,z):standAt(x,z),w=f.hoehe;if(!w||w.S!==S||Math.hypot(x-w.x,z-w.z)>1.2)f.hoehe={y,x,z,S};else{w.y+=(y-w.y)*(1-Math.exp(-dt*20));w.x=x;w.z=z}return f.hoehe.y}

const tex=(data,w,h)=>{const t=new THREE.DataTexture(data,w,h,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t};
const fd=new Uint8Array(GW*GH*4);
for(let i=0;i<GW*GH;i++){fd[i*4]=Lm[i]*255;fd[i*4+1]=Sm[i]*255;
 // vorberechnet: unregelmäßige Kanten (blau) und großflächige Farbschwankung (alpha)
 const x=(i%GW+.5)/N,z=((i/GW|0)+.5)/N;fd[i*4+2]=127+60*(Math.sin(x*3.1+Math.sin(z*2.3)*1.7)*Math.sin(z*3.7+x)+(R()-.5)*.8);
 fd[i*4+3]=127+127*Math.sin(x*.7+Math.sin(z*.5)*2)*Math.sin(z*.6)}
const fieldTex=tex(fd,GW,GH);
const pathData=new Uint8Array(W*H*4),pathTex=tex(pathData,W,H);

const wegData=new Uint8Array(W*H*4),wegTex=tex(wegData,W,H);wegTex.magFilter=wegTex.minFilter=THREE.NearestFilter;
// gemalter Boden: Daten je Feld (Muster, Drehung und Rand, Nachbarn, runde Ecken) und ein Blatt mit allen Mustern
const bodenData=new Uint8Array(W*H*4),bodenTex=tex(bodenData,W,H);bodenTex.magFilter=bodenTex.minFilter=THREE.NearestFilter;
const uBlatt={value:null},uBodenAn={value:0};{const t=new THREE.DataTexture(new Uint8Array(4),1,1);t.needsUpdate=true;uBlatt.value=t}
function bodenAn(){if(uBodenAn.value)return;uBodenAn.value=1;const t=new THREE.CanvasTexture(bodenBlatt());t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.premultiplyAlpha=true;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;uBlatt.value=t}
let bodenStand=-1;
// Kleeblätter auf der Wiese: eine nahtlose Kachel von 6 Feldern, Grau 128 = Grundfarbe, sonst heller oder dunkler
const kleeTex=(()=>{const S=1024,E=S/6,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),l=[];let z=7;const zf=()=>(z=z*16807%2147483647)/2147483647;
 g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,S,S);g.lineCap='round';
 // mit Mindestabstand gestreut, auch über den Rand hinweg
 for(let k=0;k<6300&&l.length<105;k++){const x=zf()*S,y=zf()*S;if(l.every(q=>{const a=Math.abs(q[0]-x),b=Math.abs(q[1]-y);return Math.hypot(Math.min(a,S-a),Math.min(b,S-b))>.44*E}))l.push([x,y])}
 l.forEach(([x,y],i)=>{const q=E*(.06+.028*zf()),w=zf()*6.283,t=i%3?191:65;g.fillStyle=g.strokeStyle=`rgb(${t},${t},${t})`;g.lineWidth=q*.3;
  for(const a of[-S,0,S])for(const b of[-S,0,S]){g.save();g.translate(x+a,y+b);g.rotate(w);for(let k=0;k<3;k++){g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-q*1.5,-q*.7,-q*1.05,-q*2.2,0,-q*1.65);g.bezierCurveTo(q*1.05,-q*2.2,q*1.5,-q*.7,0,0);g.fill();g.rotate(2.0944)}g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(q*.9,q*.5,q*.9,q*1.5);g.stroke();g.restore()}});
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.flipY=false;t.anisotropy=4;return t})();
const landStueck=[];let rebuild,zeigeInsel,terraV=[0,0],inselJetzt=0;const uReg2={value:new THREE.Vector2(0,47)};
{const geo=new THREE.PlaneGeometry(W,H,W*4,H*4);geo.rotateX(-Math.PI/2);geo.translate(W/2,0,H/2);
 const p=geo.attributes.position;
 const zeile=W*4+1,lift=q=>{const e=Math.min(p.count,(REG[q].y1*4+1)*zeile);for(let i=REG[q].y0*4*zeile;i<e;i++)p.setY(i,heightAt(p.getX(i),p.getZ(i)));p.needsUpdate=true;
  // Normalen nur für diesen Streifen, direkt aus den Höhen der Nachbarpunkte
  const Y=p.array,nn=geo.attributes.normal,NA=nn.array,i0=REG[q].y0*4*zeile;for(let i=i0;i<e;i++){const u=i%zeile,l=u?i-1:i,r=u<zeile-1?i+1:i,o=i-zeile>=i0?i-zeile:i,d=i+zeile<e?i+zeile:i,nx=(Y[l*3+1]-Y[r*3+1])/((r-l)*.25),nz=(Y[o*3+1]-Y[d*3+1])/((d-o)/zeile*.25),L=1/Math.hypot(nx,1,nz);NA[i*3]=nx*L;NA[i*3+1]=L;NA[i*3+2]=nz*L}nn.needsUpdate=true};lift(0);lift(1);
 zeigeInsel=q=>{const R=REG[q];for(const c of landStueck)c.m.visible=c.an=c.y0>=R.y0&&c.y0<R.y1;uReg2.value.set(R.y0,R.y1)};
 rebuild=q=>{masks(q);const A=REG[q].y0*N*GW,B=REG[q].y1*N*GW;for(let i=A;i<B;i++){fd[i*4]=Lm[i]*255;fd[i*4+1]=Sm[i]*255}fieldTex.needsUpdate=true;lift(q);for(const o of objs.values())if(!o.g.startsWith('steg'))o.m.position.y=heightAt(o.m.position.x,o.m.position.z);shadowDirty=bundNeu=true};
 const m=curved(new THREE.MeshLambertMaterial(),s=>{
  s.uniforms.uSchnee=uSchneeB;s.fragmentShader='uniform float uSchnee;\n'+s.fragmentShader.replace('#include <lights_lambert_fragment>','diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.9,1.),uSchnee*.9*(1.-frei*.97)*smoothstep(-.34,-.12,vW.y));\n#include <lights_lambert_fragment>');
  Object.assign(s.uniforms,{tField:{value:fieldTex},tPath:{value:pathTex},tWeg:{value:wegTex},uWegC:{value:WLISTE.map(k=>{const c=new THREE.Color(WART[k].b);return new THREE.Vector4(c.r,c.g,c.b,WART[k].a)})},tBoden:{value:bodenTex},tBlatt:uBlatt,tKlee:{value:kleeTex},uBodenAn,uRandC:{value:RAND.map(q=>{const c=new THREE.Color().setRGB(...q[1].map(v=>v/255),THREE.SRGBColorSpace);return new THREE.Vector4(c.r,c.g,c.b,q[2])})},uRandD:{value:RAND.map(q=>new THREE.Vector2(q[3],q[4]))},uSize:{value:new THREE.Vector2(W,H)}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vW;uniform sampler2D tField,tPath,tWeg,tBoden,tBlatt,tKlee;uniform vec2 uSize;uniform float uBodenAn;uniform vec4 uRandC[9];uniform vec4 uWegC[8];uniform vec2 uRandD[9];
   bool bit(float m,float b){return mod(floor(m/b+.002),2.)>.5;}
   vec4 bodenFarbe(vec2 p,vec2 dx,vec2 dy,float wob){vec4 q=floor(texture2D(tBoden,(floor(p)+.5)/uSize)*255.+.5);if(q.r<.5)return vec4(0.);
    float n=q.r-1.,dreh=mod(q.g,4.);int e=int(floor(q.g/4.+.01));vec4 E=floor(texture2D(tWeg,(floor(p)+.5)/uSize)*255.+.5);const float F=.46;vec2 l=fract(p),c=l-.5,ddx=dx,ddy=dy;
    if(dreh>2.5){c=vec2(-c.y,c.x);ddx=vec2(-dx.y,dx.x);ddy=vec2(-dy.y,dy.x);}else if(dreh>1.5){c=-c;ddx=-dx;ddy=-dy;}else if(dreh>.5){c=vec2(c.y,-c.x);ddx=vec2(dx.y,-dx.x);ddy=vec2(dy.y,-dy.x);}
    vec2 zelle=vec2(mod(n,10.),floor(n/10.+.01)),blatt=vec2(10.,BZEILEN);
    vec2 uv=(zelle+(16.+(c+.5)*224.)/256.)/blatt;vec4 t=textureGrad(tBlatt,uv,ddx*.875/blatt,ddy*.875/blatt);
    float d=1.,laengs=l.x;bool N=bit(q.b,1.),O=bit(q.b,2.),S=bit(q.b,4.),WW=bit(q.b,8.);
    // Abstand zu den Seiten; neben einer gefüllten Innenecke folgt er deren Bogen
    float sN=l.y,sS=1.-l.y,sW=l.x,sO=1.-l.x;
    if(E.b>.5){if(bit(E.b,1.)&&l.x<F)sN=length(l-vec2(F,-F))-F;if(bit(E.b,2.)&&l.x>1.-F)sN=length(l-vec2(1.-F,-F))-F;if(bit(E.b,4.)&&l.y<F)sO=length(l-vec2(1.+F,F))-F;if(bit(E.b,8.)&&l.y>1.-F)sO=length(l-vec2(1.+F,1.-F))-F;
     if(bit(E.b,16.)&&l.x<F)sS=length(l-vec2(F,1.+F))-F;if(bit(E.b,32.)&&l.x>1.-F)sS=length(l-vec2(1.-F,1.+F))-F;if(bit(E.b,64.)&&l.y<F)sW=length(l-vec2(-F,F))-F;if(bit(E.b,128.)&&l.y>1.-F)sW=length(l-vec2(-F,1.-F))-F;}
    bool ecke=E.a>15.5;
    if(ecke){d=-1.;vec2 m0=vec2(0.);if(bit(E.a,16.)&&l.x>1.-F&&l.y<F)m0=vec2(1.-F,F);if(bit(E.a,32.)&&l.x>1.-F&&l.y>1.-F)m0=vec2(1.-F);if(bit(E.a,64.)&&l.x<F&&l.y>1.-F)m0=vec2(F,1.-F);if(bit(E.a,128.)&&l.x<F&&l.y<F)m0=vec2(F);if(m0.x==0.)return vec4(0.);vec2 v=l-m0;d=length(v)-F;laengs=atan(v.y,v.x)*F;}
    else{
    if(!N&&sN<d){d=sN;laengs=l.x;}if(!S&&sS<d){d=sS;laengs=l.x;}if(!O&&sO<d){d=sO;laengs=l.y;}if(!WW&&sW<d){d=sW;laengs=l.y;}
    vec2 k=l;if(N&&O&&!bit(q.b,16.)){float a=bit(E.a,1.)?length(l-vec2(1.+F,-F))-F:length(l-vec2(1.,0.));if(a<d)d=a;}if(O&&S&&!bit(q.b,32.)){float a=bit(E.a,2.)?length(l-vec2(1.+F))-F:length(l-vec2(1.,1.));if(a<d)d=a;}if(S&&WW&&!bit(q.b,64.)){float a=bit(E.a,4.)?length(l-vec2(-F,1.+F))-F:length(l-vec2(0.,1.));if(a<d)d=a;}if(WW&&N&&!bit(q.b,128.)){float a=bit(E.a,8.)?length(l-vec2(-F))-F:length(l);if(a<d)d=a;}}
    const float R=.46;vec2 m=vec2(R);if(ecke)m=vec2(-1.);else if(bit(q.a,1.)&&l.x>1.-R&&l.y<R){m=vec2(1.-R,R);}else if(bit(q.a,2.)&&l.x>1.-R&&l.y>1.-R){m=vec2(1.-R);}else if(bit(q.a,4.)&&l.x<R&&l.y>1.-R){m=vec2(R,1.-R);}else if(bit(q.a,8.)&&l.x<R&&l.y<R){m=vec2(R);}else m=vec2(-1.);
    if(m.x>0.){vec2 v=l-m;d=R-length(v);laengs=atan(v.y,v.x)*R;}
    vec4 rc=uRandC[e];vec2 rd=uRandD[e];float aa=max(.012,length(dx)+length(dy))*.7;
    if(rd.y>.5&&rd.y<1.5)return t*smoothstep(.0,.16,d+wob*2.2);
    float df=d;if(m.x<0.&&!ecke){df=1.;if(bit(q.a,16.))df=min(df,sN);if(bit(q.a,32.))df=min(df,sO);if(bit(q.a,64.))df=min(df,sS);if(bit(q.a,128.))df=min(df,sW);}float um=smoothstep(-aa,aa,df-.01);
    if(rd.y>1.5){float s=smoothstep(.07-aa,.07+aa,d)*(1.-smoothstep(.07+rc.w-aa,.07+rc.w+aa,d));t=mix(t,vec4(rc.rgb,1.),s);}
    else if(rc.w>0.){float s=1.-smoothstep(rc.w-aa,rc.w+aa,d);vec3 r=rc.rgb*(1.06-.22*smoothstep(rc.w*.55,rc.w,d));if(rd.x>0.){float j=abs(fract(laengs*rd.x+.25)-.5)/rd.x;r*=mix(.72,1.,smoothstep(.0,.022+aa*.5,.5/rd.x-j));}t=mix(t,vec4(r,1.),s);t.rgb*=1.-.22*smoothstep(rc.w+.05,rc.w,d)*(1.-s);}
    return t*um;}`.replace('BZEILEN',BREI.toFixed(1)))
  .replace('#include <color_fragment>',`
   vec2 uv=vW.xz/uSize;vec4 f=texture2D(tField,uv);
   float wob=(f.b-.5)*.07;
   vec3 grass=mix(vec3(.19,.53,.055),vec3(.27,.64,.075),smoothstep(.25,.75,f.a));
   grass*=1.+(texture2D(tKlee,vW.xz/6.).r-.502)*.62*(1.-uSchnee); // Kleeblätter, unter Schnee nicht zu sehen
   grass=mix(vec3(.36,.70,.12),grass,smoothstep(.46,.40,f.g)); // heller Saum zum Strand
   vec3 sand=mix(vec3(.70,.52,.27),vec3(.93,.80,.53),smoothstep(-.44,-.2,vW.y));
   vec3 dirt=mix(vec3(.40,.17,.06),vec3(.66,.32,.12),smoothstep(-.6,-.12,vW.y));
   float isSand=smoothstep(.475,.495,f.g+wob);
   float top=smoothstep(-.17,-.15,vW.y+wob*.2);
   vec3 col=mix(mix(dirt,grass,top),sand,isSand);
   // Weg: weiches Sandbett, darauf liegen die einzelnen Steine. Schnee ist hier geräumt (frei)
   float frei=0.,wr=0.;vec3 bett=vec3(0.);vec4 wg=texture2D(tWeg,(floor(vW.xz)+.5)/uSize);
   if(wg.r>0.){int wi=int(wg.r*255.+.5)-1;vec4 wc=uWegC[wi];float ws=texture2D(tPath,uv).r+wob*.9;vec2 kz=floor(vW.xz*26.);float ko=fract(sin(dot(kz,vec2(12.9898,78.233)))*43758.5453);
    bett=wc.rgb*(.94+.14*ko)*mix(.74,1.,smoothstep(.46,.60,ws));wr=smoothstep(.455,.475,ws)*wc.a;frei=smoothstep(.46,.56,ws)*wc.a;}
   if(wg.g<.5)col=mix(col,bett,wr);
   if(uBodenAn>.5){vec2 bx=dFdx(vW.xz),by=dFdy(vW.xz);vec4 bo=bodenFarbe(vW.xz,bx,by,wob)*smoothstep(-.34,-.24,vW.y);col=col*(1.-bo.a)+bo.rgb;frei=max(frei,bo.a);}
   if(wg.g>.5)col=mix(col,bett,wr);
   diffuseColor.rgb=col;`)});
 // in Stücke geteilt, damit nur gezeichnet wird, was im Bild ist; alle teilen sich dieselben Eckpunkte
 const IA=geo.index.array;for(const R of REG)for(let y0=R.y0;y0<R.y1-3;){const y1=R.y1-y0<15?R.y1:y0+10;for(let x0=0;x0<W;x0+=W/8){const I=[];for(let j=y0*4;j<y1*4;j++){const a=(j*W*4+x0*4)*6;for(let i=a;i<a+W/8*4*6;i++)I.push(IA[i])}const g=new THREE.BufferGeometry();for(const k of['position','normal','uv'])g.setAttribute(k,geo.attributes[k]);g.setIndex(I);const t=new THREE.Mesh(g,m);t.receiveShadow=true;t.castShadow=true;t.frustumCulled=false;scene.add(t);landStueck.push({m:t,x0,y0,x1:x0+W/8,y1,an:true})}y0=y1}}

// ---------- Wasser ----------
// kachelbares Rauschen, einmal vorberechnet (8 Zellen je Kachel)
const noiseTex=(()=>{const S=256,Q=32,g=[...Array(Q*Q)].map(R),d=new Uint8Array(S*S*4);
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=i*Q/S,v=j*Q/S,a=u|0,b=v|0,f=smooth(0,1,u-a),h=smooth(0,1,v-b),q=(x,y)=>g[(y%Q)*Q+x%Q];
  d[(j*S+i)*4]=((q(a,b)*(1-f)+q(a+1,b)*f)*(1-h)+(q(a,b+1)*(1-f)+q(a+1,b+1)*f)*h)*255}
 const t=tex(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t})();
// Lichtnetz fürs Wasser: kachelbar, dunkel auf den Linien zwischen den Zellen
const netzTex=(()=>{const S=256,Q=8;let z=11;const zf=()=>(z=z*16807%2147483647)/2147483647,P=[...Array(Q*Q)].map(()=>[.15+.7*zf(),.15+.7*zf()]),d=new Uint8Array(S*S*4);
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=i*Q/S,v=j*Q/S,a=u|0,b=v|0;let m=9,o=9;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const q=P[((b+y+Q)%Q)*Q+(a+x+Q)%Q],e=Math.hypot(a+x+q[0]-u,b+y+q[1]-v);if(e<m){o=m;m=e}else if(e<o)o=e}d[(j*S+i)*4]=Math.min(1,o-m)*255}
 const t=tex(d,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t})();
const time={value:0},haze={value:24},uLicht={value:new THREE.Vector3(1,1,1)},uHaze={value:C('#bfe6f5')},uKlar={value:0},uTag={value:1},uBreit={value:36};
{const geo=new THREE.PlaneGeometry(210,250,64,96);geo.rotateX(-Math.PI/2);geo.translate(W/2,WATER,H/2);
 const m=new THREE.ShaderMaterial({transparent:true,uniforms:{...bend,tNoise:{value:noiseTex},tNetz:{value:netzTex},tField:{value:fieldTex},uTime:time,uSize:{value:new THREE.Vector2(W,H)},uHaze,uFar:haze,uLicht,uKlar,uBreit,uReg2},
 vertexShader:`uniform float uFocus,uBend;varying vec3 vW;varying float vD;void main(){vW=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);vD=-mvPosition.z;
  float bd=max(0.,-mvPosition.z-uFocus);mvPosition.y-=uBend*bd*bd;gl_Position=projectionMatrix*mvPosition;}`,
 fragmentShader:`uniform sampler2D tField;uniform float uTime;uniform vec2 uSize;uniform vec3 uHaze,uLicht;uniform vec2 uReg2;uniform float uFar,uKlar,uBreit;varying vec3 vW;varying float vD;
  uniform sampler2D tNoise,tNetz;float n(vec2 p){return texture2D(tNoise,p/32.).r;}
  void main(){vec2 p=vW.xz;vec4 f=texture2D(tField,p/uSize);
   bool inside=p.x>0.&&p.y>uReg2.x&&p.x<uSize.x&&p.y<uReg2.y;if(!inside)f=vec4(0.,1.,0.,1.);
   if(f.r>.62)discard;float sea=smoothstep(.3,.75,f.g);
   float wv=n(p*1.1+vec2(uTime*.18,uTime*.32))+.5*n(p*2.7-vec2(uTime*.25,uTime*.1));
   // zum Ufer hin in drei klaren Stufen heller
   float q=f.r+(wv-.75)*.1,tf=.32*smoothstep(.06,.075,q)+.34*smoothstep(.2,.215,q)+.34*smoothstep(.33,.345,q);
   vec3 river=mix(vec3(.03,.33,.62),vec3(.13,.62,.76),tf),ocean=mix(vec3(.02,.36,.72),vec3(.22,.78,.82),tf);
   vec3 c=mix(river,ocean,sea)+(wv-.75)*.03;
   // zartes Lichtnetz, das langsam wabert
   vec2 z=vec2(n(p*1.3+uTime*.2),n(p*1.3+9.-uTime*.17))-.5;
   c+=(1.-smoothstep(.02,.17,texture2D(tNetz,(p*.7+z*.9+vec2(uTime*.05,uTime*.03))/8.).r))*vec3(.05,.10,.10)*(.35+.65*smoothstep(0.,.3,f.r));
   // Schaumkante, am Meer mit sanften Wellen
   float e=f.r+(wv-.75)*.07;float edge=mix(.45,.40+.05*sin(uTime*.9+p.x*.25),sea);
   float foam=smoothstep(edge-.05,edge,e)*mix(.45,.75,sea)+sea*smoothstep(.02,0.,abs(e-(.10+.2*fract(uTime*.08))))*.35*(1.-fract(uTime*.08));
   c=mix(c,vec3(.88,.97,1.),clamp(foam,0.,1.));
   float kl=uKlar*smoothstep(0.,2.5,min(min(p.x,p.y-uReg2.x),min(uSize.x-p.x,uReg2.y-p.y)))*(1.-smoothstep(12.,19.,vD))*(1.-foam);c=mix(c,vec3(.02,.42,.52)+(wv-.75)*.1,kl*.75);c*=uLicht;c=mix(c,uHaze,smoothstep(uFar,uFar+uBreit,vD));
   gl_FragColor=vec4(c,mix(.93,.80,smoothstep(.2,.45,f.r))*(1.-kl*.42));
   #include <colorspace_fragment>
  }`});
 const w=new THREE.Mesh(geo,m);w.frustumCulled=false;w.renderOrder=1;scene.add(w)}

// ---------- Himmel ----------
const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthWrite:false,depthFunc:THREE.LessEqualDepth,uniforms:{tNoise:{value:noiseTex},uTime:time,uA:{value:1.7},uX:{value:0},uH:{value:.75},cH:{value:V(0,0,0)},cU:{value:V(0,0,0)},cO:{value:V(0,0,0)},cW:{value:V(1,1,1)},uWo:{value:.52},uN:{value:0},uWeich:{value:1}},
 vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 vU;uniform float uTime,uA,uX,uH,uWo,uN,uWeich;uniform vec3 cH,cU,cO,cW;
  uniform sampler2D tNoise;float n(vec2 p){return texture2D(tNoise,p/32.).r;}
  void main(){if(vU.y<uH-.12){gl_FragColor=vec4(cH,1.);
   #include <colorspace_fragment>
   return;}float y=clamp((vU.y-uH)/.3,0.,1.);vec3 c=mix(cU,cO,y);
   vec2 sp=vec2(vU.x*uA+uX*.12,vU.y)*46.,si=floor(sp);float sh=fract(sin(dot(si,vec2(127.1,311.7)))*43758.5);c+=uN*step(.9,sh)*smoothstep(.16,.02,length(fract(sp)-.5))*(.6+.4*sin(uTime*2.+sh*90.));
   vec2 mo=(vU-vec2(.78+.1*uWeich,.93-.06*uWeich))*vec2(uA,1.);float md=length(mo);c=mix(c,vec3(1.,.95,.78),uN*smoothstep(.045,.041,md)*smoothstep(.036,.04,length(mo-vec2(.02,.012))+0.));c+=uN*vec3(.2,.22,.3)*smoothstep(.16,.0,md);
   vec2 p=vec2(vU.x*uA*3.+uX+uTime*.012,vU.y*11.);float q=n(p)*.6+n(p*2.3)*.28+n(p*5.)*.12;
   c=mix(c,cW,smoothstep(uWo,uWo+.16,q)*.9);c=mix(c,mix(cH,c,smoothstep(uH-.12,uH+.14,vU.y)),uWeich);gl_FragColor=vec4(c,1.);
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
const kugel=(a,b)=>new THREE.SphereGeometry(1,a,b),ball=(d=12)=>new THREE.SphereGeometry(1,d+4,d),cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
function box(w,h,d,r=.04){r=Math.min(r,w/2.01,h/2.01,d/2.01);const s=new THREE.Shape(),x=w/2-r,y=h/2-r;
 s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:2});
 g.translate(0,0,-(d-2*r)/2);return g}
const claySaved=new Map();
function clay(key,prims,h=.024,K=.04){
 if(claySaved.has(key))return claySaved.get(key);
 const P=prims.map(p=>{const q=p.rot?new THREE.Quaternion().setFromEuler(new THREE.Euler(...p.rot)).invert():null,r=typeof p.r==='number'?[p.r,p.r,p.r]:p.r;return{...p,q,r,k:p.k??K}}),t=V(0,0,0);
 const f=(x,y,z)=>{let d=9;
  for(const p of P){let e;
   if(p.a){const[ax,ay,az]=p.a,[bx,by,bz]=p.b,ux=bx-ax,uy=by-ay,uz=bz-az,w=Math.min(1,Math.max(0,((x-ax)*ux+(y-ay)*uy+(z-az)*uz)/(ux*ux+uy*uy+uz*uz)));
    e=Math.hypot(x-ax-ux*w,y-ay-uy*w,z-az-uz*w)-(p.r1+(p.r2-p.r1)*w)}
   else{t.set(x-p.c[0],y-p.c[1],z-p.c[2]);if(p.q)t.applyQuaternion(p.q);const[a,b,c]=p.r,k0=Math.hypot(t.x/a,t.y/b,t.z/c),k1=Math.hypot(t.x/a/a,t.y/b/b,t.z/c/c);e=k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1}
   if(p.sub){const g=Math.max(p.k-Math.abs(d+e),0)/p.k;d=Math.max(d,-e)+g*g*p.k/4}
   else{const g=Math.max(p.k-Math.abs(d-e),0)/p.k;d=Math.min(d,e)-g*g*p.k/4}}
  return d};
 const lo=[9,9,9],hi=[-9,-9,-9];
 for(const p of P)if(!p.sub)for(let i=0;i<3;i++){const m=p.a?Math.max(p.r1,p.r2):p.q?Math.max(...p.r):p.r[i],u=p.a?Math.min(p.a[i],p.b[i]):p.c[i],v=p.a?Math.max(p.a[i],p.b[i]):p.c[i];lo[i]=Math.min(lo[i],u-m-2*h);hi[i]=Math.max(hi[i],v+m+2*h)}
 const n=lo.map((v,i)=>Math.ceil((hi[i]-v)/h)+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz),id=(i,j,k)=>(k*ny+j)*nx+i;
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[id(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 const pos=[],nor=[],ix=new Int32Array(nx*ny*nz).fill(-1),idx=[],E=h*.3;
 const grad=(x,y,z)=>{const a=f(x+E,y,z)-f(x-E,y,z),b=f(x,y+E,z)-f(x,y-E,z),c=f(x,y,z+E)-f(x,y,z-E),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]};
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let c=0,sx=0,sy=0,sz=0;const v=(a,b,d)=>F[id(i+a,j+b,k+d)];
  for(let e=0;e<12;e++){const ax=e>>2,u=e&1,w=(e>>1)&1,A=ax===0?[0,u,w]:ax===1?[u,0,w]:[u,w,0],B=[...A];B[ax]=1;const p=v(...A),q=v(...B);
   if(p<0!==q<0){const m=p/(p-q);sx+=A[0]+(B[0]-A[0])*m;sy+=A[1]+(B[1]-A[1])*m;sz+=A[2]+(B[2]-A[2])*m;c++}}
  if(!c)continue;
  let x=lo[0]+(i+sx/c)*h,y=lo[1]+(j+sy/c)*h,z=lo[2]+(k+sz/c)*h,g=grad(x,y,z);const d=Math.max(-h*.5,Math.min(h*.5,f(x,y,z)));x-=g[0]*d;y-=g[1]*d;z-=g[2]*d;g=grad(x,y,z);
  ix[id(i,j,k)]=pos.length/3;pos.push(x,y,z);nor.push(...g)}
 const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;flip?idx.push(a,c,b,a,d,c):idx.push(a,b,c,a,c,d)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[id(i,j,k)]<0;
  if(s!==F[id(i+1,j,k)]<0)quad(ix[id(i,j-1,k-1)],ix[id(i,j,k-1)],ix[id(i,j,k)],ix[id(i,j-1,k)],!s);
  if(s!==F[id(i,j+1,k)]<0)quad(ix[id(i-1,j,k-1)],ix[id(i-1,j,k)],ix[id(i,j,k)],ix[id(i,j,k-1)],!s);
  if(s!==F[id(i,j,k+1)]<0)quad(ix[id(i-1,j-1,k)],ix[id(i,j-1,k)],ix[id(i,j,k)],ix[id(i-1,j,k)],!s)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);
 // vorderster Punkt der Oberfläche an der Stelle x,y (für Augen und Mund)
 g.frontZ=(x,y)=>{let a=.6;while(a>-.2&&f(x,y,a)>0)a-=.004;return a};
 claySaved.set(key,g);return g}
function join(...gs){const o=new THREE.BufferGeometry();for(const k of['position','normal','color']){const a=[];for(const g of gs)for(const v of g.attributes[k].array)a.push(v);o.setAttribute(k,new THREE.Float32BufferAttribute(a,3))}return o}
const G={};
// ---------- Bäume, Büsche und Palmen: weiche Formen, Kronen aus einzelnen Blättern ----------
// weicher Stamm mit runden Wurzelfüßen
const stamm=(key,prims,h=.065,c='#a66a3a')=>({g:clay(key,prims,h,.1),c,shade:(x,y)=>.8+Math.min(.28,y*.32)});
const fuesse=(n,r,l)=>[...Array(n)].map((_,i)=>{const a=i/n*Math.PI*2;return{a:[Math.cos(a)*r*.4,.2,Math.sin(a)*r*.4],b:[Math.cos(a)*l,.02,Math.sin(a)*l],r1:r*.62,r2:r*.42}});
// Punkt der Form g, der von der Mitte c aus am ehesten in Richtung d liegt (für Blätter und Früchte)
const punkt=(g,c,d)=>{const p=g.attributes.position.array,L=Math.hypot(...d);let m=-9,o=0;for(let i=0;i<p.length;i+=3){const x=p[i]-c[0],y=p[i+1]-c[1],z=p[i+2]-c[2],q=(x*d[0]+y*d[1]+z*d[2])/Math.hypot(x,y,z)/L;if(q>m){m=q;o=i}}return[p[o],p[o+1],p[o+2]]};
// Blatt als flache Kuppel: oben gewölbt, unten flach geschlossen (sonst franst der Schatten aus), 30 statt 64 Dreiecke
const laubG=(()=>{const n=8,P=[0,1,0],N=[0,1,0],I=[];[[.72,.7],[1,-.25]].forEach(([r,y],k)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2,z=Math.cos(a)*r,x=Math.sin(a)*r*(z>0?1-z*z*.45:1),h=Math.max(y,.12),l=Math.hypot(x,h,z),q=1+k*n+i,w=1+k*n+(i+1)%n;P.push(x,y,z);N.push(x/l,h/l,z/l);k?I.push(q-n,q,w,q-n,w,w-n):I.push(0,q,w)}});for(let i=1;i<n-1;i++)I.push(n+1,n+2+i,n+1+i);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g})();
// Krone k (grob gezeichnet, g ist dieselbe Form fein zum Anlegen) mit n Blättern der Größe s, von der Mitte c aus verteilt bis zur Tiefe tief
function laub(k,g,c,n,s,tief,dark,light,blatt=laubG){const a=C(dark),b=C(light),ps=[],X=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
 for(let i=0;i<n;i++){const y=1-(i+.5)/n*tief,r=Math.sqrt(1-y*y),w=i*2.39996,x=Math.cos(w)*r,z=Math.sin(w)*r,f=a.clone().lerp(b,Math.min(1,.3+.5*(.5+.5*y)+((i*7)%5)*.07));
  const e=new THREE.Euler().setFromQuaternion(X(0,Math.atan2(x,z),0).multiply(X(Math.acos(y)-.3,0,0)).multiply(X(0,((i*13)%7-3)*.12,0)));
  ps.push({g:blatt,c:'#'+f.getHexString(),at:punkt(g,c,[x,y,z]),s,rot:[e.x,e.y,e.z]})}
 // die Krone darunter: unten dunkel, oben hell
 k=k.toNonIndexed();k.computeBoundingBox();const N=k.attributes.normal,P=k.attributes.position,u=k.boundingBox.min.y,o=k.boundingBox.max.y,F=[];
 for(let i=0;i<P.count;i++){const q=.5+.5*N.getY(i),f=a.clone().lerp(b,Math.min(1,.22+.34*(P.getY(i)-u)/(o-u)+.42*q*q));F.push(f.r,f.g,f.b)}
 k.setAttribute('color',new THREE.Float32BufferAttribute(F,3));return join(k,build(ps))}
// Blatt entlang einer Kurve f(t)=[nach außen, Höhe], Breite w, Dicke th, Falz k
function wedel({a,f,w,th,k=0,x=0,z=0,n=8,m=8,form=t=>Math.pow(Math.sin(Math.PI*Math.min(1,.12+t*.88)),.7)}){
 const P=[],I=[],ca=Math.cos(a),sa=Math.sin(a);
 for(let i=0;i<=n;i++){const t=i/n,[o,y]=f(t),[o1,y1]=f(Math.min(1,t+.01)),[o0,y0]=f(Math.max(0,t-.01)),l=Math.hypot(o1-o0,y1-y0)||1,no=(y0-y1)/l,ny=(o1-o0)/l,b=Math.max(.0015,i===n?0:w*form(t));
  for(let j=0;j<m;j++){const q=j/m*Math.PI*2,s=Math.cos(q)*b,d=Math.sin(q)*b*th-Math.abs(Math.cos(q))*b*k,O=o+no*d;P.push(x+ca*O-sa*s,y+ny*d,z+sa*O+ca*s)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=i*m+j,r=i*m+(j+1)%m;I.push(q,r,q+m,r,r+m,q+m)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
const treeBase=build([stamm('stamm',[{a:[0,.1,0],b:[0,1.05,0],r1:.2,r2:.155},...fuesse(5,.2,.32)],.095)]),[kroneK,kroneG]=[.19,.07].map(h=>clay('krone'+h,[{c:[0,1.42,0],r:[.8,.56,.8]},{c:[0,1.78,0],r:[.58,.52,.58]}],h,.25));
const treeOf=(dark,light)=>join(treeBase,laub(kroneK,kroneG,[0,1.5,0],104,[.16,.05,.205],1.68,dark,light));
G.treeK=treeOf('#c9567f','#ffbdd6');G.tree=treeOf('#14702f','#58cf52');G.tree2=treeOf('#a8761a','#f3cd48');
{ // Palme: gebogener Stamm, breite Blätter, Kokosnüsse
 const B=i=>{const t=i/6;return[.34*t*t,.05+1.74*t,0]},ps=[stamm('palme',[...[0,1,2,3,4,5].map(i=>({a:B(i),b:B(i+1),r1:.15-.05*i/6,r2:.15-.05*(i+1)/6})),{c:[0,.05,0],r:[.22,.13,.22]}],.065,'#c48d54')],x=.35,hy=1.97;
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.9,l=i%2?.98:.88;ps.push({g:wedel({a,x,w:.2,th:.16,k:.45,f:t=>[l*t*(1-.12*t),hy+.22*Math.sin(t*2.2)-.72*t*t]}),c:i%2?'#58c653':'#45b048',shade:(u,y)=>.82+.2*Math.max(0,Math.min(1,(y-hy+.5)/.7))})}
 ps.push({g:kugel(12,8),c:'#4fbb4e',at:[x,hy+.005,0],s:[.13,.075,.13]}); // Herz, wo die Blätter zusammenlaufen
 for(const a of[.5,2.5,4.5])ps.push({g:kugel(10,7),c:'#8a5a34',at:[x+Math.cos(a)*.13,hy-.1,Math.sin(a)*.13],s:.1});G.treeP=build(ps)}
const orange=(x,y,z,s=.15)=>[{g:kugel(9,6),c:'#ff8b1f',at:[x,y,z],s:[s,s*.94,s]},{g:kugel(6,4),c:'#2f8f3a',at:[x+.03,y+s*.96,z],s:[.075,.02,.045],rot:[0,.5,.3]}];
// n Früchte gleichmäßig rundherum, abwechselnd in den Höhen h: so sieht man von jeder Seite welche
const rundum=(n,h)=>[...Array(n)].map((_,i)=>{const a=i/n*Math.PI*2+.25*Math.sin(i*2.3);return[Math.cos(a),h[i%h.length],Math.sin(a)]});
const fruechte=(k,c,s,l)=>build(l.flatMap(d=>{const[x,y,z]=punkt(k,c,d);return orange(x,y-.02,z,s)}));
G.fruit=join(G.tree,fruechte(kroneG,[0,1.5,0],.15,rundum(8,[-.28,.3,-.1,.5])));
{const[g,k]=[.115,.045].map(h=>clay('busch'+h,[{c:[0,.22,0],r:[.42,.37,.42]}],h));G.bush=join(laub(g,k,[0,.22,0],46,[.1,.03,.13],1.2,'#14702f','#58cf52'),fruechte(k,[0,.22,0],.088,rundum(7,[.25,.75,.4])))}
// große, einfache Blüten
const bloom=(x,y,z,s,c,mid='#ffd23f',tilt=.35,q=6)=>{const ps=[],e=new THREE.Euler(tilt,0,0);
 for(let k=0;k<5;k++){const a=k*1.2566+.3,p=V(Math.cos(a)*s*.62,0,Math.sin(a)*s*.62).applyEuler(e);ps.push({g:ball(q),c,at:[x+p.x,y+p.y,z+p.z],s:[s*.48,s*.2,s*.42],rot:[tilt,0,0]})}
 const m=V(0,s*.14,0).applyEuler(e);ps.push({g:ball(q),c:mid,at:[x+m.x,y+m.y,z+m.z],s:[s*.32,s*.22,s*.32],rot:[tilt,0,0]});return ps};
const stone=(y0=.78)=>(x,y)=>y0+Math.min(.36,y*.6);
// Stein mit Moosmütze und zwei Blümchen
G.rock=build([{g:clay('fels',[{c:[-.04,.2,0],r:[.37,.34,.33]},{c:[.2,.14,.06],r:[.25,.22,.25]}],.072,.12),c:'#a5a9a6',shade:stone()},{g:kugel(12,8),c:'#b7bab3',at:[.34,.07,.28],s:[.14,.11,.13],shade:stone()},
 {g:clay('moos',[{c:[-.06,.46,0],r:[.25,.11,.23]},{c:[-.22,.4,.1],r:[.13,.1,.13]},{c:[.06,.42,.15],r:[.12,.1,.11]},{c:[-.07,.37,.25],r:[.08,.1,.07]},{c:[.14,.4,-.05],r:[.13,.08,.14]}],.045,.05),c:'#67b944',shade:(x,y)=>.72+y*.7},
 ...[[-.12,.57,.04],[.05,.55,-.05]].flatMap(([x,y,z])=>bloom(x,y,z,.065,'#ffffff','#ffd23f',.3,4))]);
{ // Baumstumpf: schlicht, oben gerade abgeschnitten, auf der Schnittfläche eine weiche Spirale
 const top=.372,spirale=new THREE.CatmullRomCurve3([...Array(26)].map((_,k)=>{const t=k/25,a=t*Math.PI*4.4,q=.012+.113*t;return V(Math.cos(a)*q,0,Math.sin(a)*q)}));
 G.stump_tree=build([stamm('stumpf',[{a:[0,.05,0],b:[0,.34,0],r1:.2,r2:.18},...fuesse(5,.21,.34),{sub:1,c:[0,2.35,0],r:2,k:.03}],.045),
  {g:new THREE.LatheGeometry([[.16,-.06],[.16,-.02],[.153,-.006],[.139,0],[0,.002]].map(([x,y])=>new THREE.Vector2(x,y)),26),c:'#f3d49b',at:[0,top,0]},
  {g:new THREE.TubeGeometry(spirale,60,.0075,5),c:'#dfb878',at:[0,top,0],s:[1,.5,1]}])}
G.stump_rock=build([[-.15,.1,.1],[.13,-.06,.08]].map(([x,z,r])=>({g:ball(8),c:'#a5a9a6',at:[x,r*.5,z],s:[r,r*.75,r]})));
{const[g,k]=[.06,.035].map(h=>clay('buschrest'+h,[{c:[0,.04,0],r:[.2,.14,.2]}],h));G.stump_bush=laub(g,k,[0,.04,0],20,[.075,.022,.095],1.05,'#1c7d36','#6cd860')}
// ---------- Gebautes: dick, rund, wenige Teile ----------
// Musterstück je Wegart für Vorschau und Baumenü
for(const k of WLISTE){const st=wegSteine(THREE,WART,{art:(x,y)=>x===4&&y===4?k:'',s:(x,z)=>.5+(.5-Math.max(Math.abs(x-4.5),Math.abs(z-4.5)))*1.2,y:()=>.03},[[4,4]]).translate(-4.5,0,-4.5),bo=build([{g:box(1,.06,1,.05),c:WART[k].a?WART[k].b:'#7fc04a',at:[0,0,0]}]),s2=st.toNonIndexed(),g=new THREE.BufferGeometry();for(const a of['position','normal','color']){const u=bo.attributes[a].array,v=s2.attributes[a].array,z=new Float32Array(u.length+v.length);z.set(u);z.set(v,u.length);g.setAttribute(a,new THREE.BufferAttribute(z,3))}G['path~'+k]=g}
G.path=G['path~natur'];
{const w='#e3b06a',w2='#c98f4c',ps=[];for(const x of[-.33,0,.33])ps.push({g:new THREE.CapsuleGeometry(.085,.44,5,14),c:w,at:[x,.28,0],s:[1,1,.75]});
 for(const y of[.2,.42])ps.push({g:box(1.02,.1,.07,.03),c:w2,at:[0,y,-.045]});G.fence=build(ps);
 // Zaunstücke für jede Verbindung: 1 rechts, 2 links, 4 hinten, 8 vorn
 for(let m=1;m<16;m++){const q=[{g:new THREE.CapsuleGeometry(.095,.5,5,14),c:w,at:[0,.3,0]}];for(const[b,u,v]of[[1,1,0],[2,-1,0],[4,0,-1],[8,0,1]])if(m&b){const t=v?Math.PI/2:0;q.push({g:new THREE.CapsuleGeometry(.08,.42,5,12),c:w,at:[u*.33,.27,v*.33],rot:[0,t,0],s:[1,1,.75]});for(const y of[.2,.42])q.push({g:box(.52,.1,.07,.03),c:w2,at:[u*.255-(v?.0:0),y,v*.255],rot:[0,t,0]})}G['zaun'+m]=build(q)}}
{const w='#dca05c',d='#8a5a34',ps=[{g:box(.94,.1,.46,.045),c:w,at:[0,.32,.1]},{g:box(.94,.3,.1,.045),c:w,at:[0,.6,-.15],rot:[-.15,0,0]}];
 for(const x of[-.34,.34])ps.push({g:box(.12,.3,.38,.045),c:d,at:[x,.15,.1]});G.bench=build(ps)}
G.lamp=build([{g:cyl(.15,.2,.13,20),c:'#4a5f78',at:[0,.06,0]},{g:cyl(.055,.07,1.1,14),c:'#4a5f78',at:[0,.65,0]},{g:cyl(.17,.11,.09,20),c:'#4a5f78',at:[0,1.2,0]},{g:ball(12),c:'#e0584c',at:[0,1.58,0],s:[.26,.13,.26]},{g:ball(8),c:'#ffd45e',at:[0,1.72,0],s:.055}]);
G.glow=build([{g:ball(14),c:'#fff0b0',at:[0,1.4,0],s:[.18,.2,.18]}]);
// Cosmee: acht schmale Blütenblätter, Höhe h, Größe s
const cosmee=(x,z,h,s,c,mid)=>{const ps=[{g:cyl(s*.12,s*.16,h,7),c:'#4aa843',at:[x,h/2,z]}],k=new THREE.Euler(.4,0,0),K=new THREE.Quaternion().setFromEuler(k);
 for(const a of[.5,3.5])ps.push({g:wedel({a,x,z,f:t=>[s*.9*t,.02+s*.45*Math.sin(t*2.4)],w:s*.28,th:.3,n:5,m:6}),c:'#55bd4b'});
 for(let i=0;i<8;i++){const a=i*Math.PI/4,p=V(Math.cos(a)*s*.58,0,Math.sin(a)*s*.58).applyEuler(k),e=new THREE.Euler().setFromQuaternion(K.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-a,0))));ps.push({g:ball(4),c,at:[x+p.x,h+p.y,z+p.z],s:[s*.46,s*.11,s*.24],rot:[e.x,e.y,e.z]})}
 const m=V(0,s*.1,0).applyEuler(k);ps.push({g:ball(6),c:mid,at:[x+m.x,h+m.y,z+m.z],s:[s*.26,s*.18,s*.26]});return ps};
const COSMEEN=[['#ffb3cf','#ffd23f'],['#ffffff','#ffd23f'],['#ffb480','#a8653a']];
G.flower=build([[-.22,-.16,.27],[.24,-.1,.31],[-.02,.24,.24]].flatMap(([x,z,h],i)=>cosmee(x,z,h,.18,...COSMEEN[i])));
function fieldGeo(s){const ps=[{g:box(.96,.14,.96,.06),c:'#8a5430',at:[0,.02,0]}];
 for(const x of[-.24,.24])ps.push({g:kugel(12,6),c:'#a0663b',at:[x,.07,0],s:[.19,.08,.44]});
 for(const x of[-.24,.24])for(const z of[-.22,.22]){const h=.06+s*.06;
  for(const a of[.5,2.6,4.7])ps.push({g:kugel(7,6),c:'#55c04a',at:[x+Math.cos(a)*h*.4,.13+h*.75,z+Math.sin(a)*h*.4],s:[.035+s*.011,h,.035+s*.011],rot:[Math.sin(a)*.55,0,-Math.cos(a)*.55]});
  if(s===3)ps.push({g:kugel(10,7),c:'#ff8b2b',at:[x,.15,z],s:[.1,.1,.1]})}return build(ps)}
for(let i=0;i<4;i++)G['field'+i]=fieldGeo(i);
const kit11={THREE,box,cyl,kugel},BDATEN={farbe:i=>BFARBE[i][1],hell:c=>{const q=new THREE.Color(c).lerp(new THREE.Color('#fff'),.35);return'#'+q.getHexString()}};
const beetG=g=>G[g]=G[g]||build(modell11(g,kit11,BDATEN).p);
const ROOFS=['#e8574a','#3a86d8','#f2a02e','#9a6bd0','#35ab84'];
const hausBau=(roof,wall='#fff3da',tuer='#a96a3a')=>{ // Häuschen auf 2x2 Feldern, Mitte im Ursprung
 const ps=[{g:box(1.68,.2,1.44,.09),c:'#b9b3ab',at:[0,.08,0]},{g:box(1.54,1.1,1.3,.14),c:wall,at:[0,.64,0]}];
 const tri=new THREE.Shape();tri.moveTo(-.74,0);tri.lineTo(.74,0);tri.lineTo(0,.76);tri.closePath();
 const ga=new THREE.ExtrudeGeometry(tri,{depth:1.24,bevelEnabled:false});ga.translate(0,0,-.62);ps.push({g:ga,c:wall,at:[0,1.1,0]});
 const ang=Math.atan2(.78,.76);
 for(const sd of[-1,1])for(let k=0;k<3;k++){const f=(k+.42)/3.05; // drei dicke Ziegelreihen
  ps.push({g:box(.5,.17,1.72,.08),c:roof,at:[sd*(.98-.98*f),1.0+1.0*f+.05,0],rot:[0,0,-sd*(ang-.13)],shade:()=>.9+k*.05})}
 ps.push({g:new THREE.CapsuleGeometry(.12,1.6,6,14),c:roof,at:[0,2.04,0],rot:[Math.PI/2,0,0],shade:()=>.86});
 ps.push({g:box(.3,.6,.3,.08),c:'#d98a63',at:[.5,1.84,-.32]},{g:box(.38,.13,.38,.055),c:'#fff3da',at:[.5,2.14,-.32]});
 const z=.65,disc=(x,y,zz,r,d,c)=>({g:cyl(r,r,d,24),c,at:[x,y,zz],rot:[Math.PI/2,0,0]});
 ps.push({g:box(.54,.6,.1,.045),c:'#fff',at:[0,.44,z]},disc(0,.73,z,.27,.1,'#fff'),{g:box(.4,.58,.12,.045),c:tuer,at:[0,.43,z+.02]},disc(0,.72,z+.02,.2,.12,tuer),{g:ball(8),c:'#ffd45e',at:[.12,.5,z+.1],s:.04},{g:box(.66,.1,.34,.045),c:'#cfc8bd',at:[0,.05,z+.16]});
 const win=(x,y,zz,ry=0)=>ps.push({g:box(.38,.38,.08,.035),c:'#fff',at:[x,y,zz],rot:[0,ry,0]},{g:box(.28,.28,.08,.035),c:'#8fdcff',at:[x+Math.sin(ry)*.025,y,zz+Math.cos(ry)*.025],rot:[0,ry,0]});
 win(-.51,.78,z);win(.51,.78,z);win(-.77,.78,0,-Math.PI/2);win(.77,.78,0,Math.PI/2);
 for(const x of[-.51,.51]){ps.push({g:box(.42,.13,.17,.055),c:'#c98f4c',at:[x,.52,z+.08]});for(let k=0;k<3;k++)ps.push({g:ball(8),c:['#ff7f9f','#ffffff','#ff7f9f'][k],at:[x-.12+k*.12,.62,z+.1],s:.07})}
 ps.push(disc(0,1.4,.625,.15,.08,'#fff'),disc(0,1.4,.645,.105,.08,'#8fdcff'));
 return build(ps)};
ROOFS.forEach((roof,ri)=>G['house'+ri]=hausBau(roof));
// gestaltete Häuser: Form, Dach, Wand und Tür, erst gebaut, wenn sie gebraucht werden
function hausG(k){const g='housex:'+k;if(G[g])return G[g];const[m,f,w,u]=k.split('-').map(Number),d=ROOFS[f]||ROOFS[0],wa=HWAND[w]||HWAND[0],t=HTUER[u]||HTUER[0];if(!m)return G[g]=hausBau(d,wa,t);const q=modell6('hausform'+m,{dach:d,wand:wa,tuer:t},{THREE,box,cyl,ball,G});return G[g]=q?build(q.p):G['house'+f]}
{ // Supermarkt: Ladenfront mit gestreifter Markise, auf 2x2 Feldern
 const wall='#fff3da',mint='#59bfa4',ps=[{g:box(1.86,.2,1.5,.09),c:'#b9b3ab',at:[0,.08,-.05]},{g:box(1.74,1.35,1.3,.12),c:wall,at:[0,.78,-.1]},{g:box(1.88,.2,1.44,.08),c:mint,at:[0,1.5,-.1]},{g:box(1.6,.1,1.16,.04),c:'#e9dfc8',at:[0,1.58,-.1]}];
 for(let k=0;k<8;k++)ps.push({g:box(.235,.09,.52,.04),c:k%2?'#ffffff':'#ef5b4c',at:[-.8225+k*.235,1.2,.72],rot:[.42,0,0]});
 const z=.55;
 ps.push({g:box(.92,.62,.08,.035),c:'#fff',at:[-.36,.66,z]},{g:box(.8,.5,.08,.03),c:'#8fdcff',at:[-.36,.66,z+.025]},{g:box(.5,.94,.08,.035),c:'#fff',at:[.5,.58,z]},{g:box(.38,.84,.08,.03),c:'#8fdcff',at:[.5,.57,z+.025]},{g:box(.04,.3,.06,.015),c:'#ffd45e',at:[.36,.56,z+.08]},{g:box(.66,.08,.34,.035),c:'#cfc8bd',at:[.5,.04,z+.2]});
 // Schild mit Orange
 ps.push({g:box(1.0,.46,.12,.055),c:'#fff',at:[0,1.8,.42]},{g:box(.88,.34,.12,.045),c:mint,at:[0,1.8,.445]},...orange(-.22,1.78,.53,.12),{g:ball(8),c:'#ffffff',at:[.1,1.79,.52],s:[.15,.085,.05]},{g:new THREE.ConeGeometry(.085,.13,4),c:'#ffffff',at:[.28,1.79,.52],rot:[0,0,Math.PI/2],s:[1,1,.5]},{g:ball(6),c:'#33241d',at:[.02,1.81,.565],s:.016});
 // Obstkiste vor dem Fenster
 ps.push({g:box(.62,.2,.3,.04),c:'#c98f4c',at:[-.38,.24,z+.22]});for(let k=0;k<4;k++)ps.push({g:ball(8),c:k%2?'#e8574a':'#ff9a2b',at:[-.59+k*.14,.36,z+.22+(k%2?.05:-.04)],s:.085});
 G.houseShop=build(ps)}
{ // Steg: ein Feld, Bohlen quer zur Laufrichtung
 for(const q of[0,1]){const ps=[];for(let k=0;k<4;k++)ps.push({g:box(.235,.1,.98,.035),c:k%2?'#d49a58':'#e3ad69',at:[-.375+k*.25,.02,0]});for(const z of[-.4,.4])for(const x of[-.36,.36])ps.push({g:cyl(.055,.06,.9,10),c:'#a8713b',at:[x,-.42,z]});
  const g=build(ps);if(q)g.rotateY(Math.PI/2);G['steg'+q]=g}}
const P4=Math.PI/4,disk=(x,y,z,r,d,c)=>({g:cyl(r,r,d,26),c,at:[x,y,z],rot:[Math.PI/2,0,0]});
{ // Rathaus mit Uhrturm
 const wall='#fdf3df',roof='#7a62c4',ps=[{g:box(1.88,.22,1.5,.09),c:'#b9b3ab',at:[0,.09,-.02]},{g:box(1.72,1.12,1.28,.1),c:wall,at:[0,.72,-.06]},{g:box(1.86,.16,1.42,.07),c:roof,at:[0,1.32,-.06]},{g:box(1.5,.14,1.1,.06),c:roof,at:[0,1.43,-.06]},{g:box(.62,1.05,.62,.07),c:wall,at:[0,1.9,-.06]},{g:new THREE.ConeGeometry(.56,.62,4),c:roof,at:[0,2.72,-.06],rot:[0,Math.PI/4,0]},{g:ball(8),c:'#ffd45e',at:[0,3.06,-.06],s:.07},disk(0,2.02,.25,.23,.06,'#ffd45e'),disk(0,2.02,.265,.19,.06,'#fff'),{g:box(.03,.13,.02,.008),c:'#33241d',at:[0,2.07,.3]},{g:box(.1,.03,.02,.008),c:'#33241d',at:[.045,2.02,.3]}];
 for(const x of[-.62,-.3,.3,.62])ps.push({g:cyl(.065,.075,.98,16),c:'#fff',at:[x,.7,.7]},{g:box(.18,.09,.18,.03),c:'#fff',at:[x,1.2,.7]});
 ps.push({g:box(1.6,.14,.3,.05),c:'#fff',at:[0,1.26,.68]},{g:box(.4,.72,.08,.035),c:'#9c6236',at:[0,.54,.6]},disk(0,.9,.6,.2,.08,'#9c6236'),{g:ball(8),c:'#ffd45e',at:[.12,.55,.66],s:.035},{g:box(1.1,.1,.42,.04),c:'#cfc8bd',at:[0,.06,.86]});
 for(const x of[-.46,.46])ps.push({g:box(.2,.44,.06,.028),c:'#8fdcff',at:[x,.72,.6]});for(const s of[-1,1])ps.push({g:box(.06,.4,.3,.025),c:'#8fdcff',at:[s*.86,.75,-.06]});
 G.houseRat=build(ps)}
{ // Kleiderladen: rosa, mit Kleid im Schaufenster
 const ps=[{g:box(1.86,.2,1.5,.09),c:'#b9b3ab',at:[0,.08,-.05]},{g:box(1.74,1.35,1.3,.12),c:'#ffe3ea',at:[0,.78,-.1]},{g:box(1.88,.2,1.44,.08),c:'#a78be0',at:[0,1.5,-.1]},{g:box(1.6,.1,1.16,.04),c:'#efe4f7',at:[0,1.58,-.1]}],z=.55;
 for(let k=0;k<8;k++)ps.push({g:box(.235,.09,.5,.04),c:k%2?'#ffffff':'#f07fa8',at:[-.8225+k*.235,1.2,.72],rot:[.42,0,0]},{g:ball(8),c:k%2?'#ffffff':'#f07fa8',at:[-.8225+k*.235,1.09,.94],s:[.115,.06,.05]});
 ps.push({g:box(.92,.74,.08,.035),c:'#fff',at:[.34,.62,z]},{g:box(.8,.62,.08,.03),c:'#c9ecfa',at:[.34,.62,z+.025]},{g:box(.48,.94,.08,.035),c:'#fff',at:[-.5,.58,z]},{g:box(.36,.84,.08,.03),c:'#a78be0',at:[-.5,.57,z+.025]},{g:ball(8),c:'#ffd45e',at:[-.38,.56,z+.08],s:.035},{g:box(.64,.08,.34,.035),c:'#cfc8bd',at:[-.5,.04,z+.2]});
 const dress=(x,y,zz,s,c)=>[{g:new THREE.ConeGeometry(.17*s,.34*s,16),c,at:[x,y,zz],s:[1,1,.4]},{g:box(.15*s,.15*s,.07*s,.02),c,at:[x,y+.12*s,zz]},{g:ball(7),c,at:[x-.1*s,y+.16*s,zz],s:[.055*s,.045*s,.03*s]},{g:ball(7),c,at:[x+.1*s,y+.16*s,zz],s:[.055*s,.045*s,.03*s]}];
 ps.push(...dress(.16,.56,z+.09,1.05,'#ef5b8f'),...dress(.54,.56,z+.09,1.05,'#ffc33d'),{g:box(1,.46,.12,.055),c:'#fff',at:[0,1.8,.42]},{g:box(.88,.34,.12,.045),c:'#f07fa8',at:[0,1.8,.445]},...dress(0,1.75,.53,.85,'#ffffff'));
 G.houseMode=build(ps)}
{ // Fabrik: hoher Ringelschornstein, kurzer Schornstein, Sägezahndach
 const w='#d8755a',ps=[{g:box(1.88,.2,1.56,.08),c:'#8f979f',at:[0,.08,-.05]},{g:box(1.78,1.0,1.36,.08),c:w,at:[0,.64,-.1]},{g:box(1.86,.1,1.44,.04),c:'#fff0d6',at:[0,1.15,-.1]}];
 ps.push({g:cyl(.155,.18,1.75,22),c:w,at:[-.62,1.75,-.3]});for(const[y,h]of[[2.38,.09],[2.2,.09]])ps.push({g:cyl(.172,.174,h,22),c:'#fff6e2',at:[-.62,y,-.3]});ps.push({g:cyl(.19,.19,.09,22),c:'#7d3f33',at:[-.62,2.6,-.3]},{g:cyl(.15,.17,.85,22),c:w,at:[-.2,1.5,-.3]},{g:cyl(.185,.185,.09,22),c:'#7d3f33',at:[-.2,1.93,-.3]});
 const z=new THREE.Shape();z.moveTo(0,0);z.lineTo(.46,0);z.lineTo(0,.46);z.closePath();for(const x of[-.03,.43]){const g=new THREE.ExtrudeGeometry(z,{depth:1.26,bevelEnabled:false});g.translate(x,1.18,-.73);ps.push({g,c:'#4f8fa8'},{g:box(.05,.34,1.1,.015),c:'#bfeaf7',at:[x-.01,1.38,-.1]},{g:box(.68,.07,1.34,.025),c:'#3d7389',at:[x+.24,1.43,-.1],rot:[0,0,-P4]})}
 ps.push({g:box(.66,.74,.08,.03),c:'#fff0d6',at:[.42,.46,.6]},{g:box(.54,.66,.08,.025),c:'#5b6a78',at:[.42,.44,.625]});for(const y of[.26,.44,.62])ps.push({g:box(.5,.03,.08,.01),c:'#46525f',at:[.42,y,.635]});
 for(const x of[-.62,-.22])ps.push({g:box(.32,.34,.08,.03),c:'#fff0d6',at:[x,.66,.59]},{g:box(.23,.25,.08,.02),c:'#ffe08a',at:[x,.66,.61]});
 ps.push(disk(.42,.98,.6,.13,.08,'#ffc93d'),disk(.42,.98,.62,.055,.08,'#5b6a78'));for(let i=0;i<8;i++)ps.push({g:box(.06,.06,.07,.015),c:'#ffc93d',at:[.42+Math.cos(i*P4)*.14,.98+Math.sin(i*P4)*.14,.6],rot:[0,0,i*P4]});G.houseFab=build(ps)}
{ // Hotel: drei Stockwerke mit Balkonen, blaues Dach und Leuchtschild
 const w='#fff3da',b='#4f74b8',ps=[{g:box(1.9,.2,1.56,.09),c:'#b9b3ab',at:[0,.08,-.05]},{g:box(1.74,2.55,1.3,.1),c:w,at:[0,1.42,-.12]},{g:box(1.9,.16,1.46,.06),c:b,at:[0,2.74,-.12]},{g:box(1.5,.24,1.08,.07),c:'#6b92d2',at:[0,2.9,-.12]},{g:box(1.8,.09,1.36,.03),c:'#e3c79a',at:[0,1.06,-.12]}],z=.54;
 for(const y of[1.48,2.18])for(const x of[-.54,0,.54]){ps.push({g:box(.36,.44,.08,.03),c:'#fff',at:[x,y,z]},{g:box(.27,.35,.08,.025),c:'#8fdcff',at:[x,y,z+.022]},{g:box(.44,.05,.2,.02),c:'#c98f4c',at:[x,y-.26,z+.09]},{g:box(.44,.035,.03,.012),c:'#fff',at:[x,y-.12,z+.18]});for(let i=-2;i<=2;i++)ps.push({g:cyl(.01,.01,.12,6),c:'#fff',at:[x+i*.095,y-.185,z+.18]})}
 for(const s of[-1,1])for(const y of[1.48,2.18])ps.push({g:box(.08,.38,.34,.025),c:'#8fdcff',at:[s*.86,y,-.12]});
 for(let k=0;k<6;k++)ps.push({g:box(.19,.07,.46,.03),c:k%2?'#ffffff':b,at:[-.475+k*.19,1.0,.72],rot:[.32,0,0]});
 ps.push({g:box(.66,.76,.08,.03),c:'#fff',at:[0,.55,z]},{g:box(.26,.66,.08,.025),c:'#a9713f',at:[-.145,.53,z+.025]},{g:box(.26,.66,.08,.025),c:'#a9713f',at:[.145,.53,z+.025]});for(const x of[-.05,.05])ps.push({g:ball(7),c:'#ffd45e',at:[x,.52,z+.085],s:.028});
 ps.push({g:box(.5,.03,.6,.01),c:'#d9485b',at:[0,.195,.78]},{g:box(1.12,.36,.1,.05),c:'#fff',at:[0,3.2,.2]},{g:box(1.0,.26,.1,.04),c:'#ffc93d',at:[0,3.2,.222]});for(const x of[-.4,.4])ps.push({g:cyl(.03,.03,.2,8),c:'#8795a3',at:[x,2.98,.2]});
 for(let i=0;i<5;i++)for(let k=0;k<1;k++)ps.push({g:new THREE.ConeGeometry(.075,.1,5),c:'#fff',at:[-.32+i*.16,3.22,.285],rot:[Math.PI/2,0,0],s:[1,.35,1]});
 for(const s of[-1,1])ps.push({g:cyl(.11,.085,.2,16),c:'#e8805c',at:[s*.52,.28,.72]},{g:ball(12),c:'#4fb845',at:[s*.52,.5,.72],s:[.15,.19,.15]});G.houseHotel=build(ps)}
// Holzbrücken: sanfter Bogen, breite Bohlen, rundes Geländer, Laternen an den Enden
for(const b of BRIDGES){const ps=[],L=bLen(b),B=b.q?b.x1-b.x0:b.y1-b.y0,n=Math.round(L/.42),y=x=>bArc(b,x/L+.5),tilt=x=>Math.atan2(y(x+.1)-y(x-.1),.2),R0=B/2-.02,col=['#e0a660','#d4964f','#eab573'];
 for(let i=0;i<n;i++){const x=(i+.5)*L/n-L/2;ps.push({g:box(L/n-.03,.13,B+.06,.05),c:col[i*7%3],at:[x,y(x)-.06,0],rot:[0,0,tilt(x)]});
  for(const s of[-1,1])ps.push({g:box(L/n+.05,.2,.16,.05),c:'#a86b38',at:[x,y(x)-.2,s*(R0-.05)],rot:[0,0,tilt(x)]},{g:box(L/n+.06,.11,.13,.05),c:'#c98847',at:[x,y(x)+.5,s*R0],rot:[0,0,tilt(x)]},{g:box(L/n+.05,.07,.07,.03),c:'#b97c42',at:[x,y(x)+.27,s*R0],rot:[0,0,tilt(x)]})}
 for(const s of[-1,1])if(s!==b.boot){const w=-s*Math.atan2(.1,AUFTRITT);for(const q of[.25,.75])ps.push({g:box(AUFTRITT/2-.02,.1,B-.16,.04),c:q<.5?'#d4964f':'#e0a660',at:[s*(L/2+AUFTRITT*q),.1*(1-q)-.05,0],rot:[0,0,w]})}
 const k=Math.max(3,Math.round(L/1.7));for(let i=0;i<=k;i++){const x=-L/2+.12+i*(L-.24)/k,e=!i||i===k;for(const s of[-1,1]){ps.push({g:new THREE.CapsuleGeometry(e?.12:.09,e?.8:.55,5,14),c:'#b9773e',at:[x,y(x)+(e?.3:.22),s*R0]});
   if(e)ps.push({g:ball(12),c:'#f3dca0',at:[x,y(x)+.84,s*R0],s:.13});else if(i%2)ps.push({g:cyl(.1,.12,1.9,12),c:'#8d5a30',at:[x,y(x)-1.05,s*(R0-.1)]})}}
 b.g=build(ps)}


{const kit={THREE,box,cyl,ball},g=gebaeude4(kit),d=deko4(kit);for(const k in g)G['haus_'+k]=build(g[k]);const g7=gebaeude7(kit);for(const k in g7)G['haus_'+k]=build(g7[k]);G.haus_kunsth=build(kunstHaus(kit));G.haus_forscher=build(zeltHaus(kit));G.haus_museum=build(museumHaus(kit,0));G.haus_museumg=build(museumHaus(kit,1));for(const k in d)G[k]=build(d[k])}
G.truhe=build(modell2('truhe',{THREE,box,cyl,ball}).p);
const uSchnee={value:0},SNOW='uniform float uSchnee;\n',LIEGT=(k)=>`{float sn=smoothstep(.45,.8,dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz))*uSchnee*${k};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.92,1.),sn);}`; // Schnee legt sich auf alles, was nach oben zeigt
const toy=(spec,shine,rim,warm,schnee)=>curved(new THREE.MeshPhongMaterial({vertexColors:true,specular:spec,shininess:shine}),s=>{
 if(schnee){s.uniforms.uSchnee=uSchnee;s.fragmentShader=SNOW+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+LIEGT('.92'))}
 s.uniforms.uTag=uTag;s.fragmentShader='uniform float uTag;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float rimL=1.-clamp(dot(normal,geometryViewDir),0.,1.);rimL*=rimL*rimL*(.45+.55*max(normal.y,0.));
  outgoingLight+=(diffuseColor.rgb*.75+.25)*vec3(.9,.97,1.)*rimL*${rim}*uTag+diffuseColor.rgb*vec3(1.,.72,.6)*${warm}*uTag;
  #include <opaque_fragment>`)});
const mat=toy('#30322e',22,'.32','.05',1),charMat=toy('#5c5650',34,'.42','.13'),eyeMat=toy('#3a3a3a',60,'.08','.0');
const ghost=curved(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.17}));
const glowMat=curved(new THREE.MeshBasicMaterial({vertexColors:true}));
const mesh=(g,m=mat)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
for(const b of BRIDGES){b.m=mesh(b.g);b.m.position.set((b.x0+b.x1)/2,0,(b.y0+b.y1)/2);if(b.q)b.m.rotation.y=Math.PI/2;scene.add(b.m)}
const showBridges=()=>{for(const b of BRIDGES)b.m.visible=anB(b)&&weltY(b.y0)===inselJetzt};showBridges();
// Boote an den Stegen
for(const b of STEGE){const g=mesh(build([{g:ball(18),c:'#c8443a',at:[0,.06,0],s:[.95,.3,.5]},{g:box(1.5,.07,.62,.03),c:'#e3b06a',at:[0,.24,0]},{g:box(.34,.09,.74,.03),c:'#a9713f',at:[-.35,.31,0]},{g:box(.34,.09,.74,.03),c:'#a9713f',at:[.35,.31,0]},{g:new THREE.TorusGeometry(.72,.05,8,30),c:'#fff6e2',at:[0,.25,0],rot:[Math.PI/2,0,0],s:[1.25,.7,1]},{g:cyl(.035,.04,1.5,10),c:'#8a5230',at:[.05,.95,0]},{g:new THREE.ConeGeometry(.55,1.05,3),c:'#fffaf0',at:[.05,1.15,0],rot:[0,Math.PI/2,0],s:[.05,1,.75]},{g:new THREE.ConeGeometry(.09,.2,3),c:'#ffc93d',at:[.12,1.72,0],rot:[0,0,-Math.PI/2],s:[1,1,.2]}]));g.castShadow=true;b.b=g;scene.add(g)}

// ---------- Gras, Kraut und kleine Blumen ----------
const tufts=[];
{const bl=[];for(let i=0;i<9;i++){const o=i<2?.03:.1+(i%3)*.05,h=i<2?.32:.2+(i%4)*.03;bl.push({g:wedel({a:i*2.4,f:t=>[.015+o*t*t,h*Math.sin(t*1.7)],w:.021,th:.5,n:5,m:4,form:t=>1-Math.pow(t,2.2)}),c:['#74cf52','#5cbc45','#4bae3e'][i%3],shade:(x,y)=>.8+y*1.1})}
 const blade=build(bl);
 for(const[g,n,sh]of[[blade,1100,false],...COSMEEN.map(([c,m])=>[build(cosmee(0,0,.14,.125,c,m)),140,false])]){const im=new THREE.InstancedMesh(g,mat,n);im.receiveShadow=true;im.castShadow=sh;im.frustumCulled=false;im.userData.at=[];
  for(let i=0;i<n;i++)im.userData.at.push([R(),R(),g===blade?R()*6.3:(R()-.5)*.9,.85+R()*.4]);
  tufts.push(im);scene.add(im)}}
function placeTufts(){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=V(0,1,0);
 for(const im of tufts){let k=0;for(const[u,v,a,s]of im.userData.at){const Q=REG[inselJetzt],x=u*Q.x1,z=Q.y0+v*(Q.y1-Q.y0);if(ground(Math.floor(x),Math.floor(z))!=='grass'||sample(Lm,x,z)<.62||sample(Sm,x,z)>.4||onBridge(x,z))continue;
   const o=thing(Math.floor(x),Math.floor(z));if(o&&o.k!=='stump'&&o.k!=='tree'||bodenmap[Math.floor(x)+'_'+Math.floor(z)])continue;im.setMatrixAt(k++,m.compose(V(x,heightAt(x,z),z),q.setFromAxisAngle(up,a),V(s,s,s)))}
  im.userData.n=k;im.userData.alle=im.instanceMatrix.array.slice(0,k*16);bundNeu=true}}

const rauchGeo=build([{g:ball(10),c:'#ffffff',s:.16}]),rauchMat=curved(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.75}));
// ---------- Objekte mit dem Spielstand abgleichen ----------
const objs=new Map(),leaving=[];
// ---------- Gleiches gebündelt zeichnen: was ruhig steht, liegt nicht einzeln in der Szene, sondern je Form in einem gemeinsamen Netz ----------
// gleiche Eckpunkte nur einmal rechnen
const schlankG=new WeakMap();
function schlank(g){let r=schlankG.get(g);if(r)return r;if(g.index){schlankG.set(g,g);return g}const P=g.attributes.position.array,N=g.attributes.normal.array,K=g.attributes.color.array,M=new Map(),p=[],n=[],c=[],I=[],q=(v,f)=>Math.round(v*f);
 for(let i=0;i<P.length;i+=3){const k=q(P[i],2e4)+','+q(P[i+1],2e4)+','+q(P[i+2],2e4)+','+q(N[i],60)+','+q(N[i+1],60)+','+q(N[i+2],60)+','+q(K[i],250)+','+q(K[i+1],250)+','+q(K[i+2],250);let j=M.get(k);if(j===undefined){j=p.length/3;M.set(k,j);p.push(P[i],P[i+1],P[i+2]);n.push(N[i],N[i+1],N[i+2]);c.push(K[i],K[i+1],K[i+2])}I.push(j)}
 r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(p,3));r.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));r.setAttribute('color',new THREE.Float32BufferAttribute(c,3));r.setIndex(I);schlankG.set(g,r);return r}
const buende=new Map(),bK=new THREE.Sphere(),bP=new THREE.Vector3(),bSm=new THREE.Matrix4();
// Liegt der Punkt (mit Umkreis r) im Bild? Rechnet die Krümmung der Insel mit ein
let siT=1,siA=1;function imBild(x,y,z,r){bP.set(x,y,z).applyMatrix4(camera.matrixWorldInverse);const w=-bP.z,d=Math.max(0,w-bend.uFocus.value),v=bP.y-bend.uBend.value*d*d;return w>-r&&w<scene.fog.far+r&&Math.abs(bP.x)<w*siT*siA+r*1.12&&Math.abs(v)<w*siT+r*1.12}let bundNeu=true,bundBlick=null;
function bund(g,m){const k=g.uuid+m.id;let b=buende.get(k);if(!b)buende.set(k,b={g:schlank(g),m,sicht:[],nur:[],im:null,voll:0});return b}
// zuerst die Dinge im Bild, dahinter die, von denen nur der Schatten ins Bild fallen kann
function bundNetz(b){const n=b.sicht.length+b.nur.length;if(!n){if(b.im)b.im.visible=false;return}if(b.voll<n){if(b.im){scene.remove(b.im);b.im.dispose()}b.voll=Math.max(8,Math.ceil(n*1.5));const im=b.im=new THREE.InstancedMesh(b.g,b.m,b.voll);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.castShadow=im.receiveShadow=b.m===mat;im.onBeforeShadow=()=>{im.count=b.alle};im.onAfterShadow=()=>{im.count=b.vorn};scene.add(im)}
 const im=b.im;let i=0;for(const l of[b.sicht,b.nur])for(const m of l)im.setMatrixAt(i++,m.matrixWorld);b.vorn=b.sicht.length;b.alle=n;im.count=b.vorn;im.visible=true;im.instanceMatrix.needsUpdate=true}
function buendeln(){const c=camera,s=sun.target.position,a=bundBlick;if(!bundNeu&&a&&Math.abs(a.x-c.position.x)+Math.abs(a.y-c.position.y)+Math.abs(a.z-c.position.z)<.45&&Math.abs(a.q.dot(c.quaternion))>.99996&&Math.abs(a.f-c.fov)<.5&&a.v===c.aspect&&a.s===s.x+'|'+s.z)return;
 bundBlick={x:c.position.x,y:c.position.y,z:c.position.z,q:c.quaternion.clone(),f:c.fov,v:c.aspect,s:s.x+'|'+s.z};
 if(bundNeu){for(const o of objs.values()){const m=o.m,u=m.userData,ruht=u.pop>=1&&!fade.has(o)&&!o.frei&&!u.rauch;if(ruht){m.updateMatrixWorld(true);if(m.parent)scene.remove(m)}else if(!m.parent)scene.add(m);o.ruht=ruht}bundNeu=false}
 for(const b of buende.values())b.sicht.length=b.nur.length=0;siT=Math.tan(c.fov*Math.PI/360);siA=c.aspect;for(const q of landStueck){if(!q.an)continue;let da=false;for(let z=q.y0;z<=q.y1+.1&&!da;z+=(q.y1-q.y0)/4)for(let x=q.x0;x<=q.x1+.1&&!da;x+=(q.x1-q.x0)/4)da=imBild(x,-.2,z,2.6);q.m.visible=da}sun.updateMatrixWorld();sun.target.updateMatrixWorld();bSm.copy(sun.shadow.matrix);sun.shadow.updateMatrices(sun);sun.shadow.matrix.copy(bSm);const sF=sun.shadow.getFrustum(); // die Schattenmatrix bleibt, bis die Schatten wirklich neu gezeichnet sind

 for(const o of objs.values()){if(!o.ruht)continue;const m=o.m,p=m.position;if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();bK.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);bK.radius+=.45;const da=imBild(bK.center.x,bK.center.y,bK.center.z,bK.radius);if(!da&&!sF.intersectsSphere(bK))continue;const k=da?'sicht':'nur';bund(m.geometry,m.material)[k].push(m);for(const l of m.children)if(l.isMesh&&da)bund(l.geometry,l.material).sicht.push(l)}
 for(const b of buende.values())bundNetz(b);
 // Gräser und Blumen: nur die im Bild
 for(const im of tufts){const A=im.userData.alle,Z=im.instanceMatrix.array;if(!A)continue;const n=Math.round(im.userData.n*GFX[level].gras);let k=0;for(let i=0;i<n;i++){const o=i*16;if(!imBild(A[o+12],A[o+13],A[o+14],.7))continue;for(let j=0;j<16;j++)Z[k*16+j]=A[o+j];k++}im.count=k;im.instanceMatrix.needsUpdate=true}}
const zaunG=g=>G[g]||(G[g]=build(modell6(g,'',{THREE,box,cyl,ball,G}).p));
function look(o,x,y){const k=o.k;
 if(k==='tree'){const z=zone(x,y);if((z==='ost'||y>=48&&x>47&&y<74)&&!fruity(x,y))return'treeK';if(z==='sued'||z==='insel'||y>80&&ground(x,y)==='sand')return'treeP'}
 if(k==='steg')return'steg'+(ground(x-1,y)!=='water'||ground(x+1,y)!=='water'||isSteg(x-1,y)||isSteg(x+1,y)?0:1);
 if(k==='fence'){const a=zaunArt(o),m=zaunMaske(x,y);return a==='holz'?'zaun'+m:'zaun_'+a+'~'+m}
 if(k==='rathaus')return'houseRat';if(LADEN[k]||FREIZEIT[k]||mk(k)==='museum')return'haus_'+k;if(istDeko(k))return dekoIt(o.d)?'mb:'+o.d+(o.f&&dekoIt(o.d).farben?.[o.f]?'~'+o.f:'')+':'+(o.r|0):'d_'+o.d;
 if(k==='boutique')return'houseMode';if(k==='fabrik')return'houseFab';if(k==='hotel')return'houseHotel';
 if(k==='tree')return fruity(x,y)?'fruit':rnd(x+5,y+61)<.3?'tree2':'tree';
 if(k==='stump')return'stump_'+o.was;
 if(k==='field')return beetForm(o,x,y);
 if(k==='shop')return'houseShop';
 if(k==='house'){const f=dachNr(x,y),m=o.m|0,w=o.w|0,u=o.u|0;return m||w||u?'housex:'+[m,f,w,u].join('-'):'house'+f}
 return k==='part'||k==='path'?'':k}
// ---------- Wege: Maske für das Sandbett und die Steine, in Stücken von 8x8 Feldern ----------
const wegM=new Map(),WS=8;let wegStand='';
function wegBau(q,Q){const st=[tilesV,bodenV,landCheck.v,q].join();if(st===wegStand)return false;wegStand=st;let neu=false;const art=new Map(),an=(x,y)=>art.get(y*W+x)||'';
 for(const h in tiles){const[x,y]=h.split('_').map(Number);if(y<Q.y0||y>=Q.y1)continue;const a=wegAuf(x,y);if(a)art.set(y*W+x,a)}
 const maske=(x,y)=>an(x,y)?255:[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>an(x+a,y+b))&&(bodenmap[x+'_'+y]||INNEN.includes(basis(thing(x,y))?.k)||tiles[x+'_'+y]?.k==='steg')?255:0;
 for(let y=Q.y0;y<Q.y1;y++)for(let x=0;x<Q.x1;x++){const o=(y*W+x)*4,a=an(x,y);let k=a;if(!k&&art.size)for(const[u,v]of[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]])if(k=an(x+u,y+v))break;const m=k?maske(x,y):0,r=k?WLISTE.indexOf(k)+1:0,g=a?255:0;if(pathData[o]!==m||wegData[o]!==r||wegData[o+1]!==g){pathData[o]=m;wegData[o]=r;wegData[o+1]=g;neu=true}}
 if(neu){pathTex.needsUpdate=wegTex.needsUpdate=true}
 const P=(x,y)=>x<0||y<0||x>=W||y>=H?0:pathData[(y*W+x)*4]/255,s=(x,z)=>{const u=x-.5,v=z-.5,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return(P(i,j)*(1-a)+P(i+1,j)*a)*(1-b)+(P(i,j+1)*(1-a)+P(i+1,j+1)*a)*b};
 const da=new Set();for(let cy=Math.floor(Q.y0/WS);cy*WS<Q.y1;cy++)for(let cx=0;cx*WS<Q.x1;cx++){const f=[];let sig='';for(let y=cy*WS-1;y<=cy*WS+WS;y++)for(let x=cx*WS-1;x<=cx*WS+WS;x++){const a=an(x,y);sig+=(a?WLISTE.indexOf(a)+1:0)+(P(x,y)?'x':'');if(a&&y>=cy*WS&&y<cy*WS+WS&&x>=cx*WS&&x<cx*WS+WS)f.push([x,y])}if(!f.length)continue;
  const k=cx+'_'+cy;da.add(k);sig+=landCheck.v;const alt=wegM.get(k);if(alt?.sig===sig)continue;if(alt){scene.remove(alt.m);alt.m.geometry.dispose()}const m=mesh(wegSteine(THREE,WART,{art:an,s,y:heightAt},f),charMat);m.castShadow=false;m.geometry.computeBoundingSphere();m.geometry.boundingSphere.radius+=6;scene.add(m);wegM.set(k,{m,sig});neu=true}
 for(const[k,o]of wegM)if(!da.has(k)){scene.remove(o.m);o.m.geometry.dispose();wegM.delete(k);neu=true}
 return neu}
// ---------- Rampen vom Ufer auf die Stege ----------
// Sichtbar nur, wo die ganze Stegkante auf freien Strand stößt. Auf Straßen, Wegen und an Ecken liegt keine, dort gleitet die Figur nur weich hinauf (standAt).
let rampen=null,rampenStand='',rampenSig='';
function rampenBau(q,Q){const st=[tilesV,landCheck.v,q].join();if(st===rampenStand)return false;rampenStand=st;const l=[];
 const passt=(x,y,i,j)=>{const a=x+i,b=y+j,o=thing(a,b),X=x+.5+i*.5,Z=y+.5+j*.5,u=heightAt(X+i*RAMPE,Z+j*RAMPE);return ground(a,b)==='sand'&&!bodenmap[a+'_'+b]&&(!o||o.k==='stump'||o.k==='flower')&&!onBridge(a+.5,b+.5)&&heightAt(X+i*.06,Z+j*.06)<-.05&&u>-.2&&[-.4,.4].every(s=>heightAt(X+i*RAMPE+j*s,Z+j*RAMPE+i*s)>-.3)};
 for(const h in tiles){if(tiles[h].k!=='steg')continue;const[x,y]=h.split('_').map(Number);if(y<Q.y0||y>=Q.y1)continue;
  for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){if(!isSteg(x-i,y-j)||!passt(x,y,i,j))continue;
   // die ganze Kante links und rechts davon muss ebenso passen
   let ok=true;for(const s of[1,-1])for(let k=s,a,b;ok&&isSteg(a=x+j*k,b=y+i*k)&&!isSteg(a+i,b+j);k+=s)ok=passt(a,b,i,j);if(!ok)continue;
   const X=x+.5+i*.5,Z=y+.5+j*.5;l.push([X,Z,i,j,stegFuss(X+i*RAMPE,Z+j*RAMPE)])}}
 const sig=JSON.stringify(l);if(sig===rampenSig)return false;rampenSig=sig;if(rampen){scene.remove(rampen);rampen.geometry.dispose();rampen=null}
 if(l.length){const ps=[];for(const[X,Z,i,j,e]of l){const w=Math.atan2(.075-e,RAMPE),n=3,b=Math.hypot(RAMPE,.075-e)/n;for(let k=0;k<n;k++){const u=(k+.5)/n,y=.075+(e-.075)*u-.05;ps.push({g:i?box(b-.015,.1,.94,.035):box(.94,.1,b-.015,.035),c:k%2?'#d49a58':'#e3ad69',at:[X+i*RAMPE*u,y,Z+j*RAMPE*u],rot:i?[0,0,-i*w]:[j*w,0,0]})}}
  rampen=mesh(build(ps));rampen.frustumCulled=false;scene.add(rampen)}return true}
const p0=()=>+mode||0;
let first=true,shadowDirty=true,shadowTick=0;
function sync(){
 let changed=false;landCheck();const q=p0()?meineWelt():0,Q=REG[q];if(q!==inselJetzt||first){inselJetzt=q;zeigeInsel(q);showBridges();for(const[k,o]of objs)if(weltY(o.y)!==q){scene.remove(o.m);objs.delete(k)}first=changed=true}
 if(landCheck.v!==terraV[q]){if(terraV[q]||landCheck.v>1)rebuild(q);terraV[q]=landCheck.v;showBridges();changed=true}
 for(let y=Q.y0;y<Q.y1;y++)for(let x=0;x<Q.x1;x++){
  if(GR[y*W+x]==='water'&&!tiles[x+'_'+y]&&!objs.has(y*W+x))continue
  const o=thing(x,y),key=y*W+x,g=o?look(o,x,y):'',have=objs.get(key);
  if((have?have.g:'')===g)continue;changed=true;
  if(have){objs.delete(key);const grow=/^(field|zaun)/.test(have.g)&&g.slice(0,4)===have.g.slice(0,4);
   if(first||grow)scene.remove(have.m);else{have.m.material=mat;scene.add(have.m);leaving.push({m:have.m,t:0,fall:/^(tree|fruit)/.test(have.g),dir:R()<.5?-1:1})}}
  const mb=g.startsWith('mb:')&&g.split(':');if(g.startsWith('housex:'))hausG(g.slice(7));else if(g.startsWith('zaun_'))zaunG(g);else if(g.startsWith('field_'))beetG(g);if(!g||!mb&&!G[g])continue;
  const m=mb?furnMesh(mb[1]):mesh(G[g]),r=rnd(x+3,y+8),c=o.k==='museumg'?2:BIG.includes(o.k)||o.k==='dekob'?1:.5,cz=o.k==='museumg'?2:o.k==='dekob'?.5:o.k==='dekov'?1:c;
  m.position.set(x+c,0,y+cz);m.position.y=g.startsWith('steg')?0:heightAt(x+c,y+cz);if(mb)m.rotation.y=mb[2]*Math.PI/2;
  if(!mb&&/tree|fruit|bush|rock/.test(g)){m.rotation.y=(r-.5)*(g==='treeP'?1.6:6.28);const s=.92+r*.2;m.userData.s=s}
  if(g==='houseFab')m.userData.rauch=[0,1,2,3].map(i=>{const q=mesh(rauchGeo,rauchMat);q.castShadow=q.receiveShadow=false;m.add(q);return q});
  if(g==='lamp'){const l=new THREE.Mesh(G.glow,glowMat);m.add(l)}
  const fresh=!first&&!(have&&/^(field|zaun)/.test(have.g));m.userData.pop=fresh?0:1;m.scale.setScalar(fresh?.01:m.userData.s||1);
  if(mb&&STADT[o.d]&&NKATS[STADT[o.d].kat]&&STADT[o.d].w*STADT[o.d].d<2&&!STADT[o.d].sit)m.rotation.y+=(r-.5)*.9;
  scene.add(m);objs.set(key,{g,m,x,y,ly:mb&&LICHTY[o.d]})}
 if(wegBau(q,Q))changed=true;if(rampenBau(q,Q))changed=true;
 if(bodenStand!==bodenV+'|'+q+landCheck.v){bodenStand=bodenV+'|'+q+landCheck.v;let n=0;for(const k in bodenmap){n=1;break}if(n)bodenAn();bodenDaten(bodenData,W,Q);eckDaten(wegData,bodenData,W,Q);wegTex.needsUpdate=true;bodenTex.needsUpdate=true;changed=true}
 if(changed){placeTufts();shadowDirty=bundNeu=true}
 first=false}
// ---------- Figuren ----------
// Frisuren als Knetformen; Kopfmitte = Ursprung, Blick nach +z
const FACE=ears=>clay('kopf'+ears,[{c:[0,.01,0],r:[.262,.285,.255]},{c:[0,-.105,.012],r:[.232,.198,.222]},...(ears?[-1,1].map(s=>({c:[s*.268,-.065,-.015],r:[.05,.066,.036],k:.03})):[]),{c:[0,-.112,.243],r:[.021,.022,.028],k:.035}],.028,.09);
function HAIR(h){
 const side=(x1,y1,z1,r1,r2)=>[-1,1].map(s=>({a:[s*.23,.14,.05],b:[s*x1,y1,z1],r1,r2}));
 const base=[{c:[0,.05,-.035],r:[.33,.288,.305]},{c:[0,.02,-.09],r:[.318,.25,.255]},{c:[0,-.12,.33],r:[.268,.29,.27],sub:1,k:.03}];
 // Pony: drei dicke Strähnen aus einem Scheitel
 const fringe=[{a:[.09,.27,.11],b:[-.235,.125,.165],r1:.1,r2:.05},{a:[.05,.27,.16],b:[-.075,.185,.245],r1:.07,r2:.036},{a:[.12,.26,.11],b:[.25,.115,.15],r1:.092,r2:.05}].map(p=>({...p,k:.035}));
 const st={
  0:[{a:[.02,.29,-.07],b:[-.07,.4,.0],r1:.1,r2:.022,k:.09},...[-1,1].flatMap(s=>[{a:[s*.2,-.02,-.16],b:[s*.29,-.15,-.17],r1:.09,r2:.03}]),{a:[0,-.03,-.24],b:[0,-.19,-.27],r1:.11,r2:.035}],
  1:[...side(.292,-.17,.02,.1,.085),{c:[0,-.09,-.13],r:[.31,.21,.22]},...[-1,1].map(s=>({a:[s*.27,-.17,.0],b:[s*.31,-.245,.05],r1:.08,r2:.03}))],
  2:side(.265,-.03,.0,.08,.04),
  3:[...side(.265,-.03,.0,.08,.04),{c:[0,.37,-.11],r:[.145,.125,.14],k:.02}],
  4:[...side(.295,-.2,.02,.1,.07),{a:[0,.0,-.16],b:[0,-.38,-.2],r1:.26,r2:.15},...[-1,1].flatMap(s=>[{a:[s*.2,-.1,-.12],b:[s*.25,-.42,-.12],r1:.12,r2:.035},{a:[s*.08,-.2,-.24],b:[s*.1,-.52,-.22],r1:.12,r2:.03}])]}[h]||[];
 return clay('haar'+h,[...base,...st.map(p=>({k:.045,...p})),...fringe],.027,.05)}
const lathe=(pts,n=28)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);
const tone=(c,f)=>'#'+C(c).multiplyScalar(f).getHexString();
let KL=null;
// Haar, das durch den Hut stechen würde, wird nach innen gelegt. Von der Kopfmitte aus gilt: hinter der ersten Hutfläche darf kein Haar liegen.
const haarC=new Map();function haarUnterHut(t,h,G0,ps){const key=t+h;if(haarC.has(key))return haarC.get(key);const H=build(ps),P=H.attributes.position,I=H.index,n=I?I.count:P.count,at=i=>{const k=I?I.getX(i):i;return[P.getX(k),P.getY(k)-.14,P.getZ(k)+.03]},T3=[];
 for(let i=0;i<n;i+=3){const a=at(i),b=at(i+1),c=at(i+2),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];T3.push([a,u,v])}
 const g=G0.clone(),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i)*.885,y=q.getY(i)*1.03+.012-.14,z=q.getZ(i)*.97+.03,d=Math.hypot(x,y,z);if(d<.08||y<-.16)continue;let m=d+.012;
  for(const heb of/^stroh/.test(t)?[0,.09,.18]:[0]){const f=Math.hypot(x,z)/d||1,Y=Math.min(.98,y/d+heb*f),sc=Math.sqrt(1-Y*Y)/f,X=x/d*sc,Z=z/d*sc; // auch knapp unter der Krempe nachgeben
  for(const[a,u,v]of T3){const px=Y*v[2]-Z*v[1],py=Z*v[0]-X*v[2],pz=X*v[1]-Y*v[0],D=u[0]*px+u[1]*py+u[2]*pz;if(D>-1e-9&&D<1e-9)continue;const w=1/D,U=-(a[0]*px+a[1]*py+a[2]*pz)*w;if(U<-.001||U>1.001)continue;const rx=-a[1]*u[2]+a[2]*u[1],ry=-a[2]*u[0]+a[0]*u[2],rz=-a[0]*u[1]+a[1]*u[0],V1=(X*rx+Y*ry+Z*rz)*w;if(V1<-.001||U+V1>1.001)continue;const e=(v[0]*rx+v[1]*ry+v[2]*rz)*w;if(e>.05&&e<m)m=e}}
  if(m<d+.012){const k=Math.max(.05,m-.014)/d;q.setXYZ(i,x*k/.885,(y*k+.14-.012)/1.03,(z*k-.03)/.97)}}
 q.needsUpdate=true;haarC.set(key,g);return g}
function makeChar(c){KL=KL||kleidung({THREE,box,cyl,ball,lathe,clay,bloom});
 const g=new THREE.Group(),L=c.look,skin=L.s,hair=L.c,fit=L.o||0,neo='#2f3a46',ctx={f:c.col,t:tone,haut:L.s,haar:L.c},O0=KL.ober[fit]?.(ctx),OFEST=O0&&KL.ober[fit]({...ctx,f:'#010203'}).c!=='#010203',O=OFEST&&L.oc?(()=>{const e=c=>c&&faerben([{c}],L.oc,L.s,O0.c)[0].c;return{...O0,c:e(O0.c),arme:e(O0.arme),kragen:e(O0.kragen),buend:e(O0.buend),bein:e(O0.bein),p:faerben(O0.p,L.oc,L.s,O0.c)}})():O0,HO0=fit===5?null:KL.hose[L.l]?.(ctx),HF=HO0&&(HO0.c||HO0.rock?.[0].c),HO=HO0&&L.lc?{...HO0,c:HO0.c&&faerben([{c:HO0.c}],L.lc,0,HF)[0].c,b:faerben([{c:HO0.b}],L.lc,0,HF)[0].c,l:typeof HO0.l==='function'?s=>faerben(HO0.l(s),L.lc,0,HF):faerben(HO0.l,L.lc,0,HF),p:faerben(HO0.p,L.lc,0,HF),rock:faerben(HO0.rock,L.lc,0,HF)}:HO0,SU0=KL.schuh[L.u]?.(ctx),SU=SU0&&faerben(SU0,L.uc,L.s),kleid=fit===1||fit===4||!!O?.schnitt&&O.schnitt!=='jacke',shirt=fit===5?neo:c.col,cream='#fff4dd',denim=!HO0&&L.lc||'#4a78b8',
  part=(ps,p=g,at,m0=charMat)=>{const m=mesh(build(ps),m0);if(at)m.position.set(...at);p.add(m);return m};
 // Beine: kurze Stummel mit runden Schuhen
 const beinF=HO?HO.c||skin:O?.bein||(fit===1||O?.schnitt&&O.schnitt!=='mantel'&&O.schnitt!=='jacke'?skin:fit===2?denim:fit===5?neo:L.lc||'#54688c');
 const leg=x=>part([...(HO?.kurz?[{g:cyl(.062,.062,.15,16),c:skin,at:[0,-.045,0]},{g:cyl(.071,.073,.075,16),c:HO.c,at:[0,-.006,0]}]:[{g:cyl(.066,.066,.15,16),c:beinF,at:[0,-.045,0]}]),...(typeof HO?.l==='function'?HO.l(Math.sign(x)):HO?.l||[]),
  ...(SU||[{g:KL.flach(clay('schuh',[{c:[0,-.128,.045],r:[.077,.06,.098]},{a:[0,-.13,-.012],b:[0,-.105,-.008],r1:.076,r2:.07}],.024,.035)),c:L.uc||'#8a4f2e'},{g:cyl(1,1,1,22),c:L.uc?tone(L.uc,.55):'#5e3420',at:[0,-.185,.024],s:[.079,.026,.125]}])],g,[x,.2,0]);
 const legL=leg(-.08),legR=leg(.08);
 const body=new THREE.Group();body.position.y=.205;g.add(body);
 // Kleidung: glatte Glockenformen mit einem einzigen Zierstreifen
 const D=[1,1,.88],top=(...low)=>lathe([[0,.0],...low,...KL.oben]);
 if(O)part([{g:KL.schnitt[O.schnitt||'normal'](),c:O.c,s:D},...O.p],body);
 else if(fit===1)part([{g:top([.176,-.03],[.198,-.02],[.2,.005],[.164,.1],[.14,.17]),c:shirt,s:D},{g:lathe([[.194,-.034],[.207,-.02],[.21,.01],[.2,.036],[.186,.042]]),c:tone(shirt,.55),s:D},{g:lathe([[.135,.148],[.156,.154],[.152,.192],[.135,.198]]),c:cream,s:D}],body);
 else if(fit===5)part([{g:top([.13,0],[.154,.012],[.158,.045],[.145,.14]),c:neo,s:D},...[.1,.2].map(y=>({g:lathe([[.13,y-.02],[.163-y*.03,y-.012],[.163-y*.03,y+.028],[.13,y+.036]]),c:c.col,s:D}))],body);
 else if(fit===4){part([{g:top([.15,-.05],[.176,-.04],[.178,-.01],[.152,.13]),c:shirt,s:D},{g:lathe([[.17,-.055],[.186,-.042],[.187,-.012],[.172,-.004]]),c:tone(shirt,.72),s:D},KL.leiste(tone(shirt,.72),.016,.01,'mantel'),...[.06,.16,.26,.34].map(y=>KL.knopf(0,y,cream,.016,.013,'mantel'))],body)}
 else part([{g:top([.13,0],[.154,.012],[.158,.045],[.145,.14]),c:shirt,s:D},...(fit===2?[{g:lathe([[0,-.012],[.138,-.012],[.163,.002],[.168,.045],[.157,.15],[.142,.156]]),c:denim,s:D},KL.bahn(.13,.29,KL.lin(-.094,-.078),KL.lin(.094,.078),denim,.014),KL.bahn(.165,.225,-.04,.04,tone(denim,.86),.019),...[1,-1].flatMap(h=>[-1,1].map(x=>KL.bahn(h>0?.262:.13,.392,h>0?x*.06-.016:t=>x*(.03+.03*t)-.016,h>0?x*.06+.016:t=>x*(.03+.03*t)+.016,denim,h>0?.018:.01,'normal',h))),...[-1,1].map(x=>KL.knopf(x*.06,.272,'#ffd45e',.016,.02))]:fit===3?[[.03,.166,.163],[.115,.159,.155],[.2,.16,.162]].map(([y,a,b])=>({g:lathe([[a-.02,y-.005],[a,y],[b,y+.034],[b-.02,y+.04]]),c:cream,s:D})):[{g:lathe([[.14,.075],[.163,.082],[.158,.122],[.138,.129]]),c:cream,s:D}])],body);
 if(HO&&!kleid&&fit!==2&&fit!==25)part([...(HO.rock?HO.rock:[]),KL.bund(HO.b),...(O?.schnitt?[]:HO.p||[])],body);
 part([{g:cyl(.056,.062,.12,16),c:skin,at:[0,.42,0]},{g:new THREE.TorusGeometry(.076,.024,10,26),c:O?.kragen||(fit===2?tone(shirt,.8):cream),at:[0,.395,0],rot:[Math.PI/2,0,0]}],body);
 // Arme mit Fäustling-Händen und Daumen
 const kurz=fit===1||O?.aerm==='kurz'||O?.aerm==='frei',aermF=O?O.aerm==='frei'?skin:O.arme||O.c:shirt;
 const arm=s=>part([{g:O?.aerm==='weit'?KL.aerm.weit():lathe(O?.aerm==='frei'?[...KL.glatt([[0,.044],[.02,.041],[.035,.03],[.043,.008],[.045,-.03],[.044,-.07],[.04,-.11]]),[0,-.12]].reverse():kurz?[...KL.glatt([[0,.047],[.021,.044],[.038,.033],[.049,.014],[.055,-.01],[.062,-.045],[.067,-.076],[.065,-.09],[.056,-.096]]),[0,-.085]].reverse():[...KL.glatt([[0,.046],[.02,.043],[.036,.033],[.046,.015],[.051,-.008],[.056,-.06],[.062,-.12],[.066,-.166],[.064,-.18],[.055,-.186]]),[0,-.165]].reverse(),24),c:aermF},...(O?.buend?[KL.buend(O.buend)]:[]),{g:clay('hand'+s+(kurz?1:0),[...(kurz?[{a:[0,-.06,0],b:[0,-.18,0],r1:.042,r2:.038}]:[]),{c:[0,-.212,0],r:[.036,.055,.048]},{a:[0,-.225,.004],b:[0,-.27,.014],r1:.034,r2:.022},{a:[-s*.012,-.2,.035],b:[-s*.024,-.232,.066],r1:.02,r2:.015,k:.015}],.016,.025),c:skin}],body,[s*.126,.328,0]);
 const armL=arm(-1),armR=arm(1);if(O?.aerm!=='frei'&&(!O?.arme||O.arme===O.c))for(const[a,s]of[[armL,-1],[armR,1]])naht(a.geometry,s);armL.rotation.z=-.4;armR.rotation.z=.4;
 const head=new THREE.Group();head.position.y=.705;body.add(head);head.scale.setScalar(.95);
 // Haut mit weich eingefärbten Wangen
 const F=FACE(L.h!==1&&L.h!==4), // unter Bob und langem Haar liegen die Ohren verdeckt
  sk=C(skin),bl=C(skin).lerp(C('#ff6a5a'),.42),hd=build([{g:F,c:skin}]);
 {const p=hd.attributes.position,k=hd.attributes.color;for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i))-.158,y=p.getY(i)+.135,w=p.getZ(i)>0?Math.exp(-(x*x/.0024+y*y/.0013)):0,q=sk.clone().lerp(bl,w);k.setXYZ(i,q.r,q.g,q.b)}}
 {const m=mesh(hd,charMat);head.add(m)}
 const lip=[-1,-.5,0,.5,1].map(q=>{const x=q*.043,y=-.188+.017*q*q;return V(x,y,F.frontZ(x,y)+.001)});
 part([{g:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lip),16,.0085,7),c:'#9c3f2c'},...[0,4].map(i=>({g:ball(6),c:'#9c3f2c',at:lip[i].toArray(),s:.0085}))],head);
 // hohe, ovale Knopfaugen mit einem Lichtpunkt
 const eyes=[];for(const s of[-1,1]){const x=s*.088,y=-.045,e=part([{g:ball(16),c:'#15110f',s:[.0275,.062,.014]}],head,[x,y,F.frontZ(x,y)-.002],eyeMat);e.rotation.y=s*.33;eyes.push(e);
  const q=[[.052,.052],[.074,.066],[.098,.071],[.121,.064],[.138,.05]].map(([a,b])=>V(s*a,b,F.frontZ(s*a,b)+.002));
  part([{g:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),14,.0095,8),c:tone(hair,.6)},...[0,4].map(i=>({g:ball(6),c:tone(hair,.6),at:q[i].toArray(),s:.0095}))],head)}
 const crownG=new THREE.Group();crownG.scale.set(.885,1.03,.97);crownG.position.y=.012;head.add(crownG);
 const deckt=['stroh','muetze','kappe','fischer',...KL.deckt].includes(L.t),hh=deckt&&(L.h===3||L.h===0)?2:L.h; // unter Hüten liegt das Haar flach
 // ---- Accessoires
 const PI=Math.PI,cap=(r,k)=>{const q=new THREE.SphereGeometry(r,28,14,0,PI*2,0,PI*k);return q};
 const hat={
  stroh:()=>[{g:lathe([[.27,.0],[.5,-.015],[.525,.0],[.5,.02],[.31,.035]].reverse(),36),c:'#f0cf7a',at:[0,.17,-.03],rot:[-.12,0,0]},{g:lathe([[.318,-.03],[.318,.1],[.27,.2],[.16,.245],[0,.255]],32),c:'#f5d98d',at:[0,.18,-.03],rot:[-.12,0,0]},{g:lathe([[.31,.02],[.332,.025],[.33,.085],[.305,.09]],32),c:shirt,at:[0,.18,-.03],rot:[-.12,0,0]}],
  muetze:()=>[{g:cap(1,.5),c:shirt,at:[0,.1,-.03],rot:[-.14,0,0],s:[.352,.385,.362]},{g:new THREE.TorusGeometry(.328,.05,12,32),c:cream,at:[0,.125,-.03],rot:[PI/2-.14,0,0],s:[1,1.02,1.1]},{g:ball(12),c:cream,at:[0,.51,-.09],s:.085}],
  kappe:()=>[{g:cap(1,.5),c:shirt,at:[0,.11,-.03],rot:[-.1,0,0],s:[.35,.375,.36]},{g:ball(18),c:tone(shirt,.72),at:[0,.185,.3],rot:[-.04,0,0],s:[.225,.026,.16]},{g:ball(8),c:cream,at:[0,.485,-.07],s:.03}],
  fischer:()=>[{g:lathe(KL.glatt([[.3,.1],[.35,.062],[.4,.022],[.43,-.012],[.434,-.028],[.42,-.034],[.36,.005],[.29,.06]]),36),c:tone(shirt,.8),at:[0,.13,-.03],rot:[-.1,0,0]},{g:lathe(KL.glatt([[.315,.0],[.316,.07],[.304,.145],[.272,.21],[.215,.255],[.12,.277],[0,.283]]),36),c:shirt,at:[0,.17,-.03],rot:[-.1,0,0]},{g:new THREE.TorusGeometry(.316,.018,8,32),c:cream,at:[0,.22,-.035],rot:[PI/2-.1,0,0]}],
  blume:()=>bloom(.245,.215,.13,.13,'#ff6f93','#ffd23f',1.1,8),
  schleife:()=>[...[-1,1].map(q=>({g:ball(12),c:'#ef4f6b',at:[.16+q*.085,.315,.05],rot:[0,0,q*.35-.35],s:[.095,.068,.045]})),{g:ball(10),c:'#d43a58',at:[.16,.315,.065],s:.038}],
  hase:()=>[{g:new THREE.TorusGeometry(.3,.02,8,28,PI),c:cream,at:[0,.05,-.03],s:[1,1.05,1]},...[-1,1].flatMap(q=>[{g:new THREE.CapsuleGeometry(.062,.27,6,14),c:'#fffaf2',at:[q*.13,.55,-.03],rot:[0,0,-q*.16],s:[1,1,.6]},{g:new THREE.CapsuleGeometry(.032,.2,6,12),c:'#ffb3c4',at:[q*.13,.55,.0],rot:[0,0,-q*.16],s:[1,1,.5]}])],
  holzm:()=>[{g:cap(1,.5),c:'#c9443a',at:[0,.12,-.03],rot:[-.08,0,0],s:[.35,.37,.36]},{g:new THREE.TorusGeometry(.305,.062,10,30),c:'#f3e3c6',at:[0,.17,-.03],rot:[PI/2-.08,0,0],s:[1.03,1.05,1.1]},...[-1,1].flatMap(q=>[{g:box(.09,.27,.17,.04),c:'#c9443a',at:[q*.315,-.0,-.02]},{g:box(.05,.21,.12,.022),c:'#f3e3c6',at:[q*.35,-.01,-.02]}]),{g:box(.2,.13,.06,.028),c:'#f3e3c6',at:[0,.25,.285],rot:[-.3,0,0]}],
  helm:()=>[{g:cap(1,.5),c:'#ffc93d',at:[0,.12,-.03],rot:[-.06,0,0],s:[.365,.38,.38]},{g:new THREE.TorusGeometry(.355,.026,10,34),c:'#f0b428',at:[0,.14,-.02],rot:[PI/2-.06,0,0],s:[1,1.06,1]},{g:ball(16),c:'#ffc93d',at:[0,.135,.32],s:[.2,.022,.12]},{g:box(.07,.05,.5,.022),c:'#fff3c9',at:[0,.49,-.04]},{g:cyl(.055,.055,.05,18),c:'#fffdf0',at:[0,.3,.315],rot:[PI/2-.35,0,0]}],
  blatt:()=>[{g:cap(1,.5),c:'#4f9d4a',at:[0,.115,-.03],rot:[-.1,0,0],s:[.355,.36,.37]},{g:ball(18),c:'#3c7f3a',at:[0,.18,.3],s:[.24,.025,.16]},{g:cyl(.014,.018,.13,8),c:'#6fbf4a',at:[0,.51,-.07]},...[-1,1].map(q=>({g:ball(12),c:'#8fdc5a',at:[q*.095,.6,-.07],rot:[0,0,q*.5],s:[.105,.025,.055]})),{g:ball(10),c:'#ff8b2b',at:[.17,.27,.25],s:[.045,.045,.03]}],
  braum:()=>[{g:ball(20),c:'#7a5230',at:[0,.27,-.02],rot:[-.05,0,0],s:[.375,.125,.38]},{g:cyl(.315,.32,.08,30),c:'#5c3b20',at:[0,.185,-.03]},{g:ball(18),c:'#5c3b20',at:[0,.17,.29],s:[.23,.025,.16]},{g:ball(9),c:'#ffc93d',at:[0,.385,-.02],s:.035},...[0,1,2,3].flatMap(i=>[-1,1].map(q=>({g:ball(7),c:'#ffc93d',at:[.13+q*.02,.225+i*.035,.315-i*.012],rot:[0,0,q*.6],s:[.015,.026,.014]})))],
  krone:()=>[{g:cyl(.215,.195,.1,26),c:'#ffcf3f',at:[0,.375,-.03]},...[0,1,2,3,4,5].flatMap(i=>{const a=i*PI/3+PI/2,x=Math.cos(a)*.2,z=Math.sin(a)*.2-.03;return[{g:new THREE.ConeGeometry(.055,.15,10),c:'#ffcf3f',at:[x,.47,z]},{g:ball(7),c:i%2?'#ef4f6b':'#5cb8ef',at:[x,.555,z],s:.026}]})]};
 const HUTO=hat[L.t]?hat[L.t]():KL.hut[L.t]?.(ctx),HUT0=HUTO&&faerben(HUTO,L.tc,L.s),HUT=HUT0&&!['blume','schleife','hase','krone'].includes(L.t)&&(deckt||hat[L.t]||/stirn|kranz|koralle/.test(L.t))?HUT0:null;
 const hp=[{g:HUT?haarUnterHut(L.t,hh,HAIR(hh),HUT):HAIR(hh),c:hair,shade:(x,y)=>.86+Math.max(-.12,Math.min(.2,y*.45))}];
 if(L.h===2)for(const s of[-1,1])hp.push({g:ball(10),c:cream,at:[s*.325,-.02,-.07],s:.052},{g:clay('zopf'+s,[{c:[s*.39,-.1,-.07],r:[.085,.105,.085]},{a:[s*.4,-.15,-.07],b:[s*.44,-.3,-.05],r1:.08,r2:.022}],.022,.05),c:hair});
 if(hh===3)hp.push({g:new THREE.TorusGeometry(.095,.028,10,24),c:cream,at:[0,.285,-.085],rot:[Math.PI/2-.2,0,0]});
 part(hp,crownG);
 if(HUT0)part(HUT0,head);
 if(L.g==='taucher'){const z=F.frontZ(0,-.03);part([{g:new THREE.TorusGeometry(.1,.022,10,30),c:c.col,at:[0,-.035,z+.004],s:[1.75,.95,1]},{g:cyl(.018,.018,.42,10),c:c.col,at:[.29,.1,.03],rot:[.1,0,-.06]},{g:cyl(.024,.024,.07,10),c:'#ff5a4a',at:[.302,.31,.05],rot:[.1,0,-.06]}],head)}
 else if(KL.brille(F)[L.g])part(KL.brille(F)[L.g](),head);
 else if(L.g){const dark=L.g==='sonne',cf=dark?'#241d1b':L.g==='rosa'?'#f0608c':'#5a3d2c',ps=[];for(const q of[-1,1]){const x=q*.1,z=F.frontZ(x,-.045)+.022;ps.push({g:new THREE.TorusGeometry(.068,.011,8,24),c:cf,at:[x,-.045,z],rot:[0,q*.3,0]});if(dark||L.g==='rosa')ps.push({g:cyl(.066,.066,.012,24),c:dark?'#3a3340':'#ff9dbb',at:[x,-.045,z],rot:[PI/2,0,-q*.3]});ps.push({g:new THREE.CapsuleGeometry(.009,.22,4,8),c:cf,at:[q*.245,-.035,.13],rot:[PI/2-.0,0,q*.42]})}
  ps.push({g:new THREE.CapsuleGeometry(.01,.045,4,8),c:cf,at:[0,-.035,F.frontZ(0,-.035)+.028],rot:[0,0,PI/2]});part(ps,head)}
 const back={
  ruck:()=>[{g:box(.27,.3,.16,.065),c:'#e8703a',at:[0,.2,-.215]},{g:box(.29,.12,.18,.05),c:'#c9552a',at:[0,.32,-.215]},{g:box(.18,.12,.07,.03),c:'#ffb067',at:[0,.14,-.3]},{g:ball(7),c:'#ffd45e',at:[0,.265,-.31],s:.022},...[-1,1].map(q=>({g:new THREE.TorusGeometry(.115,.017,8,18,PI*1.15),c:'#c9552a',at:[q*.078,.25,.02],rot:[0,PI/2,0],s:[1.1,1.15,1]}))],
  korb:()=>[{g:lathe([[0,-.0],[.12,0],[.165,.26],[.18,.28],[.15,.28],[.14,.24]],24),c:'#c98f4c',at:[0,.06,-.245]},{g:new THREE.TorusGeometry(.172,.018,8,24),c:'#a8713b',at:[0,.335,-.245],rot:[PI/2,0,0]},...[[-.07,.01,'#ff8b1f'],[.075,.02,'#e8574a'],[0,-.07,'#ff8b1f'],[0,.075,'#ffcf3f']].map(([x,z,c])=>({g:ball(9),c,at:[x,.35,-.245+z],s:.068}))],
  panzer:()=>[{g:ball(20),c:'#4fa653',at:[0,.2,-.155],s:[.215,.235,.13]},{g:new THREE.TorusGeometry(.21,.03,10,28),c:'#f3e0a8',at:[0,.2,-.135],s:[1,1.1,1]},...[[0,.2],[0,.33],[0,.07],[.12,.265],[-.12,.265],[.12,.135],[-.12,.135]].map(([x,y])=>({g:ball(10),c:'#2f8140',at:[x,y,-.155-.115*Math.sqrt(Math.max(0,1-(x/.215)**2-((y-.2)/.235)**2))],s:[.05,.05,.022]}))],
  fluegel:()=>[-1,1].flatMap(q=>[{g:ball(16),c:'#c8f1ff',at:[q*.25,.36,-.2],rot:[0,-q*.35,-q*.75],s:[.12,.27,.02]},{g:ball(16),c:'#e6d4ff',at:[q*.2,.12,-.19],rot:[0,-q*.35,-q*2],s:[.09,.18,.02]},{g:ball(8),c:'#ffffff',at:[q*.33,.46,-.225],s:[.03,.03,.02]}])};
 if(back[L.b])part(back[L.b](),body);else if(KL.ruecken[L.b])part(KL.ruecken[L.b](ctx),body);
 const axe=new THREE.Group();axe.position.set(0,-.225,0);armR.add(axe);
 axe.add(mesh(build([{g:cyl(.022,.026,.44,10),c:'#c98f4c',at:[0,0,.12],rot:[Math.PI/2,0,0]},{g:box(.06,.2,.15,.028),c:'#d3dde6',at:[0,-.05,.31]}])));
 const rod=new THREE.Group();rod.position.set(0,-.225,0);armR.add(rod);
 rod.add(mesh(build([{g:cyl(.009,.022,.95,8),c:'#8a5a30',at:[0,.0,.42],rot:[Math.PI/2,0,0]},{g:cyl(.022,.022,.14,10),c:'#4a7fc0',at:[0,0,.02],rot:[Math.PI/2,0,0]}])));
 rod.visible=axe.visible=false;
 g.traverse(o=>o.castShadow=false);
 const blob=new THREE.Mesh(blobGeo,blobMat);blob.position.set(0,.025,0);blob.renderOrder=2;g.add(blob);
 const tag=document.createElement('div');tag.className='tag';document.body.append(tag);
 g.rotation.order='YXZ';return{farben:{o:OFEST?O0.c:null,t:HUTO?.[0].c,l:HF||(fit===2?denim:beinF===skin?'#54688c':beinF),u:SU0?SU0[0].c:'#8a4f2e'},blob,g,legL,legR,armL,armR,body,head,eyes,axe,rod,tag,yaw:0,swing:1,acts:0,blink:2}}
const blobGeo=new THREE.PlaneGeometry(.86,.72).rotateX(-Math.PI/2),blobMat=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,6,32,32,32);
 r.addColorStop(0,'rgba(0,0,0,.3)');r.addColorStop(.6,'rgba(0,0,0,.14)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 return curved(new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}))})();
// Oben am Ärmel zeigt die Oberfläche in dieselbe Richtung wie der Körper darunter: So verschwindet die Kante im Licht, ohne dass die Schulter schmaler wird.
function naht(g,s){const p=g.attributes.position,n=g.attributes.normal,c=Math.cos(.4),w=Math.sin(.4)*s;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),X=x*c-y*w+s*.126,Y=x*w+y*c+.328,k=smooth(-.13,.03,y)*smooth(.215,.135,X*s);if(k<=0)continue;
  const u=Math.max(0,(Y-.3)/.106),nx=X/.16*(1-u*.35),ny=u*1.15,nz=z/.88/.16,l=Math.hypot(nx,ny,nz)||1,a=(nx*c+ny*w)/l,b=(-nx*w+ny*c)/l,d=nz/l,N=[n.getX(i)*(1-k)+a*k,n.getY(i)*(1-k)+b*k,n.getZ(i)*(1-k)+d*k],m=Math.hypot(...N)||1;n.setXYZ(i,N[0]/m,N[1]/m,N[2]/m)}}
// Färbt die Hauptfarbe eines Kleidungsstücks um. Verwandte Töne (Schatten, Saum) wandern mit, Weiß, Gold und Haut bleiben.
const hslVon=c=>{const h={};C(c).getHSL(h,THREE.SRGBColorSpace);return h};
function faerben(ps,neu,haut,basis){if(!neu||!ps?.length)return ps;const B=hslVon(basis||ps[0].c),N=hslVon(neu);return ps.map(p=>{if(!p.c||p.c===haut)return p;const q=hslVon(p.c),dh=Math.abs((q.h-B.h+1.5)%1-.5),verwandt=p.c===(basis||ps[0].c)||(B.s<.14?q.s<.14&&Math.abs(q.l-B.l)<.25:dh<.075&&q.s>.14&&Math.abs(q.l-B.l)<.38);
 return verwandt?{...p,c:'#'+new THREE.Color().setHSL(N.h,Math.min(1,N.s*Math.max(.5,Math.min(1.25,B.s?q.s/B.s:1))),Math.max(.04,Math.min(.97,N.l+(q.l-B.l)*.9)),THREE.SRGBColorSpace).getHexString()}:p})}
const figs={};document.body.classList.add('menu');
const lineMat=curved(new THREE.LineBasicMaterial({color:'#ffffff'}));
const bang=document.createElement('div');bang.className='tag bang';bang.textContent='!';bang.style.display='none';document.body.append(bang);
function figure(p){let c=chars[p];if(c.swim&&hatAnzug(p))c={...c,look:{h:c.look.h,c:c.look.c,s:c.look.s,o:5,g:'taucher'}};const sig=JSON.stringify([c.look,c.col]);let f=figs[p];
 if(!f||f.sig!==sig){const old=f;if(f){f.g.removeFromParent();f.line.removeFromParent();f.bob.removeFromParent();f.g.traverse(o=>o.geometry?.dispose());f.tag.remove();f.bl?.remove()}
  f=figs[p]=makeChar(c);f.sig=sig;if(old)f.yaw=old.yaw;f.acts=acts[p];scene.add(f.g);
  f.line=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(27),3)),lineMat);f.line.frustumCulled=false;
  f.bob=mesh(build([{g:ball(10),c:'#ef4b3f',s:.075},{g:ball(10),c:'#ffffff',at:[0,-.03,0],s:[.07,.055,.07]}]));scene.add(f.line,f.bob)}
 return f}
const toScreen=v=>{const m=v.clone().applyMatrix4(camera.matrixWorldInverse),d=Math.max(0,-m.z-bend.uFocus.value);m.y-=bend.uBend.value*d*d;m.applyMatrix4(camera.projectionMatrix);return[(m.x+1)/2*innerWidth,(1-m.y)/2*innerHeight,m.z<1]};
const putTag=(el,v)=>{const[x,y,ok]=toScreen(v);el.style.display=ok?'block':'none';el.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`};

// Fänge werden als Bild hochgehalten: Größe nach Länge, Funkeln nach Stufe
const fischTex=new Map(),ladeTex=(k,src,w=480,h=320,alt)=>{if(fischTex.has(k))return fischTex.get(k);const t=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);t.image=c;t.needsUpdate=true};if(alt)alt(i);i.src=src;fischTex.set(k,t);return t};
const bildG=new THREE.PlaneGeometry(1.5,1),fischBild=id=>new THREE.Mesh(bildG,new THREE.MeshBasicMaterial({map:ladeTex(id,fischUrl(id),480,320,i=>fischNochmal(i,id)),transparent:true,alphaTest:.12,side:THREE.DoubleSide}));
const sternG=(()=>{const s=new THREE.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.3:1;i?s.lineTo(Math.sin(a)*r,Math.cos(a)*r):s.moveTo(0,1)}return new THREE.ShapeGeometry(s)})(),strahlG=(()=>{const s=[];for(let i=0;i<10;i++){const a=i*Math.PI/5;s.push(0,0,0,Math.cos(a-.11)*1.1,Math.sin(a-.11)*1.1,0,Math.cos(a+.11)*1.1,Math.sin(a+.11)*1.1,0)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(s,3));return g})();
function fangBild(x,cm,q){const g=new THREE.Group(),s=fischMass(cm||(x.min+x.max)/2),m=fischBild(x.id);m.scale.setScalar(s);g.add(m);g.s=s;g.st=[];const c=STUFEN[q|0].c;for(let i=0;i<(q|0)*3;i++){const o=new THREE.Mesh(sternG,new THREE.MeshBasicMaterial({color:i%2?c:'#ffffff',transparent:true,side:THREE.DoubleSide,depthWrite:false}));const a=i*2.4;o.position.set(Math.cos(a)*(.5+.32*(i%3)/2)*s*1.05,Math.sin(a)*(.42+.2*(i%2))*s,.05);o.ph=i*1.7;g.add(o);g.st.push(o)}
 if(q>2){const o=new THREE.Mesh(strahlG,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}));o.scale.setScalar(s*.95);o.position.z=-.06;g.add(o);g.str=o}return g}
function schwimmPose(c,f,t,dt,w,x,z){const lt=c.tauch?1.2:w?.8:.08;f.lean=(f.lean||0)+(lt-(f.lean||0))*Math.min(1,dt*6);const q=f.lean,k=t*(w?7:3.2),tief=c.tauch?.62:.64-.2*Math.min(1,q/.8);f.tief=(f.tief??tief)+(tief-(f.tief??tief))*Math.min(1,dt*5);
 f.g.position.set(x-c.dx*.5*Math.sin(q)/(Math.hypot(c.dx,c.dy)||1),WATER-f.tief+Math.sin(t*2.4)*.025,z-c.dy*.5*Math.sin(q)/(Math.hypot(c.dx,c.dy)||1));f.g.rotation.x=q;f.head.rotation.x=-q*.7;f.body.rotation.x=0;
 f.legL.rotation.x=Math.sin(k)*.5;f.legR.rotation.x=-Math.sin(k)*.5;f.armL.rotation.x=w?-1.6+Math.sin(k*.6)*1.1:-.5+Math.sin(k)*.2;f.armR.rotation.x=w?-1.6-Math.sin(k*.6)*1.1:-.5-Math.sin(k)*.2;f.armL.rotation.z=w?-.35:-1.1;f.armR.rotation.z=w?.35:1.1}
const qr=new THREE.Quaternion(),qa=V(0,1,0);
function emoPose(p,c,f,w){const E=emo[p];if(!E)return;const u=window.testEmo??(Date.now()-E.t)/1000;if(u>E.d||(w&&u>.35)||(c.sit&&!(c.sit>1&&emoOf(E.k).bett))||(!c.sit&&emoOf(E.k).bett)){delete emo[p];return}const a=E.r==='a',L=f.armL.rotation,R=f.armR.rotation,s=Math.sin,A=Math.abs,B=f.body.rotation,H=f.head.rotation,hop=n=>f.g.position.y+=n,puls=(m,b)=>Math.max(0,1-A(u-m)/b);
 // im Bett: Seite der anderen Figur, dann heranrücken und sich zudrehen
 if(emoOf(E.k).bett){const o=chars[3-p],lx=c.dy,lz=-c.dx,sg=((o.x-c.x)*lx+(o.y-c.y)*lz)>0?1:-1,ein=Math.min(1,u*1.4),rueck=(n,dreh)=>{f.g.position.x+=lx*sg*n*ein;f.g.position.z+=lz*sg*n*ein;f.g.quaternion.multiply(qr.setFromAxisAngle(qa,sg*dreh*ein))},nah=sg>0?f.armR.rotation:f.armL.rotation,fern=sg>0?f.armL.rotation:f.armR.rotation;
  if(E.k==='kuscheln'){rueck(.17,.95);L.x=R.x=-1.15*ein;L.z=.2;R.z=-.2;H.x=.12;f.legL.rotation.x=-.25;f.legR.rotation.x=-.45;hop(s(u*1.6)*.006)}
  if(E.k==='loeffel'){a?rueck(.24,1.25):rueck(.02,-1.25);L.x=R.x=a?-1.2*ein:-.7*ein;L.z=.15;R.z=-.15;f.legL.rotation.x=f.legR.rotation.x=-.5*ein;hop(.05)}
  if(E.k==='lehnen'){rueck(a?.2:.06,a?.55:.1);H.z=-sg*(a?.35:-.12);if(!a)nah.z=sg*1.5}
  if(E.k==='haendchen'){rueck(.06,.12);nah.z=sg*1.05*ein;H.z=-sg*.18}
  if(E.k==='nachtkuss'){const q=puls(1.4,1.1);rueck(.1+.14*q,.95);H.x=.1*q}
  if(E.k==='kissen'){f.g.rotation.x=0;f.g.position.x-=c.dx*.75;f.g.position.z-=c.dy*.75;hop(-.12);f.g.quaternion.multiply(qr.setFromAxisAngle(qa,sg*.9));f.legL.rotation.x=f.legR.rotation.x=-1.4;const q=s(u*7+(a?0:Math.PI));L.x=R.x=-1.5+q*1.1;L.z=.1;R.z=-.1;H.z=q*.15;hop(A(s(u*7))*.05);for(const e of f.eyes)e.scale.y=1}
  return}
 switch(E.k){
 case'winken':R.x=-.2;R.z=1.95+s(u*11)*.35;H.z=.08;break;
 case'funken':R.x=-.35+s(u*2.1)*.25;R.z=2.15+s(u*3.3)*.45;L.z=-.35-A(s(u*1.7))*.3;H.z=.1+s(u*2)*.06;H.x=-.12;hop(A(s(u*3.3))*.03);break;
 case'anstossen':{const q=Math.min(1,u*3,(E.d-u)*3);R.x=-1.5*q-puls(.9,.25)*.25;R.z=(.35-puls(.9,.25)*.2)*q;H.x=-.1*q;H.z=(a?.1:-.1)*q;hop(puls(.95,.3)*.05);break}
 case'jubeln':L.z=-2.05-s(u*12)*.2;R.z=2.05+s(u*12)*.2;L.x=R.x=0;hop(A(s(u*6.5))*.2);break;
 case'tanzen':case'paartanz':{const q=u*5.2;B.z=s(q)*.14;hop(A(s(q))*.07);f.legL.rotation.x=Math.max(0,s(q))*-.6;f.legR.rotation.x=Math.max(0,-s(q))*-.6;H.z=-s(q)*.12;if(E.k==='tanzen'){L.x=-.6+s(q)*.9;R.x=-.6-s(q)*.9;L.z=-1.2;R.z=1.2;f.g.rotation.y+=s(u*2.6)*.7}else{L.x=R.x=-1.35;L.z=-.35;R.z=.35;f.g.rotation.y+=s(u*2.6)*.18}break}
 case'lachen':B.x=-.14+s(u*22)*.03;H.x=-.15;L.x=R.x=-.75;L.z=.25;R.z=-.25;hop(A(s(u*13))*.025);break;
 case'weinen':H.x=.28;L.x=R.x=-2.15;L.z=.42;R.z=-.42;B.x=.1+s(u*16)*.02;break;
 case'herz':L.x=R.x=-1.35;L.z=.42;R.z=-.42;H.z=s(u*4)*.12;hop(A(s(u*4))*.04);break;
 case'denken':R.x=-1.95;R.z=-.35;H.z=.18;H.x=.08;break;
 case'verbeugen':B.x=.95*Math.min(1,u*3,(E.d-u)*3);break;
 case'hinsetzen':hop(-.17);f.legL.rotation.x=f.legR.rotation.x=-1.4;L.x=R.x=.35;B.x=-.08;break;
 case'schmollen':L.x=R.x=-1.05;L.z=.55;R.z=-.55;H.z=0;f.g.rotation.y+=.5;H.x=.12;hop(puls(.3,.12)*.05+puls(.8,.12)*.05);break;
 case'stupsen':if(a){R.x=-1.35-puls(.45,.18)*.2-puls(.95,.18)*.2;R.z=.05;B.x=puls(.45,.18)*.16+puls(.95,.18)*.16}else{B.x=-puls(.55,.22)*.2-puls(1.05,.22)*.2;H.z=puls(.55,.3)*.15}break;
 case'highfive':R.x=-2.5*Math.min(1,u*4)+puls(.6,.2)*.45;R.z=.12;hop(puls(.55,.25)*.14);break;
 case'umarmen':{const q=Math.min(1,u*3,(E.d-u)*3);L.x=R.x=-1.45*q;L.z=-.4+.75*q;R.z=.4-.75*q;B.x=.08*q;B.z=s(u*3)*.05*q;H.z=(a?.22:-.22)*q;for(const e of f.eyes)e.scale.y=q>.7?.1:1;break}
 case'kuss':{const q=puls(1,.7);B.x=.2*q;H.x=.06*q;L.x=R.x=a?.3*q:-.3*q;if(q>.45)for(const e of f.eyes)e.scale.y=.1;break}
 case'klaps':if(a){R.x=-.3-puls(.42,.2)*.75;R.z=.4-puls(.42,.2)*.75+puls(.2,.2)*.9;H.z=u>.6?s(u*20)*.05:0}else if(u>.42){hop(puls(.62,.22)*.24);B.x=-puls(.62,.3)*.22;L.x=R.x=.75*Math.min(1,(u-.42)*6);H.x=-.12}break;
 case'kitzeln':if(a){L.x=-1.25+s(u*24)*.14;R.x=-1.25-s(u*24)*.14;L.z=-.1;R.z=.1}else{B.z=s(u*17)*.16;H.z=-s(u*17)*.14;H.x=-.15;L.x=R.x=-.4;L.z=.1;R.z=-.1;hop(A(s(u*12))*.05)}break}}
function animate(p,t,dt){
 const c=chars[p],f=figure(p),x=c.x/T,z=c.y/T,S=c.room?inner:scene;
 if(f.g.parent!==S){S.add(f.g,f.line,f.bob);f.hoehe=null}
 f.g.visible=true;f.g.position.set(x,c.room?(c.sit>1?c.sit-1:c.sit?c.sit-.17:0):weich(f,x,z,dt,S,c.swim)+(c.sit&&!c.swim?c.sit-.17:0),z);
 let dy=Math.atan2(c.dx,c.dy)-f.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));f.yaw+=dy*Math.min(1,dt*14);f.g.rotation.y=f.yaw;
 const w=c.walk>0,s=w?Math.sin(c.walk):0,lieg=c.sit>1;f.g.rotation.x=0;f.g.rotation.z=0;f.head.rotation.x=0;f.body.rotation.z=0;f.armL.rotation.z=-.4;f.armR.rotation.z=.4;f.blob.visible=!lieg&&!c.swim;
 f.legL.rotation.x=s*.95;f.legR.rotation.x=-s*.95;f.armL.rotation.x=-s*.9;f.armR.rotation.x=s*.9;
 f.body.position.y=.205+(w?Math.abs(Math.cos(c.walk))*.035:Math.sin(t*2+p)*.006);f.body.rotation.x=w?.1:0;
 f.head.rotation.z=w?Math.sin(c.walk)*.04:Math.sin(t*.9+p)*.03;
 f.blink-=dt;if(f.blink<0)f.blink=2+Math.random()*3;for(const e of f.eyes)e.scale.y=f.blink<.12?.1:1;
 if(lieg){f.g.rotation.x=-Math.PI/2;for(const e of f.eyes)e.scale.y=.1;f.head.rotation.z=.12}
 else if(c.sit){f.legL.rotation.x=f.legR.rotation.x=-1.35;f.armL.rotation.x=f.armR.rotation.x=-.5}
 if(acts[p]!==f.acts){f.acts=acts[p];f.swing=c.room||c.swim?1:0}
 const fi=fishing[p];
 f.rod.visible=!!fi;f.axe.visible=f.swing<1&&!fi;
 if(f.swing<1){f.swing=Math.min(1,f.swing+dt*3.2);const q=f.swing;f.armR.rotation.x=q<.4?-2.7*(q/.4):-2.7+2.4*((q-.4)/.6)}
 else if(fi)f.armR.rotation.x=-.95;
 if(c.swim)schwimmPose(c,f,t,dt,w,x,z);else f.lean=0;emoPose(p,c,f,w);
 if(p>10)menuPose(f,p,t);
 f.legL.position.z=f.legR.position.z=c.sit&&[12,13,19,23].includes(c.look.o)?.1:0; // weite Röcke: Beine schauen vorne heraus
 // gefangenen Fisch stolz hochhalten
 const hf=held[p],hk=hf?[hf.i,hf.cm,hf.q].join():'';if((f.fishI||'')!==hk){if(f.fish){f.g.remove(f.fish);f.fish.traverse(o=>o.material?.dispose());f.fish=null}f.fishI=hk;if(hf){f.fish=fangBild(FISH[hf.i],hf.cm,hf.q);f.g.add(f.fish)}}
 if(hf){f.armL.rotation.x=f.armR.rotation.x=-2.75;f.axe.visible=false;const B=f.fish;B.position.y=1.32+B.s*.32+Math.sin(t*1.8)*.006;B.rotation.set(0,-f.g.rotation.y,Math.sin(t*1.5)*.008);for(const o of B.st){o.scale.setScalar(Math.max(.01,.05+.05*Math.sin(t*5+o.ph)));o.rotation.z=t+o.ph}if(B.str)B.str.rotation.z=t*.5}
 f.line.visible=f.bob.visible=!!fi;
 if(fi){const now=Date.now(),bite=fi.at&&now>fi.at;f.g.updateMatrixWorld(true);
  const tip=f.rod.localToWorld(V(0,0,.9)),b=V(fi.x,WATER+.03+Math.sin(t*3)*.02-(bite?.07+Math.sin(t*30)*.03:0),fi.y),a=f.line.geometry.attributes.position;f.bob.position.copy(b);
  for(let i=0;i<9;i++){const q=i/8;a.setXYZ(i,tip.x+(b.x-tip.x)*q,tip.y+(b.y+.06-tip.y)*q-Math.sin(q*Math.PI)*.16,tip.z+(b.z-tip.z)*q)}a.needsUpdate=true;
  if(bite&&!fi.reel&&mode&&p===+mode)putTag(bang,b.clone().add(V(0,.3,0)))}
 const tn=hf&&FISH[hf.i]?c.name+'\n'+FISH[hf.i].n+(hf.cm?' · '+hf.cm+' cm':''):c.name;if(f.tag.textContent!==tn)f.tag.textContent=tn;
 putTag(f.tag,V(x,f.g.position.y+(hf&&f.fish?f.fish.s*.66+.1:0)+(c.look.h===3?1.5:1.38)-(lieg?1:0)-(c.swim?(c.tauch?.3:.02):0),z));if(lieg)f.tag.style.display='none';
 f.bl=f.bl||(()=>{const d=document.createElement('div');d.className='blase';document.body.append(d);return d})();const B=blase[p],an=B&&B.bis>Date.now();if(an){if(f.blT!==B.t){f.blT=B.t;f.bl.textContent=B.t;f.bl.className='blase'+(B.gross?' emoji':'')}f.bl.style.display='block';const[bx,by]=toScreen(V(x,f.g.position.y+(c.look.h===3?1.5:1.38)-(lieg?.72:0)-(c.swim?.02:0),z+(lieg?-.75:0)));f.bl.style.transform=`translate(${bx}px,${by-32}px) translate(-50%,-100%)`}else{f.bl.style.display='none';f.blT=null}}

// Zielfeld vor der eigenen Figur
const marker=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.lineWidth=9;g.strokeStyle='#fff';g.lineCap='round';g.setLineDash([26,17]);g.beginPath();g.roundRect(9,9,110,110,26);g.stroke();
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),curved(new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.85})));m.renderOrder=3;m.visible=false;scene.add(m);return m})();

// ---------- Licht, Wetter und Wasserleben ----------
// Farben linear: Horizont, unterer und oberer Himmel, Wolken, Dunst; dann Wolkengrenze, Umgebungslicht, Sonne, Wasserlicht, Randlicht
const LU={tag:{H:[.75,.9,.96],U:[.52,.8,.93],O:[.13,.42,.86],W:[1,1,1],D:[.52,.79,.91],w:.52,h:1.85,hc:[.82,.9,1],s:2.45,sc:[1,.88,.67],L:[1,1,1],r:1},
 nacht:{H:[.045,.085,.21],U:[.035,.07,.19],O:[.006,.012,.06],W:[.1,.13,.25],D:[.035,.07,.17],w:.6,h:1.0,hc:[.34,.47,1],s:.75,sc:[.42,.58,1],L:[.2,.28,.5],r:.3},
 rot:{H:[1,.6,.36],U:[1,.48,.3],O:[.3,.28,.6],W:[1,.7,.55],D:[.85,.5,.36],w:.5,h:1.45,hc:[1,.76,.72],s:2.0,sc:[1,.5,.24],L:[.95,.7,.62],r:.8},
 regen:{H:[.4,.48,.54],U:[.36,.44,.51],O:[.24,.31,.39],W:[.52,.58,.64],D:[.36,.45,.52],w:.36,h:1.5,hc:[.74,.84,1],s:.95,sc:[.85,.92,1],L:[.66,.74,.82],r:.6},
 nebel:{H:[.72,.78,.8],U:[.68,.75,.78],O:[.6,.69,.74],W:[.8,.84,.86],D:[.66,.73,.76],w:.42,h:1.75,hc:[.95,.98,1],s:1.0,sc:[1,.96,.9],L:[.85,.9,.92],r:.8}};
const mischL=(a,b,k)=>{if(k<=0)return a;const o={};for(const q in a)o[q]=Array.isArray(a[q])?a[q].map((v,i)=>v+(b[q][i]-v)*k):a[q]+(b[q]-a[q])*k;return o};
const malL=(a,k)=>{const o={};for(const q in a)o[q]=q==='w'?a[q]:Array.isArray(a[q])?a[q].map((v,i)=>v*(q==='hc'||q==='sc'?1:[k*.8,k*.9,k*1.15][i])):a[q]*(q==='r'?k:.42+.58*k);return o};
const L0=V(0,0,0),lichtKreise=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,2,64,64,63);r.addColorStop(0,'rgba(255,214,130,.95)');r.addColorStop(.35,'rgba(255,180,80,.45)');r.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
 const mt=(o,x)=>curved(new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,...o}),x),mk=(geo,m)=>{const o=new THREE.InstancedMesh(geo,m,300);o.count=0;o.frustumCulled=false;o.renderOrder=4;scene.add(o);return o};
 // Der Lichtkreis am Boden ist unterteilt (folgt der Wölbung) und gilt für die Tiefe als etwas näher: So liegt er auch auf Pflastersteinen und Beeten ganz obenauf
 const auf=s=>{s.vertexShader=s.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;','gl_Position = projectionMatrix * mvPosition;{vec4 v=projectionMatrix*vec4(mvPosition.xy,mvPosition.z+.12,1.);gl_Position.z=v.z/v.w*gl_Position.w;}')};
 return{boden:mk(new THREE.PlaneGeometry(1,1,10,10).rotateX(-Math.PI/2),mt({depthTest:true},auf)),hof:mk(new THREE.PlaneGeometry(1,1).rotateX(-.45),mt({}))}})();
const gluehen=(()=>{const o=new THREE.InstancedMesh(build([{g:ball(8),c:'#fff6a0',s:.035}]),glowMat,34);o.frustumCulled=false;scene.add(o);return o})();
// Regen: Striche, die der Grafikchip selbst bewegt
const uReg={value:0},uMitte={value:V(0,0,0)},regen=(()=>{const n=1700,p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const x=R()*26,y=R()*11,z=R()*24;p.set([x,y,z,x,y,z],i*6);e[i*2+1]=1}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));
 const o=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:time,uReg,uMitte,uLicht},vertexShader:`attribute float e;uniform float uTime;uniform vec3 uMitte;void main(){vec3 b=vec3(26.,11.,24.),q=position+vec3(-uTime*2.2,-uTime*15.,0.)-uMitte;q=mod(q,b)-vec3(13.,1.5,15.)+uMitte;q+=e*vec3(.075,.52,0.);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:'uniform float uReg;uniform vec3 uLicht;void main(){gl_FragColor=vec4(vec3(.75,.87,1.)*(.35+.65*uLicht.x),.72*uReg);}'}));o.frustumCulled=false;o.renderOrder=6;o.visible=false;scene.add(o);return o})();
const lm=new THREE.Matrix4(),lq=new THREE.Quaternion();
function drawWetter(t,dt,home,p,wd){const n=nachtK(),rg=wetterK('regen'),nb=wetterK('nebel');uTag.value=home?1:0;uReg.value=rg;regen.visible=!home&&rg>.02&&!schneeAn();uSchnee.value=home?0:uSchneeB.value=schneeAn()?1:0;drawFest(t,dt,home,p,wd);const su=sky.material.uniforms;
 if(home)return;let L=mischL(LU.tag,LU.nacht,n);L=mischL(L,LU.rot,n*(1-n)*4*.85*(1-Math.max(rg,nb)*.8));const dunkel=1-n*.84;L=mischL(L,malL(LU.regen,dunkel),rg*.92);L=mischL(L,malL(LU.nebel,dunkel),nb*.92);
 su.cH.value.set(...L.H);su.cU.value.set(...L.U);su.cO.value.set(...L.O);su.cW.value.set(...L.W);su.uWo.value=L.w;su.uN.value=n*(1-Math.max(rg,nb));uHaze.value.setRGB(...L.D);scene.fog.color.setRGB(...L.D);uLicht.value.set(...L.L);uTag.value=L.r;
 hemi.intensity=L.h;hemi.color.setRGB(...L.hc);sun.intensity=L.s;sun.color.setRGB(...L.sc);haze.value=scene.fog.near=wd+17-nb*21;scene.fog.far=wd+53-nb*46-rg*12;
 if(blitz>0){hemi.intensity+=blitz*.28;hemi.color.lerp(blitzF,blitz*.22)}uMitte.value.set(cam.x,0,cam.z);uBreit.value=36-nb*25;
 // Laternen und Fenster leuchten nachts und bei schlechtem Wetter
 const g=Math.max(n,rg*.35,nb*.3),K=lichtKreise;K.boden.count=K.hof.count=0;K.boden.material.opacity=g*.6;K.hof.material.opacity=g*.5;K.boden.visible=K.hof.visible=g>.03;
 if(g>.03){const flick=1+Math.sin(t*7)*.012;for(const o of objs.values()){const l=o.g==='lamp'||!!o.ly,h=o.g.startsWith('house');if(!l&&!h||K.boden.count>298||Math.abs(o.x-cam.x)>30||Math.abs(o.y-cam.z)>40)continue;const q=o.m.position,s=(l?4.6:3)*flick;
   K.boden.setMatrixAt(K.boden.count++,lm.compose(L0.set(q.x,q.y+.06,q.z+(h?1.35:0)),lq.identity(),V(s,1,s*(h?.7:1))));if(l)K.hof.setMatrixAt(K.hof.count++,lm.compose(L0.set(q.x,q.y+(o.ly||1.4),q.z+.05),lq.identity(),V(1.7,1.7,1.7)))}K.boden.instanceMatrix.needsUpdate=K.hof.instanceMatrix.needsUpdate=true}
 // nachts Glühwürmchen statt Schmetterlinge
 const gw=n>.5&&rg<.3;gluehen.visible=gw;if(gw){for(let i=0;i<34;i++){const a=i*2.4,x=Math.round(cam.x/9)*9+Math.sin(a*7+t*.23+i)*6+Math.sin(i*31)*3,z=Math.round(cam.z/9)*9+Math.cos(a*5+t*.19+i)*5+Math.cos(i*17)*3,an=Math.max(.01,Math.sin(t*1.3+i*1.9));gluehen.setMatrixAt(i,lm.compose(L0.set(x,.6+Math.sin(t*.7+i)*.35,z),lq.identity(),V(an,an,an)))}gluehen.instanceMatrix.needsUpdate=true}
 for(const f of flies)f.g.visible=n<.5&&rg<.3}
// Schatten der Meerestiere mit aufsteigenden Blasen, Wellenringe um Schwimmende
const schatten=(()=>{const m=curved(new THREE.MeshBasicMaterial({color:'#06283f',transparent:true,opacity:.42,depthWrite:false})),s=new THREE.InstancedMesh(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2),m,40),b=new THREE.InstancedMesh(build([{g:ball(8),c:'#ffffff',s:.045}]),curved(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.85})),170),r=new THREE.InstancedMesh(new THREE.RingGeometry(.86,1,34).rotateX(-Math.PI/2),curved(new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55,depthWrite:false})),8);for(const o of[s,b,r]){o.count=0;o.frustumCulled=false;o.renderOrder=3;scene.add(o)}return{s,b,r}})();
function drawMeer(t,dt,home,p){const S=schatten,me=chars[p],tief=!home&&p&&me.tauch;uKlar.value+=((tief?1:0)-uKlar.value)*Math.min(1,dt*5);S.s.visible=S.b.visible=S.r.visible=!home;S.s.count=S.b.count=S.r.count=0;if(home)return;
 const setz=(o,x,y,z,a,b=a)=>o.setMatrixAt(o.count++,lm.compose(L0.set(x,y,z),lq.identity(),V(a,b,a)));
 if(p)for(const q of meeresGrund()){if(weg.has(q.key)||Math.hypot(q.x-cam.x,q.y-cam.z)>18)continue;const[x,z]=grundOrt(q),g=.17+q.f.r*.055;S.s.setMatrixAt(S.s.count++,lm.compose(L0.set(x,WATER+.02,z),lq.setFromAxisAngle(V(0,1,0),t*.3+q.i),V(g*1.3,1,g)));
  for(let k=0;k<3&&S.b.count<112;k++){const u=(t*.55+k/3+q.i*.37)%1;setz(S.b,x+Math.sin(k*2+q.i+t)*.09,WATER+u*.34,z+Math.cos(k*3+q.i)*.08,.5+(1-u)*.7)}}
 if(p&&inselJetzt===1)for(const q of grabOrte())if(q.t==='m')for(let k=0;k<6;k++){const u=(t*.4+k/6)%1;setz(S.b,q.x+.5+Math.sin(k*2.1+t)*.16,WATER+u*.42,q.y+.5+Math.cos(k*3.3+t*.7)*.12,1.5-u*.8)} // aufsteigende Blasen über den Funden am Meeresgrund
 for(const q of[1,2]){const c=chars[q];if(!c.swim||c.room||weltY(c.y/T)!==inselJetzt||(q!==p&&!(remote[q]&&Date.now()-remote[q].seen<4000)))continue;const x=c.x/T,z=c.y/T;if(c.tauch){for(let k=0;k<4;k++){const u=(t*.9+k/4)%1;setz(S.b,x+Math.sin(k*5+t*2)*.1,WATER-.3+u*.4,z,.6+(1-u))}}else for(const o of[0,.5]){const u=(t*(c.walk?1:.55)+o)%1;setz(S.r,x,WATER+.03,z,.28+u*.5)}}
 for(const o of[S.s,S.b,S.r])o.instanceMatrix.needsUpdate=true}
window.istWasser=(x,z)=>x>1&&z>1&&x<regVon(z).x1-1&&z>regVon(z).y0+1&&z<regVon(z).y1-1&&sample(Lm,x,z)<.42;window.gehbar=(x,z)=>walkable(x,z);
const imWasser=(x,z)=>sample(Lm,x,z)<.6||draussen(x,z),unterWasser=(x,z)=>sample(Lm,x,z)<.45;

// Schmetterlinge
const flies=[...Array(6)].map((_,i)=>{const g=new THREE.Group(),col=['#ffffff','#ffe066','#8fd0ff'][i%3],w=s=>{const q=mesh(build([{g:ball(6),c:col,at:[s*.055,0,-.02],s:[.055,.006,.05]},{g:ball(6),c:col,at:[s*.04,0,.045],s:[.035,.006,.035]}]));q.castShadow=q.receiveShadow=false;g.add(q);return q};
 const o={g,a:w(-1),b:w(1),cx:7+R()*22,cz:6+R()*15,p:R()*9};scene.add(g);return o});

// ---------- Zimmer: eigene Szene ----------
const inner=new THREE.Scene();inner.background=new THREE.Color('#4b3a34');
inner.add(new THREE.HemisphereLight('#fff6ea','#d8b894',2.1));
const lamp=new THREE.DirectionalLight('#ffeccb',1.9);lamp.castShadow=true;lamp.shadow.mapSize.set(1536,1536);lamp.shadow.radius=4;lamp.shadow.normalBias=.02;lamp.shadow.bias=-.0004;
Object.assign(lamp.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:30});inner.add(lamp,lamp.target);
const kit={THREE,box,cyl,ball,G};
// ---------- Zierbäume: dieselben Blätter und Stämme wie die Bäume der Insel ----------
const laubZ=laubG;
const drehQ=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z)),eulQ=q=>{const e=new THREE.Euler().setFromQuaternion(q);return[e.x,e.y,e.z]};
// Blattwolke: eiförmige Krone aus Blättern
const laubK=(x,y,z,r,sq,d,l,o={})=>{const c=[x,y,z],R=[r,r*sq,r],b=o.b||.13,n=o.n||Math.round(72*(r/b)**2*(.5+.5*sq)*.052*(o.dicht||1)),k='w'+[x,y,z,r,sq].join('_');const[g,f]=[r*.24,r*.12].map(h=>clay(k+h,[{c,r:R}],h));
 return laub(g,f,c,n,o.s||[b,b*.32,b*1.28],o.tief||1.7,d,l,laubZ)};
// Mantel: Blattreihen auf einer Drehform mit Halbmesser f(t), t von unten (0) nach oben (1)
function mantel(f,y0,y1,reihen,s,kipp,d,l,{x=0,z=0,kern=.86,spitze=1}={}){const a=C(d),b=C(l),ps=[],H=y1-y0,pr=[];for(let i=0;i<=14;i++)pr.push(new THREE.Vector2(Math.max(.001,f(i/14)*kern),y0+H*i/14));pr.unshift(new THREE.Vector2(.001,y0));pr.push(new THREE.Vector2(.001,y1));
 ps.push({g:new THREE.LatheGeometry(pr,18),c:'#'+a.clone().lerp(b,.18).getHexString(),at:[x,0,z]});
 for(let j=0;j<reihen;j++){const t=j/(reihen-1)*.96,r=f(t),n=Math.max(4,Math.round(r*6.283/(s[0]*1.45))),y=y0+H*t;
  for(let i=0;i<n;i++){const w=(i+(j%2)*.5)/n*6.283,k=typeof kipp==='function'?kipp(t):kipp,c=a.clone().lerp(b,Math.min(1,.22+.5*t+((i*7+j*3)%5)*.07));ps.push({g:laubZ,c:'#'+c.getHexString(),at:[x+Math.cos(w)*r,y,z+Math.sin(w)*r],s,rot:eulQ(drehQ(0,Math.atan2(Math.cos(w),Math.sin(w)),0).multiply(drehQ(k,0,0)).multiply(drehQ(0,((i*5+j)%5-2)*.07,0)))})}}
 if(spitze)for(let i=0;i<5;i++){const w=i*1.257;ps.push({g:laubZ,c:'#'+a.clone().lerp(b,.95).getHexString(),at:[x+Math.cos(w)*s[0]*.25,y1,z+Math.sin(w)*s[0]*.25],s:[s[0]*.7,s[1],s[2]*.7],rot:eulQ(drehQ(0,Math.atan2(Math.cos(w),Math.sin(w)),0).multiply(drehQ(kipp.call?.7:kipp*.75,0,0)))})}
 return build(ps)}
const astK=(pts,r1,r2)=>pts.slice(1).map((b,i)=>({a:pts[i],b,r1:r1+(r2-r1)*i/(pts.length-1),r2:r1+(r2-r1)*(i+1)/(pts.length-1)}));
const holzK=(key,pr,c,h=.05)=>build([stamm(key,pr,h,c)]);
const BIRKW='#f4f0e4',birkF=(pts,r)=>build(pts.flatMap(([x,y,z],i)=>[0,2.1,4.2].map((o,j)=>{const a=o+i*1.3;return{g:ball(5),c:'#4f4a46',at:[x+Math.cos(a)*r,y+j*.06,z+Math.sin(a)*r],s:[.018,.016,.055],rot:[0,-a,0]}})));
const topfB=()=>build([{g:new THREE.LatheGeometry([[.001,0],[.17,0],[.19,.02],[.235,.24],[.265,.25],[.265,.31],[.235,.325],[.21,.3],[.001,.29]].map(([x,y])=>new THREE.Vector2(x,y)),26),c:'#c9754a'},{g:cyl(.215,.215,.02,22),c:'#6b4630',at:[0,.3,0]}]);
// hängende Zweige aus schmalen Blättern
function straehnen(n,R,y,L,d,l,x0=0,s=[.06,.02,.12]){const a=C(d),b=C(l),ps=[];for(let i=0;i<n;i++){const w=i/n*6.283+(i%2)*.12,len=L*(.8+.2*Math.sin(i*2.7)),q=Math.ceil(len/.125),R1=R*(i%2?1:.86);for(let k=0;k<q;k++){const t=k/q,r=R1*(.93+.16*Math.sin(t*2)),c=a.clone().lerp(b,Math.max(.12,.95-.75*t+((i+k)%3)*.1));ps.push({g:laubZ,c:'#'+c.getHexString(),at:[x0+Math.cos(w)*r,y-t*len,Math.sin(w)*r],s:[s[0]*1.5*(1-.3*t),s[1]*1.4,s[2]*1.15],rot:eulQ(drehQ(0,Math.atan2(Math.cos(w),Math.sin(w)),0).multiply(drehQ(1.35,(k%2?1:-1)*.38,0)))})}}return build(ps)}
const bluetenB=(l,s,c,m='#ffd23f')=>build(l.flatMap(([x,y,z])=>bloom(x,y,z,s,c,m,.25,5)));
const ZIERB={
 b_birke:()=>join(holzK('bi2',[...astK([[0,.05,0],[.02,.8,0],[0,1.6,0]],.12,.07),...astK([[.02,.8,0],[.34,1.3,.1]],.06,.045),...astK([[.02,.9,0],[-.34,1.4,0]],.06,.045),...fuesse(5,.13,.2)],BIRKW),birkF([[.01,.3,0],[.02,.52,0],[.02,.74,0]],.098),laubK(0,1.92,0,.42,.9,'#5f9a2c','#c3e46c',{b:.11}),laubK(.42,1.42,.1,.3,.85,'#5f9a2c','#c3e46c',{b:.1}),laubK(-.42,1.5,0,.32,.85,'#5f9a2c','#c3e46c',{b:.1})),
 b_weide:()=>join(holzK('we1',[...astK([[0,.05,0],[.03,.6,0],[0,1.3,0]],.2,.15),...fuesse(5,.2,.33)],'#8f6a48'),straehnen(26,.7,1.5,1.0,'#5c9838','#b9dd6e'),laubK(0,1.58,0,.74,.66,'#5c9838','#b9dd6e',{b:.13,tief:1.4})),
 b_tanne:()=>join(holzK('ta2',[...astK([[0,.05,0],[0,.6,0]],.15,.13),...fuesse(5,.15,.25)]),...[[.42,1.12,.76,5],[.9,1.62,.6,4],[1.36,2.06,.44,4],[1.78,2.45,.28,3]].map(([a,b,r,n])=>mantel(t=>r*(1-t)**.85+.06,a,b,n,[.11,.038,.175],.95,'#15603f','#58bd80'))),
 b_zypresse:()=>join(holzK('zy4',[...astK([[0,.05,0],[0,.5,0]],.11,.1),...fuesse(5,.11,.19)]),...[[.3,1.05,.38],[.85,1.6,.33],[1.4,2.25,.27]].map(([a,b,r])=>mantel(t=>r*Math.sin(Math.PI*(.25+t*.7))**.7+.02,a,b,6,[.095,.032,.145],t=>1.5-.6*t,'#1b6a3c','#62bd5e'))),
 b_kiefer:()=>join(holzK('ki4',[...astK([[0,.05,0],[.03,.8,0],[0,1.9,0]],.15,.09),...fuesse(5,.15,.26)],'#a9714b'),laubK(0,1.26,0,.66,.3,'#1a6a4a','#5cba84',{b:.11,tief:1.5,dicht:1.35}),laubK(0,1.66,0,.52,.34,'#1a6a4a','#5cba84',{b:.11,tief:1.5,dicht:1.3}),laubK(0,2.06,0,.36,.46,'#1a6a4a','#5cba84',{b:.1,dicht:1.2})),
 b_kugel:()=>join(holzK('ku1',[...astK([[0,.05,0],[0,1,0]],.1,.08),...fuesse(5,.11,.19)]),laubK(0,1.38,0,.52,1,'#14702f','#58cf52',{b:.105,tief:1.9})),
 b_spirale:()=>join(topfB(),build([{g:cyl(.035,.04,1.5,10),c:'#a66a3a',at:[0,1,0]}]),...[[.62,.4],[1.02,.33],[1.38,.26],[1.7,.19],[1.96,.12]].map(([y,r])=>laubK(0,y,0,r,.5,'#14702f','#58cf52',{b:.075+r*.05,tief:1.75,dicht:1.15}))),
 b_kaktus:()=>{const G='#57a95c',H='#86cd7c',rip=(x,z,y0,y1,r,n=8)=>[...Array(n)].map((_,i)=>{const a=i/n*6.283;return{g:new THREE.CapsuleGeometry(.014,y1-y0,3,6),c:H,at:[x+Math.cos(a)*r,(y0+y1)/2,z+Math.sin(a)*r]}}),k=(key,pr)=>({g:clay(key,pr,.045,.06),c:G,shade:(x,y)=>.84+Math.min(.2,y*.16)}),sand=[[-.27,.22],[.3,.18]].map(([x,z],i)=>({g:kugel(10,7),c:'#c9b397',at:[x,.03,z],s:[.09-.02*i,.06,.08]}));return join(build([k('kk1',[{a:[0,.05,0],b:[0,1.3,0],r1:.19,r2:.18},{a:[.1,.55,0],b:[.4,.62,0],r1:.1,r2:.1},{a:[.4,.62,0],b:[.4,1,0],r1:.105,r2:.1},{a:[-.1,.4,0],b:[-.38,.46,0],r1:.09,r2:.09},{a:[-.38,.46,0],b:[-.38,.78,0],r1:.095,r2:.09}]),...rip(0,0,.12,1.3,.186),...rip(.4,0,.68,1,.102,6),...rip(-.38,0,.52,.78,.092,6),...sand]),bluetenB([[0,1.5,0]],.13,'#ff8fb8'),bluetenB([[.4,1.12,0]],.08,'#ff8fb8'))},
 b_kahl:()=>{const c='#8a6750',Ä=[...astK([[0,.05,0],[.05,.4,0],[-.02,.8,0]],.19,.14),...astK([[-.02,.75,0],[-.3,1.15,.04],[-.5,1.5,0]],.1,.045),...astK([[-.02,.78,0],[.28,1.1,-.03],[.5,1.28,0]],.09,.045),...astK([[0,.8,0],[.06,1.3,.02],[.18,1.75,.03]],.09,.04),...astK([[-.3,1.15,.04],[-.2,1.6,.08]],.05,.035),...astK([[.28,1.1,-.03],[.32,1.5,-.06]],.05,.035),...fuesse(5,.21,.36)],hohl={g:ball(8),c:'#4a342a',at:[.05,.48,.155],s:[.055,.08,.03]};return join(holzK('kh',Ä,c,.042),build([hohl]))}};
// ---------- Büsche zum Aufstellen, c ist die gewählte Blütenfarbe ----------
const mixF=(a,b,t)=>'#'+C(a).clone().lerp(C(b),t).getHexString();
// Punkte gleichmäßig auf einer Halbkugel
const kuppel=(n,tief=1.05)=>[...Array(n)].map((_,i)=>{const y=1-(i+.5)/n*tief,r=Math.sqrt(1-y*y),a=i*2.39996+.5;return[Math.cos(a)*r,y,Math.sin(a)*r]});
const auf=(l,x,y,z,r,sq=1)=>l.map(([a,b,c])=>[x+a*r,y+b*r*sq,z+c*r]);
// Blütenball aus kleinen Blüten
const ballB=(x,y,z,r,c,n=16)=>[{g:ball(7),c:mixF(c,'#40306a',.18),at:[x,y,z],s:r*.86},...kuppel(n,1.5).map(([a,b,d],i)=>({g:ball(3),c:mixF(c,'#ffffff',[0,.14,.28][i%3]),at:[x+a*r*.86,y+b*r*.86,z+d*r*.86],s:r*.34}))];
// Rose: drei Lagen Blütenblätter
const rose=(x,y,z,s,c)=>[...[0,1,2,3,4].map(i=>{const a=i*1.257;return{g:ball(4),c:mixF(c,'#b01030',.12),at:[x+Math.cos(a)*s*.5,y,z+Math.sin(a)*s*.5],s:[s*.52,s*.4,s*.52]}}),...[0,1,2].map(i=>{const a=i*2.094+.5;return{g:ball(4),c,at:[x+Math.cos(a)*s*.24,y+s*.22,z+Math.sin(a)*s*.24],s:[s*.38,s*.38,s*.38]}}),{g:ball(5),c:mixF(c,'#5a1020',.35),at:[x,y+s*.46,z],s:[s*.24,s*.2,s*.24]}];
const halm=(a,o,h,w,c,x=0,z=0,f)=>({g:wedel({a,x,z,f:f||(t=>[.02+o*t*t,h*Math.sin(t*1.6)]),w,th:.4,n:6,m:5,form:t=>1-Math.pow(t,2.2)}),c,shade:(X,y)=>.78+y*.5});
const gefiedert=(a,l,hoch,fall,w,c,n=9)=>{const O=t=>l*t*(1-.1*t),Y=t=>.04+hoch*Math.sin(t*2)-fall*t*t,ps=[{g:wedel({a,f:t=>[O(t),Y(t)],w:.014,th:.8,n:7,m:5}),c:mixF(c,'#2a6a2a',.25)}];for(let j=1;j<=n;j++)for(const s of[-1,1]){const t=.12+j/n*.84,L=w*Math.sin(Math.PI*Math.min(1,.18+t*.8))+.02;ps.push({g:wedel({a:a+s*1.05,f:u=>[L*u,Y(t)-.12*L*u],w:.03,th:.3,n:3,m:5,x:Math.cos(a)*O(t),z:Math.sin(a)*O(t)}),c:mixF(c,'#9fe070',.35*t)})}return ps};
function ranken(n,R,c){const ps=[];for(let i=0;i<n;i++){const a=i/n*6.283+.3;for(let k=0;k<4;k++){const w=a+Math.sin(k*1.1+i)*.16,r=R+k*.055;ps.push({g:laubZ,c:mixF('#2f7a45',c,.4+.15*((k+i)%4)),at:[Math.cos(w)*r,.035-k*.004,Math.sin(w)*r],s:[.055,.02,.07],rot:[0,Math.atan2(Math.cos(w),Math.sin(w))+(k%2?.5:-.5),0]})}}return build(ps)}
const BUSCHB={
 busch:()=>laubK(0,.24,0,.42,.88,'#14702f','#58cf52',{b:.1,tief:1.25}),
 hortensie:c=>join(laubK(0,.2,0,.42,.72,'#14702f','#4dbb4a',{b:.1,tief:1.2}),build([[0,.56,.02],[-.24,.45,.16],[.25,.46,.14],[.03,.4,.34],[-.24,.45,-.2],[.22,.46,-.22],[-.4,.28,.0],[.4,.28,-.02]].flatMap(p=>ballB(...p,.135,c)))),
 rosenbusch:c=>join(laubK(0,.22,0,.4,.84,'#15602f','#4ab54a',{b:.09,tief:1.25}),build(auf(kuppel(10,.95),0,.22,0,.42,.88).flatMap(p=>rose(...p,.085,c)))),
 efeu:()=>join(laubK(0,.1,0,.44,.78,'#17552f','#4f9f58',{b:.085,tief:1.1}),ranken(6,.44,'#4f9f58')),
 buchs:()=>join(topfB(),laubK(0,.62,0,.33,1,'#14702f','#58cf52',{b:.068,tief:1.9})),
 lavendel:()=>{const st=(n,R,h,k,c=['#9b7fe6','#7f62d0'])=>{const ps=[];for(let i=0;i<n;i++){const a=i*2.39996,q=Math.sqrt((i+.5)/n)*R,x=Math.cos(a)*q,z=Math.sin(a)*q,H=h*(1-.3*q/R),l=q*.55,X=x+Math.cos(a)*l,Z=z+Math.sin(a)*l;ps.push({g:wedel({a,x,z,f:t=>[l*t*t,H*t],w:.011,th:.9,n:4,m:4,form:()=>1}),c:'#6fae5a'});for(let j=0;j<k;j++){const t=j/k,f=.046*(1-t*.55);for(let m=0;m<3;m++){const w=m*2.094+j;ps.push({g:ball(3),c:(j+m)%2?c[0]:c[1],at:[X+Math.cos(a)*t*.05+Math.cos(w)*f*.55,H+j*.045-.03,Z+Math.sin(a)*t*.05+Math.sin(w)*f*.55],s:[f*.8,f*.85,f*.8]})}}}return ps},gr=(n,R)=>[...Array(n)].map((_,i)=>halm(i*2.4,R*(.5+(i%3)*.25),.22+(i%4)*.03,.022,i%2?'#86b878':'#74a868'));return build([...gr(16,.3),...st(11,.2,.5,7)])},
 farn:()=>build([...[...Array(8)].flatMap((_,i)=>gefiedert(i*.785,.54,.24,.26,.15,'#3f9f42')),...[...Array(6)].flatMap((_,i)=>gefiedert(i*1.047+.4,.34,.5,.24,.12,'#5fbf52',8))]),
 beerenbusch:()=>join(laubK(0,.24,0,.4,.86,'#14702f','#58cf52',{b:.095,tief:1.25}),(l=>build(l.flatMap(([x,y,z],i)=>[{g:ball(6),c:i%4===3?'#f16d58':'#e0433f',at:[x,y,z],s:.045},{g:ball(3),c:'#fff4ea',at:[x+.016,y+.027,z+.02],s:.009}])))(auf(kuppel(18,1),0,.24,0,.43,.9))),
 ziergras:()=>build([...Array(26)].map((_,i)=>halm(i*2.4,.1+(i%5)*.07,.46+(i%4)*.09,.026,['#b5cf66','#98bb52','#86ab48'][i%3])))};
G.roterAhorn=()=>treeOf('#a3271f','#ff7a4a');const FERTIG={b_laub:()=>G.tree,b_gold:()=>G.tree2,b_kirsch:()=>G.treeK,b_orange:()=>G.fruit,b_palme:()=>G.treeP,b_ahorn:G.roterAhorn,...ZIERB,...BUSCHB};delete G.roterAhorn;
const FG={};function furn(id){if(FG[id])return FG[id];if(id.startsWith('haus~'))return FG[id]={g:hausG(id.slice(5)),l:null};if(id==='zaun_holz')return FG[id]={g:G.zaun3,l:null};
 const[d,f]=id.split('~'),I=STADT[d];if(d==='sprenger')return FG[id]={g:build(modell11(d,kit11,BDATEN).p),l:null};if(FERTIG[d])return FG[id]={g:FERTIG[d](I?.farben?.[f|0]),l:null};if(I||id.startsWith('zaun_')){const m=modell6(I?d:id,I?.farben?.[f|0]||'',kit),g=build(m.p);return FG[id]={g:m.fertig.length?join(g,...m.fertig):g,l:m.g.length?build(m.g):null}}
 const m=museumMoebel(id,kit)||modell11(id,kit11,BDATEN)||modell9(id,kit)||modell7(id,kit)||modell5(id,kit)||modell4(id,kit)||modell2(id,kit)||modell(id,kit);return FG[id]={g:build(m.p),l:m.g.length?build(m.g):null}}
const FOTOG={},FOTOT=new Map();function fotoMesh(id,m){const it=itemOf(id),f=fotoVon(it.foto),q=f?.q||0,[,a,b]=FFORM[q],s=it.w>1?1.5/Math.max(a,b*1.25):.8/Math.max(a,b),w=a*s,h=b*s,k=q+'|'+it.w,G0=FOTOG[k]=FOTOG[k]||build([{g:box(w+.12,h+.12,.07,.025),c:'#b98350',at:[0,0,.035]},{g:box(w+.05,h+.05,.05,.01),c:'#fffaf0',at:[0,0,.055]}]),o=mesh(G0,m);if(m!==mat||!f?.u)return o;
 let t=FOTOT.get(f.v);if(!t){t=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;const i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true};i.src=f.u;FOTOT.set(f.v,t)}
 const P1=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));P1.position.z=.084;o.add(P1);return o}
let fotoStand='';
function furnMesh(id,m=mat){if(id.startsWith('foto'))return fotoMesh(id,m);const f=furn(id),o=mesh(f.g,m);if(f.l){const l=new THREE.Mesh(f.l,m===mat?glowMat:m);o.add(l)}return o}
function pattern(o,floor){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=o.a;x.fillRect(0,0,256,256);x.fillStyle=x.strokeStyle=o.b;
 const dot=(a,b,r)=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()};
 if(o.m==='streifen')for(let i=0;i<4;i++)x.fillRect(i*64,0,32,256);
 if(o.m==='punkte')for(let i=0;i<4;i++)for(let j=0;j<4;j++)dot(32+i*64+(j%2?16:-16),32+j*64,floor?7:11);
 if(o.m==='kreise')for(const[a,b]of[[64,64],[192,192]]){dot(a,b,52);x.fillStyle=o.a;dot(a,b,34);x.fillStyle=o.b;dot(a,b,16)}
 if(o.m==='blatt')for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.save();x.translate(32+i*64,32+j*64);x.rotate((i+j)%2?.7:-.7);x.beginPath();x.ellipse(0,0,9,22,0,0,7);x.fill();x.restore()}
 if(o.m==='sterne')for(const[a,b,r]of[[40,50,9],[150,30,5],[210,110,8],[90,140,5],[30,210,6],[170,200,10]]){x.beginPath();for(let k=0;k<10;k++){const q=k*Math.PI/5-Math.PI/2,s=k%2?r*.45:r*1.3;x.lineTo(a+Math.cos(q)*s,b+Math.sin(q)*s)}x.fill()}
 if(o.m==='dielen')for(let j=0;j<4;j++){x.fillRect(0,j*64,256,4);x.fillRect((j*97)%256,j*64,4,64)}
 if(o.m==='fliesen')for(let i=0;i<2;i++){x.fillRect(0,i*128,256,5);x.fillRect(i*128,0,5,256)}
 if(o.m==='schach')for(let i=0;i<2;i++)x.fillRect(i*128,i*128,128,128);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
let shellSig='',shellG=null;const placed=new Map();const WH=2.35;
function drawShell(h){const c=roomOf(h).cfg,S=sizeOf(h),WH=S.h||2.35,sig=JSON.stringify([h,c,kindOf(h)]);if(sig===shellSig)return;
 if(shellG){inner.remove(shellG);shellG.traverse(o=>{o.geometry?.dispose();if(o.material?.map){o.material.map.dispose();o.material.dispose()}})}
 if(!shellSig.startsWith('["'+h+'"')){for(const m of placed.values())inner.remove(m.m);placed.clear()}
 const fab=kindOf(h)==='fabrik';shellSig=sig;shellG=new THREE.Group();{const q=Math.max(S.w,S.d)/2+3;Object.assign(lamp.shadow.camera,{left:-q,right:q,top:q,bottom:-q});lamp.shadow.camera.updateProjectionMatrix()}shadowDirty=true;
 const tw=pattern([...WALLS,...XWALLS].find(q=>q.id===(c.w||(fab?'werk':'')))||WALLS[0]),tf=pattern([...FLOORS,...XFLOORS].find(q=>q.id===(c.f||(fab?'beton':'')))||FLOORS[0],true);
 const plane=(w,d,tx,u,v)=>{const t=tx.clone();t.repeat.set(u,v);t.needsUpdate=true;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),curved(new THREE.MeshLambertMaterial({map:t})));m.receiveShadow=true;shellG.add(m);return m};
 const f=plane(S.w,S.d,tf,S.w/2,S.d/2);f.rotation.x=-Math.PI/2;f.position.set(S.w/2,0,S.d/2);
 plane(S.w,WH,tw,S.w/2,WH/2).position.set(S.w/2,WH/2,0);
 const l=plane(S.d,WH,tw,S.d/2,WH/2);l.rotation.y=Math.PI/2;l.position.set(0,WH/2,S.d/2);const r=plane(S.d,WH,tw,S.d/2,WH/2);r.rotation.y=-Math.PI/2;r.position.set(S.w,WH/2,S.d/2);
 const ps=[],w='#fffaf0',wood='#a9713f';
 ps.push({g:box(S.w,.16,.07,.03),c:w,at:[S.w/2,.08,.035]},{g:box(S.w+.36,.16,.2,.05),c:wood,at:[S.w/2,WH+.06,-.08]});
 for(const x of[0,S.w]){const q=x?-1:1;ps.push({g:box(.07,.16,S.d,.03),c:w,at:[x+q*.035,.08,S.d/2]},{g:box(.2,.16,S.d+.2,.05),c:wood,at:[x-q*.08,WH+.06,S.d/2]},{g:box(.2,WH+.14,.2,.05),c:wood,at:[x-q*.08,WH/2+.07,S.d+.02]});
  for(const z of S.d>6?[2.2,5.6]:[S.d/2])ps.push({g:box(.09,1,1.2,.03),c:w,at:[x,1.4,z]},{g:box(.09,.86,.5,.03),c:'#a9e2f7',at:[x+q*.02,1.4,z-.28]},{g:box(.09,.86,.5,.03),c:'#a9e2f7',at:[x+q*.02,1.4,z+.28]},{g:box(.24,.07,1.3,.03),c:w,at:[x+q*.08,.88,z]})}
 // Fußmatte an der Tür
 ps.push({g:box(1.7,.05,.62,.02),c:'#d9574a',at:[S.w/2,.015,S.d-.36]},{g:box(1.46,.05,.4,.02),c:'#f6d9a4',at:[S.w/2,.022,S.d-.36]},{g:box(S.w+.3,.12,.22,.05),c:wood,at:[S.w/2,-.05,S.d+.1]});
 const m=mesh(build(ps));m.castShadow=false;shellG.add(m);inner.add(shellG);
 lamp.position.set(S.w/2-3.4,9.5,S.d/2+5.2);lamp.target.position.set(S.w/2,0,S.d/2)}
function put(m,id,x,y,r,lift=0){const it=itemOf(id),[w,d]=dims(it,r);if(it.e==='w')m.position.set(x+it.w/2,1.5,.01);else{m.position.set(x+w/2,lift,y+d/2);m.rotation.y=r*Math.PI/2}}
function roomSync(h){drawShell(h);const it=roomOf(h).items;{const v=fotos().map(f=>f.u?f.v:0).join();if(v!==fotoStand){fotoStand=v;for(const[k,o]of placed)if(o.i.startsWith('foto')){inner.remove(o.m);placed.delete(k)}}}
 for(const[k,v]of placed)if(!it[k]||it[k].i!==v.i||it[k].r!==v.r||(it[k].h|0)!==v.h){inner.remove(v.m);placed.delete(k);shadowDirty=true}
 for(const k in it)if(!placed.has(k)&&it[k].i!=='band'){const v=it[k],m=furnMesh(v.i),[x,y]=platzVon(k,v);put(m,v.i,x,y,v.r);if(itemOf(v.i).e==='r')m.castShadow=false;inner.add(m);placed.set(k,{m,i:v.i,r:v.r,h:v.h|0});shadowDirty=true}}
// ---------- Fabrik: Bänder, Waren und Anzeigen in wenigen Zeichenaufrufen ----------
const viele=(g,n,m=mat)=>{const o=new THREE.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;o.receiveShadow=true;inner.add(o);return o};
let FB=null;const fm=new THREE.Matrix4(),fq=new THREE.Quaternion(),fp=V(0,0,0),fs=V(1,1,1),fy=V(0,1,0);
function drawFab(h,t){const an=kindOf(h)==='fabrik';if(!FB){if(!an)return;const wa=waren({THREE,box,cyl,ball});
  FB={bett:viele(build([{g:box(.99,.1,.99,.03),c:'#46525f',at:[0,.05,0]},{g:box(.82,.05,.99,.015),c:'#6a7988',at:[0,.09,0]}]),225),pfeil:viele(build([-1,1].map(s=>({g:box(.05,.03,.26,.01),c:'#ffd45e',at:[s*.085,.122,0],rot:[0,-s*.8,0]}))),450),
   ruf:viele(build([{g:new THREE.CapsuleGeometry(.075,.24,5,12),c:'#ff4b3a',at:[0,.32,0]},{g:ball(10),c:'#ff4b3a',s:.085}]),60),balken:viele(build([{g:box(.62,.1,.03,.01),c:'#7be06a',at:[.31,0,0]}]),60),w:Object.fromEntries(Object.entries(wa).map(([k,p])=>[k,viele(build(p),500)]))};FB.pfeil.receiveShadow=FB.balken.receiveShadow=false}
 const alle=[FB.bett,FB.pfeil,FB.ruf,FB.balken,...Object.values(FB.w)];if(!an){if(FB.an)for(const o of alle)o.count=0;FB.an=FB.fl=null;return}
 const F=flows(h),set=(o,x,y,z,r,s=1,sx=s)=>o.setMatrixAt(o.count++,fm.compose(fp.set(x,y,z),fq.setFromAxisAngle(fy,r),fs.set(sx,s,s)));
 if(FB.fl!==F||FB.an!==h){FB.fl=F;FB.an=h;FB.bett.count=0;for(const n of F.L)if(n.id==='band')set(FB.bett,n.x+.5,0,n.y+.5,n.r*Math.PI/2);FB.bett.instanceMatrix.needsUpdate=true;shadowDirty=true}
 for(const o of alle)if(o!==FB.bett)o.count=0;
 const v=1.1;for(const n of F.L){const cx=n.x+n.s/2,cz=n.y+n.s/2;
  if(n.id!=='band'){const l=lage(h,n);if(l&&FB.ruf.count<60)set(FB.ruf,cx,(n.id==='kiste'?.95:1.75)+Math.abs(Math.sin(t*3+n.x))*.12,cz,0,n.id==='kiste'?.7:1);
   if(n.id==='kiste'&&FB.balken.count<60){const f=total(inhalt(h,n.k))/KISTE,a=n.r*Math.PI/2;if(f>.01)set(FB.balken,cx+Math.sin(a)*.515-Math.cos(a)*.31,.34,cz+Math.cos(a)*.515+Math.sin(a)*.31,a,1,f)}continue}
  const a=DIR[n.r],e=n.ed==null?a:DIR[n.ed],ort=u=>u<.5?[cx-e[0]*(.5-u),cz-e[1]*(.5-u)]:[cx+a[0]*(u-.5),cz+a[1]*(u-.5)];
  for(const o of[0,.5]){const u=(t*v+o)%1;set(FB.pfeil,cx+a[0]*(u-.5)*.9,0,cz+a[1]*(u-.5)*.9,n.r*Math.PI/2)}
  // Dichte der Waren zeigt die Menge; auf jedem Band dieselbe Folge, damit sie ohne Sprung weiterlaufen
  const m=total(n.in);if(!m)continue;const ab=Math.max(.42,Math.min(4,2.4/Math.min(BANDMAX,m))),k0=Math.ceil((n.dist-t*v)/ab-1e-6),W=Object.entries(n.in);
  for(let k=k0;k*ab+t*v<n.dist+1;k++){const u=k*ab+t*v-n.dist;let z=(((k*.618034)%1)+1)%1*m,g=W[0][0];for(const[q,c]of W){g=q;if((z-=c)<0)break}
   const o=FB.w[g];if(o&&o.count<500){const[x,y]=ort(u);set(o,x,.12,y,(u<.5?n.ed??n.r:n.r)*Math.PI/2)}}}
 for(const o of alle)if(o!==FB.bett)o.instanceMatrix.needsUpdate=true}
// ---------- Tierbewohner ----------
const TI={};function makeTier(id){const G=GAESTE[id],d0=TIERE[id]?.bau?baukasten(id,TIERE[id].bau,{THREE,box,cyl,ball}):tierTeile(G?G.v:id,{THREE,box,cyl,ball,clay}),d=G?gefaerbt(d0,G.f):d0,hund=!!d.wedel,g=new THREE.Group(),kl=new THREE.Group(),kopf=new THREE.Group(),sw=new THREE.Group(),m=(p,o,at)=>{const q=mesh(build(p),charMat);q.castShadow=false;if(at)q.position.set(...at);o.add(q);return q};
 kl.position.y=d.hub;g.add(kl);m(d.body,kl);kopf.position.set(...d.hy);kopf.scale.setScalar(d.ks);kl.add(kopf);m(d.kopf,kopf);sw.position.set(...d.schwanz.at);kl.add(sw);m(d.schwanz.p,sw);
 const be=d.beine.map(b=>m(b.p,g,b.at)),ar=d.arme.map((p,i)=>m(p,kl,[(i?1:-1)*d.arm[0],d.arm[1],0])),blob=new THREE.Mesh(blobGeo,blobMat);blob.position.y=.025;blob.renderOrder=2;blob.scale.set(.85,1,.85);g.add(blob);g.rotation.order='YXZ';return{blob,g,kl,kopf,sw,be,ar,by:d.hub,hund,th:d.th,yaw:0,sit:0,gr:0}}
// Dinge, die Bewohner bei ihren Hobbys in der Hand halten
const PROP={2:()=>[{g:box(.2,.02,.16,.006),c:'#e8574a',at:[0,.235,.2],rot:[.75,0,0]},{g:box(.185,.022,.145,.005),c:'#fffdf5',at:[0,.243,.206],rot:[.75,0,0]},{g:box(.006,.024,.146,.002),c:'#d8cba4',at:[0,.246,.208],rot:[.75,0,0]}],
 3:()=>[{g:ball(12),c:'#ff5a4a',s:.075},{g:ball(12),c:'#ffffff',s:[.0765,.02,.0765]}],
 4:()=>[{g:ball(14),c:'#d98a3a',at:[-.05,.15,.18],s:[.095,.075,.035]},{g:ball(14),c:'#d98a3a',at:[.045,.185,.18],s:[.07,.06,.034]},{g:cyl(.024,.024,.02,14),c:'#3a2418',at:[-.01,.165,.212],rot:[Math.PI/2,0,0]},{g:box(.24,.028,.022,.008),c:'#7a4a28',at:[.18,.24,.185],rot:[0,0,.38]},{g:box(.06,.045,.024,.01),c:'#5b3a1c',at:[.3,.29,.185],rot:[0,0,.38]}],
 5:()=>[{g:cyl(.007,.017,.8,8),c:'#8a5a30',at:[.12,.36,.42],rot:[.95,0,0]},{g:cyl(.0025,.0025,.62,4),c:'#fffdf5',at:[.12,.25,.75]},{g:ball(9),c:'#ef4b3f',at:[.12,-.06,.75],s:.035}],
 6:()=>[{g:cyl(.07,.08,.12,16),c:'#5b8fd6',at:[.13,.1,.2]},{g:cyl(.012,.018,.17,8),c:'#5b8fd6',at:[.13,.1,.31],rot:[1.15,0,0]},{g:new THREE.TorusGeometry(.05,.011,8,16),c:'#3a6fb0',at:[.13,.17,.17],rot:[0,Math.PI/2,0]}],
 7:()=>[{g:cyl(.095,.08,.03,20),c:'#3a4650',at:[.1,.12,.25]},{g:cyl(.012,.012,.15,8),c:'#a9713f',at:[.12,.125,.12],rot:[Math.PI/2,0,0]},{g:ball(10),c:'#fffdf5',at:[.1,.142,.25],s:[.055,.01,.05]},{g:ball(8),c:'#ffc23a',at:[.105,.152,.25],s:[.022,.014,.022]}]};
PROP[9]=()=>[{g:cyl(.055,.042,.085,16),c:'#fff',at:[.13,.17,.2]},{g:cyl(.046,.046,.012,14),c:'#6b4226',at:[.13,.212,.2]},{g:new THREE.TorusGeometry(.028,.009,6,14),c:'#fff',at:[.19,.17,.2]}];
const PG={};
function propTier(f,akt,t){if(f.pk!==akt){if(f.prop){f.kl.remove(f.prop);f.prop=null}f.pk=akt;if(PROP[akt]){f.prop=new THREE.Mesh(PG[akt]=PG[akt]||build(PROP[akt]()),charMat);f.kl.add(f.prop)}}
 const L=f.ar[0].rotation,R=f.ar[1].rotation,s=Math.sin,A=Math.abs;
 switch(akt){
 case 1:f.kl.position.y+=A(s(t*5))*.06;f.kl.rotation.z=s(t*5)*.13;L.x=-.5+s(t*5)*.9;R.x=-.5-s(t*5)*.9;L.z=-1.3;R.z=1.3;f.g.rotation.y+=s(t*2.4)*.7;break;
 case 2:L.x=R.x=-1.15;L.z=.12;R.z=-.12;f.kopf.rotation.x=.22+s(t*.6)*.03;break;
 case 3:{const u=(t*1.15)%1,h=4*u*(1-u);f.prop.position.set(s(t*3.6)*.09,.32+h*.55,.21);f.prop.rotation.x=t*4;const k=u<.18||u>.82?1:0;L.x=R.x=-1.25-k*.35;L.z=-.1;R.z=.1;f.kopf.rotation.x=-.12-h*.2;break}
 case 4:L.x=-1.15;L.z=.35+s(t*9)*.22;R.x=-1.2;R.z=-.0;f.kl.rotation.z=s(t*2.6)*.06;f.kopf.rotation.z=s(t*2.6)*.12;break;
 case 5:{const b=Math.max(0,s(t*.9)-.93)*9;R.x=-1.05-b;R.z=.0;L.x=-1;L.z=.15;f.prop.rotation.x=-b*.25;f.prop.position.y=s(t*2)*.006;break}
 case 6:R.x=-1.0;R.z=0;L.x=-.4;f.kl.rotation.x=.12+Math.max(0,s(t*1.4))*.16;break;
 case 7:R.x=-1.05+s(t*7)*.12;R.z=.0;L.x=-.7+s(t*5)*.3;L.z=.1;f.prop.position.y=A(s(t*3.5))*.03;break;
 case 9:{const u=Math.max(0,s(t*.8)-.75)*4;R.x=-1-u*.7;R.z=-.05;L.x=-.7;L.z=.1;f.prop.position.set(-.05*u,u*.17,-.02*u);f.prop.rotation.x=-u*.5;f.kopf.rotation.x=-u*.12;break}
 case 8:f.kopf.rotation.x=.38+s(t*1.2)*.04;f.kopf.rotation.z=.14;L.x=R.x=-.6;break}}
function poseTier(f,t,walk,sit,dt,gruss=0){f.sit+=(sit-f.sit)*Math.min(1,dt*6);f.gr+=(gruss-f.gr)*Math.min(1,dt*8);const w=walk>0,s=w?Math.sin(walk):0,q=f.sit,ab=(f.by-.07)*q;
 f.be.forEach((b,i)=>{b.rotation.x=(i?-s:s)*.85-1.42*q;b.rotation.y=(i?1:-1)*.22*q;b.position.y=f.by-ab});
 f.ar.forEach((a,i)=>{a.rotation.x=(i?s:-s)*.8-.45*q;a.rotation.z=(i?1:-1)*(.38+(w?0:Math.sin(t*2)*.03))});
 {const a=f.ar[1];a.rotation.x+=(-.25-a.rotation.x)*f.gr;a.rotation.z+=(1.95+Math.sin(t*11)*.3-a.rotation.z)*f.gr}
 f.kl.position.y=f.by-ab+(w?Math.abs(Math.cos(walk))*.03:Math.sin(t*2.2)*.005);f.kl.rotation.x=w?.08:0;f.kl.rotation.z=w?Math.sin(walk)*.05:0;
 f.kopf.rotation.x=w?-.05:0;f.kopf.rotation.z=Math.sin(t*.8+(f.hund?0:2))*.07;
 f.sw.rotation.y=f.hund?Math.sin(t*(w?13:9))*.5:Math.sin(t*1.7)*.35;f.sw.rotation.x=f.hund?0:Math.sin(t*1.1)*.08}
function drawTiere(t,dt,home,p){const wer=!p?[]:home?drinnen(home):draussenTiere().filter(id=>weltY(tier[id].z)===inselJetzt&&(plan||Math.abs(tier[id].x-cam.x)<24&&tier[id].z>cam.z-34&&tier[id].z<cam.z+12)).map(id=>({id,q:tier[id]})),da=wer.map(w=>w.id),S=home?inner:scene;for(const id in TI)if(!da.includes(id)&&TI[id].g.visible){TI[id].g.visible=false;TI[id].tag.style.display=TI[id].bl.style.display='none'}
 for(const w of wer){const id=w.id,q=w.q||w,f=TI[id]=TI[id]||(q=>{q.tag=document.createElement('div');q.tag.className='tag';q.tag.textContent=wesen(id).n;q.bl=document.createElement('div');q.bl.className='blase';document.body.append(q.tag,q.bl);return q})(makeTier(id));if(f.g.parent!==S)S.add(f.g);f.g.visible=true;
  f.g.position.set(q.x,home?q.sit&&q.hoch?(q.hoch-.03)*f.sit:0:weich(f,q.x,q.z,dt,scene),q.z);f.blob.position.y=.025-f.g.position.y*(home&&q.hoch?1:0);let d=Math.atan2(q.dx,q.dz)-f.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));f.yaw+=d*Math.min(1,dt*8);f.g.rotation.y=f.yaw;const R=tierRuf[id],ruft=R&&R.bis>Date.now();poseTier(f,t+(f.hund?0:3)+f.th*9,q.walk||0,q.sit,dt,q.lieg?0:q.halt>Date.now()||ruft||(panel==='tier'||panel==='gast')&&tab===id?1:0);propTier(f,home&&!q.buehne&&!q.kaffee||q.walk||q.halt>Date.now()?0:q.kaffee?9:q.akt|0,t+f.th*5);if(q.tanz||q.buehne){const a=t*5.2+f.th*21;f.g.position.y=Math.abs(Math.sin(a))*(q.tanz?.13:.03)+(q.buehne?.2:0);if(q.tanz){f.g.rotation.y=f.yaw+Math.sin(a*.5)*.7;f.ar.forEach((o,i)=>{o.rotation.z=(i?1:-1)*(1.7+Math.sin(a+i*2)*.7)})}}f.blob.visible=!q.lieg;f.g.rotation.x=q.lieg?-Math.PI/2:0;if(q.lieg){f.g.position.y=.66;f.g.rotation.y=f.yaw=Math.atan2(q.dx,q.dz)}
  const oben=q.lieg?V(q.x-q.dx*.8,1.15,q.z-q.dz*.8):V(q.x,f.g.position.y+(q.sit?-.18:0)+f.th,q.z),tut=!home&&!q.walk&&q.akt&&((t*.09+f.th*7.3)%1)<.4?TUTE[q.akt]:!home&&TIERE[id]&&laedtEin(id)?'☕':q.lieg&&(t*.25%1)<.7?'💤':'';if(home||Math.hypot(q.x-chars[p].x/T,q.z-chars[p].y/T)<4.5)putTag(f.tag,oben);else f.tag.style.display='none';
  if(ruft&&home||tut&&(home||Math.hypot(q.x-chars[p].x/T,q.z-chars[p].y/T)<9)){f.bl.textContent=ruft&&home?R.t:tut;f.bl.className='blase'+(ruft&&home?'':' emoji');f.bl.style.display='block';const[x,y]=toScreen(oben);f.bl.style.transform=`translate(${x}px,${y-32}px) translate(-50%,-100%)`}else f.bl.style.display='none'}}
const tiPics={};window.tierBild=id=>{if(tiPics[id])return tiPics[id];try{window.moebelBild('pflanze');const f=makeTier(id);for(let i=0;i<9;i++)poseTier(f,.14,0,0,1,1);f.kopf.rotation.z=.08;f.g.rotation.y=.35;tr.setSize(260,300);ts2.add(f.g);const c=new THREE.PerspectiveCamera(20,260/300,.1,30);{const g=Math.max(1,f.th/1.34);c.position.set(0,.85*g,4.3*g);c.lookAt(0,.6*g,0)}tr.render(ts2,c);const u=tr.domElement.toDataURL();ts2.remove(f.g);tr.setSize(144,144);return tiPics[id]=u}catch(e){return''}};window.tierBild.fertig=id=>tiPics[id];
// ---------- Ausstellung im Museum: folgt aus dem, was gestiftet wurde ----------
const FALT=[...DINO,...KLEIN],kit4={THREE,box,cyl,ball},FO={},fossG=k=>FO[k]=FO[k]||build(FALT.includes(k)?foss4(k,kit4):fund8(k,kit4));let AU=null,auK='';
window.fossBild=k=>{const id='foss_'+k;if(pics[id])return pics[id];try{window.moebelBild('pflanze');const o=new THREE.Mesh(fossG(k),new THREE.MeshLambertMaterial({vertexColors:true}));ts2.add(o);const b=new THREE.Box3().setFromObject(o),c=b.getCenter(V(0,0,0)),D=b.getSize(V(0,0,0)).length()/2/Math.sin(12*Math.PI/180)*.92;tc.position.set(c.x+D*.25,c.y+D*.45,c.z+D*.86);tc.lookAt(c);tr.render(ts2,tc);pics[id]=tr.domElement.toDataURL();ts2.remove(o);return pics[id]}catch(e){return''}};
const texte=new Map();function bildTex(k,src){if(texte.has(k))return texte.get(k);const t=new THREE.Texture();t.colorSpace=THREE.SRGBColorSpace;const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=240;c.height=Math.round(240*(i.height||152)/(i.width||240));c.getContext('2d').drawImage(i,0,0,c.width,c.height);t.image=c;t.needsUpdate=true};i.src=src;texte.set(k,t);return t}
const tafelG=new THREE.PlaneGeometry(1,1),flaeche=(k,src,durch)=>new THREE.Mesh(tafelG,curved(new THREE.MeshBasicMaterial({map:bildTex(k,src),transparent:!!durch,alphaTest:durch?.35:0,side:THREE.DoubleSide})));
const gemTexe=new Map();function gemTex(q){if(gemTexe.has(q.id))return gemTexe.get(q.id);const t=new THREE.Texture(),c=document.createElement('canvas'),x=c.getContext('2d');t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;c.width=300;c.height=Math.round(300*q.h/500);x.fillStyle='#efe0c0';x.fillRect(0,0,c.width,c.height);x.fillStyle='#8a7350';x.font='700 26px sans-serif';x.textAlign='center';q.n.split(' ').forEach((w,i,l)=>x.fillText(w,150,c.height/2+(i-(l.length-1)/2)*30,280));t.image=c;t.needsUpdate=true;gemTexe.set(q.id,t);
 const hol=n=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{x.drawImage(i,0,0,c.width,c.height);t.needsUpdate=true};i.onerror=()=>{if(n<3)setTimeout(()=>hol(n+1),4000*(n+1))};i.src=q.url};hol(0);return t} // bis das Bild geladen ist, steht der Titel im Rahmen
const SAAL={'96_98':'fisch',...Object.fromEntries(Object.entries(FSAAL).map(([k,q])=>[q.h,'f_'+k])),'97_98':'kunst','98_98':'arch','104_98':'dino','105_98':'kultur'};
function drawAusstellung(h,t){const k=h&&kindOf(h),an=k==='museum'||k==='halle'||k==='kunsth'||k==='forscher',saal=k==='kunsth'?'haendler':k==='forscher'?'zelt':SAAL[h]||'foyer',groesst=()=>FISH.reduce((a,f)=>{const r=recOf(f.id);return r&&(!a||r.cm>a.r.cm)?{f,r}:a},null),key=an?h+'|'+Object.keys({...stats[1].got,...stats[2].got}).filter(q=>q.startsWith('mu:')).length+(saal==='fisch'?'|'+(groesst()?.r.cm||0):'')+(saal==='zelt'?'|'+ladenLvl(k):'')+(saal==='haendler'?'|'+staender(h).length+gemHeute().map(q=>q.g.id+q.weg).join():''):'';
 if(key!==auK){auK=key;if(AU){inner.remove(AU.g);AU.g.traverse(o=>o.material&&o.material!==mat&&o.material!==glowMat&&o.material.dispose());AU=null}shadowDirty=true;if(!an)return;const g=new THREE.Group();AU={g,f:[]};inner.add(g);
  if(saal!=='haendler'&&saal!=='zelt'){const d=museumDeko(saal,sizeOf(h),kit),m=mesh(build(d.p));g.add(m);if(d.l.length)g.add(new THREE.Mesh(build(d.l),glowMat))}
  const fb=(id,x,y,z,s,rx=0)=>{const m=fischBild(id);m.material.map=ladeTex('k'+id,fischUrl(id),240,160,i=>fischNochmal(i,id));curved(m.material);m.scale.set(s,s,1);m.position.set(x,y,z);m.rotation.x=rx;g.add(m);return m};
  // Gemälde in ihren Rahmen: b und h sind der Platz, den das Bild füllen darf
  const rahmen=[],gemaelde=(g0,x,y,z,b,h,rx,leer)=>{const v=g0.h/500,B=Math.min(b,h/v),H=B*v,n=[0,-Math.sin(rx),Math.cos(rx)],at=d=>[x,y+n[1]*d,z+n[2]*d];if(leer){rahmen.push({g:box(B,H,.02,.008),c:'#e2d3b4',at:at(.07),rot:[rx,0,0]});return}
   rahmen.push({g:box(B+.12,H+.12,.07,.02),c:'#d9ab45',at:at(.08),rot:[rx,0,0]},{g:box(B+.05,H+.05,.07,.01),c:'#a87a22',at:at(.09),rot:[rx,0,0]});const m=new THREE.Mesh(tafelG,curved(new THREE.MeshBasicMaterial({map:gemTex(g0)})));m.scale.set(B,H,1);m.position.set(...at(.13));m.rotation.x=rx;g.add(m)};
  if(saal==='haendler'){const l=gemHeute();staender(h).forEach((k,i)=>{const q=l[i],[x,y]=k.split('_').map(v=>parseInt(v));if(q&&!q.weg)gemaelde(q.g,x+.5,1.08,y+.56,1.15,1.05,-.2)})}
  // Plakette in Weinrot und Gold, überall im Museum gleich
  const plakette=(n,x,y,z0,b,rx)=>{const m=new THREE.Mesh(tafelG,curved(new THREE.MeshBasicMaterial({map:ladeTex('plak'+n,'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="150" viewBox="0 0 900 150"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#ffe9a8"/><stop offset=".5" stop-color="#e0ae3e"/><stop offset="1" stop-color="#b98422"/></linearGradient></defs><path d="M34 6H866Q866 34 894 34V116Q866 116 866 144H34Q34 116 6 116V34Q34 34 34 6Z" fill="url(#g)" stroke="#8a5f18" stroke-width="5"/><path d="M50 22H850Q854 44 878 48V102Q854 106 850 128H50Q46 106 22 102V48Q46 44 50 22Z" fill="#5c1f30" stroke="#f7d77e" stroke-width="4"/><g fill="#f7d77e"><circle cx="62" cy="75" r="9"/><circle cx="838" cy="75" r="9"/><path d="M92 75l14-9 14 9-14 9zM780 75l14-9 14 9-14 9z"/></g><text x="450" y="97" font-family="Georgia,serif" font-weight="700" font-size="${n.length>18?56:n.length>11?66:78}" fill="#ffeec2" text-anchor="middle">${n}</text></svg>`),900,150),transparent:true})));m.scale.set(b,b/6,1);m.position.set(x,y,z0);m.rotation.x=rx;g.add(m)};
  if(saal==='zelt')Object.entries(roomOf(h).items).filter(([,v])=>v.i==='vitrine').forEach(([q],i)=>{const[x,y]=q.split('_').map(v=>parseInt(v)),m=mesh(fossG(['knolle','scherbe','ammonit','ei'][i%4]));m.position.set(x+.5,.79,y+.5);m.rotation.y=x?-.5:.5;m.scale.setScalar(1.1);g.add(m)});
  else if(saal==='foyer'||saal==='haendler');
  else if(saal==='dino')Object.keys(DINOS).forEach((d,i)=>{const[x,y]=DPOD[i];for(const z in DINOS[d][1])if(ausg('fo_'+d+'_'+z)){const m=mesh(fossG(d+'_'+z));m.position.set(x+3,.05,y+1.5);g.add(m)}plakette(DINOS[d][0],x+3,.27,y+2.97,2.3,-.3)});
  else if(saal==='kultur'){const st=(l,x0,y)=>l.forEach((k,i)=>{if(!ausg('fo_'+k))return;const m=mesh(fossG(k));m.position.set(x0+i*2+.5,.79,y+.5);m.scale.setScalar(1.1);g.add(m)});st(Object.keys(SCHATZ),4,2);plakette('Alte Kulturen',15.5,2.5,.3,4.6,-.35);[[STRANDF,1,'Vom Strand'],[WALDF,11,'Aus dem Wald'],[MEERF,21,'Urzeitmeer']].forEach(([o,x,n])=>{st(Object.keys(o),x,6);rahmen.push({g:box(3.5,.62,.1,.03),c:'#8a5a34',at:[x+4.5,.33,7.0],rot:[-.3,0,0]});plakette(n,x+4.5,.36,7.08,3.2,-.3)})}
  else if(saal==='arch'){plakette('Dinosaurier',2,2.82,.42,2.5,-.4);plakette('Alte Schätze',14,2.82,.42,2.5,-.4);plakette('Langhals',8,.27,4.97,2.3,-.3);for(const q of DINO)if(ausg('fo_'+q)){const m=mesh(fossG(q));m.position.set(8,.05,3.5);g.add(m)}KLEIN.forEach((q,i)=>{if(!ausg('fo_'+q))return;const m=mesh(fossG(q));m.position.set(i<4?1.5:14.5,.8,2.5+(i%4)*2);m.rotation.y=i<4?.6:-.6;m.scale.setScalar(1.15);g.add(m)})}
  else if(saal==='fisch'||saal[1]==='_'){const da=w=>FISH.filter(f=>f.w===w),z=q=>ausg(q.id),S1=saal[1]==='_'?saal[2]:'';
   if(saal==='fisch')for(const k in FTOR)plakette(FSAAL[k].n,FTOR[k]+1,3.0,.42,2.8,-.4);
   // Aquarien: Schwimmer ziehen ihre Bahnen, Krebse, Muscheln und Schnecken bleiben am Boden
   const boden={r:'krebs signal wollhand bachfloh perlm feuersal riesensal groppe',x:'assel schlangst seefeder giesskan roehrenw segelfl yeti huepf riesenkr schuppenf dreibein',m:''},wasser=(b,h,d,x,y,zz,c,o)=>{ // ein Körper statt einzelner Scheiben: so färbt er alles darin gleich stark
     const m=new THREE.Mesh(new THREE.BoxGeometry(b,h,d),curved(new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false})));m.position.set(x,y+h/2,zz);m.renderOrder=6;g.add(m);
     const wl=[...Array(Math.round(b*d*.55))].map((_,i)=>{const u=dice('wl'+i+c,1000)/1000*b,v=dice('wv'+i+c,1000)/1000*d,l=.3+dice('wz'+i,10)*.05;return`<path d="M${u.toFixed(2)} ${v.toFixed(2)}q${l/4} -.07 ${l/2} 0t${l/2} 0" fill="none" stroke="#fff" stroke-width=".035" stroke-linecap="round" opacity="${.35+i%3*.15}"/>`}).join(''),
      q=new THREE.Mesh(tafelG,curved(new THREE.MeshBasicMaterial({map:ladeTex('welle'+c,'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${b*64}" height="${d*64}" viewBox="0 0 ${b} ${d}"><rect width="${b}" height="${d}" fill="#dff6ff" opacity=".1"/><rect x=".04" y=".04" width="${b-.08}" height="${d-.08}" fill="none" stroke="#f2fcff" stroke-width=".06" opacity=".75"/>${wl}</svg>`),Math.round(b*64),Math.round(d*64)),transparent:true,depthWrite:false})));q.scale.set(b,d,1);q.rotation.x=-Math.PI/2;q.position.set(x,y+h+.006,zz);q.renderOrder=7;g.add(q)},groesse3=f=>Math.min(1.2,.36+Math.sqrt(f.max)*.036);
   if(S1&&!TIEFB[S1]){const B=boden[S1].split(' ');let nb=0,ns=0;for(const f of da(S1)){const unten=B.includes(f.id),i=unten?nb++:ns++;if(!z(f))continue;const s=groesse3(f),x0=i%2?15:0;
     if(unten){const n=Math.ceil(B.length/2),s1=Math.min(.85,Math.max(.55,s)),m=fb(f.id,x0+1+(i/2|0)*(13/n)+13/n/2+.5,.42+s1*.42,1.62,s1,-.35);AU.f.push({m,s:s1,fest:1,x:m.position.x,geh:/^(krebs|signal|wollhand|yeti|riesenkr|assel|feuersal|riesensal|schuppenf)$/.test(f.id)?.45:0,p:dice(f.id+'p',100)/10});continue}
     const m=fb(f.id,3,1,1,s,-.35);AU.f.push({m,s,x0,w:12,v:.022+dice(f.id+'v',30)/750,p:dice(f.id+'p',100)/100*20,y:Math.min(2-s*.44,.8+((i>>1)*7%25)/25*1.3),z:.72+((i>>1)%8)*.11})}
    for(const x of[8,23]){plakette(FSAAL[S1].n,x,.24,2.06,3,-.3);wasser(13.7,1.76,1.8,x,.39,1,{r:'#2f9cc8',m:'#1f86cc',x:'#2438c8'}[S1],{r:.28,m:.28,x:.24}[S1])}}
   if(S1==='b'){const S0=['qualle','spiegele','sepia','perlboot','oktopus','mandarin'],G=/krabbe|kreb|krabb|hummer|languste|einsied|garnele|putzer|harlekin|winker|dekor|palmend|pfeil|wellhorn|kauri|kegel|nackt/;let nb=0,ns=0;
    for(const f of da('b')){const schw=S0.includes(f.id),i=schw?ns++:nb++;if(!z(f))continue;if(schw){const m=fb(f.id,5,1,3,.72,-.5);AU.f.push({m,s:.72,x0:.8,w:14.4,v:.03+i*.006,p:i*3.1,y:1.75,z:1.7+i*.55});continue}
     const o=i%11,j=i/11|0,zz=2.05+j*1.07,x=3.1+o*1.45+(j%2)*.65,m=fb(f.id,x,1.2-j*.2+.27,zz,.68,-.5);AU.f.push({m,s:.68,fest:1,x,geh:G.test(f.id)?.28:0,p:dice(f.id+'p',100)/10})}
    plakette('Meeresboden',10.5,.24,6.06,3,-.3);wasser(16.7,1.56,4.72,10.5,.42,3.5,'#1f94d2',.24)}
   if(S1==='t'){const O=['laubfrosch','schildi','tfrosch','kroete','fkoenig','schmucks','posthorn','ochsenf','pfeilgift','schnapp','wlaeufer','gelbrand'];let ns=0;
    for(const f of da('t')){const k=O.indexOf(f.id),i=k<0?ns++:0;if(!z(f))continue;if(k>=0){const x=10.5-7+k%6*2.8,m=fb(f.id,x,1.36,3.5+(k<6?-1.45:.95),.8,-.5);AU.f.push({m,s:.8,fest:1,x,geh:0,p:dice(f.id+'p',100)/10});continue}
     const s=Math.min(1,.42+Math.sqrt(f.max)*.045),m=fb(f.id,5,.6,3,s,-.95);AU.f.push({m,s,x0:.6,w:14.8,v:.018+dice(f.id+'v',30)/900,p:dice(f.id+'p',100)/100*20,y:.62,z:1.7+(i*7%19)*.2,auf:.03})}
    plakette('Teich',10.5,.24,6.06,3,-.3);wasser(16.6,.62,4.66,10.5,.36,3.5,'#1f9a9c',.28)}
   const G0=saal==='fisch'&&groesst();if(G0){fb(G0.f.id,10,1.62,4.72,1,-.12);const txt=G0.f.n+' · '+G0.r.cm+' cm · '+chars[G0.r.big].name,m=new THREE.Mesh(tafelG,curved(new THREE.MeshBasicMaterial({map:ladeTex('rek'+txt,'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="150"><g fill="#fff8e8" font-family="sans-serif" font-weight="800" text-anchor="middle"><text x="320" y="56" font-size="44" fill="#ffd97a">Größter Fang</text><text x="320" y="118" font-size="${Math.min(46,1000/txt.length)}">${txt.replace(/[<&>]/g,'')}</text></g></svg>`),640,150),transparent:true})));m.scale.set(2.2,.515,1);m.position.set(10,1.03,4.68);m.rotation.x=-.12;g.add(m)}}
  else{Object.keys(KUNST).forEach((q,i)=>{if(!ausg('ku_'+q))return;const m=flaeche('ku'+q,bildAus(KUNST[q][2])),[x,y]=HALLE['97_98'].l.filter(q=>q[0]==='staffelei')[i].slice(1);m.scale.set(.84,.64,1);m.position.set(x+.5,1.025,y+.5+.137);m.rotation.x=-.12;g.add(m)});
   GWAND.forEach(([x,y],e)=>{wandVon(e).forEach((q,i)=>gemaelde(q,x+.65+i*1.3,1.1,y+.44,1.1,1.36,-.45,!ausg('g_'+q.id)));plakette(GEPOCHE[e],x+6.5,2.3,y+.02,4.5,-.45);for(const s of[-1.5,1.5])rahmen.push({g:box(.1,.3,.06,.02),c:'#b98422',at:[x+6.5+s,1.96,y+.0],rot:[-.45,0,0]})});
   const ps=[],pj=Math.ceil(Object.keys(TIERE).length/2);Object.keys(TIERE).forEach((id,i)=>{const x=1.2+(i%pj)*(28.6/(pj-1)),y=2.55-Math.floor(i/pj)*.74,da=ausg('po_'+id);ps.push({g:box(.64,.62,.05,.02),c:da?RAR[TIERE[id].rar].f:'#c9a25a',at:[x,y,.03]},{g:box(.54,.52,.04,.01),c:da?'#fff6e2':'#efe0c4',at:[x,y,.045]});if(da){const m=flaeche('po'+id,window.tierBild(id),1);m.scale.set(.45,.52,1);m.position.set(x,y,.075);g.add(m)}});const m=mesh(build(ps));m.castShadow=false;g.add(m)}
  if(rahmen.length){const m=mesh(build(rahmen));m.castShadow=false;g.add(m)}}
 if(AU)for(const q of AU.f){if(q.fest){q.m.rotation.z=Math.sin(t*.8+q.p)*.04;if(q.geh){const a=t*.22+q.p;q.m.position.x=q.x+Math.sin(a)*q.geh}continue}const a=t*q.v+q.p,u=a%2,x=u<1?u:2-u;q.m.position.set(q.x0+2+x*(q.w||12),q.y+Math.sin(t*.45+q.p)*(q.auf||.07),q.z);const r=u<1?-1:1;q.m.scale.x=q.alt==null?r*q.s:q.m.scale.x+(r*q.s-q.m.scale.x)*Math.min(1,Math.abs(t-q.alt)*7);q.alt=t}}
// Risse im Boden, unter denen ein Fossil liegt
const rissG=build([{g:cyl(.4,.44,.05,18),c:'#a87a4a',at:[0,.02,0]},{g:cyl(.3,.32,.05,16),c:'#8a5f38',at:[0,.04,0]},...[0,1,2,3,4].map(i=>({g:box(.34,.03,.06,.012),c:'#5b3a20',at:[Math.cos(i*1.257)*.15,.065,Math.sin(i*1.257)*.15],rot:[0,-i*1.257,0]})),{g:ball(8),c:'#f3e6c8',at:[.12,.09,.1],s:[.1,.05,.045]},{g:ball(7),c:'#f3e6c8',at:[.21,.1,.08],s:.05}]),RI=[];let riT=0;
const STG={w:rissG};for(const t of['k','s','f','m'])STG[t]=build(stelle8(t,kit4));
function drawGraben(home,t){if(home||inselJetzt!==1){for(const m of RI)m.visible=false;return}if(t-riT<.4&&t>=riT)return;riT=t;const l=grabOrte();for(let i=0;i<Math.max(l.length,RI.length);i++){const m=RI[i]=RI[i]||(()=>{const m=mesh(rissG);m.castShadow=false;scene.add(m);return m})(),q=l[i];m.visible=!!q;if(q){m.geometry=STG[q.t];m.scale.setScalar(q.t==='k'?1.4:q.t==='m'?1.35:1);m.position.set(q.x+.5,q.t==='m'?Math.max(heightAt(q.x+.5,q.y+.5),WATER-.75):heightAt(q.x+.5,q.y+.5),q.y+.5)}}}
// versteckte Briefe und Päckchen: schweben leicht und glitzern
const POG={},POM=[],POF={n:0,m:new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),curved(new THREE.MeshBasicMaterial({color:'#fff2a0'})),60),o:new THREE.Matrix4(),v:new THREE.Vector3(),q:new THREE.Quaternion(),w:new THREE.Vector3()};POF.m.frustumCulled=false;
// Wassertropfen beim Gießen und rund um Rasensprenger
const TRO=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,5),curved(new THREE.MeshBasicMaterial({color:'#8fdcff',transparent:true,opacity:.85})),420);TRO.frustumCulled=false;TRO.count=0;scene.add(TRO);
function drawGarten(home){let n=0;const T1=performance.now()/1000,setz=(x,y,z,s)=>{if(n<420)TRO.setMatrixAt(n++,POF.o.compose(POF.v.set(x,y,z),POF.q,POF.w.setScalar(s)))};
 if(!home){for(const q of tropfen){const u=(T1-q.t)/.7;if(u<0||u>1)continue;const h=heightAt(q.x,q.z);for(let i=0;i<7;i++){const a=i*2.4,r=i*.055;setz(q.x+Math.cos(a)*r,h+1.1-u*u*1.0-(i%3)*.12,q.z+Math.sin(a)*r,.03*(1-u*.4))}}
  for(const[x,y]of sprenger().l){if(weltY(y)!==inselJetzt||Math.abs(x-cam.x)>14||Math.abs(y-cam.z)>16)continue;const h=heightAt(x+.5,y+.5);for(let i=0;i<30;i++){const u=(T1*.75+i*.137)%1,a=T1*1.6+(i%3)*2.094-u*.9+(i*.05),r=.24+u*(1.4+(i%4)*.3);setz(x+.5+Math.cos(a)*r,h+.45+u*1.5-u*u*1.95,y+.5+Math.sin(a)*r,.026)}}}
 TRO.count=n;TRO.visible=n>0;if(n)TRO.instanceMatrix.needsUpdate=true}
function drawPost(home,t){POF.n=0;const l=versteckt().filter(b=>b.o[0]===(home||'')).slice(0,12);for(let i=0;i<Math.max(l.length,POM.length);i++){const m=POM[i]=POM[i]||mesh(rissG),b=l[i];m.visible=!!b;if(!b)continue;const k=b.k?'paket':'brief',Z=home?inner:scene;if(m.parent!==Z)Z.add(m);m.geometry=POG[k]=POG[k]||build(modell9(k,kit4).p);const x=b.o[1],z=b.o[2];m.position.set(x,(home?0:heightAt(x,z))+.12+Math.sin(t*2.2+i)*.05,z);m.rotation.set(k==='brief'?.5:0,t*.6+i,0);m.scale.setScalar(1.15);
  for(let q=0;q<5&&POF.n<60;q++){const a=t*1.3+q*1.257,h=(t*.35+q*.2)%1,u=.05*Math.sin(h*Math.PI);POF.m.setMatrixAt(POF.n++,POF.o.compose(POF.v.set(x+Math.cos(a)*.38,m.position.y+h*.75,z+Math.sin(a)*.38),POF.q,POF.w.setScalar(u)))}}
 const f=POF.m;f.count=POF.n;f.visible=POF.n>0;if(f.visible){const Z=home?inner:scene;if(f.parent!==Z)Z.add(f);f.instanceMatrix.needsUpdate=true}}
// Vorschau beim Einrichten
const preMat=curved(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.72}));
const plate=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),curved(new THREE.MeshBasicMaterial({color:'#6fdc5a',transparent:true,opacity:.45,depthWrite:false})));plate.renderOrder=3;plate.visible=false;inner.add(plate);
let pre=null,preId='',mouse=null;
function drawDeco(h){const on=deco&&(deco.id?deco.cell:deco.over);
 if(deco&&mouse){decoMove(pickPoint());fabDrag()}
 if(pre&&(!deco?.id||preId!==deco.id)){inner.remove(pre);pre=null;preId=''}
 if(deco?.id&&deco.cell){if(!pre){pre=furnMesh(deco.id,preMat);pre.castShadow=false;inner.add(pre);preId=deco.id}put(pre,deco.id,deco.cell.x,deco.cell.y,deco.r,.05)}
 if(pre)pre.visible=!!deco.cell;
 plate.visible=!!on;if(!on)return;
 let id,x,y,r;if(deco.id){id=deco.id;({x,y}=deco.cell);r=deco.r}else{const v=roomOf(h).items[deco.over];if(!v){plate.visible=false;return}id=v.i;r=v.r;[x,y]=platzVon(deco.over,v)}
 const it=itemOf(id),[w,d]=dims(it,r);plate.material.color.set(deco.id?(deco.ok?'#6fdc5a':'#ff5a4a'):deco.rm?'#ff5a4a':'#ffd84a');
 if(it.e==='w'){plate.rotation.x=Math.PI/2;plate.scale.set(.96,1,.8);plate.position.set(x+.5,1.5,.012)}else{plate.rotation.x=0;plate.scale.set(w*.97,1,d*.97);plate.position.set(x+w/2,.03,y+d/2)}}
const ray=new THREE.Raycaster();
function pickPoint(){const h=myRoom();if(!h||!mouse)return null;const S=sizeOf(h);ray.setFromCamera(new THREE.Vector2(mouse[0]/innerWidth*2-1,1-mouse[1]/innerHeight*2),camera);
 const o=ray.ray.origin,d=ray.ray.direction,t=-o.y/d.y,x=o.x+d.x*t,z=o.z+d.z*t,tw=-o.z/d.z,wx=o.x+d.x*tw,wy=o.y+d.y*tw,wall=z<0||t<0;
 if(!wall&&(x<-1||x>S.w+1||z>S.d+1.5))return null;return{x,z:Math.max(0,z),wall:wall&&wy<WH,wx:Math.max(0,Math.min(S.w-.01,wall?wx:x))}}
canvas.addEventListener('pointermove',e=>{mouse=[e.clientX,e.clientY]});canvas.addEventListener('pointerleave',()=>{mouse=null;if(aim)aim=false;if(deco)deco.cell=null});
// Wege, Zäune, Beete und Gelände lassen sich bei gedrückter Taste in einem Zug ziehen
let drag='';const DRAG=['path','fence','field','flower','steg','dig','fill','boden'];
canvas.addEventListener('pointerdown',e=>{if(FM)return;if(plan&&!panel&&!myRoom()){mouse=[e.clientX,e.clientY];if(e.button){plan.zieh=[...mouse,plan.x,plan.z];return}planDruck();return}
 if(mode&&!myRoom()&&!e.button&&chars[+mode].tool&&!panel){mouse=[e.clientX,e.clientY];if(takeAim()){drag=aim.x+'_'+aim.y;act(+mode)}syncT=-1e9;return}
 if(!deco||e.button)return;mouse=[e.clientX,e.clientY];decoClick(pickPoint());syncT=-1e9});
addEventListener('pointerup',()=>{drag='';if(plan){plan.zieh=null;if(plan.von){const a=plan.von;plan.von=null;if(aim)planFlaeche(+mode,a,aim);syncT=-1e9}}if(deco)deco.down=false});addEventListener('blur',()=>drag='');
canvas.addEventListener('contextmenu',e=>{if(plan)e.preventDefault();if(deco){e.preventDefault();turn()}});
// draußen bauen: Feld unter der Maus, überall im Bild. Rechnet die Wölbung der Welt mit ein.
const vd=V(0,0,0),up=V(0,1,0),hitP=V(0,0,0);
function takeAim(){const c=chars[+mode],tn=Math.tan(camera.fov*Math.PI/360),mx=(mouse[0]/innerWidth*2-1)*tn*camera.aspect,my=(1-mouse[1]/innerHeight*2)*tn,q=camera.quaternion,o=camera.position,K=bend.uBend.value,F=bend.uFocus.value;
 vd.set(mx,my,-1).applyQuaternion(q);up.set(0,1,0).applyQuaternion(q);
 let s=-o.y/vd.y,b=0;if(vd.y>=0||s>F){const h=o.y+F*vd.y,A=K*up.y,D=vd.y*vd.y-4*A*h;if(vd.y>=0||D<0){aim=false;return false}const u=(-vd.y-Math.sqrt(D))/(2*A);s=F+u;b=K*u*u}
 hitP.copy(o).addScaledVector(vd,s).addScaledVector(up,b);const x=hitP.x,z=hitP.z,k0=TOOLS[c.tool].k,k=plan&&!c.tool?plan.trag?planK(plan.trag):'remove':k0==='deko'?dekoArt(dekoWahl):k0;
 {const Q=REG[inselJetzt];if(x<0||z<Q.y0||x>=Q.x1||z>=Q.y1){aim=false;return false}}
 aim=null;if(k==='remove'){ray.far=1e4;ray.ray.direction.copy(vd).normalize();ray.ray.origin.copy(hitP).addScaledVector(ray.ray.direction,-Math.min(s,9));let best=1e9;
  for(const[key,ob]of objs){if(!ob.m.visible||Math.abs(ob.m.position.x-x)>3||ob.m.position.z<z-1.5||ob.m.position.z>z+7)continue;const h=ray.intersectObject(ob.m,false)[0];if(h&&h.distance<best){best=h.distance;aim={x:key%W,y:key/W|0}}}}
 const m=BIG.includes(k)?.5:0;if(k==='museumg')aim=aim||{x:Math.floor(x-1.5),y:Math.floor(z-1.5)};aim=aim||{x:Math.floor(x-(k==='dekob'?.5:m)),y:Math.floor(z-(k==='dekov'?.5:m))};
 if(!plan&&!fishing[+mode]&&!c.walk){const ex=x-c.x/T,ez=z-c.y/T,a=Math.round(Math.atan2(ez,ex)/(Math.PI/4))*Math.PI/4;if(Math.hypot(ex,ez)>.6){c.dx=Math.round(Math.cos(a));c.dy=Math.round(Math.sin(a))}}
 return true}
// passt das gewählte Bauteil hierher?
function fitsHere(k,s){const o=thing(...s[0]);if(k==='boden')return ground(...s[0])!=='water';if(k==='remove')return!!o;const w=ground(...s[0])==='water';
 if(s.some(([a,b])=>bridgeSite(a+.5,b+.5)))return false;if(k==='steg'||k==='fill')return w&&!o;
 return s.every(([a,b])=>{const q=thing(a,b),g=ground(a,b);return g!=='water'&&!(q&&q.k!=='stump')&&!(g==='sand'&&k==='field')})}
const BM={...Object.fromEntries(WLISTE.map(k=>['path~'+k,'path~'+k])),path:'path',fence:'fence',field:'field0',flower:'flower',bench:'bench',lamp:'lamp',house:'house0',shop:'houseShop',rathaus:'houseRat',boutique:'houseMode',fabrik:'houseFab',hotel:'houseHotel',steg:'steg0',truhe:'truhe',museum:'haus_museum',museumg:'haus_museumg',...Object.fromEntries([...LADENK,...FREIK].map(k=>[k,'haus_'+k])),...Object.fromEntries(Object.keys(PFL).map(k=>['d_'+k,'d_'+k]))};
let bp=null,bpK='';
let bpB=null;const bodenPics={};
function buildPreview(c){const bo=c&&!fishing[+mode]&&TOOLS[c.tool].k==='boden'&&bodenWahl&&aim;if(bpB)bpB.visible=!!bo;
 if(bo){if(!bpB){bpB=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),curved(new THREE.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false})));bpB.renderOrder=3;scene.add(bpB)}if(bpB.userData.b!==bodenWahl){bpB.userData.b=bodenWahl;let t=bodenPics[bodenWahl];if(!t){t=bodenPics[bodenWahl]=new THREE.CanvasTexture(bKachel(bodenWahl));t.colorSpace=THREE.SRGBColorSpace}bpB.material.map=t;bpB.material.needsUpdate=true}bpB.rotation.y=-bodenR*Math.PI/2;bpB.position.set(aim.x+.5,Math.max(heightAt(aim.x+.5,aim.y+.5),WATER)+.03,aim.y+.5)}
 if(c&&!fishing[+mode]&&TOOLS[c.tool].k==='deko'&&dekoIt(dekoWahl)){const d=stadtId(dekoWahl),id='mb:'+d;if(id!==bpK){if(bp)scene.remove(bp);bpK=id;bp=furnMesh(d,preMat);bp.castShadow=false;bp.renderOrder=2;scene.add(bp)}const s=spots(c,'deko'),v=dekoArt(dekoWahl)==='dekov',x=s[0][0]+(s.length>1&&!v?1:.5),z=s[0][1]+(s.length>2||v?1:.5);bp.rotation.y=dekoR*Math.PI/2;bp.position.set(x,Math.max(heightAt(x,z),WATER)+.02,z);return}
 let k=c&&!fishing[+mode]?BM[TOOLS[c.tool].k==='deko'?'d_'+dekoWahl:TOOLS[c.tool].k]:'';if(k==='fence'){const m=aim?zaunMaske(aim.x,aim.y,zaunR,zaunA):3;k=zaunA==='holz'?'zaun'+m:'zaun_'+zaunA+'~'+m;if(zaunA!=='holz')zaunG(k)}if(k==='path')k='path~'+wegA;if(k==='field0'){k='field_'+saatW+'~3';beetG(k)}if(k!==bpK){if(bp)scene.remove(bp);bp=null;bpK=k||'';if(k){bp=new THREE.Mesh(G[k],preMat);bp.renderOrder=2;scene.add(bp)}}
 if(bp){const s=spots(c,TOOLS[c.tool].k),h=s.length>4?2:s.length>1?1:.5,x=s[0][0]+h,z=s[0][1]+(s.length>4?2:h);bp.position.set(x,bpK==='steg0'?0:Math.max(heightAt(x,z),WATER)+.02,z)}}
const bauPics={};window.bauBild=k=>{if(k==='fence')return window.moebelBild('zaun_'+zaunA);if(k==='path')k='path~'+wegA;if(k==='field')k='field_'+saatW+'~3';if(k.startsWith('field_')||k.startsWith('bluete_')){beetG(k);BM[k]=k}if(!BM[k])return'';if(bauPics[k])return bauPics[k];
 try{window.moebelBild('pflanze');const o=new THREE.Mesh(G[BM[k]],new THREE.MeshLambertMaterial({vertexColors:true}));ts2.add(o);const b=new THREE.Box3().setFromObject(o),c=b.getCenter(V(0,0,0)),D=b.getSize(V(0,0,0)).length()/2/Math.sin(12*Math.PI/180)*.92;
  tc.position.set(c.x+D*.4,c.y+D*.42,c.z+D*.82);tc.lookAt(c);tr.render(ts2,tc);bauPics[k]=tr.domElement.toDataURL();ts2.remove(o);o.material.dispose();return bauPics[k]}catch(e){return''}};
window.beetBild=k=>window.bauBild(k);window.beetBild.fertig=k=>bauPics[k];
// Vorschaubilder für Katalog und Leiste, einmalig mit einem kleinen zweiten Zeichner
const pics={};let tr=null,ts2,tc;
const figPics=new Map();
window.figurBild=(look,col,focus='')=>{const key=JSON.stringify([look,col,focus]);if(figPics.has(key))return figPics.get(key);
 try{window.moebelBild('pflanze');const f=makeChar({look,col}),w=focus&&focus!=='o'?170:focus?170:260,h=focus?170:340;f.tag.remove();tr.setSize(w,h);ts2.add(f.g);
  const cam=new THREE.PerspectiveCamera(20,w/h,.1,30),y=focus==='l'?.3:focus==='u'?.12:focus==='t'?1.06:focus==='g'?.92:focus?.56:.62,D=focus==='l'?2.3:focus==='u'?1.5:focus==='t'?3.1:focus==='g'?2.4:focus==='b'?3.2:focus?2.9:4.2,a=focus==='b'?2.55:focus==='u'?.6:.32;
  cam.position.set(Math.sin(a)*D,y+D*.14,Math.cos(a)*D);cam.lookAt(0,y,0);tr.render(ts2,cam);const u=tr.domElement.toDataURL();ts2.remove(f.g);f.g.traverse(o=>{if(o.geometry&&o.geometry!==blobGeo)o.geometry.dispose()});tr.setSize(144,144);
  if(figPics.size>400)figPics.clear();figPics.set(key,u);return u}catch(e){return''}};
window.moebelBild=id=>{if(pics[id])return pics[id];
 try{if(!tr){tr=new THREE.WebGLRenderer({antialias:true,alpha:true});tr.setPixelRatio(1);tr.setSize(144,144);ts2=new THREE.Scene();ts2.add(new THREE.HemisphereLight('#ffffff','#d8c4a4',2.3));const l=new THREE.DirectionalLight('#fff3dc',2);l.position.set(-3,5,5);ts2.add(l);tc=new THREE.PerspectiveCamera(24,1,.1,50)}
  const f=furn(id),o=new THREE.Group(),pm=new THREE.MeshLambertMaterial({vertexColors:true}),bm=new THREE.MeshBasicMaterial({vertexColors:true});o.add(new THREE.Mesh(f.g,pm));if(f.l)o.add(new THREE.Mesh(f.l,bm));ts2.add(o);
  const b=new THREE.Box3().setFromObject(o),c=b.getCenter(V(0,0,0)),r=b.getSize(V(0,0,0)).length()/2,fl=itemOf(id)?.e==='r',D=r/Math.sin(12*Math.PI/180)*(itemOf(id)?.92:1.02);
  tc.position.set(c.x+D*(fl?0:.42),c.y+D*(fl?.75:.42),c.z+D*(fl?.66:.8));tc.lookAt(c);tr.render(ts2,tc);pics[id]=tr.domElement.toDataURL();ts2.remove(o);pm.dispose();bm.dispose();return pics[id]}catch(e){return''}};

window.figurProbe=(look,col)=>{const u=window.figurBild(look,col);figPics.delete(JSON.stringify([look,col,'']));return u};const kFarb=new Map();window.kleidFarbe=(l,col)=>{const o={...l,tc:null,lc:null,uc:null,oc:null},k=JSON.stringify([o,col]);if(!kFarb.has(k)){if(kFarb.size>60)kFarb.clear();const f=makeChar({look:o,col,name:''}),F=f.farben;f.tag.remove();f.g.traverse(m=>{if(m.geometry&&m.geometry!==blobGeo)m.geometry.dispose()});for(const s in F)if(F[s])F[s]='#'+C(F[s]).getHexString();kFarb.set(k,F)}return kFarb.get(k)};window.moebelBild.fertig=id=>pics[id];window.figurBild.fertig=(look,col,focus='')=>figPics.get(JSON.stringify([look,col,focus]));
// ---------- Kamera und Hauptschleife ----------
let panX=0,panZ=0;
// ---------- Stadtplaner: Blick von oben, Teile anheben und versetzen ----------
window.passtHier=(k,s)=>fitsHere(k,s);
let zoomVor=.45;window.planZoom=an=>{if(an){zoomVor=zoomTo;zoomTo=.35}else{zoomTo=zoomVor;auswahl.visible=raster.visible=false}cam.p=an?1:.5;syncT=-1e9;frame.snap=true};
window.planHoch=t=>{t.o=objs.get(t.y*W+t.x);if(t.o){shadowDirty=bundNeu=true;t.o.frei=1;scene.add(t.o.m);t.o.m.renderOrder=3}};
window.planNeu=(t,g)=>{t.o={m:mesh(G[g])};t.o.m.position.set(t.x+2.5,.35,t.y+2);scene.add(t.o.m);shadowDirty=true};
window.planLos=t=>{if(!t?.o)return;scene.remove(t.o.m);for(const[k,o]of objs)if(o===t.o)objs.delete(k);syncT=-1e9;shadowDirty=true};
window.planDruck=()=>{if(!plan||!mouse||panel||!takeAim())return;const p=+mode,k=TOOLS[chars[p].tool].k;plan.strich++;if(!chars[p].tool)planKlick(p);else if(plan.fl&&kannFlaeche(k))plan.von={...aim};else{drag=aim.x+'_'+aim.y;planAct(p,aim.x,aim.y);bar()}syncT=-1e9};
const raster=(()=>{const o=new THREE.Group();for(const Q of REG){const g=new THREE.BufferGeometry(),a=[];for(let x=0;x<=Q.x1;x++)a.push(x,0,Q.y0,x,0,Q.y1);for(let z=Q.y0;z<=Q.y1;z++)a.push(0,0,z,Q.x1,0,z);g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.22,depthWrite:false,fog:false}));l.frustumCulled=false;o.add(l)}o.position.y=.05;o.visible=false;scene.add(o);return o})();
const auswahl=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#6fdc5a',transparent:true,opacity:.4,depthTest:false,depthWrite:false}));auswahl.renderOrder=4;auswahl.visible=false;scene.add(auswahl);
function planBild(p,dt,t){const Q=REG[inselJetzt],v=(9+zoom*22)*dt;for(const[u,d,l,r]of MOVE){if(keys[u])plan.z-=v;if(keys[d])plan.z+=v;if(keys[l])plan.x-=v;if(keys[r])plan.x+=v}
 if(plan.zieh&&mouse){const f=cam.d*2*Math.tan(camera.fov*Math.PI/360)/vh;plan.x=plan.zieh[2]-(mouse[0]-plan.zieh[0])*f;plan.z=plan.zieh[3]-(mouse[1]-plan.zieh[1])*f/Math.sin(cam.p)}
 plan.x=Math.max(2,Math.min(Q.x1-2,plan.x));plan.z=Math.max(Q.y0+2,Math.min(Q.y1-2,plan.z));plan.weit=cam.d*.25;raster.visible=plan.raster;raster.children.forEach((l,i)=>l.visible=i===inselJetzt);
 const da=mouse&&!panel&&!plan.zieh&&takeAim(),T0=plan.trag,k=TOOLS[chars[p].tool].k;auswahl.visible=false;marker.visible=false;if(!da)return;
 const zeig=(x,y,w,d,ok)=>{auswahl.visible=true;auswahl.position.set(x+w/2,.07,y+d/2);auswahl.scale.set(w,1,d);auswahl.material.color.set(ok)},gr=q=>q==='dekob'?[2,1]:q==='dekov'?[1,2]:q==='museumg'?[4,4]:BIG.includes(q)?[2,2]:[1,1];
 if(T0){const[w,d]=gr(planK(T0)),ok=planPasst(T0,aim.x,aim.y);zeig(aim.x,aim.y,w,d,ok?'#6fdc5a':'#ff5a4a');if(T0.o){const m=T0.o.m;m.position.set(aim.x+w/2,.35+Math.sin(t*4)*.05,aim.y+d/2);if(T0.t.k!=='fence'&&istDeko(T0.t.k)&&dekoIt(T0.t.d))m.rotation.y=T0.r*Math.PI/2;if(T0.t.k==='fence')m.rotation.y=T0.r===2?Math.PI/2:0;shadowDirty=true}return}
 if(!chars[p].tool){const q=planBasis(aim.x,aim.y);if(q)zeig(q.x,q.y,...gr(q.t.k),'#ffe27a');return}
 if(plan.von){const x=Math.min(plan.von.x,aim.x),y=Math.min(plan.von.y,aim.y);return zeig(x,y,Math.abs(plan.von.x-aim.x)+1,Math.abs(plan.von.y-aim.y)+1,k==='remove'?'#ff6a55':'#6fdc5a')}
 if(k==='remove'){const o=thing(aim.x,aim.y)||bodenmap[aim.x+'_'+aim.y],b=o?.k==='part'?{x:o.x,y:o.y}:aim,q=tiles[b.x+'_'+b.y]?.k;if(o)zeig(b.x,b.y,...gr(q),'#ff6a55')}else{const s=spots(chars[p],k),ok=k==='fence'&&tiles[aim.x+'_'+aim.y]?.k==='fence'||(k==='path'||k==='field')&&tiles[aim.x+'_'+aim.y]?.k===k||fitsHere(k,s);zeig(s[0][0],s[0][1],s[s.length-1][0]-s[0][0]+1,s[s.length-1][1]-s[0][1]+1,ok?'#6fdc5a':'#ff5a4a')}
 if(drag&&drag!==aim.x+'_'+aim.y){drag=aim.x+'_'+aim.y;if((DRAG.includes(k)&&fitsHere(k,[[aim.x,aim.y]]))||k==='remove'&&thing(aim.x,aim.y)){planAct(p,aim.x,aim.y);syncT=-1e9}}}
let zoom=.45,zoomTo=.45;const cam={x:18,z:14.5,p:.3,d:6.4,y:.62},fade=new Set();
canvas.addEventListener('wheel',e=>{e.preventDefault();if(FM)return fotoZoom(e.deltaY>0?1.1:.91);zoomTo=Math.min(1,Math.max(0,zoomTo+Math.sign(e.deltaY)*.1))},{passive:false});
const val=id=>document.getElementById(id).value;
function menuFigure(t){const c=chars[0];c.name=val('name').trim()||'Du';c.col=val('col');c.look=cleanLook({...extra,h:+val('hs'),c:val('hc'),s:val('sk'),o:+val('of')});c.dx=Math.sin(t*.7)*.55;c.dy=1}
// ---------- Feuerwerk, Schneeflocken und Wunderkerzen (Ablauf in fest.js) ----------
const RN=240,FWK=[...Array(14)].map((_,b)=>{const g=new THREE.BufferGeometry(),a=[],h=[],e=[],W0=()=>dice('fwp'+b+a.length+e.length,10007)/10007;
 for(let i=0;i<RN;i++){const y=1-2*(i+.5)/RN,q=Math.sqrt(1-y*y),t=i*2.39996,v=.82+W0()*.22;a.push(Math.cos(t)*q*v,y*v,Math.sin(t)*q*v);const u=i/RN*Math.PI*2;h.push(Math.pow(Math.sin(u),3)*.98,(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))/16.5+.12,(i%3-1)*.05);e.push(W0())}
 g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('herz',new THREE.Float32BufferAttribute(h,3));g.setAttribute('e',new THREE.Float32BufferAttribute(e,1));
 const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uV:{value:V(0,0,0)},uP:{value:V(0,0,0)},uR:{value:1},uF:{value:0},uA:{value:V(1,1,1)},uB:{value:V(1,1,1)},uX:{value:V(1,0,0)},uY:{value:V(0,1,0)},uS:{value:1}},
  vertexShader:`attribute vec3 herz;attribute float e;uniform float uT,uR,uF,uS;uniform vec3 uV,uP,uA,uB,uX,uY;varying vec3 vC;varying float vA;
   void main(){vec3 q;float s=1.;if(uT<.85){float u=clamp(uT-e*.16,0.,.85)/.85;u=1.-(1.-u)*(1.-u);q=mix(uV,uP,u)+vec3(sin(e*50.+uT*20.),0.,cos(e*70.))*uR*.012*e;vC=mix(vec3(1.,.75,.35),uB,.3);vA=e<.5?(1.-e*1.6)*step(.01,uT):0.;s=.55;}
   else{float t=uT-.85,k=1.-exp(-t*2.9),L=uF>2.5&&uF<3.5?3.1:2.3;vec3 d=position;if(uF>.5&&uF<1.5){float a=position.x*31.+e*6.283;d=normalize(vec3(cos(a),.0,sin(a)))*(.96+.05*e);d=uX*d.x+uY*(d.z*.62+.0)+cross(uX,uY)*d.z*.7;}else if(uF>1.5&&uF<2.5)d=uX*herz.x+uY*herz.y+cross(uX,uY)*herz.z;
    q=uP+d*uR*k*(uF>2.5&&uF<3.5?.85:1.)-vec3(0.,uR*(uF>2.5&&uF<3.5?.42:.16)*t*t,0.);float a=clamp(1.-t/(L*(.7+.3*e)),0.,1.);vA=a*(t>.9?.55+.45*sin(t*38.+e*90.):1.);vC=mix(uF>3.5&&e>.5?uB*.9:uA,uB,clamp(1.-t*2.2,0.,1.));vC=mix(vC,vec3(1.),clamp(1.-t*9.,0.,1.));s=.75+.6*a;}
   vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.5,uS*uR*.1*s/-m.z);}`,
  fragmentShader:`varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(vC*(.8+a*1.1),a*sqrt(vA));
   #include <colorspace_fragment>
  }`}));m.frustumCulled=false;m.renderOrder=20;m.visible=false;scene.add(m);return m});
const flocken=(()=>{const n=900,a=[],e=[];for(let i=0;i<n;i++){a.push(dice('fla'+i,9973)/9973*26,dice('flb'+i,9973)/9973*11,dice('flc'+i,9973)/9973*24);e.push(dice('fld'+i,997)/997)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('e',new THREE.Float32BufferAttribute(e,1));
 const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:time,uMitte,uLicht,uS:{value:1}},vertexShader:`attribute float e;uniform float uTime,uS;uniform vec3 uMitte;void main(){vec3 b=vec3(26.,11.,24.),q=position+vec3(sin(uTime*.6+e*40.)*.7+uTime*.25,-uTime*(.7+e*.5),cos(uTime*.5+e*30.)*.5)-uMitte;q=mod(q,b)-vec3(13.,1.,15.)+uMitte;vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=uS*(.045+e*.045)/-m.z;}`,
  fragmentShader:'uniform vec3 uLicht;void main(){float a=smoothstep(.5,.15,length(gl_PointCoord-.5));gl_FragColor=vec4(vec3(1.)*(.55+.45*uLicht.x),a*.85);}'}));m.frustumCulled=false;m.renderOrder=7;m.visible=false;scene.add(m);return m})();
let blitz=0;const blitzF=new THREE.Color(),kr=V(0,0,0),ko=V(0,0,0),kh=V(0,0,0);
function drawFest(t,dt,home,p,wd){const T0=window.testFw??performance.now()/1000,ps=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));flocken.visible=!home&&schneeAn()&&!himmel;flocken.material.uniforms.uS.value=ps;blitz=Math.max(0,blitz-dt*2.2);
 raketen=raketen.filter(r=>T0-r.t<4.2);const e=camera.matrixWorld.elements;kr.set(e[0],e[1],e[2]).normalize();ko.set(e[4],e[5],e[6]).normalize();
 FWK.forEach((m,i)=>{const r=raketen[i];m.visible=!!r&&!home;if(!r||home)return;const U=m.material.uniforms,u=T0-r.t;
  if(!r.P){if(r.x!=null){const y=heightAt(r.x,r.z);r.V=V(r.x,y+.2,r.z);r.P=V(r.x+(r.c%3-1)*.5,y+(himmel?5.2:3.6),r.z-(himmel?3.5:1.6));r.R=himmel?2.6:1.7}
   else{const D=himmel||!p?30:wd*1.15;kh.set(r.u*(himmel?.95:.85),himmel||!p?-.05+r.v*1.0:r.v,.5).unproject(camera).sub(camera.position).normalize();r.P=camera.position.clone().addScaledVector(kh,D);r.V=r.P.clone().add(V((r.c%3-1)*D*.03,-D*.42,0));r.R=D*(himmel||!p?.21:.115)*(r.g||1)}}
  U.uT.value=u;U.uP.value.copy(r.P);U.uV.value.copy(r.V);U.uR.value=r.R;U.uF.value=r.f;U.uX.value.copy(kr);U.uY.value.copy(ko);U.uS.value=ps;const[a,b]=RFARB[r.c];if(!r.fa){r.fa=new THREE.Color(r.f===3?'#ffb52e':a);r.fb=new THREE.Color(b)}U.uA.value.set(r.fa.r,r.fa.g,r.fa.b);U.uB.value.set(r.fb.r,r.fb.g,r.fb.b);m.material.depthTest=himmel||!p;
  if(u>.85&&!r.knall){r.knall=1;blitz=Math.min(1,blitz+.55*(r.g||1));blitzF.copy(r.fa)}});
 // Wunderkerzen und Gläser in der Hand
 for(const q of[1,2]){const E=emo[q],f=figs[q],K=KERZE[q-1];const an=E&&f&&f.g.visible&&(E.k==='funken'||E.k==='anstossen');K.g.visible=!!an;if(!an)continue;const Z=chars[q].room?inner:scene;if(K.g.parent!==Z)Z.add(K.g);const arm=f.armR;arm.updateWorldMatrix(true,false);kh.set(0,-.23,.04).applyMatrix4(arm.matrixWorld);K.g.position.copy(kh);const fu=E.k==='funken';K.stab.visible=K.licht.visible=fu;K.glas.visible=!fu;if(!fu)continue;K.licht.scale.setScalar(.55+Math.sin(t*31)*.08+Math.sin(t*47)*.07);
  for(let i=0;i<26;i++){const s=(t*2.6+i*.137)%1,a=i*2.4+Math.floor(t*2.6+i*.137)*1.7,h=Math.sin(i*7.1+a);kh.set(Math.cos(a)*s*.3,.36+h*s*.3-s*s*.12,Math.sin(a)*s*.3);const g=.017*(1-s)+.003;K.f.setMatrixAt(i,lm.compose(kh,lq.identity(),V(g,g,g)))}K.f.instanceMatrix.needsUpdate=true}}
const KERZE=[0,1].map(()=>{const g=new THREE.Group(),fm=curved(new THREE.MeshBasicMaterial({color:'#ffe7a0',fog:false})),f=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),fm,26);f.frustumCulled=false;const stab=mesh(build([{g:cyl(.007,.007,.36,6),c:'#8a8a92',at:[0,.18,0]},{g:cyl(.013,.013,.16,7),c:'#5a5048',at:[0,.29,0]}]),charMat);stab.add(f);const licht=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:lichtKreise.hof.material.map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));licht.position.set(0,.36,.03);licht.renderOrder=8;
 const glas=mesh(build([{g:cyl(.032,.02,.09,12),c:'#ffe08a',at:[0,.1,0]},{g:cyl(.034,.032,.03,12),c:'#ffffff',at:[0,.155,0]},{g:cyl(.006,.006,.06,6),c:'#e8f4fa',at:[0,.03,0]},{g:cyl(.028,.028,.008,12),c:'#e8f4fa',at:[0,0,0]}]),charMat);g.add(stab,licht,glas);g.visible=false;scene.add(g);return{g,f,stab,licht,glas}});
// ---------- Hauptmenü: die beiden sitzen Hand in Hand am Ende des Stegs ----------
const MPLATZ={11:20.28,12:19.72};for(const q in MPLATZ){chars[q]={x:2.24*T,y:MPLATZ[q]*T,dx:-1,dy:0,tool:0,name:'',look:{h:q==='11'?1:0,c:q==='11'?'#8a4b2d':'#3c2f2a',s:'#ffd9b8',o:0},col:q==='11'?'#ff8a5c':'#5c93ee',walk:0,sit:.03};acts[q]=0}
function menuFiguren(){marker.visible=false;const gast=!$('s-guest').hidden,ich=mySlot||(gast?1:0);for(const s of[1,2]){const c=chars[10+s],q=s===ich&&(gast||mySlot&&fillLook.done)?(menuFigure(time.value),chars[0]):chars[s];c.look={...q.look,b:null};c.col=q.col}} // der Rucksack bleibt am Ufer
function menuPose(f,p,t){const w=p===11,A=w?f.armL:f.armR;f.yaw=-Math.PI/2;f.g.rotation.y=f.yaw;A.rotation.x=0;A.rotation.z=(w?-1:1)*.72;f.head.rotation.z=(w?1:-1)*(.08+Math.sin(t*.5+p)*.02);f.head.rotation.y=(w?-1:1)*(.1+.16*Math.max(0,Math.sin(t*.23+p*2)));f.legL.rotation.x=-1.32+Math.sin(t*1.5+p)*.13;f.legR.rotation.x=-1.32+Math.sin(t*1.5+p+2.3)*.13;f.tag.style.display='none'}
let hb=0;let mkS=0;function menuKamera(dt,t){const offen=menuKarte()&&vw>=860?1:0;mkS+=(offen-mkS)*(frame.snap?1:1-Math.exp(-dt*3));const q=mkS,b=Math.min(1.5,Math.max(1,1.35/(vw/vh))),z=20+q*.95;camera.position.set(-2.9*b+q*.5,1.15+Math.sin(t*.35)*.03,z+Math.sin(t*.22)*.05);camera.lookAt(4,.45+q*.08,z)}
function fotoImWeg(o){if(o.g.startsWith('field'))return false;const m=o.m,c=chars[+mode],g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const B=g.boundingBox,r=Math.min(1.25,Math.max(B.max.x-B.min.x,B.max.z-B.min.z)/2)*m.scale.x*.92,cx=camera.position.x,cz=camera.position.z,X=c.x/T-cx,Z=c.y/T-cz,L=X*X+Z*Z||1,u=((m.position.x-cx)*X+(m.position.z-cz)*Z)/L;if(u>.9||u<-.35)return false;
 const v=Math.max(0,u),d=Math.hypot(cx+X*v-m.position.x,cz+Z*v-m.position.z);if(d>r+(u<.25?.45:.12))return false;const y=camera.position.y+(floorAt(c.x/T,c.y/T)+.5-camera.position.y)*v;return y<m.position.y+B.max.y*m.scale.x+.25&&Math.hypot(m.position.x-c.x/T,m.position.z-c.y/T)>r*.75}
window.fotoAus=()=>{sky.material.uniforms.uWeich.value=0;frame.snap=true};
// Bild für das Foto: einmal scharf zeichnen und die Mitte ausschneiden
window.fotoBild=(fw,fh,W,H)=>{const home=myRoom(),S=home?inner:scene,pr=renderer.getPixelRatio(),r=Math.min(3,Math.max(pr,W/fw));renderer.setPixelRatio(r);renderer.render(S,camera);const c=document.createElement('canvas'),k=canvas.width/vw;c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(canvas,(vw-fw)/2*k,(vh-fh)/2*k,fw*k,fh*k,0,0,W,H);renderer.setPixelRatio(pr);renderer.render(S,camera);return c};
window.nachMenu=()=>{sky.material.uniforms.uWeich.value=0;showBridges();syncT=-1e9;frame.snap=true;shadowDirty=true};
function walkable(x,z){const h=myRoom();return h?inRoomFree(h,x,z):draussen(x,z)}
function draussen(x,z){
 if(onBridge(x,z))return true;
 const tx=Math.floor(x),ty=Math.floor(z);if(isSteg(tx,ty))return true;
 const o=thing(tx,ty),near=ground(tx,ty)!=='water'&&!(o&&o.k!=='path'&&o.k!=='stump'&&o.k!=='flower'&&o.k!=='field')&&((x-tx<.35&&isSteg(tx-1,ty))||(x-tx>.65&&isSteg(tx+1,ty))||(z-ty<.35&&isSteg(tx,ty-1))||(z-ty>.65&&isSteg(tx,ty+1)));if(near)return true;
 return sample(Lm,x,z)>.57&&!(o&&['tree','rock','bush','house','shop','rathaus','boutique','fabrik','hotel','part','fence','bench','lamp','truhe','museum','museumg',...LADENK,...FREIK].includes(o.k))&&!(o&&istDeko(o.k)&&!dekoDurch(o))||!!(o&&o.k==='part'&&dekoDurch(o)&&sample(Lm,x,z)>.57)}
function groesseBild(){if(vw!==innerWidth||vh!==innerHeight||frame.l!==level){vw=innerWidth;vh=innerHeight;frame.l=level;const L=GFX[level],br=Math.max(1,vw/vh/(16/9)),sc=sun.shadow.camera; // breite Bilder bekommen mehr Pixel und mehr Schattenfläche
  sc.right=17*Math.min(1.6,br);sc.left=-sc.right;sc.updateProjectionMatrix();shadowDirty=true;
  renderer.setPixelRatio(Math.min(level>2?2:1.25,devicePixelRatio||1,Math.sqrt(L.px*Math.min(2,br)/(vw*vh))));renderer.setSize(vw,vh,false);camera.aspect=vw/vh;camera.updateProjectionMatrix();sky.material.uniforms.uA.value=vw/vh;
  bundNeu=true}}
// Kaffeetafel: Tassen, Kuchen und Dampf auf dem ersten Tisch
let kfT=null;function drawKaffee(h,t){const an=h&&kaffeeIn(h)&&tischeIn(h)[0];if(!an){if(kfT)kfT.visible=false;return}
 if(!kfT){kfT=new THREE.Group();const T0=[];for(const[x,z]of[[-.24,.1],[.24,-.08]])T0.push({g:cyl(.1,.1,.018,20),c:'#fff',at:[x,.01,z]},{g:cyl(.062,.046,.09,16),c:'#fff',at:[x,.06,z]},{g:cyl(.052,.052,.012,14),c:'#6b4226',at:[x,.103,z]},{g:new THREE.TorusGeometry(.03,.01,6,14),c:'#fff',at:[x+.075,.06,z]});T0.push({g:cyl(.13,.13,.018,22),c:'#ffe3ee',at:[0,.01,-.2]},{g:cyl(.1,.1,.09,20),c:'#f7b6c6',at:[0,.06,-.2]},{g:cyl(.102,.102,.02,20),c:'#fff',at:[0,.11,-.2]},{g:ball(8),c:'#e8574a',at:[0,.14,-.2],s:.025});kfT.add(mesh(build(T0)));kfT.d=[];for(let i=0;i<6;i++){const q=new THREE.Mesh(ball(6),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}));kfT.add(q);kfT.d.push(q)}inner.add(kfT)}
 // Tischhöhe aus dem Modell messen
 const f=furn(an.i).g;f.boundingBox||f.computeBoundingBox();kfT.visible=true;kfT.position.set(an.x,Math.min(1,f.boundingBox.max.y),an.z);kfT.d.forEach((q,i)=>{const u=(t*.45+i/3)%1,l=i%2;q.position.set((l?.24:-.24)+Math.sin(t*2+i)*.012,.13+u*.28,l?-.08:.1);q.scale.setScalar(.018+u*.026);q.material.opacity=.5*(1-u)})}
let miniT=0,last=performance.now(),sent=0,hudT=0,syncT=-1e9,slow=0,frames=0,vw=0,vh=0;
function frame(ts){
 requestAnimationFrame(frame);
 // Akku sparen: 30 Bilder pro Sekunde, hinter offenen Fenstern 15
 if(akku&&ts-last<(mode&&panel&&!mini3d.an()?64:31))return;
 const raw=ts-last,dt=Math.min(.05,raw/1000),t=ts/1000;last=ts;time.value=t;
 const p=+mode||0;
 if(p&&mini3d.an()){groesseBild();bend.uBend.value=0;const c=chars[p];if(ts-sent>1000||sofort){sofort=0;sent=ts;send('pos',{slot:p,x:Math.round(c.x),y:Math.round(c.y),dx:c.dx,dy:c.dy,walking:false,name:c.name,col:c.col,look:c.look,a:acts[p],f:null,h:null,rm:c.room||null,st:c.sit||0,sw:c.swim?1:0})}shadowDirty=true;frame.snap=true;return mini3d.bild(dt,t)}
 if(p){const c=chars[p];let dx=0,dy=0;
  for(const[u,d,l,r]of MOVE){if(keys[u])dy=-1;if(keys[d])dy=1;if(keys[l])dx=-1;if(keys[r])dx=1}
  if((dx||dy)&&!FM&&!plan&&!fishing[p]?.reel&&!c.leaving){const pk=1-Math.exp(-dt*6);panX-=panX*pk;panZ-=panZ*pk;if(c.sit)standUp(c);delete fishing[p];const renn=keys.ShiftLeft||keys.ShiftRight;if(dx&&dy)c.diag=ts;if(dx&&dy||ts-(c.diag||0)>90){c.dx=dx;c.dy=dy}const s=(c.tauch?3:c.swim?2.5:3.5*flottK(p)*(renn?1.6:1))*dt/Math.hypot(dx,dy),x=c.x/T,z=c.y/T,m=.16,geht=c.tauch?unterWasser:c.swim?imWasser:walkable;
   const ok=(a,b)=>geht(a-m,b)&&geht(a+m,b)&&geht(a,b-m)&&geht(a,b+m),stuck=!ok(x,z);
   let nx=x,nz=z;if(stuck||ok(x+dx*s,z))nx+=dx*s;if(stuck||ok(nx,z+dy*s))nz+=dy*s;
   if(c.room){const S=sizeOf(c.room);nx=Math.max(.3,Math.min(S.w-.3,nx));nz=Math.max(.35,Math.min(S.d-.15,nz));if(dy>0&&nz>S.d-.32&&Math.abs(nx-S.w/2)<.95)leaveHouse(p)}
   c.x=(c.room?nx:Math.max(1,Math.min(regVon(z).x1-1,nx)))*T;c.y=(c.room?nz:Math.max(regVon(z).y0+1,Math.min(regVon(z).y1-1,nz)))*T;c.walk+=dt*(renn&&!c.swim?16:11);if(c.swim&&!c.tauch&&sample(Lm,nx,nz)>.6&&draussen(nx,nz)&&!onBridge(nx,nz)&&!isSteg(Math.floor(nx),Math.floor(nz))){c.swim=0;sofort=1;bar()}}else c.walk=0;luftStep(p,dt);
  const f=fishing[p];reelStep(p,dt);if(f&&!f.reel&&Date.now()>f.at+1300){delete fishing[p];say('Der Fisch ist entwischt.')}
  // stillstehend nur einmal pro Sekunde senden
  if(ts-sent>(c.walk>0?100:1000)||f!==frame.f||acts[p]!==frame.a||held[p]!==frame.h||sofort){sofort=0;sent=ts;frame.h=held[p];frame.f=f;frame.a=acts[p];
   send('pos',{slot:p,x:Math.round(c.x),y:Math.round(c.y),dx:c.dx,dy:c.dy,walking:c.walk>0,name:c.name,col:c.col,look:c.look,a:acts[p],f:fishing[p]?[f.x,f.y]:null,h:held[p]?[held[p].i,held[p].cm|0,held[p].q|0]:null,rm:c.room||null,st:c.sit||0,sw:c.swim?c.tauch?2:1:0})}
  haltStep(p);if(held[p]&&Date.now()>held[p].until)delete held[p]}
 const home=myRoom();if(home!==frame.home){frame.home=home;shadowDirty=true;syncT=-1e9;frame.snap=true;for(const q in figs)figs[q].g.visible=figs[q].line.visible=figs[q].bob.visible=false}
 if(ts-syncT>200){syncT=ts;home?roomSync(home):sync()}
 if(home){drawDeco(home);drawFab(home,t)}drawKaffee(home,t);drawAusstellung(home,t);drawGraben(home,t);drawPost(home,t);drawGarten(home);
 tierStep(dt,draussen);drawTiere(t,dt,home,p);
 // Figuren
 bang.style.display='none';
 if(!p)menuFigure(t);
 if(!p)menuFiguren();
 for(const q of[0,1,2,11,12]){let on=q>10?!p:q===p&&!!p;
  if(p&&!on&&remote[q]&&Date.now()-remote[q].seen<4000){on=true;const c=chars[q],r=remote[q],k=Math.min(1,dt*12);if((c.room||null)!==home||!home&&weltY(r.y/T)!==inselJetzt)on=false;if(Math.abs(r.x-c.x)+Math.abs(r.y-c.y)>12*T){c.x=r.x;c.y=r.y}
   c.x+=(r.x-c.x)*k;c.y+=(r.y-c.y)*k;c.dx=r.dx;c.dy=r.dy;c.walk=r.walking?c.walk+dt*11:0;
   if(Number.isFinite(r.a))acts[q]=r.a;
   if(Array.isArray(r.f)&&r.f.every(Number.isFinite)&&r.f.length===2)fishing[q]={x:r.f[0],y:r.f[1]};else delete fishing[q];
   {const[i,cm,s]=Array.isArray(r.h)?r.h:[r.h];if(FISH[i]){if(held[q]?.i!==i||held[q].cm!==cm)held[q]={i,cm:Number.isFinite(cm)?Math.min(900,cm):0,q:STUFEN[s]?s:0}}else delete held[q]}}
  if(on)animate(q,t,dt);else if(figs[q]){const f=figs[q];f.g.visible=f.line.visible=f.bob.visible=false;f.tag.style.display='none';if(f.bl)f.bl.style.display='none'}}
 // Aufploppen, Umfallen, Verschwinden
 for(const o of objs.values()){const u=o.m.userData;if(u.pop<1){shadowDirty=true;u.pop=Math.min(1,u.pop+dt*2.6);if(u.pop>=1)bundNeu=true;const q=u.pop-1;o.m.scale.setScalar(Math.max(.01,(1+2.7*q*q*q+1.7*q*q)*(u.s||1)))}}
 for(let i=leaving.length-1;i>=0;i--){const l=leaving[i];shadowDirty=true;l.t+=dt*(l.fall?1.5:4);if(l.t>=1){scene.remove(l.m);leaving.splice(i,1);continue}
  if(l.fall){l.m.rotation.z=l.dir*1.5*l.t*l.t;if(l.t>.75)l.m.scale.setScalar((1-l.t)*4*(l.m.userData.s||1)+.001)}else l.m.scale.setScalar((1-l.t)*(l.m.userData.s||1)+.001)}
 if(!home)for(const o of objs.values())if(o.m.userData.rauch)o.m.userData.rauch.forEach((q,i)=>{const u=(t*.22+i/4)%1,k=i%2;q.position.set((k?-.2:-.62)+u*u*.5,(k?2:2.68)+u*.95,-.3);q.scale.setScalar(Math.max(.01,Math.sin(Math.min(1,u*1.25+.12)*Math.PI)*(k?.8:1.25)))});
 if(!home)for(const f of flies){const a=t*.35+f.p,x=f.cx+(inselJetzt?16:0)+Math.sin(a)*2.6+Math.sin(a*2.7),z=f.cz+(inselJetzt?60:0)+Math.cos(a*1.3)*2.2;f.g.position.set(x,.9+Math.sin(a*4)*.25,z);f.g.rotation.y=a*2;const q=Math.sin(t*16+f.p)*.9;f.a.rotation.z=-q;f.b.rotation.z=q}
 // Kamera
 // im Startfenster steht die eigene Figur links neben dem Fenster
 let tx=p?chars[p].x/T:2.3,tz=p?chars[p].y/T:20;
 if(plan&&!home){panX=panZ=0;tx=plan.x;tz=plan.z}
 else if(!p||home||!chars[p].tool){const pk=1-Math.exp(-dt*6);panX-=panX*pk;panZ-=panZ*pk}
 else if(mouse&&!panel&&!chars[p].walk){const m=46,v=(6+zoom*7)*dt,g=(a,b)=>a<m?-(1-a/m):a>b-m?1-(b-a)/m:0;panX+=g(mouse[0],vw)*v;panZ+=g(mouse[1],vh)*v;const Q=REG[inselJetzt];panX=Math.max(2,Math.min(Q.x1-2,tx+panX))-tx;panZ=Math.max(Q.y0+2,Math.min(Q.y1-2,tz+panZ))-tz}
 tx+=panX;tz+=panZ;
 if(p&&!home&&Math.abs(tx-cam.x)+Math.abs(tz-cam.z)>18){cam.x=tx;cam.z=tz;syncT=-1e9}
 for(const b of STEGE){const an=anB(b)&&weltY(b.y0)===inselJetzt;b.b.visible=!!p&&!home&&an;if(an){b.b.position.set(b.boot<0?b.x0-.75:b.x1+.75,WATER+.1+Math.sin(t*1.6)*.05,(b.y0+b.y1)/2);b.b.rotation.set(Math.sin(t*1.3)*.05,Math.PI/2,Math.sin(t*1.7)*.04)}}
 const k=1-Math.exp(-dt*7);cam.x+=(tx-cam.x)*(p?k:1);cam.z+=(tz-cam.z)*(p?k:1);zoom+=(zoomTo-zoom)*Math.min(1,dt*8);
 const pl=plan&&!home,e=1-Math.exp(-dt*(pl?6:3.2)),wp=pl?1.02+zoom*.2:p?.46+zoom*.5:.3,wd=pl?14+zoom*46:p?(7.2+zoom*9.5)*1.28:6.4;cam.p+=(wp-cam.p)*e;cam.d+=(wd-cam.d)*e;cam.y+=((p?.75:.62)-cam.y)*e;
 const pitch=cam.p,dist=cam.d;bend.uFocus.value=pl?dist*4:dist+1.5;haze.value=scene.fog.near=dist+(pl?60:17);scene.fog.far=dist+(pl?160:53);drawWetter(t,dt,home,p,dist);drawMeer(t,dt,home,p);
 bend.uBend.value=home?0:.017;if(pl)planBild(p,dt,t);miniT=(miniT||0)+dt;if(miniT>.1){miniT=0;miniKarte()}
 if(home){ // das ganze Zimmer im Blick
  const S=sizeOf(home),q=.82,tn=Math.tan(Math.PI*14/180),D=Math.max((S.w+1)/2/tn/(vw/vh)+S.d*.35,(S.d*Math.sin(q)+WH*Math.cos(q)+1.5)/2/tn)*(S.d>9?.42+zoom*.72:.8+zoom*.45),y=.3,nah=S.d>9?Math.max(0,Math.min(1,1.15-zoom*1.15)):0; // in der großen Halle folgt der Blick der Figur
  const cx=S.w/2+(tx-S.w/2)*nah,cz=Math.min(S.d/2+.2+(tz-S.d/2)*nah,S.d-(S.d>9?2.6+zoom*4.5:0)),kk=frame.snap?1:1-Math.exp(-dt*6);cam.rx=(cam.rx??cx)+(cx-(cam.rx??cx))*kk;cam.rz=(cam.rz??cz)+(cz-(cam.rz??cz))*kk;
  camera.position.set(cam.rx,y+Math.sin(q)*D,cam.rz+Math.cos(q)*D);camera.lookAt(cam.rx,y,cam.rz)}
 else{if(frame.snap){cam.x=tx;cam.z=tz}
 camera.position.set(cam.x,cam.y+Math.sin(pitch)*dist,cam.z+Math.cos(pitch)*dist);camera.lookAt(cam.x,cam.y,cam.z)}
 {const an=himmel&&!home&&!pl&&p?1:0;hb+=(an-hb)*(1-Math.exp(-dt*2.6));if(!an&&(home||!p))hb=0;const F=28+hb*26;if(Math.abs(camera.fov-F)>.01){camera.fov=F;camera.updateProjectionMatrix()}if(hb>.004){const q=hb*hb*(3-2*hb),y0=heightAt(tx,tz);kh.set(tx,y0+1.75,tz+6.2);camera.position.lerp(kh,q);const zx=cam.x+(tx-cam.x)*q,zy=cam.y+(y0+3.15-cam.y)*q,zz=cam.z+(tz-5-cam.z)*q;camera.lookAt(zx,zy,zz)}
  const su=sky.material.uniforms;if(p){camera.getWorldDirection(kh);su.uH.value=hb>.02?.5-Math.tan(Math.asin(kh.y))/Math.tan(camera.fov*Math.PI/360)/2:.75;su.uWeich.value=hb}}
 if(FM&&p){ // Fotomodus: Kamera kreist um die Figur oder um beide
  fotoSchritt(dt);const c=chars[p],o=chars[3-p],b=FM.be&&partnerDa()&&(o.room||null)===(c.room||null),X=(b?(c.x+o.x)/2:c.x)/T,Z=(b?(c.y+o.y)/2:c.y)/T,Y=(home?0:Math.max(floorAt(X,Z),WATER))+(c.sit>1?.75:.62)+FM.h,cp=Math.cos(FM.p),d=FM.d;kh.set(X+Math.sin(FM.a)*cp*d,Y+Math.sin(FM.p)*d,Z+Math.cos(FM.a)*cp*d);if(!home)kh.y=Math.max(kh.y,Math.max(heightAt(kh.x,kh.z),WATER)+.18);else kh.y=Math.max(.15,kh.y);
  camera.position.copy(kh);camera.lookAt(X,Y,Z);bend.uFocus.value=d+3;haze.value=scene.fog.near=d+17;if(!home){camera.getWorldDirection(kh);const su=sky.material.uniforms;su.uH.value=.5-Math.tan(Math.asin(kh.y))/Math.tan(camera.fov*Math.PI/360)/2;su.uWeich.value=1}}
 if(!p)menuKamera(dt,t);frame.snap=false;camera.updateMatrixWorld();
 sky.material.uniforms.uX.value=cam.x*.05;
 // Bäume und Häuser, die die eigene Figur verdecken, werden durchsichtig
 if(!home)for(const o of objs.values()){
  // im Fotomodus verschwindet, was zwischen Kamera und Figur steht
  if(FM&&p){const weg=fotoImWeg(o);if(weg!==(o.m.visible===false)||!weg&&fade.has(o)){o.m.visible=!weg;weg?fade.add(o):fade.delete(o);o.m.material=mat;o.m.renderOrder=0;bundNeu=shadowDirty=true}continue}if(o.m.visible===false){o.m.visible=true;fade.delete(o);bundNeu=shadowDirty=true}
  if(!/tree|fruit|house|:b_/.test(o.g)||o.g[0]==='s')continue;const hs=o.g[0]==='h',dz=o.m.position.z-chars[p].y/T,ddx=Math.abs(o.m.position.x-chars[p].x/T);
  const hide=!!p&&!pl&&!FM&&dz>.25&&dz<(hs?3.4:3.2)&&ddx<(hs?1.35:1.15);
  if(hide!==fade.has(o)){bundNeu=true;hide?fade.add(o):fade.delete(o);o.m.material=hide?ghost:mat;o.m.renderOrder=hide?2:0}}
 if(p&&!home&&!pl&&mouse&&chars[p].tool&&!panel){
  if(takeAim()&&drag&&drag!==aim.x+'_'+aim.y){drag=aim.x+'_'+aim.y;const k=TOOLS[chars[p].tool].k;if(DRAG.includes(k)&&fitsHere(k,[[aim.x,aim.y]])){act(p);syncT=-1e9}}}
 buildPreview(p&&!home&&aim!==false&&!(pl&&(!chars[p].tool||plan.von))?chars[p]:null);
 if(pl||FM)marker.visible=false;else if(p&&!home){const c=chars[p],s=spots(c,TOOLS[c.tool].k),v=s.length===2&&s[1][0]===s[0][0],b=s.length>1&&!v;marker.visible=!fishing[p]&&!c.swim&&!(c.tool&&aim===false);marker.material.color.set(!c.tool?'#ffffff':c.tool===9?'#ff6a55':fitsHere(TOOLS[c.tool].k,s)?'#a6ff7a':'#ff6a55');s.length>4?marker.scale.set(4,1,4):marker.scale.set(b?2:1,1,s.length>2||v?2:1);
  const mx=s[0][0]+(s.length>4?2:b?1:.5),mz=s[0][1]+(s.length>4?2:s.length>2||v?1:.5);marker.position.set(mx,Math.max(heightAt(mx,mz),WATER)+.05,mz)}
 // Bildgröße richtet sich nach dem Pixelbudget der Stufe
 groesseBild();
 if(raw<1500&&ts>4000){slow+=raw;frames++;if(slow>2000){const ms=slow/frames;slow=frames=0;fps(ms);
  if(choice==='auto'&&ms>(akku?panel?1e9:43:25)&&level>0){level--;let ok=true;try{localStorage.setItem('insel-stufe',level)}catch(e){ok=false}
   // Kantenglättung lässt sich nur beim Laden abschalten: im Startfenster einmal neu laden
   if(ok&&level===1&&!mode&&document.activeElement===document.body&&!document.getElementById('name').value&&!document.getElementById('mail').value&&document.getElementById('s-guest').hidden)location.reload()}}}
 if(!home){const sx=Math.round(cam.x/4)*4,sz=Math.round(cam.z/4)*4-2;if(sx!==frame.sx||sz!==frame.sz){frame.sx=sx;frame.sz=sz;moveSun(sx,sz)}}
 if(!home)buendeln();
 if(shadowDirty&&++shadowTick%2===0){renderer.shadowMap.needsUpdate=true;shadowDirty=false}
 if(ts-hudT>300){hudT=ts;hud()}
 renderer.render(home?inner:scene,camera)}
// Grafik-Menü
let akku=0;try{akku=+localStorage.getItem('insel-akku')||0}catch(e){}
const akkuEl=document.getElementById('akku');akkuEl.checked=!!akku;akkuEl.onchange=()=>{akku=akkuEl.checked?1:0;slow=frames=0;try{localStorage.setItem('insel-akku',akku)}catch(e){}akkuEl.blur();say(akku?'🔋 Akku sparen ist an: ruhigere 30 Bilder pro Sekunde.':'Akku sparen ist aus.',2500)};
const gfx=document.getElementById('gfx'),fpsEl=document.getElementById('fps');gfx.value=choice;
function fps(ms){fpsEl.textContent=Math.round(1000/ms)+' Bilder/s · '+GFX[level].n}
gfx.onchange=()=>{choice=gfx.value;if(choice!=='auto')level=+choice;else level=2;try{localStorage.setItem('insel-grafik',choice);localStorage.setItem('insel-stufe',level)}catch(e){}gfx.blur()};
{const gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),n=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER));
 document.getElementById('gpu').textContent=n.replace(/^ANGLE \(|, Direct3D.*|\)$/g,'').slice(0,60);
 if(/swiftshader|basic render|llvmpipe|software/i.test(n))document.getElementById('soft').hidden=false}
// alles vorab übersetzen, damit es später nicht hakt
{const a=mesh(G.stump_rock,ghost);scene.add(a);renderer.compile(scene,camera);scene.remove(a)}
const mini3d=window.mini3d=macheSpiele({THREE,box,cyl,ball,build,mesh,mat,charMat,makeChar,makeTier,poseTier,renderer,frei:{mode:()=>mode,chars:()=>chars,geg:gegName,say,el,hud:spielHud,klang:klangSpiel,dice,rar:id=>TIERE[id]?.rar|0,send:o=>spSend(o),fertig:spielFertig,gelaufen:schauGelaufen,motto:()=>mottoVon(SP.seed)[0],jury:()=>juryVon(SP.seed),lied:(i,s)=>spielLied(i,s),bleibt:g=>g===blobGeo,
 gaeste:(n,ohne=[])=>Object.keys(TIERE).filter(id=>id!==SP.mit&&!ohne.includes(id)).sort((a,b)=>dice(SP.seed+'z'+a,99991)-dice(SP.seed+'z'+b,99991)||(a<b?-1:1)).slice(0,n)}});
window.weltLäuft=renderer.info;
requestAnimationFrame(frame);
