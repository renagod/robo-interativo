// Modelo 3D interativo: gira, aproxima, desmonta e move as juntas com os mesmos limites do robô
import * as T from 'three';
import{OrbitControls}from'./lib/OrbitControls.js';
import{robo}from'./simulador/cena.js';
import{N,LIM,VEL,POSES,lim,abre,fecha,folga,caminho}from'./simulador/regras.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NOMES={base:'Base',ombro:'Ombro',cotovelo:'Cotovelo',punho:'Punho',giro:'Giro da mão',garra:'Garra'};
const cv=$('#cv'),r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
const cena=new T.Scene,cam=new T.PerspectiveCamera(32,1,.02,20),orb=new OrbitControls(cam,cv);
Object.assign(orb,{enableDamping:!calmo,dampingFactor:.08,enablePan:false,minDistance:.3,maxDistance:3,maxPolarAngle:Math.PI*.54});orb.enableZoom=false;cv.style.touchAction='pan-y';   // a roda do mouse e o dedo continuam rolando a página
const escuro=document.documentElement.dataset.theme==='dark';cena.add(new T.HemisphereLight('#ffffff',escuro?'#8b93a8':'#d8c7ae',escuro?2.6:1.9));
const sol=new T.DirectionalLight('#fff4e6',2.8);sol.position.set(.9,-1.1,1.9);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-.8,right:.8,top:.8,bottom:-.8,near:.3,far:5});sol.shadow.bias=-.0004;sol.shadow.normalBias=.004;const contra=new T.DirectionalLight('#ffd7bd',1.1);contra.position.set(-1.4,1.2,.8);cena.add(sol,contra);
const chao=new T.Mesh(new T.PlaneGeometry(6,6),new T.ShadowMaterial({opacity:escuro?.4:.2}));chao.receiveShadow=true;cena.add(chao);
let j={base:-24,ombro:62,cotovelo:-74,punho:4,giro:0,garra:42},rota=null,e=0,eA=0,suja=true,voo=null,rb;
const quieto={origem:()=>[0,0,0],q:[0,0,0,1],rodas:['fl','fr','rl','rr'].map(n=>({n,u:0,ang:0}))};
const pega=()=>{rb.raiz.updateMatrixWorld(true);return rb.pega.getWorldPosition(new T.Vector3)};
// Cada parte: para onde olhar, de onde olhar e em que posição deixar o braço
const VISTAS={geral:()=>[[.05,-.01,.225],[.84,-1.00,.53]],garra:()=>{const p=pega();return[[p.x-.03,p.y,p.z],[p.x+.36,p.y-.52,p.z+.26]]},ombro:()=>[[.02,0,.29],[-.18,-.92,.50]],suspensao:()=>[[.09,-.12,.11],[.52,-.66,.24]],eletronica:()=>[[-.12,0,.14],[-.86,-.40,.50]],forca:()=>[[.20,0,.20],[.42,-1.42,.40]],aberto:()=>[[.12,0,.30],[1.22,-1.50,.80]]};
const voa=(n,ja)=>{const[a,b]=VISTAS[n]().map(v=>new T.Vector3(...v)),estreito=cam.aspect<1?1.25/Math.max(.62,cam.aspect):1;b.sub(a).multiplyScalar(estreito).add(a);voo={a0:orb.target.clone(),b0:cam.position.clone(),a,b,t:ja||calmo?1:0};suja=true};
const POSE={garra:'alcancar',ombro:'alcancar',suspensao:null,eletronica:'guardar',forca:null};
function monta(){rb.pose(quieto,j);const k=e*e*(3-2*e);if(k>0){rb.torre.position.z=.09*k;rb.braco.position.z=.253+.07*k;rb.ante.position.x=.165+.075*k;rb.punho.position.x=.106+.055*k;rb.mao.position.x=.05*k;for(const[d,s]of[[rb.dedoR,1],[rb.dedoL,-1]]){d.position.y+=s*.035*k;d.position.x+=.03*k}for(const n in rb.sus){const o=rb.sus[n],l=n[1]==='l'?1:-1;o.w.position.y=l*(.171+.11*k);o.s.position.y=l*.055*k;for(const g of[o.am,o.ha]){g.position.y+=l*.03*k;g.position.z+=.05*k}}}else{rb.torre.position.z=0;rb.braco.position.z=.253;rb.ante.position.x=.165;rb.punho.position.x=.106;rb.mao.position.x=0;for(const n in rb.sus){const o=rb.sus[n],l=n[1]==='l'?1:-1;o.w.position.y=l*.171;o.s.position.y=0}}}
const mostra=()=>{for(const k of N){const i=$('#j-'+k);if(document.activeElement!==i||rota)i.value=k==='garra'?abre(j.garra):j[k];$('#o-'+k).textContent=k==='garra'?`${Math.round(abre(j.garra))} mm`:`${Math.round(j[k])}°`}};
$('#juntas').innerHTML=N.map(k=>{const[a,b]=k==='garra'?[0,Math.floor(abre(LIM.garra[1]))]:LIM[k];return`<label for="j-${k}">${NOMES[k]}<output id="o-${k}" for="j-${k}"></output><input type="range" id="j-${k}" min="${a}" max="${b}" step="1"></label>`}).join('');
const marca=p=>$$('#poses button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pose===p));
for(const k of N)$('#j-'+k).oninput=ev=>{rota=null;marca('');const v=k==='garra'?fecha(+ev.target.value):+ev.target.value,de=j[k],n=Math.ceil(Math.abs(v-de))||1;let ok=true;const f0=folga(j);for(let i=1;i<=n;i++){const q={...j,[k]:de+(v-de)*i/n};const f=folga(q);if(f<5&&f<f0-1e-3){ok=false;break}j=q}$('#limite').textContent=ok?'':`${NOMES[k]}: daqui o braço encostaria no robô ou no chão.`;if(!ok)ev.target.value=k==='garra'?abre(j.garra):j[k];mostra();suja=true};
const vai=n=>{rota=caminho(j,POSES[n],false).map(q=>n==='guardar'?{...q,base:0}:q);marca(n);$('#limite').textContent='';if(calmo){j={...rota.at(-1)};rota=null;mostra()}suja=true};
$('#poses').onclick=ev=>{const b=ev.target.closest('[data-pose]');b&&vai(b.dataset.pose)};
$('#partes').onclick=ev=>{const b=ev.target.closest('[data-parte]');if(!b)return;const era=b.getAttribute('aria-expanded')==='true';$$('#partes button').forEach(x=>x.setAttribute('aria-expanded',x===b&&!era));if(era)return voa('geral');const n=b.dataset.parte;if(n==='forca'){rota=[{...j,base:0,ombro:12,cotovelo:-6,punho:-4,giro:0}];if(folga(rota[0])<5)rota=[{...j,base:0,ombro:30,cotovelo:-14,punho:-10,giro:0}];const via=caminho(j,[rota[0].ombro,rota[0].cotovelo,rota[0].punho,0,null],true).map(q=>({...q,base:0}));rota=via;marca('')}else if(POSE[n])vai(POSE[n]);if(eA)desmonta(0);depois=n;if(calmo||!rota){voa(n);depois=null}else if(n!=='garra')voa(n);
 if(innerWidth<=960)$('#palco').scrollIntoView({behavior:calmo?'auto':'smooth',block:'start'})};
let depois=null;const desmonta=v=>{eA=v;$('#abreTudo').setAttribute('aria-pressed',!!v);$('#abreTudo').textContent=v?'Montar':'Desmontar';if(calmo)e=v;suja=true};
$('#abreTudo').onclick=()=>{desmonta(eA?0:1);voa(eA?'aberto':'geral')};
const zoom=f=>{const a=orb.target.clone(),d=cam.position.clone().sub(a);d.setLength(lim(d.length()*f,orb.minDistance,orb.maxDistance));voo={a0:a,b0:cam.position.clone(),a:a.clone(),b:a.clone().add(d),t:calmo?1:.5};suja=true};
$('#mais').onclick=()=>zoom(.75);$('#menos').onclick=()=>zoom(1.33);$('#inteiro').onclick=()=>voa('geral');
orb.addEventListener('start',()=>{voo=null;giro=false});orb.addEventListener('change',()=>suja=true);
// dois dedos aproximam
{const P=new Map;let d0=0;cv.addEventListener('pointerdown',ev=>{P.set(ev.pointerId,ev);if(P.size===2)d0=dist()});const dist=()=>{const[a,b]=[...P.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};cv.addEventListener('pointermove',ev=>{if(!P.has(ev.pointerId))return;P.set(ev.pointerId,ev);if(P.size===2){const d=dist(),v=cam.position.clone().sub(orb.target);v.setLength(lim(v.length()*d0/d,orb.minDistance,orb.maxDistance));cam.position.copy(orb.target).add(v);d0=d;suja=true}});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,ev=>P.delete(ev.pointerId))}
const tam=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();suja=true};
let visto=true,ant=0,giro=!calmo;new IntersectionObserver(l=>visto=l[0].isIntersecting).observe(cv);
function quadro(t){requestAnimationFrame(quadro);const dt=Math.min(.05,(t-ant)/1000);ant=t;if(!visto||document.hidden)return;
 if(rota){const a=rota[0];let f=0;const n={};for(const k of N){const d=a[k]-j[k];f=Math.max(f,Math.abs(d));n[k]=j[k]+lim(d,-VEL[k]*1.3*dt,VEL[k]*1.3*dt)}j=n;if(f<.3)rota.shift();if(!rota.length){rota=null;if(depois){voa(depois);depois=null}}mostra();suja=true}
 if(e!==eA){e=Math.abs(eA-e)<.004?eA:e+lim(eA-e,-1.1*dt,1.1*dt);suja=true}
 if(voo){voo.t=Math.min(1,voo.t+dt/1.1);const k=1-(1-voo.t)**3;orb.target.lerpVectors(voo.a0,voo.a,k);cam.position.lerpVectors(voo.b0,voo.b,k);if(voo.t>=1)voo=null;suja=true}
 orb.autoRotate=giro&&!voo;orb.autoRotateSpeed=.55;orb.update(dt);
 if(suja){suja=false;monta();r.render(cena,cam)}}
(async()=>{try{rb=await robo();cena.add(rb.raiz);monta();new ResizeObserver(tam).observe(cv);tam();voa('geral',true);cam.position.copy(voo.b);orb.target.copy(voo.a);mostra();$('#espera').hidden=true;requestAnimationFrame(quadro);window.__modelo={get j(){return j},voa,vai,desmonta,get e(){return e},para(){giro=false},pinta(){monta();r.render(cena,cam)}}}catch(x){console.error(x);$('#espera').textContent='O modelo 3D não abriu neste navegador. O simulador e os arquivos continuam disponíveis.'}})();
