// Ligação direta entre o celular e o computador (WebRTC). O serviço público do PeerJS só ajuda um aparelho a achar o outro.
const PRE='bracomovel-',LET='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const limpaCodigo=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
const sorteia=()=>[...crypto.getRandomValues(new Uint8Array(5))].map(n=>LET[n%LET.length]).join('');
const OPC=globalThis.__peer||{};                                      // usado nos testes, com um serviço local
function base(){
 const S={id:'',eu:{},P:new Map,cs:new Set,fs:[],n:0,pend:0};
 const lista=()=>[{peer:S.id,isMe:true,sameTab:true,kind:'viewer',presence:S.eu,updatedAt:Date.now()},...S.P.values()];
 S.avisa=()=>{const peers=lista();S.fs.forEach(f=>f({peers}))};
 const manda=()=>{S.pend=0;S.ult=performance.now();const m={s:++S.n,p:S.eu};for(const c of S.cs)if(c.open&&(c.dataChannel?.bufferedAmount||0)<4000)c.send(m)};
 S.liga=c=>{let visto=0;c.on('open',()=>{S.cs.add(c);manda();S.aoLigar?.()});
  c.on('data',m=>{if(!m||typeof m!=='object'||!(m.s>visto)||!m.p||typeof m.p!=='object')return;visto=m.s;S.cs.add(c);S.P.set(c.peer,{peer:c.peer,isMe:true,sameTab:false,kind:'viewer',presence:m.p,updatedAt:Date.now()});S.avisa()});
  const fim=()=>{S.cs.delete(c);if(S.P.delete(c.peer))S.avisa();S.aoCair?.(c)};c.on('close',fim);c.on('error',fim)};
 setInterval(()=>{if(performance.now()-(S.ult||0)>900)manda();for(const[k,p]of S.P)if(Date.now()-p.updatedAt>5000){S.P.delete(k);S.avisa()}},500);
 S.sala={presence:async p=>{const n={...S.eu,...p};for(const k in n)if(n[k]===null)delete n[k];S.eu=n;if(!S.pend)S.pend=setTimeout(manda,Math.max(0,33-(performance.now()-(S.ult||0))))},onPeers:f=>{S.fs.push(f);S.avisa()},peers:lista};
 return S}
// Computador: abre a sala e devolve o código por "mostra"
export function hospeda(mostra){const S=base();let guardado='';try{guardado=limpaCodigo(sessionStorage.getItem('braco.codigo'))}catch{}
 const abre=(cod,vez)=>{const p=new Peer(PRE+cod,OPC);let ok=false;
  p.on('open',()=>{ok=true;S.id=p.id;try{sessionStorage.setItem('braco.codigo',cod)}catch{}mostra(cod)});p.on('connection',c=>S.liga(c));
  p.on('disconnected',()=>{if(ok&&!p.destroyed)setTimeout(()=>{if(!p.destroyed&&p.disconnected)p.reconnect()},3000)});
  p.on('error',e=>{if(e.type==='unavailable-id'){p.destroy();setTimeout(()=>abre(vez<1&&guardado?cod:sorteia(),vez+1),1500)}else if(!ok){p.destroy();mostra(null);setTimeout(()=>abre(cod,vez),12000)}})};
 abre(guardado.length===5?guardado:sorteia(),0);return S.sala}
// Celular: procura o computador que tem o código
export function conecta(cod,diz){const S=base();let p,c,t,fim=false;const de=()=>{clearTimeout(t);if(!fim)t=setTimeout(tenta,2500)};
 const tenta=()=>{if(fim)return;if(!p||p.destroyed){p=new Peer(OPC);p.on('open',id=>{S.id=id;tenta()});p.on('error',e=>{if(e.type==='peer-unavailable')diz('Computador não encontrado. Confira o código e deixe o simulador aberto nele.');else{diz('Sem conexão. Tentando de novo…');if(e.type!=='webrtc')p.destroy()}de()});return}
  if(p.disconnected){p.reconnect();return de()}if(!p.open)return de();if(c?.open)return;c=p.connect(PRE+cod,{reliable:false,serialization:'json'});S.liga(c);clearTimeout(t);t=setTimeout(()=>{if(!c?.open){c?.close();tenta()}},9000)};
 S.aoLigar=()=>clearTimeout(t);S.aoCair=x=>{if(x===c){c=null;diz('Computador desconectado. Tentando de novo…');de()}};
 addEventListener('visibilitychange',()=>{if(!document.hidden&&!c?.open)tenta()});tenta();
 S.sala.sai=()=>{fim=true;clearTimeout(t);p?.destroy()};return S.sala}
