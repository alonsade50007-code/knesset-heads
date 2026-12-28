// The two tournaments: the road to 61 seats, and the knockout cup.
import {quick} from './game.js';
export const LINES={
 bibi:{say:'זה לא הוגן!',goal:'יש! יש! יש!',win:'שרה כבר מנקה את הגביע.',lose:'מכאן הולכים לבחירות חוזרות.'},
 lib:{say:'עוד שלושים דקות!',goal:'ככה משחקים',win:'היריב יתייצב מחר בבקו״ם.',lose:'השופט סירב. גם הוא קיבל צו.'},
 ben:{say:'אני בכלל איתם!',goal:'שתי הקבוצות ניצחו',win:'בנט חוגג עם שני האוהדים.',lose:'הוא כבר מצטלם עם המנצחים.'},
 eiz:{say:'Not good.',goal:'Very good.',win:'נאום הניצחון נקבע לשעה הקרובה. כולם כבר ישנים.',lose:'הנאום המלא יימשך שלוש שעות.'},
 fei:{say:'זה הכול בגלל אוסלו!',goal:'סעיף ראשון',win:'עכשיו הוא יסביר למה, ב-94 סעיפים.',lose:'הסבר מלא בכרך הבא.'},
 gvir:{say:'לעצור את הכדור!',goal:'עצור!',win:'הסלפי כבר עלה. הניידת חנתה במקום של הגביע.',lose:'הניידת כבר בדרך לשער.'},
 ash:{say:'אני פטור מזה.',goal:'בלי לקום',win:'ניצח ולא קם מהכיסא.',lose:'הכיסא דווקא היה נוח.'},
 shalo:{say:'חמישה מאיתנו כבר עזבו!',goal:'שש אפס!',win:'שישה חוגגים. גביע אחד.',lose:'השישי מחפש אותם.'}};
const mix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[l[i],l[j]]=[l[j],l[i]]}return l};
const BASE={easy:0,mid:.55,hard:1.25};
export function newRun(type,me,level,ids){const o=mix(ids.filter(k=>k!=me));
 if(type=='race'){const boss=me=='bibi'?'lib':'bibi';return{type,me,level,idx:0,seats:0,res:[],order:[...o.filter(k=>k!=boss),boss]}}
 return{type,me,level,idx:0,res:[],rounds:[[me,...o]],scores:[]}}
export const nextFoe=r=>r.done?null:r.type=='race'?r.order[r.idx]:r.rounds[r.idx][r.rounds[r.idx].indexOf(r.me)^1];
export const runLevel=r=>BASE[r.level]+(r.type=='race'?r.idx/6*.7:r.idx*.35);
export function advance(r,a,b){const w=a>b,foe=nextFoe(r);
 if(r.type=='race'){const got=w?10+Math.min(4,a-b-1):Math.min(3,a);r.seats=Math.min(120,r.seats+got);r.res.push({foe,a,b,got});r.idx++;if(r.seats>=61){r.done=1;r.won=1}else if(r.idx>=7)r.done=1;return}
 const R=r.rounds[r.idx],sc=[],nx=[];for(let i=0;i<R.length;i+=2){let s;if(R[i]==r.me)s=[a,b];else if(R[i+1]==r.me)s=[b,a];else s=quick();sc.push(...s);nx.push(s[0]>s[1]?R[i]:R[i+1])}
 r.scores.push(sc);r.res.push({foe,a,b,got:0});r.rounds.push(nx);r.idx++;if(!w)r.done=1;else if(nx.length==1){r.done=1;r.won=1}}
// 120 chairs in a half circle, filled from the right
export const SEATS=(()=>{const rows=[[13,52],[16,64],[19,76],[21,88],[24,100],[27,112]],l=[];for(const[n,R]of rows)for(let i=0;i<n;i++){const a=Math.PI*i/(n-1);l.push([120+Math.cos(a)*R,122-Math.sin(a)*R,a])}return l.sort((p,q)=>p[2]-q[2]||q[0]-p[0])})();
export function seatsSvg(r,C,img){const last=r.res.at(-1),from=r.seats-(last?last.got:0);
 return`<svg viewBox="0 0 240 132" role="img" aria-label="${r.seats} מנדטים מתוך 61">${SEATS.map(([x,y],i)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="${i<r.seats?(i>=from?'n':'m'):''}"${i>=from&&i<r.seats?` style="animation-delay:${((i-from)*.07+.2).toFixed(2)}s"`:''}/>`).join('')}<path d="M120 6V74" class="ln"/><text x="120" y="112" class="big">${r.seats}</text><text x="120" y="126" class="of">מתוך 61</text></svg><div class="dots">${r.order.map((k,i)=>{const q=r.res[i];return`<span class="${q?(q.a>q.b?'w':'l'):i==r.idx&&!r.done?'c':''}"><img src="${img(k)}" alt="${C[k].name}"><small>${q?`<bdi dir="ltr">${q.a}:${q.b}</bdi>`:''}</small></span>`}).join('')}</div>`}
export function bracketHtml(r,C,img){let h='<div class="br">';for(let i=0;i<3;i++){const n=8>>i,R=r.rounds[i]||[],s=r.scores[i]||[];h+='<div>';for(let j=0;j<n;j+=2){h+='<p>';for(const q of[j,j+1]){const k=R[q],o=s[q^1];h+=`<span class="${k==r.me?'me ':''}${s.length&&s[q]<o?'x':''}">${k?`<img src="${img(k)}" alt=""><b>${C[k].name}</b><i>${s.length?s[q]:''}</i>`:'<b>?</b>'}</span>`}h+='</p>'}h+='</div>'}return h+'</div>'}
