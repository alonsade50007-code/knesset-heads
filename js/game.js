// Match rules and physics. No drawing here, so it can also be run fast in tests.
import {F} from './stage.js';
import {clamp} from './util.js';
export const BR=.38;
export const LEVELS={easy:{name:'קל',think:.32,spd:.62,jump:.3,kick:.34,err:1.1,pow:4,fill:.7,wait:2},mid:{name:'רגיל',think:.13,spd:.9,jump:.72,kick:.8,err:.4,pow:1.8,fill:1,wait:1.4},hard:{name:'קשה',think:.06,spd:1.04,jump:.95,kick:.97,err:.12,pow:.6,fill:1.2,wait:.8}};
// a level in between: 0 easy, 1 normal, 2 hard
export function levelAt(k){const L=[LEVELS.easy,LEVELS.mid,LEVELS.hard],i=Math.min(1,Math.floor(clamp(k,0,2))),f=clamp(k,0,2)-i,o={};for(const q in L[0])o[q]=q=='name'?'':L[i][q]+(L[i+1][q]-L[i][q])*f;return o}
const G=26,JV=11.2,SPD=6.4;
export class Match{
 constructor(a,b,level,ev,o={}){this.ev=(...q)=>{if(!this.mute)ev(...q)};
  // two: both players are people. guest: a copy that only predicts, the friend's device decides. mod: the twist of a daily challenge
  this.two=!!o.two;this.guest=!!o.guest;const m=this.mod={bg:15.5,b:.74,fill:1,acc:70,time:60,start:null,first:false,...o.mod};this.level=typeof level=='string'?LEVELS[level]:levelAt(level);this.time=m.time;this.score=m.start?[...m.start]:[0,0];this.golden=false;this.over=false;this.state='ready';this.st=0;this.last=0;
  this.p=[a,b].map((id,i)=>({id,i,s:i?1:-1,dir:i?-1:1,x:0,y:0,vx:0,vy:0,ground:true,kick:0,kcd:0,khit:false,power:0,run:0,ct:9,ks:0,stun:null,fx:null,in:{l:0,r:0,j:0,k:0,p:0},jb:0,kb:0,hx:0,sq:0}));
  this.ball={x:0,y:5,vx:0,vy:0,rot:0,hot:0};this.ai={t:0,mv:0,noise:0,pw:0};this.stuck=0;this.reset(0)}
 reset(to){const[a,b]=this.p;a.x=-4.2;b.x=4.2;for(const p of this.p){p.y=0;p.vx=p.vy=0;p.kick=0;p.ground=true;p.stun=null;p.fx=null;p.dir=-p.s;p.z=0}Object.assign(this.ball,{x:to*1.1,y:5.2,vx:to*.8,vy:1,hot:0});this.state='ready';this.st=0;this.stuck=0;this.ev('reset')}
 // one fixed step
 step(dt){this.st+=dt;if(this.guest)return this.predict(dt);const B=this.ball;B.px=B.x;B.py=B.y;for(const p of this.p){p.px=p.x;p.py=p.y}
  if(this.state=='ready'){if(this.st>1.0){this.state='play';this.st=0;this.ev('whistle')}this.players(dt,true);return}
  if(this.state=='goal'){this.players(dt,true);this.moveBall(dt,false);if(this.st>2.3){if(this.golden||this.time<=0||this.mod.first)this.finish();else this.reset(-this.last)}return}
  if(this.state=='over'){this.players(dt,true);this.moveBall(dt,false);return}
  const was=this.time;if(!this.golden){this.time=Math.max(0,this.time-dt);if(this.time<10&&Math.ceil(was)!=Math.ceil(this.time)&&this.time>0)this.ev('tick')}
  for(const p of this.p){const q=p.power;p.power=Math.min(1,p.power+dt/31*this.mod.fill*(p.i&&!this.two?this.level.fill:1));if(q<1&&p.power>=1)this.ev('ready',p)}
  this.think(dt);this.players(dt,false);this.moveBall(dt,true);
  if(this.state=='play'&&this.time<=0&&!this.golden){if(this.score[0]==this.score[1]){this.golden=true;this.ev('golden');this.reset(0)}else this.finish()}}
 predict(dt){const B=this.ball,f=this.state!='play';B.px=B.x;B.py=B.y;for(const p of this.p){p.px=p.x;p.py=p.y}if(!f)this.time=Math.max(0,this.time-dt);this.players(dt,f);if(this.state!='ready')this.moveBall(dt,!f)}
 // the whole match as a short list of numbers, to send to a friend, and back
 save(){const n=v=>Math.round(v*1e3)/1e3,B=this.ball;return{t:n(this.time),sc:this.score,g:+this.golden,o:+this.over,s:this.state,st:n(this.st),la:this.last,b:[B.x,B.y,B.vx,B.vy,B.rot,B.hot].map(n),p:this.p.map(p=>[[p.x,p.y,p.vx,p.vy,p.kick,p.kcd,p.power,p.run,p.dir,p.z||0,p.jb,p.kb,p.hx,p.ct,p.ks,+p.ground,+p.khit,+!!p.khit2].map(n),p.stun?[p.stun.k,n(p.stun.t),p.stun.w||'',p.stun.d||0,+!!p.stun.back]:0,p.fx?[p.fx.k,n(p.fx.t)]:0,[p.in.l,p.in.r,p.in.j]])}}
 load(s){const N=v=>{v=+v;return Number.isFinite(v)?v:0},ok=(v,l)=>l.includes(v)?v:l[0],B=this.ball;this.time=N(s.t);this.score=[N(s.sc[0]),N(s.sc[1])];this.golden=!!s.g;this.over=!!s.o;this.state=ok(s.s,['play','ready','goal','over']);this.st=N(s.st);this.last=N(s.la);
  [B.x,B.y,B.vx,B.vy,B.rot,B.hot]=s.b.map(N);s.p.forEach((q,i)=>{const p=this.p[i];if(!p)return;let a,b,c;[p.x,p.y,p.vx,p.vy,p.kick,p.kcd,p.power,p.run,p.dir,p.z,p.jb,p.kb,p.hx,p.ct,p.ks,a,b,c]=q[0].map(N);p.ground=!!a;p.khit=!!b;p.khit2=!!c;
   p.stun=q[1]?{k:ok(q[1][0],['flat','sleep','cage','out']),t:N(q[1][1]),w:q[1][2]=='army'?'army':null,d:N(q[1][3]),back:!!q[1][4]}:null;p.fx=q[2]?{k:ok(q[2][0],['old','switch','immune']),t:N(q[2][1])}:null;if(!i)[p.in.l,p.in.r,p.in.j]=q[3].map(v=>+!!v)})}
 finish(){for(const p of this.p){p.fx=null;p.dir=-p.s;if(p.stun){if(p.stun.k=='out')p.x=p.s*5;p.z=0;p.stun=null}}this.state='over';this.over=true;this.ev('over')}
 players(dt,frozen){const[a,b]=this.p;
  for(const p of this.p){const I=p.in,free=!frozen&&!p.stun,fk=p.fx&&p.fx.k;if(p.fx&&!frozen&&(p.fx.t-=dt)<=0){this.ev('fxend',p,p.fx.k);p.fx=null;p.dir=-p.s}
   if(p.stun){const s=p.stun;s.t-=dt;
    if(s.k=='flat'){p.vx=0;if(s.t<=0){p.stun=null;p.vy=6;p.ground=false;this.ev('pop',p)}}
    else if(s.k=='sleep'||s.k=='cage'){p.vx=0;if(s.t<=0){p.stun=null;p.vy=5;p.ground=false;p.x=clamp(p.x,-7,7);this.ev('pop',p)}}
    else if(s.k=='out'){const out=p.s*11.6;if(s.t>1.5){p.z=Math.max(-2.3,p.z-dt*2.2);p.x+=clamp(out-p.x,-1,1)*3.4*dt;p.vx=p.s*3.4;s.back=false}else{if(!s.back){s.back=true;this.ev('back',p)}const tx=p.s*5.4;p.vx=clamp((tx-p.x)*8,-9,9);p.x+=p.vx*dt;if(Math.abs(p.x)<8.2)p.z=Math.min(0,p.z+dt*3.2);if(s.t<=0){p.z=0;p.stun=null}}p.run+=dt*9;p.y=0;p.vy=0;continue}}
   if(I.p&&free&&p.power>=1&&!this.guest){const o=this.p[1-p.i];I.p=0;if(o.fx&&o.fx.k=='immune'){p.power=.45;this.ev('blocked',p,o)}else{p.power=0;this.ev('power',p);return}}I.p=0;
   const want=free?((I.r?1:0)-(I.l?1:0))*SPD*(p.i&&!this.two?this.level.spd:1)*(fk=='old'?.36:fk=='immune'?1.15:1):0;if(fk=='switch'&&want&&p.kick<=0)p.dir=Math.sign(want);p.vx+=clamp(want-p.vx,-this.mod.acc*dt,this.mod.acc*dt)*(p.ground?1:.75);
   p.jb=I.j?.12:Math.max(0,p.jb-dt);p.kb=I.k?.12:Math.max(0,p.kb-dt);I.k=0;
   if(free&&p.jb>0&&p.ground){p.vy=JV*(fk=='old'?.45:1);p.ground=false;p.jb=0;this.ev('jump',p)}
   if(free&&p.kb>0&&p.kcd<=0){p.kick=.26;p.kcd=.34;p.khit=false;p.ct=9;p.kb=0;this.ev('swing',p)}
   p.kick=Math.max(0,p.kick-dt);p.kcd=Math.max(0,p.kcd-dt);p.vy-=G*dt*(p.vy<0?1.15:1);p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y<=0){if(!p.ground&&p.vy<-5)this.ev('land',p);p.y=0;p.vy=0;p.ground=true}
   const lim=F.wall-.75;p.x=clamp(p.x,-lim,lim);p.run+=Math.abs(p.vx)*dt*2.1;p.hx=Math.max(0,p.hx-dt*4)}
  // bodies push each other
  const solid=p=>!p.stun;if(solid(a)&&solid(b)){const dx=b.x-a.x,dy=Math.abs(b.y-a.y),m=1.54;if(Math.abs(dx)<m&&dy<2.4){const o=(m-Math.abs(dx))/2*(dx>=0?1:-1),ia=a.fx&&a.fx.k=='immune'?0:1,ib=b.fx&&b.fx.k=='immune'?0:1;a.x-=o*(ib?ia:2);b.x+=o*(ia?ib:2);if(dy<1.7&&a.vx*b.vx<0){const v=(a.vx+b.vx)/2;a.vx=b.vx=v}}}
  // a kick also shoves the rival
  for(const p of this.p){const o=this.p[1-p.i];if(p.kick>.1&&!p.khit2&&solid(o)&&!p.stun&&!(o.fx&&o.fx.k=='immune')){const dx=(o.x-p.x)*p.dir;if(dx>0&&dx<1.95&&Math.abs(o.y-p.y)<1.3){p.khit2=true;o.vx+=p.dir*8.5;if(o.ground){o.vy=3.6;o.ground=false}o.hx=1;this.ev('hit',o)}}if(p.kick<=0)p.khit2=false}}
 moveBall(dt,live){const B=this.ball;B.vy-=this.mod.bg*dt;const sp=Math.hypot(B.vx,B.vy),mx=B.hot>0?26:20.5;if(sp>mx){B.vx*=mx/sp;B.vy*=mx/sp}B.hot=Math.max(0,B.hot-dt);B.vx*=1-.12*dt;B.x+=B.vx*dt;B.y+=B.vy*dt;B.rot-=B.vx*dt/BR;
  if(B.y<BR){B.y=BR;if(B.vy<-1.2){this.ev('bounce',-B.vy);B.vy*=-this.mod.b}else B.vy=0;B.vx*=1-1.1*dt-.02}
  if(B.y>F.roof){B.y=F.roof;B.vy=-Math.abs(B.vy)*.6}
  const W=F.wall-BR;if(Math.abs(B.x)>W){const s=Math.sign(B.x);if(this.state=='goal'){B.x=s*W;B.vx*=-.15}else{B.x=s*W;B.vx=-s*Math.max(2.5,Math.abs(B.vx)*.7);this.ev('bounce',4)}}
  // crossbar and goal roof
  for(const s of[-1,1]){const px=s*F.half,H=F.goalH;const cx=s>0?clamp(B.x,px,s*F.wall):clamp(B.x,s*F.wall,px),dx=B.x-cx,dy=B.y-H,d=Math.hypot(dx,dy),R=BR+.09;if(d<R&&d>1e-5){const nx=dx/d,ny=dy/d,v=B.vx*nx+B.vy*ny;B.x=cx+nx*R;B.y=H+ny*R;if(v<0){B.vx-=1.68*v*nx;B.vy-=1.68*v*ny;if(v<-2)this.ev('post',s)}if(ny>.6)B.vx-=s*14*dt+s*.06}}
  let touch=0;
  for(const p of this.p){if(p.stun)continue;
   if(p.fx&&p.fx.k=='immune'){const dx=B.x-p.x,dy=B.y-(p.y+1.35),d=Math.hypot(dx,dy)||.01,m=1.72+BR;if(d<m){const nx=dx/d,ny=dy/d,rv=(B.vx-p.vx)*nx+(B.vy-p.vy)*ny;B.x=p.x+nx*m;B.y=Math.max(BR,p.y+1.35+ny*m);if(rv<0){B.vx-=2*rv*nx;B.vy-=2*rv*ny}B.vx=p.dir*Math.max(9.5,Math.abs(B.vx));B.vy=Math.max(B.vy,3.5);if(this.st-(p.pg||-1)>.12)this.ev('shield',p);p.pg=this.st}continue}
   for(const[ox,oy,R,e]of[[0,1.88,.94,.72],[0,.72,.58,.45]]){const cx=p.x+ox,cy=p.y+oy,dx=B.x-cx,dy=B.y-cy,d=Math.hypot(dx,dy)||.01,m=R+BR;if(d<m){const nx=dx/d,ny=dy/d,rv=(B.vx-p.vx)*nx+(B.vy-p.vy)*ny;B.x=cx+nx*m;B.y=cy+ny*m;touch++;if(rv<0){const j=-(1+e)*rv;B.vx+=j*nx;B.vy+=j*ny;if(R>.7){B.vx+=p.dir*1.3;if(p.vy>2)B.vy+=1.4;if(rv<-3)this.ev('head',p)}}if(B.y<BR){B.y=BR;B.x=cx+Math.sign(dx||p.dir)*m;}}}
   // foot
   const fk=p.fx&&p.fx.k;
   if(p.kick>.05&&!p.khit&&live&&!p.stun){const fx=p.x+p.dir*.98,fy=p.y+.55,dx=B.x-fx,dy=B.y-fy;if(Math.hypot(dx,dy*.85)<.8+BR){p.khit=true;const hi=clamp((B.y-p.y-.2)/1.3),run=clamp(p.vx*p.dir/SPD,-.4,1),air=!p.ground&&p.y>.35;
     // how clean the strike is: ball near the middle of the foot, running into it, or caught in the air
     const c=p.ks=clamp(.12+.42*clamp(1-Math.hypot(dx,dy*.85)/1.05)+.3*Math.max(0,run)+(air?.34:0));
     B.vx=p.dir*(11.2+c*7.4+run*1.6)*(fk=='old'?.6:1);B.vy=(4.7+hi*2.2)*(1-c*.22)+(p.in.j&&!air?3.4:0)+Math.max(0,p.vy)*.2;p.ct=1-(p.kcd-.02)/.32;if(p.ground)p.vx*=.45;p.power=Math.min(1,p.power+.015+.02*c);this.ev('kick',p)}}}
  if(Math.abs(B.x)>W)B.x=Math.sign(B.x)*W;if(B.y<BR)B.y=BR;
  // squeezed between two heads, or simply forgotten somewhere: pop it free
  if(touch>1){B.vy=Math.max(B.vy,8.5);B.vx+=this.guest?0:(Math.random()-.5)*3}
  this.stuck=Math.hypot(B.vx,B.vy)<.7&&live?this.stuck+dt:0;if(this.stuck>2.2){this.stuck=0;B.vy=8;B.vx=-Math.sign(B.x||1)*3}
  if(live&&!this.guest&&Math.abs(B.x)>F.half+BR*.75&&B.y<F.goalH-.05){const side=Math.sign(B.x),sw=this.p.find(p=>p.fx&&p.fx.k=='switch'),sc=sw?sw.i:side>0?0:1;this.score[sc]++;this.last=sc?1:-1;const lo=this.p[1-sc];lo.power=Math.min(1,lo.power+.15);this.state='goal';this.st=0;B.vx*=.35;this.ev('goal',this.p[sc],side)}}
 // computer player
 think(dt){for(const p of this.p){if((p.i==0||this.two)&&!this.auto)continue;const L=this.level,A=p.ai||(p.ai={t:0,n:0,pw:0}),B=this.ball,I=p.in,o=this.p[1-p.i];if(p.stun)continue;
   A.t-=dt;if(p.power>=1){A.pw+=dt;const good=!o.stun&&!o.fx&&(this.state=='play');if(good&&A.pw>L.pow){I.p=1;A.pw=0}}else A.pw=0;
   if(this.st<L.wait&&p.i){I.l=I.r=I.j=0;continue}if(A.t>0)continue;A.t=L.think*(.7+Math.random()*.6);if(Math.random()<.2)A.n=(Math.random()-.5)*2*L.err;
   if(p.fx&&p.fx.k=='switch'&&p.kick<=0)p.dir=Math.sign(B.x+B.vx*.2)||p.dir;const tt=.32,bx=B.x+B.vx*tt,s=-p.dir,rel=(bx-p.x)*p.dir,near=Math.abs(B.x-p.x);let tx;
   const mine=bx*s>-1.2||o.stun||(o.fx&&o.fx.k=='old')||p.fx;
   if(rel<.15&&B.y<3)tx=bx+s*1.9;               // ball got behind: run back around it
   else if(mine)tx=bx+s*(.95+A.n);else tx=s*(3.4+A.n)+bx*.25;
   if(B.y>4.4&&mine)tx=bx+s*(.55+A.n);tx=clamp(tx,-8.3,8.3);
   const d=tx-p.x;I.l=d<-.22?1:0;I.r=d>.22?1:0;I.j=0;
   const real=(B.x-p.x)*p.dir;
   if(real>-.3&&real<2.1&&B.y-p.y<1.95&&Math.random()<L.kick)I.k=1;
   if(p.ground&&Math.random()<L.jump){const up=B.y>2.5&&B.y<5&&near<1.7&&B.vy<3;const behind=rel<0&&near<1.5&&B.y<1.5;const save=B.vx*s>7&&B.y>1.7&&B.y<4.6&&near<3.4;if(up||behind||save)I.j=1}}}
}

export const quick=(a,b)=>{let x,y;do{x=(Math.random()*5)|0;y=(Math.random()*5)|0}while(x==y);return[x,y]};
