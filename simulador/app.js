import{hospeda,conecta,limpaCodigo}from'./sala.js';
// Interface: alavancas, teclado, placar e a ligação entre o celular e o computador
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],lim=(v,a,b)=>Math.min(b,Math.max(a,v));
const toque=matchMedia('(pointer:coarse)').matches;
const ctl={dx:0,dy:0,bx:0,by:0,al:0,ga:0,inc:0,gi:0,rit:1,aju:1,par:0,pose:['',0],cam:0,rec:0};
let modo=toque?'toque':'pc',jogo=null,sala=null,alvo=null,piloto=null,recebido=0;
const guarda={le(){try{return+localStorage.getItem('braco.melhor')||null}catch{return null}},poe(v){try{localStorage.setItem('braco.melhor',v)}catch{}}};
const tempo=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')},${Math.floor(t*10%10)}`,num=(v,d=1)=>v.toFixed(d).replace('.',',');
const muda=m=>{modo=m;document.body.dataset.modo=m;pinta()};
let tm;let ate=0;const aviso=(t,forte)=>{const a=$('#aviso');if(!forte&&performance.now()<ate)return;if(forte)ate=performance.now()+3000;a.textContent=t;a.className='vis'+(forte?' forte':'');clearTimeout(tm);tm=setTimeout(()=>a.className=forte?'forte':'',forte?4200:2600)};
const vibra=n=>{try{navigator.vibrate?.(n)}catch{}};
// ---------- comandos
const mandou=()=>{if(modo==='controle')envia();else aplica(ctl)};
const aplica=c=>jogo?.comanda(c);
const pinta=()=>{for(const b of[$('#parar'),$('#bPar')]){b.textContent=ctl.par?'Liberar':'Parar';b.setAttribute('aria-pressed',!!ctl.par)}$('#parado').hidden=!ctl.par||modo==='toque'||modo==='controle';$('#parado').textContent=modo==='tela'?'Robô parado. Toque em Liberar no celular.':'Robô parado. Aperte Espaço ou clique em Liberar.';$$('[data-op]').forEach(b=>{const[k,v]=b.dataset.op.split(',');b.setAttribute('aria-pressed',ctl[k]===+v)})};
const pose=p=>{ctl.pose=[p,ctl.pose[1]+1];mandou()},parar=v=>{ctl.par=v??(ctl.par?0:1);if(ctl.par){solta();vibra(30)}pinta();mandou()},camera=()=>{ctl.cam++;mandou()},recomeca=()=>{ctl.rec++;ctl.par=0;pinta();mandou()};
$$('[data-pose]').forEach(b=>b.onclick=()=>pose(b.dataset.pose));$('#parar').onclick=()=>parar();$('#bPar').onclick=e=>{parar();e.currentTarget.blur()};$('#bTec').onclick=e=>{const v=document.body.classList.toggle('teclas');e.currentTarget.setAttribute('aria-expanded',v);e.currentTarget.blur()};$('#bCam').onclick=camera;$('#bRec').onclick=recomeca;$('#rCam').onclick=camera;$('#rRec').onclick=recomeca;
$$('[data-op]').forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.op.split(',');ctl[k]=+v;pinta();mandou()});
$('#bMais').onclick=()=>{const m=$('#mais');m.hidden=!m.hidden;$('#bMais').setAttribute('aria-expanded',!m.hidden);$('#bMais').classList.toggle('on',!m.hidden)};
const soltos=[];const solta=()=>{soltos.forEach(f=>f());for(const k of['dx','dy','bx','by','al','ga','inc','gi'])ctl[k]=0};
$$('[data-seg]').forEach(b=>{const[k,v]=b.dataset.seg.split(',');const l=()=>{ctl[k]=+v;b.classList.add('on');mandou()},d=()=>{if(b.classList.contains('on')){b.classList.remove('on');if(ctl[k]===+v)ctl[k]=0;mandou()}};soltos.push(()=>b.classList.remove('on'));
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);l()});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,d);b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();e.stopPropagation();l()}});b.addEventListener('keyup',d);b.addEventListener('blur',d);b.addEventListener('contextmenu',e=>e.preventDefault())});
function alavanca(el,X,Y){const bola=el.querySelector('i');let id=null;const poe=(x,y)=>{const h=Math.hypot(x,y);if(h>1){x/=h;y/=h}bola.style.transform=`translate(${x*62}%,${-y*62}%)`;const z=v=>{const a=Math.abs(v);return a<.12?0:Math.sign(v)*((a-.12)/.88)**1.35};ctl[X]=+z(x).toFixed(3);ctl[Y]=+z(y).toFixed(3);mandou()};
 const mv=e=>{const r=el.getBoundingClientRect(),q=r.width/2*.62;poe((e.clientX-r.left-r.width/2)/q,-(e.clientY-r.top-r.height/2)/q)},fim=e=>{if(e&&e.pointerId!==id)return;id=null;el.classList.remove('on');poe(0,0)};
 el.addEventListener('pointerdown',e=>{if(id!=null)return;e.preventDefault();id=e.pointerId;el.setPointerCapture(id);el.classList.add('on');mv(e)});el.addEventListener('pointermove',e=>e.pointerId===id&&mv(e));for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,fim);
 const t={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]},on=new Set,s=()=>{let x=0,y=0;for(const k of on){x+=t[k][0];y+=t[k][1]}poe(x*.8,y*.8)};el.addEventListener('keydown',e=>{if(t[e.key]){e.preventDefault();e.stopPropagation();on.add(e.key);s()}});el.addEventListener('keyup',e=>{if(on.delete(e.key)){e.stopPropagation();s()}});el.addEventListener('blur',()=>{if(on.size){on.clear();s()}});
 soltos.push(()=>{id=null;el.classList.remove('on');bola.style.transform=''})}
alavanca($('#pA'),'dx','dy');alavanca($('#pB'),'bx','by');
// ---------- teclado
const TEC={KeyW:['dy',1],KeyS:['dy',-1],KeyA:['dx',-1],KeyD:['dx',1],ArrowLeft:['bx',-1],ArrowRight:['bx',1],ArrowUp:['by',1],ArrowDown:['by',-1],KeyR:['al',1],KeyF:['al',-1],KeyQ:['ga',1],KeyE:['ga',-1],KeyT:['inc',1],KeyG:['inc',-1],KeyZ:['gi',-1],KeyX:['gi',1]},baixo=new Set;
const teclas=()=>{const s={};for(const c of Object.values(TEC))s[c[0]]=0;for(const k of baixo)s[TEC[k][0]]+=TEC[k][1];Object.assign(ctl,s);mandou()};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(TEC[e.code]){e.preventDefault();if(!e.repeat){baixo.add(e.code);teclas()}return}if(e.repeat||modo==='tela')return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();parar()}else if(e.code==='KeyC')camera();else if(/^(Digit|Numpad)[1-4]$/.test(e.code))pose(['guardar','pegar','empe','alcancar'][+e.code.at(-1)-1])});
addEventListener('keyup',e=>{if(baixo.delete(e.code))teclas()});addEventListener('blur',()=>{if(baixo.size){baixo.clear();teclas()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){solta();baixo.clear();mandou()}});
// girar a câmera arrastando na pista
{const cv=$('#cv');let u=null;cv.addEventListener('pointerdown',e=>{u=[e.pointerId,e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!u||u[0]!==e.pointerId)return;jogo?.orbita((e.clientX-u[1])*.007,(e.clientY-u[2])*.006);u=[e.pointerId,e.clientX,e.clientY]});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>u=null)}
// ---------- jogo
const evento=(q,a,b)=>{if(q==='aviso'){aviso(a,b);ultAv=[a,++nAv]}else if(q==='recorde')guarda.poe(a);else if(q==='camera')aviso(`Câmera: ${a.toLowerCase()}`);if(modo==='toque'&&(q==='pegou'||q==='batida'))vibra(q==='pegou'?25:12);if(q==='pegou'||q==='batida')toques++};
let ultAv=['',0],nAv=0,toques=0,abrindo=null;
function abre(){if(abrindo)return abrindo;return abrindo=(async()=>{try{const m=await import('./mundo.js');jogo=await m.cria($('#cv'),evento);window.__jogo=jogo;const r=guarda.le();if(r)jogo.melhor(r);aplica(ctl);$('#carrega').hidden=true;if(!sessionStorage?.getItem?.('visto'))aviso(toque?'Leve os quatro objetos até o palete de entrega.':'Leve os quatro objetos até o palete. Use o teclado ou o celular.')}
 catch(e){console.error(e);$('#carrega p').textContent='A pista 3D não abriu neste aparelho. Atualize a página ou tente em outro navegador.'}})()}
let vv=0;const mostra=()=>{if(!jogo||modo==='controle')return;const s=jogo.estado();vv+=(s.v*3.6-vv)*.4;$('#ent').textContent=`${s.ent}/4`;$('#volta').textContent=tempo(s.volta||0);$('#melhor').textContent=s.melhor?`melhor ${tempo(s.melhor)}`:'volta';$('#vel').textContent=num(vv<.05?0:vv)};setInterval(mostra,100);
// ---------- ligação celular-computador (só entre aparelhos da mesma conta)
let serie=0,ultimo=0;const envia=()=>{if(!sala||modo!=='controle')return;ultimo=performance.now();sala.presence({k:'ctl',para:alvo,n:++serie,c:{...ctl}}).catch(()=>{})};
const NUM=['dx','dy','bx','by','al','ga','inc','gi'];
const limpa=c=>{const o={};if(!c||typeof c!=='object')return null;for(const k of NUM)o[k]=lim(+c[k]||0,-1,1);o.rit=lim(Math.round(+c.rit||0),0,2);o.aju=c.aju?1:0;o.par=c.par?1:0;o.cam=+c.cam||0;o.rec=+c.rec||0;o.pose=Array.isArray(c.pose)?[String(c.pose[0]),+c.pose[1]||0]:['',0];return o};
let base=null,ini=null,nVisto=-1;
function chegou(peers){const eu=peers.find(p=>p.sameTab);const meus=peers.filter(p=>p.isMe&&!p.sameTab&&p.kind==='viewer');
 if(modo==='controle'){const t=meus.find(p=>p.peer===alvo&&p.presence.k==='tela');if(!t){const o=meus.find(p=>p.presence.k==='tela');if(o){alvo=o.peer;envia()}return}
  const s=t.presence.t;if(s&&typeof s==='object'){$('#rTxt').textContent=`${+s.ent||0}/4 entregues · ${num((+s.v||0)*3.6)} km/h${s.pego?` · ${String(s.pego).slice(0,20)} na garra`:''}`;if(+s.q!==toquesR){if(toquesR!=null)vibra(22);toquesR=+s.q}if(Array.isArray(s.a)&&s.a[1]!==avR){avR=s.a[1];const m=String(s.a[0]).slice(0,120);if(m)recado(m)}}return}
 if(modo==='toque')return;
 const cts=eu?meus.filter(p=>p.presence.k==='ctl'&&p.presence.para===eu.peer).sort((a,b)=>b.updatedAt-a.updatedAt):[],p=cts.find(p=>p.peer===piloto&&Date.now()-p.updatedAt<2000)||cts[0];   // quem já pilota continua até sumir
 if(p){const n=+p.presence.n;if(piloto!==p.peer){piloto=p.peer;nVisto=-1;const c=limpa(p.presence.c);base={cam:ctl.cam-(c?.cam||0),rec:ctl.rec-(c?.rec||0),pose:ctl.pose[1]-(c?.pose[1]||0)};muda('tela');navigator.wakeLock?.request('screen').catch(()=>{});$('#parTxt').textContent='Celular no controle.';$('#qr').hidden=true;aviso('Celular conectado. Pode pilotar.')}
  if(n!==nVisto){nVisto=n;recebido=performance.now();const c=limpa(p.presence.c);if(c){c.cam+=base.cam;c.rec+=base.rec;c.pose[1]+=base.pose;const era=ctl.par;Object.assign(ctl,c);if(era!==ctl.par)pinta();aplica(ctl)}}}
 else if(piloto){piloto=null;solta();aplica(ctl);muda('pc');$('#parTxt').innerHTML=texto;$('#qr').hidden=false;aviso('O celular saiu do controle.')}}
let toquesR=null,avR=null,rt;const recado=m=>{const e=$('#rTxt');e.textContent=m;rt=performance.now()};
// se o celular ficar mudo, o robô para, como no robô de verdade
setInterval(()=>{if(piloto&&performance.now()-recebido>700&&NUM.some(k=>ctl[k])){solta();aplica(ctl);aviso('Sem sinal do celular: robô parado.')}if(modo==='controle'&&performance.now()-ultimo>220)envia()},120);
let antes='';setInterval(()=>{if(!sala||!jogo||modo==='toque'||modo==='controle')return;const s=jogo.estado(),t={ent:s.ent,v:+s.v.toFixed(2),pego:s.pego||'',q:toques,a:ultAv},j=JSON.stringify(t);if(j!==antes){antes=j;sala.presence({k:'tela',t}).catch(()=>{})}},100);
let codigo=limpaCodigo(location.hash.slice(1));
const diz=t=>$('#rTxt').textContent=t;
const liga=cod=>{sala?.sai?.();codigo=cod;$('#fCod').hidden=true;history.replaceState(null,'','#'+cod);diz('Conectando ao computador…');sala=conecta(cod,diz);sala.onPeers(e=>chegou(e.peers));envia()};
const vira=()=>{solta();toquesR=avR=null;alvo=null;jogo?.pausa(true);muda('controle');if(codigo.length===5)liga(codigo);else{$('#fCod').hidden=false;diz('Abra este simulador no computador e digite o código que aparece lá.')}};
$('#bUsa').onclick=vira;$('#fCod').onsubmit=e=>{e.preventDefault();const c=limpaCodigo($('#cod').value);if(c.length!==5)return diz('O código tem 5 letras ou números.');$('#cod').blur();liga(c)};
$('#bSai').onclick=()=>{solta();sala?.sai?.();sala=null;codigo='';$('#fCod').hidden=true;history.replaceState(null,'',location.pathname);muda('toque');jogo?.pausa(false);abre();aplica(ctl)};
// o computador abre a sala e mostra o código; o celular que leu o código já abre como controle
const mostraCodigo=c=>{const t=$('#parTxt'),q=$('#qr');if(!c){q.hidden=true;t.textContent='A ligação com o celular não abriu agora. Tentando de novo…';return}
 const u=location.origin+location.pathname+'#'+c,r=qrcode(0,'M');r.addData(u);r.make();q.innerHTML=r.createSvgTag({cellSize:4,margin:6,scalable:true});q.hidden=false;t.innerHTML='<strong>Pilote pelo celular.</strong> Aponte a câmera do celular para o código. Ele vira o controle. ';const b=document.createElement('span');b.className='cod';b.textContent=c;t.append(b);texto=t.innerHTML};
let texto='';
if(self!==top)document.body.classList.add('embutido');   // dentro do quadro da página do projeto
muda(modo);
if(codigo.length===5&&(toque||new URLSearchParams(location.search).has('controle')))vira();
else{abre();if(!toque){sala=hospeda(mostraCodigo);sala.presence({k:'tela'});sala.onPeers(e=>chegou(e.peers))}}
