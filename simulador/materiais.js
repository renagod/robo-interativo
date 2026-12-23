// Texturas feitas por código: asfalto, areia, concreto, madeira, rótulos. Nada é baixado.
import*as T from'three';
const s01=t=>t*t*(3-2*t),lim=(v,a,b)=>Math.min(b,Math.max(a,v));
const h2=(i,j,k=0)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1442695041)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export const sorteio=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;
const mod=(a,n)=>((a%n)+n)%n;
// ruído que se repete sem emenda a cada volta (u e v de 0 a 1)
const ruido=(u,v,p,k)=>{const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y),a=s01(x-i),b=s01(y-j),H=(q,w)=>h2(mod(q,p),mod(w,p),k);return(H(i,j)*(1-a)+H(i+1,j)*a)*(1-b)+(H(i,j+1)*(1-a)+H(i+1,j+1)*a)*b};
const soma=(u,v,p,n,k)=>{let r=0,a=.5,t=0;for(let i=0;i<n;i++){r+=a*ruido(u,v,p,k+i);t+=a;a*=.55;p*=2}return r/t};
// Cada textura guarda quatro coisas: inclinação em x e y (relevo), clareza e aspereza
function detalhe(N,forca,f){const A=new Float32Array(N*N),D=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const[h,c,r]=f(i/N,j/N,i,j),k=j*N+i;A[k]=h;D[k*4+2]=lim(c,0,1)*255;D[k*4+3]=lim(r,0,1)*255}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,dx=A[j*N+(i+1)%N]-A[j*N+(i+N-1)%N],dy=A[((j+1)%N)*N+i]-A[((j+N-1)%N)*N+i];D[k*4]=lim(.5+dx*forca,0,1)*255;D[k*4+1]=lim(.5+dy*forca,0,1)*255}
 const t=new T.DataTexture(D,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
// pedrinhas encaixadas: a mais próxima de cada ponto
const brita=(u,v,p,k)=>{const x=u*p,y=v*p,i=Math.floor(x),j=Math.floor(y);let m=9,id=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const q=mod(i+a,p),w=mod(j+b,p),d=(i+a+.15+.7*h2(q,w,k)-x)**2+(j+b+.15+.7*h2(q,w,k+1)-y)**2;if(d<m){m=d;id=h2(q,w,k+2)}}return[Math.sqrt(m),id]};
let feitas=null;
const detalhes=()=>feitas??={
 asfalto:detalhe(512,.62,(u,v,i,j)=>{const[d,id]=brita(u+.004*ruido(u,v,64,11),v+.004*ruido(u,v,64,12),84,3),r=.16+.40*id*id+.08*id,g=ruido(u,v,256,9),l=soma(u,v,4,4,20),t=h2(Math.floor(id*9973),7);const h=d<r?Math.sqrt(1-(d/r)**2)*r*1.5:0;return[h*.8+g*.30+l*.5,(d<r?.37+.30*t*t:.35)+.13*(g-.5)+.14*(l-.5),d<r?.74+.12*id:.92]}),
 areia:detalhe(512,1.5,(u,v,i,j)=>{const a=soma(u,v,6,6,31),o=Math.sin((v*9+a*1.6)*Math.PI*2)*.5+.5,g=h2(i,j,5),[d,id]=brita(u,v,34,40),pd=id>.93&&d<.10+(id-.93)*2.2?Math.sqrt(1-(d/(.10+(id-.93)*2.2))**2):0;return[a*.9+o*.10+g*.09+pd*.55,.40+.22*a+.10*(g-.5)+(pd?.16*(id-.92)*8:0),.93-pd*.15]}),
 concreto:detalhe(512,1.1,(u,v,i,j)=>{const a=soma(u,v,5,6,51),f=ruido(u,v,200,57),[d,id]=brita(u,v,40,60),poro=id>.88&&d<.10?1-d/.10:0;return[a*.55+f*.14-poro*.16,.47+.16*(a-.5)+.07*(f-.5)-poro*.10,.78+.16*a]})};
// ---------- sombra de contato: escurece o chão embaixo do robô, das rodas e dos objetos
export const CONTATO={cR:{value:new T.Vector4(99,99,1,0)},cZ:{value:0},cW:{value:[0,1,2,3].map(()=>new T.Vector3(99,99,0))},cO:{value:[0,1,2,3].map(()=>new T.Vector4(99,99,0,.03))}};
const GLSL_CONTATO=`uniform vec4 cR;uniform float cZ;uniform vec3 cW[4];uniform vec4 cO[4];
float contato(vec3 p){vec2 d=p.xy-cR.xy;d=vec2(dot(d,cR.zw),dot(d,vec2(-cR.w,cR.z)));vec2 q=abs(d)-vec2(.15,.13);float s=length(max(q,0.))+min(max(q.x,q.y),0.),a=1.-.66*(1.-smoothstep(-.09,.17,s))*exp(-abs(cZ-p.z)*6.);
 for(int i=0;i<4;i++){vec3 e=p-cW[i];float h=clamp((-e.z-.05)*9.,0.,1.);a*=1.-.62*(1.-h)*exp(-dot(e.xy,e.xy)/.0030);vec4 o=cO[i];e=p-o.xyz;h=clamp((-e.z-o.w)*7.,0.,1.);a*=1.-.6*(1.-h)*step(-.02,-e.z)*exp(-dot(e.xy,e.xy)/(o.w*o.w*2.2));}return a;}`;
export function contato(rb,obj=[]){const p=rb.raiz.position,q=rb.raiz.quaternion,a=Math.atan2(2*(q.w*q.z+q.x*q.y),1-2*(q.y*q.y+q.z*q.z));CONTATO.cR.value.set(p.x,p.y,Math.cos(a),Math.sin(a));CONTATO.cZ.value=p.z;['fl','fr','rl','rr'].forEach((n,i)=>CONTATO.cW.value[i].setFromMatrixPosition(rb.sus[n].w.matrixWorld));obj.slice(0,4).forEach((o,i)=>CONTATO.cO.value[i].set(o.b.position.x,o.b.position.y,o.b.position.z,o.meia||.035))}
// Material do terreno. tipo: 'mapa' mistura asfalto, concreto e areia pela máscara; 'areia' e 'liso' usam um só
export function terreno({map=null,mascara=null,tipo='mapa',cor='#fff',vertexColors=false,escala=1,relevo=1,...o}={}){
 const m=new T.MeshStandardMaterial({map,color:cor,vertexColors,roughness:1,metalness:0,...o}),D=detalhes();
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,CONTATO,{dA:{value:D.asfalto},dS:{value:D.areia},dC:{value:D.concreto},mk:{value:mascara}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMu;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvMu=(modelMatrix*q).xyz;}');
  const amostra=tipo==='mapa'?`vec3 mq=texture2D(mk,vMapUv).rgb;vec3 pesoT=vec3(mq.r,mq.g,max(0.,1.-mq.r-mq.g));vec4 det=texture2D(dA,vMu.xy*2.3)*pesoT.x+texture2D(dC,vMu.xy*1.25)*pesoT.y+texture2D(dS,vMu.xy*1.05)*pesoT.z;float tinta=mq.b;`
   :tipo==='areia'?`vec4 det=texture2D(dS,vMu.xy*${(1.05*escala).toFixed(3)});float tinta=0.;`:`vec4 det=texture2D(dC,vMu.xy*${(1.6*escala).toFixed(3)});float tinta=0.;`;
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMu;uniform sampler2D dA,dS,dC,mk;'+GLSL_CONTATO)
   .replace('#include <map_fragment>',`#include <map_fragment>\n${amostra}\ndiffuseColor.rgb*=mix(det.b*2.,.72+det.b*.56,tinta*.75);`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(det.a,.62+.2*det.b,tinta*.8);')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec2 g=(det.rg*2.-1.)*${relevo.toFixed(2)}*mix(1.,.6,tinta);normal=normalize(normal-g.x*(viewMatrix*vec4(1.,0.,0.,0.)).xyz-g.y*(viewMatrix*vec4(0.,1.,0.,0.)).xyz);}`)
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float ct=contato(vMu);reflectedLight.indirectDiffuse*=ct;reflectedLight.indirectSpecular*=ct;reflectedLight.directDiffuse*=mix(1.,ct,.35);}')};
 m.customProgramCacheKey=()=>'terreno'+tipo+escala+relevo;return m}
// ---------- madeira, rótulos e outros desenhos em canvas
export const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t};
let veio=null;const veios=()=>veio??=(()=>{const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N,o=soma(u*.999,v,2,3,71),fio=ruido(u,v*1,4,75)*0,a=v*13+o*1.15,anel=Math.abs(((a%1)+1)%1-.5)*2,fino=h2(j,Math.floor(i/90+h2(j,3)*9),77)*.5+ruido(u,mod(v*8,1),32,79)*.5,k=(j*N+i)*4,L=lim(.70+.20*anel+.16*(fino-.5)+fio,0,1);d[k]=255*L;d[k+1]=250*L**1.12;d[k+2]=240*L**1.3;d[k+3]=255}
 g.putImageData(im,0,0);const al=sorteio(5);for(let i=0;i<5;i++){const x=al()*N,y=al()*N,r=5+al()*8;for(let k=4;k>0;k--){g.fillStyle=`rgba(70,38,18,${.16})`;g.beginPath();g.ellipse(x,y,r*k/2.2,r*k/4,0,0,7);g.fill()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t})();
export const madeira=(cor,o={})=>new T.MeshStandardMaterial({color:cor,map:veios(),bumpMap:veios(),bumpScale:1.2,roughness:.74,...o});
// Caixa com o veio acompanhando o lado mais comprido, na escala certa
export function tabua(l,a,h,m,passo=.55){const g=new T.BoxGeometry(l,a,h),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,d=[l,a,h],c=d.indexOf(Math.max(...d)),q=[0,0,0],s=(l*7.3+a*3.1+h)%1;for(let i=0;i<p.count;i++){q[0]=p.getX(i);q[1]=p.getY(i);q[2]=p.getZ(i);const e=[n.getX(i),n.getY(i),n.getZ(i)].findIndex(v=>Math.abs(v)>.5),o=[0,1,2].filter(k=>k!==e),U=o.includes(c)?c:o[0],W=o.find(k=>k!==U);u.setXY(i,q[U]/passo+s,q[W]/passo+s*3)}const k=new T.Mesh(g,m);k.castShadow=k.receiveShadow=true;return k}
// ---------- plásticos, borracha e metal do robô, reconhecidos pela cor de cada peça
export const TIPOS={'33373c':[.94,0],'c4c8cd':[.30,.92],'a9afb6':[.36,.85],'7d838a':[.40,.80],'8a9097':[.38,.82],'1f7a52':[.45,.05],'d2302a':[.28,0],'f1efe9':[.70,0],'2f3237':[.60,0]};
export function pecas(o={}){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:0,...o});m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 tipo;varying vec2 vTipo;varying vec3 vPos;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTipo=tipo;vPos=position;');
  // PETG impresso: camadas finas, que só aparecem de perto
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vTipo;varying vec3 vPos;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vTipo.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vTipo.y;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(vTipo.y<.1&&vTipo.x<.9){float f=vPos.z*1100.,w=fwidth(f);normal=normalize(normal+(viewMatrix*vec4(0.,0.,1.,0.)).xyz*sin(f*6.2832)*.10*(1.-smoothstep(.12,.5,w)));}')};
 m.customProgramCacheKey=()=>'pecas';return m}
