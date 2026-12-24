// Liga o celular ao computador pelo código QR (ou digitando o código)
import{hospeda,conecta,limpaCodigo}from'./sala.js';
const $=s=>document.querySelector(s);
export function ligar(api){let codigo=limpaCodigo(location.hash.slice(1)),sala=null;const diz=t=>{$('#rTxt').textContent=t};
 const liga=c=>{sala?.sai();codigo=c;$('#fCod').hidden=true;history.replaceState(null,'','#'+c);diz('Conectando ao computador…');sala=conecta(c,diz);api.usa(sala)};
 const vira=()=>{api.controla();if(codigo.length===5)liga(codigo);else{$('#fCod').hidden=false;diz('Abra este simulador no computador e aponte a câmera do celular para o código QR. Ou digite aqui as 5 letras que aparecem embaixo dele.')}};
 $('#bUsa').onclick=vira;$('#fCod').onsubmit=e=>{e.preventDefault();const c=limpaCodigo($('#cod').value);if(c.length!==5)return diz('O código tem 5 letras ou números.');$('#cod').blur();liga(c)};
 $('#bSai').onclick=()=>{sala?.sai();sala=null;codigo='';$('#fCod').hidden=true;history.replaceState(null,'',location.pathname);api.larga()};
 const mostra=c=>{const q=$('#qr'),t=$('#parTxt');if(!c){q.hidden=true;$('#parCod').hidden=true;t.textContent='A ligação com o celular não abriu agora. Tentando de novo…';return}
  const r=qrcode(0,'M');r.addData(location.origin+location.pathname+'#'+c);r.make();q.innerHTML=r.createSvgTag({cellSize:4,margin:6,scalable:true});q.hidden=false;t.textContent='Aponte a câmera do celular para o código. Ele vira o controle.';$('#parCod').hidden=false;$('#parCod b').textContent=c};
 if(codigo.length===5&&(api.toque||new URLSearchParams(location.search).has('controle')))return vira();
 api.abre();if(!api.toque){sala=hospeda(mostra);sala.presence({k:'tela'});api.usa(sala)}}
