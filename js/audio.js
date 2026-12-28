// Effects and music are synthesised here. The spoken lines and the goal roar are small files in voice/ (generic made-up voices, not the real people's).
let A=null,out,mus,noiseB,crowdG,bed,vox;export const snd={mute:false};
const now=()=>A.currentTime;
export function audioOn(){if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;/* without this an iPhone on silent plays nothing */try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}A=new C();out=A.createGain();out.gain.value=snd.mute?0:.9;const cp=A.createDynamicsCompressor();out.connect(cp);const up=A.createGain();up.gain.value=1.2;cp.connect(up);/* rounds off the loudest moments instead of letting them crackle */const lim=A.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++){const x=(i/1024-1)*2,a=Math.abs(x);cv[i]=Math.sign(x)*(a<.6?a:.6+.34*Math.tanh((a-.6)/.34))}lim.curve=cv;const half=A.createGain();half.gain.value=.5;up.connect(half);half.connect(lim);lim.connect(A.destination);mus=A.createGain();mus.gain.value=.42;bed=A.createGain();vox=A.createGain();vox.gain.value=1.5;mus.connect(bed);bed.connect(out);vox.connect(out);
  noiseB=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const c=A.createBufferSource();c.buffer=noiseB;c.loop=true;const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=620;f.Q.value=.5;crowdG=A.createGain();crowdG.gain.value=.035;c.connect(f);f.connect(crowdG);crowdG.connect(bed);c.start();const l=A.createOscillator(),lg=A.createGain();l.frequency.value=.23;lg.gain.value=.012;l.connect(lg);lg.connect(crowdG.gain);l.start()}
 if(A.state!='running')A.resume()?.catch?.(()=>{})}
// phones only allow sound from a finished touch, and may cut it after a call or a switch of app: every touch wakes it again
for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,e=>{if(e.isTrusted&&(!A||A.state!='running'))audioOn()},{capture:true,passive:true});
const raw={},buf={},live={};
// fetched quietly in the background, decoded on first use
export function loadVoices(ids){for(const k of ids)raw[k]||=fetch(`voice/${k}.mp3`).then(r=>r.ok?r.arrayBuffer():null).catch(()=>{delete raw[k];return null})}
const sound=k=>buf[k]||=(loadVoices([k]),raw[k].then(b=>b?A.decodeAudioData(b.slice(0)):null).catch(()=>null).then(b=>{if(!b)delete buf[k];return b}));
// one line at a time from each speaker; music and crowd step back while someone talks
export function voice(k,v=1){if(!A||snd.mute)return;const who=k.split('_')[0],t0=performance.now(),me=live[who]={s:null};sound(k).then(b=>{if(!b||live[who]!=me||A.state!='running'||performance.now()-t0>900||snd.mute)return;const s=A.createBufferSource(),g=A.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(vox);s.start();me.s=s;me.g=g;me.end=now()+b.duration;duck();window.said?.push([k,+now().toFixed(2)])})}
function duck(){const e=Math.max(0,...Object.values(live).map(l=>l.end||0));bed.gain.cancelScheduledValues(now());bed.gain.setTargetAtTime(.38,now(),.05);bed.gain.setTargetAtTime(1,Math.max(e,now()),.18)}
export function hush(){if(!A)return;for(const k in live){const l=live[k];if(l.s){try{l.g.gain.setTargetAtTime(0,now(),.03);l.s.stop(now()+.15)}catch{}}delete live[k]}bed.gain.cancelScheduledValues(now());bed.gain.setTargetAtTime(1,now(),.1)}
export function roar(v=1){if(!A||A.state!='running')return;const t0=now();sound('crowd').then(b=>{if(!b||now()-t0>.5)return;const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.playbackRate.value=.95+Math.random()*.1;g.gain.value=v;s.connect(g);g.connect(bed);s.start();window.said?.push(['crowd',+now().toFixed(2)])})}
export const warmVoices=ids=>{loadVoices(ids);if(A)ids.forEach(sound)};
export function setMute(m){snd.mute=m;if(out)out.gain.setTargetAtTime(m?0:.9,now(),.02)}
const env=(g,t,a,pk,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function tone(f0,f1,d,v,type='sine',at=0,dst){if(!A)return;const t=now()+at,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);env(g,t,.004,v,d);o.connect(g);g.connect(dst||out);o.start(t);o.stop(t+d+.05)}
function noise(d,v,type,f0,f1,at=0,q=.8,dst){if(!A)return;const t=now()+at,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noiseB;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,.004,v,d);s.connect(f);f.connect(g);g.connect(dst||out);s.start(t,Math.random());s.stop(t+d+.05)}
export const fx={
 say:voice,
 // s: how clean the strike was. leather slap on top, a body thump under it, and on a big one a deep boom with a rush of air
 kick(p=1,s=.35){const q=.94+Math.random()*.12;tone((175+70*s)*q,46,.15+.06*s,(.5+.22*s)*p);noise(.028,(.3+.25*s)*p,'highpass',2600,2200);noise(.075,(.38+.2*s)*p,'bandpass',1500*q,420,.002,1.1);if(s>.6){tone(98,32,.3,.6*p,'sine',.006);noise(.32,.2*p,'bandpass',1100,260,.03,1.2)}},
 swing(){noise(.13,.12,'bandpass',700,2200,0,1.4)},
 bounce(p=.5){tone(240,120,.09,.28*p);noise(.03,.12*p,'highpass',1800,1800)},
 head(){tone(330,150,.1,.3);noise(.03,.16,'bandpass',1200,900)},
 post(){for(const f of[620,1187,1730])tone(f,f*.99,.55,.12,'triangle')},
 jump(){tone(260,520,.13,.12,'triangle')},
 whistle(n=1){for(let i=0;i<n;i++){for(let k=0;k<8;k++)tone(2350+(k%2)*170,2350+(k%2)*170,.035,.10,'square',i*.36+k*.03)}},
 cheer(big=1){if(!A)return;crowdG.gain.cancelScheduledValues(now());crowdG.gain.setValueAtTime(.05,now());crowdG.gain.linearRampToValueAtTime(.3*big,now()+.18);crowdG.gain.exponentialRampToValueAtTime(.035,now()+2.6);for(let i=0;i<5;i++)tone(700+Math.random()*700,1100+Math.random()*500,.4,.018*big,'sawtooth',Math.random()*.5)},
 ooh(){if(!A)return;crowdG.gain.cancelScheduledValues(now());crowdG.gain.setValueAtTime(.05,now());crowdG.gain.linearRampToValueAtTime(.15,now()+.15);crowdG.gain.exponentialRampToValueAtTime(.035,now()+1)},
 ready(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.13,.11,'square',i*.06))},
 power(){noise(.9,.35,'bandpass',180,3200,0,1.2);tone(60,240,.9,.35,'sawtooth');tone(90,40,.8,.5,'sine',.85)},
 heel(k=1){tone(1500,700,.04,.32*k,'square');tone(120,45,.22,.6*k);noise(.05,.3*k,'highpass',2500,1500)},
 boom(){tone(150,28,.7,.9);noise(.5,.65,'lowpass',3200,160)},
 fly(){tone(300,2200,.85,.16,'triangle')},fall(){tone(2000,220,.62,.16,'triangle')},twinkle(){tone(2100,2100,.3,.1);tone(3150,3150,.45,.09,'sine',.08)},
 squash(){tone(140,30,.4,.9);noise(.22,.6,'lowpass',1500,200);noise(.35,.3,'bandpass',500,1600,.06,5)},
 pop(){tone(200,1100,.12,.4);noise(.05,.2,'highpass',2000,3000)},
 paper(){noise(.45,.3,'bandpass',1500,4200,0,.7)},stamp(){tone(110,40,.3,.9);noise(.12,.5,'lowpass',1800,300)},
 drum(){[0,.18,.27,.36,.54,.72,.81,.9].forEach((t,i)=>noise(.08,i%4?.13:.26,'highpass',1700,1500,t))},
 spin(){noise(.9,.3,'bandpass',500,3600,0,2);tone(220,900,.8,.12,'triangle')},
 blip(i=0){tone([392,440,330,349][i%4],[392,440,330,349][i%4]*.97,.09,.09,'triangle')},
 lullaby(){[784,659,659,784,659,659,784,880,784,659].forEach((f,i)=>{tone(f,f,.42,.07,'sine',i*.24);tone(f*2,f*2,.25,.04,'sine',i*.24)})},
 tock(i=0){tone(i%2?1500:1900,i%2?1400:1800,.035,.22,'square');noise(.02,.12,'highpass',4000,4000)},
 creak(){tone(240,330,.3,.12,'sawtooth');tone(330,210,.35,.1,'sawtooth',.32)},
 siren(n=4){for(let i=0;i<n;i++){tone(620,1180,.3,.075,'sawtooth',i*.6);tone(1180,620,.3,.075,'sawtooth',i*.6+.3)}},
 skid(){noise(.5,.3,'bandpass',2600,1500,0,6);tone(1500,900,.45,.07,'sawtooth')},
 clang(){for(const f of[310,742,1163,1811])tone(f,f*.985,.8,.17,'triangle');noise(.1,.5,'highpass',1800,1200)},
 shutter(){noise(.03,.4,'highpass',3000,3000);noise(.04,.35,'highpass',2200,2200,.07)},
 party(){for(let i=0;i<16;i++){const t=i*.167;tone(150,45,.12,.5,'sine',t);noise(.05,.16,'highpass',6000,6000,t+.083);const f=[330,392,440,392,330,294,330,392][i%8]*(i>7?1.5:1);tone(f,f,.13,.12,'square',t);tone(f/2,f/2,.13,.12,'triangle',t+.083)}},
 versus(){tone(70,36,.9,.7);noise(.5,.4,'lowpass',2400,200);noise(.35,.25,'bandpass',600,3000,.0,1.5);tone(196,196,.5,.14,'sawtooth',.12);tone(294,294,.5,.12,'sawtooth',.12)},
 shield(){tone(1300,2600,.22,.16,'triangle');tone(660,1320,.3,.12,'sine')},
 tick(){tone(980,980,.05,.12,'square')},ui(){tone(620,820,.07,.1,'triangle')},
 lose(){[392,370,349,294].forEach((f,i)=>tone(f,f*.98,.3,.13,'triangle',i*.2))},win(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,f,.22,.12,'square',i*.13))},
 scream(p=170,d=.9){if(!A)return;const t=now(),o=A.createOscillator(),l=A.createOscillator(),lg=A.createGain(),g=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(p,t);o.frequency.linearRampToValueAtTime(p*1.5,t+d*.3);o.frequency.linearRampToValueAtTime(p*1.2,t+d);l.frequency.value=7;lg.gain.value=9;l.connect(lg);lg.connect(o.frequency);env(g,t,.04,.7,d);for(const q of[760,1250]){const b=A.createBiquadFilter();b.type='bandpass';b.Q.value=7;b.frequency.value=q;o.connect(b);b.connect(g)}g.connect(out);o.start(t);l.start(t);o.stop(t+d+.1);l.stop(t+d+.1)},
};
// a small marching loop; speeds up near the end of the match
const BASS=[110,110,165,110,98,98,147,98,87,87,131,87,98,98,147,123],LEAD=[440,0,523,0,494,440,0,392,349,0,440,0,392,0,494,587];let step=0,next=0;export const music={on:false,soft:false,fast:false};
setInterval(()=>{if(!A||A.state!='running'||document.hidden||!(music.on||music.soft)){next=0;return}mus.gain.value=music.on?.42:.24;if(!next)next=now()+.05;while(next<now()+.2){const d=music.fast?.125:.155,at=next-now(),i=step%64;const b=BASS[(i>>2)%16];if(i%2==0)tone(b*(i%4==2?2:1),b*(i%4==2?2:1),d*.9,.30,'triangle',at,mus);if(i%8==0)tone(130,42,.14,.6,'sine',at,mus);if(i%8==4)noise(.09,.26,'highpass',1600,1400,at,.8,mus);if(i%2)noise(.025,.09,'highpass',7000,7000,at,.8,mus);const l=LEAD[(i>>1)%16];if(i%2==0&&l&&(step>>6)%2)tone(l,l,d*1.4,.10,'square',at,mus);next+=d;step++}},50);
