// Interface: alavanca, botão de ação, teclado e placar. A ligação entre celular e computador fica em ligacao.js
import{ligar}from'./ligacao.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],lim=(v,a,b)=>Math.min(b,Math.max(a,v));
const toque=matchMedia('(pointer:coarse)').matches,corpo=document.body;
const ctl={dx:0,dy:0,bx:0,by:0,al:0,ga:0,inc:0,gi:0,par:0,pose:['',0],cam:0,rec:0,ac:0};
// modos: toque (tudo no celular), controle (só os controles), pc (teclado) e tela (computador com um celular no controle)
let modo=toque?'toque':'pc',jogo=null,sala=null,alvo=null,piloto=null,recebido=0,visto=null;
const guarda={le(){try{return+localStorage.getItem('braco.melhor')||null}catch{return null}},poe(v){try{localStorage.setItem('braco.melhor',v)}catch{}}};
const tempo=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')},${Math.floor(t*10%10)}`,num=(v,d=1)=>v.toFixed(d).replace('.',',');
const muda=m=>{modo=m;corpo.dataset.modo=m;$('#menu').hidden=true;pinta()};
let tm,ate=0;const aviso=(t,forte)=>{if(!forte&&performance.now()<ate)return;if(forte)ate=performance.now()+3000;clearTimeout(tm);const l=[$('#aviso'),$('#recado')];for(const a of l){a.textContent=t;a.className='vis'+(forte?' forte':'')}tm=setTimeout(()=>l.forEach(a=>a.className=forte?'forte':''),forte?4200:2800)};
const vibra=n=>{try{navigator.vibrate?.(n)}catch{}};
// ---------- comandos
const aplica=c=>jogo?.comanda(c),mandou=()=>modo==='controle'?envia():aplica(ctl);
function pinta(){const b=$('#bPar');b.textContent=ctl.par?'Liberar':'Parar';b.setAttribute('aria-pressed',!!ctl.par);$('#parado').hidden=!ctl.par||modo!=='pc';const m=corpo.classList.contains('manual');$('#bManual').textContent=m?'Voltar ao botão único':'Mover o braço à mão';$('#bSai').hidden=modo!=='controle';$('#bUsa').hidden=modo!=='toque'}
const pose=p=>{ctl.pose=[p,ctl.pose[1]+1];mandou()},parar=()=>{ctl.par=ctl.par?0:1;if(ctl.par)solta();pinta();mandou()},camera=()=>{ctl.cam++;mandou()},recomeca=()=>{ctl.rec++;ctl.par=0;pinta();mandou()},acao=()=>{ctl.ac++;vibra(20);mandou()};
$$('[data-pose]').forEach(b=>b.onclick=()=>pose(b.dataset.pose));$('#bPar').onclick=e=>{parar();e.currentTarget.blur()};
$('#bTec').onclick=e=>{e.currentTarget.setAttribute('aria-expanded',corpo.classList.toggle('teclas'));e.currentTarget.blur()};
const menu=v=>{$('#menu').hidden=!v;$$('.bMenu').forEach(b=>b.setAttribute('aria-expanded',v))};$$('.bMenu').forEach(b=>b.onclick=()=>menu($('#menu').hidden));$('#menu').onclick=e=>{if(e.target.id==='menu'||e.target.closest('button'))menu(false)};
$$('.bCam').forEach(b=>b.onclick=camera);$$('.bRec').forEach(b=>b.onclick=recomeca);$('#bManual').onclick=()=>{corpo.classList.toggle('manual');solta();pinta();mandou()};
$('#bAcao').addEventListener('pointerdown',e=>{e.preventDefault();acao()});$('#bAcao').addEventListener('click',e=>{if(e.detail===0)acao()});
const soltos=[],solta=()=>{soltos.forEach(f=>f());for(const k of['dx','dy','bx','by','al','ga','inc','gi'])ctl[k]=0};
$$('[data-seg]').forEach(b=>{const[k,v]=b.dataset.seg.split(','),l=()=>{ctl[k]=+v;b.classList.add('on');mandou()},d=()=>{if(b.classList.contains('on')){b.classList.remove('on');if(ctl[k]===+v)ctl[k]=0;mandou()}};soltos.push(()=>b.classList.remove('on'));
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);l()});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,d);b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();e.stopPropagation();l()}});b.addEventListener('keyup',d);b.addEventListener('blur',d);b.addEventListener('contextmenu',e=>e.preventDefault())});
// Alavanca: pode começar em qualquer ponto da zona, e o centro vai para baixo do dedo
function alavanca(zona,el,X,Y){const bola=el.querySelector('i');let id=null,cx=0,cy=0;const manda=(x,y)=>{const h=Math.hypot(x,y);if(h>1){x/=h;y/=h}bola.style.transform=`translate(${x*62}%,${-y*62}%)`;const z=v=>{const a=Math.abs(v);return a<.12?0:Math.sign(v)*((a-.12)/.88)**1.3};ctl[X]=+(z(x)*(X==='dx'?.8:1)).toFixed(3);ctl[Y]=+z(y).toFixed(3);mandou()};
 const move=e=>{const q=el.offsetWidth/2*.62;manda((e.clientX-cx)/q,-(e.clientY-cy)/q)},repouso=()=>{id=null;el.classList.remove('on');el.style.transform='';bola.style.transform=''},fim=e=>{if(e.pointerId!==id)return;repouso();manda(0,0)};
 zona.addEventListener('pointerdown',e=>{if(id!=null||e.target.closest('button'))return;e.preventDefault();id=e.pointerId;zona.setPointerCapture(id);el.style.transform='';const z=zona.getBoundingClientRect(),r=el.getBoundingClientRect(),m=r.width/2;cx=lim(e.clientX,z.left+m,Math.max(z.left+m,z.right-m));cy=lim(e.clientY,z.top+m,Math.max(z.top+m,z.bottom-m));el.style.transform=`translate(${cx-r.left-m}px,${cy-r.top-m}px)`;el.classList.add('on');move(e)});zona.addEventListener('pointermove',e=>e.pointerId===id&&move(e));for(const n of['pointerup','pointercancel','lostpointercapture'])zona.addEventListener(n,fim);
 const t={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]},on=new Set,s=()=>{let x=0,y=0;for(const k of on){x+=t[k][0];y+=t[k][1]}manda(x*.8,y*.8)};el.addEventListener('keydown',e=>{if(t[e.key]){e.preventDefault();e.stopPropagation();on.add(e.key);s()}});el.addEventListener('keyup',e=>{if(on.delete(e.key)){e.stopPropagation();s()}});el.addEventListener('blur',()=>{if(on.size){on.clear();s()}});soltos.push(repouso)}
alavanca($('#zA'),$('#pA'),'dx','dy');alavanca($('#zB'),$('#pB'),'bx','by');
// ---------- teclado
const TEC={KeyW:['dy',1],KeyS:['dy',-1],KeyA:['dx',-1],KeyD:['dx',1],ArrowLeft:['bx',-1],ArrowRight:['bx',1],ArrowUp:['by',1],ArrowDown:['by',-1],KeyR:['al',1],KeyF:['al',-1],KeyQ:['ga',1],KeyE:['ga',-1],KeyT:['inc',1],KeyG:['inc',-1],KeyZ:['gi',-1],KeyX:['gi',1]},baixo=new Set;
const teclas=()=>{const s={};for(const c of Object.values(TEC))s[c[0]]=0;for(const k of baixo)s[TEC[k][0]]+=TEC[k][1];Object.assign(ctl,s);mandou()};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input'))return;if(TEC[e.code]){e.preventDefault();if(!e.repeat){baixo.add(e.code);teclas()}return}if(e.repeat||modo==='tela')return;const bt=e.target.tagName==='BUTTON'||e.target.tagName==='A';
 if(e.code==='Escape')menu(false);else if((e.code==='Enter'||e.code==='NumpadEnter')&&!bt)acao();else if(e.code==='Space'&&!bt){e.preventDefault();parar()}else if(e.code==='KeyC')camera();else if(/^(Digit|Numpad)[1-4]$/.test(e.code))pose(['guardar','pegar','empe','alcancar'][+e.code.at(-1)-1])});
addEventListener('keyup',e=>{if(baixo.delete(e.code))teclas()});addEventListener('blur',()=>{if(baixo.size){baixo.clear();teclas()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){solta();baixo.clear();mandou()}});document.addEventListener('gesturestart',e=>e.preventDefault());
// girar a câmera arrastando na pista
{const cv=$('#cv');let u=null;cv.addEventListener('pointerdown',e=>{u=[e.pointerId,e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!u||u[0]!==e.pointerId)return;jogo?.orbita((e.clientX-u[1])*.007,(e.clientY-u[2])*.006);u=[e.pointerId,e.clientX,e.clientY]});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>u=null)}
// ---------- jogo
let ultAv=['',0,0],nAv=0,toques=0,abrindo=null;
const evento=(q,a,b)=>{if(q==='aviso'){aviso(a,b);ultAv=[a,++nAv,b?1:0]}else if(q==='recorde')guarda.poe(a);else if(q==='camera')aviso(`Câmera: ${a.toLowerCase()}`);if(modo==='toque'&&q==='pegou')vibra(25);if(q==='pegou'||q==='batida')toques++};
const abre=()=>abrindo??=(async()=>{try{const m=await import('./mundo.js');jogo=await m.cria($('#cv'),evento);window.__jogo=jogo;const r=guarda.le();if(r)jogo.melhor(r);aplica(ctl);$('#carrega').hidden=true;aviso(toque?'Siga a seta laranja e toque em Pegar.':'Siga a seta laranja. Perto do objeto, aperte Enter.')}catch(e){console.error(e);$('#carrega p').textContent='A pista 3D não abriu neste aparelho. Atualize a página ou tente em outro navegador.'}})();
// O que o piloto precisa saber: para onde ir, a que distância e o que o botão faz agora
function painel(s){const a=s.alvo;$$('.missao').forEach(m=>{m.classList.toggle('fim',!a);m.classList.toggle('auto',!!s.auto);m.querySelector('svg').style.transform=a?`rotate(${a.a}deg)`:'';m.querySelector('b').textContent=s.auto?(s.pego?'Entregando':'Pegando'):a?a.n:'Tudo entregue!';m.querySelector('span').textContent=s.auto?'o robô faz sozinho':a?`a ${num(a.d)} m`:'';});
 const b=$('#bAcao');if(b.dataset.k!==s.acao.k||b.textContent!==s.acao.t){b.dataset.k=s.acao.k;b.textContent=s.acao.t}$('#tEnter').textContent=s.acao.t.toLowerCase();$$('.conta').forEach(c=>c.textContent=`${s.ent}/4`)}
let vv=0;setInterval(()=>{if(modo==='controle'){if(visto)painel(visto);return}if(!jogo)return;const s=jogo.estado();vv+=(s.v*3.6-vv)*.4;$('#volta').textContent=tempo(s.volta||0);$('#melhor').textContent=s.melhor?`melhor ${tempo(s.melhor)}`:'volta';$('#vel').textContent=num(vv<.05?0:vv);painel(s)},100);
// ---------- celular e computador trocam estados completos, várias vezes por segundo
let serie=0,ultimo=0;const envia=()=>{if(!sala||modo!=='controle')return;ultimo=performance.now();sala.presence({k:'ctl',para:alvo,n:++serie,c:{...ctl}}).catch(()=>{})};
const NUM=['dx','dy','bx','by','al','ga','inc','gi'],CONTA=['cam','rec','ac'],txt=(v,n)=>String(v??'').slice(0,n);
const limpa=c=>{const o={};if(!c||typeof c!=='object')return null;for(const k of NUM)o[k]=lim(+c[k]||0,-1,1);for(const k of CONTA)o[k]=+c[k]||0;o.par=0;o.pose=Array.isArray(c.pose)?[String(c.pose[0]),+c.pose[1]||0]:['',0];return o};
let base=null,nVisto=-1,toquesR=null,avR=null;
function chegou(peers){const eu=peers.find(p=>p.sameTab),meus=peers.filter(p=>p.isMe&&!p.sameTab&&p.kind==='viewer');
 if(modo==='controle'){const t=meus.find(p=>p.peer===alvo&&p.presence.k==='tela')||meus.find(p=>p.presence.k==='tela');corpo.classList.toggle('ligado',!!t);if(!t){visto=null;return}if(alvo!==t.peer){alvo=t.peer;envia()}
  const s=t.presence.t;if(!s||typeof s!=='object')return;const a=s.alvo&&typeof s.alvo==='object'?{n:txt(s.alvo.n,20),d:+s.alvo.d||0,a:+s.alvo.a||0}:null;visto={ent:+s.ent||0,pego:txt(s.pego,20),auto:!!s.auto,alvo:a,acao:{t:txt(s.acao?.t,12)||'Pegar',k:['on','meio','off','para'].includes(s.acao?.k)?s.acao.k:'off'}};
  if(+s.q!==toquesR){if(toquesR!=null)vibra(22);toquesR=+s.q}if(Array.isArray(s.a)&&s.a[1]!==avR){if(avR!==null&&s.a[0])aviso(txt(s.a[0],120),!!s.a[2]);avR=s.a[1]}return}
 if(modo==='toque')return;
 const cts=eu?meus.filter(p=>p.presence.k==='ctl'&&p.presence.para===eu.peer).sort((a,b)=>b.updatedAt-a.updatedAt):[],p=cts.find(p=>p.peer===piloto&&Date.now()-p.updatedAt<2000)||cts[0];   // quem já pilota continua até sumir
 if(p){const n=+p.presence.n;if(piloto!==p.peer){piloto=p.peer;nVisto=-1;const c=limpa(p.presence.c);base={pose:ctl.pose[1]-(c?.pose[1]||0)};for(const k of CONTA)base[k]=ctl[k]-(c?.[k]||0);muda('tela');navigator.wakeLock?.request('screen').catch(()=>{});aviso('Celular no controle. Pode pilotar!')}
  if(n!==nVisto){nVisto=n;recebido=performance.now();const c=limpa(p.presence.c);if(c){for(const k of CONTA)c[k]+=base[k];c.pose[1]+=base.pose;Object.assign(ctl,c);pinta();aplica(ctl)}}}
 else if(piloto){piloto=null;solta();aplica(ctl);muda('pc');aviso('O celular saiu do controle.')}}
// se o celular ficar mudo, o robô para, como no robô de verdade
setInterval(()=>{if(piloto&&performance.now()-recebido>700&&NUM.some(k=>ctl[k])){solta();aplica(ctl);aviso('Sem sinal do celular: robô parado.')}if(modo==='controle'&&performance.now()-ultimo>220)envia()},120);
let antes='';setInterval(()=>{if(!sala||!jogo||modo==='toque'||modo==='controle')return;const s=jogo.estado(),t={ent:s.ent,pego:s.pego||'',auto:s.auto?1:0,acao:s.acao,alvo:s.alvo&&{n:s.alvo.n,d:+s.alvo.d.toFixed(1),a:Math.round(s.alvo.a)},q:toques,a:ultAv},j=JSON.stringify(t);if(j!==antes){antes=j;sala.presence({k:'tela',t}).catch(()=>{})}},80);
const api={toque,aviso,modo:()=>modo,abre,recebe:chegou,usa(s,ja){sala=s;if(!ja)s?.onPeers(e=>chegou(e.peers));envia()},
 controla(){solta();toquesR=avR=null;alvo=null;visto=null;corpo.classList.remove('ligado');jogo?.pausa(true);muda('controle')},
 larga(){solta();sala=null;visto=null;muda('toque');jogo?.pausa(false);abre();aplica(ctl)}};
if(self!==top)corpo.classList.add('embutido');
muda(modo);ligar(api);
