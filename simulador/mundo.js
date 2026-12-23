// O jogo: robô, braço, objetos, câmera e o que os comandos fazem
import * as T from 'three';
import * as C from 'cannon-es';
import{circuito,robo,COR}from'./cena.js';
import{Veiculo}from'./fisica.js';
import{LARGADA,PALETE,CERCA,progresso,apoio,chao}from'./pista.js';
import{N,LIM,VEL,POSES,CARGAS,ALTO,R,lim,centro,fk,mao,abre,fecha,folga,alcance,ik,caminho}from'./regras.js';
export const PARADO={dx:0,dy:0,bx:0,by:0,al:0,ga:0,inc:0,gi:0,par:0,pose:['',0],cam:0,rec:0,ac:0,man:0};
const AV=['','O braço encostaria em alguma coisa.'], MASSAS=[['braco',.196,.08,0,0],['ante',.187,0,.05,0],['punho',.123,0,0,.03],['mao',.274,0,0,.128]];
export async function cria(cv,avisa){
 const r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const cena=new T.Scene;cena.background=new T.Color(COR.ceu);cena.fog=new T.Fog('#f9ad6c',7,24);
 const ceu=new T.Mesh(new T.SphereGeometry(30,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(COR.ceu)},b:{value:new T.Color(COR.ceu2)}},vertexShader:'varying float h;void main(){h=normalize(position).z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.42,h)),1.);\n#include <colorspace_fragment>\n}'}));cena.add(ceu);
 cena.add(new T.HemisphereLight('#fff1df','#c98a55',1.5));const sol=new T.DirectionalLight('#fff3e2',2.5);sol.castShadow=true;sol.shadow.mapSize.set(1536,1536);Object.assign(sol.shadow.camera,{left:-1.7,right:1.7,top:1.7,bottom:-1.7,near:.5,far:9});sol.shadow.bias=-.0006;sol.shadow.normalBias=.006;cena.add(sol,sol.target);
 cena.add(circuito());const rb=await robo();cena.add(rb.raiz);const cam=new T.PerspectiveCamera(48,1,.03,60);
 // ---------- objetos soltos
 const W=new C.World({gravity:new C.Vec3(0,0,-9.82)});W.allowSleep=true;W.solver.iterations=12;const mc=new C.Material('chao'),mo=new C.Material('obj'),mr=new C.Material('robo');W.addContactMaterial(new C.ContactMaterial(mc,mo,{friction:.55,restitution:.12}));W.addContactMaterial(new C.ContactMaterial(mr,mo,{friction:.25,restitution:.02}));W.addContactMaterial(new C.ContactMaterial(mo,mo,{friction:.4,restitution:.1}));
 const fixo=(s,x,y,z)=>{const b=new C.Body({mass:0,material:mc,shape:s});b.position.set(x,y,z);W.addBody(b);return b};fixo(new C.Plane,0,0,0);fixo(new C.Box(new C.Vec3(PALETE.mx,PALETE.my,PALETE.alto/2)),PALETE.x,PALETE.y,PALETE.alto/2);
 for(const k of[-1,1]){fixo(new C.Box(new C.Vec3(CERCA[0]+.3,.1,.3)),0,k*(CERCA[1]+.15),.3);fixo(new C.Box(new C.Vec3(.1,CERCA[1]+.3,.3)),k*(CERCA[0]+.15),0,.3)}
 const rob=[];const cin=(s,o)=>{const b=new C.Body({mass:0,type:C.Body.KINEMATIC,material:mr,shape:s});b.o=o;W.addBody(b);rob.push(b);return b};
 const V=(x,y,z)=>new C.Vec3(x,y,z),P=(x,y,z)=>new T.Vector3(x,y,z);cin(new C.Box(V(.17,.06,.05)),()=>[rb.raiz,P(0,0,.115)]);for(const n of['fl','fr','rl','rr'])cin(new C.Sphere(.063),()=>[rb.sus[n].w,P(0,0,0)]);
 const palma=cin(new C.Box(V(.03,.045,.018)),()=>[rb.mao,P(.095,0,0)]),dR=cin(new C.Box(V(.043,.0055,.0125)),()=>[rb.dedoR,P(.034,-.0035,0)]),dL=cin(new C.Box(V(.043,.0055,.0125)),()=>[rb.dedoL,P(.034,.0035,0)]);
 const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,...o}),M=(g,m,z=0,rx=0)=>{const a=new T.Mesh(g,m);a.position.z=z;a.rotation.x=rx;a.castShadow=a.receiveShadow=true;return a},cil=(a,b,h,s=20)=>new T.CylinderGeometry(a,b,h,s),H=Math.PI/2;
 const faixas=()=>{const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#2f8f46';g.fillRect(0,0,256,64);g.fillStyle='#b9e08a';for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*32+10,0);g.quadraticCurveTo(i*32+20,32,i*32+10,64);g.lineTo(i*32+17,64);g.quadraticCurveTo(i*32+29,32,i*32+17,0);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 const obj=[];const novo=(nome,massa,forma,meshes,x,y,z,info)=>{const g=new T.Group();g.add(...meshes);cena.add(g);const b=new C.Body({mass:massa,material:mo,linearDamping:.25,angularDamping:info.t==='bola'?.55:.3,allowSleep:true,sleepSpeedLimit:.03,sleepTimeLimit:.6});b.addShape(forma,V(0,0,0),info.q);W.addBody(b);const o={nome,massa,b,g,x,y,z,...info,ent:false,preso:null};obj.push(o);return o};
 const eixoZ=new C.Quaternion;eixoZ.setFromAxisAngle(V(1,0,0),H);
 novo('Melancia',.2,new C.Sphere(.037),[M(new T.SphereGeometry(.037,24,16),mat('#fff',{map:faixas()}),0,H)],-.75,-.62,.037,{t:'bola',a:.037});
 novo('Garrafa',.5,new C.Cylinder(.0325,.0325,.17,14),[M(cil(.0325,.0325,.135),mat('#3f9bd8',{roughness:.25}),-.0175,H),M(cil(.014,.0325,.03),mat('#3f9bd8',{roughness:.25}),.065,H),M(cil(.016,.016,.018),mat(COR.laranja),.088,H),M(cil(.0331,.0331,.045),mat('#fbf6ee'),-.02,H)],-.25,-.62,.0855,{t:'cil',a:.0325,h:.085,q:eixoZ});
 novo('Caixa',.3,new C.Box(V(.028,.028,.045)),[M(new T.BoxGeometry(.056,.056,.09),mat('#c98d55')),M(new T.BoxGeometry(.0565,.014,.0905),mat('#f3e3c4'))],.25,-.62,.0455,{t:'cx',m:[.028,.028,.045]});
 novo('Lata',.35,new C.Cylinder(.033,.033,.115,14),[M(cil(.033,.033,.106),mat('#c8102e',{roughness:.3,metalness:.3}),0,H),M(cil(.029,.029,.115),mat('#d9dbde',{roughness:.3,metalness:.6}),0,H),M(cil(.0333,.0333,.03),mat('#fbf6ee'),0,H)],.75,-.62,.058,{t:'cil',a:.033,h:.0575,q:eixoZ});
 const cones=[];for(const[x,y]of[[2.62,-1.28],[2.62,1.28],[-2.62,-1.28],[-2.62,1.28],[1.9,-1.42],[-2,-1.42]]){const c=novo('',.06,new C.Cylinder(.014,.045,.13,10),[M(cil(.010,.034,.122,14),mat(COR.laranja),.004,H),M(cil(.0195,.0255,.03,14),mat('#fff'),.012,H),M(new T.BoxGeometry(.09,.09,.008),mat('#23262b'),-.061)],x,y,.0655,{t:'cone',q:eixoZ});cones.push(c)}
 // mira: mostra no chão onde a garra vai fechar; fica verde quando há um objeto entre os dedos
 const mira=new T.Mesh(new T.RingGeometry(.038,.048,40),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));mira.renderOrder=2;cena.add(mira);let pronto=null,avisou=false,largou={};
 // ---------- estado
 let auto=null,agora=0,mexeu=0,c=new Veiculo(...LARGADA,0),j,rota=null,mot=[0,0],preso=null,gAnt=0,ctl={...PARADO},ult={pose:0,rec:0,cam:0,ac:0,man:0},camera=0,entregues=0,volta={s:0,t:0,on:false,melhor:null,meio:false},orb={y:0,p:0,t:0},tomb=-1e9,ultAv='',tAv=0;
 const msg=(t,forte)=>{if(!t||auto&&!forte||(t===ultAv&&performance.now()-tAv<2500))return;ultAv=t;tAv=performance.now();avisa('aviso',t,forte)};
 const zera=()=>{tomb=-1e9;auto=null;c.poe(...LARGADA,0);j={base:0,ombro:180,cotovelo:-112,punho:-74,giro:0,garra:-8.8};rota=null;mot=[0,0];preso=null;entregues=0;volta={...volta,s:0,t:0,on:false,meio:false};for(const o of obj){o.preso=null;o.ent=false;o.b.type=C.Body.DYNAMIC;o.b.position.set(o.x,o.y,o.z);o.b.quaternion.set(0,0,0,1);o.b.velocity.setZero();o.b.angularVelocity.setZero();o.b.wakeUp()}avisa('entrega',0)};zera();
 const vt=new T.Vector3,vq=new T.Quaternion,m1=new T.Matrix4,m2=new T.Matrix4,um=new T.Vector3(1,1,1);
 // Pontos da mão e do objeto no mundo, para não atravessar chão, rampa e palete
 const maoNoMundo=q=>{const a=-q.base*R,g=fk(q),cs=Math.cos(a),sn=Math.sin(a);let f=9;const ve=(x,z,lat=0)=>{vt.set((x*cs-lat*sn)/1000,(x*sn+lat*cs)/1000,z/1000).applyMatrix4(rb.raiz.matrixWorld);f=Math.min(f,vt.z-apoio(vt.x,vt.y))};
  const fr=g.f*R,ab=(18+52*Math.sin(q.garra*R)+10)*Math.cos(q.giro*R),m=mao(q.garra);for(const l of[-ab,0,ab])for(const s of[m,m-40,m-85])ve(g.wx+s*Math.cos(fr)+13*Math.sin(fr),g.wz+s*Math.sin(fr)-13*Math.cos(fr),l);ve(g.wx,g.wz-30);
  if(preso){const s=m-39,k=preso.baixo*1000;ve(g.wx+s*Math.cos(fr),g.wz+s*Math.sin(fr)-k)}return f*1000};
 const impede=q=>{const f=folga(q);if(f<5&&f<folga(j)-1e-4)return 1;const w=maoNoMundo(q);if(w<2&&w<maoNoMundo(j)-1e-3)return 1;const b=alcance(q);return b>limite()&&b>alcance(j)+1e-4?2:0};
 const limite=()=>{const g=preso?preso.massa*1000:0,[a,b,d]=CARGAS;return g<=a[0]?a[1]:g<=b[0]?a[1]+(b[1]-a[1])*(g-a[0])/(b[0]-a[0]):b[1]+(d[1]-b[1])*Math.min(1,(g-b[0])/(d[0]-b[0]))},porque=i=>i===2?`Longe demais para ${preso?Math.round(preso.massa*1000)+' g':'o ombro'}. Traga o braço para perto.`:AV[i];
 const poe=q=>{const n={...j,...q},i=impede(n);if(i)return msg(porque(i)),false;Object.assign(j,q);return true};
 function moveBraco(dt,I){const pressa=auto?2.3:1;   // no automático o braço anda mais rápido que o do robô real, para o jogo não arrastar
  
  if(I.bx||I.by||I.al||I.inc||I.gi||I.ga)if(rota)rota=null;
  if(I.bx)poe({base:lim(j.base+I.bx*50*dt,...LIM.base)});
  if(I.by||I.al){const p=fk(j),k=120*dt,A=[ik(p.x+I.al*k,p.z+I.by*k,p.f,j.garra),ik(p.x,p.z+I.by*k,p.f,j.garra),ik(p.x+I.al*k,p.z,p.f,j.garra)].filter(q=>q&&Math.hypot(fk({...j,...q}).x-p.x,fk({...j,...q}).z-p.z)>.01),b=A.find(q=>!impede({...j,...q}));b?Object.assign(j,b):msg(A.length?porque(impede({...j,...A[0]})):'Fim do alcance. Mude a inclinação da mão.')}
  if(I.inc){const p=fk(j),q=ik(p.x,p.z,p.f+I.inc*45*dt,j.garra);q?poe(q):msg('A mão não inclina mais nesta posição.')}
  if(I.gi)poe({giro:lim(j.giro+I.gi*80*dt,...LIM.giro)});
  if(I.ga){const min=preso?preso.fg:LIM.garra[0],g=lim(j.garra+I.ga*VEL.garra*dt*(auto?1.6:1),min,LIM.garra[1]),p=fk(j),q=ik(p.x,p.z,p.f,g);if(q&&!impede({...j,...q,garra:g}))Object.assign(j,q,{garra:g});else if(preso&&I.ga>0)j.garra=g;else poe({garra:g})}
  if(rota){const a=rota[0],n={};let falta=0;for(const k of N){const d=a[k]-j[k];falta=Math.max(falta,Math.abs(d));n[k]=j[k]+lim(d,-VEL[k]*dt*pressa,VEL[k]*dt*pressa)}const guarda=rota.at(-1).ombro>150,nao=i=>i===1||i===2&&!guarda,i=impede({...j,...n});
   if(!nao(i))Object.assign(j,n);else{let an=0;for(const k of N)if(!nao(impede({...j,[k]:n[k]}))){an=Math.max(an,Math.abs(n[k]-j[k]));j[k]=n[k]}if(an<.02){rota=null;msg(porque(i))}}
   if(rota&&falta<.3)rota.shift();if(rota&&!rota.length)rota=null}}
 // Ajuda de mira: com a garra aberta e baixa, a base gira sozinha para o objeto que está logo à frente
 function ajuda(dt,I){if(preso||rota||I.bx||j.garra<15||j.ombro>100)return;const g=fk(j),r=(g.x-39*Math.cos(g.f*R))/1000;if(g.z>230)return;let m=null,md=9;for(const o of obj){if(!o.nome||o.ent||o===largou.o&&agora-largou.t<3)continue;const p=rb.raiz.worldToLocal(vt.copy(o.b.position));if(Math.abs(p.z*1000-g.z)>130)continue;const d=Math.hypot(p.x,p.y),a=-Math.atan2(p.y,p.x)/R;if(d>r-.03&&d<r+.32&&Math.abs(a-j.base)<15&&d<md){md=d;m=a}}
  if(m!=null&&Math.abs(m)<=LIM.base[1]){const n={...j,base:j.base+lim(m-j.base,-28*dt,28*dt)};if(!impede(n))j.base=n.base}}
 // Largura do objeto na direção em que a garra fecha, e se a garra está mesmo em volta dele
 const inv=new T.Quaternion,loc=new T.Vector3,dir=new T.Vector3;
 function encaixa(o,sobra=0){rb.pega.getWorldPosition(vt);rb.mao.getWorldQuaternion(vq);inv.set(o.b.quaternion.x,o.b.quaternion.y,o.b.quaternion.z,o.b.quaternion.w).invert();loc.copy(vt).sub(o.b.position).applyQuaternion(inv);dir.set(0,1,0).applyQuaternion(vq).applyQuaternion(inv);
  if(o.t==='bola')return loc.length()<.030+sobra?o.a*2:0;
  if(o.t==='cil'){const u=Math.abs(dir.z),r=Math.hypot(loc.x,loc.y);return u<.45&&r<.030+sobra&&Math.abs(loc.z)<o.h+.004?2*o.a:u>.9&&r<.02&&Math.abs(loc.z)<.02&&o.h<.05?2*o.h:0}
  if(o.t==='cx')return Math.abs(loc.x)<o.m[0]+.006+sobra&&Math.abs(loc.y)<o.m[1]+.006+sobra&&Math.abs(loc.z)<o.m[2]+.004?2*(Math.abs(dir.x)*o.m[0]+Math.abs(dir.y)*o.m[1]+Math.abs(dir.z)*o.m[2]):0;return 0}
 function garra(){const g=abre(j.garra)/1000;if(!preso&&j.garra<gAnt-1e-4){for(const o of obj){const w=encaixa(o,.012);if(w&&w<.099){for(const v of[o.b.velocity,o.b.angularVelocity])v.scale(.55,v)}   // a borracha dos dedos segura o objeto enquanto a garra fecha
    if(w&&w<.099&&g<=w+.002){o.b.type=C.Body.KINEMATIC;o.b.velocity.setZero();o.b.angularVelocity.setZero();rb.pega.updateWorldMatrix(true,false);m1.copy(rb.pega.matrixWorld).invert();m2.compose(vt.copy(o.b.position),vq.copy(o.b.quaternion),um);o.preso=m1.multiply(m2).clone();o.fg=fecha(w*1000);preso=o;o.ent=false;
     vt.setFromMatrixPosition(rb.pega.matrixWorld);const meia=o.t==='bola'?o.a:o.t==='cx'?o.m[2]:o.h;o.baixo=Math.max(.02,vt.z-o.b.position.z+meia);avisa('pegou',o.nome);msg(`Pegou: ${o.nome}, ${Math.round(o.massa*1000)} g.`);break}}}
  else if(preso&&g>(abre(preso.fg)/1000)+.004){const o=preso;preso=null;largou={o,t:agora};o.preso=null;o.b.type=C.Body.DYNAMIC;o.b.wakeUp();o.b.velocity.set(0,0,0);avisa('soltou',o.nome)}gAnt=j.garra}
 // ---------- um toque: o robô se alinha com o objeto, pega e levanta; ou vai até o palete e solta
 const MAO={dx:0,dy:0,bx:0,by:0,al:0,ga:0,inc:0,gi:0},ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),dist=(x,y)=>{const p=c.origem();return Math.hypot(x-p[0],y-p[1])},rumoA=(x,y)=>{const p=c.origem();return Math.atan2(y-p[1],x-p[0])},LONGE=1.1,PERTO_PALETE=1.7;
 const solta=()=>{for(const k in MAO)MAO[k]=0},transporte=()=>[{...j,base:0,ombro:ALTO[0],cotovelo:ALTO[1],punho:ALTO[2],giro:0}],guardar=()=>caminho(j,POSES.guardar,false).map(q=>({...q,base:0}));
 const gira=e=>{const a=Math.abs(e);MAO.dx=a<.02?0:-Math.sign(e)*lim(a*2.4,.24,1)};
 function*espera(f,max){const t=agora;while(!f()){if(agora-t>max)return false;yield}return true}
 function*vira(alvo,max=6){const t=agora;let ok=0;while(agora-t<max&&ok<3){const e=ang(alvo()-c.rumo());gira(e);ok=Math.abs(e)<.035?ok+1:0;yield}MAO.dx=0}
 // anda reto até falta() chegar a zero (negativo é ré), corrigindo o rumo
 function*reto(falta,rumo,tol,max,vmax=.8,vmin=.18){const t=agora;while(agora-t<max){const d=falta();if(Math.abs(d)<tol)break;MAO.dy=Math.sign(d)*lim(Math.abs(d)*4.5,vmin,vmax);MAO.dx=-lim(ang(rumo()-c.rumo())*1.6,-.35,.35);yield}MAO.dy=MAO.dx=0}
 function*vaiAte(x,y,tol,max=16){const t=agora;while(agora-t<max){const d=dist(x,y);if(d<tol)break;const e=ang(rumoA(x,y)-c.rumo());if(Math.abs(e)>.7){MAO.dy=0;gira(e)}else{MAO.dy=lim(d*4.5,.3,1)*(1-Math.min(.7,Math.abs(e)));MAO.dx=-lim(e*1.8,-.7,.7)}yield}MAO.dy=MAO.dx=0}
 const eixo=o=>new T.Vector3(0,0,1).applyQuaternion(new T.Quaternion(o.b.quaternion.x,o.b.quaternion.y,o.b.quaternion.z,o.b.quaternion.w));
 function*pegar(o){const p=o.b.position,la=()=>rumoA(p.x,p.y);if(j.ombro<150){rota=guardar();yield*espera(()=>!rota,6)}
  for(let vez=0;vez<3;vez++){const e=eixo(o),cil=o.t==='cil',emPe=!cil||Math.abs(e.z)>.8;o.pose=cil&&emPe?'empe':'pegar';const P=POSES[o.pose],g=fk({base:0,ombro:P[0],cotovelo:P[1],punho:P[2],garra:50}),D=(g.x-39*Math.cos(g.f*R))/1000+.17;
   if(!emPe){let k=1/Math.hypot(e.x,e.y),b=la();if(Math.cos(b)*e.x+Math.sin(b)*e.y<0)k=-k;yield*vaiAte(p.x-e.x*k*(D+.06),p.y-e.y*k*(D+.06),.05)}   // deitado: chega pela ponta e fecha na parte fina
   yield*vira(la);yield*reto(()=>dist(p.x,p.y)-D,la,.03,8,1);yield*vira(la,3);auto.perto=true;
   rota=caminho(j,P,false).map(q=>({...q,base:0,garra:50}));yield*espera(()=>!rota,7);
   if(Math.abs(j.ombro-P[0])<5){const v=new T.Vector3;yield*reto(()=>{rb.pega.getWorldPosition(v);const r=c.rumo();return(p.x-v.x)*Math.cos(r)+(p.y-v.y)*Math.sin(r)},la,.006,8,.9,.24);yield*espera(()=>false,.15);MAO.ga=-1;yield*espera(()=>preso||j.garra<LIM.garra[0]+.6,3);MAO.ga=0;
    if(preso){MAO.by=1;yield*espera(()=>false,.3);MAO.by=0;rota=transporte();yield*espera(()=>!rota,5);return}}
   auto.perto=false;rota=guardar();yield*espera(()=>!rota,7);yield*reto(()=>dist(p.x,p.y)-D-.1,la,.03,4)}
  msg('Escapou. Tente de outro lado.',true)}
 function*soltar(){const o=preso,P=POSES[o.pose||(o.t==='cil'?'empe':'pegar')];
  if(dist(PALETE.x,PALETE.y)<PERTO_PALETE){const q=c.origem(),s=q[1]<PALETE.y?-1:1,vagas=[-.28,-.09,.10,.29].filter(x=>!obj.some(k=>k.ent&&k!==o&&Math.abs(k.b.position.x-x)<.1)).sort((a,b)=>Math.abs(a-q[0])-Math.abs(b-q[0])),x=vagas[0]??0,frente=()=>rumoA(x,PALETE.y);
   yield*vaiAte(x,PALETE.y+s*.72,.10,9);yield*vira(()=>-s*Math.PI/2);yield*reto(()=>s*(c.origem()[1]-PALETE.y)-(PALETE.my+.233),frente,.012,8,1);yield*vira(()=>-s*Math.PI/2,2)}
  auto.perto=true;const h=fk({base:0,ombro:P[0],cotovelo:P[1],punho:P[2],garra:j.garra}),r0=c.rumo(),q0=c.origem(),pr=(h.x-39*Math.cos(h.f*R))/1000,piso=apoio(q0[0]+Math.cos(r0)*pr,q0[1]+Math.sin(r0)*pr)*1000,k=ik(h.x,h.z+piso+14,h.f,j.garra)||{ombro:P[0],cotovelo:P[1],punho:P[2]};   // mesma inclinação com que pegou, para o objeto ficar em pé
  rota=caminho(j,[k.ombro,k.cotovelo,k.punho,0,null],true).map(q=>({...q,base:0}));yield*espera(()=>!rota,6);
  let z=1e9;MAO.by=-.5;yield*espera(()=>{const n=fk(j).z,f=z-n<.03;z=n;return f},2);MAO.by=0;yield*espera(()=>false,.15);MAO.ga=.6;yield*espera(()=>!preso,2);MAO.ga=1;yield*espera(()=>false,.3);MAO.ga=0;
  const a=c.origem(),r=c.rumo();yield*reto(()=>{const n=c.origem();return-(.22-Math.hypot(n[0]-a[0],n[1]-a[1]))},()=>r,.02,4,.8);auto.perto=false;rota=guardar();yield*espera(()=>!rota,6)}
 const cancela=()=>{auto=null;solta();rota=preso?transporte():guardar()};
 const alvoAgora=()=>{if(entregues===4&&!preso)return null;if(preso)return{o:null,n:'Palete',x:PALETE.x,y:PALETE.y,z:.42};let m=null,d=1e9;for(const o of obj)if(o.nome&&!o.ent){const k=dist(o.b.position.x,o.b.position.y);if(k<d){d=k;m=o}}return m&&{o:m,n:m.nome,x:m.b.position.x,y:m.b.position.y,z:m.b.position.z+.2}};
 const acao=()=>{if(auto)return{t:'Cancelar',k:'para'};const a=alvoAgora();if(!a)return{t:'De novo',k:'on'};const d=dist(a.x,a.y);return preso?d<PERTO_PALETE?{t:'Entregar',k:'on'}:{t:'Soltar',k:'meio'}:{t:'Pegar',k:d<LONGE?'on':'off'}};
 const aperta=()=>{if(ctl.par)return msg('Robô parado. Use Liberar para voltar a mover.');if(auto)return cancela();const a=alvoAgora();if(!a){zera();return avisa('recomecou')}if(!preso&&dist(a.x,a.y)>=LONGE)return msg(`Siga a seta até a ${a.n.toLowerCase()}.`);auto={perto:false,g:preso?soltar():pegar(a.o)}};
 const seta=new T.Group;{const k=new T.MeshBasicMaterial({color:'#ff5a1f',depthTest:false,fog:false,transparent:true}),b=new T.MeshBasicMaterial({color:'#fff',depthTest:false,fog:false,transparent:true});for(const[mt,e,o]of[[b,1.28,6],[k,1,7]]){const a=new T.Mesh(new T.ConeGeometry(.05*e,.085*e,20),mt),h=new T.Mesh(new T.CylinderGeometry(.019*e**1.6,.019*e**1.6,.07*e,14),mt);a.rotation.x=-Math.PI/2;h.rotation.x=Math.PI/2;h.position.z=.07;for(const x of[a,h]){x.renderOrder=o;seta.add(x)}}}cena.add(seta);
 function passo(dt){agora+=dt;
  if(ctl.ac!==ult.ac){ult.ac=ctl.ac;aperta()}
  if(ctl.man!==ult.man){ult.man=ctl.man;if(ctl.man&&auto){auto=null;solta();rota=null}}   // controle total: o robô para onde está e a pessoa assume
  if(auto){const mao=ctl.bx||ctl.by||ctl.al||ctl.ga||ctl.inc||ctl.gi||ctl.pose[1]!==ult.pose;mexeu=Math.abs(ctl.dx)+Math.abs(ctl.dy)>.45?mexeu+dt:0;if(mexeu>.3||mao||ctl.par||c.inclina()>55)cancela();else if(auto.g.next().done){auto=null;solta()}}
  const I=auto?MAO:ctl,on=!ctl.par;if(ctl.rec!==ult.rec){ult.rec=ctl.rec;zera();avisa('recomecou')}if(ctl.cam!==ult.cam){ult.cam=ctl.cam;camera=(camera+1)%4;orb={y:0,p:0,t:0};avisa('camera',['Automática','De trás','De lado','Na garra'][camera])}
  if(ctl.pose[1]!==ult.pose){ult.pose=ctl.pose[1];const p=POSES[ctl.pose[0]];if(p&&on)rota=preso&&ctl.pose[0]==='guardar'?[{...j,base:0,ombro:ALTO[0],cotovelo:ALTO[1],punho:ALTO[2],giro:0}]:caminho(j,p,!!preso).map(q=>!preso&&ctl.pose[0]!=='alcancar'?{...q,base:0}:q);else if(!on)msg('Robô parado. Use Liberar para voltar a mover.')}
  // rodas: o mesmo teto do programa do robô
  const tipX=Math.abs(fk(j).x),teto=tipX>340?.45:(I.by||I.al||rota)?.6:1,mx=teto,y=on?I.dy:0,x=on?I.dx:0,q=Math.max(1,Math.abs(y)+Math.abs(x)*.7);[(y+x*.7)/q*mx,(y-x*.7)/q*mx].forEach((a,i)=>{const s=(Math.abs(a)<Math.abs(mot[i])?4:2.2)*dt;mot[i]=on?mot[i]+lim(a-mot[i],-s,s):0});
  const deitado=c.inclina()>55;c.alvo=[mot[0],mot[1]];if(on&&!deitado){moveBraco(dt,I);ajuda(dt,I)}
  // centro de massa com o braço na posição atual e o objeto na garra
  c.massaEm(...centro(j,preso?.massa));
  {const a=-j.base*R,g=fk(j),f=g.f*R,ab=(28+52*Math.sin(j.garra*R))*Math.cos(j.giro*R),cs=Math.cos(a),sn=Math.sin(a),pt=(r,l,b,e=0)=>{const x=g.wx+r*Math.cos(f)+e,z=g.wz+r*Math.sin(f);return[(x*cs-l*sn)/1000,(x*sn+l*cs)/1000,z/1000,b]},m=mao(j.garra);c.extra=j.ombro>150?[]:[pt(m,ab,.013),pt(m,-ab,.013),pt(m-50,0,.013)];if(preso){const w=(preso.a||preso.m[0])*1000;c.extra.push(pt(m-39,0,preso.baixo,w),pt(m-39,w,preso.baixo),pt(m-39,-w,preso.baixo))}}
  c.batida=0;c.anda(dt);if(c.batida&&Math.abs(c.velocidade())>.05)avisa('batida');
  rb.pose(c,j);rb.raiz.updateMatrixWorld(true);garra();
  for(const b of rob){const[o,l]=b.o();vt.copy(l).applyMatrix4(o.matrixWorld);o.getWorldQuaternion(vq);const k=1/Math.max(dt,.008);if(b.ini)b.velocity.set(lim((vt.x-b.position.x)*k,-1.2,1.2),lim((vt.y-b.position.y)*k,-1.2,1.2),lim((vt.z-b.position.z)*k,-1.2,1.2));if(!b.ini||b.position.distanceTo(vt)>.05)b.position.copy(vt);b.ini=1;b.quaternion.copy(vq)}
  if(preso){m1.multiplyMatrices(rb.pega.matrixWorld,preso.preso).decompose(vt,vq,dir);preso.b.position.copy(vt);preso.b.quaternion.copy(vq)}
  if(c.velocidade()!==0||I.by||I.ga)for(const o of obj)if(o.b.sleepState===2&&Math.hypot(o.b.position.x-rb.raiz.position.x,o.b.position.y-rb.raiz.position.y)<.75&&(Math.abs(c.velocidade())>.02||I.ga||I.by||I.al||rota))o.b.wakeUp();
  W.step(1/120,dt,6);let n=0;for(const o of obj){if(o!==preso&&(o.b.position.z<-.3||!isFinite(o.b.position.x))){o.b.position.set(o.x,o.y,o.z);o.b.velocity.setZero()}o.g.position.copy(o.b.position);o.g.quaternion.copy(o.b.quaternion);
   if(o.nome){const d=o!==preso&&Math.abs(o.b.position.x-PALETE.x)<PALETE.mx&&Math.abs(o.b.position.y-PALETE.y)<PALETE.my&&o.b.position.z>PALETE.alto+.01&&o.b.velocity.length()<.05;o.ent=d;if(d)n++;const pl=Math.abs(o.b.position.x-PALETE.x)<PALETE.mx&&Math.abs(o.b.position.y-PALETE.y)<PALETE.my;o.b.angularDamping=pl?.985:o.t==='bola'?.55:.3;o.b.linearDamping=pl?.75:.25}}   // a madeira do palete segura o que rola
  if(n!==entregues){if(n>entregues)msg(n===4?'Tudo entregue. Muito bem!':`Entregue: ${n} de 4.`);entregues=n;avisa('entrega',n)}
  // mira
  {rb.pega.getWorldPosition(vt);const z=apoio(vt.x,vt.y),h=vt.z-z;mira.visible=!preso&&h<.26&&j.ombro<150;if(mira.visible){pronto=j.garra>5?obj.find(o=>{const w=encaixa(o);return w&&w<.099}):null;mira.position.set(vt.x,vt.y,z+.004);mira.material.color.set(pronto?'#22c55e':'#ffffff');if(pronto&&!auto&&!avisou&&abre(j.garra)>40){avisou=true;msg('No ponto. Feche a garra.')}if(!pronto)avisou=false}else pronto=null}
  // seta sobre o próximo alvo
  {const a=alvoAgora();seta.visible=!!a&&!auto&&!(j.ombro<150&&dist(a.x,a.y)<.8);if(a)seta.position.set(a.x,a.y,a.z+.03*Math.sin(agora*4))}
  // volta cronometrada: precisa passar pelo outro lado da pista
  const p=rb.raiz.position,g=progresso(p.x,p.y);if(volta.on)volta.t+=dt;if(g.fora<.7){if(g.s>.4&&g.s<.6)volta.meio=true;const passou=volta.s>.9&&g.s<.25||volta.s<.045&&g.s>=.045&&g.s<.2;if(passou&&(!volta.on||volta.meio)){if(volta.on&&volta.meio){if(!volta.melhor||volta.t<volta.melhor){volta.melhor=volta.t;avisa('recorde',volta.t)}msg(`Volta em ${tempo(volta.t)}.`)}volta.on=true;volta.t=0;volta.meio=false}volta.s=g.s}
  if(c.virado>1.2&&performance.now()-tomb>4000){tomb=performance.now();msg('O robô tombou. Toque em Recomeçar.',true)}}
 // ---------- câmera
 const naMao=()=>{rb.mao.updateWorldMatrix(true,false);qp.set(.015,0,.115).applyMatrix4(rb.mao.matrixWorld);qo.set(.30,0,-.012).applyMatrix4(rb.mao.matrixWorld)};
 const cp=new T.Vector3(...LARGADA,1),co=new T.Vector3(...LARGADA,.2),qp=new T.Vector3,qo=new T.Vector3;let mist=0,rumo=0;
 function filma(dt){const p=rb.raiz.position,rm=c.rumo();let d=rm-rumo;d=Math.atan2(Math.sin(d),Math.cos(d));rumo+=d*(1-Math.exp(-dt*3.2));orb.t=Math.max(0,orb.t-dt);if(!orb.t){orb.y*=Math.exp(-dt*2);orb.p*=Math.exp(-dt*2)}
  const br=auto?auto.perto:ctl.bx||ctl.by||ctl.al||ctl.ga||ctl.inc||ctl.gi||rota,an=!(auto&&auto.perto)&&Math.abs(c.velocidade())>.06;let alvo=camera===2?1:camera===1?0:mist;if(!camera)alvo=mist+=((br&&!an?1:an?0:mist>.5?1:0)-mist)*(1-Math.exp(-dt*2.2));
  const es=cam.aspect<.8?1.28:cam.aspect<1.2?1.12:1;
  if(camera===3){naMao();cam.up.set(0,0,1);cp.lerp(qp,1-Math.exp(-dt*18));co.lerp(qo,1-Math.exp(-dt*18));cam.fov=62}
  else{const lado=-j.base*R*.8,y=rumo+Math.PI+orb.y+alvo*(-1.95+lado),dist=(1.32-.36*alvo)*es,el=lim(.52-.17*alvo+orb.p,.08,1.35),f=.22+.10*alvo;qo.set(p.x+Math.cos(rumo+lado*alvo)*f,p.y+Math.sin(rumo+lado*alvo)*f,p.z+.13+.04*alvo);qp.set(qo.x+Math.cos(y)*Math.cos(el)*dist,qo.y+Math.sin(y)*Math.cos(el)*dist,qo.z+Math.sin(el)*dist);qp.z=Math.max(qp.z,.1);const k=1-Math.exp(-dt*7);cp.lerp(qp,k);co.lerp(qo,k);cam.fov=48}
  cam.position.copy(cp);cam.lookAt(co);cam.updateProjectionMatrix();sol.target.position.copy(p);sol.position.set(p.x+1.6,p.y-1.9,p.z+3.6);ceu.position.copy(cam.position)}
 const tam=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio||1,w*h>9e5?1.5:2)*esc);r.setSize(w,h,false);cam.aspect=w/h};let esc=1,lento=0,qd=0;const ob=new ResizeObserver(tam);ob.observe(cv);
 // janela com a visão da garra, para quem move o braço à mão pelo celular
 let olho=null;const cam2=new T.PerspectiveCamera(62,4/3,.03,60);cam2.up.set(0,0,1);
 function espia(){if(!olho)return;const v=!!ctl.man&&camera!==3&&j.ombro<150&&esc>.8;if(olho.hidden===v)olho.hidden=!v;if(!v)return;const b=olho.clientLeft,w=olho.clientWidth,h=olho.clientHeight,W=cv.clientWidth,H=cv.clientHeight,x=olho.offsetLeft+b,y=H-olho.offsetTop-b-h;naMao();cam2.position.copy(qp);cam2.lookAt(qo);cam2.aspect=w/h;cam2.updateProjectionMatrix();
  r.shadowMap.autoUpdate=false;r.setScissorTest(true);r.setScissor(x,y,w,h);r.setViewport(x,y,w,h);r.render(cena,cam2);r.setScissorTest(false);r.setViewport(0,0,W,H);r.shadowMap.autoUpdate=true}
 let ant=0,vivo=true,pausado=false;const quadro=t=>{if(!vivo)return;requestAnimationFrame(quadro);if(pausado){ant=t;return}const dt=Math.min(.05,(t-ant)/1000||.016);ant=t;passo(dt);filma(dt);r.render(cena,cam);espia();
  // celular fraco: baixa a resolução em vez de engasgar
  if(qd++>40&&esc>.55){lento=lento*.95+dt*.05;if(lento>.030){esc-=.12;lento=.02;qd=0;tam();if(esc<.8)r.shadowMap.enabled=false,cena.traverse(o=>o.material&&(o.material.needsUpdate=true))}}};
 tam();rb.pose(c,j);rb.raiz.updateMatrixWorld(true);requestAnimationFrame(quadro);
 return{comanda:k=>ctl=k,orbita:(a,b)=>{orb.y-=a;orb.p+=b;orb.t=3},melhor:v=>volta.melhor=v,olho:e=>olho=e,para:()=>vivo=false,pausa:v=>{pausado=v;if(!v)qd=0},
  estado:()=>{const a=alvoAgora();return{acao:acao(),alvo:a&&{n:a.n,d:dist(a.x,a.y),a:-ang(rumoA(a.x,a.y)-c.rumo())/R},auto:!!auto,v:Math.abs(c.velocidade()),ent:entregues,volta:volta.on?volta.t:null,melhor:volta.melhor,garra:Math.round(abre(j.garra)),j:N.map(k=>Math.round(j[k]*10)/10),pego:preso?.nome||null,pronto:!!pronto,peso:preso?Math.round(preso.massa*1000):0,inc:Math.round(fk(j).f),giro:Math.round(j.giro),par:ctl.par,cam:camera,guardado:Math.abs(j.ombro-180)<1&&Math.abs(j.cotovelo+112)<1}},
  _:{c,obj,rb,espia,get j(){return j},set j(v){j=v},impede,passo,filma,r,cena,cam}}}
export const tempo=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')},${Math.floor(t*10%10)}`;
