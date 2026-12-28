import * as THREE from 'three';
import {makeChibi,P,CAST,KIT} from './chibi.js';
import {loadHead} from './head.js';
import {buildStage,F} from './stage.js';
import {buildBall,makeJuice,ballIcon} from './juice.js';
import {openRoom,newCode,okCode,VER,CODE} from './net.js';
import {makeDaily} from './daily.js';
import {Match,LEVELS,BR} from './game.js';
import {newRun,advance,seatsSvg,bracketHtml,nextFoe,runLevel,LINES} from './tour.js';
import {makeView} from './view.js';
import {POWERS,IDS,scene as powerScene,flatten,props,cage,cageOff,caged} from './powers.js';
import {fx,audioOn,setMute,snd,music,voice,hush,roar,warmVoices} from './audio.js';
import {clamp,lerp,ss,V,canvasTex} from './util.js';
const $=s=>document.querySelector(s),PI=Math.PI;
const store={get(k,d){try{return localStorage.getItem('kneset.'+k)??d}catch{return d}},set(k,v){try{localStorage.setItem('kneset.'+k,v)}catch{}}};
const opt={me:store.get('me','bibi'),foe:store.get('foe','?'),level:store.get('level','mid'),mode:store.get('mode','one'),duo:store.get('duo','here'),ball:store.get('ball','classic')};if(!POWERS[opt.me])opt.me='bibi';if(!POWERS[opt.foe]||opt.foe==opt.me)opt.foe='?';if(!LEVELS[opt.level])opt.level='mid';if(!['one','race','cup','duo'].includes(opt.mode))opt.mode='one';if(opt.duo!='far')opt.duo='here';const daily=makeDaily(store,IDS);if(!daily.balls().some(b=>b.ok&&b.k==opt.ball))opt.ball='classic';
let run=null;try{run=JSON.parse(store.get('run','null'))}catch{}const saveRun=()=>store.set('run',JSON.stringify(run));
const load=(k,t)=>{$('#bar i').style.width=k*100+'%';if(t)$('#loadt').textContent=t;return new Promise(r=>setTimeout(r,30))};

const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});
let view;const S3=new THREE.Scene(),cam=new THREE.PerspectiveCamera(27,1,.1,170);let ratio=matchMedia('(pointer: coarse)').matches?1.6:2,wideZ=20,wideY=3;
let tall=false,follow=0;const finger=matchMedia('(pointer: coarse)').matches;
function fit(){const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(ratio,devicePixelRatio||1,Math.sqrt(1.5e6/(w*h))));R.setSize(w,h,false);if(view)view.size();cam.aspect=w/h;tall=w/h<1;cam.fov=tall&&!cine?38:27;cam.updateProjectionMatrix();const t=Math.tan((tall?38:27)*PI/360),hw=tall?5.9:9.75;wideZ=Math.max(hw/(t*cam.aspect),4.15/t)+.8;const H=t*(wideZ-.8);wideY=tall?H*.12:Math.max(2.55,H-1.75);follow=Math.max(0,9.75-t*cam.aspect*(wideZ-.8))}
addEventListener('resize',fit);

// mine: which of the two players is me. duo: '' against the computer, 'here' two people on this device, 'far' a friend's device
let mine=0,duo='',juice;let S,ball,shadow=[],men={},sara,match=null,mode='menu',T=0,cine=null,freeze=0,slow=0,shake=0,dim=0,goalT=0,exitS=null,paused=false;
const look=V(0,3,0),cpos=V(0,3,20),tp=V(),tl=V();
async function boot(){try{await Promise.race([Promise.all([document.fonts.load('900 40px Rubik','אב4'),document.fonts.load('700 40px Karantina','אב')]),new Promise(r=>setTimeout(r,3500))])}catch{}
 await load(.12,'מסדרים את הדשא');fit();S=buildStage(S3);S.scene=S3;view=makeView(R,S3,S.far,cam);view.size();ball=buildBall(BR);ball.skin(opt.ball);S3.add(ball);juice=makeJuice(S3,BR);
 const blobTex=canvasTex(64,64,(x,w)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({color:'#04140a',transparent:true,opacity:.34,depthWrite:false,map:blobTex}));m.rotation.x=-PI/2;m.position.y=.02+i*.002;m.visible=false;S3.add(m);shadow.push(m)}
 await load(.45,CAST[opt.me].name+' מתאמן על פרצופים');await need(opt.me);await load(.9,'פותחים שערים');ui();menu();requestAnimationFrame(loop);await load(1);$('#load').remove();window.ready=1}
// characters are built only when they are needed, and at most three wait in memory
const FACES=['idle','up','low','blink','kick','happy','sad','fear','ko','shout','smile','angry'],making={},recent=[];let keep=[];
const breathe=()=>new Promise(r=>setTimeout(r));
function need(id,kit=KIT.blue){const lady=id=='sara';if(!lady){const i=recent.indexOf(id);if(i>=0)recent.splice(i,1);recent.push(id)}
 return making[id]||(making[id]=(async()=>{await loadHead(id);await breathe();const m=makeChibi(id,lady?KIT.sara:kit);await breathe();await m.head.bake(lady?['angry','kick','smile']:FACES,R,breathe);m.visible=false;S3.add(m);if(lady){m.scale.setScalar(1.16);sara=m}else men[id]=m;
  while(recent.length>3){const k=recent.find(k=>!keep.includes(k)&&k!=id&&k!=opt.me&&men[k]);if(!k)break;recent.splice(recent.indexOf(k),1);men[k].free();delete men[k];delete making[k]}return m})().catch(e=>{delete making[id];throw e}))}
const cast=()=>[...Object.values(men),...(sara?[sara]:[])];
const only=(...l)=>{for(const m of cast())m.visible=l.includes(m)};
// draw everything once behind the "versus" screen, so nothing is prepared in the middle of a match
function warm(l){for(const o of l)o.visible=true;const F_=match?match.p.map(man):[];for(const m of F_){m.visible=true;m.hair(1);for(const c of['army','old','chair']){m.wear(c);cam.position.set(0,3,24);cam.lookAt(0,3,0);view.render()}}S.emit(20,0,1,0,{});S.tickP(.001);S.word('Z',0,1,0);juice.hit(0,1,1);for(let i=0;i<6;i++)juice.tick(.001,i,1,15,true);S.gold(true,0);S.dome(true,0,0,0,0);if(sara)sara.visible=true;view.render();for(const o of l)o.visible=false;for(const m of F_)m.wear(null);if(sara)sara.visible=false;S.noWords();S.gold(false);S.dome(false);S.tickP(5);juice.clear()}
const img=k=>`img/${k}.webp`;

// ---------- interface
let picking='me';
function ui(){$('#lv').innerHTML=Object.entries(LEVELS).map(([k,l])=>`<button data-lv="${k}">${l.name}</button>`).join('');
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;audioOn();const D=b.dataset;if(D.pick){fx.ui();hush();voice(D.pick+'_g');if(picking=='foe'){opt.foe=D.pick;store.set('foe',opt.foe)}else{if(opt.foe==D.pick)opt.foe='?';opt.me=D.pick;store.set('me',opt.me);hello()}marks()}else if(D.who){fx.ui();picking=D.who;marks()}else if(D.mode){fx.ui();opt.mode=D.mode;store.set('mode',opt.mode);picking='me';marks()}else if(D.duo){opt.duo=D.duo;store.set('duo',opt.duo);fx.ui();picking='me';marks()}else if(D.rp){fx.ui();hush();voice(D.rp+'_g');roomPick(D.rp)}else if(D.n){fx.ui();digit(D.n)}else if(D.ball){fx.ui();pickBall(D.ball)}else if(D.lv){opt.level=D.lv;store.set('level',opt.level);fx.ui();marks()}else if(D.act){fx.ui();acts[D.act]()}});
 marks()}
const DESC={one:'משחק אחד, דקה על השעון',race:'שבעה משחקים, 61 מנדטים, ממשלה אחת',cup:'רבע גמר, חצי גמר, גמר. מפסידים והולכים הביתה',here:'שניים על אותו מכשיר: הכחול משמאל, האדום מימין',far:'אחד פותח חדר, השני מקליד את הקוד'};
function marks(){const on=(q,k,v)=>{for(const b of document.querySelectorAll(q))b.setAttribute('aria-pressed',b.dataset[k]==v)};const foe=picking=='foe';
 $('#pick').innerHTML=(foe?['?',...IDS.filter(k=>k!=opt.me)]:IDS).map(k=>`<button data-pick="${k}">${k=='?'?'<i>?</i><b>הפתעה</b>':`<img src="${img(k)}" alt=""><b>${CAST[k].name}</b>`}</button>`).join('');
 const D2=opt.mode=='duo',here=D2&&opt.duo=='here';$('#lv').hidden=D2;$('#du').hidden=!D2;on('[data-duo]','duo',opt.duo);$('#wml').textContent=here?'כחול:':'אני:';$('#wfl').textContent=here?'אדום:':'יריב:';$('#go').textContent=D2&&!here?'ללובי':'למגרש!';document.body.dataset.duo=here?'here':'';
 on('[data-pick]','pick',foe?opt.foe:opt.me);on('[data-lv]','lv',opt.level);on('[data-mode]','mode',opt.mode);on('[data-who]','who',picking);
 $('#who').hidden=opt.mode!='one'&&!here;$('#wm').textContent=CAST[opt.me].name;$('#wf').textContent=opt.foe=='?'?'הפתעה':CAST[opt.foe].name;
 $('#pdesc').innerHTML=foe&&opt.foe=='?'?'יריב אחר בכל משחק':`<b>כוח מיוחד:</b> ${POWERS[foe?opt.foe:opt.me].desc}`;$('#mdesc').textContent=DESC[D2?opt.duo:opt.mode];dayPill();
 const c=run&&!run.done&&run.type==opt.mode;$('#cont').hidden=!c;if(c)$('#cont').textContent=`להמשיך עם ${CAST[run.me].name}`;
 $('#mute').setAttribute('aria-pressed',snd.mute);$('#mute').title=snd.mute?'להפעיל קול':'להשתיק'}
function hello(){const id=opt.me;need(id).then(m=>{if(mode=='menu'&&heroId()==id){m.kit(room&&!room.host?KIT.red:KIT.blue);m.wear(null);m.rotation.set(0,0,0);m.scale.setScalar(1);m.hair(.7);only(m)}}).catch(fail)}
const heroId=()=>{const q=document.body.dataset.screen;return q=='tour'&&run?run.me:q=='day'?daily.day.me:opt.me};
const rnd=l=>l[(Math.random()*l.length)|0];
const acts={play(){if(opt.mode=='duo'){if(opt.duo=='far')return lobby();const f=opt.foe=='?'?rnd(IDS.filter(k=>k!=opt.me)):opt.foe;return begin(opt.me,f,'mid',false,{duo:'here'})}if(opt.mode=='one'){const f=opt.foe=='?'?rnd(IDS.filter(k=>k!=opt.me)):opt.foe;begin(opt.me,f,opt.level)}else{run=newRun(opt.mode,opt.me,opt.level,IDS);saveRun();tour()}},
 cont(){tour()},again(){if(duo=='far')return netReady();begin(match.p[0].id,opt.foe=='?'&&match.over&&!run_&&!lastO.day?rnd(IDS.filter(k=>k!=match.p[0].id)):match.p[1].id,lastLv,run_,lastO)},next(){const f=nextFoe(run);begin(run.me,f,runLevel(run),true)},after(){run_?tour():acts.again()},
 menu(){leave();menu()},pause:()=>pause(true),day:dayScreen,dayPlay(){const q=daily.day;begin(q.me,q.foe,q.tw.l??.75,false,{day:1,mod:q.tw.m})},share(){share(daily.share(k=>CAST[k].name))},em(){duo=='far'?roomScreen():acts.menu()},wa(){share(inviteText(),true)},copy,open:host,ready:netReady,resume:()=>pause(false),skip:()=>{if(cine)skipCine()},mute:()=>{setMute(!snd.mute);marks()}};
const show=n=>document.body.dataset.screen=n;
function idleScene(n){hush();cageOff();mode='menu';music.soft=true;paused=false;match=null;cine=null;run_=false;keep=[];music.on=false;show(n);clearKeys();S.gold(false);S.dome(false);S.noWords();S.day=1;exitS=null;mine=0;duo='';juice.clear();ball.rest();ball.skin(opt.ball);note('');$('#big').className='';$('#stage').classList.remove('cine');cpos.set(2.9,2.6,13);only()}
function menu(){idleScene('menu');marks();hello()}
let party=0;
function tour(){idleScene('tour');const f=nextFoe(run),race=run.type=='race';party=run.done&&run.won?1:0;$('#tour').classList.toggle('won',!!party);
 $('#th').textContent=run.done?(run.won?(race?'יש ממשלה!':'הגביע שלך!'):race?'בחירות חוזרות':'הודחת'):race?'הדרך ל-61':['רבע גמר','חצי גמר','הגמר'][run.idx];
 $('#tb').innerHTML=race?seatsSvg(run,CAST,img):bracketHtml(run,CAST,img);
 $('#tl').textContent=run.done?(run.won?`${CAST[run.me].name} ${race?`עם ${run.seats} מנדטים. עכשיו רק נשאר להחזיק מעמד`:'לוקח את כולם'}`:race?`${run.seats} מנדטים לא מספיקים. פעם שישית זה תמיד עובד`:'בכנסת תמיד יש סיבוב נוסף'):race?`משחק ${run.idx+1} מתוך 7. ניצחון שווה 10 מנדטים, ועוד אחד על כל גול הפרש`:'מי שמפסיד הולך הביתה';
 $('#tn').hidden=!!run.done;if(f)$('#tn').innerHTML=`<img src="${img(f)}" alt=""><span>נגד ${CAST[f].name}</span>`;$('#tr').hidden=!run.done;
 const id=run.me;need(id).then(m=>{if(mode=='menu'&&heroId()==id){m.kit(KIT.blue);m.wear(null);m.scale.setScalar(1);m.hair(.7);only(m)}}).catch(fail);if(party){fx.win();fx.cheer(1)}else if(run.done)fx.lose()}
function pause(v){if(mode!='play'||match.over)return;if(v)hush();paused=v;if(duo=='far')room?.send({t:'h',v:+v});$('#pg').hidden=duo=='far';show(v?'pause':'play');clearKeys()}
let run_=false,lastLv='mid',lastO={},starting=false;
const fail=e=>{console.error(e);starting=false;$('#vs').className='';const t=$('#toast');t.textContent='משהו לא נטען. כדאי לבדוק את החיבור ולנסות שוב';t.className='on';setTimeout(()=>t.className='',3500);if(mode!='menu'||document.body.dataset.screen=='vs')menu()};
async function begin(me,foe,lv,inRun=false,o={}){if(starting)return;lastO=o;duo=o.duo||'';mine=o.mine||0;document.body.dataset.duo=duo;ball.rest();ball.skin(o.ball||opt.ball);juice.clear();note('');
 hush();warmVoices(['crowd',...[me,foe].flatMap(k=>[k+'_g',k+'_p',...({bibi:['sara_p','sara_e'],fei:['fei_1','fei_2','fei_3'],gvir:['gvir_s']}[k]||[])]),me+'_l']);starting=true;const t0=performance.now();clearKeys();keep=[me,foe];music.on=false;match=null;cine=null;mode='wait';paused=false;exitS=null;
 for(const[i,k]of[[0,me],[1,foe]]){const e=$('#v'+i);e.querySelector('img').src=img(i?k+'_r':k);e.querySelector('b').textContent=CAST[k].name}$('#vs').className='on';show('vs');fx.versus();await new Promise(r=>setTimeout(r,60));
 try{const a=await need(me,KIT.blue),b=await need(foe,KIT.red);if(me=='bibi'||foe=='bibi')await need('sara');
 lastLv=lv;run_=inRun;S.day=1;S.gold(false);S.dome(false);S.noWords();freeze=slow=0;a.kit(KIT.blue);b.kit(KIT.red);for(const m of[a,b]){m.wear(null);m.scale.setScalar(1);m.rotation.set(0,0,0)}
 match=new Match(me,foe,lv,onEv,{two:!!duo,guest:duo=='far'&&mine==1,mod:o.mod});warm(props(a,b,S));only(a,b);thin()}catch(e){return fail(e)}
 const wait=(window.testing?0:1500)-(performance.now()-t0);if(wait>0)await new Promise(r=>setTimeout(r,wait));
 if(duo=='far'&&!await netGate())return;
 goalT=0;acc=0;cpos.set(0,wideY+2,wideZ+7);look.set(0,wideY,0);match.p.forEach((p,i)=>{const h=$('#h'+i);h.querySelector('img').src=img(p.i?p.id+'_r':p.id);h.querySelector('b').textContent=CAST[p.id].name+(duo=='far'&&p.i==mine?' (אני)':'')});wasFull=[0,0];hud(true);
 starting=false;mode='play';show('play');fit();$('#vs').className='off';setTimeout(()=>{if(!starting)$('#vs').className=''},400);music.soft=false;music.on=true;music.fast=false;if(duo=='far')say(man(match.p[mine]),'זה אני',2.2);if(o.day)big(daily.day.tw.k=='behind'?'0:2, קדימה':{moon:'ירח!',first:'גול אחד',power:'כוחות!',bounce:'בוינג!',short:'30 שניות',wet:'זהירות, רטוב'}[daily.day.tw.k],'vs');if(document.hidden)pause(true)}
const thin=()=>{for(const m of cast())m.hair(tall||innerWidth<1000?.2:.3)};
let bigT;function big(t,c=''){const b=$('#big');b.textContent=t;b.className='';void b.offsetWidth;b.className='on '+c;clearTimeout(bigT);bigT=setTimeout(()=>b.className='',{goal:1900,hit:750,squash:850,power:1100}[c]||1250)}
const bub=[];function say(m,t,d=1){const e=document.createElement('div');e.className='bub';e.textContent=t;$('#stage').append(e);bub.push({m,e,t:d+.25})}
const man=p=>men[p.id];
function onEv(k,a,b){if(duo=='far'&&!netEv(k,a,b))return;play(k,a,b)}
function play(k,a,b){const B=match&&match.ball;switch(k){
 case'whistle':fx.whistle();break;case'jump':fx.jump();S.emit(6,a.x,.05,0,{ring:1,sp:1.6,size:.07,c:['#d9cfae','#9fd07f'],life:.35});break;case'land':a.sq=1;break;case'swing':fx.swing();break;
 case'kick':{const c=a.ks,hard=c>.6;fx.kick(1,c);ball.sq=1;juice.hit(B.x-a.dir*.25,B.y,c);freeze=Math.max(freeze,.02+c*.06);shake=Math.max(shake,.05+c*.2);S.emit(8+c*14|0,B.x,B.y,.3,{sp:3+c*4,size:.08+c*.05,c:hard?['#ffd23f','#ff7a2f','#fff']:['#fff','#ffe27a'],life:.32});if(B.y<1)S.emit(7+c*8|0,B.x-a.dir*.3,.08,.2,{sp:2.4+c*2,up:2.6,size:.075,c:['#3f8f2f','#6cc04a','#2c6b22'],life:.45});if(hard){S.excite=Math.min(1.2,S.excite+.35);if(c>.82)fx.ooh()}if(!duo||(duo=='far'&&a.i==mine))buzz(8+c*22);break}
 case'head':fx.head();a.sq=.6;ball.sq=.7;S.emit(5,B.x,B.y-.3,.3,{sp:2.5,size:.07,c:['#fff'],life:.25});break;case'hit':fx.kick(.6);S.emit(10,a.x-a.s*.5,1,.4,{sp:3,size:.1,c:['#ffd23f','#fff'],life:.35});break;case'bounce':if(a>2.2)fx.bounce(Math.min(1,a/12));break;case'post':ball.sq=.9;fx.post();fx.ooh();shake=Math.max(shake,.12);break;
 case'ready':break;case'tick':fx.tick();music.fast=true;break;
 case'golden':music.fast=true;fx.whistle(2);big('שוויון! גול זהב','vs');break;
 case'pop':fx.pop();S.emit(16,a.x,.4,0,{sp:4,size:.12,c:['#fff','#ffe27a'],life:.4});break;
 case'back':man(a).wear(null);break;case'blocked':fx.shield();fx.ooh();S.pg=1;S.emit(24,b.x+b.dir*1.6,1.6,.4,{sp:5,size:.14,c:['#ffd95a','#fff'],life:.5});break;case'shield':fx.shield();S.pg=1;break;case'fxend':fx.pop();S.emit(18,a.x,1.2,.4,{sp:4,size:.13,c:['#fff','#ffe27a'],life:.45});break;
 case'goal':{fx.whistle(1);fx.cheer(1);roar(.95);setTimeout(()=>{if(match&&!cine&&mode=='play')voice(a.id+'_g')},420);S.hitNet(b);S.excite=1.4;big('גוווול!','goal');slow=.3;shake=.35;goalT=0;S.emit(110,b*6.6,4.6,.5,{sp:6,up:5,w:3,h:2,size:.15,flat:1,c:['#1a4fe0','#fff','#e8372c','#ffd23f','#2ec27e'],life:2.2,g:4.5,drag:1.2});say(man(a),LINES[a.id].goal,1.7);break}
 case'power':startCine(a);break;case'over':end();break}}
const buzz=ms=>{try{if(!still)navigator.vibrate?.(ms|0)}catch{}};
function startCine(p){hush();juice.clear();ball.scale.setScalar(1);const o=match.p[1-p.i];for(const e of bub)e.t=0;
 cine={t:0,p,s:powerScene(p.id,W,{p,m:man(p)},{p:o,m:man(o)})};W.match=match;exitS=null;for(const m of cast())m.hair(.75);cineBall=null;clearKeys(true);$('#stage').classList.add('cine');music.on=false;S.excite=.6;fit()}
const W={get S(){return S},extra:{get sara(){return sara}},match:null,cam(x,y,z,a,b,c,e){tp.set(x,y*1.1,z*1.06);tl.set(a,b*1.12,c);cineE=e},say,big,shake:v=>{shake=Math.max(shake,v)},flash(){const f=$('#flash');f.className='';void f.offsetWidth;f.className='on'},freeze:v=>{freeze=v},exit(s,x,d){exitS={x,d,t:0}},prop(x,y){cineBall=x===null?null:[x,y]}};let cineE=.1,cineBall=null;
function endCine(){if(duo=='far'&&!mine){push(['cend',0,0,0]);N.cn++}hush();const c=cine;cine=null;fit();thin();c.s.end();$('#stage').classList.remove('cine');for(const e of bub)e.t=0;music.on=true;clearKeys(true)}
function end(){music.on=false;fx.whistle(3);const M=match,[a,b]=mine?[M.score[1],M.score[0]]:M.score,w=a>b,here=duo=='here',O=lastO;if(run_){advance(run,a,b);saveRun()}
 setTimeout(()=>{if(mode!='play'||match!=M)return;show('end');const W_=M.p[w?mine:1-mine],me=here?W_.id:M.p[mine].id;w||here?fx.win():fx.lose();$('#et').textContent=here?`${CAST[W_.id].name} ניצח!`:w?'ניצחת!':'הפסדת';$('#es').textContent=`${M.score[0]} : ${M.score[1]}`;$('#ei').src=img(W_.id+(W_.i?'_r':''));$('#el').textContent=(w||here?'':`"\u2068${LINES[me].say}\u2069" `)+LINES[me][w||here?'win':'lose'];setTimeout(()=>{if(match==M)voice(me+(w||here?'_g':'_l'))},w?900:1000);if(w||here)roar(.8);
  const n=(+store.get('wins',0)||0)+(w&&!here?1:0),won=here?[]:daily.result(O.day?'daily':'',me,a,b,run_&&run.done&&run.won&&run.type=='race');store.set('wins',n);const q=O.day&&daily.day;
  $('#ea').textContent=run_?'ממשיכים':O.day&&!w?'עוד ניסיון':'עוד משחק';$('#ea').disabled=false;$('#em').hidden=run_;$('#em').textContent=duo=='far'?'להחליף דמות':'תפריט';$('#esh').hidden=!(q&&q.won);
  const st=daily.streak;$('#ew').textContent=won.length?`כדור חדש: ${daily.balls().find(b=>b.k==won[0]).n}! אפשר לבחור אותו במסך האתגר היומי`:run_?(run.type=='race'?`+${run.res.at(-1).got} מנדטים`:''):q?(q.won?(st>1?`${st} ימים ברצף. מחר יש אתגר חדש`:'מחר יש אתגר חדש'):`ניסיון ${q.tries}. ${q.tw.t}`):here?'':n?`ניצחונות עד עכשיו: ${n}`:'';if(won.length){opt.ball=won[0];store.set('ball',opt.ball)}if(duo=='far')friendReady()},1300)}
let hs='',lastK=[-1,-1],wasFull=[0,0];function hud(f){const m=match,t=m.golden?'זהב':Math.ceil(m.time),k=[m.score,t].join();if(k!=hs||f){hs=k;$('#s0').textContent=m.score[0];$('#s1').textContent=m.score[1];$('#tm').textContent=t;$('#tm').className=m.golden||m.time<10?'hot':''}
 m.p.forEach((p,i)=>{const e=$('#h'+i);e.querySelector('i').style.transform=`scaleX(${p.power.toFixed(3)})`;e.classList.toggle('full',p.power>=1)});for(const[id,i]of duo=='here'?[['#q0',0],['#q1',1]]:[['#bp',mine]]){const b=$(id),q=m.p[i].power,kd=Math.floor(q*24)*15;if(kd!=lastK[i]||f){lastK[i]=kd;b.style.setProperty('--k',kd+'deg')}if((q>=1)!=!!wasFull[i]){wasFull[i]=q>=1;b.classList.toggle('full',q>=1);b.classList.toggle('pop',q>=1);if(q>=1)fx.ready()}}}


// ---------- controls
const KEYS=()=>new Map([...'lrjkp'].map(k=>[k,new Set()])),H=[KEYS(),KEYS()],held={get l(){return H[0].get('l')},get r(){return H[0].get('r')},get j(){return H[0].get('j')}};
const ONE={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'j',KeyW:'j',Space:'k',KeyX:'p',ShiftLeft:'p',ShiftRight:'p'},BLUE={KeyA:'l',KeyD:'r',KeyW:'j',KeyS:'k',Space:'k',KeyE:'p',KeyQ:'p'},RED={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'j',ArrowDown:'k',Enter:'p',NumpadEnter:'p',ShiftRight:'p'};
const keyOf=c=>duo=='here'?BLUE[c]?[BLUE[c],0]:RED[c]?[RED[c],1]:null:ONE[c]?[ONE[c],0]:null;
const who=w=>duo=='here'?w:mine;
function clearKeys(soft){if(!soft)for(const h of H)for(const q of h.values())q.clear();if(match)for(const p of match.p)if(duo!='far'||p.i==mine)Object.assign(p.in,{k:0,p:0});for(const b of document.querySelectorAll('.pad button'))if(!soft)b.classList.remove('dn')}
const press=(a,id,w=0)=>{if(cine){if(cine.t>1&&(a=='k'||a=='p'))skipCine()}if(!match||mode!='play'||paused)return;H[w].get(a).add(id);const p=match.p[who(w)];if((a=='k'||a=='p')&&!cine)p.in[a]=1;if(a=='j')p.jb=.14;if(duo=='far'&&mine&&!cine)N.e[a]=(N.e[a]||0)+1},rel=(a,id,w=0)=>H[w].get(a).delete(id);
addEventListener('keydown',e=>{if(document.body.dataset.screen=='room'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(/^\d$/.test(e.key)||e.key=='Backspace')){e.preventDefault();if(!e.repeat)digit(e.key=='Backspace'?'x':e.key);return}const a=keyOf(e.code);if(e.code=='Escape'||e.code=='KeyP'){if(mode=='play'&&!match.over){e.preventDefault();pause(!paused)}return}if(e.code=='Enter'&&document.body.dataset.screen!='play'&&!e.target.closest?.('button')){const q=document.body.dataset.screen;if(q=='menu')acts.play();else if(q=='end')acts.after();else if(q=='tour'&&run&&!run.done)acts.next();else if(q=='day')acts.dayPlay();else if(q=='room'&&room?.up)netReady();return}if(!a||mode!='play'||paused||document.body.dataset.screen!='play')return;e.preventDefault();audioOn();if(!e.repeat)press(a[0],e.code,a[1])});
addEventListener('keyup',e=>{const a=keyOf(e.code);if(a)rel(a[0],e.code,a[1])});addEventListener('blur',()=>{clearKeys();if(mode=='play'&&duo!='far'&&!match.over&&!window.testing)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='play'&&!match.over)pause(true)});
{const pad=$('#padbox'),map=new Map(),wh=b=>+b.dataset.w||0;const at=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-k]');return b||null};
 const set=(id,b)=>{const o=map.get(id);if(o==b)return;if(o){o.classList.remove('dn');rel(o.dataset.k,id,wh(o))}if(b){map.set(id,b);b.classList.add('dn');press(b.dataset.k,id,wh(b))}else map.delete(id)};
 pad.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();audioOn();try{b.releasePointerCapture(e.pointerId)}catch{}set(e.pointerId,b)});
 addEventListener('pointermove',e=>{const o=map.get(e.pointerId);if(!o)return;const b=at(e);if(b&&b!=o&&wh(b)==wh(o)&&'lr'.includes(b.dataset.k)&&'lr'.includes(o.dataset.k))set(e.pointerId,b)});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>set(e.pointerId,null));
 document.addEventListener('contextmenu',e=>e.preventDefault());/* holding a finger down must never open the phone's magnifier, text selection or zoom */for(const n of['selectstart','dragstart','gesturestart','gesturechange','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});document.addEventListener('touchstart',e=>{const s=document.body.dataset.screen,t=e.target;if(e.touches.length>1||t.closest('[data-k]')||(s=='play'&&!t.closest('button')))if(e.cancelable)e.preventDefault()},{passive:false});document.addEventListener('touchmove',e=>{if(document.body.dataset.screen=='play')e.preventDefault()},{passive:false})}

// ---------- sharing, the daily challenge and the balls
const note=(t,c='')=>{const e=$('#toast');clearTimeout(note.t);e.textContent=t;e.className=t?'on '+c:''},flashNote=t=>{note(t);note.t=setTimeout(()=>note(''),3200)};
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();return ok}}
function share(text,wa){if(!wa&&navigator.share&&matchMedia('(pointer: coarse)').matches){navigator.share({text}).catch(()=>{});return}window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener')}
const inviteText=()=>`מחכה לכם משחק נגדי בקרב על הכנסת.\nהקוד: ${room.code}\nבתפריט: חבר, מרחוק, ללובי, ומקלידים את הקוד.\nהמשחק: ${location.origin+location.pathname}`;
async function copy(){flashNote(await copyText(room.code)?'הקוד הועתק':'לא הצלחתי להעתיק. אפשר לשלוח בוואטסאפ')}
function dayPill(){const q=daily.day,s=daily.streak;$('#dayb').innerHTML=`<span><img src="${img(q.me)}" alt=""><img src="${img(q.foe+'_r')}" alt=""></span><b>אתגר היום</b><small>${q.won?'ניצחת. מחר חדש':s?`${s} ימים ברצף`:q.tw.t.split('.')[0]}</small>`;$('#dayb').classList.toggle('done',!!q.won)}
function dayScreen(){idleScene('day');const q=daily.day,s=daily.streak;need(q.me).then(m=>{if(mode=='menu'&&heroId()==q.me){m.kit(KIT.blue);m.wear(null);m.scale.setScalar(1);m.hair(.7);only(m)}}).catch(fail);
 $('#dp').innerHTML=`<span><img src="${img(q.me)}" alt=""><b>${CAST[q.me].name}</b></span><em>נגד</em><span><img src="${img(q.foe+'_r')}" alt=""><b>${CAST[q.foe].name}</b></span>`;$('#dt').textContent=q.tw.t;
 $('#ds').textContent=q.won?`ניצחת ${q.best[0]}:${q.best[1]}${s>1?`, ${s} ימים ברצף`:''}. מחר מחכה אתגר חדש`:s?`${s} ימים ברצף. ניצחון היום ישמור על הרצף`:q.tries?`כבר היו ${q.tries==1?'ניסיון אחד':q.tries+' ניסיונות'}. מותר לנסות כמה שרוצים`:'אותו אתגר לכולם, עד חצות';$('#dsh').hidden=!q.won;$('#dgo').textContent=q.won?'עוד פעם':'למגרש!';shelf()}
let icons={};function shelf(why){$('#shelf').innerHTML=daily.balls().map(b=>`<button data-ball="${b.k}" class="${b.ok?'':'lock'}" aria-pressed="${b.k==opt.ball}" aria-label="כדור ${b.n}${b.ok?'':', נעול'}"><img src="${icons[b.k]||=ballIcon(b.k)}" alt=""></button>`).join('');const c=daily.balls().find(b=>b.k==(why||opt.ball));$('#bhow').textContent=c.ok?`הכדור שלך: ${c.n}`:`כדור ${c.n}: ${c.how}`}
function pickBall(k){const b=daily.balls().find(b=>b.k==k);if(b?.ok){opt.ball=k;store.set('ball',k);ball.skin(k)}shelf(k)}

// ---------- a match against a friend, each on their own device
// The room's owner (blue) runs the real match. The friend's device plays the same rules at once, so the buttons answer without delay, and is corrected about thirty times a second.
let room=null,peer={id:null,ready:false},ready=false,linked='link',N;const fresh=()=>({e:{},g:0,log:[],k:0,p:0,j:0,sent:'',sentT:0,last:0,rk:0,rp:0,rj:0,since:0,in:{},seq:0,evs:[],en:0,box:new Map(),need:1,cn:0,snap:null,sq:-1,hold:false,own:{},gate:null});N=fresh();
const other=()=>IDS.filter(k=>k!=peer.id);
function openIt(code,isHost){room?.close();peer={id:null,ready:false};ready=false;linked='link';room=openRoom(code,isHost,{state(s){if(s=='taken')return host();linked=s;if(document.body.dataset.screen=='room')roomScreen()},
  up(){linked='up';peer={id:null,ready:false};ready=false;room.send({t:'me',id:opt.me,r:0});roomScreen();fx.ready()},
  down(){peer={id:null,ready:false};ready=false;linked=room?.host?'back':'retry';N.gate?.(false);starting=false;$('#vs').className='';roomScreen();flashNote(room?.host?'החבר התנתק':'החיבור נותק. מנסים לחבר מחדש')},msg:onMsg})}
// the lobby: one opens a room and reads out its five digits, the other one types them
let typed='';function lobby(){typed='';roomScreen()}
function host(){typed='';openIt(newCode(),true);roomScreen()}
function digit(k){if(room&&(room.up||room.host))return;if(room&&typed.length>=CODE){room.close();room=null;if(k!='x')typed=''}typed=k=='x'?typed.slice(0,-1):(typed+k).slice(0,CODE);if(okCode(typed)&&!room)openIt(typed,false);roomScreen()}
function leave(){if(!room)return;room.close();room=null;N.gate?.(false);N=fresh();starting=false;$('#vs').className=''}
function roomScreen(){const fromPlay=document.body.dataset.screen!='room';if(fromPlay){idleScene('room');N=fresh()}const h=!!room?.host,up=!!room?.up,join=!up&&!h;
 $('#rh').textContent=up?'החבר כאן!':h?'הקוד של החדר':'נגד חבר';$('#rl').hidden=up||!h;$('#rcode').hidden=up;$('#rcode').classList.toggle('mine',h);$('#rj').hidden=$('#ro').hidden=!join;$('#rpick').hidden=join;$('#rv').hidden=!up;$('#rgo').hidden=!up;$('#rgo').disabled=ready;$('#rgo').textContent=ready?'מחכים לחבר':'מוכנים!';
 const c=h?(linked=='link'?'':room.code):typed;if(!up)$('#rcode').innerHTML=Array.from({length:CODE},(_,i)=>`<i class="${c[i]?'':i==c.length&&join?'cur':''}">${c[i]||''}</i>`).join('');
 $('#rs').textContent=up?(peer.ready?'החבר מוכן ומחכה לך':h?'הצד הכחול, משמאל, שלך':'הצד האדום, מימין, שלך'):h?(linked=='back'?'החבר התנתק. החדר עדיין פתוח עם אותו קוד':linked=='wait'?'החבר מקליד את הקוד אצלו, ואז מתחילים':'פותחים חדר'):!room?'פותחים חדר, או מקלידים את הקוד של החבר':linked=='fail'?'לא מצאנו את החדר. כדאי לבקש קוד חדש':linked=='none'?'אין כרגע חדר עם הקוד הזה. בודקים שוב, ואפשר גם לתקן אותו':linked=='link'?'מחפשים את החדר':'מתחברים לחבר';$('#rs').classList.toggle('dots3',!up&&!!room&&!['fail','none','wait','back'].includes(linked));
 const side=(me)=>{const id=me?opt.me:peer.id,red=me?!h:h;return`<span class="${red?'red':'blue'}${(me?ready:peer.ready)?' ok':''}">${id?`<img src="${img(red?id+'_r':id)}" alt="">`:'<i>?</i>'}<b>${me?'אני':'החבר'}</b></span>`};if(!room){if(fromPlay)hello();return}if(up)$('#rv').innerHTML=side(h)+'<em>נגד</em>'+side(!h);
 $('#rpick').innerHTML=IDS.map(k=>`<button data-rp="${k}" ${k==peer.id||ready?'disabled':''} aria-pressed="${k==opt.me}"><img src="${img(k)}" alt=""><b>${CAST[k].name}</b></button>`).join('');if(fromPlay)hello()}
function roomPick(id){if(!room||ready||id==peer.id||!IDS.includes(id))return;opt.me=id;store.set('me',id);if(opt.foe==id)opt.foe='?';room.send({t:'me',id,r:0});roomScreen();hello()}
function netReady(){if(!room?.up||ready)return;ready=true;room.send({t:'me',id:opt.me,r:1});if(document.body.dataset.screen=='end'){$('#ea').disabled=true;$('#ea').textContent='מחכים לחבר'}else roomScreen();tryStart()}
function friendReady(){if(peer.ready&&!ready&&document.body.dataset.screen=='end')$('#ew').textContent='החבר רוצה עוד משחק!'}
function tryStart(){if(!room?.host||!ready||!peer.ready||!peer.id||peer.id==opt.me||starting)return;const m={t:'go',a:opt.me,b:peer.id,ball:opt.ball};room.send(m);go(m)}
function go(m){ready=false;peer.ready=false;N=fresh();begin(m.a,m.b,'mid',false,{duo:'far',mine:room.host?0:1,ball:m.ball})}
// both devices wait here until the other one has finished loading
async function netGate(){const r=room;if(!r?.up){starting=false;return false}N.here=true;r.send({t:'ld'});if(N.there)return true;const ok=await new Promise(f=>{N.gate=f});N.gate=null;if(!ok)starting=false;return ok&&room==r}
function onMsg(m){switch(m.t){
 case'hi':if(m.v!=VER){note('לאחד מכם יש גרסה ישנה של המשחק. כדאי לרענן את הדף בשני המכשירים');}break;
 case'full':flashNote('בחדר הזה כבר משחקים שניים');leave();menu();break;
 case'bye':{const h=room.host;flashNote('החבר יצא מהמשחק');if(!h){leave();menu()}break}
 case'me':if(!IDS.includes(m.id))break;{const clash=m.id==opt.me;peer={id:m.id,ready:!!m.r};
   // both picked the same man: the guest moves over
   if(clash&&!room.host){opt.me=rnd(other());store.set('me',opt.me);ready=false;room.send({t:'me',id:opt.me,r:0});hello()}else if(clash)peer.ready=false;
   const q=document.body.dataset.screen;if(q=='room')roomScreen();else if(q=='end')friendReady();tryStart()}break;
 case'go':if(!room.host&&IDS.includes(m.a)&&IDS.includes(m.b)&&m.a!=m.b){opt.me=m.b;go({a:m.a,b:m.b,ball:String(m.ball)})}break;
 case'ld':N.there=true;N.gate?.(true);break;
 case'h':N.hold=!!m.v;if(room)room.away=N.hold;if(mode=='play'&&match&&!match.over)note(N.hold?'החבר לקח הפסקה. ממשיכים כשהוא חוזר':'');break;
 case'k':if(cine&&cine.t>1&&!mine)cine.skip=true;break;
 case'i':if(!mine&&+m.g>N.last){N.last=+m.g;N.since=0;N.in={l:m.l?1:0,r:m.r?1:0,j:m.j?1:0};if(match&&!cine){const p=match.p[1];if(m.k>N.rk)p.in.k=1;if(m.p>N.rp)p.in.p=1;if(m.u>N.rj)p.jb=.14}N.rk=+m.k||0;N.rp=+m.p||0;N.rj=+m.u||0}break;
 case's':if(mine&&+m.q>N.sq){N.sq=+m.q;N.snap=m}break;
 case'e':if(mine&&N.box.size<400){N.box.set(+m.n,m.l)}break}}
// the owner tells the friend what happened. the friend plays its own man's moves at once, and everything else when told
const OWN=['swing','jump','land','kick','head'];
function push(e){N.evs.push(e)}
function netEv(k,a,b){if(!mine){if(k!='reset'&&k!='ready')push([k,a&&a.id?{i:a.i}:a??0,b&&b.id?{i:b.i}:b??0,['goal','over','golden','power','whistle'].includes(k)?match.save():0]);return true}
 if(OWN.includes(k)&&a.i==mine){N.own[k]=T;return true}return false}
function flush(){while(N.box.has(N.need)){const l=N.box.get(N.need);if(!Array.isArray(l)){N.box.delete(N.need++);continue}
   while(l.length){const[k,a,b,s]=l[0];if(cine&&k!='cend')return;l.shift();if(k=='cend'){if(cine&&cine.s.dur-cine.t>.25)endCine();N.cn++;continue}
    const A=a&&typeof a=='object'?match.p[a.i?1:0]:+a||0,B=b&&typeof b=='object'?match.p[b.i?1:0]:+b||0;if(s){match.load(s);N.log.length=0;for(const o of[match.ball,...match.p]){o.px=o.x;o.py=o.y;o.ox=o.oy=0}}
    if(OWN.includes(k)&&A.i==mine&&T-(N.own[k]??-9)<.4)continue;play(k,A,B)}N.box.delete(N.need++)}}
function skipCine(){if(duo=='far'&&mine)room?.send({t:'k'});else cine.skip=true}
const setIn=(p,e)=>{p.in.l=e.l;p.in.r=e.r;p.in.j=e.j;p.in.k=e.k;if(e.u)p.jb=.14};
function netTick(){if(!mine){Object.assign(match.p[1].in,N.in);N.since++;match.step(1/120);return}
 const p=match.p[1],E=N.e,e={g:++N.g,l:p.in.l,r:p.in.r,j:p.in.j,k:E.k?1:0,u:E.j?1:0};N.k+=E.k||0;N.p+=E.p||0;N.j+=E.j||0;N.e={};N.log.push(e);if(N.log.length>72)N.log.shift();setIn(p,e);match.step(1/120)}
// called every picture, before the match moves
function netFrame(dt){if(duo!='far'||!match||mode!='play'||!room)return;const now=performance.now();
 for(const o of[match.ball,...match.p]){const q=Math.exp(-dt*(o==match.ball?11:9));o.ox=(o.ox||0)*q;o.oy=(o.oy||0)*q}
 if(!mine){if(N.evs.length){room.send({t:'e',n:++N.en,l:N.evs});N.evs=[]}
  if(!cine&&now-N.sentT>30){N.sentT=now;room.send({t:'s',q:N.seq++,c:N.cn,a:N.last+Math.min(N.since,24),m:match.save()})}return}
 flush();const s=N.snap;if(s&&!cine&&s.c==N.cn){N.snap=null;const L=[match.ball,...match.p],was=L.map(o=>[mix(o.px,o.x)+o.ox,mix(o.py,o.y)+o.oy]);match.load(s.m);const l=N.log=N.log.filter(e=>e.g>s.a);for(const o of L){o.px=o.x;o.py=o.y}match.mute=true;for(const e of l){setIn(match.p[1],e);match.step(1/120)}match.mute=false;
  L.forEach((o,i)=>{o.ox=was[i][0]-mix(o.px,o.x);o.oy=was[i][1]-mix(o.py,o.y);if(Math.hypot(o.ox,o.oy)>2.6)o.ox=o.oy=0})}
 const I=H[0],k=['l','r','j'].map(q=>I.get(q).size?1:0),key=[...k,N.k,N.p,N.j].join();if(key!=N.sent||now-N.sentT>45){N.sent=key;N.sentT=now;room.send({t:'i',g:N.g,l:k[0],r:k[1],j:k[2],k:N.k,p:N.p,u:N.j})}}

// ---------- drawing the match
const mix=(a,b)=>a===undefined||Math.abs(a-b)>1?b:a+(b-a)*alpha;let alpha=1;
// the leg swings, but when it meets the ball it is always fully stretched
const leg=p=>{const k=clamp(1-(p.kcd-.02)/.32);return p.ct<=k?.42+(k-p.ct)/(1-p.ct+.001)*.58:Math.min(k*1.5,.5+k*.4)};
function drawMan(p,dt){const X=mix(p.px,p.x)+(p.ox||0),Y=Math.max(0,mix(p.py,p.y)+(p.oy||0)),m=man(p),B=match.ball,o=match.p[1-p.i];p.sq=Math.max(0,p.sq-dt*5);m.visible=true;const st=p.stun,fk=p.fx&&p.fx.k;m.wear(st?(st.k=='out'&&st.w&&!st.back?st.w:null):fk=='old'?'old':fk=='immune'?'chair':null);m.kit(fk=='switch'?KIT.half:p.i?KIT.red:KIT.blue);
 if(st&&st.k=='flat'){m.position.set(p.x,.02,0);m.rotation.set(0,0,0);const w=st.t<.7?Math.sin(st.t*45)*.05:0;flatten(m,1-w*2);m.pose({aL:[0,1.5],aR:[0,1.5],lL:[0,.4],lR:[0,.4]});m.face({X:1,m:.45,s:-.5});return}
 if(st&&st.k=='sleep'){const br=1+Math.sin(T*3)*.02;m.position.set(p.x,.62,0);m.scale.setScalar(br);m.rotation.set(0,-st.d*.35,-st.d*PI/2*.96);m.pose(P.lie());m.face({s:.2,brow:.35,open:0});if(Math.random()<dt*1.6)S.word('Z',p.x+st.d*1.6,1.7,.8,{vx:st.d*.35,vy:.8,life:1.3,size:1+Math.random()*.6,c:'#bfe0ff'});return}
 if(st&&st.k=='cage'){const g=cage(S3),up=st.t<.4?(.4-st.t)*22:0;g.visible=true;g.position.set(p.x,up,0);m.position.set(p.x,0,.1);m.scale.setScalar(1);caged(m,T);return}
 if(st&&st.k=='out'&&!st.w&&!st.back){m.position.set(X,Y,p.z);m.scale.setScalar(1);const go=Math.abs(p.x)<11;m.rotation.set(0,go?p.s*1.12:-p.s*.9,0);m.pose(P.sad(T));m.face({s:-1,raise:.7,brow:-.5,open:.8});return}
 if(st&&st.k=='out'){m.position.set(X,Y,p.z);m.scale.setScalar(1);const d=Math.sign(p.vx||1);m.rotation.set(0,d*1.12,0);m.pose(st.back?P.run(p.run*1.6):P.march(p.run));m.face(st.back?{m:.7,s:.8}:{open:1.1,m:.3,s:-.5,raise:.6});return}
 const k=m.scale.y;m.scale.setScalar(Math.abs(1-k)<.01?1:k+(1-k)*Math.min(1,dt*14));m.position.set(X,Y,0);
 const scored=match.state=='goal'&&match.last==(p.i?1:-1),lost=match.state=='goal'&&!scored,won=match.over&&match.score[p.i]>match.score[1-p.i];
 let ry=p.dir*.9,pose,f;/* turned a little to the camera, so the face is seen */const mv=Math.abs(p.vx);
 if(fk=='immune'&&!scored&&!lost){pose=P.sit(T);ry=p.dir*.95;f={s:.8,m:.12}}else if(fk=='old'&&!scored&&!lost){pose=p.kick>0?P.kick(1-(p.kcd-.02)/.32,P.old(p.run,T)):P.old(p.run*1.6,T);f={s:-1,raise:.7,brow:-.5,open:.8}}
 else if(scored||won){ry=p.dir*.35;pose=P.cheer(T);f={m:.9,s:1,raise:.6}}else if(lost||match.over){ry=p.dir*.55;pose=P.sad(T);f={s:-1,raise:.7,brow:-.5,open:.8}}
 else{pose=!p.ground?P.jump(p.vy):mv>.6?P.run(p.run*(Math.sign(p.vx)==p.dir?1:-1),Math.min(1,mv/5)):P.idle(T+p.i*2);if(p.kick>0||p.kcd>.14)pose=P.kick(leg(p),pose);pose.sq=(pose.sq||0)+p.sq*.22;
  const gx=clamp((B.x-p.x)*p.dir/5,-.6,.6),gy=clamp((B.y-1.6)/4,-.8,.8);f={gx,gy,s:.2,brow:.35,m:p.kick>0?.55:0,teeth:p.kick>0?1:0};if(p.hx>.2)f={m:.7,s:-.6,raise:.8,open:.3};const danger=B.vx*p.s>6&&B.x*p.s>2;if(danger)f={...f,m:.5,raise:.9,open:1.3,brow:-.2};if(Math.sin(T*1.9+p.i*2)>.985)f.open=0}
 m.rotation.x=m.rotation.z=0;m.rotation.y=lerp(m.rotation.y,ry,Math.min(1,dt*12));m.pose(pose);m.face(f)}
function hot(dt){if(!match)return;for(const p of match.p){if(p.power>=1&&!p.stun&&!cine&&Math.random()<dt*34){S.emit(1,p.x+(Math.random()-.5)*1.3,.1+Math.random()*.8,.35,{sp:.3,up:2.2,size:.11,g:-3,c:p.i?['#ff7a2f','#ffd23f']:['#ffd23f','#7fb4ff'],life:.6})}}}
const mu=V();
function frame(dt){T+=dt;const raw=dt;
 netFrame(raw);const halt=paused||N.hold||(duo=='here'&&tall);if(mode=='play'&&match&&!halt){
  if(freeze>0){freeze-=dt;dt=0}
  if(slow>0){slow-=raw;dt*=.38}
  if(cine){cine.t+=dt;const c=cine;if(c.t>=c.s.dur||c.skip){endCine()}else c.s.step(c.t,dt)}
  if(!cine){for(const w of duo=='here'?[0,1]:[0]){const I=match.p[who(w)].in;for(const k of'lrj')I[k]=H[w].get(k).size?1:0}acc=Math.min(acc+dt,.1);while(acc>=1/120&&!cine){if(duo=='far')netTick();else match.step(1/120);acc-=1/120}alpha=acc*120;if(!cine){cageOff();match.p.forEach(p=>drawMan(p,raw))}hud()}
  hot(dt)}
 else if(mode=='menu'){const a=men[heroId()],w=innerWidth>innerHeight;ball.position.set(w?1.0:.95,BR,1.1);ball.rotation.y=T*.6;if(a){a.position.set(w?-.35:0,0,0);a.rotation.y=(w?.35:.12)+Math.sin(T*.8)*.12;a.pose(party?P.cheer(T):P.idle(T));a.face(party?{m:.9,s:1,raise:.6}:{s:.8,m:.1+Math.max(0,Math.sin(T*2.2))*.15,gx:Math.sin(T*.7)*.4,open:Math.sin(T*1.7)>.985?0:1})}if(party&&Math.random()<raw*30)S.emit(3,(Math.random()-.5)*8,6.5,-.5,{sp:1,up:0,size:.15,flat:1,c:['#1a4fe0','#fff','#ffc91f','#e8372c'],life:2.6,g:2,drag:1})}
 if(exitS&&!cine){exitS.t+=raw;const e=exitS,s=sara;s.visible=true;s.rotation.y=-e.d*1.12;s.position.set(e.x-e.d*e.t*5.6,0,-1.2);s.pose(P.run(T*13));s.face({s:.9,m:.15});if(Math.abs(s.position.x)>12){s.visible=false;exitS=null}}
 // ball, shadows
 if(match){const B=match.ball;ball.visible=!cine||!!cineBall;if(cine&&cineBall)ball.position.set(cineBall[0],cineBall[1],.3);else ball.position.set(mix(B.px,B.x)+(B.ox||0),mix(B.py,B.y)+(B.oy||0),0);if(cine){ball.scale.setScalar(1);ball.rotation.set(0,0,-T*12)}else ball.fly(B.vx,B.vy,B.rot,raw);juice.tick(freeze>0?0:raw,ball.position.x,ball.position.y,Math.hypot(B.vx,B.vy),!cine&&match.state!='ready');if(!cine){const q=match.p.find(p=>p.fx&&p.fx.k=='immune');S.dome(!!q&&match.state!='goal',q?mix(q.px,q.x):0,q?q.y:0,T,raw);S.gold(match.p.some(p=>p.fx&&p.fx.k=='switch'),T)}}else ball.visible=true;
 [[match?man(match.p[0]):men[heroId()],.8],[match?man(match.p[1]):null,.8],[ball,.42]].forEach(([o,r],i)=>{if(!o){shadow[i].visible=false;return}const y=o.position.y-(o==ball?BR:0);shadow[i].position.x=o.position.x;shadow[i].position.z=o.position.z+.05;const k=clamp(1-y/9,.15,1);shadow[i].scale.set(r*k*(o.scale.x),r*k*.55,1);shadow[i].visible=o.visible&&!(o==ball&&cine)});
 // camera
 let e;if(cine){e=1-Math.pow(1-Math.min(.98,cineE),raw*60);if(cineE>=1)e=1;cpos.lerp(tp,e);look.lerp(tl,e)}
 else if(mode=='menu'){const w=innerWidth>innerHeight;tp.set(w?2.6:.1,2.0,w?9.2:12.5);tl.set(w?2.2:.1,w?1.7:-.35,0);cpos.lerp(tp,Math.min(1,raw*4));look.lerp(tl,Math.min(1,raw*4))}
 else{const bx=match?match.ball.x:0,fx_=match&&tall?clamp(bx*.6+match.p[mine].x*.4,-follow,follow):0;if(tall)tp.set(fx_,wideY+.9,wideZ),tl.set(fx_,wideY,0);else{const up=duo=='here'&&finger?.75:0;/* two rows of thumbs need room under the pitch */tp.set(bx*.10,wideY+.7-up,wideZ),tl.set(bx*.06,wideY-up,0)}if(match&&match.state=='goal'&&!tall){const k=clamp(wideZ-4.5,12,26);tp.set(match.last<0?1.4:-1.4,wideY+.3,k);tl.set(match.last<0?1.4:-1.4,wideY-.4,0)}const q=1-Math.exp(-raw*5);cpos.lerp(tp,q);look.lerp(tl,q)}
 shake=Math.max(0,shake-raw*1.3);cam.position.copy(cpos);if(shake>0&&!still)cam.position.add(mu.set((Math.random()-.5)*shake*.7,(Math.random()-.5)*shake*.7,0));cam.lookAt(look);
 // portrait phones: pull the film camera back so faces still fit
 if(cine&&cam.aspect<1.2){cam.position.sub(look).multiplyScalar(Math.min(1.9,1.35/cam.aspect)).add(look)}
 dim=lerp(dim,cine?1:0,Math.min(1,raw*7));S.dim(dim);
 S.tick(T,raw);S.tickP(halt?0:dt);S.tickW(halt?0:dt);
 for(let i=bub.length-1;i>=0;i--){const b=bub[i];b.t-=raw;if(b.t<=0||mode=='menu'){b.e.remove();bub.splice(i,1);continue}mu.set(0,3.0*b.m.scale.y,0).add(b.m.position).project(cam);const w=b.w||(b.w=b.e.offsetWidth/2+8);b.e.style.transform=`translate(${clamp((mu.x*.5+.5)*innerWidth,w,innerWidth-w)}px,${Math.max(cine?innerHeight*.09+50:118,(-mu.y*.5+.5)*innerHeight)}px) translate(-50%,-100%)`}}
let acc=0,lt=0,slowN=0,cnt=0,best=1,tries=0,settled=false;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(t){requestAnimationFrame(loop);const raw=(t-lt)/1000||.016;lt=t;frame(Math.min(raw,.05));view.render();
 // if the device struggles, trade sharpness for speed, quickly
 if(!window.testing&&raw<.3){cnt++;slowN+=raw;if(cnt>=40){const av=slowN/cnt;if(!settled&&av>.0195&&ratio>.7){if(av<best*.9||!tries){tries++;best=av;ratio=Math.max(.7,R.getPixelRatio()-.25)}else{settled=true;ratio=Math.min(2,R.getPixelRatio()+.25*tries)}/* no gain (battery saver, say): keep it sharp */fit()}cnt=slowN=0}}}
window.T_={get mine(){return mine},get duo(){return duo},get net(){return N},get room(){return room},H,daily,press,rel,get match(){return match},get cine(){return cine},frame,render:()=>view.render(),begin,need,R,S3,cam,get S(){return S},get run(){return run},set run(v){run=v},tour,acts,opt,held,info:()=>R.info.render,men,get mode(){return mode},startCine};
boot().catch(e=>{console.error(e);const l=$('#loadt');if(l)l.textContent='המשחק לא נטען. כדאי לרענן את הדף. ('+e.message+')'});
