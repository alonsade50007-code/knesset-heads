// The pitch, the stands, the Knesset building behind them, and particle effects.
import * as THREE from 'three';
import {mergeParts} from './merge.js';
import {canvasTex,std,lam,mesh,V,rng} from './util.js';
const PI=Math.PI;
export const F={half:7.6,wall:9.3,goalH:3.7,roof:12};

export function buildStage(scene){
 const S={},far=S.far=new THREE.Scene();// far: stands, building and sky, drawn soft behind the players (see view.js)
 const r=rng(11);
 far.background=canvasTex(512,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1c62c4');g.addColorStop(.5,'#74b9f0');g.addColorStop(.8,'#cfe6f2');g.addColorStop(1,'#ffe6b4');x.fillStyle=g;x.fillRect(0,0,w,h);const s=x.createRadialGradient(w*.2,h*.3,0,w*.2,h*.3,w*.5);s.addColorStop(0,'rgba(255,244,205,.75)');s.addColorStop(.25,'rgba(255,236,190,.3)');s.addColorStop(1,'rgba(255,236,190,0)');x.fillStyle=s;x.fillRect(0,0,w,h)});
 S.hemi=new THREE.HemisphereLight('#f2f6ff','#5f8a4a',1.5);scene.add(S.hemi);S.hemi2=new THREE.HemisphereLight('#ffffff','#7f9a62',1.9);far.add(S.hemi2);
 S.sun=new THREE.DirectionalLight('#fff0d2',3);S.sun.position.set(-7,13,9);scene.add(S.sun);S.sun2=new THREE.DirectionalLight('#fff1d8',2.3);S.sun2.position.set(-5,14,11);far.add(S.sun2);

 // grass
 const grass=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#4fae3c';x.fillRect(0,0,w,h);const C=['rgba(150,214,84,.34)','rgba(24,92,26,.34)','rgba(92,178,62,.4)','rgba(212,236,128,.16)','rgba(16,70,24,.24)'];
   for(let i=0;i<7000;i++){x.strokeStyle=C[(r()*5)|0];x.lineWidth=1+r()*1.4;const X=r()*w,Y=r()*h,l=5+r()*9,k=(r()-.5)*5;for(const o of[0,-h]){x.beginPath();x.moveTo(X,Y+o+h*(o?1:0));x.lineTo(X+k,Y+o+h*(o?1:0)-l);x.stroke()}}},{rx:16,ry:8});
 // mown stripes and a soft pool of light in the middle are worked out in the material, so they stay sharp at any size
 const gm_=lam('#fff',{map:grass});gm_.onBeforeCompile=h=>{h.vertexShader='varying vec3 vW;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz;');h.fragmentShader='varying vec3 vW;\n'+h.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float st=smoothstep(-.06,.06,sin(vW.x*2.2+vW.z*.0));diffuseColor.rgb*=mix(.8,1.12,st);vec2 pq=vec2(vW.x/11.,(vW.z-1.)/7.);diffuseColor.rgb*=mix(1.12,.62,smoothstep(.1,1.5,dot(pq,pq)));diffuseColor.rgb*=mix(.55,1.,smoothstep(-3.5,-2.3,vW.z));`)};
 const gr=mesh(new THREE.PlaneGeometry(44,44),gm_,[0,0,16.5],scene,false);gr.rotation.x=-PI/2;
 const line=std('#f4fbef',.9);const ln=(w,d,x,z)=>{const m=mesh(new THREE.PlaneGeometry(w,d),line,[x,.012,z],scene,false);m.rotation.x=-PI/2};
 ln(24,.1,0,-2.9);ln(24,.1,0,3.5);ln(.1,6.4,0,.3);for(const s of[-1,1]){ln(.1,6.4,s*F.half,.3);ln(.1,3.6,s*4.6,.3);ln(3,.1,s*6.1,-1.5);ln(3,.1,s*6.1,2.1)}
 {const m=mesh(new THREE.RingGeometry(1.5,1.6,48),line,[0,.013,.3],scene,false);m.rotation.x=-PI/2}
 // goals
 const net=canvasTex(128,128,(x,w)=>{x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=5;for(let i=0;i<=w;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,w);x.moveTo(0,i);x.lineTo(w,i);x.stroke()}},{rx:4,ry:5});
 const nm=new THREE.MeshBasicMaterial({map:net,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}),post=std('#ffffff',.3);S.nets=[];
 for(const s of[-1,1]){const g=new THREE.Group();g.position.x=s*F.half;scene.add(g);const H=F.goalH,D=F.wall-F.half,Z=1.55;
  for(const z of[-Z,Z]){mesh(new THREE.CylinderGeometry(.09,.09,H,14),post,[0,H/2,z],g);mesh(new THREE.CylinderGeometry(.05,.05,H*.96,10),post,[s*D,H*.48,z],g);const t=mesh(new THREE.CylinderGeometry(.05,.05,D,10),post,[s*D/2,H*.98,z],g);t.rotation.z=PI/2}
  const b=mesh(new THREE.CylinderGeometry(.09,.09,Z*2+.18,14),post,[0,H,0],g);b.rotation.x=PI/2;
  const back=new THREE.Mesh(new THREE.PlaneGeometry(Z*2,H,10,10),nm);back.position.set(s*D,H/2,0);back.rotation.y=PI/2;g.add(back);
  for(const z of[-Z,Z]){const sd=new THREE.Mesh(new THREE.PlaneGeometry(D,H),nm);sd.position.set(s*D/2,H/2,z);g.add(sd)}
  const top=new THREE.Mesh(new THREE.PlaneGeometry(D,Z*2),nm);top.position.set(s*D/2,H*.985,0);top.rotation.x=PI/2;g.add(top);
  S.nets.push({m:back,base:back.geometry.attributes.position.array.slice(),k:0,s})}
 S.hitNet=side=>{S.nets[side>0?1:0].k=1};
 // ad boards
 const ads=['קואליציה בע״מ · מתפרקים בכל חורף','חניה לח״כים בלבד · גם על הדשא','שאילתה דחופה · משלוח עד הבית','תשובת ה-VAR: תוך 90 ימי עסקים','מזנון הכנסת · שניצל בלי אופוזיציה'],ac=['#0a3a86','#c8202c','#f2b705','#0c7a5a','#5a2a86'];
 ads.forEach((t,i)=>{const T=canvasTex(1024,128,(x,w,h)=>{x.fillStyle=ac[i];x.fillRect(0,0,w,h);x.fillStyle=i==2?'#1b1b1b':'#fff';x.font='900 62px Rubik';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(t,w/2,h/2+4,w-50)});mesh(new THREE.BoxGeometry(6.6,.82,.12),std('#fff',.6,{map:T}),[(i-2)*6.7,.42,-3.5],scene,false)});
 // stands
 const conc=lam('#b9b4aa');for(let i=0;i<6;i++)mesh(new THREE.BoxGeometry(36,.55,1),conc,[0,.95+i*.55,-4.5-i*.9],far,false);
 // the crowd: one simple shape drawn 312 times, jumping inside the graphics chip
 const N=6*52,one=new THREE.Group();mesh(new THREE.CapsuleGeometry(.2,.26,2,6),lam('#fff'),[0,0,0],one);const hd_=mesh(new THREE.IcosahedronGeometry(.17,1),lam('#000'),[0,.42,0],one);hd_.geometry=hd_.geometry.toNonIndexed();mergeParts(one);
 const cg=one.children[0].geometry,isH=new Float32Array(cg.attributes.position.count);for(let i=0;i<isH.length;i++)isH[i]=cg.attributes.color.getX(i)<.5?1:0;cg.deleteAttribute('color');cg.setAttribute('isH',new THREE.BufferAttribute(isH,1));
 const ph=new Float32Array(N*2),skn=new Float32Array(N*3),U={uT:{value:0},uE:{value:.05}},cm=lam('#fff');cm.onBeforeCompile=h=>{Object.assign(h.uniforms,U);h.vertexShader='attribute float isH;attribute vec2 ph;attribute vec3 skn;uniform float uT,uE;\n'+h.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb=mix(vColor.rgb,skn,isH);').replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=abs(sin(uT*ph.y+ph.x))*uE;')};
 const body=new THREE.InstancedMesh(cg,cm,N),M=new THREE.Matrix4(),C=new THREE.Color();const shirts=['#1a4fe0','#1a4fe0','#ffffff','#e8372c','#e8372c','#f2b705','#222831','#6fc3e8'],sk=['#f0c8a8','#d9a07c','#a86d4a','#e8b996'];
 let n=0;for(let i=0;i<6;i++)for(let j=0;j<52;j++){const x=-17+j*.665+(i%2)*.33+(r()-.5)*.12;M.makeTranslation(x,1.5+i*.55,-4.4-i*.9);body.setMatrixAt(n,M);ph[n*2]=r()*6.28;ph[n*2+1]=.6+r()*.8;C.set(shirts[r()<.62?(x<0?0:3):(r()*8)|0]);body.setColorAt(n,C);C.set(sk[(r()*4)|0]);skn.set([C.r,C.g,C.b],n*3);n++}
 cg.setAttribute('ph',new THREE.InstancedBufferAttribute(ph,2));cg.setAttribute('skn',new THREE.InstancedBufferAttribute(skn,3));body.frustumCulled=false;far.add(body);
 S.excite=0;S.tickCrowd=(t,dt)=>{S.excite=Math.max(0,S.excite-dt*.45);U.uT.value+=dt*(3+S.excite*7);U.uE.value=.05+S.excite*.4};
 // the Knesset: a flat stone roof carried by square columns
 const st=lam('#e9cfa6'),dk=lam('#8d7657'),gl=lam('#54708a'),K=new THREE.Group();K.position.set(0,3.5,-17);far.add(K);
 mesh(new THREE.BoxGeometry(27,1.25,6),st,[0,5.5,0],K,false);mesh(new THREE.BoxGeometry(25.4,.3,5.4),dk,[0,4.75,0],K,false);mesh(new THREE.BoxGeometry(23.4,5,4),gl,[0,2.3,-.8],K,false);
 for(let i=0;i<12;i++)mesh(new THREE.BoxGeometry(.62,4.9,.62),st,[-12.4+i*24.8/11,2.3,2.4],K,false);mesh(new THREE.BoxGeometry(28,.9,7),st,[0,-.3,0],K,false);
 const hill=lam('#7da356');for(const[x,y,z,s]of[[-19,1,-24,9],[18,.6,-25,10],[4,-1,-28,13]]){const h=mesh(new THREE.SphereGeometry(s,20,12),hill,[x,y-s*.45,z],far,false);h.scale.y=.75}
 // flags
 const fl=canvasTex(256,176,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#0b4bb3';x.fillRect(0,22,w,24);x.fillRect(0,h-46,w,24);x.strokeStyle='#0b4bb3';x.lineWidth=7;for(const q of[1,-1]){x.beginPath();for(let i=0;i<3;i++){const a=-PI/2*q+i*2*PI/3;x[i?'lineTo':'moveTo'](w/2+Math.cos(a)*30,h/2+Math.sin(a)*30)}x.closePath();x.stroke()}});
 S.flags=[];for(const x of[-15,-9.6,9.6,15]){mesh(new THREE.CylinderGeometry(.05,.05,5,8),std('#f4f4f4'),[x,6.3,-10.4],far,false);const f=new THREE.Mesh(new THREE.PlaneGeometry(2,1.35,10,1),lam('#fff',{map:fl,side:THREE.DoubleSide}));f.position.set(x+1.02,8.05,-10.4);far.add(f);S.flags.push(f)}
 // clouds
 const cl=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85});S.clouds=[];for(const[x,y,s]of[[-13,14.5,1.3],[4,16,1.6],[15,13.4,1.1]]){const g=new THREE.Group();for(const[a,b,q]of[[0,0,1],[1,.1,.8],[-1,-.05,.75],[.4,.5,.7]])mesh(new THREE.SphereGeometry(q,14,10),cl,[a,b,0],g,false);g.position.set(x,y,-22);g.scale.set(s*1.5,s*.8,s);far.add(g);S.clouds.push(g)}
 S.tick=(t,dt)=>{S.tickCrowd(t,dt);S.flags.forEach((f,i)=>{const p=f.geometry.attributes.position;for(let q=0;q<p.count;q++){const u=p.getX(q)+1;p.setZ(q,Math.sin(u*3-t*5+i)*.13*u)}p.needsUpdate=true});for(const c of S.clouds){c.position.x+=dt*.12;if(c.position.x>24)c.position.x=-24}
  for(const o of S.nets){if(o.k<=0)continue;o.k=Math.max(0,o.k-dt*1.6);const p=o.m.geometry.attributes.position,b=o.base;for(let q=0;q<p.count;q++){const x=b[q*3],y=b[q*3+1];p.setZ(q,o.s*Math.exp(-(x*x+(y+.4)*(y+.4))*.9)*o.k*.8*Math.cos((1-o.k)*16))}p.needsUpdate=true}};
 S.dim=k=>{const d=S.day??1;S.hemi.intensity=1.5*(1-k*.3)*d;S.sun.intensity=3*(1-k*.1)*d;S.hemi2.intensity=1.9*(1-k*.45)*d;S.sun2.intensity=2.3*(1-k*.4)*d;far.backgroundIntensity=(1-k*.8)*d};
 // particles
 const PN=220,pm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({color:'#fff'}),PN);pm.frustumCulled=false;for(let i=0;i<PN;i++)pm.setColorAt(i,C.set('#fff'));scene.add(pm);const P=[];for(let i=0;i<PN;i++)P.push({l:0});let pi=0;const q=new THREE.Quaternion(),e=new THREE.Euler(),pv=V(0,0,0),ps=V(0,0,0);
 S.emit=(n,x,y,z,o={})=>{for(let i=0;i<n;i++){const p=P[pi],a=Math.random()*6.283,s=(o.sp||3)*(.4+Math.random()*.8);Object.assign(p,{l:1,d:1/((o.life||.7)*(.6+Math.random()*.7)),x:x+(Math.random()-.5)*(o.w||.2),y:y+(Math.random()-.5)*(o.h||.2),z:z+(Math.random()-.5)*(o.w||.2),vx:o.ring?Math.cos(a)*s:Math.cos(a)*s*.8,vy:o.ring?Math.random()*1.4:(o.up||2)+Math.random()*s,vz:o.ring?Math.sin(a)*s*.7:Math.sin(a)*s*.35,g:o.g??9,s:(o.size||.12)*(.6+Math.random()*.8),flat:o.flat,grow:o.grow||0,dr:o.drag||0,r:Math.random()*6});const cs=o.c||['#fff'];P[pi].c=cs[(Math.random()*cs.length)|0];pi=(pi+1)%PN}};
 const pc=new THREE.Color();S.tickP=dt=>{let a=0;for(let i=0;i<PN;i++){const p=P[i];if(p.l<=0)continue;p.l-=dt*p.d;if(p.l<=0)continue;p.vy-=p.g*dt;const k=1-Math.min(1,p.dr*dt);p.vx*=k;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.04){p.y=.04;p.vy*=-.3;p.vx*=.8}p.r+=dt*7;const s=p.s*Math.min(1,p.l*2.5);if(p.flat)ps.set(s,s*.65,s*.12);else ps.setScalar(s);pm.setMatrixAt(a,M.compose(pv.set(p.x,p.y,p.z),q.setFromEuler(e.set(p.r,p.r*1.3,0)),ps));pm.setColorAt(a,pc.set(p.c));a++}pm.count=a;pm.visible=a>0;if(a){pm.instanceMatrix.needsUpdate=true;pm.instanceColor.needsUpdate=true}};
 mergeParts(scene,[],[]);mergeParts(far,[],[]);
 // both goals count: golden frames
 const gm=new THREE.MeshBasicMaterial({color:'#ffc91f'}),gg=new THREE.Group();for(const s of[-1,1]){for(const z of[-1.55,1.55])mesh(new THREE.CylinderGeometry(.17,.17,F.goalH+.1,10),gm,[s*F.half,F.goalH/2,z],gg);const b=mesh(new THREE.CylinderGeometry(.17,.17,3.4,10),gm,[s*F.half,F.goalH,0],gg);b.rotation.x=PI/2}mergeParts(gg,[],[gm]);gg.visible=false;scene.add(gg);S.gold=(v,t)=>{gg.visible=v;if(v)gm.color.set(Math.sin(t*9)>0?'#ffc91f':'#ff9d1f')};
 // the golden bubble of whoever is exempt
 const dm=new THREE.MeshBasicMaterial({color:'#ffd95a',transparent:true,opacity:.26,depthWrite:false}),dome=new THREE.Mesh(new THREE.SphereGeometry(1.75,28,18),dm);dome.visible=false;scene.add(dome);S.pg=0;S.dome=(v,x,y,t,dt)=>{dome.visible=v;S.pg=Math.max(0,S.pg-dt*4);if(v){dome.position.set(x,y+1.35,0);dome.scale.setScalar(1+Math.sin(t*5)*.015+S.pg*.12);dm.opacity=.2+S.pg*.35}};
 // floating words
 const wt={},wp=[];const wtex=(t,c)=>wt[t+c]||(wt[t+c]=canvasTex(256,96,(x,w,h)=>{x.font='900 62px Rubik';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.lineJoin='round';x.strokeStyle='#101626';x.fillStyle=c;const k=Math.min(1,(w-24)/x.measureText(t).width);x.translate(w/2,h/2);x.scale(k,k);x.strokeText(t,0,3);x.fillText(t,0,3)}));
 for(let i=0;i<14;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));s.visible=false;scene.add(s);wp.push({s,l:0})}
 S.wordTex=(t,c='#fff')=>wtex(t,c);S.word=(t,x,y,z,o={})=>{const w=wp.find(w=>w.l<=0);if(!w)return;Object.assign(w,{l:1,d:1/(o.life||1.6),x,y,z,vx:o.vx||0,vy:o.vy??.5,k:o.size||1.3,p:Math.random()*6});w.s.material.map=wtex(t,o.c||'#fff');w.s.material.needsUpdate=true;w.s.visible=true};
 S.tickW=dt=>{for(const w of wp){if(w.l<=0)continue;w.l-=dt*w.d;if(w.l<=0){w.s.visible=false;continue}w.x+=w.vx*dt;w.y+=w.vy*dt;const a=1-w.l,k=w.k*Math.min(1,a*7);w.s.position.set(w.x,w.y+Math.sin(a*7+w.p)*.12,w.z);w.s.scale.set(k*2.67*.5,k*.5,1);w.s.material.opacity=Math.min(1,w.l*3)}};S.noWords=()=>{for(const w of wp){w.l=0;w.s.visible=false}};
 return S}
