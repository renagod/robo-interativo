# App e programa conversando de ponta a ponta. Precisa de: pip install playwright && playwright install chromium
from falso import *
from playwright.sync_api import sync_playwright
sobe(); T=[]
def t(n,c): print(('passou  ' if c else 'FALHOU  ')+n); T.append(bool(c))
erros=[]
def segura(g,seg,ate,limite=6000):   # segura um botão de junta até a condição valer
    q=g.query_selector(f'[data-seg="{seg}"]').bounding_box(); g.mouse.move(q['x']+q['width']/2,q['y']+q['height']/2); g.mouse.down(); k=0
    while not ate() and k<limite: g.wait_for_timeout(40); k+=40
    g.mouse.up()
num=lambda g,i:int(g.inner_text(i).replace('−','-').split('°')[0].split()[0])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('CHROME') or None)
    c=b.new_context(viewport=dict(width=390,height=760),has_touch=True,device_scale_factor=2); g=c.new_page(); g.on('pageerror',lambda e:erros.append(str(e))); g.on('console',lambda m:erros.append(m.text) if m.type=='error' else None)
    g.goto('http://127.0.0.1:8090/'); g.wait_for_timeout(1200)
    t('app conecta e mostra a posição real do braço (dobrado)',g.inner_text('#lig')=='Conectado' and max(abs(a-b) for a,b in zip(R.j,DOB))<1)
    t('robô entende todas as mensagens do app',R.nmsg>15 and R.ruins==0); print('   ',R.ult,len(R.ult))
    g.click('text=Alcançar'); g.wait_for_timeout(5500); t('Alcançar: braço real chega à pose',max(abs(a-b) for a,b in zip(R.j,[0,60,-70,10,0,45]))<1.5); print('   ',[round(x) for x in R.j])
    g.screenshot(path='/tmp/a1.png')
    g.click('[data-pose="Do chão"]'); g.wait_for_timeout(4500); t('Do chão: chega perto do chão',max(abs(a-b) for a,b in zip(R.j,[0,6.5,-72.1,20.6,0,45]))<2); print('   ',[round(x) for x in R.j])
    segura(g,'ga,-1',lambda:num(g,'#o_ga')<=30); g.wait_for_timeout(900); ab=math.sin(R.j[5]*.0174533)*104+15.9; t('segurar Fechar fecha a garra e soltar para',20<ab<34 and abs(ab-num(g,'#o_ga'))<2); print('   ',round(ab,1),'mm')
    box=g.query_selector('#pb').bounding_box(); x,y=box['x']+box['width']/2,box['y']+box['height']/2; z0=R.j[:]
    g.mouse.move(x,y); g.mouse.down(); g.mouse.move(x,y-50,steps=4); g.wait_for_timeout(1300); g.mouse.up(); g.wait_for_timeout(500); t('círculo do braço para cima: a mão sobe',R.j[1]>z0[1]+5); print('   ',[round(q) for q in R.j])
    f0=num(g,'#o_inc'); segura(g,'inc,1',lambda:num(g,'#o_inc')>=f0+15); g.wait_for_timeout(700); t('segurar Cima inclina a mão',sum(R.j[1:4])>f0+12); print('   ',f0,'->',round(sum(R.j[1:4])))
    segura(g,'gi,1',lambda:num(g,'#o_gi')>=40); g.wait_for_timeout(700); t('segurar Dir. gira a mão',38<R.j[4]<60 and abs(R.j[4]-num(g,'#o_gi'))<2); print('   ',round(R.j[4]))
    box=g.query_selector('#pd').bounding_box(); x,y=box['x']+box['width']/2,box['y']+box['height']/2
    g.mouse.move(x,y); g.mouse.down(); g.mouse.move(x,y-50,steps=4); g.wait_for_timeout(1300); a=sum(R.r)/4; R.solto=0; g.wait_for_timeout(400); t('rodas andam; botão vermelho para e o app avisa',a>.4 and R.motor==[0,0] and g.inner_text('#parar')=='Liberar'); print('    aviso:',g.inner_text('#aviso'),round(a,2)); g.screenshot(path='/tmp/a2.png')
    R.solto=1; g.wait_for_timeout(500); t('ao soltar o botão, continua parado',R.motor==[0,0]); g.mouse.up(); g.click('#parar'); g.wait_for_timeout(600); t('Liberar devolve o comando',R.est==0); print('    est',R.est,'t',R.t,'ult',R.ult,'lig',g.inner_text('#lig'),'parar',g.inner_text('#parar'))
    def anda(dx,dy,ms): x,y=box['x']+box['width']/2,box['y']+box['height']/2; g.mouse.move(x,y); g.mouse.down(); g.mouse.move(x+dx,y+dy,steps=4); g.wait_for_timeout(ms); q=(R.modo,list(R.dir),list(R.r)); g.mouse.up(); g.wait_for_timeout(700); return q
    m,d,w=anda(50,0,1800); t('alavanca só para o lado: gira no lugar para a direita',m==2 and w[0]<-.2 and w[1]>.2); print('   ',m,[round(x) for x in d],[round(x,2) for x in w])
    m,d,w=anda(36,-36,1800); t('alavanca em diagonal: faz a curva para a direita',m==0 and d[0]<-8 and d[2]>8 and w[1]>w[0]>0); print('   ',m,[round(x) for x in d],[round(x,2) for x in w])
    g.click('#modo'); m,d,w=anda(36,-36,1800); t('botão Diagonal: as quatro rodas viram juntas',m==1 and max(d)-min(d)<1 and d[0]<-8 and g.inner_text('#modo')=='Diagonal'); print('   ',m,[round(x) for x in d]); g.screenshot(path='/tmp/a3.png'); g.click('#modo')
    g.wait_for_timeout(1500); t('soltou a alavanca: rodas em X',R.modo==3)
    g.click('text=Guardar'); g.wait_for_timeout(6500); t('Guardar: braço real deita nos batentes',max(abs(a-b) for a,b in zip(R.j[1:5],DOB[1:5]))<1.5); print('   ',[round(q) for q in R.j],R.est)
    g.wait_for_timeout(1500); t('e continua guardado',max(abs(a-b) for a,b in zip(R.j[1:5],DOB[1:5]))<1.5)
    g.click('[data-pose="Em pé"]'); g.wait_for_timeout(6500); t('Em pé: chega à pose a partir do braço guardado',max(abs(a-b) for a,b in zip(R.j,[0,2.9,-73,50.1,0,45]))<2); print('   ',[round(q) for q in R.j]); g.click('text=Guardar'); g.wait_for_timeout(7000)
    for w in ('1 kg','1,2 kg'):
        g.click('text='+w); g.click('[data-pose="Do chão"]'); g.wait_for_timeout(6500); t(w+': Do chão a partir do braço guardado chega ao chão',max(abs(a-b) for a,b in zip(R.j,[0,6.5,-72.1,20.6,0,45]))<2); print('   ',[round(q) for q in R.j])
        g.click('text=Guardar'); g.wait_for_timeout(7000)
    g.click('text=500 g')
    g.click('text=Alcançar'); g.wait_for_timeout(5000); g.click('text=1,2 kg'); g.wait_for_timeout(300); print('    aviso:',g.inner_text('#aviso'))
    R.bat=9.8; g.wait_for_timeout(6500); av=g.inner_text('#aviso'); g.wait_for_timeout(7000); t('bateria no fim: robô guarda e libera desligar',R.est==6); print('   ',av,'|',g.inner_text('#aviso')); 
    t('em nenhum momento o braço encostou em nada',R.minf>=4.9); print('    menor folga',round(R.minf,1))
    g.close()
    # simulação, sem robô
    f=c.new_page(); f.on('pageerror',lambda e:erros.append(str(e))); f.goto('file://'+os.path.abspath(AQUI+'/../app/index.html')); f.wait_for_timeout(900); f.screenshot(path='/tmp/s1.png')
    f.click('[data-pose="Do chão"]'); f.wait_for_timeout(3000); f.keyboard.down('w'); f.wait_for_timeout(400); f.keyboard.up('w'); f.screenshot(path='/tmp/s2.png')
    segura(f,'ga,-1',lambda:f.inner_text('#aviso')=='Pegou.'); f.wait_for_timeout(200); f.screenshot(path='/tmp/s4.png')
    t('simulação: pega a bola',f.inner_text('#aviso')=='Pegou.'); f.evaluate('document.activeElement.blur()'); f.keyboard.down('ArrowUp'); f.wait_for_timeout(1500); f.keyboard.up('ArrowUp'); f.screenshot(path='/tmp/s5.png'); f.click('text=Guardar'); f.wait_for_timeout(5500); f.screenshot(path='/tmp/s6.png')
    f.set_viewport_size(dict(width=800,height=372)); f.wait_for_timeout(500); f.screenshot(path='/tmp/s3.png')
    b.close()
print('erros de script:',erros); print(sum(T),'de',len(T))
