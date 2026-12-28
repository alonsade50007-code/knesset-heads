// A room for two devices. The free PeerJS service only introduces them to each other; the match itself then runs directly between them.
const PRE='knesset-heads-',ABC='abcdefghjkmnpqrstuvwxyz23456789';export const VER=2;
export const newCode=()=>{const a=crypto.getRandomValues(new Uint8Array(6));return[...a].map(v=>ABC[v%ABC.length]).join('')};
export const okCode=c=>/^[a-z0-9]{6}$/.test(c||'');
export const roomLink=c=>{const u=new URL(location.href);u.search='?room='+c;u.hash='';return u.href};
let lib;const getLib=()=>lib||=new Promise((ok,no)=>{if(window.Peer)return ok();const s=document.createElement('script');s.src=new URL('../vendor/peerjs.min.js',import.meta.url);s.onload=()=>ok();s.onerror=()=>{lib=null;no(Error('peerjs'))};document.head.append(s)});
// on: {up(){} friend is in, down(why){} connection lost, msg(m){}, state(s){} 'wait'|'link'|'retry'|'fail'}
export function openRoom(code,host,on){let peer,con,dead=false,timer,seen=0,up=false,n=0,since=0;const t0=Date.now();
 const st=s=>{if(!dead)on.state?.(s)},later=(f,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(!dead)f()},ms)};
 function use(c){con=c;since=Date.now();
  c.on('open',()=>{if(dead||c!=con)return;up=true;seen=Date.now();c.send({t:'hi',v:VER});on.up()});
  c.on('data',m=>{if(dead||c!=con||!m||typeof m!='object')return;seen=Date.now();if(m.t=='pp')return;try{on.msg(m)}catch(e){console.error(e)}});
  const gone=()=>{if(dead||c!=con)return;con=null;if(up){up=false;on.down('gone')}else if(!host)again()};c.on('close',gone);c.on('error',gone)}
 // the host may still be busy in WhatsApp sending the link, with this page asleep: keep knocking
 function again(){st('retry');if(!host&&Date.now()-t0>3e5)return st('fail');later(()=>{if(!peer||peer.destroyed)return start();if(peer.disconnected){try{peer.reconnect()}catch{return start()}}knock()},2200)}
 function knock(){if(host||up||dead||!peer?.open)return host?0:again();const old=con;con=null;old?.close();use(peer.connect(PRE+code,{serialization:'json',reliable:false}));later(()=>{if(!up)again()},9000)}
 function start(){st(n++?'retry':'link');getLib().then(()=>{if(dead)return;if(peer)peer.destroy();const p=peer=host?new Peer(PRE+code,window.peerOpt||{}):new Peer(window.peerOpt||{});
   p.on('open',()=>{if(dead||p!=peer)return;if(host)st('wait');else knock()});
   p.on('connection',c=>{if(!host||dead)return c.close();if(up&&con?.open){c.on('open',()=>{c.send({t:'full'});setTimeout(()=>c.close(),500)});return}use(c)});
   p.on('disconnected',()=>{if(dead||p!=peer||p.destroyed)return;later(()=>{if(p.disconnected&&!p.destroyed){try{p.reconnect()}catch{}}},1200)});
   p.on('error',e=>{if(dead||p!=peer)return;if(e.type=='peer-unavailable'){if(!up)again()}else if(e.type=='unavailable-id'){/* our own name from a moment ago is still taken: wait for it to clear */later(start,3000)}else if(!up){st('retry');later(start,3500)}})
  }).catch(()=>{st('retry');later(start,3500)})}
 const wake=()=>{if(document.hidden||dead||!peer)return;if(peer.destroyed)start();else if(peer.disconnected){try{peer.reconnect()}catch{start()}}};document.addEventListener('visibilitychange',wake);
 const beat=setInterval(()=>{if(up&&con?.open){try{con.send({t:'pp'})}catch{}if(!document.hidden&&Date.now()-Math.max(seen,room.woke||0)>(room.away?90e3:9e3)){up=false;const c=con;con=null;c?.close();on.down('lost')}}},1500);
 const room={code,host,away:false,woke:0,get up(){return up},send(m){if(up&&con?.open){try{con.send(m)}catch{}}},close(){if(dead)return;room.send({t:'bye'});dead=true;clearTimeout(timer);clearInterval(beat);document.removeEventListener('visibilitychange',wake);const p=peer,c=con;setTimeout(()=>{c?.close();p?.destroy()},300)}};
 start();return room}
