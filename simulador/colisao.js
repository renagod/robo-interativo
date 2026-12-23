// Colisões dos objetos soltos: o chão com relevo de verdade, o corpo do robô e o empurrão que volta para ele
import*as C from'cannon-es';
import*as T from'three';
import{chao,CASCALHO,ESBURACADO,RAMPA,LOMBADAS,PALETE,CERCA,POSTES}from'./pista.js';
const V=(x,y,z)=>new C.Vec3(x,y,z),lim=(v,a,b)=>Math.min(b,Math.max(a,v));
// Prisma convexo: perfil em [y, z], no sentido anti-horário visto do +x, de x0 a x1, com a origem no meio dele
const prisma=(perfil,x0,x1,cy,cz)=>{const n=perfil.length,m=(x1-x0)/2,v=[-m,m].flatMap(x=>perfil.map(p=>V(x,p[0]-cy,p[1]-cz))),f=[perfil.map((_,i)=>n-1-i),perfil.map((_,i)=>n+i)];for(let i=0;i<n;i++){const k=(i+1)%n;f.push([i,k,n+k,n+i])}return new C.ConvexPolyhedron({vertices:v,faces:f})};
export function solo(W,mt){
 const fixo=(s,x=0,y=0,z=0,tipo='chao')=>{const b=new C.Body({mass:0,material:mt,shape:s});b.position.set(x,y,z);b.tipo=tipo;W.addBody(b);return b};
 // blocos planos em volta dos trechos com relevo
 const E=7,[a,b,c,d]=ESBURACADO,[e,f,g,h]=CASCALHO;for(const[x0,x1,y0,y1]of[[-E,E,-E,g],[-E,e,g,h],[f,E,g,h],[-E,E,h,c],[-E,a,c,d],[b,E,c,d],[-E,E,d,E]])fixo(new C.Box(V((x1-x0)/2,(y1-y0)/2,.5)),(x0+x1)/2,(y0+y1)/2,-.5);
 // buracos e cascalho: uma malha de alturas igual à que o robô sente
 for(const[x0,x1,y0,y1]of[ESBURACADO,CASCALHO]){const p=.0275,nx=Math.round((x1-x0)/p)+2,ny=Math.round((y1-y0)/p)+2,H=[];for(let i=0;i<nx;i++){H.push([]);for(let j=0;j<ny;j++)H[i].push(chao(x0+i*p,y0+j*p))}const s=new C.Heightfield(H,{elementSize:p});s.minValue-=.3;fixo(s,x0,y0,0,x0===ESBURACADO[0]?'chao':'cascalho')}
 const{x,meia,topo,fim,alto}=RAMPA;fixo(prisma([[-fim,0],[fim,0],[topo,alto],[-topo,alto]],x-meia,x+meia,0,alto*.45),x,0,alto*.45,'madeira');
 for(const l of LOMBADAS)fixo(prisma([[l-.13,0],[l+.13,0],...[.6,.3,0,-.3,-.6].map(k=>[l+k*.13,.030*Math.cos(k*Math.PI/2)])],2.65,3.75,l,.012),3.2,l,.012);
 fixo(new C.Box(V(PALETE.mx,PALETE.my,PALETE.alto/2)),PALETE.x,PALETE.y,PALETE.alto/2,'madeira');
 for(const[px,py,k]of POSTES)fixo(new C.Box(V(k,k,.42)),px,py,.42,'madeira');
 for(const k of[-1,1]){fixo(new C.Box(V(CERCA[0]+.3,.1,.3)),0,k*(CERCA[1]+.15),.3,'pneu');fixo(new C.Box(V(.1,CERCA[1]+.3,.3)),k*(CERCA[0]+.15),0,.3,'pneu')}
}
// O robô visto pelos objetos: chassi, torre, braço, mão, dedos e rodas que giram
export function corpos(W,mt,rb){
 const L=[],P=(x,y,z)=>new T.Vector3(x,y,z),cin=(nome,s,no,l,giro=no,roda=null)=>{const b=new C.Body({mass:0,type:C.Body.KINEMATIC,material:mt,shape:s});b.nome=nome;b.no=no;b.l=l;b.giro=giro;b.roda=roda;b.robo=true;b.allowSleep=false;W.addBody(b);L.push(b);return b};
 cin('chassi',new C.Box(V(.172,.060,.050)),rb.raiz,P(0,0,.114));for(const k of[-1,1])cin('frente',new C.Box(V(.008,.105,.022)),rb.raiz,P(k*.168,0,.055));   // a frente empurra o que é baixo, sem prensarcin('torre',new C.Box(V(.045,.045,.045)),rb.raiz,P(0,0,.205));
 cin('braco',new C.Box(V(.080,.024,.022)),rb.braco,P(.085,0,0));cin('ante',new C.Box(V(.050,.026,.024)),rb.ante,P(.055,0,0));
 cin('palma',new C.Box(V(.03,.045,.018)),rb.mao,P(.095,0,0));cin('dedoR',new C.Box(V(.043,.0055,.0125)),rb.dedoR,P(.034,-.0035,0));cin('dedoL',new C.Box(V(.043,.0055,.0125)),rb.dedoL,P(.034,.0035,0));
 for(const n of['fl','fr','rl','rr'])cin('roda',new C.Cylinder(.0645,.0645,.056,16),rb.sus[n].w,P(0,0,0),rb.sus[n].s,n);
 const p=new T.Vector3,q=new T.Quaternion,y=new T.Vector3;
 // força média de cada passo, somada nos pontos de contato
 let S=[],peso=1;W.addEventListener('postStep',()=>{const soma=(e,n)=>{const i=e.bi.robo,j=e.bj.robo;if(i===j||!isFinite(e.multiplier)||Math.abs(e.multiplier)<.02)return;const o=i?e.bj:e.bi;if(o.type!==C.Body.DYNAMIC)return;const s=(i?-1:1)*e.multiplier*W.dt;S.push([e.bi.position.x+e.ri.x,e.bi.position.y+e.ri.y,e.bi.position.z+e.ri.z,n.x*s,n.y*s,n.z*s])};
  // o que a roda ou o chassi prensam escapa, mas não dispara
  for(const e of W.contacts){soma(e,e.ni);const o=e.bi.robo?e.bj:e.bj.robo?e.bi:null;if(o&&o.type===C.Body.DYNAMIC){const v=o.velocity.length(),w=o.angularVelocity.length();if(v>1.1)o.velocity.scale(1.1/v,o.velocity);if(w>22)o.angularVelocity.scale(22/w,o.angularVelocity)}}for(const e of W.frictionEquations)soma(e,e.t)});
 let ant=[0,0,0],antT=[0,0,0];
 return{lista:L,
  leva(dt,c){for(const b of L){p.copy(b.l).applyMatrix4(b.no.matrixWorld);b.giro.getWorldQuaternion(q);const k=1/Math.max(dt,.008);if(b.ini)b.velocity.set(lim((p.x-b.position.x)*k,-1.2,1.2),lim((p.y-b.position.y)*k,-1.2,1.2),lim((p.z-b.position.z)*k,-1.2,1.2));if(!b.ini||b.position.distanceTo(p)>.05)b.position.copy(p);b.ini=1;b.quaternion.copy(q);
   if(b.roda){y.set(0,1,0).applyQuaternion(q).multiplyScalar(c.rodas.find(w=>w.n===b.roda).om);b.angularVelocity.set(y.x,y.y,y.z)}}S=[]},
  devolve(dt,c){c.semFora();let n=0;for(const s of S)n+=Math.hypot(s[3],s[4],s[5]);let h=0,v=0;for(const s of S){h+=Math.hypot(s[3],s[4]);v+=Math.abs(s[5])}const kh=h?Math.min(1,20*dt/h)/dt:0,kv=v?Math.min(1,13*dt/v)/dt:0;for(const s of S)c.empurra(s,[s[3]*kh,s[4]*kh,s[5]*kv]);for(let i=0;i<3;i++){c.fF[i]=ant[i]=ant[i]*.55+c.fF[i]*.45;c.fT[i]=antT[i]=antT[i]*.55+lim(c.fT[i],-3,3)*.45}return n/dt}}
}
