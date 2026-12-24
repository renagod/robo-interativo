// O jogo: robô, braço, objetos, câmera e o que os comandos fazem
import * as T from 'three';
import * as C from 'cannon-es';
import{circuito,robo,COR,ambiente,revela}from'./cena.js';
import{contato,tela,sorteio,texturasProntas}from'./materiais.js';
import{solo,corpos}from'./colisao.js';
import{efeitos}from'./efeitos.js';
import{som}from'./som.js';
import{Veiculo}from'./fisica.js';
import{LARGADA,PALETE,CERCA,POSTES,progresso,apoio,chao}from'./pista.js';
import{N,LIM,VEL,POSES,ALTO,R,lim,centro,fk,mao,abre,fecha,folga,esforco,ik,caminho,Rodas}from'./regras.js';
export const PARADO={dx:0,dy:0,bx:0,by:0,al:0,ga:0,inc:0,gi:0,par:0,di:0,ri:0,pose:['',0],cam:0,rec:0,ac:0,man:0};
const AV=['','O braço encostaria em alguma coisa.'], MASSAS=[['braco',.196,.08,0,0],['ante',.187,0,.05,0],['punho',.123,0,0,.03],['mao',.274,0,0,.128]];
export async function cria(cv,avisa){
 const r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 revela(r);const cena=new T.Scene,fraco=matchMedia('(pointer:coarse)').matches,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // texturas, letra e robô chegam juntos; entre uma etapa e outra a barra tem tempo de aparecer
 const etapa=async v=>{avisa('carga',v);await new Promise(f=>setTimeout(f,20))};await etapa(.35);const chega=robo(true);
 await Promise.race([document.fonts?.load('700 40px Saira')??0,new Promise(f=>setTimeout(f,900))]).catch(()=>{});await etapa(.55);
 const amb=ambiente(cena,r,{lado:2.1,mapa:fraco?1536:2048}),pista=circuito(fraco);cena.add(pista);await etapa(.75);const rb=await chega;await texturasProntas();cena.add(rb.raiz);const cam=new T.PerspectiveCamera(48,1,.03,90),ef=efeitos(cena),sm=som();
 // ---------- objetos soltos
 const W=new C.World({gravity:new C.Vec3(0,0,-9.82)});W.allowSleep=true;W.solver.iterations=12;const mc=new C.Material('chao'),mo=new C.Material('obj'),mr=new C.Material('robo');const mb=new C.Material('bola');for(const[a,b,f,q]of[[mc,mo,.55,.18],[mr,mo,.28,.05],[mo,mo,.4,.15],[mc,mb,.6,.42],[mr,mb,.10,.25],[mo,mb,.4,.35]])W.addContactMaterial(new C.ContactMaterial(a,b,{friction:f,restitution:q}));
 solo(W,mc);const casca=corpos(W,mr,rb),palma=casca.lista.find(b=>b.nome==='palma'),V=(x,y,z)=>new C.Vec3(x,y,z);
 const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,...o}),M=(g,m,z=0,rx=0)=>{const a=new T.Mesh(g,m);a.position.z=z;a.rotation.x=rx;a.castShadow=a.receiveShadow=true;return a},cil=(a,b,h,s=20)=>new T.CylinderGeometry(a,b,h,s),H=Math.PI/2;
 const al=sorteio(17),tx={
  melancia:tela(512,256,(g,w,h)=>{g.fillStyle='#3f7d3a';g.fillRect(0,0,w,h);for(let i=0;i<9;i++){const x=i*w/9+10;for(const[c,l]of[['#8fb765',20],['#1f4f26',11]]){g.strokeStyle=c;g.lineWidth=l;g.lineJoin='round';g.beginPath();for(let y=-10;y<=h+10;y+=14)g.lineTo(x+(c==='#1f4f26'?22:0)+Math.sin(y*.09+i*2)*4+(al()-.5)*11,y);g.stroke()}}}),
  papelao:tela(256,256,(g,w,h)=>{g.fillStyle='#b98a57';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){g.fillStyle=`rgba(90,58,28,${.05+al()*.08})`;g.fillRect(0,y,w,1)}g.fillStyle='rgba(226,205,160,.85)';g.fillRect(w*.40,0,w*.2,h);g.strokeStyle='rgba(70,42,20,.55)';g.lineWidth=4;g.strokeRect(0,0,w,h);g.fillStyle='rgba(60,38,20,.8)';g.font='700 34px Saira, sans-serif';g.textAlign='center';g.fillText('FRÁGIL',w*.5,h*.86)}),
  agua:tela(512,128,(g,w,h)=>{g.fillStyle='#f2f4f2';g.fillRect(0,0,w,h);g.fillStyle='#1d5f9e';g.fillRect(0,0,w,16);g.fillRect(0,h-16,w,16);g.font='700 58px Saira, sans-serif';g.textAlign='center';g.textBaseline='middle';for(const x of[.25,.75])g.fillText('ÁGUA',w*x,h/2+3)}),
  suco:tela(512,256,(g,w,h)=>{g.fillStyle='#a81522';g.fillRect(0,0,w,h);g.fillStyle='#f0b51e';g.beginPath();g.moveTo(0,h*.72);for(let x=0;x<=w;x+=8)g.lineTo(x,h*.72+Math.sin(x/w*Math.PI*4)*16);g.lineTo(w,h);g.lineTo(0,h);g.fill();g.fillStyle='#fff';g.font='700 84px Saira, sans-serif';g.textAlign='center';g.textBaseline='middle';for(const x of[.25,.75])g.fillText('SUCO',w*x,h*.40)})};
 const obj=[];const novo=(nome,massa,forma,meshes,x,y,z,info)=>{const g=new T.Group();g.add(...meshes);cena.add(g);const b=new C.Body({mass:massa,material:info.t==='bola'?mb:mo,linearDamping:.25,angularDamping:info.t==='bola'?.55:.3,allowSleep:true,sleepSpeedLimit:.03,sleepTimeLimit:.6});b.addShape(forma,V(0,0,0),info.q);W.addBody(b);b.addEventListener('collide',e=>{const v=Math.abs(e.contact.getImpactVelocityAlongNormal());if(v>.16&&o.b.type===C.Body.DYNAMIC&&agora>.6)sm.bate(Math.min(.8,(v-.08)*(.35+massa)),info.t)});const o={nome,massa,b,g,x,y,z,...info,ent:false,preso:null};obj.push(o);return o};
 const eixoZ=new C.Quaternion;eixoZ.setFromAxisAngle(V(1,0,0),H);
 novo('Melancia',.2,new C.Sphere(.037),[M(new T.SphereGeometry(.037,24,16),mat('#fff',{map:tx.melancia,roughness:.38}),0,H)],-.75,-.62,.037,{t:'bola',a:.037});
 const pet={roughness:.08,transparent:true,envMapIntensity:1.4},cone=new T.LatheGeometry([[.0005,.066],[.0085,.066],[.0105,.062],[.0345,-.052],[.036,-.0565]].map(q=>new T.Vector2(...q)),22);
 novo('Garrafa',.5,new C.Cylinder(.0325,.0325,.17,14),[M(cil(.0300,.0300,.128,24),mat('#8cc4e4',{...pet,opacity:.62}),-.0185,H),M(cil(.0325,.0325,.135,24),mat('#dff1f8',{...pet,opacity:.30}),-.0175,H),M(cil(.014,.0325,.03,24),mat('#dff1f8',{...pet,opacity:.36}),.065,H),M(cil(.016,.016,.018,24),mat('#1d5f9e',{roughness:.4}),.088,H),M(new T.CylinderGeometry(.0330,.0330,.045,28,1,true),mat('#fff',{map:tx.agua,roughness:.5}),-.02,H)],-.25,-.62,.0855,{t:'cil',a:.0325,h:.085,q:eixoZ});
 novo('Caixa',.3,new C.Box(V(.028,.028,.045)),[M(new T.BoxGeometry(.056,.056,.09),mat('#fff',{map:tx.papelao,roughness:.9}))],.25,-.62,.0455,{t:'cx',m:[.028,.028,.045]});
 novo('Lata',.35,new C.Cylinder(.033,.033,.115,14),[M(new T.CylinderGeometry(.033,.033,.103,30,1,true),mat('#fff',{map:tx.suco,roughness:.28,metalness:.45}),0,H),M(cil(.0285,.033,.006,30),mat('#d5d8db',{roughness:.25,metalness:.95}),.0545,H),M(cil(.033,.0285,.006,30),mat('#d5d8db',{roughness:.25,metalness:.95}),-.0545,H)],.75,-.62,.058,{t:'cil',a:.033,h:.0575,q:eixoZ});
 const cones=[],plast=mat('#e8541a',{roughness:.48}),refl=mat('#f4f4ef',{roughness:.3}),bor=mat('#232426',{roughness:.9});for(const[x,y]of[[2.62,-1.28],[2.62,1.28],[-2.62,-1.28],[-2.62,1.28],[1.9,-1.42],[-2,-1.42]]){const c=novo('',.06,new C.Cylinder(.014,.045,.13,10),[M(cone,plast,0,H),M(cil(.0172,.0232,.028,22),refl,.016,H),M(cil(.0262,.0288,.012,22),refl,-.014,H),M(new T.BoxGeometry(.09,.09,.008),bor,-.061)],x,y,.0655,{t:'cone',q:eixoZ});cones.push(c)}
 // mira: mostra no chão onde a garra vai fechar; fica verde quando há um objeto entre os dedos
 const mira=new T.Mesh(new T.RingGeometry(.038,.048,40),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));mira.renderOrder=2;cena.add(mira);let pronto=null,avisou=false,largou={};
 // ---------- estado
 let auto=null,agora=0,mexeu=0,c=new Veiculo(...LARGADA,0),j,rota=null,mot=[0,0],preso=null,gAnt=0,ctl={...PARADO},rd=new Rodas,ult={pose:0,rec:0,cam:0,ac:0,man:0},camera=0,entregues=0,volta={s:0,t:0,on:false,melhor:null,meio:false},orb={y:0,p:0,t:0},tomb=-1e9,prova={on:false,t:0,cones:0,fim:null,melhor:null},treme=0,jAnt=0,parou=0,ultAv='',tAv=0,virou=0,firme=0;
 const msg=(t,forte)=>{if(!t||auto&&!forte||(t===ultAv&&performance.now()-tAv<2500))return;ultAv=t;tAv=performance.now();avisa('aviso',t,forte)};
 const zera=()=>{tomb=-1e9;auto=null;c.poe(...LARGADA,0);j={base:0,ombro:180,cotovelo:-112,punho:-74,giro:0,garra:-8.8};rota=null;mot=[0,0];rd.zera();preso=null;entregues=0;prova={...prova,on:false,t:0,cones:0,fim:null};treme=0;ef.limpa();volta={...volta,s:0,t:0,on:false,meio:false};for(const o of obj){o.preso=null;o.ent=false;o.caiu=false;o.b.type=C.Body.DYNAMIC;o.b.position.set(o.x,o.y,o.z);o.b.quaternion.set(0,0,0,1);o.b.velocity.setZero();o.b.angularVelocity.setZero();o.b.wakeUp()}avisa('entrega',0)};zera();
 const vt=new T.Vector3,vq=new T.Quaternion,m1=new T.Matrix4,m2=new T.Matrix4,um=new T.Vector3(1,1,1);
 // Pontos da mão e do objeto no mundo, para não atravessar chão, rampa e palete
 const maoNoMundo=q=>{const a=-q.base*R,g=fk(q),cs=Math.cos(a),sn=Math.sin(a);let f=9;const ve=(x,z,lat=0)=>{vt.set((x*cs-lat*sn)/1000,(x*sn+lat*cs)/1000,z/1000).applyMatrix4(rb.raiz.matrixWorld);f=Math.min(f,vt.z-apoio(vt.x,vt.y))};
  const fr=g.f*R,ab=(18+52*Math.sin(q.garra*R)+10)*Math.cos(q.giro*R),m=mao(q.garra);for(const l of[-ab,0,ab])for(const s of[m,m-40,m-85])ve(g.wx+s*Math.cos(fr)+13*Math.sin(fr),g.wz+s*Math.sin(fr)-13*Math.cos(fr),l);ve(g.wx,g.wz-30);
  if(preso){const s=m-39,k=preso.baixo*1000;ve(g.wx+s*Math.cos(fr),g.wz+s*Math.sin(fr)-k)}return f*1000};
 const impede=q=>{const f=folga(q);if(f<5&&f<folga(j)-1e-4)return 1;const w=maoNoMundo(q);if(w<2&&w<maoNoMundo(j)-1e-3)return 1;const g=preso?preso.massa*1000:0,b=esforco(q,g);return b>1&&b>esforco(j,g)+1e-5?2:0};
 const porque=i=>i===2?`Longe demais para ${preso?Math.round(preso.massa*1000)+' g':'o punho'}. Traga o braço para perto.`:AV[i];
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
     vt.setFromMatrixPosition(rb.pega.matrixWorld);const meia=o.t==='bola'?o.a:o.t==='cx'?o.m[2]:o.h;o.baixo=Math.max(.02,vt.z-o.b.position.z+meia);avisa('pegou',o.nome);sm.toca('pegou');msg(`Pegou: ${o.nome}, ${Math.round(o.massa*1000)} g.`);break}}}
  else if(preso&&g>(abre(preso.fg)/1000)+.004){const o=preso;preso=null;largou={o,t:agora};o.preso=null;o.b.type=C.Body.DYNAMIC;o.b.wakeUp();o.b.velocity.copy(palma.velocity);o.b.velocity.scale(.8,o.b.velocity);avisa('soltou',o.nome)}gAnt=j.garra}
 // ---------- um toque: o robô se alinha com o objeto, pega e levanta; ou vai até o palete e solta
 const MAO={giro:false,dx:0,dy:0,bx:0,by:0,al:0,ga:0,inc:0,gi:0},ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),dist=(x,y)=>{const p=c.origem();return Math.hypot(x-p[0],y-p[1])},rumoA=(x,y)=>{const p=c.origem();return Math.atan2(y-p[1],x-p[0])},LONGE=1.1,PERTO_PALETE=1.7;
 const solta=()=>{for(const k in MAO)MAO[k]=0;MAO.giro=false},transporte=()=>[{...j,base:0,ombro:ALTO[0],cotovelo:ALTO[1],punho:ALTO[2],giro:0}],guardar=()=>caminho(j,POSES.guardar,false).map(q=>({...q,base:0}));
 const gira=e=>{const a=Math.abs(e);MAO.dx=a<.02?0:-Math.sign(e)*lim(a*1.3,.10,.75);MAO.giro=true};
 function*espera(f,max){const t=agora;while(!f()){if(agora-t>max)return false;yield}return true}
 function*vira(alvo,max=6){const t=agora;let ok=0;while(agora-t<max&&ok<3){const e=ang(alvo()-c.rumo());gira(e);ok=Math.abs(e)<.035?ok+1:0;yield}MAO.dx=0;MAO.giro=false}
 // anda reto até falta() chegar a zero (negativo é ré), corrigindo o rumo
 function*reto(falta,rumo,tol,max,vmax=.8,vmin=.18){const t=agora;MAO.giro=false;while(agora-t<max){const d=falta();if(Math.abs(d)<tol)break;MAO.dy=Math.sign(d)*lim(Math.abs(d)*1.5,vmin*.30,vmax*.36);MAO.dx=-Math.sign(d)*lim(ang(rumo()-c.rumo())*2.6,-.6,.6);yield}MAO.dy=MAO.dx=0}
 function*vaiAte(x,y,tol,max=16){const t=agora;while(agora-t<max){const d=dist(x,y);if(d<tol)break;const e=ang(rumoA(x,y)-c.rumo());if(Math.abs(e)>(MAO.giro?.12:.7)){MAO.dy=0;gira(e)}else{MAO.giro=false;MAO.dy=lim(d*1.6,.10,.42)*(1-Math.min(.6,Math.abs(e)));MAO.dx=-lim(e*2.2,-1,1)}yield}MAO.dy=MAO.dx=0;MAO.giro=false}
 // se um poste do portal está no caminho reto, passa primeiro ao lado dele
 function*contorna(x,y){const q=c.origem(),dx=x-q[0],dy=y-q[1],L=Math.hypot(dx,dy)||1;for(const[px,py]of POSTES){const t=((px-q[0])*dx+(py-q[1])*dy)/L;if(t<-.1||t>L+.1)continue;const l=((px-q[0])*dy-(py-q[1])*dx)/L;if(Math.abs(l)<.31){const s=l<0?-1:1;yield*vaiAte(px-s*dy/L*.42,py+s*dx/L*.42,.10,8)}}}
 const eixo=o=>new T.Vector3(0,0,1).applyQuaternion(new T.Quaternion(o.b.quaternion.x,o.b.quaternion.y,o.b.quaternion.z,o.b.quaternion.w));
 function*pegar(o){const p=o.b.position,la=()=>rumoA(p.x,p.y);if(j.ombro<150){rota=guardar();yield*espera(()=>!rota,6)}
  yield*contorna(p.x,p.y);
  for(let vez=0;vez<3;vez++){const e=eixo(o),cil=o.t==='cil',emPe=o.t==='bola'||Math.abs(e.z)>.8;o.pose=cil&&emPe?'empe':'pegar';const P=POSES[o.pose],g=fk({base:0,ombro:P[0],cotovelo:P[1],punho:P[2],garra:50}),D=(g.x-39*Math.cos(g.f*R))/1000+.17;
   if(!emPe){let k=1/Math.hypot(e.x,e.y),b=la();if(Math.cos(b)*e.x+Math.sin(b)*e.y<0)k=-k;yield*vaiAte(p.x-e.x*k*(D+.06),p.y-e.y*k*(D+.06),.05)}   // deitado, garrafa, lata ou caixa: chega pela ponta e fecha na parte fina
   yield*vira(la);yield*reto(()=>dist(p.x,p.y)-D,la,.03,8,1);yield*vira(la,3);auto.perto=true;
   rota=caminho(j,P,false).map(q=>({...q,base:0,garra:50}));yield*espera(()=>!rota,7);
   if(Math.abs(j.ombro-P[0])<5){const v=new T.Vector3;yield*reto(()=>{rb.pega.getWorldPosition(v);const r=c.rumo();return(p.x-v.x)*Math.cos(r)+(p.y-v.y)*Math.sin(r)},la,.006,8,.9,.24);yield*espera(()=>false,.15);MAO.ga=-1;yield*espera(()=>preso||j.garra<LIM.garra[0]+.6,3);MAO.ga=0;
    if(preso){MAO.by=1;yield*espera(()=>false,.3);MAO.by=0;rota=transporte();yield*espera(()=>!rota,5);return}}
   auto.perto=false;rota=guardar();yield*espera(()=>!rota,7);yield*reto(()=>dist(p.x,p.y)-D-.1,la,.03,4)}
  msg('Escapou. Tente de outro lado.',true)}
 function*soltar(){const o=preso,P=POSES[o.pose||(o.t==='cil'?'empe':'pegar')];
  if(dist(PALETE.x,PALETE.y)<PERTO_PALETE){const q=c.origem(),s=q[1]<PALETE.y?-1:1,vagas=[-.28,-.09,.10,.29].filter(x=>!obj.some(k=>k.ent&&k!==o&&Math.abs(k.b.position.x-x)<.1)).sort((a,b)=>Math.abs(a-q[0])-Math.abs(b-q[0])),x=vagas[0]??0,frente=()=>rumoA(x,PALETE.y);
   yield*contorna(x,PALETE.y+s*.72);yield*vaiAte(x,PALETE.y+s*.72,.10,9);yield*vira(()=>-s*Math.PI/2);yield*reto(()=>s*(c.origem()[1]-PALETE.y)-(PALETE.my+.245),frente,.012,8,1);yield*vira(()=>-s*Math.PI/2,2)}
  auto.perto=true;const h=fk({base:0,ombro:P[0],cotovelo:P[1],punho:P[2],garra:j.garra}),r0=c.rumo(),q0=c.origem(),pr=(h.x-39*Math.cos(h.f*R))/1000,piso=apoio(q0[0]+Math.cos(r0)*pr,q0[1]+Math.sin(r0)*pr)*1000,k=ik(h.x,h.z+piso+14,h.f,j.garra)||{ombro:P[0],cotovelo:P[1],punho:P[2]};   // mesma inclinação com que pegou, para o objeto ficar em pé
  rota=caminho(j,[k.ombro,k.cotovelo,k.punho,0,null],true).map(q=>({...q,base:0}));yield*espera(()=>!rota,6);
  let z=1e9;MAO.by=-.5;yield*espera(()=>{const n=fk(j).z,f=z-n<.03;z=n;return f},2);MAO.by=0;yield*espera(()=>false,.15);MAO.ga=.6;yield*espera(()=>!preso,2);MAO.ga=1;yield*espera(()=>false,.3);MAO.ga=0;
  const a=c.origem(),r=c.rumo();yield*reto(()=>{const n=c.origem();return-(.22-Math.hypot(n[0]-a[0],n[1]-a[1]))},()=>r,.02,4,.8);auto.perto=false;rota=guardar();yield*espera(()=>!rota,6)}
 const cancela=()=>{auto=null;solta();rota=preso?transporte():guardar()};
 const alvoAgora=()=>{if(entregues===4&&!preso)return null;if(preso)return{o:null,n:'Palete',x:PALETE.x,y:PALETE.y,z:.42};let m=null,d=1e9;for(const o of obj)if(o.nome&&!o.ent){const k=dist(o.b.position.x,o.b.position.y);if(k<d){d=k;m=o}}return m&&{o:m,n:m.nome,x:m.b.position.x,y:m.b.position.y,z:m.b.position.z+.2}};
 const acao=()=>{if(auto)return{t:'Cancelar',k:'para'};const a=alvoAgora();if(!a)return{t:'De novo',k:'on'};const d=dist(a.x,a.y);return preso?d<PERTO_PALETE?{t:'Entregar',k:'on'}:{t:'Soltar',k:'meio'}:{t:'Pegar',k:d<LONGE?'on':'off'}};
 const aperta=()=>{if(ctl.par)return msg('Robô parado. Use Liberar para voltar a mover.');if(auto)return cancela();const a=alvoAgora();if(!a){zera();return avisa('recomecou')}if(!preso&&dist(a.x,a.y)>=LONGE)return msg(`Siga a seta até a ${a.n.toLowerCase()}.`);solta();auto={perto:false,g:preso?soltar():pegar(a.o)}};
 const seta=new T.Group;{const k=new T.MeshBasicMaterial({color:'#ff5a1f',depthTest:false,fog:false,transparent:true}),b=new T.MeshBasicMaterial({color:'#fff',depthTest:false,fog:false,transparent:true});for(const[mt,e,o]of[[b,1.28,6],[k,1,7]]){const a=new T.Mesh(new T.ConeGeometry(.05*e,.085*e,20),mt),h=new T.Mesh(new T.CylinderGeometry(.019*e**1.6,.019*e**1.6,.07*e,14),mt);a.rotation.x=-Math.PI/2;h.rotation.x=Math.PI/2;h.position.z=.07;for(const x of[a,h]){x.renderOrder=o;seta.add(x)}}}cena.add(seta);
 function passo(dt){agora+=dt;
  if(ctl.ac!==ult.ac){ult.ac=ctl.ac;aperta()}
  if(ctl.man!==ult.man){ult.man=ctl.man;if(ctl.man&&auto){auto=null;solta();rota=null}}   // controle total: o robô para onde está e a pessoa assume
  if(auto){const mao=ctl.bx||ctl.by||ctl.al||ctl.ga||ctl.inc||ctl.gi||ctl.pose[1]!==ult.pose;mexeu=Math.abs(ctl.dx)+Math.abs(ctl.dy)>.45?mexeu+dt:0;if(mexeu>.3||mao||ctl.par||c.inclina()>55)cancela();else if(auto.g.next().done){auto=null;solta()}}
  const I=auto?MAO:ctl,on=!ctl.par;if(ctl.rec!==ult.rec){ult.rec=ctl.rec;solta();zera();avisa('recomecou')}if(ctl.cam!==ult.cam){ult.cam=ctl.cam;camera=(camera+1)%4;orb={y:0,p:0,t:0};avisa('camera',['Automática','De trás','De lado','Na garra'][camera])}
  if(ctl.pose[1]!==ult.pose){ult.pose=ctl.pose[1];const p=POSES[ctl.pose[0]];if(p&&on)rota=preso&&ctl.pose[0]==='guardar'?[{...j,base:0,ombro:ALTO[0],cotovelo:ALTO[1],punho:ALTO[2],giro:0}]:caminho(j,p,!!preso).map(q=>!preso&&ctl.pose[0]!=='alcancar'?{...q,base:0}:q);else if(!on)msg('Robô parado. Use Liberar para voltar a mover.')}
  // rodas: a mesma direção, o mesmo freio em X e os mesmos tetos do programa do robô
  const deitado=c.inclina()>55,w=c.rodas;rd.passo(dt,{on:on&&!deitado,y:I.dy,x:I.dx,diag:!auto&&!!ctl.di,giro:auto?MAO.giro:undefined,braco:!!(I.by||I.al||rota),alcance:Math.abs(fk(j).x),base:j.base,forca:auto||ctl.ri?1:.3,real:[(w[0].om+w[2].om)/12.566,(w[1].om+w[3].om)/12.566]});mot=rd.lado;w.forEach((k,i)=>k.dir=rd.ang[i]*R);
  c.alvo=[mot[0],mot[1]];if(on&&!deitado){moveBraco(dt,I);ajuda(dt,I)}
  // centro de massa com o braço na posição atual e o objeto na garra
  c.massaEm(...centro(j,preso?.massa));
  {const a=-j.base*R,g=fk(j),f=g.f*R,ab=(28+52*Math.sin(j.garra*R))*Math.cos(j.giro*R),cs=Math.cos(a),sn=Math.sin(a),pt=(r,l,b,e=0)=>{const x=g.wx+r*Math.cos(f)+e,z=g.wz+r*Math.sin(f);return[(x*cs-l*sn)/1000,(x*sn+l*cs)/1000,z/1000,b]},m=mao(j.garra);c.extra=j.ombro>150?[]:[pt(m,ab,.013),pt(m,-ab,.013),pt(m-50,0,.013)];if(preso){const w=(preso.a||preso.m[0])*1000;c.extra.push(pt(m-39,0,preso.baixo,w),pt(m-39,w,preso.baixo),pt(m-39,-w,preso.baixo))}}
  c.batida=c.tranco=0;c.anda(dt);if(c.batida>.05&&agora-parou>.35){parou=agora;avisa('batida');sm.bate(.25+c.batida*1.6,'pneu');treme=Math.max(treme,c.batida*1.5);const f=c.rumo(),q=c.origem();ef.estouro(q[0]+Math.cos(f)*.2*Math.sign(rd.anda||1),q[1]+Math.sin(f)*.2*Math.sign(rd.anda||1),q[2],ef.superficies[0],c.batida)}
  if(c.tranco>.30&&agora>.6){sm.bate(Math.min(.8,c.tranco*.5),'chao');treme=Math.max(treme,Math.min(.8,c.tranco*.55))}
  rb.pose(c,j);rb.raiz.updateMatrixWorld(true);garra();
  casca.leva(dt,c);
  if(preso){m1.multiplyMatrices(rb.pega.matrixWorld,preso.preso).decompose(vt,vq,dir);preso.b.position.copy(vt);preso.b.quaternion.copy(vq)}
  if(c.velocidade()!==0||I.by||I.ga)for(const o of obj)if(o.b.sleepState===2&&Math.hypot(o.b.position.x-rb.raiz.position.x,o.b.position.y-rb.raiz.position.y)<.75&&(Math.abs(c.velocidade())>.02||I.ga||I.by||I.al||rota))o.b.wakeUp();
  W.step(1/120,dt,6);casca.devolve(dt,c);let n=0;for(const o of obj){if(o!==preso&&(o.b.position.z<-.3||!isFinite(o.b.position.x))){o.b.position.set(o.x,o.y,o.z);o.b.velocity.setZero()}o.g.position.copy(o.b.position);o.g.quaternion.copy(o.b.quaternion);
   if(o.nome){const d=o!==preso&&Math.abs(o.b.position.x-PALETE.x)<PALETE.mx&&Math.abs(o.b.position.y-PALETE.y)<PALETE.my&&o.b.position.z>PALETE.alto+.01&&o.b.velocity.length()<.05;o.ent=d;if(d)n++;const pl=Math.abs(o.b.position.x-PALETE.x)<PALETE.mx&&Math.abs(o.b.position.y-PALETE.y)<PALETE.my;o.b.angularDamping=pl?.985:o.t==='bola'?.55:.3;o.b.linearDamping=pl?.75:.25}}   // a madeira do palete segura o que rola
  firme=n===entregues?0:firme+dt;if(n!==entregues&&firme>.25){firme=0;if(n>entregues){if(n===4&&!prova.fim){const novo=!prova.melhor||prova.t<prova.melhor;if(novo)prova.melhor=prova.t;prova.on=false;prova.fim={t:prova.t,cones:prova.cones,recorde:novo,melhor:prova.melhor};avisa('fim',prova.fim);sm.toca('fim');msg(`Tudo entregue em ${tempo(prova.t)}.${novo?' Novo recorde!':''}`,2)}else{sm.toca('entrega');msg(`Entregue: ${n} de 4.`)}}entregues=n;avisa('entrega',n)}
  // tempo da missão: começa no primeiro movimento. Cone derrubado soma 2 segundos
  if(!prova.on&&!prova.fim&&(Math.abs(mot[0])+Math.abs(mot[1])>.1))prova.on=true;if(prova.on)prova.t+=dt;
  for(const o of cones)if(!o.caiu&&prova.on){vt.set(0,0,1).applyQuaternion(o.g.quaternion);if(vt.z<.55){o.caiu=true;prova.cones++;prova.t+=2;if(volta.on)volta.t+=2;sm.toca('pena');msg('Cone derrubado: 2 segundos a mais.')}}
  // mira
  {rb.pega.getWorldPosition(vt);const z=apoio(vt.x,vt.y),h=vt.z-z;mira.visible=!preso&&h<.26&&j.ombro<150;if(mira.visible){pronto=j.garra>5?obj.find(o=>{const w=encaixa(o);return w&&w<.099}):null;mira.position.set(vt.x,vt.y,z+.004);mira.material.color.set(pronto?'#22c55e':'#ffffff');if(pronto&&!auto&&!avisou&&abre(j.garra)>40){avisou=true;msg('No ponto. Feche a garra.')}if(!pronto)avisou=false}else pronto=null}
  // seta sobre o próximo alvo
  {const a=alvoAgora();seta.visible=!!a&&!auto&&!(j.ombro<150&&dist(a.x,a.y)<.8);if(a)seta.position.set(a.x,a.y,a.z+.03*Math.sin(agora*4))}
  // volta cronometrada: precisa passar pelo outro lado da pista
  const p=rb.raiz.position,g=progresso(p.x,p.y);if(volta.on)volta.t+=dt;if(g.fora<.7){if(g.s>.4&&g.s<.6)volta.meio=true;const passou=volta.s>.9&&g.s<.25||volta.s<.045&&g.s>=.045&&g.s<.2;if(passou&&(!volta.on||volta.meio)){if(volta.on&&volta.meio){if(!volta.melhor||volta.t<volta.melhor){volta.melhor=volta.t;avisa('recorde',volta.t)}sm.toca('volta');msg(`Volta em ${tempo(volta.t)}.`)}volta.on=true;volta.t=0;volta.meio=false}volta.s=g.s}
  // tombou: o robô volta às rodas no mesmo lugar, sem perder o que já foi feito
  virou=c.inclina()>55?virou+dt:0;if(virou>.5&&agora-tomb>4){tomb=agora;sm.toca('tombo');msg('O robô tombou. Voltando às rodas…',true)}
  if(virou>2){virou=0;const q=c.origem(),a=c.rumo();if(preso){const o=preso;preso=null;o.preso=null;o.b.type=C.Body.DYNAMIC;o.b.wakeUp()}auto=null;solta();rota=null;mot=[0,0];rd.zera();j={base:0,ombro:180,cotovelo:-112,punho:-74,giro:0,garra:-8.8};c.poe(lim(q[0],.32-CERCA[0],CERCA[0]-.32),lim(q[1],.32-CERCA[1],CERCA[1]-.32),a);c.x[2]+=.03;rb.pose(c,j);if(prova.on)prova.t+=5;msg('Pronto. O tombo custou 5 segundos.',2)}
  ef.passo(dt,c,r);contato(rb,obj);
  {let d=0;for(const k of N)d=Math.max(d,Math.abs(j[k]-(jAnt?jAnt[k]:j[k])));jAnt={...j};const w=c.rodas,cont={};for(const s of ef.superficies)cont[s]=(cont[s]||0)+1;const sup=ef.superficies.reduce((a,b)=>cont[b]>cont[a]?b:a);sm.passo({esq:(w[0].om+w[2].om)/2,dir:(w[1].om+w[3].om)/2,sup,desl:Math.max(...w.map(k=>k.desl||0)),servo:d/Math.max(dt,.005),ar:w.every(k=>k.ar)})}}
 // ---------- câmera
 const naMao=()=>{rb.mao.updateWorldMatrix(true,false);qp.set(.015,0,.115).applyMatrix4(rb.mao.matrixWorld);qo.set(.30,0,-.012).applyMatrix4(rb.mao.matrixWorld)};
 const cp=new T.Vector3(...LARGADA,1),co=new T.Vector3(...LARGADA,.2),qp=new T.Vector3,qo=new T.Vector3;let mist=0,rumo=0,zoom=0;
 function filma(dt){const p=rb.raiz.position,rm=c.rumo();let d=rm-rumo;d=Math.atan2(Math.sin(d),Math.cos(d));rumo+=d*(1-Math.exp(-dt*3.2));orb.t=Math.max(0,orb.t-dt);if(!orb.t){orb.y*=Math.exp(-dt*2);orb.p*=Math.exp(-dt*2)}
  const br=auto?auto.perto:ctl.bx||ctl.by||ctl.al||ctl.ga||ctl.inc||ctl.gi||rota,an=!(auto&&auto.perto)&&Math.abs(c.velocidade())>.06;let alvo=camera===2?1:camera===1?0:mist;if(!camera)alvo=mist+=((br&&!an?1:an?0:mist>.5?1:0)-mist)*(1-Math.exp(-dt*2.2));
  const es=cam.aspect<.8?1.28:cam.aspect<1.2?1.12:1;
  if(camera===3){naMao();cam.up.set(0,0,1);cp.lerp(qp,1-Math.exp(-dt*18));co.lerp(qo,1-Math.exp(-dt*18));cam.fov=62}
  else{const lado=-j.base*R*.8,y=rumo+Math.PI+orb.y+alvo*(-1.95+lado),dist=(1.32-.36*alvo)*es,el=lim(.52-.17*alvo+orb.p,.08,1.35),f=.22+.10*alvo;qo.set(p.x+Math.cos(rumo+lado*alvo)*f,p.y+Math.sin(rumo+lado*alvo)*f,p.z+.13+.04*alvo);qp.set(qo.x+Math.cos(y)*Math.cos(el)*dist,qo.y+Math.sin(y)*Math.cos(el)*dist,qo.z+Math.sin(el)*dist);qp.z=Math.max(qp.z,.1);const k=1-Math.exp(-dt*7);qp.x=lim(qp.x,.06-CERCA[0],CERCA[0]-.06);qp.y=lim(qp.y,.06-CERCA[1],CERCA[1]-.06);cp.lerp(qp,k);co.lerp(qo,k);zoom+=((calmo?0:Math.min(1,Math.abs(c.velocidade())/1.7)*(1-alvo))-zoom)*(1-Math.exp(-dt*2.5));cam.fov=48+6*zoom}
  cam.position.copy(cp);cam.lookAt(co);treme*=Math.exp(-dt*7);if(treme>.004&&!calmo){const k=treme*.016,t=agora*47;cam.position.z+=Math.sin(t)*k;cam.position.x+=Math.sin(t*1.31+1)*k*.6;cam.rotateZ(Math.sin(t*.83)*k*.5)}cam.updateProjectionMatrix();
  // a sombra cobre o que está à frente da câmera, não só o robô
  const fx=co.x-cp.x,fy=co.y-cp.y,fl=Math.hypot(fx,fy)||1;amb.segue(p.x+fx/fl*.75,p.y+fy/fl*.75,p.z,cam)}
 const tam=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio||1,w*h>9e5?1.5:2)*esc);r.setSize(w,h,false);cam.aspect=w/h};let esc=1,lento=0,qd=0;const ob=new ResizeObserver(tam);ob.observe(cv);
 // janela com a visão da garra, para quem move o braço à mão pelo celular
 let olho=null;const cam2=new T.PerspectiveCamera(62,4/3,.03,60);cam2.up.set(0,0,1);
 function espia(){if(!olho)return;const v=!!ctl.man&&camera!==3&&j.ombro<150&&esc>.8;if(olho.hidden===v)olho.hidden=!v;if(!v)return;const b=olho.clientLeft,w=olho.clientWidth,h=olho.clientHeight,W=cv.clientWidth,H=cv.clientHeight,x=olho.offsetLeft+b,y=H-olho.offsetTop-b-h;naMao();cam2.position.copy(qp);cam2.lookAt(qo);cam2.aspect=w/h;cam2.updateProjectionMatrix();
  r.shadowMap.autoUpdate=false;r.setScissorTest(true);r.setScissor(x,y,w,h);r.setViewport(x,y,w,h);r.render(cena,cam2);r.setScissorTest(false);r.setViewport(0,0,W,H);r.shadowMap.autoUpdate=true}
 let ant=0,vivo=true,pausado=false;const quadro=t=>{if(!vivo)return;requestAnimationFrame(quadro);if(pausado){ant=t;return}const dt=Math.min(.05,(t-ant)/1000||.016);ant=t;passo(dt);filma(dt);r.render(cena,cam);espia();
  // celular fraco: baixa a resolução em vez de engasgar
  if(qd++>40&&esc>.55){lento=lento*.95+dt*.05;if(lento>.030){esc-=.12;lento=.02;qd=0;tam();if(esc<.8&&amb.sol.shadow.mapSize.x>1024){amb.sol.shadow.mapSize.set(1024,1024);amb.sol.shadow.map?.dispose();amb.sol.shadow.map=null}if(esc<.6)r.shadowMap.enabled=false,cena.traverse(o=>o.material&&(o.material.needsUpdate=true))}}};
 tam();rb.pose(c,j);rb.raiz.updateMatrixWorld(true);await etapa(.88);passo(1/60);filma(1/60);await Promise.race([r.compileAsync(cena,cam),new Promise(f=>setTimeout(f,4000))]).catch(()=>{});await etapa(1);requestAnimationFrame(quadro);
 return{comanda:k=>ctl=k,orbita:(a,b)=>{orb.y-=a;orb.p+=b;orb.t=3},melhor:v=>volta.melhor=v,melhorProva:v=>prova.melhor=v,som:sm,olho:e=>olho=e,para:()=>vivo=false,pausa:v=>{pausado=v;v?sm.cala():sm.volta();if(!v)qd=0},
  estado:()=>{const a=alvoAgora();return{acao:acao(),alvo:a&&{n:a.n,d:dist(a.x,a.y),a:-ang(rumoA(a.x,a.y)-c.rumo())/R},auto:!!auto,v:Math.abs(c.velocidade()),ent:entregues,volta:volta.on?volta.t:null,melhor:volta.melhor,prova:{t:prova.t,on:prova.on,fim:prova.fim},garra:Math.round(abre(j.garra)),j:N.map(k=>Math.round(j[k]*10)/10),pego:preso?.nome||null,pronto:!!pronto,peso:preso?Math.round(preso.massa*1000):0,inc:Math.round(fk(j).f),giro:Math.round(j.giro),par:ctl.par,cam:camera,guardado:Math.abs(j.ombro-180)<1&&Math.abs(j.cotovelo+112)<1}},
  _:{c,rd,obj,cones,W,casca,ef,amb,get prova(){return prova},rb,espia,get j(){return j},set j(v){j=v},impede,passo,filma,r,cena,cam}}}
export const tempo=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')},${Math.floor(t*10%10)}`;
