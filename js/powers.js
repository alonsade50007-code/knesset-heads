// Special powers. Each one is a short filmed scene, then an effect that stays on the pitch for a few seconds.
import * as THREE from 'three';
import {P,KIT} from './chibi.js';
import {mergeParts} from './merge.js';
import {fx} from './audio.js';
import {canvasTex,std,mesh,V,ss,clamp,lerp,back,eo} from './util.js';
const PI=Math.PI,face=(m,d)=>{m.rotation.y=d*1.12};
export const POWERS={
 bibi:{desc:'שרה נכנסת, מעיפה את היריב בבעיטה ומועכת אותו לפנקייק'},
 lib:{desc:'צו גיוס ענק נוחת על היריב, והוא צועד החוצה מהמגרש'},
 ben:{desc:'עובר לצד השני. ואז חוזר. לכמה שניות כל גול, בכל שער, נספר לו'},
 eiz:{desc:'מתחיל לדבר באנגלית, והיריב נרדם באמצע המשפט'},
 fei:{desc:'מקריא את הסכם אוסלו, סעיף אחרי סעיף. עוברות 80 שנה והיריב מזדקן'},
 gvir:{desc:'מזמין ניידת, סוגר את היריב בכלוב, ולא שוכח לצלם סלפי'},
 ash:{desc:'יש לו פטור מריצה. יושב על כיסא, וכל כדור וכל כוח חוזרים ממנו'},
 shalo:{desc:'מתפצל לשישה שלואים קטנים, והם סוחבים את היריב החוצה'}};
export const IDS=Object.keys(POWERS);
// W: {S stage, cam(px,py,pz,tx,ty,tz,ease), big, shake, flash, extra}
const SC={bibi:sara,lib:draft,ben:swap,eiz:english,fei:oslo,gvir:arrest,ash:exempt,shalo:split};
export function scene(id,W,A,Vv){return SC[id](W,A,Vv)}
// every power opens the same way: a close shot, a shout, and the words
const SHOUT=1.15;
function intro(W,on,t,a,ax,d,idle=P.idle(t)){on('in',t,.02,()=>{fx.power();W.big('כוח מיוחד','power')});if(a.cid!='eiz')on('sh0',t,.3,()=>fx.say(a.cid+'_p'));if(t>=SHOUT)return false;const sc=t>.3&&t<1.05;a.position.set(ax,0,0);a.rotation.set(0,d*1.12,0);a.face(sc?{m:1,s:.1,raise:.8,open:1.2}:{s:.8,m:.1});a.pose({...idle,h:[sc?-.2:0,0,Math.sin(t*40)*(sc?.03:0)],aL:[sc?1.9:.2,.55],aR:[sc?1.9:.2,.55]});W.cam(ax+d*3.4,2,4.7,ax,1.65,0,t<.1?1:.1);return true}
const dropBall=(W,x,vx=0)=>Object.assign(W.match.ball,{x:clamp(x,-6,6),y:.9,vx,vy:3});
const once=()=>{const d={};return(k,t,at,f)=>{if(t>=at&&!d[k]){d[k]=1;f()}}};

function sara(W,A,B){const on=once(),d=A.p.dir,a=A.m,b=B.m,s=W.extra.sara,S=W.S;const ax=A.p.x,bx=clamp(B.p.x,-5.6,5.6);let sx=ax-d*5,land=false;s.visible=true;const z=2.5;
 const T={shout:1.15,walk:2.35,look:3.0,kick:3.75,up:4.75,land:5.3,squash:5.95,end:7.6};
 return{dur:T.end,step(t,dt){
  a.position.set(ax,0,0);face(a,d);a.pose(P.idle(t));b.position.set(bx,0,0);face(b,-d);b.scale.setScalar(1);b.pose(P.idle(t+1));
  on(1,t,.02,()=>{fx.power();W.big('כוח מיוחד','power')});on('sh0',t,.3,()=>fx.say('bibi_p'));on('sh1',t,2.2,()=>fx.say('sara_p'));on('sh2',t,6.35,()=>fx.say('sara_e'));
  const sc=t>.3&&t<1.05;a.face(sc?{m:1,s:.1,raise:1,open:1.25}:{m:.15,s:.9,raise:.3,gx:.3});
  let fb={raise:.4,s:-.1};
  if(t<T.shout){a.pose({...P.idle(t),h:[sc?-.22:0,0,Math.sin(t*40)*(sc?.03:0)],aL:[sc?1.9:.2,.55],aR:[sc?1.9:.2,.55]});s.position.set(sx,0,z);s.visible=false;W.cam(ax+d*3.4,2.0,4.6,ax,1.65,0,t<.1?1:.1)}
  else if(t<T.walk){s.visible=true;const k=t-T.shout;sx=ax-d*4.6+d*k*2.1;const ph=k*8.2;s.position.set(sx,0,z);face(s,d);s.pose({...P.run(ph,.72),h:[-.05,0,0],aL:[-Math.sin(ph)*.7,.35],aR:[Math.sin(ph)*.7,.35]});s.face({brow:.75,m:0,s:-.25,open:.85});
   for(let i=0;i<4;i++)on('h'+i,t,T.shout+.12+i*.32,()=>{fx.heel(.6+i*.13);W.shake(.10+i*.04);S.emit(8,sx+d*.2,.06,z,{ring:1,sp:1.8,size:.07,c:['#e9dfc8','#c9bb98'],life:.4,g:2})});
   if(k<.62)W.cam(sx+d*2.6,.5,z+2.6,sx,.45,z,k<.04?1:.25);else W.cam(sx+d*4.1,1.3,z+5.2,sx,1.78,z,k<.68?1:.2)}
  else if(t<T.look){const k=t-T.walk;fb={open:1.45,raise:1,m:.55,s:-.7,gx:.4};b.pose({...P.idle(t*3),h:[0,0,Math.sin(t*38)*.03],aL:[1.2,.35],aR:[1.2,.35]});s.position.set(bx-d*3.6,0,z*.3);W.cam(bx-d*3.0,1.8,5.0,bx,1.6,0,k<.04?1:.1)}
  else if(t<T.kick){const k=(t-T.look)/(T.kick-T.look);sx=lerp(bx-d*4.6,bx-d*1.35,Math.min(1,k*1.25));const kk=clamp((k-.62)/.38);s.position.set(sx,kk>0?.12:0,0);face(s,d);s.pose(kk>0?P.kick(kk*.42,{}):P.run(t*17,1.1));s.face({brow:1,m:.7,s:-.2,teeth:1});fb={open:1.5,raise:1,m:.9,s:-.6};W.cam(bx-d*1.1,2.0,11,bx-d*1.1,1.75,0,k<.05?1:.12)}
  else if(t<T.up){const k=(t-T.kick)/(T.up-T.kick);on('k',t,T.kick,()=>{fx.boom();fx.fly();fx.cheer(.8);W.flash();W.freeze(.13);W.shake(.55);S.emit(40,bx,1.2,.4,{sp:8,size:.15,c:['#fff','#ffd23f','#ff7a2f'],life:.6})});
   const y=.6+eo(k)*17;b.position.set(bx+d*k*2.2,y,-k*5);b.rotation.set(0,b.rotation.y,-d*k*19);fb={X:1,m:1,s:-.5};b.pose({aL:[2.4,1],aR:[2.4,1],lL:[.8,.5],lR:[-.6,.5]});s.pose(P.kick(.42+Math.min(1,k*2)*.5,{}));s.position.set(bx-d*1.35,0,0);
   if(k>.2)W.cam(bx,3+eo(k)*9,13,bx+d*k*2,y*.86,-3,.18);on('tw',t,T.up-.2,()=>{fx.twinkle();S.emit(14,bx+d*2.2,17.4,-5,{sp:3,size:.3,c:['#fff','#fff4b0'],life:.5,g:0})})}
  else if(t<T.land){const k=(t-T.up)/(T.land-T.up);on('f',t,T.up,()=>fx.fall());b.position.set(bx,lerp(13,0.1,k*k),0);b.rotation.set(0,b.rotation.y,d*(1-k)*9+d*PI/2*k);fb={open:1.5,raise:1,m:1,s:-.8};b.pose({aL:[2.6,.9+Math.sin(t*50)*.3],aR:[2.6,.9]});s.position.set(bx-d*2.7,0,.4);face(s,d);s.pose({...P.hips(t),h:[-.35*(1-k),0,0]});s.face({brow:.5,s:.5});W.cam(bx-d*1.2,2.2,11.5,bx-d*1.2,2.1,0,k<.06?1:.1)}
  else if(t<T.squash){const k=(t-T.land)/(T.squash-T.land);on('l',t,T.land,()=>{fx.kick(1.2);W.shake(.3);S.emit(26,bx,.1,0,{ring:1,sp:4,size:.12,c:['#d9cfae','#7fb564'],life:.5})});fb={X:1,m:.5,s:-.8};b.position.set(bx+d*.9,.55,0);b.rotation.set(0,b.rotation.y,d*PI/2);b.pose({aL:[.4,1],aR:[.4,1]});
   const q=clamp((k-.12)/.88);s.position.set(lerp(bx-d*2.7,bx,q),Math.sin(q*PI)*3.1+q*.1,.25);s.pose(P.stomp(Math.min(1,q*2)));s.face({brow:1,m:.9,s:.2,teeth:1});W.cam(bx,2.3,13,bx,2.45,0,.16)}
  else{const k=t-T.squash;on('s',t,T.squash,()=>{fx.squash();fx.heel(1);W.flash();W.freeze(.12);W.shake(.75);fx.cheer(1);S.emit(60,bx,.15,.2,{ring:1,sp:7,size:.17,c:['#fff','#d9cfae','#7fb564','#ffd23f'],life:.7})});
   flatten(b,Math.min(1,k*9));b.position.set(bx,.02,0);b.rotation.set(0,-d*.0,0);fb={X:1,m:.6,s:-.4};b.pose({aL:[0,1.5],aR:[0,1.5],lL:[0,.4],lR:[0,.4]});
   const st=k<.4;s.position.set(bx,st?.22+Math.abs(Math.sin(k*18))*.06:.22,.25);s.rotation.y=lerp(s.rotation.y,.15,.12);s.pose(st?P.stomp(1-k*2.5):P.dust(t));s.face({brow:st?.7:-.1,s:st?.2:1,m:st?.3:.2});W.cam(bx+.4,2.0,k<.5?10:8.4,bx,1.5,0,k<.02?1:.1)}
  b.face(fb)},
  end(){s.visible=false;B.p.x=bx;B.p.stun={k:'flat',t:4.2};b.rotation.z=0;const G=W.match.ball;Object.assign(G,{x:clamp(ax+d*1.7,-6,6),y:.9,vx:0,vy:3});W.exit(s,bx,d)}}}
export function flatten(m,k){m.scale.set(1+k*.42,1-k*.9,1+k*.42)}

const papers={};let paper;function order(name){const t=canvasTex(512,680,(x,w,h)=>{x.fillStyle='#fbf6e6';x.fillRect(0,0,w,h);x.strokeStyle='#8a1f1f';x.lineWidth=12;x.strokeRect(18,18,w-36,h-36);x.fillStyle='#1c1c1c';x.textAlign='center';x.direction='rtl';x.font='900 118px Rubik';x.fillText('צו גיוס',w/2,165);x.font='700 46px Rubik';x.fillText('לכבוד: '+name,w/2,258);x.fillText('להתייצב: עכשיו',w/2,325);x.fillText('להביא: גרביים',w/2,392);x.save();x.translate(w*.5,h*.77);x.rotate(-.2);x.strokeStyle=x.fillStyle='#c8202c';x.lineWidth=11;x.strokeRect(-165,-58,330,116);x.font='900 74px Rubik';x.fillText('סופי!',0,27);x.restore()});return t}
function draft(W,A,B){const on=once(),d=A.p.dir,a=A.m,b=B.m,S=W.S,ax=A.p.x,bx=clamp(B.p.x,-5.2,5.2),gen=b.cid=='eiz';// a former chief of staff already served: he is only pinned under the paper
 paper=draftPaper(b.cast.name,S.scene);paper.visible=false;const T={fall:2.55,kit:3.55,end:gen?4.4:5.5};
 return{dur:T.end,step(t,dt){b.position.set(bx,0,0);face(b,-d);b.scale.setScalar(1);let fb={raise:.4};b.pose(P.idle(t+1));
  if(!intro(W,on,t,a,ax,d)){a.position.set(ax,0,0);face(a,d);a.face({s:.8,m:.1,brow:.3});a.pose({...P.idle(t),aL:[0,.7]});
  if(t<T.fall){const k=(t-SHOUT)/(T.fall-SHOUT);paper.visible=true;on('w',t,SHOUT,()=>fx.fall());paper.position.set(bx+Math.sin(k*9)*.5*(1-k),lerp(13,2.35,k*k),.95);paper.rotation.set(Math.sin(k*11)*.25*(1-k)-.05,Math.sin(k*7)*.6*(1-k),Math.sin(k*8)*.3*(1-k));fb={open:1.45,raise:1,m:.5+.4*k,s:-.5,gy:1};b.pose({...P.idle(t*2),h:[-.42,0,0],aL:[1.4*k,.5],aR:[1.4*k,.5]});b.rotation.y=-d*.5;W.cam(bx+.3,1.4,11.5,bx,2.35,0,k<.04?1:.1)}
  else if(t<T.kit||gen){const k=(t-T.fall)/(T.kit-T.fall);on('b',t,T.fall,()=>{fx.stamp();fx.boom();W.flash();W.freeze(.1);W.shake(.6);fx.cheer(.8);S.emit(46,bx,.3,.5,{ring:1,sp:6,size:.16,c:['#fff','#e7dcb8','#7fb564'],life:.6})});b.rotation.y=-d*.3;
   if(gen){const q=clamp((k-.5)/.4);paper.position.set(bx,lerp(2.3,.42,q*q),lerp(.95,.6,q));paper.rotation.set(lerp(-.05,-PI/2,q*q),0,0);on('g',t,T.fall+.86,()=>{fx.squash();W.shake(.4);S.emit(30,bx,.2,1,{ring:1,sp:5,size:.14,c:['#fff','#e7dcb8'],life:.5})});flatten(b,q);b.pose(P.lie());fb={X:1,m:.4,s:-.4};W.cam(bx,3.0,10.5,bx,1.5,0,.14)}
   else if(k<.42){paper.position.set(bx,2.3,.95);paper.rotation.set(-.05+Math.sin(k*40)*.03,0,0);W.cam(bx,2.2,9.4,bx,2.1,0,.2)}else{on('p',t,T.fall+.42,()=>{paper.visible=false;b.wear('army');fx.paper();fx.pop();S.emit(50,bx,2,.8,{sp:4,size:.2,flat:1,c:['#fbf6e6','#fff','#efe0b8'],life:1,w:2.4,h:3,g:4})});fb={open:1.5,raise:1,m:.12,s:-.7};b.pose({h:[0,0,Math.sin(t*20)*.04],aR:[2.35,.95],aL:[0,.12]});W.cam(bx+.4,1.9,6.6,bx,1.7,0,.14)}}
  else{const k=t-T.kit,mx=bx+B.p.s*k*1.5;b.rotation.y=B.p.s*1.12;b.position.x=mx;b.pose(P.march(k*9));on('m',t,T.kit,()=>{fx.drum();});on('m2',t,T.kit+1,()=>fx.drum());fb={open:1.1,m:Math.abs(Math.sin(k*9))*.5,s:-.5,raise:.6};W.cam(mx+B.p.s*2.6,1.5,8.2,mx,1.5,0,k<.05?1:.12);B.p.x=mx}}
  b.face(fb)},
  end(){paper.visible=false;if(gen){B.p.x=bx;B.p.stun={k:'flat',t:4.4}}else{b.wear('army');B.p.stun={k:'out',w:'army',t:6.2}}B.p.z=0;dropBall(W,ax+d*1.7)}}}

// Bennett: crosses to the other side, in both shirts at once
function swap(W,A,B){const on=once(),d=A.p.dir,a=A.m,b=B.m,S=W.S,ax=A.p.x,bx=clamp(B.p.x,-5,5),to=clamp(bx+d*1.9,-7,7);
 return{dur:5.1,step(t){let fb={raise:.4,s:-.1};b.position.set(bx,0,0);face(b,-d);b.pose(P.idle(t+1));
  if(!intro(W,on,t,a,ax,d)){
  if(t<2.1){const k=(t-SHOUT)/.95;on('sp',t,SHOUT,()=>{fx.spin()});on('hf',t,1.65,()=>{a.kit(KIT.half);fx.pop();W.flash();S.emit(44,ax,1.2,.5,{sp:6,size:.14,c:['#1a4fe0','#e8372c','#fff'],life:.7})});a.rotation.y=d*1.12+eo(k)*PI*8;a.pose({...P.idle(t),aL:[1,1.3],aR:[1,1.3]});a.face({s:.8,m:.3});W.cam(ax+d*.6,1.8,6.6,ax,1.5,0,k<.04?1:.1)}
  else if(t<3.1){const k=(t-2.1);on('j',t,2.1,()=>{fx.fly()});a.position.set(lerp(ax,to,k),Math.sin(k*PI)*4.2,0);a.rotation.set(0,d*1.12,-d*k*PI*2);a.pose(P.jump(k<.5?6:-6));a.face({m:.9,s:1,raise:.6});fb={open:1.45,raise:1,m:.4,s:-.4,gy:1};b.pose({...P.idle(t),h:[-.35,0,0]});W.cam((ax+to)/2,2.6,13.5,(ax+to)/2,2.5,0,k<.05?1:.12)}
  else if(t<4.1){const k=t-3.1;on('l',t,3.1,()=>{fx.kick(1.1);W.shake(.25);S.emit(24,to,.1,0,{ring:1,sp:4,size:.12,c:['#d9cfae','#7fb564'],life:.5})});a.position.set(to,0,0);a.rotation.set(0,-d*.55,0);a.pose({...P.idle(t),aL:[.1,.5],aR:[2.2,.7+Math.sin(t*12)*.25]});a.face({s:1,m:.55,raise:.4});b.rotation.y=k<.35?-d*1.12:d*.9;fb=k<.35?{open:1.3}:{open:1.45,raise:1,m:.5,s:-.6};const cx=(bx+to)/2;W.cam(cx-d*.6,1.8,8.2,cx,1.6,0,k<.04?1:.1)}
  else{on('g',t,4.1,()=>{fx.ready();fx.cheer(.8);S.excite=1;for(const s of[-1,1])S.emit(26,s*7.6,3.7,1.6,{sp:4,size:.16,c:['#ffc91f','#fff'],life:.8})});S.gold(true,t);a.position.set(to,0,0);a.rotation.y=-d*.2;a.pose(P.cheer(t));a.face({m:.9,s:1,raise:.6});b.rotation.y=-d*.2;fb={s:-1,raise:.7,brow:-.5};W.cam(0,3.2,23.5,0,2.7,0,1)}}
  b.face(fb)},
  end(){a.kit(KIT.half);a.rotation.set(0,d*1.12,0);A.p.x=to;A.p.fx={k:'switch',t:9};B.p.x=bx;dropBall(W,0)}}}

// Eisenkot: speaks English until the rival falls asleep
// what he says, and when (seconds into the recording)
const ENG=[['SO...',0],['THE SITUATION',.96],['IS...',2.4],['VERY',3.5],['COMPLEX',4.42],['SITUATION',5.56]],EN0=1.2;
function english(W,A,B){const on=once(),d=A.p.dir,a=A.m,b=B.m,S=W.S,ax0=A.p.x,bx=clamp(B.p.x,-4.6,4.6),ax=bx-d*3.1;
 return{dur:8.25,step(t,dt){let fb={raise:.3};b.position.set(bx,0,0);face(b,-d);b.pose(P.idle(t+1));
  if(!intro(W,on,t,a,ax0,d)){
  a.position.set(ax,0,0);face(a,d);const tk=t>EN0&&t<EN0+6.75;a.pose(tk?P.talk(t*1.3):P.idle(t));a.face(tk?{m:Math.max(0,Math.sin(t*11))*.6,s:.2,raise:.4}:{s:.8,m:.1});
  on('en',t,EN0,()=>fx.say('eiz_p'));ENG.forEach(([w,at],i)=>on('w'+i,t,EN0+at,()=>S.word(w,ax+d*1.5,[3.4,3.15][i%2],.6,{vx:d*1.1,vy:.08,life:1.5,size:w.length>9?1.75:1.5})));
  on('lu',t,5.9,()=>fx.lullaby());
  const k=clamp((t-2.3)/2.1);if(t<4.4){const nod=k>.25?Math.pow(Math.abs(Math.sin(t*2.4)),.6)*k*.55:0;b.pose({...P.idle(t*.6),h:[nod,0,Math.sin(t*1.7)*.12*k],aL:[.05,.15],aR:[.05,.15],sq:.04+k*.05});fb=k<.18?{raise:.6,s:-.1}:k<.4?{s:.2,brow:.35,gy:-.6,gx:.3}:{s:.2,brow:.35,open:0};
   if(t<2.9)W.cam((ax+bx)/2,1.9,9.6,(ax+bx)/2,1.75,0,t<1.2?1:.1);else W.cam(bx-d*2.2,2.1,7.4,bx-d*1.2,2.15,0,t<2.94?1:.08)}
  else{const q=clamp((t-4.4)/.45);const m=q*q;b.rotation.set(0,-d*.35,-d*m*PI/2*.96);b.position.set(bx,m*.62,0);b.pose(P.lie());fb={s:.2,brow:.35,open:0};on('th',t,4.85,()=>{fx.kick(1);W.shake(.35);S.emit(26,bx+d*1.2,.1,.4,{ring:1,sp:4,size:.12,c:['#d9cfae','#7fb564'],life:.5})});for(let i=0;i<3;i++)on('z'+i,t,5.0+i*.35,()=>S.word('Z',bx+d*1.6,1.6,.8,{vx:d*.35,vy:.8,life:1.4,size:1+i*.35,c:'#bfe0ff'}));W.cam(bx-d*.6,2.2,10.4,bx-d*.6,1.7,0,t<4.44?1:.1)}}
  b.face(fb)},
  end(){S.noWords();b.rotation.set(0,-d*1.12,0);A.p.x=clamp(ax,-7,7);B.p.x=bx;B.p.stun={k:'sleep',t:4.6,d};dropBall(W,ax+d*1.6)}}}

// Feiglin: a very thick book, read out loud from the first clause. Days and nights go by
const CL=['סעיף 1','סעיף 2','סעיף 3','סעיף 48','נספח ז׳','סעיף 112','סעיף 317'];
let bookM;function book(sc){if(!bookM){const g=new THREE.Group(),blue=std('#1c3f94'),pg=std('#f6efd9');const T=canvasTex(768,600,(x,w,h)=>{x.fillStyle='#1c3f94';x.fillRect(0,0,w,h);x.strokeStyle='#f2c84b';x.lineWidth=12;x.strokeRect(26,26,w-52,h-52);x.lineWidth=4;x.strokeRect(44,44,w-88,h-88);x.fillStyle='#ffd95e';x.textAlign='center';x.direction='rtl';x.font='900 178px Rubik';x.fillText('הסכם',w/2,222);x.fillText('אוסלו',w/2,390);x.fillStyle='#fff';x.font='700 58px Rubik';x.fillText('1993 · כרך 1 מתוך 47',w/2,506)});
  mesh(new THREE.BoxGeometry(2.5,1.95,.09),[blue,blue,blue,blue,std('#fff',.8,{map:T}),blue],[0,.98,.36],g);mesh(new THREE.BoxGeometry(2.5,1.95,.09),blue,[0,.98,-.36],g);mesh(new THREE.BoxGeometry(2.36,1.8,.66),pg,[.03,.97,0],g);mesh(new THREE.BoxGeometry(.12,1.95,.8),blue,[-1.22,.98,0],g);mergeParts(g,[]);g.visible=false;sc.add(g);bookM=g}return bookM}
function oslo(W,A,B){const on=once(),d=A.p.dir,a=A.m,b=B.m,S=W.S,ax=clamp(A.p.x,-5.6,5.6),near=(B.p.x-ax)*d<3.6,bx=clamp(near?ax+d*3.8:B.p.x,-7,7),bk=book(S.scene),kx=ax+d*.15;
 return{dur:7,step(t,dt){let fb={raise:.3};b.position.set(bx,0,0);face(b,-d);b.pose(P.idle(t+1));S.day=1;
  if(!intro(W,on,t,a,ax,d)){
  a.position.set(ax,0,0);a.rotation.set(0,d*.35,0);const rd=t>2.1&&t<5.7;a.pose({...P.idle(t),h:[.2,Math.sin(t*2.6)*.16,0],aL:[1.25,.25],aR:[1.25,.25]});a.face(rd?{m:Math.max(0,Math.sin(t*13))*.5,s:.2,brow:.35,gy:-.7}:{s:.8,m:.1});
  const q=clamp((t-SHOUT)/.4);bk.visible=true;bk.position.set(kx,t<5.9?lerp(9,0,q*q):-(t-5.9)*2.6,1.25);bk.rotation.set(-.06,0,(1-q)*.3*d);
  on('bk',t,1.55,()=>{fx.stamp();fx.boom();W.shake(.5);S.emit(34,kx,.1,1.4,{ring:1,sp:5,size:.15,c:['#fff','#f6efd9','#7fb564'],life:.6})});
  CL.forEach((w,i)=>{const at=2.35+[0,1.0,2.0,1.35,1.7,2.35,2.7][i];on('w'+i,t,at,()=>{const far=i>2;if(!far)fx.say('fei_'+(i+1));S.word(w,far?bx+(i%2?-1.7:1.7):ax+d*[1.2,1.5,2.6][i],far?3.35:[3.75,2.5,3.1][i],far?-1.4:.5,{vx:far?0:d*1.7,vy:.1,life:1.35,size:far?1.7:1.6,c:'#ffe28a'});fx.paper()})});
  if(t<2.6){fb={open:1.35,raise:1,m:.25,s:-.3};W.cam(kx,1.35,8.6,kx,.98,0,t<1.2?1:.1)}
  else if(t<3.4){fb={open:1.3,raise:.9,m:.15,s:-.3};W.cam((ax+bx)/2,2.2,11.4,(ax+bx)/2,1.95,0,t<2.64?1:.1)}
  else if(t<5.4){const k=(t-3.4)/2;S.day=.42+.58*(.5+.5*Math.cos((t-3.4)*(5+k*13)));for(let i=0;i<12;i++)on('tk'+i,t,3.4+2*Math.pow(i/12,.7),()=>{fx.tock(i);S.emit(4,bx,3.4,.6,{sp:3,size:.2,flat:1,c:['#fff','#fbf3dc'],life:.9,g:5,w:2})});
   b.pose({...P.idle(t),h:[k*.3,0,Math.sin(t*3)*.06],lean:k*.25,aL:[.1,.15],aR:[.1,.15]});fb=k<.35?{s:.2,brow:.35,gy:-.6}:k<.62?{open:0}:{s:-1,raise:.7,brow:-.5,open:.8};on('old',t,4.64,()=>{b.wear('old');fx.pop();S.emit(50,bx,1.9,.8,{sp:3,size:.24,c:['#fff','#e8e6de','#cfccc2'],life:.9,g:-1})});W.cam(bx-d*1.4,2.0,8.4,bx,1.75,0,t<3.44?1:.06)}
  else{const k=t-5.4;on('co',t,5.45,()=>fx.creak());b.pose(P.old(k*5,t));b.position.x=bx-d*k*.35;fb={s:-1,raise:.7,brow:-.5,open:.8};W.cam((ax+bx)/2,2.1,11.5,(ax+bx)/2,1.8,0,k<.04?1:.1)}}
  b.face(fb)},
  end(){S.day=1;S.noWords();bk.visible=false;b.wear('old');A.p.x=ax;B.p.x=bx;B.p.fx={k:'old',t:8};dropBall(W,ax+d*1.7)}}}

// Ben Gvir: a patrol car, a cage, and a selfie with the detainee
let carM;function car(sc){if(!carM){const g=new THREE.Group(),w=std('#f7f8fb'),k=std('#191b22'),gl=std('#2b3b52'),gr=std('#c9ced8');const L=[[-2.05,.42],[-2.1,.95],[-1.95,1.12],[-1.45,1.2],[-1.0,1.78],[.55,1.78],[1.15,1.2],[1.95,1.05],[2.12,.85],[2.12,.42]],sh=new THREE.Shape(L.map(p=>new THREE.Vector2(...p)));
  const bd=new THREE.ExtrudeGeometry(sh,{depth:1.5,bevelEnabled:true,bevelSize:.09,bevelThickness:.12,bevelSegments:3});bd.translate(0,0,-.75);mesh(bd,w,null,g);
  const T=canvasTex(1024,360,(x,W,H)=>{const X=v=>(v+2.2)/4.4*W,Y=v=>H-(v-.35)/1.55*H;x.clearRect(0,0,W,H);x.fillStyle='#2b3b52';x.beginPath();for(const[a,b]of[[-1.32,1.2],[-.93,1.68],[-.28,1.68],[-.28,1.2]])x.lineTo(X(a),Y(b));x.fill();x.beginPath();for(const[a,b]of[[-.16,1.2],[-.16,1.68],[.5,1.68],[.98,1.2]])x.lineTo(X(a),Y(b));x.fill();x.fillStyle='#1546c9';x.fillRect(X(-2.12),Y(1.1),X(2.08)-X(-2.12),Y(.62)-Y(1.1));x.fillStyle='#fff';x.font='900 104px Rubik';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText('משטרה',X(0),Y(.85))});
  const dm=new THREE.MeshLambertMaterial({map:T,transparent:true});for(const s of[1,-1]){const m=mesh(new THREE.PlaneGeometry(4.4,1.55),dm,[0,1.125,s*.885],g);if(s<0)m.rotation.y=PI;for(const x of[-1.25,1.25]){const c=mesh(new THREE.CylinderGeometry(.4,.4,.3,20),k,[x,.4,s*.74],g);c.rotation.x=PI/2;const h=mesh(new THREE.CylinderGeometry(.19,.19,.32,14),gr,[x,.4,s*.745],g);h.rotation.x=PI/2}mesh(new THREE.BoxGeometry(.08,.2,.34),std('#fff3b0'),[2.2,.82,s*.5],g)}
  const ws=mesh(new THREE.PlaneGeometry(1.35,.72),gl,[.93,1.52,0],g);ws.rotation.set(0,PI/2,0);ws.rotation.order='YXZ';ws.rotation.x=-.8;mesh(new THREE.BoxGeometry(.3,.1,1.2),k,[-.2,1.92,0],g);
  const li=[['#ff2a2a',.32],['#2f6bff',-.32]].map(([c,z])=>{const m=mesh(new THREE.BoxGeometry(.34,.24,.52),new THREE.MeshBasicMaterial({color:c}),[-.2,2.06,z],g);m.userData.solo=1;m.userData.c=new THREE.Color(c);return m});mergeParts(g,[]);g.scale.setScalar(1.15);g.visible=false;sc.add(g);carM={g,li}}return carM}
let cageM;export function cage(sc){if(!cageM){const g=new THREE.Group(),s=std('#5b6472'),t=std('#3c434f'),w=1.42,h=3.75,z=1.12;for(const y of[.07,h])for(const q of[1,-1]){mesh(new THREE.BoxGeometry(w*2+.16,.14,.16),t,[0,y,q*z],g);mesh(new THREE.BoxGeometry(.16,.14,z*2),t,[q*w,y,0],g)}const bar=(x,k)=>mesh(new THREE.CylinderGeometry(.045,.045,h,8),s,[x,h/2,k],g);for(let i=0;i<7;i++)for(const q of[1,-1])bar(lerp(-w,w,i/6),q*z);for(let i=1;i<4;i++)for(const q of[1,-1])bar(q*w,lerp(-z,z,i/4));for(let i=0;i<6;i++)mesh(new THREE.BoxGeometry(.07,.07,z*2),s,[lerp(-w,w,i/5),h,0],g);
  mergeParts(g,[]);const T=canvasTex(384,128,(x,W,H)=>{x.fillStyle='#ffd23f';x.fillRect(0,0,W,H);x.strokeStyle='#15161c';x.lineWidth=12;x.strokeRect(8,8,W-16,H-16);x.fillStyle='#15161c';x.font='900 92px Rubik';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText('עצור!',W/2,H/2+6)});mesh(new THREE.PlaneGeometry(1.5,.5),new THREE.MeshLambertMaterial({map:T,side:THREE.DoubleSide}),[0,h+.24,z],g);g.visible=false;sc.add(g);cageM=g}return cageM}
export const cageOff=()=>{if(cageM)cageM.visible=false};
export const caged=(m,t)=>{m.rotation.set(0,Math.sin(t*2.2)*.25,Math.sin(t*26)*(Math.sin(t*1.7)>.2?.03:0));m.pose({...P.idle(t),h:[.05,Math.sin(t*2.2)*.2,0],aL:[1.45,.25],aR:[1.45,.25]});m.face({s:-1,raise:.8,brow:-.5,open:1.1,m:Math.max(0,Math.sin(t*9))*.35})};
function phone(m){if(!m.phone){const g=new THREE.Group();mesh(new THREE.BoxGeometry(.2,.36,.035),std('#15161c'),[0,-.16,.08],g);mesh(new THREE.PlaneGeometry(.17,.31),new THREE.MeshBasicMaterial({color:'#bfe3ff'}),[0,-.16,.06],g).rotation.y=PI;g.visible=false;m.J.hR.add(g);m.phone=g}return m.phone}
function arrest(W,A,B){const on=once(),d=A.p.dir,a=A.m,b=B.m,S=W.S,ax=A.p.x,bx=clamp(B.p.x,-4.8,4.8),c=car(S.scene),cg=cage(S.scene),ph=phone(a),stopX=bx-d*4.1,gx=bx-d*2.75;
 return{dur:6.9,step(t,dt){let fb={raise:.4};b.position.set(bx,0,0);b.scale.setScalar(1);
  const fl=Math.floor(t*9)%2;c.li.forEach((m,i)=>m.material.color.copy(m.userData.c).multiplyScalar(i==fl?1.5:.25));
  if(t<3.3){face(b,-d);b.pose(P.idle(t+1))}
  if(!intro(W,on,t,a,ax,d)){
  on('si',t,1.6,()=>fx.siren(5));on('sf',t,4.2,()=>fx.say('gvir_s'));
  if(t<1.95){a.position.set(ax,0,0);a.rotation.set(0,d*.5,0);on('wh',t,1.2,()=>fx.whistle(2));a.pose({...P.idle(t),h:[-.1,0,0],aR:[.1,.4],aL:[2.5+Math.sin(t*18)*.3,.4]});a.face({m:.7,s:.5,raise:.6});W.cam(ax+d*1.4,1.9,6.4,ax+d*.3,1.7,0,t<1.2?1:.1)}
  else if(t<3.3){const k=clamp((t-1.95)/.85);a.position.set(ax,0,-1.6);a.pose(P.cheer(t));c.g.visible=true;const e=eo(k);c.g.position.set(lerp(stopX-d*15,stopX,e),0,.5);c.g.rotation.set(0,d>0?0:PI,(k<1?-.05:.07*Math.exp(-(t-2.8)*7)*Math.cos((t-2.8)*22))*1);on('sk',t,2.3,()=>fx.skid());if(k>.35&&k<1)S.emit(3,c.g.position.x-d*1.6,.15,.9,{sp:1.2,size:.3,c:['#fff','#e4e4e4','#cfcfcf'],life:.6,g:-1});
   fb=k>.4?{open:1.45,raise:1,m:.9,s:-.6}:{open:1.2,raise:.6};if(k>.5)b.pose({...P.idle(t*3),aL:[2.7,.5],aR:[2.7,.5]});W.cam(bx-d*2.4,2.2,11.2,bx-d*2.2,2,0,t<2?1:.12)}
  else if(t<4.25){const k=clamp((t-3.3)/.3);cg.visible=true;cg.position.set(bx,lerp(11,0,k*k),0);b.rotation.set(0,-d*.4,0);b.pose({...P.idle(t),h:[-.3*(1-k),0,0],aL:[1.4,.4],aR:[1.4,.4]});fb={open:1.45,raise:1,m:1,s:-.7,gy:k<1?1:0};on('cl',t,3.6,()=>{fx.clang();fx.boom();fx.cheer(.8);W.flash();W.freeze(.1);W.shake(.6);S.emit(40,bx,.12,.3,{ring:1,sp:6,size:.15,c:['#fff','#d9cfae','#7fb564'],life:.6})});W.cam(bx-d*.8,2.3,10.6,bx-d*.7,2.35,0,t<3.34?1:.14)}
  else{const k=t-4.25;cg.visible=true;cg.position.set(bx,0,0);b.position.set(bx,0,.1);caged(b,t);fb=null;ph.visible=true;a.position.set(gx+d*.25,0,1.25);a.rotation.set(0,d*.12,0);const sh=k%.62;a.pose({...P.idle(t*.6),h:[-.08,0,-d*.16],side:-d*.05,aR:[1.75,.7],aL:[2.35,.55]});a.face({m:.8,s:1,raise:.7,open:sh<.1?0:1});for(let i=0;i<3;i++)on('ph'+i,t,4.55+i*.62,()=>{fx.shutter();W.flash()});const cx=(gx+bx)/2+d*.1;W.cam(cx-Math.sin(k*2)*.25,2.25,8.1,cx,2.05,0,k<.04?1:.07);if(t>6.1)c.g.visible=false}}
  if(fb)b.face(fb)},
  end(){c.g.visible=false;ph.visible=false;a.rotation.set(0,d*1.12,0);A.p.x=clamp(gx,-7,7);B.p.x=bx;B.p.stun={k:'cage',t:4.6};dropBall(W,gx-d*2.6,-d*1.5)}}}

// Asher: exempt. Sits down, and nothing touches him
let stampM;function stamp(sc){if(!stampM){const g=new THREE.Group(),w=std('#7a3b1c',.5),r=std('#c8202c',.6);mesh(new THREE.BoxGeometry(3.2,.35,1.7),r,[0,.18,0],g);mesh(new THREE.BoxGeometry(3.3,.5,1.8),w,[0,.6,0],g);mesh(new THREE.CylinderGeometry(.28,.4,1.5,16),w,[0,1.55,0],g);mesh(new THREE.SphereGeometry(.55,18,12),w,[0,2.55,0],g);
  const T=canvasTex(512,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle=x.fillStyle='#d41f2c';x.lineWidth=20;x.strokeRect(22,22,w-44,h-44);x.font='900 170px Rubik';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText('פטור',w/2,h/2+8)});const m=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.8),new THREE.MeshBasicMaterial({map:T,transparent:true,depthWrite:false}));
  g.visible=m.visible=false;sc.add(g,m);stampM={g,m}}return stampM}
function exempt(W,A,B){const on=once(),d=A.p.dir,a=A.m,b=B.m,S=W.S,ax=clamp(A.p.x,-5.6,5.6),bx0=B.p.x,near=Math.abs(bx0-ax)<3.4,bx=near?clamp(ax+d*3.4,-7.4,7.4):bx0,q=stamp(S.scene);
 return{dur:4.7,step(t){let fb={raise:.4};b.position.set(t<2.05?bx0:lerp(bx0,bx,eo((t-2.05)*2.5)),0,0);face(b,-d);b.pose(P.idle(t+1));
  if(!intro(W,on,t,a,ax,d)){
  if(t<2.05){const k=(t-SHOUT)/.9;on('f',t,SHOUT,()=>fx.fall());q.g.visible=true;q.g.position.set(ax,lerp(14,3.05,k*k*k),1.9);q.g.rotation.set(.95,0,0);a.position.set(ax,0,0);a.rotation.y=d*.3;a.pose({...P.idle(t),h:[-.3,0,0]});a.face({s:.8,m:.1});W.cam(ax+.3,2.0,10.5,ax,2.5,0,t<1.2?1:.1);fb={open:1.4,raise:1,m:.5}}
  else{const k=t-2.05;on('b',t,2.05,()=>{fx.stamp();fx.boom();W.flash();W.freeze(.1);W.shake(.6);a.wear('chair');q.m.visible=true;S.emit(44,ax,1.2,1.6,{sp:6,size:.15,c:['#d41f2c','#fff','#ffc91f'],life:.7})});
   q.g.position.y=3.05+eo(clamp((k-.25)/.8))*13;q.m.position.set(ax,3.75,.6);q.m.rotation.z=.12;q.m.scale.setScalar(k<.18?1.25-k*1.4:1);q.m.material.opacity=clamp((2.3-k)*3);
   a.position.set(ax,0,0);a.rotation.set(0,d*.45,0);a.pose(P.sit(t));a.face({s:.8,m:.12});if(k>1.1){on('sh',t,3.15,()=>{fx.shield();S.pg=1});S.dome(true,ax,0,t,.016)}
   if(k>1.35&&k<2.4){const z=(k-1.35)/1.05,hit=z<.42;on('bk',t,3.45,()=>fx.kick(1));on('bh',t,3.45+.44,()=>{fx.shield();S.pg=1});W.prop(hit?lerp(bx-d*1.2,ax+d*2,z/.42):lerp(ax+d*2,bx+d*2.5,(z-.42)/.58),hit?1.4+Math.sin(z*7)*.4:1.6+(z-.42)*4);b.pose(z<.2?P.kick(.4+z,{}):P.idle(t));fb=hit?{m:.5,brow:.5,teeth:1}:{open:1.45,raise:1,m:.8,s:-.6}}
   const cx=k<1.2?ax:(ax+bx)/2;W.cam(cx,2.3,k<1.2?10.2:12.4,cx,k<1.2?2.45:2.2,0,k<.03?1:.1)}}
  b.face(fb)},
  end(){q.g.visible=q.m.visible=false;W.prop(null);a.wear('chair');A.p.x=ax;B.p.x=clamp(bx,-7.4,7.4);A.p.fx={k:'immune',t:8.5};dropBall(W,ax+d*2.6)}}}

// Shalev: splits. One became six
function minis(a,sc){if(a.minis)return a.minis;const keepG=[];const src=[];a.traverse(o=>src.push(o));
 const thinG=m=>{const g=m.geometry,n=g.index?g.index.count:0;const o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.morphAttributes=g.morphAttributes;o.morphTargetsRelative=g.morphTargetsRelative;
  if(m.material.map&&g.morphAttributes.position){/* the head is a regular grid: keep about every third line */const n1=g.index.getX(5),NU=n1-1,NV=g.attributes.position.count/n1-1,ax=(N,k)=>Array.from({length:k+1},(_,i)=>Math.round(i*N/k)),X=ax(NU,36),Y=ax(NV,40),I=[],v=(i,j)=>Y[j]*n1+X[i];for(let j=0;j<40;j++)for(let i=0;i<36;i++){const a=v(i,j),b=v(i+1,j),c=v(i,j+1),d=v(i+1,j+1);I.push(a,b,d,a,d,c)}o.setIndex(I)}
  else{o.setIndex(g.index);if(g.drawRange.count<1e9||n>30000)o.setDrawRange(0,Math.floor(Math.min(n,g.drawRange.count)*.14/3)*3)}keepG.push(o);return o};
 const small=new Map(),L=[];for(let i=0;i<6;i++){const c=a.clone(true),dst=[];c.traverse(o=>dst.push(o));const at=o=>dst[src.indexOf(o)];const J={};for(const k in a.J)J[k]=at(a.J[k]);const hips=at(a.hips),hp=at(a.hp),del=[];c.position.set(0,0,0);c.traverse(o=>{if(o!=c&&!o.visible)del.push(o);if(o.isMesh){const g=o.geometry;if(!small.has(g))small.set(g,thinG(o));o.geometry=small.get(g);o.frustumCulled=false}});for(const o of del)o.removeFromParent();
  c.go=(p,s=.44)=>{hips.position.y=.44+(p.y||0);hips.rotation.set(p.lean||0,0,p.side||0);hp.rotation.set(...(p.h||[0,0,0]));for(const k of['L','R']){const q=k=='L'?1:-1,u=p['a'+k]||[0,.35],l=p['l'+k]||[0,.04];J['a'+k].rotation.set(-u[0],0,q*u[1]);J['l'+k].rotation.set(-l[0],0,q*l[1])}c.scale.setScalar(s)};c.visible=false;sc.add(c);L.push(c)}
 L.drop=()=>{for(const c of L)c.removeFromParent();for(const g of keepG)g.dispose()};a.minis=L;return L}
function split(W,A,B){const on=once(),d=A.p.dir,a=A.m,b=B.m,S=W.S,ax=clamp(A.p.x,-6,6),near=(B.p.x-ax)*d<4,bx=clamp(near?ax+d*4.4:B.p.x,-7,7),M=minis(a,S.scene),off=[[-1.5,.5],[-.9,-.5],[-.3,.7],[.3,-.45],[.9,.6],[1.5,-.3]],out=d*13;
 const row=i=>[ax+off[i][0]*1.15,off[i][1]*1.1+.3];
 return{dur:7.1,step(t,dt){let fb={raise:.3};b.position.set(bx,0,0);b.scale.setScalar(1);face(b,-d);b.pose(P.idle(t+1));
  if(!intro(W,on,t,a,ax,d)){
  if(t<2.05){const k=(t-SHOUT)/.9;on('sp',t,SHOUT,()=>fx.spin());a.position.set(ax+Math.sin(t*70)*.07*k,0,0);a.rotation.set(0,d*.3,Math.sin(t*52)*.07*k);a.pose({...P.idle(t),sq:Math.sin(t*46)*.16*k,h:[-.1,Math.sin(t*60)*.25*k,Math.sin(t*44)*.2*k],aL:[.4,1.2*k+.3],aR:[.4,1.2*k+.3]});a.scale.set(1+k*.16+Math.sin(t*38)*.05*k,1-k*.08,1+k*.1);a.face({open:1.35,raise:1,m:.5*k,teeth:1,s:-.2});W.cam(ax+d*.5,1.9,6.4,ax,1.65,0,t<1.2?1:.1)}
  else if(t<6.35){a.visible=false;on('pop',t,2.05,()=>{fx.pop();fx.boom();W.flash();W.shake(.45);W.freeze(.07);S.emit(60,ax,1.5,.5,{sp:7,size:.17,c:['#fff','#1a4fe0','#ffc91f'],life:.7})});for(let i=0;i<6;i++)on('l'+i,t,2.45+i*.05,()=>fx.jump());
   const load=bx-0,ph=t*17;M.forEach((m,i)=>{m.visible=true;const[rx,rz]=row(i);
    if(t<2.6){const k=clamp((t-2.05)/(.38+i*.03));m.position.set(lerp(ax,rx,k),Math.sin(k*PI)*(1.5+i%3*.6),lerp(0,rz,k));m.rotation.set(0,d*(k<1?k*7:.25),0);m.go(k<1?P.jump(5):P.idle(t*1.4+i),lerp(.2,.44,Math.min(1,k*2)))}
    else if(t<3.25){const k=t-2.6,tn=clamp((k-.18-i*.03)*7);m.position.set(rx,k>.25?Math.abs(Math.sin(k*16+i))*.12:0,rz);m.rotation.set(0,d*lerp(.1,1.25,tn),0);m.go(P.idle(t*1.4+i))}
    else if(t<4.05){const k=ss(3.25,4.05,t);m.position.set(lerp(rx,bx+off[i][0]*.78,k),Math.abs(Math.sin(ph+i))*.1,lerp(rz,off[i][1]*.9,k));m.rotation.set(0,d*1.3,0);m.go(P.run(ph+i*1.3,1.1))}
    else{const k=t-4.05,x=bx+d*(k<.35?0:(k-.35)*7.4);m.position.set(x+off[i][0]*.78,Math.abs(Math.sin(ph+i))*.09,off[i][1]*.75);m.rotation.set(0,d*1.3,0);m.go({...P.run(k<.3?t*4+i:ph+i*1.3,k<.3?.2:1),aL:[2.9,.25],aR:[2.9,.25]})}});
   if(t<2.6)W.cam(ax+d*.3,1.6,8,ax,1.15,0,t<2.09?1:.12);
   else if(t<3.25){fb={open:1.35,raise:1,m:.12,s:-.3};W.cam(ax+d*.4,1.1,6.4,ax+d*.2,.55,0,t<2.64?1:.05)}
   else if(t<4.05){on('ru',t,3.25,()=>fx.drum());const k=(t-3.25)/.8;fb={open:1.5,raise:1,m:.4+k*.5,s:-.6};b.pose({...P.idle(t*3),aL:[1.6,.6],aR:[1.6,.6],h:[.15,0,Math.sin(t*36)*.04]});W.cam(lerp((ax+bx)/2,bx-d*1.6,k),1.9,10.8,lerp((ax+bx)/2,bx-d*1.4,k),1.7,0,t<3.29?1:.14)}
   else{const k=t-4.05,up=back(clamp(k/.35)),x=bx+d*(k<.35?0:(k-.35)*7.4);on('up',t,4.05,()=>{fx.pop();fx.cheer(1);W.shake(.3);S.emit(24,bx,.1,.4,{ring:1,sp:5,size:.14,c:['#fff','#d9cfae','#7fb564'],life:.5})});on('dr',t,4.6,()=>fx.drum());b.position.set(x,up*1.72+Math.sin(t*15)*.09,0);b.rotation.set(0,-d*.25,-d*up*PI/2*.98);b.pose({aL:[2.4+Math.sin(t*20)*.5,.8],aR:[2.4-Math.sin(t*20)*.5,.8],lL:[Math.sin(t*22)*.8,.2],lR:[-Math.sin(t*22)*.8,.2]});fb={open:1.5,raise:1,m:1,s:-.7};const f=clamp(Math.abs(x),0,7.5)*Math.sign(x);W.cam(lerp(bx,f,.8)-d*.4,2.1,11.4,lerp(bx,f,.9),1.9,0,t<4.09?1:.12);on('by',t,5.75,()=>{fx.fall()})}
  }else{const k=t-6.35;on('one',t,6.35,()=>{fx.pop();W.flash();S.emit(40,ax,1.4,.5,{sp:5,size:.16,c:['#fff','#1a4fe0','#ffc91f'],life:.6})});for(const m of M)m.visible=false;a.visible=true;a.scale.setScalar(1);a.position.set(ax,0,0);a.rotation.set(0,d*.3,0);a.pose(P.dust(t));a.face({s:1,m:.45,raise:.5});b.visible=false;b.position.x=out;W.cam(ax+d*.3,1.9,6.6,ax,1.65,0,k<.04?1:.08)}}
  b.face(fb)},
  end(){for(const m of M)m.visible=false;a.visible=b.visible=true;a.scale.setScalar(1);a.rotation.set(0,d*1.12,0);b.rotation.set(0,0,0);A.p.x=ax;B.p.x=B.p.s*11.6;B.p.stun={k:'out',w:null,t:5};B.p.z=-1;dropBall(W,ax+d*1.7)}}}

// built while loading, so nothing has to be prepared in the middle of a match
export function draftPaper(name,scene){if(!papers[name]){const g=new THREE.Group(),e=std('#e8e0c8');mesh(new THREE.BoxGeometry(3.3,4.4,.09),[e,e,e,e,std('#fff',.8,{map:order(name)}),e],[0,0,0],g);g.visible=false;scene.add(g);papers[name]=g}return papers[name]}

// everything two fighters may need, built behind the "versus" screen
export function props(a,b,S){const sc=S.scene,l=[],ids=[a.cid,b.cid];if(ids.includes('lib'))l.push(draftPaper((a.cid=='lib'?b:a).cast.name,sc));if(ids.includes('fei')){l.push(book(sc));for(const w of CL)S.wordTex(w,'#ffe28a')}if(ids.includes('ash')){const s=stamp(sc);l.push(s.g,s.m)}if(ids.includes('shalo'))l.push(...minis(a.cid=='shalo'?a:b,sc));if(ids.includes('gvir'))l.push(car(sc).g,cage(sc),phone(a.cid=='gvir'?a:b));if(ids.includes('eiz'))for(const w of[...ENG,'Z'])S.wordTex(w,w=='Z'?'#bfe0ff':'#fff');return l}
