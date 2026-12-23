// Regras do braço: as mesmas do programa do ESP32 (controle.h) e do app. Medidas em mm, ângulos em graus.
export const R=Math.PI/180, lim=(v,a,b)=>Math.min(b,Math.max(a,v));
export const L1=165,L2=106,OMBRO=253,N=['base','ombro','cotovelo','punho','giro','garra'];
export const LIM={base:[-135,135],ombro:[0,180],cotovelo:[-120,0],punho:[-90,60],giro:[-90,90],garra:[-8.8,55]};
export const VEL={base:60,ombro:54,cotovelo:72,punho:100,giro:110,garra:55};
export const DOBRADO=[180,-112,-74], INCLINADO=[140,-112,-74], ALTO=[78,-72,-62];
export const POSES={guardar:[...DOBRADO,0,null],pegar:[6.5,-72.1,20.6,0,50],empe:[2.9,-73,50.1,0,50],alcancar:[60,-70,10,0,50]};
export const CARGAS=[[300,318],[500,243],[750,184]];
export const mao=g=>185.6+52*Math.cos(g*R), abre=g=>104*(Math.sin(g*R)+.15299), fecha=mm=>Math.asin(lim(mm/104-.15299,-1,1))/R;
export const fk=j=>{const a=j.ombro*R,b=a+j.cotovelo*R,c=b+j.punho*R,m=mao(j.garra),ex=L1*Math.cos(a),ez=OMBRO+L1*Math.sin(a),wx=ex+L2*Math.cos(b),wz=ez+L2*Math.sin(b);return{ex,ez,wx,wz,x:wx+m*Math.cos(c),z:wz+m*Math.sin(c),f:c/R,b:b/R}};
const altura=(r,d,meia)=>{const lado=Math.abs(r*Math.sin(d))+meia,frente=Math.abs(r*Math.cos(d))-meia*Math.abs(Math.sin(d)),capo=Math.cos(d)<0?153:138;return r<34?277:r<68?217:r<165?(frente>95&&lado<103?capo:197):r<178?capo:r<292?(lado<138?0:134):0};
// Quanto falta, em mm, para o braço encostar no chão, no robô ou nele mesmo
export const folga=j=>{const g=fk(j),sg=Math.abs(Math.sin(j.giro*R)),cg=Math.abs(Math.cos(j.giro*R)),base=j.base*R;let f=999;
 const ve=(x,z,naMao,meia)=>{f=Math.min(f,z-altura(Math.abs(x),x<0?base+Math.PI:base,meia));if(naMao){const dx=g.ex,dz=g.ez-OMBRO,t=lim((x*dx+(z-OMBRO)*dz)/(dx*dx+dz*dz),0,1);f=Math.min(f,Math.hypot(x-t*dx,z-OMBRO-t*dz)-31)}};
 let s=Math.sin(g.b*R),c=Math.cos(g.b*R);for(let i=0;i<5;i++)for(const k of[-1,1]){const t=40+i*20.5;ve(g.ex+t*c-k*27*s,g.ez+t*s+k*27*c,false,32)}
 s=Math.sin(g.f*R);c=Math.cos(g.f*R);const m=mao(j.garra),ab=30+52*Math.sin(j.garra*R);
 for(let i=0;i<=16;i++){const t=30+(m-30)*i/16;let b,u,w;if(t<62){b=u=27;w=34}else if(t<140){b=18+28*sg;u=Math.max(b,58*cg);w=Math.max(46,60*sg)}else{b=u=13+(ab>13?(ab-13)*sg:0);w=Math.max(14,ab*cg)}
  ve(g.wx+t*c+b*s,g.wz+t*s-b*c,true,w);ve(g.wx+t*c-u*s,g.wz+t*s+u*c,true,w)}return f};
export const alcance=j=>{const g=fk(j);return Math.abs(g.wx+(mao(j.garra)-39)*Math.cos(g.f*R)-g.ex)};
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
 let X=0,Z=4.655*.108,t=4.655;for(const[k,x,z]of[[.196,.08*Math.cos(a),.253+.08*Math.sin(a)],[.187,ex+.05*Math.cos(b),ez+.05*Math.sin(b)],[.123,wx+.03*Math.cos(d),wz+.03*Math.sin(d)],[.274,wx+.128*Math.cos(d),wz+.128*Math.sin(d)],[objeto,wx+s*Math.cos(d),wz+s*Math.sin(d)]]){X+=k*x;Z+=k*z;t+=k}
 const y=-j.base*R;return[[X*Math.cos(y)/t,X*Math.sin(y)/t,Z/t],t]};
