import * as THREE from 'three';
import {makeChibi,P,CAST,KIT} from './chibi.js';
import {loadHead} from './head.js';
import {buildStage,buildBall,F} from './stage.js';
import {Match,LEVELS,BR} from './game.js';
import {newRun,advance,seatsSvg,bracketHtml,nextFoe,runLevel,LINES} from './tour.js';
import {POWERS,IDS,scene as powerScene,flatten,props,cage,cageOff,caged} from './powers.js';
import {fx,audioOn,setMute,snd,music,voice,hush,roar,warmVoices} from './audio.js';
import {clamp,lerp,ss,V} from './util.js';
const $=s=>document.querySelector(s),PI=Math.PI;
const store={get(k,d){try{return localStorage.getItem('kneset.'+k)??d}catch{return d}},set(k,v){try{localStorage.setItem('kneset.'+k,v)}catch{}}};
const opt={me:store.get('me','bibi'),foe:store.get('foe','?'),level:store.get('level','mid'),mode:store.get('mode','one')};if(!POWERS[opt.me])opt.me='bibi';if(!POWERS[opt.foe]||opt.foe==opt.me)opt.foe='?';if(!LEVELS[opt.level])opt.level='mid';if(!['one','race','cup'].includes(opt.mode))opt.mode='one';
let run=null;try{run=JSON.parse(store.get('run','null'))}catch{}const saveRun=()=>store.set('run',JSON.stringify(run));
const load=(k,t)=>{$('#bar i').style.width=k*100+'%';if(t)$('#loadt').textContent=t;return new Promise(r=>setTimeout(r,30))};

const R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});
const S3=new THREE.Scene(),cam=new THREE.PerspectiveCamera(27,1,.1,170);let ratio=matchMedia('(pointer: coarse)').matches?1.6:2,wideZ=20,wideY=3;
let tall=false,follow=0;
function fit(){const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(ratio,devicePixelRatio||1,Math.sqrt(1.5e6/(w*h))));R.setSize(w,h,false);cam.aspect=w/h;tall=w/h<1;cam.fov=tall&&!cine?38:27;cam.updateProjectionMatrix();const t=Math.tan((tall?38:27)*PI/360),hw=tall?5.9:9.75;wideZ=Math.max(hw/(t*cam.aspect),4.15/t)+.8;const H=t*(wideZ-.8);wideY=tall?H*.12:Math.max(2.55,H-1.75);follow=Math.max(0,9.75-t*cam.aspect*(wideZ-.8))}
addEventListener('resize',fit);

let S,ball,shadow=[],men={},sara,match=null,mode='menu',T=0,cine=null,freeze=0,slow=0,shake=0,dim=0,goalT=0,exitS=null,paused=false;
const look=V(0,3,0),cpos=V(0,3,20),tp=V(),tl=V();
async function boot(){try{await Promise.race([Promise.all([document.fonts.load('900 40px Rubik','אב4'),document.fonts.load('700 40px Karantina','אב')]),new Promise(r=>setTimeout(r,3500))])}catch{}
 await load(.12,'מסדרים את הדשא');fit();S=buildStage(S3);S.scene=S3;ball=buildBall();S3.add(ball);
 for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshBasicMaterial({color:'#0c2a08',transparent:true,opacity:.34,depthWrite:false}));m.rotation.x=-PI/2;m.position.y=.02+i*.002;m.visible=false;S3.add(m);shadow.push(m)}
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
function warm(l){for(const o of l)o.visible=true;const F_=match?match.p.map(man):[];for(const m of F_){m.visible=true;m.hair(1);for(const c of['army','old','chair']){m.wear(c);cam.position.set(0,3,24);cam.lookAt(0,3,0);R.render(S3,cam)}}S.emit(20,0,1,0,{});S.tickP(.001);S.word('Z',0,1,0);S.gold(true,0);S.dome(true,0,0,0,0);if(sara)sara.visible=true;R.render(S3,cam);for(const o of l)o.visible=false;for(const m of F_)m.wear(null);if(sara)sara.visible=false;S.noWords();S.gold(false);S.dome(false);S.tickP(5)}
const img=k=>`img/${k}.webp`;

// ---------- interface
let picking='me';
function ui(){$('#lv').innerHTML=Object.entries(LEVELS).map(([k,l])=>`<button data-lv="${k}">${l.name}</button>`).join('');
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;audioOn();const D=b.dataset;if(D.pick){fx.ui();hush();voice(D.pick+'_g');if(picking=='foe'){opt.foe=D.pick;store.set('foe',opt.foe)}else{if(opt.foe==D.pick)opt.foe='?';opt.me=D.pick;store.set('me',opt.me);hello()}marks()}else if(D.who){fx.ui();picking=D.who;marks()}else if(D.mode){fx.ui();opt.mode=D.mode;store.set('mode',opt.mode);picking='me';marks()}else if(D.lv){opt.level=D.lv;store.set('level',opt.level);fx.ui();marks()}else if(D.act){fx.ui();acts[D.act]()}});
 marks()}
const DESC={one:'משחק אחד, דקה על השעון',race:'שבעה משחקים, 61 מנדטים, ממשלה אחת',cup:'רבע גמר, חצי גמר, גמר. מפסידים והולכים הביתה'};
function marks(){const on=(q,k,v)=>{for(const b of document.querySelectorAll(q))b.setAttribute('aria-pressed',b.dataset[k]==v)};const foe=picking=='foe';
 $('#pick').innerHTML=(foe?['?',...IDS.filter(k=>k!=opt.me)]:IDS).map(k=>`<button data-pick="${k}">${k=='?'?'<i>?</i><b>הפתעה</b>':`<img src="${img(k)}" alt=""><b>${CAST[k].name}</b>`}</button>`).join('');
 on('[data-pick]','pick',foe?opt.foe:opt.me);on('[data-lv]','lv',opt.level);on('[data-mode]','mode',opt.mode);on('[data-who]','who',picking);
 $('#who').hidden=opt.mode!='one';$('#wm').textContent=CAST[opt.me].name;$('#wf').textContent=opt.foe=='?'?'הפתעה':CAST[opt.foe].name;
 $('#pdesc').innerHTML=foe&&opt.foe=='?'?'יריב אחר בכל משחק':`<b>כוח מיוחד:</b> ${POWERS[foe?opt.foe:opt.me].desc}`;$('#mdesc').textContent=DESC[opt.mode];
 const c=run&&!run.done&&run.type==opt.mode;$('#cont').hidden=!c;if(c)$('#cont').textContent=`להמשיך עם ${CAST[run.me].name}`;
 $('#mute').setAttribute('aria-pressed',snd.mute);$('#mute').title=snd.mute?'להפעיל קול':'להשתיק'}
function hello(){const id=opt.me;need(id).then(m=>{if(mode=='menu'&&heroId()==id){m.kit(KIT.blue);m.wear(null);m.rotation.set(0,0,0);m.scale.setScalar(1);m.hair(.7);only(m)}}).catch(fail)}
const heroId=()=>document.body.dataset.screen=='tour'&&run?run.me:opt.me;
const rnd=l=>l[(Math.random()*l.length)|0];
const acts={play(){if(opt.mode=='one'){const f=opt.foe=='?'?rnd(IDS.filter(k=>k!=opt.me)):opt.foe;begin(opt.me,f,opt.level)}else{run=newRun(opt.mode,opt.me,opt.level,IDS);saveRun();tour()}},
 cont(){tour()},again(){begin(match.p[0].id,opt.foe=='?'&&match.over&&!run_?rnd(IDS.filter(k=>k!=opt.me)):match.p[1].id,lastLv,run_)},next(){const f=nextFoe(run);begin(run.me,f,runLevel(run),true)},after(){run_?tour():acts.again()},
 menu,pause:()=>pause(true),resume:()=>pause(false),skip:()=>{if(cine)cine.skip=true},mute:()=>{setMute(!snd.mute);marks()}};
const show=n=>document.body.dataset.screen=n;
function idleScene(n){hush();cageOff();mode='menu';music.soft=true;paused=false;match=null;cine=null;run_=false;keep=[];music.on=false;show(n);clearKeys();S.gold(false);S.dome(false);S.noWords();S.day=1;exitS=null;$('#big').className='';$('#stage').classList.remove('cine');cpos.set(2.9,2.6,13);only()}
function menu(){idleScene('menu');marks();hello()}
let party=0;
function tour(){idleScene('tour');const f=nextFoe(run),race=run.type=='race';party=run.done&&run.won?1:0;$('#tour').classList.toggle('won',!!party);
 $('#th').textContent=run.done?(run.won?(race?'יש ממשלה!':'הגביע שלך!'):race?'בחירות חוזרות':'הודחת'):race?'הדרך ל-61':['רבע גמר','חצי גמר','הגמר'][run.idx];
 $('#tb').innerHTML=race?seatsSvg(run,CAST,img):bracketHtml(run,CAST,img);
 $('#tl').textContent=run.done?(run.won?`${CAST[run.me].name} ${race?`עם ${run.seats} מנדטים. עכשיו רק נשאר להחזיק מעמד`:'לוקח את כולם'}`:race?`${run.seats} מנדטים לא מספיקים. פעם שישית זה תמיד עובד`:'בכנסת תמיד יש סיבוב נוסף'):race?`משחק ${run.idx+1} מתוך 7. ניצחון שווה 10 מנדטים, ועוד אחד על כל גול הפרש`:'מי שמפסיד הולך הביתה';
 $('#tn').hidden=!!run.done;if(f)$('#tn').innerHTML=`<img src="${img(f)}" alt=""><span>נגד ${CAST[f].name}</span>`;$('#tr').hidden=!run.done;
 const id=run.me;need(id).then(m=>{if(mode=='menu'&&heroId()==id){m.kit(KIT.blue);m.wear(null);m.scale.setScalar(1);m.hair(.7);only(m)}}).catch(fail);if(party){fx.win();fx.cheer(1)}else if(run.done)fx.lose()}
function pause(v){if(mode!='play'||match.over)return;if(v)hush();paused=v;show(v?'pause':'play');clearKeys()}
let run_=false,lastLv='mid',starting=false;
const fail=e=>{console.error(e);starting=false;$('#vs').className='';const t=$('#toast');t.textContent='משהו לא נטען. כדאי לבדוק את החיבור ולנסות שוב';t.className='on';setTimeout(()=>t.className='',3500);if(mode!='menu'||document.body.dataset.screen=='vs')menu()};
async function begin(me,foe,lv,inRun=false){if(starting)return;hush();warmVoices(['crowd',...[me,foe].flatMap(k=>[k+'_g',k+'_p',...({bibi:['sara_p','sara_e'],fei:['fei_1','fei_2','fei_3'],gvir:['gvir_s']}[k]||[])]),me+'_l']);starting=true;const t0=performance.now();clearKeys();keep=[me,foe];music.on=false;match=null;cine=null;mode='wait';paused=false;exitS=null;
 for(const[i,k]of[[0,me],[1,foe]]){const e=$('#v'+i);e.querySelector('img').src=img(i?k+'_r':k);e.querySelector('b').textContent=CAST[k].name}$('#vs').className='on';show('vs');fx.versus();await new Promise(r=>setTimeout(r,60));
 try{const a=await need(me,KIT.blue),b=await need(foe,KIT.red);if(me=='bibi'||foe=='bibi')await need('sara');
 lastLv=lv;run_=inRun;S.day=1;S.gold(false);S.dome(false);S.noWords();freeze=slow=0;a.kit(KIT.blue);b.kit(KIT.red);for(const m of[a,b]){m.wear(null);m.scale.setScalar(1);m.rotation.set(0,0,0)}
 match=new Match(me,foe,lv,onEv);warm(props(a,b,S));only(a,b);thin()}catch(e){return fail(e)}
 const wait=(window.testing?0:1500)-(performance.now()-t0);if(wait>0)await new Promise(r=>setTimeout(r,wait));
 goalT=0;acc=0;cpos.set(0,wideY+2,wideZ+7);look.set(0,wideY,0);match.p.forEach((p,i)=>{const h=$('#h'+i);h.querySelector('img').src=img(p.i?p.id+'_r':p.id);h.querySelector('b').textContent=CAST[p.id].name});hud(true);
 starting=false;mode='play';show('play');fit();$('#vs').className='off';setTimeout(()=>{if(!starting)$('#vs').className=''},400);music.soft=false;music.on=true;music.fast=false;if(document.hidden)pause(true)}
const thin=()=>{for(const m of cast())m.hair(tall||innerWidth<1000?.2:.3)};
let bigT;function big(t,c=''){const b=$('#big');b.textContent=t;b.className='';void b.offsetWidth;b.className='on '+c;clearTimeout(bigT);bigT=setTimeout(()=>b.className='',{goal:1900,hit:750,squash:850,power:1100}[c]||1250)}
const bub=[];function say(m,t,d=1){const e=document.createElement('div');e.className='bub';e.textContent=t;$('#stage').append(e);bub.push({m,e,t:d+.25})}
const man=p=>men[p.id];
function onEv(k,a,b){const B=match&&match.ball;switch(k){
 case'whistle':fx.whistle();break;case'jump':fx.jump();S.emit(6,a.x,.05,0,{ring:1,sp:1.6,size:.07,c:['#d9cfae','#9fd07f'],life:.35});break;case'land':a.sq=1;break;case'swing':fx.swing();break;
 case'kick':fx.kick(1);shake=Math.max(shake,.08);S.emit(12,B.x,B.y,.3,{sp:4,size:.09,c:['#fff','#ffe27a'],life:.35});break;
 case'head':fx.head();a.sq=.6;break;case'hit':fx.kick(.6);S.emit(10,a.x-a.s*.5,1,.4,{sp:3,size:.1,c:['#ffd23f','#fff'],life:.35});break;case'bounce':if(a>2.2)fx.bounce(Math.min(1,a/12));break;case'post':fx.post();fx.ooh();shake=Math.max(shake,.12);break;
 case'ready':if(!a.i){fx.ready();$('#bp').classList.add('pop')}break;case'tick':fx.tick();music.fast=true;break;
 case'golden':music.fast=true;fx.whistle(2);big('שוויון! גול זהב','vs');break;
 case'pop':fx.pop();S.emit(16,a.x,.4,0,{sp:4,size:.12,c:['#fff','#ffe27a'],life:.4});break;
 case'back':man(a).wear(null);break;case'blocked':fx.shield();fx.ooh();S.pg=1;S.emit(24,b.x+b.dir*1.6,1.6,.4,{sp:5,size:.14,c:['#ffd95a','#fff'],life:.5});break;case'shield':fx.shield();S.pg=1;break;case'fxend':fx.pop();S.emit(18,a.x,1.2,.4,{sp:4,size:.13,c:['#fff','#ffe27a'],life:.45});break;
 case'goal':{fx.whistle(1);fx.cheer(1);roar(.95);setTimeout(()=>{if(match&&!cine&&mode=='play')voice(a.id+'_g')},420);S.hitNet(b);S.excite=1.4;big('גוווול!','goal');slow=.3;shake=.35;goalT=0;S.emit(110,b*6.6,4.6,.5,{sp:6,up:5,w:3,h:2,size:.15,flat:1,c:['#1a4fe0','#fff','#e8372c','#ffd23f','#2ec27e'],life:2.2,g:4.5,drag:1.2});say(man(a),LINES[a.id].goal,1.7);break}
 case'power':startCine(a);break;case'over':end();break}}
function startCine(p){hush();const o=match.p[1-p.i];for(const e of bub)e.t=0;
 cine={t:0,p,s:powerScene(p.id,W,{p,m:man(p)},{p:o,m:man(o)})};W.match=match;exitS=null;for(const m of cast())m.hair(.75);cineBall=null;clearKeys(true);$('#stage').classList.add('cine');music.on=false;S.excite=.6;fit()}
const W={get S(){return S},extra:{get sara(){return sara}},match:null,cam(x,y,z,a,b,c,e){tp.set(x,y*1.1,z*1.06);tl.set(a,b*1.12,c);cineE=e},say,big,shake:v=>{shake=Math.max(shake,v)},flash(){const f=$('#flash');f.className='';void f.offsetWidth;f.className='on'},freeze:v=>{freeze=v},exit(s,x,d){exitS={x,d,t:0}},prop(x,y){cineBall=x===null?null:[x,y]}};let cineE=.1,cineBall=null;
function endCine(){hush();const c=cine;cine=null;fit();thin();c.s.end();$('#stage').classList.remove('cine');for(const e of bub)e.t=0;music.on=true;clearKeys(true)}
function end(){music.on=false;fx.whistle(3);const[a,b]=match.score,w=a>b,M=match;if(run_){advance(run,a,b);saveRun()}
 setTimeout(()=>{if(mode!='play'||match!=M)return;show('end');w?fx.win():fx.lose();const me=M.p[0].id;$('#et').textContent=w?'ניצחת!':'הפסדת';$('#es').textContent=`${a} : ${b}`;$('#ei').src=img(M.p[w?0:1].id);$('#el').textContent=(w?'':`"\u2068${LINES[me].say}\u2069" `)+LINES[me][w?'win':'lose'];setTimeout(()=>{if(match==M)voice(me+(w?'_g':'_l'))},w?900:1000);if(w)roar(.8);const n=(+store.get('wins',0)||0)+(w?1:0);store.set('wins',n);
  $('#ea').textContent=run_?'ממשיכים':'עוד משחק';$('#em').hidden=run_;$('#ew').textContent=run_?(run.type=='race'?`+${run.res.at(-1).got} מנדטים`:''):n?`ניצחונות עד עכשיו: ${n}`:''},1300)}
let hs='',lastK=-1;function hud(f){const m=match,t=m.golden?'זהב':Math.ceil(m.time),k=[m.score,t].join();if(k!=hs||f){hs=k;$('#s0').textContent=m.score[0];$('#s1').textContent=m.score[1];$('#tm').textContent=t;$('#tm').className=m.golden||m.time<10?'hot':''}
 m.p.forEach((p,i)=>{const e=$('#h'+i);e.querySelector('i').style.transform=`scaleX(${p.power.toFixed(3)})`;e.classList.toggle('full',p.power>=1)});const b=$('#bp'),q=m.p[0].power;const kd=Math.floor(q*24)*15;if(kd!=lastK){lastK=kd;b.style.setProperty('--k',kd+'deg')};b.classList.toggle('full',q>=1);if(q<1)b.classList.remove('pop')}

// ---------- controls
const held={};const act={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'j',KeyW:'j',Space:'k',KeyX:'p',ShiftLeft:'p',ShiftRight:'p'};
function clearKeys(soft){if(!soft)for(const k in held)held[k]=new Set();if(match)Object.assign(match.p[0].in,{k:0,p:0});for(const b of document.querySelectorAll('.pad button'))if(!soft)b.classList.remove('dn')}
for(const k of'lrjkp')held[k]=new Set();
const press=(a,id)=>{if(cine){if(cine.t>1&&(a=='k'||a=='p'))cine.skip=true}if(!match||mode!='play'||paused)return;held[a].add(id);if((a=='k'||a=='p')&&!cine)match.p[0].in[a]=1;if(a=='j')match.p[0].jb=.14},rel=(a,id)=>held[a].delete(id);
addEventListener('keydown',e=>{const a=act[e.code];if(e.code=='Escape'||e.code=='KeyP'){if(mode=='play'&&!match.over){e.preventDefault();pause(!paused)}return}if(e.code=='Enter'&&!e.target.closest?.('button')){const q=document.body.dataset.screen;if(q=='menu')acts.play();else if(q=='end')acts.after();else if(q=='tour'&&run&&!run.done)acts.next();return}if(!a||mode!='play'||paused||document.body.dataset.screen!='play')return;e.preventDefault();audioOn();if(!e.repeat)press(a,e.code)});
addEventListener('keyup',e=>{const a=act[e.code];if(a)rel(a,e.code)});addEventListener('blur',()=>{clearKeys();if(mode=='play'&&!match.over&&!window.testing)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='play'&&!match.over)pause(true)});
{const pad=$('#pads'),map=new Map();const at=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-k]');return b||null};
 const set=(id,b)=>{const o=map.get(id);if(o==b)return;if(o){o.classList.remove('dn');rel(o.dataset.k,id)}if(b){map.set(id,b);b.classList.add('dn');press(b.dataset.k,id)}else map.delete(id)};
 pad.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();audioOn();try{b.releasePointerCapture(e.pointerId)}catch{}set(e.pointerId,b)});
 addEventListener('pointermove',e=>{const o=map.get(e.pointerId);if(!o)return;const b=at(e);if(b&&b!=o&&'lr'.includes(b.dataset.k)&&'lr'.includes(o.dataset.k))set(e.pointerId,b)});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>set(e.pointerId,null));
 document.addEventListener('contextmenu',e=>e.preventDefault());/* holding a finger down must never open the phone's magnifier, text selection or zoom */for(const n of['selectstart','dragstart','gesturestart','gesturechange','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});document.addEventListener('touchstart',e=>{const s=document.body.dataset.screen,t=e.target;if(e.touches.length>1||t.closest('[data-k]')||(s=='play'&&!t.closest('button')))if(e.cancelable)e.preventDefault()},{passive:false});document.addEventListener('touchmove',e=>{if(document.body.dataset.screen=='play')e.preventDefault()},{passive:false})}

// ---------- drawing the match
const mix=(a,b)=>a===undefined||Math.abs(a-b)>1?b:a+(b-a)*alpha;let alpha=1;
function drawMan(p,dt){const X=mix(p.px,p.x),Y=mix(p.py,p.y),m=man(p),B=match.ball,o=match.p[1-p.i];p.sq=Math.max(0,p.sq-dt*5);m.visible=true;const st=p.stun,fk=p.fx&&p.fx.k;m.wear(st?(st.k=='out'&&st.w&&!st.back?st.w:null):fk=='old'?'old':fk=='immune'?'chair':null);m.kit(fk=='switch'?KIT.half:p.i?KIT.red:KIT.blue);
 if(st&&st.k=='flat'){m.position.set(p.x,.02,0);m.rotation.set(0,0,0);const w=st.t<.7?Math.sin(st.t*45)*.05:0;flatten(m,1-w*2);m.pose({aL:[0,1.5],aR:[0,1.5],lL:[0,.4],lR:[0,.4]});m.face({X:1,m:.45,s:-.5});return}
 if(st&&st.k=='sleep'){const br=1+Math.sin(T*3)*.02;m.position.set(p.x,.62,0);m.scale.setScalar(br);m.rotation.set(0,-st.d*.35,-st.d*PI/2*.96);m.pose(P.lie());m.face({s:.2,brow:.35,open:0});if(Math.random()<dt*1.6)S.word('Z',p.x+st.d*1.6,1.7,.8,{vx:st.d*.35,vy:.8,life:1.3,size:1+Math.random()*.6,c:'#bfe0ff'});return}
 if(st&&st.k=='cage'){const g=cage(S3),up=st.t<.4?(.4-st.t)*22:0;g.visible=true;g.position.set(p.x,up,0);m.position.set(p.x,0,.1);m.scale.setScalar(1);caged(m,T);return}
 if(st&&st.k=='out'&&!st.w&&!st.back){m.position.set(X,Y,p.z);m.scale.setScalar(1);const go=Math.abs(p.x)<11;m.rotation.set(0,go?p.s*1.12:-p.s*.9,0);m.pose(P.sad(T));m.face({s:-1,raise:.7,brow:-.5,open:.8});return}
 if(st&&st.k=='out'){m.position.set(X,Y,p.z);m.scale.setScalar(1);const d=Math.sign(p.vx||1);m.rotation.set(0,d*1.12,0);m.pose(st.back?P.run(p.run*1.6):P.march(p.run));m.face(st.back?{m:.7,s:.8}:{open:1.1,m:.3,s:-.5,raise:.6});return}
 const k=m.scale.y;m.scale.setScalar(Math.abs(1-k)<.01?1:k+(1-k)*Math.min(1,dt*14));m.position.set(X,Y,0);
 const scored=match.state=='goal'&&match.last==(p.i?1:-1),lost=match.state=='goal'&&!scored,won=match.over&&match.score[p.i]>match.score[1-p.i];
 let ry=p.dir*1.12,pose,f;const mv=Math.abs(p.vx);
 if(fk=='immune'&&!scored&&!lost){pose=P.sit(T);ry=p.dir*.95;f={s:.8,m:.12}}else if(fk=='old'&&!scored&&!lost){pose=p.kick>0?P.kick(1-(p.kcd-.02)/.32,P.old(p.run,T)):P.old(p.run*1.6,T);f={s:-1,raise:.7,brow:-.5,open:.8}}
 else if(scored||won){ry=p.dir*.35;pose=P.cheer(T);f={m:.9,s:1,raise:.6}}else if(lost||match.over){ry=p.dir*.55;pose=P.sad(T);f={s:-1,raise:.7,brow:-.5,open:.8}}
 else{pose=!p.ground?P.jump(p.vy):mv>.6?P.run(p.run*(Math.sign(p.vx)==p.dir?1:-1),Math.min(1,mv/5)):P.idle(T+p.i*2);if(p.kick>0||p.kcd>.22)pose=P.kick(1-(p.kcd-.02)/.32,pose);pose.sq=(pose.sq||0)+p.sq*.22;
  const gx=clamp((B.x-p.x)*p.dir/5,-.6,.6),gy=clamp((B.y-1.6)/4,-.8,.8);f={gx,gy,s:.2,brow:.35,m:p.kick>0?.55:0,teeth:p.kick>0?1:0};if(p.hx>.2)f={m:.7,s:-.6,raise:.8,open:.3};const danger=B.vx*p.s>6&&B.x*p.s>2;if(danger)f={...f,m:.5,raise:.9,open:1.3,brow:-.2};if(Math.sin(T*1.9+p.i*2)>.985)f.open=0}
 m.rotation.x=m.rotation.z=0;m.rotation.y=lerp(m.rotation.y,ry,Math.min(1,dt*12));m.pose(pose);m.face(f)}
function hot(dt){if(!match)return;for(const p of match.p){if(p.power>=1&&!p.stun&&!cine&&Math.random()<dt*34){S.emit(1,p.x+(Math.random()-.5)*1.3,.1+Math.random()*.8,.35,{sp:.3,up:2.2,size:.11,g:-3,c:p.i?['#ff7a2f','#ffd23f']:['#ffd23f','#7fb4ff'],life:.6})}}
 const B=match.ball,v=Math.hypot(B.vx,B.vy);if(!cine&&v>11&&Math.random()<dt*70)S.emit(1,B.x,B.y,-.1,{sp:.1,up:0,size:.17,g:0,c:['#ffffff'],life:.25})}
const mu=V();
function frame(dt){T+=dt;const raw=dt;
 if(mode=='play'&&match&&!paused){
  if(freeze>0){freeze-=dt;dt=0}
  if(slow>0){slow-=raw;dt*=.38}
  if(cine){cine.t+=dt;const c=cine;if(c.t>=c.s.dur||c.skip){endCine()}else c.s.step(c.t,dt)}
  if(!cine){const I=match.p[0].in;I.l=held.l.size?1:0;I.r=held.r.size?1:0;I.j=held.j.size?1:0;acc=Math.min(acc+dt,.1);while(acc>=1/120&&!cine){match.step(1/120);acc-=1/120}alpha=acc*120;if(!cine){cageOff();match.p.forEach(p=>drawMan(p,raw))}hud()}
  hot(dt)}
 else if(mode=='menu'){const a=men[heroId()],w=innerWidth>innerHeight;ball.position.set(w?1.0:.95,BR,1.1);ball.rotation.y=T*.6;if(a){a.position.set(w?-.35:0,0,0);a.rotation.y=(w?.35:.12)+Math.sin(T*.8)*.12;a.pose(party?P.cheer(T):P.idle(T));a.face(party?{m:.9,s:1,raise:.6}:{s:.8,m:.1+Math.max(0,Math.sin(T*2.2))*.15,gx:Math.sin(T*.7)*.4,open:Math.sin(T*1.7)>.985?0:1})}if(party&&Math.random()<raw*30)S.emit(3,(Math.random()-.5)*8,6.5,-.5,{sp:1,up:0,size:.15,flat:1,c:['#1a4fe0','#fff','#ffc91f','#e8372c'],life:2.6,g:2,drag:1})}
 if(exitS&&!cine){exitS.t+=raw;const e=exitS,s=sara;s.visible=true;s.rotation.y=-e.d*1.12;s.position.set(e.x-e.d*e.t*5.6,0,-1.2);s.pose(P.run(T*13));s.face({s:.9,m:.15});if(Math.abs(s.position.x)>12){s.visible=false;exitS=null}}
 // ball, shadows
 if(match){const B=match.ball;ball.visible=!cine||!!cineBall;if(cine&&cineBall)ball.position.set(cineBall[0],cineBall[1],.3);else ball.position.set(mix(B.px,B.x),mix(B.py,B.y),0);ball.rotation.set(0,0,cine?-T*12:B.rot);if(!cine){const q=match.p.find(p=>p.fx&&p.fx.k=='immune');S.dome(!!q&&match.state!='goal',q?mix(q.px,q.x):0,q?q.y:0,T,raw);S.gold(match.p.some(p=>p.fx&&p.fx.k=='switch'),T)}}else ball.visible=true;
 [[match?man(match.p[0]):men[heroId()],.8],[match?man(match.p[1]):null,.8],[ball,.42]].forEach(([o,r],i)=>{if(!o){shadow[i].visible=false;return}const y=o.position.y-(o==ball?BR:0);shadow[i].position.x=o.position.x;shadow[i].position.z=o.position.z+.05;const k=clamp(1-y/9,.15,1);shadow[i].scale.set(r*k*(o.scale.x),r*k*.55,1);shadow[i].visible=o.visible&&!(o==ball&&cine)});
 // camera
 let e;if(cine){e=1-Math.pow(1-Math.min(.98,cineE),raw*60);if(cineE>=1)e=1;cpos.lerp(tp,e);look.lerp(tl,e)}
 else if(mode=='menu'){const w=innerWidth>innerHeight;tp.set(w?2.6:.1,2.0,w?9.2:12.5);tl.set(w?2.2:.1,w?1.7:-.35,0);cpos.lerp(tp,Math.min(1,raw*4));look.lerp(tl,Math.min(1,raw*4))}
 else{const bx=match?match.ball.x:0,fx_=match&&tall?clamp(bx*.6+match.p[0].x*.4,-follow,follow):0;if(tall)tp.set(fx_,wideY+.9,wideZ),tl.set(fx_,wideY,0);else tp.set(bx*.10,wideY+.7,wideZ),tl.set(bx*.06,wideY,0);if(match&&match.state=='goal'&&!tall){const k=clamp(wideZ-4.5,12,26);tp.set(match.last<0?1.4:-1.4,wideY+.3,k);tl.set(match.last<0?1.4:-1.4,wideY-.4,0)}const q=1-Math.exp(-raw*5);cpos.lerp(tp,q);look.lerp(tl,q)}
 shake=Math.max(0,shake-raw*1.3);cam.position.copy(cpos);if(shake>0&&!still)cam.position.add(mu.set((Math.random()-.5)*shake*.7,(Math.random()-.5)*shake*.7,0));cam.lookAt(look);
 // portrait phones: pull the film camera back so faces still fit
 if(cine&&cam.aspect<1.2){cam.position.sub(look).multiplyScalar(Math.min(1.9,1.35/cam.aspect)).add(look)}
 dim=lerp(dim,cine?1:0,Math.min(1,raw*7));S.dim(dim);
 S.tick(T,raw);S.tickP(paused?0:dt);S.tickW(paused?0:dt);
 for(let i=bub.length-1;i>=0;i--){const b=bub[i];b.t-=raw;if(b.t<=0||mode=='menu'){b.e.remove();bub.splice(i,1);continue}mu.set(0,3.0*b.m.scale.y,0).add(b.m.position).project(cam);const w=b.w||(b.w=b.e.offsetWidth/2+8);b.e.style.transform=`translate(${clamp((mu.x*.5+.5)*innerWidth,w,innerWidth-w)}px,${Math.max(cine?innerHeight*.09+50:118,(-mu.y*.5+.5)*innerHeight)}px) translate(-50%,-100%)`}}
let acc=0,lt=0,slowN=0,cnt=0,best=1,tries=0,settled=false;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(t){requestAnimationFrame(loop);const raw=(t-lt)/1000||.016;lt=t;frame(Math.min(raw,.05));R.render(S3,cam);
 // if the device struggles, trade sharpness for speed, quickly
 if(!window.testing&&raw<.3){cnt++;slowN+=raw;if(cnt>=40){const av=slowN/cnt;if(!settled&&av>.0195&&ratio>.7){if(av<best*.9||!tries){tries++;best=av;ratio=Math.max(.7,R.getPixelRatio()-.25)}else{settled=true;ratio=Math.min(2,R.getPixelRatio()+.25*tries)}/* no gain (battery saver, say): keep it sharp */fit()}cnt=slowN=0}}}
window.T_={get match(){return match},get cine(){return cine},frame,render:()=>R.render(S3,cam),begin,need,R,S3,cam,get S(){return S},get run(){return run},set run(v){run=v},tour,acts,opt,held,info:()=>R.info.render,men,get mode(){return mode},startCine};
boot().catch(e=>{console.error(e);const l=$('#loadt');if(l)l.textContent='המשחק לא נטען. כדאי לרענן את הדף. ('+e.message+')'});
