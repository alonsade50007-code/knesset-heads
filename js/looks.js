import {V,ss} from './util.js';
const back=[[1.62,-.1],[1.72,.09],[2.0,.06],[2.3,-.28],[3.15,-.4]];
const n3=(r)=>V(r()-.5,r()-.5,r()-.5);
// flows: p root (H units), a angle, N normal
const fwd=(up,m)=>(p,a,N,r)=>N.clone().multiplyScalar(up).add(V(p.x*.5,-.15,.75)).addScaledVector(n3(r),m);
const down=(up,m)=>(p,a,N,r)=>N.clone().multiplyScalar(up).add(V(0,-1,-.15)).addScaledVector(n3(r),m);
const top=y=>p=>p.y>y;const side=(y)=>p=>p.y<y;
// drape fields: forward over the crown, then down the forehead
const fringe=(x=0,sp=.5)=>(q,a,k,j)=>V(x+j*sp+q.x*.25,lerp(-.15,-1,ss(.1,.6,k)),lerp(1,.35,k));
const crown=(x=0,sp=.6)=>(q,a,k,j)=>V(x*.7+j*sp+q.x*.35,q.z<-.6?.35:-.1,1);
const lerp=(a,b,k)=>a+(b-a)*k;
export const H2={
 shalo:{data:'shalo',seed:21,skin:'#e6b190',blush:'#d97a62',blushA:.26,noseRed:.12,bags:.24,shadow:'#93543d',hair:'#251812',browY:-.03,eye:'#3d2417',lip:'#cf7f77',lipT:1.05,lid:.92,eyeS:1.2,eyeV:1.1,browC:'#2a1a13',browA:.6,browN:200,browT:.6,browFlat:.35,cheekShade:.22,fold:.05,
  line:[[0,.42],[.35,.415],[.7,.39],[.9,.29],[1.04,.13],[1.16,-.01],[1.33,-.12],...back],lineN:.035,sideFade:[-.12,.12],capY:.1,vol:[[.06,.02],[.18,.075],[.32,.135],[.46,.17],[.6,.165],[.7,.13]],backV:.08,rough:.05,clump:5,edge:.07,gloss:.55,
  strands:[{n:1300,len:.34,w:.014,at:1.0,lift:.08,curl:1.2,cf:8,drape:crown(-.35,1.0),where:top(.3),seg:9},
   {n:430,len:.3,w:.0145,at:1.0,end:.06,lift:.09,curl:1.15,cf:8,drape:(q,a,k,j)=>V(-.7+j*1.3+q.x*.2,lerp(.05,-.8,ss(.25,.85,k)),lerp(1,.4,k)),where:(p,a,r)=>p.y>.42&&p.y<.62&&a>-1.0&&a<.6,seg:11},
   {n:200,len:.2,w:.012,at:1.0,end:.05,lift:.06,curl:.9,cf:7,drape:(q,a,k,j)=>V(.7+j*.6,lerp(-.05,-.75,ss(.2,.8,k)),lerp(.9,.2,k)),where:(p,a)=>p.y>.36&&p.y<.56&&a>.3&&a<1.15,seg:9},
   {n:1100,len:.13,w:.0095,at:1.0,end:.03,curl:.6,cf:6,drape:(q,a,k,j)=>V(j*.7,-1,.2),where:(p,a)=>p.y>.08&&p.y<.38,seg:5}],
  ears:1.08,earA:.55,earY:-.09},
 lib:{data:'lib',seed:22,skin:'#e6b39a',blush:'#d9756a',blushA:.42,noseRed:.36,bags:.6,shadow:'#955b4c',hair:'#b9bbbf',eye:'#6d8fa8',lip:'#c07a72',lid:.82,eyeS:1.08,wr:.8,browC:'#6d6a6a',browA:.7,browN:260,browT:.8,browFlat:.3,fold:.34,
  line:[[0,.445],[.45,.47],[.72,.43],[.95,.35],[1.08,.2],[1.18,.04],[1.36,-.1],...back],lineN:.014,vol:[[-.1,.012],[.12,.024],[.33,.036],[.5,.04],[.62,.036]],rough:.012,clump:12,edge:.05,
  strands:[{n:2600,len:.1,w:.0056,at:1.0,lift:.015,curl:.1,drape:(q,a,k,j)=>V(.75+j*.4,.1,-.35),where:top(.33),seg:4,vary:.6},{n:1500,len:.05,w:.005,at:.9,flow:down(.2,.25),where:side(.36),seg:3,vary:.6}],
  beard:.62,must:1,mustH:.07,mustW:.24,mustGap:.05,soul:1,chin:1,beardC:'#cfcdca',beardA:.9,beardN:1,beard3:{n:3600,len:.03,side:.3},jawline:[[0,-.545],[.2,-.55],[.34,-.52],[.46,-.47],[.7,-.44],[1.0,-.3],[1.3,-.05]],ears:1.05,earA:.7,earY:-.06},
 eiz:{data:'eiz',seed:23,skin:'#dba284',blush:'#c9654f',blushA:.36,noseRed:.3,bags:.42,shadow:'#874c38',hair:'#c2bbb1',eye:'#33211a',lip:'#bd7468',lid:.95,eyeS:1.1,wr:.7,browC:'#7d6a5c',browA:.45,browN:200,browT:.7,browFlat:.7,browY:-.034,fold:.3,cheekShade:.14,scalp:.62,
  line:[[0,.42],[.25,.43],[.5,.45],[.72,.43],[.9,.35],[1.02,.24],[1.12,.12],[1.22,.03],[1.36,-.1],...back],lineN:.02,fadeW:.05,sideFade:[-.12,.3],vol:[[-.1,.004],[.15,.008],[.33,.014],[.5,.02],[.62,.02]],marion:.3,rough:.006,clump:14,edge:.09,
  strands:[{n:5200,len:.034,w:.0046,at:.95,hug:.25,flow:fwd(.4,.4),where:top(.3),seg:3,vary:.45},{n:2600,len:.022,w:.0036,at:.85,hug:.2,flow:down(.2,.3),where:(p,a,r)=>p.y<.34&&p.y>-.1,seg:2,vary:.7}],
  ears:1.0,earA:.55,earY:-.1},
 ben:{data:'ben',seed:27,skin:'#ecbea2',blush:'#dd7d68',blushA:.28,noseRed:.18,bags:.34,shadow:'#96594a',hair:'#5d4f46',eye:'#4a3a2c',lip:'#c9837a',lid:.9,eyeS:1.1,wr:.2,browC:'#7a6353',browA:.5,browN:200,browT:.65,browY:-.014,browFlat:.4,fold:.24,cheekShade:.12,scalp:.4,fadeW:.06,
  line:[[0,.76],[.8,.76],[1.02,.66],[1.14,.36],[1.22,.14],[1.29,.0],[1.36,-.1],...back],lineN:.015,sideFade:[-.1,.3],vol:[[-.1,.004],[.15,.01],[.33,.012],[.5,.01],[.62,.004]],rough:.004,clump:14,edge:.09,kip:{tilt:.34,th:.6,ex:.055,c:'#2c4596',rim:'#eef0f6'},
  strands:[{n:3800,len:.024,w:.0036,at:.85,hug:.2,flow:down(.2,.3),where:side(.6),seg:2,vary:.7}],
  ears:1.1,earA:.6,earY:-.07},
 gvir:{data:'gvir',seed:28,skin:'#d79f7c',blush:'#c86a52',blushA:.3,noseRed:.18,bags:.4,shadow:'#84503a',hair:'#6f6a66',eye:'#3a271c',lip:'#b9776a',lid:.9,eyeS:1.08,wr:.25,browC:'#4c4039',browA:.62,browN:260,browT:.85,browFlat:.35,fold:.3,cheekShade:.1,kip:{tilt:.5,th:.82,ex:.07,c:'#f1efe8',rim:'#1fa79b'},
  line:[[0,.44],[.3,.45],[.62,.45],[.85,.38],[1.0,.27],[1.1,.13],[1.2,.0],[1.36,-.1],...back],lineN:.012,vol:[[-.1,.01],[.15,.022],[.33,.034],[.5,.03],[.62,.02]],rough:.012,clump:11,edge:.05,
  strands:[{n:1900,len:.07,w:.0056,at:1.0,flow:down(.25,.35),where:side(.4),seg:3,vary:.6},{n:900,len:.09,w:.006,at:1.0,drape:(q,a,k,j)=>V(-.8+j*.4,.1,.1),where:(p,a)=>p.y>.38,seg:4,vary:.6}],
  beard:.62,must:.9,mustH:.05,mustW:.2,mustGap:.1,soul:.5,chin:1,beardC:'#5d4a40',beardA:.34,beardN:.6,jawline:[[0,-.6],[.25,-.6],[.45,-.56],[.7,-.46],[1.0,-.29],[1.3,-.08]],ears:1.05,earA:.55,earY:-.06},
 ash:{data:'ash',kip:{tilt:.46,th:.9,ex:.075},seed:24,skin:'#e3b195',blush:'#d3705f',blushA:.36,noseRed:.26,bags:.42,shadow:'#8d5342',hair:'#a9a59f',eye:'#5b4634',lip:'#bb756a',lid:.86,eyeS:1.1,wr:.7,marion:0,browC:'#5a4b40',browA:.8,browN:380,browT:1.25,browFlat:.2,fold:.25,
  line:[[0,.45],[.6,.45],[.85,.4],[1.0,.3],[1.1,.16],[1.2,.02],[1.36,-.1],...back],lineN:.012,vol:[[-.1,.012],[.15,.026],[.33,.034],[.5,.03],[.62,.02]],rough:.014,clump:11,edge:.05,
  strands:[{n:1800,len:.08,w:.0056,at:1.0,flow:down(.25,.35),where:side(.4),seg:3,vary:.7},{n:300,len:.05,w:.005,at:1.0,drape:crown(0,.6),where:(p,a)=>p.y>.38&&p.y<.46,seg:3,vary:.6}],
  beard:1,must:1,mustH:.075,mustW:.25,mustGap:0,soul:1,chin:1,beardC:'#9a8c7c',beardA:.92,beardN:1,beard3:{n:8000,len:.07},jawline:[[0,-.52],[.2,-.52],[.34,-.46],[.46,-.38],[.7,-.32],[1.0,-.2],[1.3,.02]],ears:1.0,earA:.7,earY:-.06},
 fei:{data:'fei',seed:25,skin:'#ecc2a6',blush:'#de8069',blushA:.32,noseRed:.24,bags:.4,shadow:'#996150',hair:'#6e4f38',eye:'#6d7a78',lip:'#c98578',lid:.84,eyeS:1.08,wr:.75,browC:'#8a7462',browA:.45,browN:220,browT:.7,fold:.32,
  line:[[0,.44],[.4,.455],[.7,.47],[.88,.42],[1.02,.3],[1.12,.14],[1.22,0],[1.36,-.1],...back],lineN:.012,vol:[[-.1,.012],[.12,.026],[.33,.05],[.5,.062],[.62,.05]],rough:.016,clump:9,edge:.05,
  strands:[{n:2400,len:.2,w:.0068,at:1.0,end:.05,lift:.02,curl:.08,drape:(q,a,k,j)=>V(-1.1+j*.25,-.1,.25),where:top(.36),seg:6,vary:.7},{n:1500,len:.06,w:.0055,at:.95,flow:down(.25,.25),where:side(.38),seg:3,vary:.7}],
  beard:.85,must:1,mustH:.075,mustW:.23,mustGap:.05,soul:.95,chin:1,beardC:'#cdc4b8',beardA:.8,beardN:1,beard3:{n:3400,len:.028},jawline:[[0,-.545],[.2,-.55],[.34,-.5],[.46,-.45],[.7,-.42],[1.0,-.28],[1.3,-.04]],ears:1.15,earA:.62,earY:-.06},
 bibi:{data:'bibi',seed:26,skin:'#dba888',blush:'#cb6c57',blushA:.3,noseRed:.18,bags:.55,shadow:'#885040',hair:'#e2e1e4',eye:'#5a4a3c',lip:'#b9776b',lid:.76,eyeS:1.05,wr:1,browC:'#4a4340',browA:.82,browN:340,browT:1.0,browFlat:.1,browY:.004,fold:.42,cheekShade:.22,
  line:[[0,.44],[.35,.45],[.62,.45],[.85,.39],[.98,.29],[1.08,.15],[1.18,.02],[1.36,-.08],...back],lineN:.006,vol:[[-.1,.014],[.12,.034],[.33,.078],[.5,.1],[.62,.07]],backV:.1,rough:.008,clump:8,edge:.045,gloss:.5,
  strands:[{n:3400,len:.32,w:.0062,at:1.0,end:.06,lift:.02,curl:.03,drape:(q,a,k,j)=>V(1.1+j*.12,.12,-.35),where:top(.36),seg:7,vary:.5},{n:1800,len:.09,w:.0055,at:1.0,flow:(p,a,N,r)=>N.clone().multiplyScalar(.12).add(V(0,-.6,-.8)).addScaledVector(n3(r),.2),where:side(.38),seg:4,vary:.5}],
  ears:1.3,earA:.5,earY:-.06},
 sara:{data:'sara',seed:31,skin:'#f0c4aa',blush:'#e0736a',blushA:.42,noseRed:.08,bags:.12,shadow:'#a8644f',hair:'#e9cf96',eye:'#5d6f63',lip:'#d2606c',lipT:.82,lid:.95,eyeS:1.24,eyeV:1.08,lash:.026,browC:'#8f6a48',browA:.75,browN:170,browT:.6,browY:.004,browFlat:.1,fold:.12,cheekShade:.1,earring:'#3558c8',
  line:[[0,.44],[.35,.43],[.7,.36],[.9,.25],[1.04,.08],[1.14,-.12],[1.3,-.3],[1.62,-.36],[2.3,-.42],[3.15,-.45]],lineN:.01,vol:[[-.45,.05],[-.1,.075],[.12,.09],[.33,.1],[.5,.115],[.62,.1]],backV:.1,rough:.012,clump:7,edge:.05,gloss:.42,
  strands:[{n:3000,len:.34,w:.0075,at:1.0,end:.09,lift:.02,curl:.12,drape:(q,a,k,j)=>V((q.x>-.09?1:-1)*1.1+j*.2,-.35-k*.9,-.25),where:top(.3),seg:7,vary:.5}],
  ears:.95,earA:.4,earY:-.08},
};
