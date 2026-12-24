// Física do robô: um corpo rígido sobre quatro rodas com suspensão. Unidades do SI.
import{chao,atrito,CERCA,PALETE,POSTES}from'./pista.js';
const DT=1/600,G=9.81,r=.060,M=5.07,K=1150,C=48,CUR=[-.024,.026],RODA_I=.004,TORQUE=1.08,LIVRE=31.4,BR=.042;   // motores Pololu 4844: 1,08 N.m travados, 300 rpm soltos. BR: do pino da direção ao centro da roda
export const RODAS=[['fl',.165,.166],['fr',.165,-.166],['rl',-.165,.166],['rr',-.165,-.166]], GIRO_MAX=28.9;   // posição dos pinos da direção; 276 rpm com a bateria a 11,1 V
const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],ad=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const mat=([x,y,z,w])=>[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]];
const mv=(m,v)=>[dt3(m[0],v),dt3(m[1],v),dt3(m[2],v)],mt=(m,v)=>[m[0][0]*v[0]+m[1][0]*v[1]+m[2][0]*v[2],m[0][1]*v[0]+m[1][1]*v[1]+m[2][1]*v[2],m[0][2]*v[0]+m[1][2]*v[1]+m[2][2]*v[2]];
// Pontos do corpo que podem raspar no chão ou bater em algo
const CASCO=[[.166,.10,.066],[.166,-.10,.066],[-.166,.10,.066],[-.166,-.10,.066],[0,.10,.066],[0,-.10,.066],[.083,.125,.196],[.083,-.125,.196],[-.083,.125,.196],[-.083,-.125,.196],[.15,.15,.146],[.15,-.15,.146],[-.15,.15,.146],[-.15,-.15,.146],[0,0,.277]];
const BATE=[[.222,.218,.06],[.222,-.218,.06],[-.222,.218,.06],[-.222,-.218,.06],[.172,0,.1],[-.172,0,.1],[.165,.225,.06],[-.165,.225,.06],[.165,-.225,.06],[-.165,-.225,.06]];
export class Veiculo{
 constructor(x,y,a){this.extra=[];this.poe(x,y,a)}   // extra: pontos da mão e do objeto que também batem
 poe(x,y,a){this.cm=[0,0,.126];this.q=[0,0,Math.sin(a/2),Math.cos(a/2)];const m=mat(this.q);this.x=ad([x,y,chao(x,y)+.002],mv(m,this.cm));this.v=[0,0,0];this.w=[0,0,0];this.massa=M;
  this.rodas=RODAS.map(([n,X,Y])=>({n,X,Y,u:0,ant:0,om:0,ang:0,dir:0,ar:false,N:0}));this.alvo=[0,0];this.solto=[false,false];this.resto=0;this.batida=0;this.tranco=0;this.virado=0;this.semFora()}
 // empurrão que os objetos soltos devolvem ao robô: força e giro em torno do centro de massa
 semFora(){this.fF=[0,0,0];this.fT=[0,0,0]}
 empurra(p,f){this.fF=ad(this.fF,f);this.fT=ad(this.fT,cr(ad(p,this.x,-1),f))}
 // o centro de massa muda com o braço e com o objeto; a posição do robô não pode saltar
 massaEm(cm,massa){const m=mat(this.q);this.x=ad(this.x,mv(m,ad(cm,this.cm,-1)));this.v=ad(this.v,cr(this.w,mv(m,ad(cm,this.cm,-1))));this.cm=cm;this.massa=massa}
 origem(){return ad(this.x,mv(mat(this.q),this.cm),-1)}
 anda(dt){this.resto=Math.min(this.resto+dt,.1);while(this.resto>=DT){this.resto-=DT;this.passo()}}
 passo(){const m=mat(this.q),M_=this.massa,o=ad(this.x,mv(m,this.cm),-1),cima=[m[0][2],m[1][2],m[2][2]];let F=ad([0,0,-M_*G],this.fF),T=[...this.fT];
  const forca=(p,f)=>{F=ad(F,f);T=ad(T,cr(ad(p,this.x,-1),f))},velo=p=>ad(this.v,cr(this.w,ad(p,this.x,-1)));
  const raspa=(p,alt,k)=>{const v=velo(p),fz=lim(k*alt-55*v[2],0,220),vh=Math.hypot(v[0],v[1])||1,at=Math.min(.45*fz,30*vh);forca(p,[-v[0]/vh*at,-v[1]/vh*at,fz])};
  let fx=m[0][0],fy=m[1][0];const fl=Math.hypot(fx,fy)||1;fx/=fl;fy/=fl;
  const cx=fx,cy=fy;this.rodas.forEach((w,i)=>{const lado=i%2,s=lado?-1:1,cd=Math.cos(w.dir),sd=Math.sin(w.dir),cubo=ad(o,mv(m,[w.X-sd*s*BR,w.Y+cd*s*BR,r])),fx=cx*cd-cy*sd,fy=cx*sd+cy*cd;           // 0 esquerda, 1 direita. Cada roda aponta para onde a direção manda
   w.N=0;w.ar=true;w.desl=0;const eixo=cubo[2]+w.u*cima[2];
   // Acha onde o pneu toca: o ponto mais alto do terreno sob a roda, visto pela curva do pneu
   let zc=-9,sc=0,pw=0;if(cima[2]>.35)for(let k=-5;k<=5;k++)for(const la of[-.011,.011]){const s=k*.012,px=cubo[0]+fx*s-fy*la,py=cubo[1]+fy*s+fx*la,h=chao(px,py);
    if(h>eixo-.008){if(k)pw+=k>0?-1:1;continue}const z=h+Math.sqrt(r*r-s*s);if(z>zc){zc=z;sc=s}}
   if(pw){const v=velo(cubo),vf=v[0]*fx+v[1]*fy;const f=lim(pw*55-vf*70,-160,160);if(f*pw>0){forca([cubo[0],cubo[1],cubo[2]],[fx*f,fy*f,0]);if(vf*pw<-.12)this.batida=Math.max(this.batida,Math.abs(vf))}}   // parede mais alta que o eixo
   // parede ao lado da roda: o pneu encosta em vez de subir de uma vez
   if(cima[2]>.35)for(const k of[-1,1]){const px=cubo[0]-fy*.024*k,py=cubo[1]+fx*.024*k;if(chao(px,py)>eixo-.008){const v=velo(cubo),vl=(-v[0]*fy+v[1]*fx)*k,f=lim(60+90*vl,0,160);forca([cubo[0],cubo[1],cubo[2]],[fy*k*f,-fx*k*f,0])}}
   // tombado ou com a roda enterrada: o pneu apoia como um corpo duro, em vez de afundar
   if(zc===-9){const e=Math.abs(m[2][1]),alt=chao(cubo[0],cubo[1])+r*Math.sqrt(Math.max(0,1-e*e))+.017*e-cubo[2];if(alt>0)raspa(cubo,Math.min(alt,.04),2600)}
   const u=(zc-cubo[2])/Math.max(.3,cima[2]);
   if(u<CUR[0]){w.u+=(CUR[0]-w.u)*.033;w.ant=w.u;w.om+=motor(this.alvo[lado]*GIRO_MAX,w.om)/RODA_I*DT;w.ang+=w.om*DT;return}
   const du=(u-w.ant)/DT;w.ant=u;w.u=u;w.ar=false;let f=M_*G/4+K*u+C*lim(du,-1.2,1.2);if(u>CUR[1]){f+=(u-CUR[1])*16000;this.tranco=Math.max(this.tranco,Math.min(2,(u-CUR[1])*160+Math.max(0,du-.15)))}f=lim(f,0,260);
   const nz=Math.max(.34,Math.sqrt(r*r-sc*sc)/r),nh=-sc/r,N=f/nz;w.N=N;const la=-.015*Math.tanh((m[2][1]*cd-m[2][0]*sd)*22),p=[cubo[0]+fx*sc-fy*la,cubo[1]+fy*sc+fx*la,zc-Math.sqrt(r*r-sc*sc)];   // pneu de 34 mm: inclinado, o apoio vai para a borda de baixo
   const t=[fx*nz,fy*nz,-nh],l=[-fy,fx,0],v=velo(p),mu=atrito(p[0],p[1]),es=w.om*r-dt3(v,t),el=-dt3(v,l);w.p=p;w.desl=Math.hypot(es,el);let a=165*es,b=165*el;const h=Math.hypot(a,b),mx=mu*N;if(h>mx){a*=mx/h;b*=mx/h}
   forca(p,[t[0]*a+l[0]*b+fx*nh*N,t[1]*a+l[1]*b+fy*nh*N,f+t[2]*a]);
   const quer=this.alvo[lado]*GIRO_MAX;w.om+=(motor(quer,w.om)-a*r)/RODA_I*DT;w.ang+=w.om*DT});
  for(const c of CASCO){const p=ad(o,mv(m,c)),h=chao(p[0],p[1])-p[2];if(h>0){const v=velo(p);if(v[2]<-.25)this.tranco=Math.max(this.tranco,-v[2]);raspa(p,Math.min(h,.03),5200)}}
  for(const c of this.extra){const p=ad(o,mv(m,c)),h=chao(p[0],p[1])-p[2]+(c[3]?c[3]-.004:0);if(h>0)raspa(p,Math.min(h,.02),1400)}   // a mão cede um pouco, como os servos
  this.postes(o,m,velo,forca);
  for(const c of[...BATE,...this.extra]){const p=ad(o,mv(m,c)),alto=c[3]!==undefined&&p[2]-c[3]>PALETE.alto-.012;let n=null,d=0;
   if(p[0]>CERCA[0]){n=[-1,0];d=p[0]-CERCA[0]}else if(p[0]<-CERCA[0]){n=[1,0];d=-CERCA[0]-p[0]}else if(p[1]>CERCA[1]){n=[0,-1];d=p[1]-CERCA[1]}else if(p[1]<-CERCA[1]){n=[0,1];d=-CERCA[1]-p[1]}
   else if(!alto){const a=PALETE.mx-Math.abs(p[0]-PALETE.x),b=PALETE.my-Math.abs(p[1]-PALETE.y);if(a>0&&b>0)if(a<b){n=[Math.sign(p[0]-PALETE.x),0];d=a}else{n=[0,Math.sign(p[1]-PALETE.y)];d=b}}
   if(n){const v=velo(p),vn=v[0]*n[0]+v[1]*n[1],f=lim(2600*Math.min(d,.05)-70*vn,0,170);if(vn<-.12)this.batida=Math.max(this.batida,-vn);forca(p,[n[0]*f,n[1]*f,0])}}
  this.v=ad(this.v,F,DT/M_);const I=[.112,.111,.128],wl=mt(m,this.w),tl=mt(m,T),gi=cr(wl,[I[0]*wl[0],I[1]*wl[1],I[2]*wl[2]]);const nl=[0,1,2].map(i=>(wl[i]+(tl[i]-gi[i])/I[i]*DT)*.9998);this.w=mv(m,nl);
  const vmax=6,vv=Math.hypot(...this.v);if(vv>vmax)this.v=this.v.map(a=>a*vmax/vv);const wm=Math.hypot(...this.w);if(wm>14)this.w=this.w.map(a=>a*14/wm);
  this.x=ad(this.x,this.v,DT);const[a,b,c]=this.w,[x,y,z,w]=this.q,h=DT/2,q=[x+h*(a*w+b*z-c*y),y+h*(b*w+c*x-a*z),z+h*(c*w+a*y-b*x),w-h*(a*x+b*y+c*z)],n=Math.hypot(...q);this.q=q.map(k=>k/n);
  this.virado=m[2][2]<.35?this.virado+DT:0}
 // postes do portal contra o retângulo do robô visto de cima
 postes(o,m,velo,forca){const fl=Math.hypot(m[0][0],m[1][0])||1,x=m[0][0]/fl,y=m[1][0]/fl;for(const[px,py,k]of POSTES){const dx=px-o[0],dy=py-o[1];if(dx*dx+dy*dy>.18)continue;const a=dx*x+dy*y,b=-dx*y+dy*x,ca=lim(a,-.222,.222),cb=lim(b,-.222,.222);let na=a-ca,nb=b-cb,d=Math.hypot(na,nb),f=k*1.15-d;if(f<=0)continue;
   if(d>1e-5){na/=d;nb/=d}else{const ea=.222-Math.abs(a),eb=.222-Math.abs(b);if(ea<eb){na=Math.sign(a);nb=0;f=ea+k}else{na=0;nb=Math.sign(b);f=eb+k}}
   const n=[-(na*x-nb*y),-(na*y+nb*x)],p=[o[0]+ca*x-cb*y,o[1]+ca*y+cb*x,o[2]+.09],v=velo(p),vn=v[0]*n[0]+v[1]*n[1],q=lim(4200*Math.min(f,.05)-90*vn,0,220);if(vn<-.12)this.batida=Math.max(this.batida,-vn);forca(p,[n[0]*q,n[1]*q,0])}}
 rumo(){const m=mat(this.q);return Math.atan2(m[1][0],m[0][0])}
 inclina(){return Math.acos(lim(mat(this.q)[2][2],-1,1))*180/Math.PI}
 velocidade(){const m=mat(this.q);return this.v[0]*m[0][0]+this.v[1]*m[1][0]}
}
const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
// força do motor: cai conforme ele chega perto da velocidade máxima; para frear, usa toda
const motor=(quer,om)=>{const t=(quer-om)*.35,m=t*om>0?TORQUE*Math.max(0,1-Math.abs(om)/LIVRE):TORQUE;return lim(t,-m,m)};
