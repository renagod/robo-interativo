// O circuito: medidas em metros, X para a direita, Y para cima no mapa, Z para o alto.
export const PISTA={ax:3.2,ay:2,raio:1.1,meia:.55}, CERCA=[4.75,3.35];
export const CASCALHO=[-.45,1.35,-2.55,-1.45], ESBURACADO=[-1.75,1.75,1.45,2.55];
export const BURACOS=[[1.42,1.80,.17,.030],[1.02,2.22,.19,.034],[.55,1.84,.16,.028],[.10,2.20,.18,.034],[-.42,1.82,.20,.032],[-.92,2.22,.17,.030],[-1.38,1.86,.16,.028]];
export const LOMBADAS=[-.42,.42];                                   // em x = 3,2
export const RAMPA={x:-3.2,meia:.52,topo:.34,fim:.98,alto:.15};        // ponte do lado esquerdo
export const PALETE={x:0,y:.62,mx:.42,my:.2,alto:.06};
const h2=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const s01=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const ruido=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=s01(x-i),v=s01(y-j);return(h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v};
const dentro=([a,b,c,d],x,y)=>x>a&&x<b&&y>c&&y<d;
// Pedras do cascalho: uma por célula, sempre no mesmo lugar, para a física e o desenho concordarem
const CEL=.085;
export const pedra=(i,j)=>{const x=(i+.2+.6*h2(i,j))*CEL,y=(j+.2+.6*h2(j+91,i))*CEL,r=.018+.022*h2(i+7,j+3);return dentro(CASCALHO,x-.03,y-.03)&&dentro(CASCALHO,x+.03,y+.03)?{x,y,r,z:-r*.45+.004}:null};
export const celulas=()=>{const o=[];for(let i=Math.floor(CASCALHO[0]/CEL);i<=CASCALHO[1]/CEL;i++)for(let j=Math.floor(CASCALHO[2]/CEL);j<=CASCALHO[3]/CEL;j++){const p=pedra(i,j);if(p)o.push(p)}return o};
export const chaoLiso=(x,y)=>{                                         // sem as pedras soltas
 if(dentro(CASCALHO,x,y)){const b=Math.min(x-CASCALHO[0],CASCALHO[1]-x,y-CASCALHO[2],CASCALHO[3]-y);return s01(b/.12)*(.009*ruido(x*9,y*9)+.005*ruido(x*31,y*31))}
 if(dentro(ESBURACADO,x,y)){let z=0;for(const[bx,by,r,p]of BURACOS){const d=Math.hypot(x-bx,y-by)*(1+.16*Math.sin(Math.atan2(y-by,x-bx)*3+bx*9));if(d<r)z=Math.min(z,-p*s01((r-d)/.055))}return z}
 return 0};
export const chao=(x,y)=>{let z=chaoLiso(x,y);
 if(dentro(CASCALHO,x,y)){const i=Math.floor(x/CEL),j=Math.floor(y/CEL);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const p=pedra(i+a,j+b);if(p){const d=(x-p.x)**2+(y-p.y)**2;if(d<p.r*p.r)z=Math.max(z,p.z+Math.sqrt(p.r*p.r-d))}}return z}
 if(Math.abs(x-3.2)<.55)for(const l of LOMBADAS){const d=Math.abs(y-l);if(d<.13)z=Math.max(z,.030*Math.cos(d/.13*Math.PI/2))}
 if(Math.abs(x-RAMPA.x)<RAMPA.meia){const d=Math.abs(y);if(d<RAMPA.fim)z=Math.max(z,RAMPA.alto*Math.min(1,(RAMPA.fim-d)/(RAMPA.fim-RAMPA.topo)))}
 return z};
// Postes do portal de largada: x, y e metade do lado
export const POSTES=[[-.70,-2.68,.03],[-.70,-1.32,.03]];
// Poças no fundo de alguns buracos: a água fica neste nível
export const POCAS=[0,3,5], NIVEL=-.013;
// Distância até a linha do meio da pista: negativa do lado de dentro
export const faixa=(x,y)=>{const a=Math.abs(x)-PISTA.ax+PISTA.raio,b=Math.abs(y)-PISTA.ay+PISTA.raio;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-PISTA.raio};
// Em que tipo de chão está o ponto: decide aderência, som, poeira e marcas de pneu
export const superficie=(x,y)=>{
 if(dentro(CASCALHO,x,y))return'cascalho';
 if(Math.abs(x-RAMPA.x)<RAMPA.meia&&Math.abs(y)<RAMPA.fim)return'madeira';
 if(dentro(ESBURACADO,x,y)){const z=chaoLiso(x,y);if(z<NIVEL-.001&&POCAS.some(i=>Math.hypot(x-BURACOS[i][0],y-BURACOS[i][1])<BURACOS[i][2]*1.25))return'agua';if(z<-.004)return'terra'}
 const d=faixa(x,y);return d>.62?'areia':d<-.62?'piso':'asfalto'};
const ADERE={cascalho:.62,areia:.70,terra:.72,agua:.55,madeira:.82,piso:.88,asfalto:.88};
export const atrito=(x,y)=>ADERE[superficie(x,y)];
export const apoio=(x,y)=>Math.abs(x-PALETE.x)<PALETE.mx&&Math.abs(y-PALETE.y)<PALETE.my?PALETE.alto:chao(x,y);
// Onde o robô está na volta: 0 a 1, no sentido da pista (anti-horário), a partir da largada
const reta=PISTA.ax-PISTA.raio,lado=PISTA.ay-PISTA.raio,arco=PISTA.raio*Math.PI/2,TOTAL=4*reta+4*lado+4*arco,X0=-1.15;
export const ponto=s=>{s=((s%1)+1)%1*TOTAL+(X0+reta);s%=TOTAL;const q=[[2*reta,s=>[-reta+s,-PISTA.ay,0]],[arco,s=>{const a=-Math.PI/2+s/PISTA.raio;return[reta+PISTA.raio*Math.cos(a),-lado+PISTA.raio*Math.sin(a),a+Math.PI/2]}],[2*lado,s=>[PISTA.ax,-lado+s,Math.PI/2]],[arco,s=>{const a=s/PISTA.raio;return[reta+PISTA.raio*Math.cos(a),lado+PISTA.raio*Math.sin(a),a+Math.PI/2]}],[2*reta,s=>[reta-s,PISTA.ay,Math.PI]],[arco,s=>{const a=Math.PI/2+s/PISTA.raio;return[-reta+PISTA.raio*Math.cos(a),lado+PISTA.raio*Math.sin(a),a+Math.PI/2]}],[2*lado,s=>[-PISTA.ax,lado-s,-Math.PI/2]],[arco,s=>{const a=Math.PI+s/PISTA.raio;return[-reta+PISTA.raio*Math.cos(a),-lado+PISTA.raio*Math.sin(a),a+Math.PI/2]}]];
 for(const[L,f]of q){if(s<L)return f(s);s-=L}return q[0][1](0)};
export const progresso=(()=>{const P=Array.from({length:240},(_,i)=>ponto(i/240));return(x,y)=>{let m=9,k=0;P.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<m){m=d;k=i}});return{s:k/240,fora:m}}})();
export const LARGADA=[X0-.10,-PISTA.ay];   // a versão 2 é mais larga: sai um pouco antes do portal
