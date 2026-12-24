// Materiais do circuito e do robô, sombra de contato e rótulos
import*as T from'three';
const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
export const sorteio=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;
// ---------- texturas prontas em arquivo. Cada .webp do chão traz quatro quadros em cinza: inclinação em x, em y, clareza e aspereza.
// O material nasce com uma cor lisa e recebe a textura quando ela chega; se o arquivo falhar, a receita em texturas/gera.js refaz
const N=512,cargas=[],arquivo=async n=>{const r=await fetch(new URL(`./texturas/${n}.webp`,import.meta.url));if(!r.ok)throw Error(n);return createImageBitmap(await r.blob())},folha=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const detalhe=n=>{const D=new Uint8Array(N*N*4);for(let i=0;i<D.length;i+=4){D[i]=D[i+1]=D[i+2]=128;D[i+3]=225}const t=new T.DataTexture(D,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;
 cargas.push(arquivo(n).then(b=>{const c=folha(2*N,2*N),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0);const s=g.getImageData(0,0,2*N,2*N).data,L=2*N;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4,o=(j*L+i)*4;D[k]=s[o];D[k+1]=s[o+N*4];D[k+2]=s[o+N*L*4];D[k+3]=s[o+N*L*4+N*4]}}).catch(async()=>D.set((await import('./texturas/gera.js')).receitas[n]())).then(()=>{t.needsUpdate=true}));return t};
// chão pintado: a cor e a máscara (vermelho asfalto, verde concreto, azul tinta)
const figura=async n=>{const i=new Image;i.src=new URL(`./texturas/${n}.webp`,import.meta.url).href;await i.decode();return i};
export const chaoPintado=()=>[['chao','#8d8578',0],['chao-mascara','#f00',1]].map(([n,cor,k])=>{const c=folha(2,2),g=c.getContext('2d');g.fillStyle=cor;g.fillRect(0,0,2,2);const t=new T.Texture(c);if(!k)t.colorSpace=T.SRGBColorSpace;t.anisotropy=k?4:8;t.needsUpdate=true;cargas.push(figura(n).catch(async()=>(await import('./texturas/chao.js')).pinta()[k]).then(i=>{t.dispose();t.image=i;t.needsUpdate=true}));return t});
let feitas=null;const detalhes=()=>feitas??={asfalto:detalhe('asfalto'),areia:detalhe('areia'),concreto:detalhe('concreto')};
export const texturasProntas=()=>{detalhes();veios();return Promise.all(cargas)};   // chamar depois de montar o circuito
// ---------- sombra de contato: escurece o chão embaixo do robô, das rodas e dos objetos
export const CONTATO={cR:{value:new T.Vector4(99,99,1,0)},cZ:{value:0},cW:{value:[0,1,2,3].map(()=>new T.Vector3(99,99,0))},cO:{value:[0,1,2,3].map(()=>new T.Vector4(99,99,0,.03))}};
const GLSL_CONTATO=`uniform vec4 cR;uniform float cZ;uniform vec3 cW[4];uniform vec4 cO[4];
float contato(vec3 p){vec2 d=p.xy-cR.xy;d=vec2(dot(d,cR.zw),dot(d,vec2(-cR.w,cR.z)));vec2 q=abs(d)-vec2(.16,.10);float s=length(max(q,0.))+min(max(q.x,q.y),0.),a=1.-.66*(1.-smoothstep(-.09,.17,s))*exp(-abs(cZ-p.z)*6.);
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
let veio=null;const veios=()=>{if(veio)return veio;const c=folha(N,N),g=c.getContext('2d');g.fillStyle='#d8cdb8';g.fillRect(0,0,N,N);const t=veio=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;cargas.push(arquivo('veio').then(b=>g.drawImage(b,0,0)).catch(async()=>(await import('./texturas/gera.js')).veio(c)).then(()=>{t.needsUpdate=true}));return t};
export const madeira=(cor,o={})=>new T.MeshStandardMaterial({color:cor,map:veios(),bumpMap:veios(),bumpScale:1.2,roughness:.74,...o});
// Caixa com o veio acompanhando o lado mais comprido, na escala certa
export function tabua(l,a,h,m,passo=.55){const g=new T.BoxGeometry(l,a,h),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,d=[l,a,h],c=d.indexOf(Math.max(...d)),q=[0,0,0],s=(l*7.3+a*3.1+h)%1;for(let i=0;i<p.count;i++){q[0]=p.getX(i);q[1]=p.getY(i);q[2]=p.getZ(i);const e=[n.getX(i),n.getY(i),n.getZ(i)].findIndex(v=>Math.abs(v)>.5),o=[0,1,2].filter(k=>k!==e),U=o.includes(c)?c:o[0],W=o.find(k=>k!==U);u.setXY(i,q[U]/passo+s,q[W]/passo+s*3)}const k=new T.Mesh(g,m);k.castShadow=k.receiveShadow=true;return k}
// ---------- plásticos, borracha e metal do robô, reconhecidos pela cor de cada peça
export const TIPOS={'33373c':[.94,0],'26282b':[.94,0],'3f4247':[.60,0],'6f747b':[.40,.80],'c4c8cd':[.30,.92],'a9afb6':[.36,.85],'7d838a':[.40,.80],'8a9097':[.38,.82],'1f7a52':[.45,.05],'d2302a':[.28,0],'f1efe9':[.70,0],'2f3237':[.60,0]};
export function pecas(o={}){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:0,...o});m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 tipo;varying vec2 vTipo;varying vec3 vPos;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTipo=tipo;vPos=position;');
  // PETG impresso: camadas finas, que só aparecem de perto
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vTipo;varying vec3 vPos;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vTipo.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vTipo.y;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(vTipo.y<.1&&vTipo.x<.9){float f=vPos.z*1100.,w=fwidth(f);normal=normalize(normal+(viewMatrix*vec4(0.,0.,1.,0.)).xyz*sin(f*6.2832)*.10*(1.-smoothstep(.12,.5,w)));}')};
 m.customProgramCacheKey=()=>'pecas';return m}
