// sculpted head: real proportions (measured, then exaggerated) + painted features
import * as THREE from 'three';
import {clamp,lerp,ss,noise,std,mesh,V,rng} from './util.js';
// Expressions are painted once while loading; during the match the head only swaps pictures.
const E={idle:{s:.2,brow:.35},up:{s:.2,brow:.35,gy:.7,gx:.3},low:{s:.2,brow:.35,gy:-.6,gx:.3},blink:{s:.2,brow:.35,open:0},kick:{m:.55,s:.2,brow:.5,teeth:1},happy:{m:.9,s:1,raise:.6},sad:{s:-1,raise:.7,brow:-.5,open:.8},fear:{m:.65,s:-.6,raise:1,open:1.4,brow:-.1},ko:{X:1,m:.5,s:-.5},shout:{m:1,s:.1,raise:.8,open:1.2},smile:{s:.8,m:.12},angry:{brow:.9,s:-.25,open:.85}};
const D0={brow:0,raise:0,open:1,gx:0,gy:0,m:0,s:.15,teeth:0,X:0},WT={brow:1,raise:1,open:1.6,gx:.25,gy:.6,m:2,s:1,teeth:.5,X:9};
export const Q={tw:1024,strands:.4,cap:.42};
const DATA={nu:100,nv:150,c:[0.0, -0.1, -0.42],heads:{}};
export async function loadHead(id){if(!DATA.heads[id]){const r=await fetch(new URL(`../heads/${id}.json`,import.meta.url));if(!r.ok)throw Error('head '+id+' '+r.status);DATA.heads[id]=await r.json()}}
const PI=Math.PI,H=.39,{nu,nv,c:C0}=DATA,KY=1.0*1024/1536*1.67;
const g2u=a=>1-Math.pow(1-clamp(a/PI),1.5),u2p=u=>PI*(1-Math.pow(1-u,1/1.5));
const v2l=s=>PI/2*(.6*s+.4*s*s*s);const l2v=l=>{const q=l/(PI/2);let s=q;for(let i=0;i<5;i++)s-=(.6*s+.4*s*s*s-q)/(.6+1.2*s*s);return clamp(s,-1,1)};
const pl=(K,a)=>{if(a<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(a<=K[i][0]){const k=(a-K[i-1][0])/(K[i][0]-K[i-1][0]);return lerp(K[i-1][1],K[i][1],k*k*(3-2*k)*.5+k*.5)}return K[K.length-1][1]};
const hex=c=>new THREE.Color(c);
const css=(c,m=1)=>{const q=typeof c=='string'?hex(c):c;const s=q.clone().convertLinearToSRGB();return`rgb(${[s.r,s.g,s.b].map(v=>Math.round(clamp(v*m)*255))})`};
const srgb=c=>{const s=hex(c).convertLinearToSRGB();return[s.r*255,s.g*255,s.b*255]};
export function buildHead2(o){
 const TW=Q.tw,TH=Q.tw/2,TK=TW/2048,SN=Q.strands,SW=Math.min(1.7,1/Math.sqrt(SN));
 const D=DATA.heads[o.data],r=D.r,G=new THREE.Group(),rnd=rng(o.seed||7);
 const lm=i=>V(D.lm[i*3],D.lm[i*3+1],D.lm[i*3+2]);const yc=D.lm[152*3+1];const off=V(0,-.255-yc*H,.2);
 const W=p=>p.clone().multiplyScalar(H).add(off);// H units -> local
 const rad=(phi,lat)=>{const u=g2u(Math.abs(phi))*nu,v=(l2v(lat)+1)/2*nv;const i=Math.min(nu-1,u|0),j=Math.min(nv-1,v|0),a=u-i,b=v-j,n=nu+1;return lerp(lerp(r[j*n+i],r[j*n+i+1],a),lerp(r[(j+1)*n+i],r[(j+1)*n+i+1],a),b)};
 const sp=(phi,lat,ex=0)=>{const R=rad(phi,lat)+ex,c=Math.cos(lat);return V(C0[0]+R*c*Math.sin(phi),C0[1]+R*Math.sin(lat),C0[2]+R*c*Math.cos(phi))};
 const pol=p=>{const x=p.x-C0[0],y=p.y-C0[1],z=p.z-C0[2];return[Math.atan2(x,z),Math.asin(y/Math.hypot(x,y,z))]};
 const uv=p=>{const[a,l]=pol(p);return[(.5+.5*Math.sign(a)*g2u(Math.abs(a)))*TW,(1-(l2v(l)+1)/2)*TH]};
 const nrm=(phi,lat)=>{const e=.02,a=sp(phi+e,lat).sub(sp(phi-e,lat)),b=sp(phi,lat+e).sub(sp(phi,lat-e));return a.cross(b).normalize()};
 // --- key heights
 const y2=lm(2).y,y0=lm(0).y,y17=lm(17).y,mx=lm(291).x,my=lm(291).y;
 // --- hair / beard masks (H units, >0 inside)
 const hline=(a)=>pl(o.line,Math.abs(a));
 const hm=(p,a)=>p.y-hline(a)+(o.lineN||0)*noise(p.x*14,p.y*14,3+p.z*9);
 const jawTop=a=>pl(o.jawline||[[0,-.57],[.3,-.565],[.52,-.5],[.75,-.4],[1.0,-.27],[1.3,-.08]],a);
 const lipTop=x=>{const k=clamp(Math.abs(x)/mx);return lerp(y0,my+.012,k*k)};
 const beard=(p)=>{const a=Math.abs(Math.atan2(p.x,p.z-C0[2]));let j=0,m=0,s=0;if(o.beard&&p.z>-.75){j=ss(-.012,.03,jawTop(a)-p.y)*(a<1.62?1:0)*ss(1.62,1.5,a)*(p.y<yc-.02?ss(-.45,-.15,p.z):1)*o.beard}
  if(o.must){const t=lipTop(p.x)+.004,h=(p.y-t)/(o.mustH||.055);m=(h>0&&h<1?ss(0,.12,h)*ss(1,.7,h):0)*ss(o.mustW||.17,(o.mustW||.17)-.035,Math.abs(p.x))*(1-(o.mustGap||0)*Math.exp(-Math.pow(p.x/.012,2)))*o.must*(p.z>-.12?1:0)}
  if(o.soul)s=ss(.03,.015,Math.abs(p.x))*ss(y17-.005,y17-.02,p.y)*ss(y17-.1,y17-.05,p.y)*o.soul;
  let c=0;if(o.chin)c=ss(.17,.05,Math.abs(p.x))*ss(yc+.13,yc+.07,p.y)*(p.z>-.35?1:0)*o.chin;
  return Math.max(j,m,s,c)};
 // --- base skin canvas
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const lw=768,lh=576,low=mk(lw,lh),lx=low.getContext('2d'),im=lx.createImageData(lw,lh);
 const sk=srgb(o.skin),bl=srgb(o.blush||'#d9685a'),sh=srgb(o.shadow||'#8a4a35'),hc=srgb(o.hair),bc=srgb(o.beardC||o.hair),hi=srgb('#fff1dc');
 const gb=(p,x,y,rx,ry)=>Math.exp(-Math.pow((Math.abs(p.x)-x)/rx,2)-Math.pow((p.y-y)/ry,2));
 const eyeC=lm(263).add(lm(362)).multiplyScalar(.5),al=lm(358);
 for(let j=0;j<lh;j++)for(let i=0;i<lw;i++){const u=(i+.5)/lw*2-1,a=Math.sign(u)*u2p(Math.abs(u)),l=v2l(1-2*(j+.5)/lh),p=sp(a,l);const f=ss(-.6,-.25,p.z);
  let c=sk.slice();const mix=(q,k)=>{for(let n=0;n<3;n++)c[n]=lerp(c[n],q[n],k)};
  mix(bl,f*(o.blushA??.3)*1.35*gb(p,.25,-.17,.13,.1));mix(bl,f*(o.noseRed||.12)*1.25*gb(p,0,lm(4).y,.09,.07));mix(sh,f*.2*ss(.3,.46,Math.abs(p.x)));mix(sh,.32*ss(yc+.1,yc-.05,p.y));
  mix(sh,f*(o.bags??.3)*gb(p,eyeC.x-.02,eyeC.y-.055,.085,.022));mix(sh,f*.42*gb(p,eyeC.x-.075,eyeC.y+.03,.045,.05));mix(sh,f*.16*gb(p,eyeC.x,eyeC.y+.01,.13,.075));// socket
  mix(sh,f*.36*gb(p,al.x+.012,al.y+.01,.022,.05));mix(sh,f*(o.fold??.18)*Math.exp(-Math.pow((Math.abs(p.x)-lerp(al.x+.02,mx+.045,clamp((al.y-p.y)/.13)))/.014,2))*ss(my-.03,my+.03,p.y)*ss(al.y+.03,al.y-.02,p.y));
  mix(sh,f*.42*gb(p,0,y17-.03,.1,.02));mix(sh,f*.12*gb(p,0,y2-.03,.018,.04));mix(sh,f*(o.cheekShade||.12)*gb(p,.34,-.33,.07,.12));
  mix(hi,f*.3*gb(p,0,.2,.2,.09));mix(hi,f*.36*Math.exp(-Math.pow(p.x/.022,2))*ss(y2+.05,y2+.1,p.y)*ss(.02,-.05,p.y));mix(hi,f*.24*gb(p,.24,-.07,.07,.035));mix(hi,f*.12*gb(p,0,yc+.07,.06,.03));
  mix(sh,ss(yc+.03,yc-.02,p.y)*.25);
  const h=hm(p,a);const e=o.fadeW||.015;mix(hc,ss(-e*.4,e,h)*(o.scalp??1)*(o.sideFade?ss(o.sideFade[0]-.3*ss(1.6,2.2,Math.abs(a)),o.sideFade[1]-.2*ss(1.6,2.2,Math.abs(a)),p.y):1));
  mix(bc,clamp(beard(p))*(o.beardA??.75));
  const n=1+noise(i*.35,j*.35,1)*.012;const q=(j*lw+i)*4;im.data[q]=c[0]*n;im.data[q+1]=c[1]*n;im.data[q+2]=c[2]*n;im.data[q+3]=255}
 lx.putImageData(im,0,0);
 const base=mk(TW,TH),bx=base.getContext('2d');bx.imageSmoothingQuality='high';bx.drawImage(low,0,0,TW,TH);bx.lineCap='round';
 const pickSurf=()=>{const u=rnd()*2-1;return[Math.sign(u)*u2p(Math.abs(u)),v2l(rnd()*2-1)]};
 const stroke=(x,p,q,w,col,al)=>{const a=uv(p),b=uv(q);if(Math.abs(a[0]-b[0])>300*TK)return;x.strokeStyle=col;x.globalAlpha=al;x.lineWidth=w*TK;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();x.globalAlpha=1};
 const flowB=p=>V(p.x*.5+(rnd()-.5)*.5,-1,.1).normalize();
 // beard + short hair strokes on skin
 if(o.beard||o.must||o.chin||o.soul)for(let i=0;i<60000;i++){const[a,l]=pickSurf();if(Math.abs(a)>1.7||l>0.1)continue;const p=sp(a,l),d=beard(p)*(o.beard3&&o.beard3.side?lerp(1,o.beard3.side,ss(.22,.5,Math.abs(p.x))):1);if(rnd()>d*(o.beardN||.8))continue;const q=p.clone().addScaledVector(flowB(p),.022+rnd()*.018);stroke(bx,p,q,2+rnd()*1.6,css(o.beardC||o.hair,.75+rnd()*.7),.55)}
 if(o.buzz)for(let i=0;i<46000;i++){const[a,l]=pickSurf();const p=sp(a,l),h=hm(p,a);if(h<rnd()*.02||l<-.5)continue;const q=p.clone().add(V((rnd()-.5)*.02,-.012-rnd()*.01,.01));stroke(bx,p,q,2+rnd()*1.5,css(o.hair,.6+rnd()*.9),.5)}
 if(o.freckles)for(const[x,y,s]of o.freckles){const p=sp(...pol(V(x,y,.0)));const q=uv(p);bx.fillStyle='#7a4630';bx.globalAlpha=.7;bx.beginPath();bx.arc(q[0],q[1],s,0,7);bx.fill();bx.globalAlpha=1}
 if(o.wr){const ln=(pts,w,al)=>{for(let i=0;i<pts.length-1;i++){const k=(i+.5)/(pts.length-1);const a=uv(sp(...pol(pts[i]))),b=uv(sp(...pol(pts[i+1])));bx.strokeStyle=css(o.shadow||'#8a4a35',.8);bx.globalAlpha=al*Math.sin(k*PI)**.6;bx.lineWidth=w*TK;bx.beginPath();bx.moveTo(...a);bx.lineTo(...b);bx.stroke();bx.strokeStyle='#fff1dc';bx.globalAlpha*=.3;bx.lineWidth=w*.8*TK;bx.beginPath();bx.moveTo(a[0],a[1]+w*TK);bx.lineTo(b[0],b[1]+w*TK);bx.stroke()}bx.globalAlpha=1};const W_=o.wr;
  for(let r=0;r<3;r++){const y=.2+r*.062;const pts=[];for(let i=0;i<=16;i++){const x=(i/16-.5)*(.44-r*.04);pts.push(V(x,y+Math.cos(x*9)*.014+Math.sin(x*23+r*2)*.004,0))}ln(pts,5,.42*W_)}
  for(const s of[-1,1]){for(let r=0;r<3;r++){const pts=[];for(let i=0;i<=6;i++)pts.push(V(s*(.335+i*.012),-.01+(r-1)*.018+(r-1)*i*.0055,0));ln(pts,3.5,.45*W_)}
   for(let r=0;r<2;r++){const pts=[];for(let i=0;i<=10;i++){const k=i/10;pts.push(V(s*lerp(.1,.29,k),-.085-r*.026-Math.sin(k*PI)*(.028+r*.012),0))}ln(pts,4.5,(.55-r*.2)*W_)}
   {const pts=[];for(let i=0;i<=8;i++){const k=i/8;pts.push(V(s*(mx+.02+k*.03),my-.02-k*.11,0))}ln(pts,5,.4*W_*(o.marion??1))}
   {const pts=[];for(let i=0;i<=5;i++)pts.push(V(s*(.026+i*.001),.045+i*.017,0));ln(pts,5,.6*W_)}}}
 // --- live canvas
 const cv=mk(TW,TH),x=cv.getContext('2d');const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 // --- geometry
 const lo2=Q.cap<1,NV=lo2?nv>>1:nv,NU=lo2?nu:nu*2,g=new THREE.BufferGeometry(),pos=[],uvs=[],idx=[],m1=[],m2=[],m3=[];
 const B=V(0,y2+.09,lm(98).z-.02);
 for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU*2-1,a=Math.sign(u)*u2p(Math.abs(u)),l=v2l(j/NV*2-1),p=sp(a,l),q=W(p);pos.push(q.x,q.y,q.z);uvs.push((u+1)/2,j/NV);
  const w=Math.exp(-Math.pow(Math.abs(p.x)/.15,4))*ss(y2-.05,y2+.0,p.y)*ss(.06,-.1,p.y)*ss(-.05,.03,p.z);
  const w2=Math.exp(-Math.pow((Math.abs(p.x)-al.x*.8)/.05,2)-Math.pow((p.y-y2-.03)/.055,2))*ss(-.05,.03,p.z);
  const w3=ss(y0-.03,y17-.03,p.y)*ss(-.45,-.1,p.z)*ss(yc-.25,yc,p.y)*ss(.36,.2,Math.abs(p.x));m3.push(0,-.085*w3*H,-.015*w3*H)}
 for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i,b=a+1,c=a+NU+1,d=c+1;idx.push(a,b,d,a,d,c)}
 const F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',F(pos,3));g.setAttribute('uv',F(uvs,2));g.setIndex(idx);g.computeVertexNormals();{const n=g.attributes.normal;for(let j=0;j<=NV;j++){const a=j*(NU+1),b=a+NU,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}
 g.morphTargetsRelative=true;g.morphAttributes.position=[F(m3,3)];
 const skinM=std('#fff',.58,{map:tex}),plain=std(o.skin,.6);G.skinM=skinM;const hd=mesh(g,skinM,null,G);
 // --- hair cap
 const cY=a=>o.capY;const HC=hex(o.hair);const T=(p,a)=>{const s=pl(o.vol,p.y),f=Math.abs(a);return s*(1+(o.backV||0)*ss(1.2,2.4,f))};
 if(!o.buzz||o.capT){const pos=[],col=[],ix=[],ok=[];const n1=260*Q.cap|0,n2=170*Q.cap|0;for(let j=0;j<=n2;j++)for(let i=0;i<=n1;i++){const u=i/n1*2-1,a=Math.sign(u)*u2p(Math.abs(u)),l=v2l(lerp(-.45,1,j/n2));const p=sp(a,l),h=hm(p,a);const e=clamp(Math.min(h,o.capY==null?9:p.y-cY(a))/(o.edge||.05));const f=o.clump||8;const no=noise(p.x*f*1.6,p.y*f*.8,p.z*f*1.6)*.65+noise(p.x*f*4,p.y*f*2,p.z*f*4)*.35;
   const th=-.03+Math.pow(e,.55)*(T(p,a)+.03+no*(o.rough||.02)*e);const q=W(sp(a,l,th));pos.push(q.x,q.y,q.z);const cc=HC.clone().multiplyScalar(.7+no*.3+.15*ss(.3,.8,p.y));col.push(cc.r,cc.g,cc.b);ok.push(h>-.02&&(o.capY==null||p.y>cY(a)))}
  for(let j=0;j<n2;j++)for(let i=0;i<n1;i++){const a=j*(n1+1)+i,b=a+1,c=a+n1+1,d=c+1;if(ok[a]||ok[b]||ok[c]||ok[d])ix.push(a,b,d,a,d,c)}
  const cg=new THREE.BufferGeometry();cg.setAttribute('position',F(pos,3));cg.setAttribute('color',F(col,3));cg.setIndex(ix);cg.computeVertexNormals();mesh(cg,std('#fff',o.gloss||.7,{vertexColors:true}),null,G)}
 // --- strands
 const SP=[],SC=[],SI=[];const strand=(p,dirs,len,w,c,seg=5)=>{ // dirs(k)->direction
  let q=p.clone();const b0=SP.length/3;for(let i=0;i<=seg;i++){const k=i/seg,d=dirs(k);const s=V(d.z,0,-d.x);if(s.lengthSq()<1e-5)s.set(1,0,0);s.normalize();const t=d.clone().cross(s).normalize();const R=w*(1-Math.pow(k,2.2)*.93);for(let n=0;n<3;n++){const an=n/3*2*PI,v=W(q.clone().addScaledVector(s,Math.cos(an)*R).addScaledVector(t,Math.sin(an)*R));SP.push(v.x,v.y,v.z);const m=.75+.45*k;SC.push(c.r*m,c.g*m,c.b*m)}q.addScaledVector(d,len/seg)}
  for(let i=0;i<seg;i++)for(let n=0;n<3;n++){const a=b0+i*3+n,b=b0+i*3+(n+1)%3;SI.push(a,b,b+3,a,b+3,a+3)}};
 const strandP=(P,w,c)=>{const b0=SP.length/3,seg=P.length-1;for(let i=0;i<=seg;i++){const k=i/seg,d=(P[Math.min(seg,i+1)].clone().sub(P[Math.max(0,i-1)])).normalize();const s=V(d.z,0,-d.x);if(s.lengthSq()<1e-5)s.set(1,0,0);s.normalize();const t=d.clone().cross(s).normalize();const R=w*(1-Math.pow(k,2.4)*.93);for(let n=0;n<3;n++){const an=n/3*2*PI,v=W(P[i].clone().addScaledVector(s,Math.cos(an)*R).addScaledVector(t,Math.sin(an)*R));SP.push(v.x,v.y,v.z);const m=.72+.45*k;SC.push(c.r*m,c.g*m,c.b*m)}}for(let i=0;i<seg;i++)for(let n=0;n<3;n++){const a=b0+i*3+n,b=b0+i*3+(n+1)%3;SI.push(a,b,b+3,a,b+3,a+3)}};
 for(const S0 of o.strands||[]){const S={...S0,n:S0.n*SN|0,w:S0.w*SW};let n=0,tr=0;while(n<S.n&&tr++<S.n*60){const[a,l]=pickSurf();const p0=sp(a,l),h=hm(p0,a);if(h<(S.min??.01))continue;if(S.where&&!S.where(p0,a,rnd))continue;if(l<-.6)continue;const N=nrm(a,l);const p=sp(a,l,T(p0,a)*(S.at??.8)*clamp(h/(o.edge||.05)));const f=S.flow?S.flow(p0,a,N,rnd):null;if(S.drape){const len=S.len*(.75+rnd()*.5),seg=S.seg||7,D=S.drape,e0=T(p0,a)*(S.at??1)+(rnd()-.3)*.02,e1=(S.end??.03)*(.6+rnd()*.9),lf=(S.lift||0)*rnd(),ph=rnd()*7,j=rnd()-.5,c=HC.clone().multiplyScalar(.6+rnd()*(S.vary??.9));let q=p0.clone();const pts=[];for(let i=0;i<=seg;i++){const k=i/seg;const[a2,l2]=pol(q);const inside=T(q,a2)*(S.at??1)*ss(-.02,.05,hm(q,a2));pts.push(sp(a2,l2,Math.max(inside,lerp(e0,e1,Math.pow(k,S.pw||1.3)))+lf*Math.sin(k*PI*(S.tip||.9))));const d=D(q,a2,k,j,rnd);const w=(S.curl||0)*Math.sin(ph+k*(S.cf||6));d.x+=w*Math.cos(a2);d.z-=w*Math.sin(a2);q=sp(a2,l2).addScaledVector(d.normalize(),len/seg)}strandP(pts,S.w*(.7+rnd()*.6),c);n++;continue}
    const len=S.len*(.65+rnd()*.7),ph=rnd()*7,cu=S.curl||0,gr=S.grav||0,side=V(N.z,0,-N.x).normalize();const c=HC.clone().multiplyScalar(.6+rnd()*(S.vary??.9));
   strand(p,k=>f.clone().addScaledVector(V(0,-1,0),gr*k*2).addScaledVector(N,(S.hug||0)*-k).addScaledVector(side,cu*Math.sin(ph+k*(S.cf||7))).addScaledVector(N,cu*.6*Math.cos(ph+k*(S.cf||7))).normalize(),len,S.w*(.7+rnd()*.6),c,S.seg||5);n++}}
 if(o.beard3){const bcC=hex(o.beardC||o.hair);let n=0,tr=0;while(n<o.beard3.n*SN&&tr++<200000){const[a,l]=pickSurf();if(Math.abs(a)>1.6||l>.05)continue;const p=sp(a,l);if(Math.abs(p.x)<mx*.98&&p.y<my+.015&&p.y>my-.155)continue;/* no hairs across an open mouth */if(rnd()>beard(p)*(o.beard3.side?lerp(1,o.beard3.side,ss(.22,.5,Math.abs(p.x))):1))continue;const N=nrm(a,l),fl=flowB(p);strand(p.clone().addScaledVector(N,-.004),k=>N.clone().multiplyScalar(.55-.4*k).add(fl).normalize(),o.beard3.len*(.6+rnd()*.7),.0055,bcC.clone().multiplyScalar(.72+rnd()*.42),3);n++}}
 if(SP.length){const ch=[];let st=0;for(let i=18;i<=SI.length;i+=18){const last=i==SI.length||SI[i]!=SI[i-18]+3;if(last){ch.push(SI.slice(st,i));st=i}}for(let i=ch.length-1;i>0;i--){const j=rnd()*(i+1)|0;[ch[i],ch[j]]=[ch[j],ch[i]]}SI.length=0;for(const c of ch)for(const q of c)SI.push(q);const sg=new THREE.BufferGeometry();sg.setAttribute('position',F(SP,3));sg.setAttribute('color',F(SC,3));sg.setIndex(SI);sg.computeVertexNormals();const sm=mesh(sg,std('#fff',o.gloss||.62,{vertexColors:true}),null,G);sm.userData.solo=1;G.hair=k=>sg.setDrawRange(0,Math.floor(SI.length*k/18)*18)}
 if(o.kip){const K=o.kip,n1=64,n2=18,pos=[],ix=[];const ax=V(0,Math.cos(K.tilt),-Math.sin(K.tilt)),e1=V(1,0,0),e2=ax.clone().cross(e1);for(let j=0;j<=n2;j++)for(let i=0;i<=n1;i++){const th=j/n2*K.th,al=i/n1*2*PI;const d=ax.clone().multiplyScalar(Math.cos(th)).addScaledVector(e1,Math.sin(th)*Math.cos(al)).addScaledVector(e2,Math.sin(th)*Math.sin(al));const p=sp(Math.atan2(d.x,d.z),Math.asin(clamp(d.y,-1,1)),j==n2?K.ex*.55:K.ex*(1+.12*Math.cos(j/n2*PI/2)));const q=W(p);pos.push(q.x,q.y,q.z)}
  for(let j=0;j<n2;j++)for(let i=0;i<n1;i++){const a=j*(n1+1)+i,b=a+1,c=a+n1+1,d=c+1;ix.push(a,b,d,a,d,c)}const kg=new THREE.BufferGeometry();kg.setAttribute('position',F(pos,3));kg.setIndex(ix);kg.computeVertexNormals();mesh(kg,std(K.c||'#121216',.95,{side:THREE.DoubleSide}),null,G);if(K.rim){const rp=[];for(let i=0;i<n1;i++){const q=(n2*(n1+1)+i)*3;rp.push(V(pos[q],pos[q+1],pos[q+2]))}mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp,true),90,.0065,8,true),std(K.rim,.8),null,G)}}
 // --- ears
 const earShape=new THREE.Shape();const ep=[[0,.11],[.05,.165],[.115,.155],[.145,.09],[.13,.01],[.095,-.06],[.075,-.125],[.03,-.15],[-.005,-.11]].map(q=>new THREE.Vector2(q[0]*H,q[1]*H));earShape.moveTo(ep[0].x,ep[0].y);earShape.splineThru(ep.slice(1));earShape.lineTo(ep[0].x,ep[0].y);
 const eg=new THREE.ExtrudeGeometry(earShape,{depth:.012,bevelEnabled:true,bevelSize:.006,bevelThickness:.007,bevelSegments:4,curveSegments:10});const rim=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ep.slice(0,8).map(q=>V(q.x*.97,q.y*.97,.019))),40,.0065,8);
 for(const s of[-1,1]){const e=new THREE.Group(),n=new THREE.Group();const p=W(sp(s*1.68,-.02));e.position.set(p.x-s*.006,off.y+(o.earY??-.06)*H,p.z);n.scale.set(s*(o.ears||1),(o.earH||1),1);n.rotation.y=s*(o.earA??.85);n.rotation.z=s*-.1;mesh(eg,plain,null,n);mesh(rim,plain,null,n);
  const cc=mesh(new THREE.SphereGeometry(.03,16,12),std(hex(o.skin).multiplyScalar(.74).lerp(hex('#b8553f'),.22),.85),[.055*H,.0,.018],n,false);cc.scale.set(.75,1.35,.22);const an=mesh(new THREE.TorusGeometry(.021,.0045,8,20,PI*1.1),plain,[.06*H,.028,.02],n,false);an.rotation.z=-.4;
  if(o.earring&&s>0)mesh(new THREE.SphereGeometry(.0065,12,10),std(o.earring,.2,{metalness:.2}),[.045*H,-.118*H,.022],n);e.add(n);G.add(e);G['ear'+(s>0?'L':'R')]=e}
 // --- nose group (nostrils; other things can hang on it)
 const N=new THREE.Group();N.position.copy(W(B));G.add(N);G.nose=N;N.base=1;N.nos=[];const tip=lm(4);
 for(const s of[-1,1]){const p=sp(...pol(V(s*al.x*.44,y2+.012,lerp(lm(2).z,tip.z,.3))));const q=W(p).sub(W(B));const h=mesh(new THREE.SphereGeometry(.0088,14,12),std('#3a1712',1),[q.x,q.y+.001,q.z-.002],N,false);h.rotation.z=s*.35;N.nos.push([h,s,q])}
 G.nostril=N.nos[1][2].clone();
 // --- painted features
 const EU=[33,246,161,160,159,158,157,173,133],EL=[33,7,163,144,145,153,154,155,133],EU2=[263,466,388,387,386,385,384,398,362],EL2=[263,249,390,373,374,380,381,382,362];
 const BU=[70,63,105,66,107],BL=[46,53,52,65,55],BU2=[300,293,334,296,336],BL2=[276,283,282,295,285];
 const LO_U=[61,185,40,39,37,0,267,269,270,409,291],LI_U=[78,191,80,81,82,13,312,311,310,415,308],LI_L=[78,95,88,178,87,14,317,402,318,324,308],LO_L=[61,146,91,181,84,17,314,405,321,375,291];
 const P=a=>a.map(lm);const es=(o.eyeS||1.22)*1.2,ev=(o.eyeV||1.1)*1.12;
 const eyes=[[EU,EL,BU,BL,468,-1],[EU2,EL2,BU2,BL2,473,1]].map(([u,l,bu,bl2,ic,s])=>{const c=P([...u,...l]).reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/18);const f=p=>V(c.x+(p.x-c.x)*es,c.y+(p.y-c.y)*es*ev,p.z);const co=[lm(u[0]),lm(u[8])],tl=(co[1].y-co[0].y)/(co[1].x-co[0].x);const L=l=>P(l).map(f).map(p=>V(p.x,p.y-(p.x-c.x)*(tl*1.0-s*(o.tilt??-.03)),p.z));
  const st=[];for(let i=0;i<(o.browN||230);i++)st.push([Math.pow(rnd(),.9),rnd(),rnd(),rnd()]);
  const iris=f(lm(ic));iris.x=lerp(iris.x,c.x,.75)-s*.004;iris.y=lerp(iris.y,c.y,.6)+(o.irisY||0);return{u:L(u),l:L(l),bu:P(bu),bl:P(bl2),c,iris,s,st,gx:0}});
 const ir=.037*es*(o.irisS||1);
 const curve=(pts,first=true)=>{const q=pts.map(uv);if(first)x.moveTo(...q[0]);else x.lineTo(...q[0]);for(let i=1;i<q.length-1;i++){const m=i==q.length-2?q[i+1]:[(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2];x.quadraticCurveTo(q[i][0],q[i][1],m[0],m[1])}};
 const pxm=TW*.5*1.5/PI/.5;// px per H unit near the face front
 const at=(A,k)=>{const f=k*(A.length-1),i=Math.min(A.length-2,f|0);return A[i].clone().lerp(A[i+1],f-i)};
 const skCol=k=>`rgba(${sh.map(v=>v*k|0)},`;const lipC=o.lip||'#c4706f';
 const paint=f=>{x.globalAlpha=1;x.drawImage(base,0,0);x.lineCap='round';x.lineJoin='round';
  for(const e of eyes){const op=clamp(f.open,0,1.45);const k=op<=1?op*(o.lid??1):(o.lid??1)+(op-1)*1.9;const up=e.u.map((p,i)=>{const b=e.l[i];const q=b.clone().lerp(p,k);if(f.sq)q.y-=f.sq*.004;return q});const lo=e.l.map((p,i)=>{const w=Math.sin(i/8*PI);return V(p.x,p.y-(op>1?(op-1)*.03:0)*w+(o.squint||0)*Math.max(0,f.s)*.012*w,p.z)});
   if(f.X){const c=uv(e.c),z=.075*pxm;x.strokeStyle='#1a100c';x.lineWidth=.026*pxm;for(const q of[-1,1]){x.beginPath();x.moveTo(c[0]-z,c[1]-z*q);x.lineTo(c[0]+z,c[1]+z*q);x.stroke()}}
   else{
    x.save();x.beginPath();curve(up);curve([...lo].reverse(),false);x.closePath();x.fillStyle='#fffdf8';x.fill();x.clip();
    const gx=f.cross?-e.s*.045:f.gx*.042,gy=f.gy*.03;const ic=e.iris.clone();ic.x+=gx;ic.y+=gy+(op>1?0:.0);const c=uv(ic),R=ir*pxm;
    const gr=x.createRadialGradient(c[0],c[1],R*.2,c[0],c[1],R);gr.addColorStop(0,css(o.eye,1.5));gr.addColorStop(.7,css(o.eye,1));gr.addColorStop(1,css(o.eye,.4));x.fillStyle=gr;const circ=(X,Y,q)=>{x.beginPath();x.ellipse(X,Y,q,q*KY,0,0,7);x.fill()};circ(c[0],c[1],R);x.fillStyle='#070505';circ(c[0],c[1],R*.46);x.fillStyle='#fff';circ(c[0]+R*.32,c[1]-R*.36*KY,R*.25);x.globalAlpha=.55;circ(c[0]-R*.34,c[1]+R*.36*KY,R*.13);x.globalAlpha=1;
    x.strokeStyle='rgba(40,18,12,.38)';x.lineWidth=.035*pxm;x.beginPath();curve(up);x.stroke();x.restore();
    // lower lid, lash line, crease
    x.strokeStyle=skCol(.8)+'.55)';x.lineWidth=.007*pxm;x.beginPath();curve(lo);x.stroke();x.strokeStyle='#1c100c';x.lineWidth=(o.lash||.015)*1.25*pxm;x.beginPath();curve(up);x.stroke();
    const cr=e.u.slice(1,8).map((p,i)=>V(p.x,Math.max(p.y,up[i+1].y)+.022+(o.crease||0),p.z));x.strokeStyle=skCol(.85)+'.6)';x.lineWidth=.008*pxm;x.beginPath();curve(cr);x.stroke()}
   // brow
   const mv=(p,k)=>V(p.x-e.s*Math.max(0,f.brow)*.02*k,p.y+.014+(o.browY||0)+f.raise*.06-f.brow*lerp(-.022,.05,k),p.z);const th=o.browT||1;const lk=o.browFlat||0,b0=at(e.bl,0).y,b1=at(e.bl,1).y;const lowr=k=>{const q=at(e.bl,k);q.y=lerp(q.y,lerp(b0,b1,k)+.012,lk);return q},uppr=k=>{const a=at(e.bl,k),b=at(e.bu,k),d=b.y-a.y,c=lowr(k);return V(b.x,c.y+d*th,b.z)};
   x.fillStyle=css(o.browC||o.hair,.9);x.globalAlpha=Math.min(1,(o.browA??.6)*1.18);x.beginPath();const A=[],Q=[];for(let i=0;i<=8;i++){const k=.03+i/8*.95;const m=lowr(k).lerp(uppr(k),.5);const t=k<.25?lerp(.35,.8,k/.25):.8;A.push(mv(m.clone().lerp(uppr(k),t),k));Q.unshift(mv(m.clone().lerp(lowr(k),t),k))}curve(A);curve(Q,false);x.closePath();x.fill();x.globalAlpha=1;
   for(const[k,q,a,b]of e.st){const p=mv(lowr(k).lerp(uppr(k),q),k);const dx=e.s*(.025+.01*a),dy=lerp(-.012,.03,k)*(q<.5?1:.2)+(a-.5)*.01;stroke(x,p,V(p.x+dx,p.y+dy,p.z-.005),(1.6+b*1.8)*pxm/480,css(o.browC||o.hair,.6+b*.8),.85)}}
  // mouth
  const m=clamp(f.m,0,1.1),s=f.s-(o.smile0||0),hw=mx,ww=(f.w||1)*(1+.1*Math.max(-1,s));const mvp=(p,d)=>{const k=clamp(Math.abs(p.x)/hw,0,1.05);const e=Math.sqrt(Math.max(0,1-k*k));return V(p.x*ww,p.y+s*(.062*k*k-.02)+d*e,p.z-.02*Math.max(0,ww-1))};
  const cx=lm(61).x/lm(78).x;const mid=LI_U.map((u,i)=>{if(i==0)return lm(61);if(i==10)return lm(291);const q=lm(u).lerp(lm(LI_L[i]),.5);q.x*=lerp(1,cx,Math.abs(i-5)/5);return q});const lt=o.lipT||1;const UO=P(LO_U).map((p,i)=>mid[i].clone().lerp(p,lt)),LO=P(LO_L).map((p,i)=>mid[i].clone().lerp(p,lt));
  const gap=o.gap0?LI_U.map((u,i)=>(lm(u).y-lm(LI_L[i]).y)*.5*o.gap0*clamp(s+.6)*(i==0||i==10?0:1)):mid.map(()=>0);
  const uo=UO.map(p=>mvp(p,m*.012)),ui=mid.map((p,i)=>mvp(V(p.x,p.y+gap[i],p.z),m*.018)),li=mid.map((p,i)=>mvp(V(p.x,p.y-gap[i],p.z),-m*.135)),lo=LO.map(p=>mvp(p,-m*.135));
  x.fillStyle=css(lipC,.92);x.beginPath();curve(uo);curve([...ui].reverse(),false);x.closePath();x.fill();x.fillStyle=css(lipC,1.07);x.beginPath();curve(li);curve([...lo].reverse(),false);x.closePath();x.fill();
  {const c=uv(lo[5].clone().lerp(li[5],.5));x.fillStyle='rgba(255,235,225,.16)';x.beginPath();x.ellipse(c[0],c[1],hw*.42*pxm,.011*pxm*KY,0,0,7);x.fill()}
  if(m>.02||o.gap0){x.save();x.beginPath();curve(ui);curve([...li].reverse(),false);x.closePath();x.fillStyle='#43100f';x.fill();x.clip();const t=uv(ui[5]),b=uv(li[5]),h=b[1]-t[1];x.fillStyle='#b8494a';x.beginPath();x.ellipse(t[0],b[1]+h*.05,hw*.62*pxm,h*.42,0,0,7);x.fill();if(f.teeth>0||m>.25||o.gap0){x.fillStyle='#f8f5ee';const th=f.teeth>=1||m<.12?h*.98:Math.min(h*.45,.05*pxm*KY);x.beginPath();curve(ui.map(p=>V(p.x,p.y+.02,p.z)));curve([...ui].reverse().map(p=>V(p.x,p.y-th/pxm/KY*(1-.5*Math.pow(p.x/hw,2)),p.z)),false);x.closePath();x.fill();x.strokeStyle='rgba(120,90,80,.22)';x.lineWidth=1.5;for(let i=-3;i<=3;i++){const X=t[0]+(i+.5)*.036*pxm;x.beginPath();x.moveTo(X,t[1]-10);x.lineTo(X,t[1]+th*.95);x.stroke()}}x.restore()}
  x.strokeStyle='rgba(70,22,18,.85)';x.lineWidth=.009*pxm;x.beginPath();curve(ui);x.stroke();if(m>.02){x.beginPath();curve(li);x.stroke()}
  for(const i of[0,10]){const c=uv(ui[i]);x.fillStyle='rgba(80,30,22,.5)';x.beginPath();x.arc(c[0],c[1],.007*pxm,0,7);x.fill()}
  tex.needsUpdate=true};
 G.pics={};G.bake=async(list,rd,wait)=>{for(const k of list){if(wait)await wait();paint({...D0,w:1,nose:1,nos:1,cross:0,...E[k]});const c=mk(TW,TH);c.getContext('2d').drawImage(cv,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=1};rd.initTexture(t);G.pics[k]=t}
  cv.width=cv.height=base.width=base.height=1;tex.dispose();G.cur=null;G.face({})};
 G.face=f=>{if(!Object.keys(G.pics).length)return;let bk,bd=1e9;for(const k in G.pics){const e=E[k];let d=0;for(const q in WT){const a=(f[q]??D0[q])-(e[q]??D0[q]);d+=a*a*WT[q]}if(d<bd){bd=d;bk=k}}if(bk!=G.cur){G.cur=bk;skinM.map=G.pics[bk];hd.morphTargetInfluences[0]=clamp(E[bk].m||0,0,1.1)}};
 hd.onBeforeRender=()=>{};G.eyes=[];
 const LM=D.lm;G.front=(X,Y)=>{let a=0;const y=(Y-off.y)/H,xh=X/H;let p;const lat0=Math.atan2(y-C0[1],.6);let lat=lat0;for(let i=0;i<8;i++){p=sp(a,lat);a+=(xh-p.x)*1.4;lat+=(y-p.y)*1.4}return W(p)};
 return G}
