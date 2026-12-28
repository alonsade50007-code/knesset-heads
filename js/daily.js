// A new challenge every day, the same one for everybody, a streak, and balls to win.
const TW=[
 {k:'moon',t:'כוח משיכה של ירח. הכדור מרחף',m:{bg:8.6}},
 {k:'first',t:'גול אחד מכריע הכול',m:{first:true}},
 {k:'behind',t:'מתחילים בפיגור 0:2. יש דקה לתקן',m:{start:[0,2]},l:.4},
 {k:'power',t:'הכוחות המיוחדים מתמלאים פי שלושה מהר',m:{fill:3}},
 {k:'bounce',t:'מישהו החליף את הכדור. הוא לא מפסיק לקפוץ',m:{b:.95}},
 {k:'short',t:'חצי דקה על השעון, ולא שנייה יותר',m:{time:30}},
 {k:'wet',t:'השקו את הדשא. כולם מחליקים',m:{acc:13}}];
const day0=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
export function today(ids,d=new Date()){const n=day0(d),h=(a,b)=>{let x=Math.imul(n*31+a,2654435761)>>>0;x=Math.imul(x^x>>>15,2246822519)>>>0;return((x^x>>>13)>>>0)%b};
 // the twist walks through the list, so it changes every day; the pair is shuffled
 const w=TW[n%TW.length],me=ids[(n*3+h(1,2))%ids.length],o=ids.filter(k=>k!=me),foe=o[h(2,o.length)];return{n,me,foe,tw:w,date:`${d.getDate()}.${d.getMonth()+1}`}}
export function makeDaily(store,ids){const get=(k,d)=>{try{return{...d,...JSON.parse(store.get(k,'{}'))}}catch{return d}};
 const S={get day(){const q=today(ids),r=get('daily',{n:0,tries:0,won:0,best:null});return{...q,...(r.n==q.n?{tries:r.tries,won:r.won,best:r.best}:{tries:0,won:0,best:null})}},
  get streak(){const s=get('streak',{n:0,last:0}),n=day0();return s.last>=n-1?s.n:0},get top(){return get('streak',{top:0}).top||0},
  // returns the names of balls that were just won
  result(kind,me,a,b,run){const had=S.balls().filter(q=>q.ok).map(q=>q.k),w=a>b,p=get('stats',{w:0,by:{},race:0});if(w){p.w++;p.by={...p.by,[me]:1}}if(run)p.race=1;store.set('stats',JSON.stringify(p));
   if(kind=='daily'){const q=S.day,better=!q.best||a-b>q.best[0]-q.best[1];store.set('daily',JSON.stringify({n:q.n,tries:q.won?q.tries:q.tries+1,won:q.won||+w,best:better?[a,b]:q.best}));if(w&&!q.won){const s=get('streak',{n:0,last:0,top:0}),n=s.last==q.n-1?s.n+1:1;store.set('streak',JSON.stringify({n,last:q.n,top:Math.max(n,s.top||0)}))}}
   return S.balls().filter(q=>q.ok&&!had.includes(q.k)).map(q=>q.k)},
  balls(){const p=get('stats',{w:0,by:{},race:0}),c=ids.filter(k=>p.by[k]).length,old=+store.get('wins',0)||0,w=Math.max(p.w,old);return[
   {k:'classic',n:'רגיל',ok:true,how:''},{k:'melon',n:'אבטיח',ok:w>=5,how:`5 ניצחונות (${Math.min(5,w)} מתוך 5)`},{k:'flag',n:'כחול לבן',ok:S.top>=3,how:`אתגר יומי 3 ימים ברצף (${Math.min(3,Math.max(S.top,S.streak))} מתוך 3)`},{k:'gold',n:'זהב',ok:!!p.race,how:'להקים ממשלה במסלול 61'},{k:'falafel',n:'פלאפל',ok:c>=ids.length,how:`לנצח עם כל אחת מהדמויות (${c} מתוך ${ids.length})`}]},
  share(name){const q=S.day,url=new URL('.',location.href).href.split('?')[0],t=q.tries==1?'בניסיון הראשון':q.tries==2?'בניסיון השני':`אחרי ${q.tries} ניסיונות`;return`הקרב על הכנסת, האתגר של ${q.date}\n${name(q.me)} נגד ${name(q.foe)}: ${q.tw.t}\nניצחתי ${q.best[0]}:${q.best[1]} ${t}${S.streak>1?`, ${S.streak} ימים ברצף`:''}\nנראה אותך: ${url}`}};return S}
