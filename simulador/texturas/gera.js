// Receita das texturas de asfalto, areia, concreto e madeira. O jogo usa os arquivos .webp prontos desta pasta;
// este programa só roda se um deles não abrir, ou para refazer os arquivos.
const s01=t=>t*t*(3-2*t),lim=(v,a,b)=>Math.min(b,Math.max(a,v));
const h2=(i,j,k=0)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1442695041)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const sorteio=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;
const mod=(a,n)=>((a%n)+n)%n;
// ruído que se repete sem emenda a cada volta (u e v de 0 a 1)
const ruido=(u,v,p,k)=>{const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y),a=s01(x-i),b=s01(y-j),H=(q,w)=>h2(mod(q,p),mod(w,p),k);return(H(i,j)*(1-a)+H(i+1,j)*a)*(1-b)+(H(i,j+1)*(1-a)+H(i+1,j+1)*a)*b};
const soma=(u,v,p,n,k)=>{let r=0,a=.5,t=0;for(let i=0;i<n;i++){r+=a*ruido(u,v,p,k+i);t+=a;a*=.55;p*=2}return r/t};
// Cada textura guarda quatro coisas: inclinação em x e y (relevo), clareza e aspereza
function detalhe(N,forca,f){const A=new Float32Array(N*N),D=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const[h,c,r]=f(i/N,j/N,i,j),k=j*N+i;A[k]=h;D[k*4+2]=lim(c,0,1)*255;D[k*4+3]=lim(r,0,1)*255}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,dx=A[j*N+(i+1)%N]-A[j*N+(i+N-1)%N],dy=A[((j+1)%N)*N+i]-A[((j+N-1)%N)*N+i];D[k*4]=lim(.5+dx*forca,0,1)*255;D[k*4+1]=lim(.5+dy*forca,0,1)*255}
 return D}
// pedrinhas encaixadas: a mais próxima de cada ponto
const brita=(u,v,p,k)=>{const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y);let m=9,id=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=mod(i+a,p),w=mod(j+b,p),d=(i+a+.15+.7*h2(q,w,k)-x)**2+(j+b+.15+.7*h2(q,w,k+1)-y)**2;if(d<m){m=d;id=h2(q,w,k+2)}}return[Math.sqrt(m),id]};
export const receitas={
 asfalto:()=>detalhe(512,.62,(u,v,i,j)=>{const[d,id]=brita(u+.004*ruido(u,v,64,11),v+.004*ruido(u,v,64,12),84,3),r=.16+.40*id*id+.08*id,g=ruido(u,v,256,9),l=soma(u,v,4,4,20),t=h2(Math.floor(id*9973),7);const h=d<r?Math.sqrt(1-(d/r)**2)*r*1.5:0;return[h*.8+g*.30+l*.5,(d<r?.37+.30*t*t:.35)+.13*(g-.5)+.14*(l-.5),d<r?.74+.12*id:.92]}),
 areia:()=>detalhe(512,1.5,(u,v,i,j)=>{const a=soma(u,v,6,6,31),o=Math.sin((v*9+a*1.6)*Math.PI*2)*.5+.5,g=h2(i,j,5),[d,id]=brita(u,v,34,40),pd=id>.93&&d<.10+(id-.93)*2.2?Math.sqrt(1-(d/(.10+(id-.93)*2.2))**2):0;return[a*.9+o*.10+g*.09+pd*.55,.40+.22*a+.10*(g-.5)+(pd?.16*(id-.92)*8:0),.93-pd*.15]}),
 concreto:()=>detalhe(512,1.1,(u,v,i,j)=>{const a=soma(u,v,5,6,51),f=ruido(u,v,200,57),[d,id]=brita(u,v,40,60),poro=id>.88&&d<.10?1-d/.10:0;return[a*.55+f*.14-poro*.16,.47+.16*(a-.5)+.07*(f-.5)-poro*.10,.78+.16*a]})};
export const veio=c=>{const N=512,g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N,o=soma(u*.999,v,2,3,71),fio=ruido(u,v*1,4,75)*0,a=v*13+o*1.15,anel=Math.abs(((a%1)+1)%1-.5)*2,fino=h2(j,Math.floor(i/90+h2(j,3)*9),77)*.5+ruido(u,mod(v*8,1),32,79)*.5,k=(j*N+i)*4,L=lim(.70+.20*anel+.16*(fino-.5)+fio,0,1);d[k]=255*L;d[k+1]=250*L**1.12;d[k+2]=240*L**1.3;d[k+3]=255}
 g.putImageData(im,0,0);const al=sorteio(5);for(let i=0;i<5;i++){const x=al()*N,y=al()*N,r=5+al()*8;for(let k=4;k>0;k--){g.fillStyle=`rgba(70,38,18,${.16})`;g.beginPath();g.ellipse(x,y,r*k/2.2,r*k/4,0,0,7);g.fill()}}};
