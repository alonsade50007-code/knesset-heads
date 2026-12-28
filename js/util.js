import * as THREE from 'three';
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)};
export const eo=k=>1-Math.pow(1-clamp(k),3);
export const ei=k=>Math.pow(clamp(k),3);
export const back=k=>{k=clamp(k);const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function rng(s){let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const h3=(x,y,z)=>{let n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
export function noise(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let f=x-i,g=y-j,h=z-k;f=f*f*(3-2*f);g=g*g*(3-2*g);h=h*h*(3-2*h);
 const L=lerp;return L(L(L(h3(i,j,k),h3(i+1,j,k),f),L(h3(i,j+1,k),h3(i+1,j+1,k),f),g),L(L(h3(i,j,k+1),h3(i+1,j,k+1),f),L(h3(i,j+1,k+1),h3(i+1,j+1,k+1),f),g),h)*2-1}
export function canvasTex(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(o.rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(o.rx,o.ry||1)}t.redraw=f=>{x.clearRect(0,0,w,h);f(x,w,h);t.needsUpdate=true};return t}
// a lamp behind each player, cool on one side and warm on the other, plus a soft shine: cheap, and it lifts them off the background
const RIM=`{vec3 vd=normalize(vViewPosition);float fr=1.-clamp(dot(normal,vd),0.,1.);fr*=fr*fr;vec3 rc=mix(vec3(.42,.66,1.),vec3(1.,.66,.36),smoothstep(-.55,.55,normal.x));outgoingLight+=rc*fr*(.25+.75*clamp(normal.y*.6+.5,0.,1.))*(.12+diffuseColor.rgb)*1.5;float sh=max(dot(normal,normalize(vd+vec3(-.35,.8,.55))),0.);outgoingLight+=vec3(1.,.96,.88)*pow(sh,22.)*uShine;}`;
export const glow=(m,shine=.1)=>{m.userData.uS={value:shine};m.onBeforeCompile=s=>{s.uniforms.uShine=m.userData.uS;s.fragmentShader='uniform float uShine;\n'+s.fragmentShader.replace('#include <opaque_fragment>',RIM+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'glow';return m};
export const std=(c,r=.7,{metalness,...o}={})=>glow(new THREE.MeshLambertMaterial({color:c,...o}),r<.4?.3:r<.65?.11:.03);
export const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
export function mesh(g,m,p,parent,cast=true){const a=new THREE.Mesh(g,m);if(p)a.position.set(...p);if(parent)parent.add(a);return a}
