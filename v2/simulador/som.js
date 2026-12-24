// Som feito na hora pelo navegador: motores, servos, chão, batidas e avisos. Nenhum arquivo de áudio.
const CHAO={asfalto:[520,.5,.10],piso:[700,.5,.09],madeira:[230,1.1,.30],areia:[360,.4,.16],terra:[300,.5,.22],cascalho:[1500,.4,.34],agua:[900,.5,.34]},CORPO={cone:[420,2.2],bola:[190,1.6],cil:[1500,5],cx:[330,1.8],chao:[260,1.2],madeira:[240,2],pneu:[120,1.2],robo:[620,2]};
export function som(){let a=null,ligado=true,saida,ruido,no={},ult=0;try{ligado=localStorage.getItem('braco.som')!=='0'}catch{}
 const osc=(t,f,d)=>{const o=a.createOscillator();o.type=t;o.frequency.value=f;o.connect(d);o.start();return o},ganho=(v,d)=>{const g=a.createGain();g.gain.value=v;g.connect(d);return g},filtro=(t,f,q,d)=>{const b=a.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.connect(d);return b};
 function monta(){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;a=new A;const c=a.createDynamicsCompressor();c.connect(a.destination);saida=ganho(0,c);
  ruido=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=ruido.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=b*.86+w*.14;d[i]=w*.35+b*1.4}
  const graos=a.createBuffer(1,a.sampleRate*3,a.sampleRate),e=graos.getChannelData(0);for(let k=0;k<420;k++){const i=Math.floor(Math.random()*(e.length-900)),f=.2+Math.random()**3*.8,l=60+Math.random()*500;for(let j=0;j<l;j++)e[i+j]+=(Math.random()*2-1)*f*Math.exp(-j/l*5)}
  const laco=(b,d)=>{const s=a.createBufferSource();s.buffer=b;s.loop=true;s.connect(d);s.start();return s};
  no.mot=[0,1].map(()=>{const g=ganho(0,saida),f=filtro('lowpass',700,1.2,g),o=osc('sawtooth',60,f),q=ganho(.35,f),o2=osc('square',170,q);return{g,f,o,o2}});
  no.srv={g:ganho(0,saida)};no.srv.f=filtro('bandpass',1400,1.4,no.srv.g);no.srv.o=osc('sawtooth',300,no.srv.f);no.srv.o2=osc('square',302,no.srv.f);
  no.ch={g:ganho(0,saida)};no.ch.f=filtro('bandpass',500,.5,no.ch.g);no.ch.s=laco(ruido,no.ch.f);no.gr={g:ganho(0,saida)};no.gr.f=filtro('bandpass',2100,.5,no.gr.g);laco(graos,no.gr.f);no.der={g:ganho(0,saida)};no.der.f=filtro('bandpass',1150,6,no.der.g);laco(ruido,no.der.f)}
 const vai=(p,v,k=.05)=>p.setTargetAtTime(v,a.currentTime,k),vivo=()=>a&&ligado&&a.state==='running';
 const nota=(f,t,d,v=.10,tipo='triangle')=>{const g=ganho(0,saida),o=osc(tipo,f,g),q=a.currentTime+t;g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(v,q+.012);g.gain.exponentialRampToValueAtTime(.0005,q+d);o.stop(q+d+.05);o.onended=()=>g.disconnect()};
 const M={get ligado(){return ligado},
  acorda(){if(!ligado)return;if(!a)monta();if(a?.state!=='running')a?.resume?.().catch(()=>{});if(a)vai(saida.gain,.8,.2)},
  liga(v){ligado=v;try{localStorage.setItem('braco.som',+v)}catch{}if(v)M.acorda();else if(a)vai(saida.gain,0,.03)},
  cala(){if(a)vai(saida.gain,0,.05)},volta(){if(a&&ligado)vai(saida.gain,.8,.2)},
  passo({esq,dir,sup,desl,servo,ar}){if(!vivo())return;[esq,dir].forEach((w,i)=>{const e=Math.abs(w)/19,n=no.mot[i];vai(n.o.frequency,48+e*(i?262:255));vai(n.o2.frequency,140+e*(i?775:760));vai(n.f.frequency,320+e*1100);vai(n.g.gain,e<.01?0:.018+e*.040)});
   const v=(Math.abs(esq)+Math.abs(dir))/34,[f,q,g]=CHAO[sup]||CHAO.asfalto;vai(no.ch.f.frequency,f*(.7+v*.6));vai(no.ch.f.Q,q);vai(no.ch.g.gain,ar?0:g*v);vai(no.gr.g.gain,!ar&&(sup==='cascalho'||sup==='areia')?v*(sup==='cascalho'?.75:.16):0);vai(no.der.g.gain,!ar&&(sup==='asfalto'||sup==='piso')?Math.min(.12,Math.max(0,desl-.16)*.32):0);
   const s=Math.min(1,servo/70);vai(no.srv.o.frequency,210+s*250,.03);vai(no.srv.o2.frequency,213+s*252,.03);vai(no.srv.g.gain,s<.02?0:.018+s*.040,.03)},
  bate(f,tipo='robo'){if(!vivo())return;const t=a.currentTime;if(t-ult<.045)return;ult=t;f=Math.min(1,f);const[fr,q]=CORPO[tipo]||CORPO.robo,g=ganho(0,saida),b=filtro('bandpass',fr*(.9+Math.random()*.25),q,g),s=a.createBufferSource();s.buffer=ruido;s.connect(b);g.gain.setValueAtTime(.95*f,t);g.gain.exponentialRampToValueAtTime(.0008,t+.10+f*.16);s.start(t,Math.random()*1.5,.35);s.onended=()=>g.disconnect();
   if(f>.25){const h=ganho(0,saida),o=osc('sine',105,h);o.frequency.exponentialRampToValueAtTime(42,t+.14);h.gain.setValueAtTime(.42*f,t);h.gain.exponentialRampToValueAtTime(.0008,t+.2);o.stop(t+.25);o.onended=()=>h.disconnect()}},
  toca(n){if(!vivo())return;({pegou:()=>{nota(520,0,.10);nota(780,.07,.16)},entrega:()=>{nota(523,0,.18);nota(659,.09,.18);nota(784,.18,.34)},fim:()=>[523,659,784,1047,784,1047].forEach((f,i)=>nota(f,i*.12,i===5?.9:.22,.12)),volta:()=>{nota(784,0,.14);nota(1047,.11,.3)},pena:()=>{nota(220,0,.16,.10,'square');nota(165,.13,.24,.10,'square')},tombo:()=>{nota(330,0,.2,.1);nota(247,.16,.2,.1);nota(185,.32,.4,.1)}})[n]?.()}};
 return M}
