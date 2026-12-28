// Head-soccer body: giant caricature head on a small toy body.
import * as THREE from 'three';
import {buildHead2} from './head.js';
import {H2} from './looks.js';
import {mergeParts} from './merge.js';
import {clamp,lerp,ss,canvasTex,std,mesh,V} from './util.js';
const PI=Math.PI;
// hx: head stretch per person (from the character set)
export const CAST={
 bibi:{name:'ביבי',num:'1',hx:[1.05,1.05,1.03]},
 lib:{name:'ליברמן',num:'5',hx:[1.09,.99,1.04]},
 eiz:{name:'איזנקוט',num:'9',hx:[1.1,1.05,1.06]},
 fei:{name:'פייגלין',num:'8',hx:[.96,1.05,1]},
 ben:{name:'בנט',num:'26',hx:[1,1,1]},
 gvir:{name:'בן גביר',num:'7',hx:[1.1,1,1.04]},
 ash:{name:'אשר',num:'18',hx:[1,1,1]},
 sara:{name:'שרה',num:'',hx:[1,1.02,1],lady:1},
 shalo:{name:'שלו',num:'11',hx:[.96,1.04,.98]},
};
// shirt colours: whoever stands on the left is blue, on the right red
export const KIT={blue:{c1:'#1a4fe0',c2:'#fff',tc:'#fff',shorts:'#ffffff',sock:'#1a4fe0',shoe:'#16171d'},red:{c1:'#e8372c',c2:'#fff',tc:'#fff',shorts:'#1b1b22',sock:'#e8372c',shoe:'#16171d'},sara:{c1:'#1c46b4',c2:'#1c46b4',tc:'#fff',shorts:'#1c46b4',sock:'#f0c4aa',shoe:'#c8203a'}};
KIT.half={...KIT.blue,half:KIT.red.c1};
export const HEAD=2.75, HEADY=1.6; // head scale and height above the feet
const shirtTex=(k,kit)=>canvasTex(512,256,(x,w,h)=>{x.fillStyle=kit.c1;x.fillRect(0,0,w,h);
  if(k.lady){x.fillStyle='#fffaf2';x.beginPath();x.moveTo(-34,0);x.lineTo(34,0);x.lineTo(5,h*.62);x.lineTo(-5,h*.62);x.fill();x.beginPath();x.moveTo(w-34,0);x.lineTo(w+34,0);x.lineTo(w+5,h*.62);x.lineTo(w-5,h*.62);x.fill();
   x.strokeStyle='#10286e';x.lineWidth=5;for(const o of[0,w]){x.beginPath();x.moveTo(o-40,0);x.lineTo(o-5,h*.62);x.lineTo(o,h);x.moveTo(o+40,0);x.lineTo(o+5,h*.62);x.stroke();x.fillStyle='#e8c15a';x.beginPath();x.arc(o,h*.7,7,0,7);x.fill()}return}
  if(kit.half){x.fillStyle=kit.half;x.fillRect(w/2,0,w/2,h)}
  if(kit.stripes){x.fillStyle=kit.stripes;for(let i=0;i<8;i++)x.fillRect(i*64,0,28,h)}
  x.fillStyle=kit.c2;x.fillRect(0,h-14,w,14);x.fillRect(0,0,w,20);
  {const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(5,8,30,.5)');g.addColorStop(.34,'rgba(5,8,30,.12)');g.addColorStop(.6,'rgba(5,8,30,0)');g.addColorStop(1,'rgba(5,8,30,.22)');x.fillStyle=g;x.fillRect(0,0,w,h)}
  x.font='900 104px Rubik';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.strokeStyle=kit.half?'#101626':kit.c1;x.fillStyle=kit.tc;
  for(const u of[0,w/2,w]){x.strokeText(k.num,u,h*.56);x.fillText(k.num,u,h*.56)}});

export function makeChibi(id,kit){
 const K=CAST[id],L=H2[id],R=new THREE.Group();
 const skin=std(L.skin,.62),shirt=std('#fff',.8,{map:shirtTex(K,kit)}),sleeve=std(kit.c1,.8),shorts=std(kit.shorts,.85),sock=std(kit.sock,.85),shoe=std(kit.shoe,.35),sole=std('#f4f4f4',.6);
 const size=new THREE.Group();size.scale.setScalar(1.16);R.add(size);const hips=new THREE.Group();hips.position.y=.44;size.add(hips);
 mesh(new THREE.SphereGeometry(.31,22,14),shorts,[0,.0,0],hips).scale.set(1,.68,.86);
 const tor=new THREE.Group();hips.add(tor);
 const prof=[[.30,-.04],[.325,0],[.33,.12],[.345,.26],[.33,.38],[.26,.47],[.12,.52]].map(p=>new THREE.Vector2(...p));
 const tm=mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(18),32,0,PI*2),shirt,null,tor);tm.scale.z=.84;
 const hp=new THREE.Group();hp.position.y=.46;tor.add(hp);
 const head=buildHead2(L);const hs=new THREE.Group();hs.scale.set(HEAD*K.hx[0],HEAD*K.hx[1],HEAD*K.hx[2]);hs.position.y=HEADY-.9;head.position.z=-.03;hs.add(head);hp.add(hs);
 const J={};
 for(const s of[1,-1]){const q=s>0?'L':'R';
  const a=new THREE.Group();a.position.set(s*.33,.36,0);tor.add(a);
  mesh(new THREE.CapsuleGeometry(.105,.1,6,14),sleeve,[0,-.06,0],a);mesh(new THREE.CapsuleGeometry(.075,.2,6,12),K.lady?sleeve:skin,[0,-.22,0],a);
  const h=new THREE.Group();h.position.y=-.4;a.add(h);mesh(new THREE.SphereGeometry(.125,16,12),skin,null,h).scale.set(.9,1,.75);mesh(new THREE.CapsuleGeometry(.042,.07,4,8),skin,[-s*.09,.03,.05],h).rotation.z=-s*.6;
  const l=new THREE.Group();l.position.set(s*.16,-.06,0);hips.add(l);
  mesh(new THREE.CylinderGeometry(.155,.165,.17,18),shorts,[0,-.03,0],l);mesh(new THREE.CapsuleGeometry(.095,.12,6,14),sock,[0,-.17,0],l);
  const f=new THREE.Group();f.position.set(0,-.27,0);l.add(f);
  const b=mesh(new THREE.CapsuleGeometry(.135,.2,8,18),shoe,[0,0,.1],f);b.rotation.x=PI/2;b.scale.set(1,1,.9);const so=mesh(new THREE.CapsuleGeometry(.137,.2,6,18),sole,[0,-.06,.1],f);so.rotation.x=PI/2;so.scale.set(1.02,1.03,.5);
  J['a'+q]=a;J['h'+q]=h;J['l'+q]=l;J['f'+q]=f}
 if(K.lady){// wavy shoulder-length hair, skirt, high heels
  const hm=std('#fff',.45,{vertexColors:true});const base=new THREE.Color(L.hair),pos=[],col=[],ix=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  // each lock leaves the parting, follows the skull, then falls to the shoulder in a soft wave
  const lock=(a,e0,w,drop,flare,wave,ph,lift)=>{const b0=pos.length/3,N=20,M=6,c=base.clone().multiplyScalar(.86+rn()*.34);const P3=k=>{const el=k<.5?lerp(e0,-.12,k/.5):-.12;const f=k<.5?0:(k-.5)/.5;const aa=a*lerp(.86,1,Math.min(1,k*2))+Math.sin(f*wave+ph)*.05*f;const back=Math.cos(aa)<0?.262:.225;
    const sx=.222+lift,sy=.29+lift*.6,sz=back+lift;const ce=Math.cos(el),r=1+f*flare+Math.sin(f*wave+ph)*.07*f-(f>.7?(f-.7)*.55:0);return V(Math.sin(aa)*sx*ce*r,-.015+Math.sin(el)*sy-f*drop,.022+Math.cos(aa)*sz*ce*r)};
   for(let i=0;i<=N;i++){const k=i/N,p=P3(k),d=P3(Math.min(1,k+.02)).sub(P3(Math.max(0,k-.02))).normalize(),o=V(p.x,Math.max(0,p.y)*.8,p.z-.02).normalize(),t=d.clone().cross(o).normalize(),n=t.clone().cross(d);const W=w*(k<.15?.35+k*4.3:k>.72?1-Math.pow((k-.72)/.28,1.6)*.9:1);
    for(let j=0;j<M;j++){const q=j/M*2*PI;pos.push(p.x+t.x*Math.cos(q)*W+n.x*Math.sin(q)*W*.45,p.y+t.y*Math.cos(q)*W+n.y*Math.sin(q)*W*.45,p.z+t.z*Math.cos(q)*W+n.z*Math.sin(q)*W*.45);const m=.9+.22*k+(j%2)*.05;col.push(c.r*m,c.g*m,c.b*m)}}
   for(let i=0;i<N;i++)for(let j=0;j<M;j++){const p=b0+i*M+j,q=b0+i*M+(j+1)%M;ix.push(p,q,q+M,p,q+M,p+M)}};
  for(let L2=0;L2<2;L2++)for(let i=0;i<40;i++){const a=1.22+(2*PI-2.44)*(i+L2*.5)/39.5+(rn()-.5)*.05;lock(a,1.15-rn()*.25,.03+rn()*.008,.27+rn()*.05,.16+L2*.08,4.5+rn()*1.5,rn()*6,.006+L2*.012)}
  for(const s of[1,-1])for(let i=0;i<7;i++)lock(s*(1.08+i*.05),1.1-i*.03,.024,.29+rn()*.03,.24+i*.01,5,s*.6+i*.25,.02);
  const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));hg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));hg.setIndex(ix);hg.computeVertexNormals();mesh(hg,hm,null,head);
  const sk=mesh(new THREE.CylinderGeometry(.31,.35,.3,28,1,true),std(kit.c1,.8,{side:THREE.DoubleSide}),[0,-.08,0],hips);sk.scale.z=.88;
  for(const q of['L','R']){const f=J['f'+q];f.children.forEach(m=>m.visible=false);const toe=mesh(new THREE.CapsuleGeometry(.09,.2,8,16),shoe,[0,-.05,.12],f);toe.rotation.x=PI/2+.28;toe.scale.set(1,1,.7);mesh(new THREE.ConeGeometry(.045,.2,12),shoe,[0,-.03,-.07],f).rotation.x=PI}
 }
 Object.assign(R,{J,hips,tor,hp,hs,head,shirt,sleeve,shorts,sock,torso:tm,cid:id,cast:K,look:L});
 // p: y lift, lean, side, sq squash, h head [x,y,z], aL/aR arm [forward,out], lL/lR leg [forward,out]
 const D={y:0,lean:0,side:0,sq:0,h:[0,0,0],aL:[0,.35],aR:[0,.35],lL:[0,.04],lR:[0,.04],foot:0};
 R.pose=p=>{const d={...D,...p};hips.position.y=.44+d.y;hips.rotation.set(d.lean,0,d.side);hp.rotation.set(...d.h);
  const q=d.sq;hs.scale.set(HEAD*K.hx[0]*(1+q*.35),HEAD*K.hx[1]*(1-q*.5),HEAD*K.hx[2]*(1+q*.35));hs.position.y=(HEADY-.9)*(1-q*.38);
  for(const k of['L','R']){const s=k=='L'?1:-1,a=d['a'+k],l=d['l'+k];J['a'+k].rotation.set(-a[0],0,s*a[1]);J['l'+k].rotation.set(-l[0],0,s*l[1])}
  J.fR.scale.setScalar(1+d.foot*.45)};
 // --- shirts: blue or red by side, or both at once
 const tx={};let cur=kit;const dress=()=>{const n=cur.half?'half':cur.c1;shirt.map=tx[n]||(tx[n]=shirtTex(K,cur));shirt.color.set('#fff');sleeve.color.set(cur.c1);shorts.color.set(cur.shorts);sock.color.set(cur.sock);shirt.needsUpdate=true};tx[kit.half?'half':kit.c1]=shirt.map;
 R.kit=k=>{if(k==cur)return;cur=k;if(R.costume!='army')dress()};
 R.free=()=>{if(R.minis)R.minis.drop();R.removeFromParent();R.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(!m.material.userData.shared)m.material.dispose()}});for(const k in tx)tx[k].dispose();for(const k in head.pics)head.pics[k].dispose()};
 // --- costumes (hidden until used)
 const hat=new THREE.Group();head.add(hat);R.costume=null;
 const front=(x,y)=>head.front(x,y);
 const C={};
 {const g=new THREE.Group();const ol=std('#59643a',.75),dk=std('#39421f',.85);// soldier: helmet, straps, kitbag
  const h=mesh(new THREE.SphereGeometry(.262,30,18,0,PI*2,0,PI*.52),ol,[0,.062,.012],g);h.rotation.x=-.1;h.scale.set(1,1.02,1.1);h.material.side=THREE.DoubleSide;const br=mesh(new THREE.TorusGeometry(.264,.015,8,40),dk,[0,.058,.012],g);br.rotation.x=PI/2-.1;br.scale.set(1,1.1,1);
  mesh(new THREE.TorusGeometry(.232,.009,6,40),dk,[0,-.02,.05],g).scale.set(.98,1.14,1);
  const bag=new THREE.Group();const bb=mesh(new THREE.CapsuleGeometry(.27,.62,8,18),ol,[0,.22,-.52],bag);bb.rotation.z=.25;mesh(new THREE.TorusGeometry(.275,.03,8,24),dk,[-.05,.42,-.52],bag).rotation.x=PI/2;
  hat.add(g);tor.add(bag);C.army={parts:[g,bag],show:v=>{g.visible=bag.visible=v;if(v){shirt.map=null;shirt.color.set('#6b7545');sleeve.color.set('#6b7545');shorts.color.set('#5b6439');sock.color.set('#26221c');shirt.needsUpdate=true}else dress()}}}
 {// eighty years later: long white beard, bushy brows, a cane
  const g=new THREE.Group(),w=std('#f4f2ec',.9),w2=std('#dcd9d0',.9);const c=front(0,-.235);
  const sp=new THREE.SphereGeometry(1,10,10);for(const[n,w0,l0,y0,z0]of[[7,.145,.15,.055,-.012],[5,.1,.17,-.055,.004],[3,.045,.18,-.15,.0]])for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0,l=l0*(1-Math.abs(u)*.28),m=mesh(sp,(i+n)%2?w:w2,[u*w0,c.y-l*.55+y0+Math.abs(u)*.075*(n>5?1:.4),c.z+z0-Math.abs(u)*w0*.55],g);m.scale.set(.046,l*.78,.04);m.rotation.z=u*.3}
  for(const s of[1,-1]){const q=front(s*.052,-.128),m=mesh(new THREE.CapsuleGeometry(.021,.06,4,8),w,[q.x,q.y,q.z+.004],g);m.rotation.z=PI/2+s*.35;const e=front(s*.085,.085),n=mesh(new THREE.CapsuleGeometry(.016,.065,4,8),w,[e.x,e.y,e.z+.006],g);n.rotation.z=PI/2-s*.2}
  const cane=new THREE.Group(),br=std('#6b3f1d',.6);mesh(new THREE.CylinderGeometry(.03,.026,.62,8),br,[0,-.26,.03],cane);const hk=mesh(new THREE.TorusGeometry(.075,.03,8,14,PI),br,[0,.05,-.045],cane);hk.rotation.y=PI/2;cane.rotation.x=.75;
  hat.add(g);J.hR.add(cane);C.old={parts:[g,cane],show:v=>{g.visible=cane.visible=v}}}
 {// exempt from running: a white plastic chair
  const g=new THREE.Group(),w=std('#fbfbf7',.5);mesh(new THREE.BoxGeometry(.78,.07,.7),w,[0,.4,-.02],g);const bk=mesh(new THREE.BoxGeometry(.76,.62,.06),w,[0,.72,-.36],g);bk.rotation.x=-.12;for(const s of[1,-1]){mesh(new THREE.BoxGeometry(.07,.05,.62),w,[s*.42,.66,-.05],g);for(const z of[.28,-.32])mesh(new THREE.CylinderGeometry(.035,.045,z>0?.66:.4,8),w,[s*(z>0?.42:.36),z>0?.33:.2,z],g)}
  size.add(g);C.chair={parts:[g],show:v=>{g.visible=v}}}
 
 R.wear=n=>{if(R.costume==n)return;if(R.costume)C[R.costume].show(false);R.costume=n||null;if(n)C[n].show(true)};
 R.face=f=>head.face(f);R.hair=k=>head.hair(k);
 mergeParts(R,[size,hips,tor,hp,hs,...Object.values(J).filter(n=>n!=J.hL&&n!=J.hR),...Object.values(C).flatMap(c=>c.parts)],[shirt,sleeve,shorts,sock]);
 for(const k in C)C[k].show(false);
 R.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
 R.pose({});return R}

export const P={
 idle(t){const b=Math.sin(t*4.2);return{sq:.02+b*.02,h:[0,Math.sin(t*1.3)*.08,Math.sin(t*2.1)*.04],aL:[Math.sin(t*4.2)*.12,.4],aR:[-Math.sin(t*4.2)*.12,.4]}},
 run(ph,a=1){const s=Math.sin(ph);return{y:Math.abs(Math.cos(ph))*.07*a,lean:.16*a,h:[-.1*a,0,s*.06*a],lL:[s*1.05*a,.04],lR:[-s*1.05*a,.04],aL:[-s*1.0*a,.3],aR:[s*1.0*a,.3]}},
 jump(vy){const u=clamp(vy/9,-1,1);return{sq:-.1*Math.abs(u),lean:-.05,h:[-.16*u,0,0],lL:[.5,.1],lR:[-.35,.1],aL:[.4+u*1.3,.8],aR:[.4+u*1.3,.8]}},
 kick(k,b){const w=k<.22?ss(0,.22,k):0,f=k<.22?0:k<.45?ss(.22,.4,k):1-ss(.6,1,k);return{...b,lean:.05-f*.3+w*.1,h:[.12*f,0,0],lR:[-w*.9+f*1.75,.03],lL:[-.15*f,.05],aL:[w*.7-f*.9,.6],aR:[f*.8,.55],foot:f}},
 cheer(t){const b=Math.abs(Math.sin(t*7));return{y:b*.25,sq:.06*(1-b),h:[-.15,Math.sin(t*5)*.2,Math.sin(t*7)*.1],aL:[2.7+Math.sin(t*14)*.2,.45],aR:[2.7+Math.cos(t*14)*.2,.45],lL:[.3*b,.2],lR:[-.3*b,.2]}},
 stomp(k){return{y:.05+k*.12,lean:-.05-.1*k,h:[.3,0,0],lR:[1.35*k,.1],lL:[-.1,.05],aL:[.3,1.1],aR:[.3,1.1]}},
 dust(t){const s=Math.sin(t*16);return{h:[-.12,.2,.05],aL:[1.15+s*.25,-.35],aR:[1.15-s*.25,-.35]}},
 hips(t){return{h:[-.06,Math.sin(t*2)*.1,Math.sin(t*3)*.05],side:Math.sin(t*3)*.04,aL:[-.15,.75],aR:[-.15,.75]}},
 sad(t){return{sq:.1,lean:.18,h:[.38,Math.sin(t*3)*.18,0],aL:[.1,.08],aR:[.1,.08]}},
 march(ph){const s=Math.sin(ph);return{y:Math.abs(s)*.05,lean:-.06,h:[-.08,0,0],lL:[Math.max(0,s)*1.25,.02],lR:[Math.max(0,-s)*1.25,.02],aL:[-s*1.1,.12],aR:[2.35,.95]}},
 sit(t){return{y:.13,sq:.02+Math.sin(t*3)*.01,lean:-.08,h:[.02,Math.sin(t*1.1)*.12,0],lL:[1.45,.1],lR:[1.45,.1],aL:[.75,-.35],aR:[.75,-.35]}},
 old(ph,t){const s=Math.sin(ph);return{y:-.03+Math.abs(Math.cos(ph))*.02,lean:.42,h:[-.22+Math.sin(t*9)*.03,Math.sin(t*7)*.04,Math.sin(t*5)*.03],lL:[s*.35-.2,.06],lR:[-s*.35-.2,.06],aL:[-.5,.25],aR:[.75+Math.sin(ph)*.12,.18]}},
 talk(t){return{sq:.02,h:[-.05+Math.sin(t*2.1)*.04,Math.sin(t*1.4)*.12,0],aL:[.75+Math.sin(t*3.1)*.22,.3],aR:[.75+Math.sin(t*2.3+1)*.22,.3]}},
 dance(t){const b=Math.sin(t*9.4),q=Math.abs(b);return{y:q*.2,side:b*.13,sq:.07*(1-q),h:[-.08,b*.18,b*.14],aL:[2.5+b*.35,.55],aR:[2.5-b*.35,.55],lL:[Math.max(0,b)*.9,.12],lR:[Math.max(0,-b)*.9,.12]}},
 lie(){return{aL:[.2,.9],aR:[.3,.3],lL:[.25,.1],lR:[-.1,.1]}},
 dizzy(t){return{side:Math.sin(t*5)*.16,h:[.1,0,Math.sin(t*5+.6)*.28],aL:[.1,.5],aR:[.1,.5],sq:.05}},
};
