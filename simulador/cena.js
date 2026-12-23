// Desenho do circuito e do robô
import * as T from 'three';
import{GRUPOS,AMORTECEDORES,DADOS}from'./robo.js';
import{chao,chaoLiso,celulas,BURACOS,CASCALHO,ESBURACADO,RAMPA,LOMBADAS,PALETE,PISTA,CERCA,ponto,LARGADA}from'./pista.js';
import{R,mao}from'./regras.js';
T.Object3D.DEFAULT_UP.set(0,0,1);
export const COR={ceu:'#f58a3c',ceu2:'#ffd9a8',areia:'#e7b27a',asfalto:'#4b5057',tinta:'#fbf6ee',piso:'#cfc8bd',laranja:'#f26a1f',escuro:'#23262b',cascalho:'#9b948a'};
const L=12,A=9,PX=190;                                                 // chão desenhado: 12 x 9 m
function pinta(){const c=document.createElement('canvas');c.width=L*PX;c.height=A*PX;const g=c.getContext('2d');g.scale(PX,-PX);g.translate(L/2,-A/2);
 g.fillStyle=COR.areia;g.fillRect(-L/2,-A/2,L,A);
 let s=7;const al=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<2600;i++){g.fillStyle=al()<.5?'#d99f63':'#f0c290';g.globalAlpha=.5;g.beginPath();g.arc((al()-.5)*L,(al()-.5)*A,.008+al()*.022,0,7);g.fill()}g.globalAlpha=1;
 const an=(d)=>{const{ax,ay,raio}=PISTA;g.beginPath();g.roundRect(-ax-d,-ay-d,2*(ax+d),2*(ay+d),raio+d)};
 an(.62);g.fillStyle=COR.tinta;g.fill();an(.55);g.fillStyle=COR.asfalto;g.fill();
 for(let i=0;i<5200;i++){const p=ponto(al());g.fillStyle=al()<.5?'#3f444a':'#5a6067';const d=(al()-.5)*1.08;g.fillRect(p[0]-Math.sin(p[2])*d,p[1]+Math.cos(p[2])*d,.014,.014)}
 an(-.55);g.fillStyle=COR.tinta;g.fill();an(-.62);g.fillStyle=COR.piso;g.fill();
 g.strokeStyle='#bdb5a8';g.lineWidth=.012;for(let x=-2.4;x<=2.4;x+=.6){g.beginPath();g.moveTo(x,-1.3);g.lineTo(x,1.3);g.stroke()}for(let y=-1.2;y<=1.2;y+=.6){g.beginPath();g.moveTo(-2.5,y);g.lineTo(2.5,y);g.stroke()}
 g.strokeStyle=COR.tinta;g.lineWidth=.035;g.setLineDash([.22,.2]);an(0);g.stroke();g.setLineDash([]);
 // largada quadriculada
 for(let i=0;i<11;i++)for(let j=0;j<3;j++){g.fillStyle=(i+j)%2?'#1c1e22':COR.tinta;g.fillRect(LARGADA[0]+.3+j*.1,-2.55+i*.1,.1,.1)}
 const esc=(t,x,y,h,cor,a=0)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(1,-1);g.fillStyle=cor;g.font=`700 ${h}px Saira, system-ui, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,0);g.restore()};
 for(const f of[.16,.40,.52,.76,.93]){const p=ponto(f);g.save();g.translate(p[0],p[1]);g.rotate(p[2]);g.fillStyle=COR.laranja;g.beginPath();g.moveTo(.16,0);g.lineTo(-.06,.17);g.lineTo(-.06,.06);g.lineTo(-.24,.06);g.lineTo(-.24,-.06);g.lineTo(-.06,-.06);g.lineTo(-.06,-.17);g.fill();g.restore()}
 g.fillStyle=COR.laranja;g.beginPath();g.roundRect(PALETE.x-PALETE.mx-.12,PALETE.y-PALETE.my-.12,2*PALETE.mx+.24,2*PALETE.my+.24,.08);g.fill();esc('ENTREGA',0,PALETE.y-PALETE.my-.24,.17,COR.escuro);esc('OBJETOS',0,-.98,.15,'#8d857a');
 for(const[bx,by,r]of BURACOS)for(const[k,cor]of[[1.03,'#6d5a48'],[.86,'#8b6b4a'],[.55,'#7a5c3e']]){g.fillStyle=cor;g.beginPath();for(let i=0;i<48;i++){const t=i/48*Math.PI*2,q=r*k/(1+.16*Math.sin(t*3+bx*9));g.lineTo(bx+q*Math.cos(t),by+q*Math.sin(t))}g.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const uv=(x,y)=>[(x+L/2)/L,(y+A/2)/A];
function placa(x0,x1,y0,y1,passo,f,tex,cor){const nx=Math.round((x1-x0)/passo),ny=Math.round((y1-y0)/passo),P=[],U=[],C=[],I=[],c=new T.Color();for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,y=y0+(y1-y0)*j/ny,z=f(x,y);P.push(x,y,z);U.push(...uv(x,y));c.set(cor?cor(x,y,z):'#fff');C.push(c.r,c.g,c.b)}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return new T.Mesh(g,new T.MeshLambertMaterial({map:tex,vertexColors:true}))}
const caixa=(x,y,z,l,a,h,cor)=>{const m=new T.Mesh(new T.BoxGeometry(l,a,h),new T.MeshLambertMaterial({color:cor}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m};
export function circuito(){const g=new T.Group(),tex=pinta(),liso=new T.MeshLambertMaterial({map:tex});
 // chão plano, com recortes onde há buracos e cascalho
 const cortes=[CASCALHO,ESBURACADO],s=new T.Shape([[-L/2,-A/2],[L/2,-A/2],[L/2,A/2],[-L/2,A/2]].map(p=>new T.Vector2(...p)));for(const[a,b,c,d]of cortes)s.holes.push(new T.Path([[a,c],[a,d],[b,d],[b,c]].map(p=>new T.Vector2(...p))));
 const gs=new T.ShapeGeometry(s),p=gs.attributes.position,u=[];for(let i=0;i<p.count;i++)u.push(...uv(p.getX(i),p.getY(i)));gs.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.add(new T.Mesh(gs,liso));
 g.add(placa(ESBURACADO[0],ESBURACADO[1],ESBURACADO[2],ESBURACADO[3],.022,chaoLiso,tex));
 g.add(placa(CASCALHO[0],CASCALHO[1],CASCALHO[2],CASCALHO[3],.03,chaoLiso,null,()=>'#8f887d'));
 const pd=celulas(),ped=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({flatShading:true}),pd.length),m=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();pd.forEach((o,i)=>{q.setFromEuler(new T.Euler(o.x*37,o.y*41,i));m.compose(new T.Vector3(o.x,o.y,o.z),q,new T.Vector3(o.r,o.r,o.r));ped.setMatrixAt(i,m);ped.setColorAt(i,c.set(['#a39c91','#8b847a','#b8b0a3','#7a746b'][i%4]))});ped.castShadow=ped.receiveShadow=true;g.add(ped);
 for(const l of LOMBADAS)g.add(placa(2.65,3.75,l-.13,l+.13,.02,(x,y)=>chao(x,y)+.001,null,x=>Math.floor((x+9)/.16)%2?'#f2c230':'#2b2e33'));
 const ra=placa(RAMPA.x-RAMPA.meia,RAMPA.x+RAMPA.meia,-RAMPA.fim,RAMPA.fim,.05,(x,y)=>chao(lim(x,RAMPA.x-RAMPA.meia+.004,RAMPA.x+RAMPA.meia-.004),lim(y,-RAMPA.fim+.004,RAMPA.fim-.004))+.001,null,(x,y)=>Math.floor((y+9)/.14)%2?'#c9824a':'#d8935a');g.add(ra);
 for(const k of[-1,1]){const x=RAMPA.x+k*(RAMPA.meia-.01),v=[[-RAMPA.fim,0],[RAMPA.fim,0],[RAMPA.topo,RAMPA.alto],[-RAMPA.topo,RAMPA.alto]],e=new T.ExtrudeGeometry(new T.Shape(v.map(p=>new T.Vector2(...p))),{depth:.03,bevelEnabled:false});const w=new T.Mesh(e,new T.MeshLambertMaterial({color:'#8a4f22'}));w.rotation.set(Math.PI/2,Math.PI/2,0,'YXZ');w.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0)));w.position.x=x-.015;w.castShadow=true;g.add(w)}
 // palete de entrega
 for(let i=0;i<5;i++)g.add(caixa(PALETE.x,PALETE.y-PALETE.my+.04+i*.08,PALETE.alto-.008,PALETE.mx*2,.068,.016,'#c98d55'));for(const x of[-.38,0,.38])g.add(caixa(PALETE.x+x,PALETE.y,.022,.07,PALETE.my*2,.044,'#a56c3a'));
 // cerca de pneus e tábuas, morros e portal
 const[cx,cy]=CERCA;for(const k of[-1,1]){g.add(caixa(0,k*(cy+.24),.13,2*cx+.7,.05,.12,COR.tinta),caixa(0,k*(cy+.24),.27,2*cx+.7,.05,.06,COR.laranja),caixa(k*(cx+.24),0,.13,.05,2*cy+.7,.12,COR.tinta),caixa(k*(cx+.24),0,.27,.05,2*cy+.7,.06,COR.laranja))}
 const pn=new T.InstancedMesh(new T.TorusGeometry(.085,.042,8,16),new T.MeshLambertMaterial({color:'#2b2e33'}),200);let n=0;const poe=(x,y)=>{for(let k=0;k<2&&n<200;k++){m.makeTranslation(x+(k%2)*.012,y,.042+k*.082);pn.setMatrixAt(n++,m)}};for(let x=-cx;x<=cx+.01;x+=.40)for(const k of[-1,1])poe(x,k*(cy+.13));for(let y=-cy+.3;y<cy-.2;y+=.40)for(const k of[-1,1])poe(k*(cx+.13),y);pn.count=n;pn.castShadow=true;g.add(pn);
 const X=LARGADA[0]+.45;for(const y of[-2.68,-1.32]){g.add(caixa(X,y,.42,.06,.06,.84,COR.escuro))}g.add(caixa(X,-2,.86,.06,1.46,.2,COR.laranja));
 const lt=document.createElement('canvas');lt.width=1024;lt.height=140;const lg=lt.getContext('2d');lg.fillStyle=COR.laranja;lg.fillRect(0,0,1024,140);lg.fillStyle='#fff';lg.font='700 96px Saira, system-ui, sans-serif';lg.textAlign='center';lg.textBaseline='middle';lg.fillText('LARGADA',512,76);const tx=new T.CanvasTexture(lt);tx.colorSpace=T.SRGBColorSpace;for(const k of[-1,1]){const f=new T.Mesh(new T.PlaneGeometry(1.4,.19),new T.MeshBasicMaterial({map:tx}));f.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,-k,0).negate().multiplyScalar(-1),new T.Vector3(0,0,1),new T.Vector3(-k,0,0)));f.position.set(X-k*.032,-2,.86);g.add(f)}
 for(const[x,y,r,h,co]of[[-9,9,3.4,2.2,'#d9874a'],[-3,11,4.2,3,'#e09a5c'],[4,10.5,3.6,2.3,'#cf7a3e'],[10,7,3.6,2.8,'#dd8f51'],[11,-3,3.2,2,'#cf7a3e'],[-11,0,3.8,2.7,'#d9874a'],[-8,-9,3.4,2,'#e09a5c'],[1,-11,4.4,2.5,'#d9874a'],[8.5,-9,3,1.9,'#cf7a3e']]){const c=new T.Mesh(new T.ConeGeometry(r,h,7,1),new T.MeshLambertMaterial({color:co,flatShading:true}));c.rotation.x=Math.PI/2;c.position.set(x,y,h/2-.05);g.add(c)}
 const fora=new T.Mesh(new T.RingGeometry(4,40,32),new T.MeshLambertMaterial({color:'#e2aa70'}));fora.position.z=-.012;g.add(fora);
 g.traverse(o=>{if(o.isMesh)o.receiveShadow=true});return g}
const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
export async function robo(){const z=Uint8Array.from(atob(DADOS),c=>c.charCodeAt(0)),b=await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.08}),geo={};
 for(const[n,d]of Object.entries(GRUPOS)){const g=new T.BufferGeometry(),k=d.esc,s=d.n,p=new T.BufferAttribute(new Float32Array(s*3),3),q=new Uint16Array(b,d.o,s*4);for(let i=0;i<s;i++)p.setXYZ(i,q[i*4]/65535*k+d.min[0],q[i*4+1]/65535*k+d.min[1],q[i*4+2]/65535*k+d.min[2]);g.setAttribute('position',p);
  const nn=new T.InterleavedBuffer(new Int8Array(b,d.o+s*8,s*4),4);g.setAttribute('normal',new T.InterleavedBufferAttribute(nn,3,0,true));const cc=new Uint8Array(b,d.o+s*12,s*4),cf=new Float32Array(s*3),c=new T.Color();for(let i=0;i<s;i++){c.setRGB(cc[i*4]/255,cc[i*4+1]/255,cc[i*4+2]/255,T.SRGBColorSpace);cf.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new T.BufferAttribute(cf,3));g.setIndex(new T.BufferAttribute(new Uint16Array(b,d.o+s*16,d.i),1));geo[n]=g}
 const M=n=>{const m=new T.Mesh(geo[n],mt);m.castShadow=m.receiveShadow=true;return m},G=(...f)=>{const g=new T.Group();f.length&&g.add(...f);return g};
 const o={},raiz=o.raiz=G(M('chassi'));
 o.torre=G(M('torre'));o.braco=G(M('braco'));o.braco.position.z=.253;o.ante=G(M('ante'));o.ante.position.x=.165;o.punho=G(M('punho'));o.punho.position.x=.106;o.mao=G(M('mao'));
 o.bielaR=G(M('bielaR'));o.bielaR.position.set(.110,.018,0);o.bielaL=G(M('bielaL'));o.bielaL.position.set(.110,-.018,0);o.apoioR=G(M('apoioR'));o.apoioR.position.set(.106,.040,0);o.apoioL=G(M('apoioL'));o.apoioL.position.set(.106,-.040,0);o.dedoR=G(M('dedoR'));o.dedoL=G(M('dedoL'));o.pega=G();
 o.mao.add(o.bielaR,o.bielaL,o.apoioR,o.apoioL,o.dedoR,o.dedoL,o.pega);o.punho.add(o.mao);o.ante.add(o.punho);o.braco.add(o.ante);o.torre.add(o.braco);raiz.add(o.torre);
 // molas desenhadas aqui, para encolherem de verdade
 const mola=(()=>{class H extends T.Curve{getPoint(t,v=new T.Vector3()){const a=t*Math.PI*2*7;return v.set(Math.cos(a)*.0078,Math.sin(a)*.0078,t)}}const g=new T.TubeGeometry(new H,90,.0011,5);return g})(),mm=new T.MeshStandardMaterial({color:COR.laranja,roughness:.5});
 o.sus={};for(const[n,X,Y]of[['fl',.145,.171],['fr',.145,-.171],['rl',-.145,.171],['rr',-.145,-.171]]){const s=G(M('sus_'+n)),f=Math.sign(X);s.position.set(f*.040,0,.080);const w=G(M(Y>0?'rodaE':'rodaD'));w.position.set(X-f*.040,Y,.065-.080);s.add(w);const am=G(M('am_'+n)),ha=G(M('ha_'+n)),ml=new T.Mesh(mola,mm);ml.castShadow=true;am.add(ml);raiz.add(s,am,ha);const a=AMORTECEDORES[n];o.sus[n]={s,w,am,ha,ml,f,topo:new T.Vector3(...a.topo),pino:new T.Vector3(...a.baixo).sub(s.position)}}
 const v=new T.Vector3,d=new T.Vector3,x=new T.Vector3,y=new T.Vector3(0,1,0),mx=new T.Matrix4;
 o.pose=(c,j)=>{const p=c.origem();raiz.position.set(...p);raiz.quaternion.set(...c.q);
  for(const w of c.rodas){const s=o.sus[w.n],an=-s.f*Math.asin(lim((w.u)/.105,-.3,.3));s.s.rotation.y=an;s.w.rotation.y=w.ang-an;v.copy(s.pino).applyAxisAngle(y,an).add(s.s.position);d.copy(s.topo).sub(v);const L=d.length();d.normalize();x.crossVectors(y,d);mx.makeBasis(x,y,d);s.am.quaternion.setFromRotationMatrix(mx);s.ha.quaternion.copy(s.am.quaternion);s.am.position.copy(s.topo);s.ha.position.copy(v);s.ml.position.z=-(L-.016);s.ml.scale.z=L-.034}
  braço(j)};
 const braço=j=>{o.torre.rotation.z=-j.base*R;o.braco.rotation.y=-j.ombro*R;o.ante.rotation.y=-j.cotovelo*R;o.punho.rotation.y=-j.punho*R;o.mao.rotation.x=j.giro*R;const t=j.garra*R,c=.052*Math.cos(t),s=.052*Math.sin(t);o.bielaR.rotation.z=o.apoioR.rotation.z=t;o.bielaL.rotation.z=o.apoioL.rotation.z=-t;o.dedoR.position.set(.110+c,.018+s,0);o.dedoL.position.set(.110+c,-.018-s,0);o.pega.position.x=mao(j.garra)/1000-.039};
 return o}
