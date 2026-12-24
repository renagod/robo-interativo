// Motor 3D único da página: um robô e um canvas só, que passam de quadro em quadro
import * as T from 'three';
import{OrbitControls}from'../../lib/OrbitControls.js';
import{robo,circuito,ambiente}from'../simulador/cena.js';
import{contato}from'../simulador/materiais.js';
import{Veiculo}from'../simulador/fisica.js';
import{ponto,progresso}from'../simulador/pista.js';
import{N,LIM,VEL,POSES,R,lim,abre,fecha,folga,caminho,centro,fk,direcao,CURVA,EM_X}from'../simulador/regras.js';
export{N,LIM,POSES,lim,abre,fecha,folga};
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,tema=()=>document.documentElement.dataset.theme==='dark';
let pronto;export const motor=()=>pronto??=cria();
async function cria(){
 const cv=document.createElement('canvas');cv.className='cv3d';const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const cam=new T.PerspectiveCamera(32,1,.02,60);cam.up.set(0,0,1);const orb=new OrbitControls(cam,cv);Object.assign(orb,{enableDamping:!calmo,dampingFactor:.08,enablePan:false,minDistance:.28,maxDistance:3.2,maxPolarAngle:Math.PI*.54});
 // ---------- estúdio: fundo transparente, sombra no chão e uma esteira que corre quando as rodas giram
 const est=new T.Scene,hemi=new T.HemisphereLight('#fff','#d8c7ae',1.9),sol=new T.DirectionalLight('#fff4e6',2.8),contra=new T.DirectionalLight('#ffd7bd',1.1);sol.position.set(.9,-1.1,1.9);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-.85,right:.85,top:.85,bottom:-.85,near:.3,far:5});sol.shadow.bias=-.0004;sol.shadow.normalBias=.004;contra.position.set(-1.4,1.2,.8);
 const sombra=new T.Mesh(new T.PlaneGeometry(6,6),new T.ShadowMaterial({opacity:.2}));sombra.receiveShadow=true;
 const fx=document.createElement('canvas');fx.width=512;fx.height=256;{const g=fx.getContext('2d'),q=g.createLinearGradient(0,0,0,256);for(const[k,a]of[[0,0],[.18,1],[.82,1],[1,0]])q.addColorStop(k,`rgba(110,112,118,${a*.55})`);g.fillStyle=q;for(let i=0;i<4;i++)g.fillRect(i*128,0,60,256)}
 const ft=new T.CanvasTexture(fx);ft.wrapS=T.RepeatWrapping;ft.repeat.set(2.5,1);const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:ft},x:{value:0},k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D m;uniform float x,k;void main(){vec4 c=texture2D(m,vec2(u.x*2.5+x,u.y));float b=smoothstep(0.,.22,u.x)*smoothstep(1.,.78,u.x);gl_FragColor=vec4(c.rgb,c.a*b*k);}'});
 const fita=new T.Mesh(new T.PlaneGeometry(1.7,.62),fm);fita.position.z=.001;est.add(hemi,sol,contra,sombra,fita);
 const luz=()=>{const e=tema();hemi.groundColor.set(e?'#8b93a8':'#d8c7ae');hemi.intensity=e?2.6:1.9;sombra.material.opacity=e?.42:.2};luz();
 let rua=null;const pista=()=>{if(rua)return rua;rua=new T.Scene;rua.amb=ambiente(rua,r,{lado:1.9,mapa:1536});rua.add(circuito(true));return rua};
 const rb=await robo();est.add(rb.raiz);const peso=new T.Mesh(new T.CylinderGeometry(1,1,1,28),new T.MeshStandardMaterial({color:'#c8102e',roughness:.4}));peso.castShadow=true;peso.rotation.x=Math.PI/2;peso.visible=false;rb.pega.add(peso);
 // ---------- estado do robô
 const m={T,rb,cam,orb,peso,calmo,fita,j:{base:-24,ombro:62,cotovelo:-74,punho:4,giro:0,garra:42},e:0,eA:0,vel:0,velA:0,rota:null,giro:false,ouve:null};
 const rodas=['fl','fr','rl','rr'].map(n=>({n,u:0,ang:0,dir:0}));m.rodas=rodas;const quieto={origem:()=>[0,0,0],q:[0,0,0,1],rodas};m.corpo=quieto;m.quieto=quieto;
 const garra=()=>{rb.raiz.updateMatrixWorld(true);return rb.pega.getWorldPosition(new T.Vector3)};
 const VISTAS={geral:()=>[[.05,-.01,.215],[.86,-1.03,.55]],garra:()=>{const p=garra();return[[p.x-.03,p.y,p.z],[p.x+.32,p.y-.48,p.z+.24]]},ombro:()=>[[.05,0,.31],[-.16,-1.02,.50]],direcao:()=>[[0,0,.13],[.55,-.80,1.05]],suspensao:()=>[[.05,-.06,.205],[.76,-.90,.40]],tras:()=>[[-.10,0,.15],[-.88,-.44,.50]],aberto:()=>[[.12,0,.30],[1.18,-1.46,.78]],lado:()=>[[.12,0,.19],[.30,-1.55,.34]],frente:()=>[[.02,0,.20],[1.60,.16,.36]],app:()=>[[.09,-.01,.22],[1.62,-1.02,.86]]};
 let voo=null,suja=true;m.suja=()=>suja=true;
 m.voa=(n,ja)=>{const guarda=m.j;if(m.rota)m.j=m.rota.at(-1);if(n==='garra')monta();const[a,b]=(typeof n==='string'?VISTAS[n]():n).map(v=>new T.Vector3(...v)),k=(cam.aspect<1.25?lim(1.25/cam.aspect,1,1.9)**.8:1)*1.1;m.j=guarda;b.sub(a).multiplyScalar(k).add(a);if(ja||calmo){orb.target.copy(a);cam.position.copy(b);voo=null}else voo={a0:orb.target.clone(),b0:cam.position.clone(),a,b,t:0};suja=true};
 m.zoom=f=>{const a=orb.target.clone(),d=cam.position.clone().sub(a);d.setLength(lim(d.length()*f,orb.minDistance,orb.maxDistance));voo={a0:a,b0:cam.position.clone(),a:a.clone(),b:a.clone().add(d),t:.4};suja=true};
 m.vai=(p,seguro)=>{const q=typeof p==='string'?POSES[p]:p;m.rota=caminho(m.j,q,!!seguro).map(k=>p==='guardar'?{...k,base:0}:k);suja=true};
 m.poe=(k,v)=>{m.rota=null;const de=m.j[k],n=Math.ceil(Math.abs(v-de))||1,f0=folga(m.j);let ok=true;for(let i=1;i<=n;i++){const q={...m.j,[k]:de+(v-de)*i/n},f=folga(q);if(f<5&&f<f0-1e-3){ok=false;break}m.j=q}suja=true;return ok};
 function monta(){rb.pose(m.corpo,m.j);const k=m.e*m.e*(3-2*m.e);rb.torre.position.z=.09*k;rb.braco.position.z=.253+.07*k;rb.ante.position.x=.165+.075*k;rb.punho.position.x=.106+.055*k;rb.mao.position.x=.05*k;for(const n in rb.sus){const o=rb.sus[n],l=n[1]==='l'?1:-1;o.w.position.y=l*(.042+.10*k);o.e.position.y=l*(.166+.03*k);o.s.position.y=l*.055*k;if(k)for(const g of[o.am,o.ha]){g.position.y+=l*.03*k;g.position.z+=.05*k}}if(k)for(const[d,s]of[[rb.dedoR,1],[rb.dedoL,-1]]){d.position.y+=s*.035*k;d.position.x+=.03*k}}
 // ---------- dono do canvas: o quadro que está na tela
 // desloca: [x, y] em fração do quadro, para dividir o palco com outra coisa. Em pé, usa deslocaPe
 const enquadra=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;cam.aspect=w/h;const d=dono?.desloca&&(w>h*1.1?dono.desloca:dono.deslocaPe||dono.desloca);d?cam.setViewOffset(w,h,-d[0]*w,-d[1]*h,w,h):cam.clearViewOffset();cam.updateProjectionMatrix()};
 let dono=null,ant=0,visto=true,estreou=false,ultCena='estudio';const ob=new ResizeObserver(()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(w,h,false);enquadra();if(dono?.novo&&dono.vista){dono.novo=false;m.voa(dono.vista,true)}suja=true});ob.observe(cv);new IntersectionObserver(l=>visto=l[0].isIntersecting).observe(cv);
 m.entra=(host,o={})=>{dono={cena:'estudio',...o,novo:!estreou};const corta=dono.cena!==ultCena;estreou=true;ultCena=dono.cena;host.prepend(cv);const c=dono.cena==='pista'?pista():est;c.add(rb.raiz);m.corpo=quieto;m.eA=o.e||0;m.velA=o.vel||0;m.giro=!!o.giro&&!calmo;m.rota=null;peso.visible=false;orb.enabled=o.orbita!==false;orb.enableZoom=matchMedia('(pointer:fine)').matches;cv.style.touchAction=matchMedia('(max-width:1023px)').matches?'pan-y':'none';cam.fov=o.fov||32;fita.rotation.z=0;enquadra();
  for(const w of rodas)w.u=w.dir=0;if(o.pose)o.ja||calmo?m.j={...m.j,...(Array.isArray(o.pose)?o.pose:POSES[o.pose]).reduce((a,v,i)=>v==null?a:{...a,[N[i+1]]:v},{})}:m.vai(o.pose);if(o.j){m.rota=[{...m.j,...o.j}];if(o.ja||calmo){m.j=m.rota[0];m.rota=null}}
  if(dono.vista&&!dono.novo)m.voa(dono.vista,corta);suja=true;const meu=dono;return()=>{if(dono===meu){dono=null;m.ouve=null}}};
 orb.addEventListener('start',()=>{voo=null;m.giro=false});orb.addEventListener('change',()=>suja=true);
 function passo(dt){if(m.rota){const a=m.rota[0],n={};let f=0;for(const k of N){const d=a[k]-m.j[k];f=Math.max(f,Math.abs(d));n[k]=m.j[k]+lim(d,-VEL[k]*1.25*dt,VEL[k]*1.25*dt)}m.j=n;if(f<.3)m.rota.shift();if(!m.rota.length)m.rota=null;m.ouve?.();suja=true}
  if(m.e!==m.eA){m.e=Math.abs(m.eA-m.e)<.004?m.eA:m.e+lim(m.eA-m.e,-1.3*dt,1.3*dt);suja=true}
  if(m.vel!==m.velA){m.vel=Math.abs(m.velA-m.vel)<.01?m.velA:m.vel+lim(m.velA-m.vel,-(m.freio||1.4)*dt,1.4*dt)}if(m.vel){for(const w of rodas)if(!w.presa)w.ang+=m.vel*8*dt;fm.uniforms.x.value+=m.vel*8*.060*dt/1.7*2.5;suja=true}fm.uniforms.k.value+=((m.velA||m.vel?1:0)-fm.uniforms.k.value)*(1-Math.exp(-dt*5));fita.visible=dono?.cena!=='pista'&&fm.uniforms.k.value>.01;
  if(dono?.quadro){dono.quadro(dt,m);suja=true}
  if(voo){voo.t=Math.min(1,voo.t+dt/.95);const k=1-(1-voo.t)**3;orb.target.lerpVectors(voo.a0,voo.a,k);cam.position.lerpVectors(voo.b0,voo.b,k);if(voo.t>=1)voo=null;suja=true}
  if(orb.enabled){orb.autoRotate=m.giro&&!voo;orb.autoRotateSpeed=.6;orb.update(dt)}else if(dono?.cena!=='pista')cam.lookAt(orb.target)}
 const pinta=()=>{monta();r.toneMapping=dono?.cena==='pista'?T.ACESFilmicToneMapping:T.NoToneMapping;r.render(dono?.cena==='pista'?rua:est,cam)};
 const quadro=t=>{requestAnimationFrame(quadro);const dt=Math.min(.05,(t-ant)/1000);ant=t;if(!dono||!visto||document.hidden||m.parado)return;passo(dt);if(suja){suja=false;pinta()}};requestAnimationFrame(quadro);
 m.tema=()=>{luz();suja=true};m.foto=()=>pinta();m.anda=(s,v=1/30)=>{for(let i=0;i<s/v;i++)passo(v);pinta()};
 // ---------- piloto automático no circuito
 m.piloto=()=>{const c=new Veiculo(...ponto(0));let de=0,ate=1,s=0,rumo=0,lado=1,gir=0;const p=new T.Vector3,o=new T.Vector3;let novo=true;m.corpo=c;m.j={base:0,ombro:180,cotovelo:-112,punho:-74,giro:0,garra:-8.8};
  return{c,trecho(a,b,l=1){de=a;ate=b;lado=l;c.poe(...ponto(a));novo=true},passo(dt){const q=c.origem(),pr=progresso(q[0],q[1]);s=pr.s;const fim=((s-de+1)%1);if(ate-de<1&&fim>ate-de&&fim<ate-de+.1)c.poe(...ponto(de)),novo=true;const a=ponto(s+.022),d=Math.atan2(a[1]-q[1],a[0]-q[0])-c.rumo(),e=Math.atan2(Math.sin(d),Math.cos(d)),gr=lim(e*90,-35,35),D=direcao(CURVA,gir+=lim(gr-gir,-120*dt,120*dt)),v=.34/Math.max(...D.lado);c.rodas.forEach((w,i)=>w.dir=D.ang[i]*R);c.alvo=D.lado.map(k=>k*v);c.anda(dt);
   let dr=c.rumo()-rumo;dr=Math.atan2(Math.sin(dr),Math.cos(dr));rumo+=novo?dr:dr*(1-Math.exp(-dt*2.5));const y=rumo-lado*.95,k=cam.aspect<1.1?1.35:1;o.set(q[0]+Math.cos(rumo)*.05,q[1]+Math.sin(rumo)*.05,q[2]+.16);p.set(o.x+Math.cos(y)*.98*k,o.y+Math.sin(y)*.98*k,o.z+.30*k);const f=novo?1:1-Math.exp(-dt*6);cam.position.lerp(p,f);orb.target.lerp(o,f);cam.up.set(0,0,1);cam.lookAt(orb.target);novo=false;const fx=o.x-cam.position.x,fy=o.y-cam.position.y,fl=Math.hypot(fx,fy)||1;rua.amb.segue(q[0]+fx/fl*.6,q[1]+fy/fl*.6,q[2],cam);contato(rb)}}};
 // ---------- teste de tombamento: o peso é solto de uma vez na garra
 m.tomba=()=>{const X=[-1.2,-.4],c=new Veiculo(...X,0);const B={dobrado:{ombro:78,cotovelo:-72,punho:-62,base:0},frente:{ombro:6,cotovelo:-4,punho:-2,base:0},lado:{ombro:6,cotovelo:-4,punho:-2,base:90}};let t=0,kg=0,fim=false;m.corpo={origem:()=>{const o=c.origem();return[o[0]-X[0],o[1]-X[1],o[2]]},get q(){return c.q},rodas:c.rodas};
  return{poe(modo,k){kg=k;t=0;fim=false;m.rota=null;m.j={...B[modo],giro:0,garra:fecha(k?55:20)};c.poe(...X,0);c.rodas.forEach((w,i)=>w.dir=direcao(EM_X,B[modo].base?20:0).ang[i]*R);c.massaEm(...centro(m.j,0));for(let i=0;i<60;i++)c.anda(1/60);peso.visible=false;const d=.055,h=k/(Math.PI*(d/2)**2*7850);peso.scale.set(d/2,Math.max(.03,h),d/2)},passo(dt){if(fim)return;t+=dt;if(t>.7&&kg&&!peso.visible){peso.visible=true;c.massaEm(...centro(m.j,kg))}c.anda(dt);if(c.inclina()>38)fim=true},get fim(){return fim},get firme(){return t>3.2&&!fim},inclina:()=>c.inclina()}};
 return m}
