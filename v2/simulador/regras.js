// Regras do braço: as mesmas do programa do ESP32 (controle.h) e do app. Medidas em mm, ângulos em graus.
export const R=Math.PI/180, lim=(v,a,b)=>Math.min(b,Math.max(a,v));
export const L1=165,L2=106,OMBRO=253,N=['base','ombro','cotovelo','punho','giro','garra'];
export const LIM={base:[-135,135],ombro:[0,180],cotovelo:[-120,0],punho:[-90,60],giro:[-90,90],garra:[-8.8,55]};
export const VEL={base:60,ombro:54,cotovelo:72,punho:100,giro:110,garra:55};
export const DOBRADO=[180,-112,-74], INCLINADO=[140,-112,-74], ALTO=[78,-72,-62];
export const POSES={guardar:[...DOBRADO,0,null],pegar:[6.5,-72.1,20.6,0,50],empe:[2.9,-73,50.1,0,50],alcancar:[60,-70,10,0,50]};
export const mao=g=>185.6+52*Math.cos(g*R), abre=g=>104*(Math.sin(g*R)+.15299), fecha=mm=>Math.asin(lim(mm/104-.15299,-1,1))/R;
export const fk=j=>{const a=j.ombro*R,b=a+j.cotovelo*R,c=b+j.punho*R,m=mao(j.garra),ex=L1*Math.cos(a),ez=OMBRO+L1*Math.sin(a),wx=ex+L2*Math.cos(b),wz=ez+L2*Math.sin(b);return{ex,ez,wx,wz,x:wx+m*Math.cos(c),z:wz+m*Math.sin(c),f:c/R,b:b/R}};
const CORPO=[[0,176,0,115,138],[0,70,110,185,112],[66,108,86,142,199],[98,184,116,184,148],[78,252,138,258,123]];   // frente, lado e altura de cada parte
const altura=(r,d,meia)=>{if(r<34)return 277;if(r<73)return 217;const s=Math.abs(Math.sin(d)),c=Math.abs(Math.cos(d)),f=r*c,l=r*s,df=meia*s,dl=meia*c;let z=0;for(const k of CORPO)if(f+df>k[0]&&f-df<k[1]&&l+dl>k[2]&&l-dl<k[3]&&k[4]>z)z=k[4];return Math.cos(d)<0&&f+df>126&&f-df<162&&l-dl<20&&z<153?153:z};
// Quanto falta, em mm, para o braço encostar no chão, no robô ou nele mesmo
export const folga=j=>{const g=fk(j),sg=Math.abs(Math.sin(j.giro*R)),cg=Math.abs(Math.cos(j.giro*R)),base=j.base*R;let f=999;
 const ve=(x,z,naMao,meia)=>{f=Math.min(f,z-altura(Math.abs(x),x<0?base+Math.PI:base,meia));if(naMao){const dx=g.ex,dz=g.ez-OMBRO,t=lim((x*dx+(z-OMBRO)*dz)/(dx*dx+dz*dz),0,1);f=Math.min(f,Math.hypot(x-t*dx,z-OMBRO-t*dz)-31)}};
 let s=Math.sin(g.b*R),c=Math.cos(g.b*R);for(let i=0;i<5;i++)for(const k of[-1,1]){const t=40+i*20.5;ve(g.ex+t*c-k*27*s,g.ez+t*s+k*27*c,false,32)}
 s=Math.sin(g.f*R);c=Math.cos(g.f*R);const m=mao(j.garra),ab=Math.max(0,52*Math.sin(j.garra*R));
 for(let i=0;i<=16;i++){const t=30+(m-30)*i/16;let b=27,u=27,w=34;if(t>=62){const L=t<105?48:t<165?48+ab:40+ab-22*(t-165)/(m-165),A=t<138?58:28;b=8*cg+L*sg;u=A*cg+L*sg;w=L*cg+A*sg}
  ve(g.wx+t*c+b*s,g.wz+t*s-b*c,true,w);ve(g.wx+t*c-u*s,g.wz+t*s+u*c,true,w)}return f};
// Força de cada servo para segurar o braço e a carga, comparada à metade da força máxima dele: 1 é o limite
export const esforco=(j,gr)=>{const g=fk(j),ca=Math.cos(j.ombro*R),cb=Math.cos(g.b*R),cc=Math.cos(g.f*R),x=[75*ca,g.ex+41*cb,g.wx+102*cc,g.wx+(mao(j.garra)-39)*cc],m=[.172,.366,.428,gr/1000],e=[0,g.ex,g.wx];let p=0;for(let k=0;k<3;k++){let t=0;for(let i=k;i<4;i++)t+=m[i]*9.81*(x[i]-e[k])/1000;p=Math.max(p,Math.abs(t)/([14.7,14.7,3.92][k]/2))}return p};
// Leva a ponta da garra até (x, z) com a mão inclinada em f; null se o braço não alcança
export const ik=(x,z,f,garra)=>{const m=mao(garra),wx=x-m*Math.cos(f*R),wz=z-m*Math.sin(f*R)-OMBRO,d=Math.hypot(wx,wz),c=(d*d-L1*L1-L2*L2)/(2*L1*L2);if(Math.abs(c)>1)return null;
 const q=-Math.acos(c),a=Math.atan2(wz,wx)-Math.atan2(L2*Math.sin(q),L1+L2*Math.cos(q));let o=a/R;if(o<-90)o+=360;const r={ombro:o,cotovelo:q/R,punho:f-o-q/R};while(r.punho<-180)r.punho+=360;while(r.punho>180)r.punho-=360;
 return N.slice(1,4).every(k=>r[k]>=LIM[k][0]-.01&&r[k]<=LIM[k][1]+.01)?r:null};
// Caminho até uma pose: direto se der; senão, pela passagem alta que não encosta em nada
export const caminho=(j,p,comObjeto)=>{const junta=(p,g)=>({...j,ombro:p[0],cotovelo:p[1],punho:p[2],...g}),g={giro:p[3]};if(p[4]!=null&&!comObjeto)g.garra=p[4];const q=junta(p,g);
 let livre=true;for(let i=1;i<=24&&livre;i++){const k={};for(const n of N)k[n]=j[n]+(q[n]-j[n])*i/24;livre=folga(k)>=5}if(livre)return[q];
 const r=[];if(j.ombro>120)r.push(junta(INCLINADO));if(p[0]<150||j.ombro<=120)r.push(junta(ALTO,{giro:0}));if(p[0]>150)r.push(junta(INCLINADO,{giro:0}));return[...r,q]};
// Centro de massa do robô inteiro (metros) e massa total (kg), com o braço na posição j e um objeto na garra
export const centro=(j,objeto=0)=>{const a=j.ombro*R,b=a+j.cotovelo*R,d=b+j.punho*R,ex=.165*Math.cos(a),ez=.253+.165*Math.sin(a),wx=ex+.106*Math.cos(b),wz=ez+.106*Math.sin(b),s=mao(j.garra)/1000-.039;
 let X=0,Z=4.104*.106,t=4.104;for(const[k,x,z]of[[.172,.075*Math.cos(a),.253+.075*Math.sin(a)],[.366,ex+.041*Math.cos(b),ez+.041*Math.sin(b)],[.428,wx+.102*Math.cos(d),wz+.102*Math.sin(d)],[objeto,wx+s*Math.cos(d),wz+s*Math.sin(d)]]){X+=k*x;Z+=k*z;t+=k}
 const y=-j.base*R;return[[X*Math.cos(y)/t,X*Math.sin(y)/t,Z/t],t]};
// ---------- rodas que esterçam: as mesmas regras do programa do ESP32. Ângulos em graus, positivos para a esquerda. Ordem: fl, fr, rl, rr
export const CURVA=0,DIAGONAL=1,NO_LUGAR=2,EM_X=3,VOLTAS=4.6,RODA_M=.12*Math.PI;
const PF=165,PL=166,BR=42,sinal=v=>v<0?-1:1;
export const direcao=(modo,t)=>{const d={ang:[0,0,0,0],lado:[1,1],raio:1e6};   // lado: quanto o esquerdo e o direito giram
 if(modo===EM_X||modo===NO_LUGAR){const g=modo===EM_X&&t>0?t:44.8;d.ang=[-g,g,g,-g];d.lado=modo===EM_X?[0,0]:[-1,1]}
 else if(modo===DIAGONAL)d.ang=[t,t,t,t];
 else if(Math.abs(t)>.3){const a=Math.abs(t)*R,c=PL+PF/Math.tan(a),f=Math.atan2(PF,c+PL)/R*sinal(t),de=(Math.hypot(PF,c-PL)-BR)/c,fo=(Math.hypot(PF,c+PL)+BR)/c;if(t>0){d.ang=[t,f,-t,-f];d.lado=[de,fo]}else{d.ang=[f,t,-f,-t];d.lado=[fo,de]}d.raio=c/1000}
 return d};
export class Rodas{constructor(){this.zera()}
 zera(){this.modo=EM_X;this.ang=direcao(EM_X,0).ang;this.lado=[0,0];this.anda=0;this.curva=0;this.parado=9;this.troca=0;this.alinhado=true}
 // y: andar, x: virar (positivo para a direita), de -1 a 1. real: rotação das rodas da esquerda e da direita, em voltas por segundo
 passo(dt,{on,y,x,diag,giro,braco,alcance,real,base=0,forca=1}){const ate=(a,b,p)=>a+lim(b-a,-p,p);if(!on)y=x=0;
  const noLugar=!diag&&(giro??(Math.abs(x)>.2&&Math.abs(y)<(this.modo===NO_LUGAR?.25:.15))),quer=Math.abs(y)>.02||noLugar,rodando=Math.max(Math.abs(real[0]),Math.abs(real[1]))>.35;this.parado=quer?0:this.parado+dt;
  const m=!on||!quer&&(this.parado>1.5||braco)?EM_X:!quer?this.modo:noLugar?NO_LUGAR:diag?DIAGONAL:CURVA;
  if(m!==this.modo){this.troca+=dt;y=x=0;if(Math.abs(this.anda)<.02&&!rodando||!on&&this.troca>.8){this.modo=m;this.alinhado=false;this.curva=0;this.troca=0}}else this.troca=0;
  if(this.modo<2)this.curva=ate(this.curva,quer&&m===this.modo?-x*35:this.curva,120*dt);
  const d=direcao(this.modo,this.modo===EM_X?(Math.abs(Math.sin(base*R))>.7?20:0):this.curva);let falta=0;this.ang=this.ang.map((a,i)=>{const n=ate(a,d.ang[i],220*dt);falta=Math.max(falta,Math.abs(d.ang[i]-n));return n});if(falta<5)this.alinhado=true;
  const longe=alcance>340,lat=longe?2:3.5,maior=Math.max(...d.lado.map(Math.abs));let q=(this.modo===NO_LUGAR?-x*.5:y)*forca,teto=longe?.45:braco?.6:1;if(this.modo===EM_X||!this.alinhado||m!==this.modo)q=0;
  teto=Math.min(teto,Math.sqrt(lat*d.raio)/(VOLTAS*RODA_M),maior>1?1/maior:1);q=lim(q,-teto,teto);
  this.anda=on?ate(this.anda,q,(Math.abs(q)<Math.abs(this.anda)?2.4:1.3)*(longe?.6:1)*dt):0;this.lado=d.lado.map(l=>l*this.anda)}}
