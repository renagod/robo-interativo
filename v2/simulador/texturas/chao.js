// Receita do chão do circuito. O jogo usa chao.webp e chao-mascara.webp, já prontos nesta pasta;
// este programa só roda se um deles não abrir, ou para refazer os arquivos quando a pista mudar.
import{BURACOS,RAMPA,PALETE,PISTA,CERCA,POSTES,ponto,LARGADA}from'../pista.js';
const L=12,A=9,PX=190,MK=95,COR={areia:'#c9a172',asfalto:'#6a6b6d',tinta:'#ece8dd',piso:'#b9b2a5'};                 // 12 x 9 m; a máscara tem metade da resolução
const sorteio=(s=7)=>()=>(s=(s*16807)%2147483647)/2147483647;
// Pinta o chão em duas camadas: a cor e a máscara (vermelho asfalto, verde concreto, azul tinta)
export function pinta(){const par=q=>{const c=document.createElement('canvas');c.width=L*q;c.height=A*q;const g=c.getContext('2d');g.scale(q,-q);g.translate(L/2,-A/2);return[c,g]},[c,g]=par(PX),[ck,k]=par(MK),al=sorteio(7),dois=f=>{f(g);f(k)},cor=(a,b)=>{g.fillStyle=g.strokeStyle=a;k.fillStyle=k.strokeStyle=b};
 const ASF='#f00',CON='#0f0',ARE='#000',T_ASF='#f0f',T_CON='#0ff',{ax,ay,raio}=PISTA,an=d=>dois(q=>{q.beginPath();q.roundRect(-ax-d,-ay-d,2*(ax+d),2*(ay+d),raio+d)}),enche=()=>dois(q=>q.fill());
 const mancha=(x,y,r,rgb,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
 cor(COR.areia,ARE);dois(q=>q.fillRect(-L/2,-A/2,L,A));for(let i=0;i<150;i++)mancha((al()-.5)*L,(al()-.5)*A,.3+al()*.9,al()<.5?'120,86,52':'236,208,164',.10+al()*.10);
 // asfalto com beira gasta, remendos, manchas de óleo e rachaduras
 cor('#8d7a62',ARE);an(.68);enche();cor(COR.asfalto,ASF);an(.60);enche();
 g.save();an(.60);g.clip();for(let i=0;i<90;i++){const p=ponto(al()),d=(al()-.5)*1.1;mancha(p[0]-Math.sin(p[2])*d,p[1]+Math.cos(p[2])*d,.10+al()*.4,al()<.6?'22,23,26':'150,146,138',.10+al()*.12)}
 for(const s of[.115,.31,.57,.83]){const p=ponto(s);g.save();g.translate(p[0],p[1]);g.rotate(p[2]);g.fillStyle='rgba(38,40,43,.55)';g.fillRect(-.2,-.38,.42,.34);g.strokeStyle='rgba(20,20,22,.7)';g.lineWidth=.012;g.strokeRect(-.2,-.38,.42,.34);g.restore()}
 g.strokeStyle='rgba(18,18,20,.75)';g.lineCap='round';for(let i=0;i<26;i++){let[x,y,a]=ponto(al());a+=(al()-.5)*3;const d=(al()-.5)*.8;x-=Math.sin(a)*d;y+=Math.cos(a)*d;g.lineWidth=.004+al()*.005;g.beginPath();g.moveTo(x,y);for(let j=0;j<16;j++){a+=(al()-.5)*1.1;x+=Math.cos(a)*.035;y+=Math.sin(a)*.035;g.lineTo(x,y)}g.stroke()}g.restore();
 // concreto do centro, em placas de tons um pouco diferentes
 cor(COR.piso,CON);an(-.60);enche();g.save();an(-.60);g.clip();for(let x=-2.7;x<2.7;x+=.6)for(let y=-1.5;y<1.5;y+=.6){g.fillStyle=al()<.5?`rgba(60,56,50,${al()*.11})`:`rgba(255,250,240,${al()*.13})`;g.fillRect(x,y,.6,.6)}for(let i=0;i<46;i++)mancha((al()-.5)*5,(al()-.5)*2.8,.08+al()*.45,al()<.7?'70,62,52':'240,236,226',.07+al()*.10);
 g.strokeStyle='rgba(62,57,50,.85)';g.lineWidth=.011;for(let x=-2.7;x<=2.7;x+=.6){g.beginPath();g.moveTo(x,-1.5);g.lineTo(x,1.5);g.stroke()}for(let y=-1.5;y<=1.5;y+=.6){g.beginPath();g.moveTo(-2.7,y);g.lineTo(2.7,y);g.stroke()}g.strokeStyle='rgba(235,230,220,.35)';g.lineWidth=.005;for(let x=-2.7;x<=2.7;x+=.6){g.beginPath();g.moveTo(x+.009,-1.5);g.lineTo(x+.009,1.5);g.stroke()}g.restore();
 // faixas pintadas
 dois(q=>q.lineWidth=.055);cor(COR.tinta,T_ASF);an(.565);dois(q=>q.stroke());an(-.565);dois(q=>q.stroke());
 dois(q=>{q.lineWidth=.035;q.setLineDash([.22,.2])});cor('#e3b341',T_ASF);an(0);dois(q=>{q.stroke();q.setLineDash([])});
 for(let i=0;i<11;i++)for(let j=0;j<3;j++){cor((i+j)%2?'#1e2023':COR.tinta,T_ASF);dois(q=>q.fillRect(LARGADA[0]+.3+j*.1,-2.55+i*.1,.1,.1))}
 const esc=(t,x,y,h,a,b)=>{cor(a,b);dois(q=>{q.save();q.translate(x,y);q.scale(1,-1);q.font=`700 ${h}px Saira, system-ui, sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(t,0,0);q.restore()})};
 for(const f of[.16,.40,.52,.76,.93]){const p=ponto(f);cor(COR.tinta,T_ASF);dois(q=>{q.save();q.translate(p[0],p[1]);q.rotate(p[2]);q.beginPath();q.moveTo(.16,0);q.lineTo(-.06,.15);q.lineTo(-.06,.045);q.lineTo(-.24,.045);q.lineTo(-.24,-.045);q.lineTo(-.06,-.045);q.lineTo(-.06,-.15);q.fill();q.restore()})}
 cor('#e0a51c',T_CON);dois(q=>{q.lineWidth=.05;q.beginPath();q.roundRect(PALETE.x-PALETE.mx-.11,PALETE.y-PALETE.my-.11,2*PALETE.mx+.22,2*PALETE.my+.22,.05);q.stroke()});esc('ENTREGA',0,PALETE.y-PALETE.my-.26,.17,'#33343a',T_CON);esc('OBJETOS',0,-.98,.15,'#6e675d',T_CON);
 // tinta gasta: lascas que deixam aparecer o asfalto
 for(let i=0;i<5200;i++){const p=ponto(al()),d=[.565,-.565,0][i%3]+(al()-.5)*.07,x=p[0]-Math.sin(p[2])*d,y=p[1]+Math.cos(p[2])*d,r=.002+al()**3*.007;g.fillStyle=`rgba(92,93,95,${.25+al()*.4})`;g.beginPath();g.ellipse(x,y,r*1.5,r,al()*3,0,7);g.fill()}
 // beira de areia que o vento levou para a pista
 for(let i=0;i<420;i++){const p=ponto(al()),d=-(.60+al()*.12);mancha(p[0]-Math.sin(p[2])*d,p[1]+Math.cos(p[2])*d,.05+al()*.13,'196,160,112',.30)}
 // buracos: terra e a borda quebrada do asfalto
 for(const[bx,by,r]of BURACOS){const roda=(q,f,j)=>{q.beginPath();for(let i=0;i<64;i++){const t=i/64*Math.PI*2,s=r*f/(1+.16*Math.sin(t*3+bx*9))*(1+j*Math.sin(i*7.3)*.5);q.lineTo(bx+s*Math.cos(t),by+s*Math.sin(t))}q.fill()};cor('#2f2e2d',ASF);dois(q=>roda(q,1.05,.05));cor('#7d6348',ARE);dois(q=>roda(q,.90,.06));g.fillStyle='rgba(60,42,28,.45)';roda(g,.58,.04)}
 // sombra suave do que está parado: pneus, portal, palete e rampa
 const [cx,cy]=CERCA;g.save();g.filter='blur(9px)';g.strokeStyle='rgba(20,14,8,.5)';g.lineWidth=.26;g.strokeRect(-cx-.13,-cy-.13,2*cx+.26,2*cy+.26);g.fillStyle='rgba(20,16,12,.55)';g.fillRect(PALETE.x-PALETE.mx,PALETE.y-PALETE.my,2*PALETE.mx,2*PALETE.my);g.fillStyle='rgba(14,12,10,.6)';g.fillRect(RAMPA.x-RAMPA.meia-.02,-RAMPA.fim+.1,2*RAMPA.meia+.04,2*RAMPA.fim-.2);for(const[x,y]of POSTES)g.fillRect(x-.05,y-.05,.1,.1);g.restore();
 return[c,ck]}
