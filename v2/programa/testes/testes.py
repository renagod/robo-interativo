# Testes das regras do robô, com motores, bateria e botão simulados. Rode antes: g++ -shared -fPIC -O2 -o ponte.so ponte.cpp
import os; AQUI=os.path.dirname(os.path.abspath(__file__))
import ctypes as C, json, random, math
L=C.CDLL(AQUI+'/ponte.so'); L.novo.restype=C.c_void_p; L.c_folga.restype=C.c_float; L.c_esforco.restype=C.c_float; L.c_esforco.argtypes=[C.POINTER(C.c_float),C.c_int]
L.c_recebe.argtypes=[C.c_void_p,C.c_char_p,C.c_uint32]; L.c_passo.argtypes=[C.c_void_p,C.c_uint32,C.c_float,C.c_int,C.c_int,C.c_float,C.POINTER(C.c_float),C.POINTER(C.c_float)]; L.c_retoma.argtypes=[C.c_void_p,C.POINTER(C.c_float)]
A=lambda v:(C.c_float*len(v))(*v); F=lambda j:L.c_folga(A(j)); ESF=lambda j,g:L.c_esforco(A(j),g)
DOB=[0,180,-112,-74,0,-8.8]; ALC=[0,60,-70,10,0,30]
class Robo:
    """o programa de verdade, com motores e bateria simulados"""
    def __init__(s): s.c=L.novo(); s.t=1000; s.r=[0.0]*4; s.bat=12.0; s.solto=1; s.dirok=1; s.presa=False; s.o=[0]*5+DOB+[3,0,44.8,-44.8,-44.8,44.8,3]; s.jan=[]; s.minf=99; s.vmax=[0]*6; s.n=0
    def cmd(s,v=(0,0),j=None,parar=0,**k): s.n+=1; m=dict(n=s.n,parar=parar,v=list(v),j=j or s.o[5:11] or DOB,**k); return L.c_recebe(s.c,json.dumps(m,separators=(',',':')).encode(),s.t)
    def anda(s,seg,**k):
        for i in range(int(seg*100)):
            if k and i%5==0: s.cmd(**({**k,'j':s.j} if s.o[4+7]!=0 or s.n==0 else k)) if s.n or s.o[11] else s.cmd(**{**k,'j':DOB})
            o=(C.c_float*18)(); L.c_passo(s.c,s.t,.01,s.solto,s.dirok,s.bat,A(s.r),o); a=list(o)
            if s.o[5]!=0 or s.o[6]!=0: s.vmax=[max(q,abs(x-y)/.01) for q,x,y in zip(s.vmax,a[5:11],s.o[5:11])]
            s.o=a; s.minf=min(s.minf,F(a[5:11])); s.t+=10
            for w in range(4): alvo=0 if s.presa or not a[3] else a[w%2]*4.9; s.r[w]+=(alvo-s.r[w])*.08
        return s.o
    motor=property(lambda s:s.o[:2]); rele=property(lambda s:s.o[2]); est=property(lambda s:int(s.o[11])); av=property(lambda s:int(s.o[12])); j=property(lambda s:s.o[5:11]); dir=property(lambda s:s.o[13:17]); modo=property(lambda s:int(s.o[17]))
ok=0
def t(nome,c):
    global ok; print(('passou  ' if c else 'FALHOU  ')+nome); ok+=bool(c); T.append(bool(c))
T=[]
r=Robo(); r.anda(1); t('ligado sem celular: nada se move e os servos ficam sem sinal',r.motor==[0,0] and not r.rele and not r.o[4] and r.est==3)
r.anda(4,j=ALC); t('braço vai até a pose pedida',max(abs(a-b) for a,b in zip(r.j,ALC))<.5)
t('nenhuma junta passa da velocidade limite',all(v<=m*1.02 for v,m in zip(r.vmax,(70,60,80,110,140,70))))
r=Robo(); r.anda(2,v=(100,0),j=DOB); t('rodas andam para a frente e perto da velocidade pedida',min(r.motor)>.5 and abs(sum(r.r)/4-4.6)<.4)
r.anda(.3); a=r.motor[0]; r.anda(.4); t('sem mensagem por 400 ms: rodas param',a>.2 and r.motor==[0,0] and r.est==3)
r.anda(.5); t('e o relé das rodas abre depois',not r.rele)
r=Robo(); r.anda(2,v=(60,0),j=ALC); j0=r.j; r.solto=0; r.anda(.05,v=(60,0),j=DOB); t('botão vermelho: rodas param na hora',r.motor==[0,0] and r.est==2)
r.anda(1.5,v=(60,0),j=DOB); t('botão vermelho: braço segura a posição, com sinal nos servos',max(abs(a-b) for a,b in zip(r.j,j0))<12 and r.o[4]==1 and not r.rele)
r.solto=1; r.anda(1,v=(60,0),j=DOB); t('soltar o botão não basta para voltar a andar',r.motor==[0,0] and r.est==2)
r.anda(.3,parar=1,j=DOB); r.anda(1,v=(60,0),j=ALC); t('volta depois de Parar e Liberar no celular',r.motor[0]>.1 and r.est==0)
r=Robo(); r.anda(3,j=ALC); r.anda(3,j=[0,90,-120,-90,0,55]); t('recusa a posição em que a mão bate no próprio corpo',r.minf>=4.9 or F(r.j)>=4.9)
t('e avisa o limite',r.av==1)
r=Robo(); r.anda(4,j=[0,95,-100,-40,0,30]); r.anda(4,j=[0,20,-20,0,0,30],carga=2); t('com 1,2 kg escolhidos, para antes de passar da metade da força dos servos',ESF(r.j,1200)<=1.001 and r.av==2)
r.anda(5,j=[0,20,-20,0,0,30],carga=0); t('com 500 g, estica todo',max(abs(a-b) for a,b in zip(r.j,[0,20,-20,0,0,30]))<1)
t('na pose de pegar do chão, 1,2 kg cabem na metade da força',ESF([0,6.5,-72.1,20.6,0,20],1200)<=1)
r=Robo(); r.anda(1,v=(80,0),j=DOB); r.presa=True; r.anda(1.2,v=(80,0),j=DOB); t('roda presa: solta o motor e avisa',r.av==3 and min(map(abs,r.motor))==0)
r=Robo(); r.anda(4,j=[0,20,-20,0,0,30]); r.anda(2,v=(100,0),j=[0,20,-20,0,0,30]); t('braço esticado: rodas no máximo a 45%',.3<abs(sum(r.r)/4)/4.6<.5)
r=Robo(); r.anda(4,j=ALC); r.bat=9.9; r.anda(3,v=(50,0),j=ALC); a=r.est; r.anda(4,v=(50,0),j=ALC); b=r.est; r.anda(8,v=(50,0),j=ALC); t('bateria fraca: dobra o braço sozinho e só então libera desligar',a==0 and b==5 and r.est==6 and max(abs(x-y) for x,y in zip(r.j[1:5],DOB[1:5]))<1.1 and not r.o[4])
r=Robo(); r.anda(1,j=DOB); r.bat=9.8; r.anda(2,j=DOB); r.bat=11.5; r.anda(6,j=DOB); t('queda rápida de tensão não dispara a dobra',r.est==0)
r=Robo(); L.c_retoma(r.c,A(ALC)); r.anda(1); t('ESP32 reiniciou: continua segurando onde estava',max(abs(a-b) for a,b in zip(r.j,ALC))<.1 and r.o[4]==1)
# ---------- direção
def ang(m,x): o=(C.c_float*7)(); L.c_direcao(m,C.c_float(x),o); return list(o)
def ponto(d):   # onde se cruzam os eixos das rodas; todas têm de girar em torno do mesmo ponto
    P=[(165,-166),(165,166),(-165,-166),(-165,166)]; return [(x+y*0-0,) and x/math.tan(math.radians(a))+y for (x,y),a in zip(P,d[:4])]
pior=max(max(ponto(ang(0,x)))-min(ponto(ang(0,x))) for x in (-35,-20,-6,6,20,35)); t(f'curva: os quatro eixos apontam para o mesmo centro (erro {pior:.2f} mm)',pior<.5)
lim_=[(-35,56),(-56,35),(-56,35),(-35,56)]; t('nenhum ângulo pedido passa do curso das rodas',all(a-.01<=v<=b+.01 for m,x in [(0,35),(0,-35),(1,35),(1,-35),(2,0),(3,0)] for v,(a,b) in zip(ang(m,x)[:4],lim_)))
d=ang(0,35); t('curva para a esquerda: rodas da esquerda viram mais e giram menos',d[1]>d[0]>0 and d[3]<d[2]<0 and d[5]<1<d[4])
r=Robo(); r.anda(2,j=DOB); t('parado: as rodas ficam em X e os motores desligados',r.modo==3 and [round(a,1) for a in r.dir]==[44.8,-44.8,-44.8,44.8] and r.motor==[0,0])
r.anda(.1,v=(100,0),j=DOB); a=r.motor[:]; r.anda(.5,v=(100,0),j=DOB); t('ao sair do X, primeiro alinha as rodas e depois anda',a==[0,0] and max(map(abs,r.dir))<5 and r.motor[0]>.1)
r.anda(3,v=(100,100),j=DOB); vc=(r.r[0]*.612*0+sum(r.r)/4)*.377; t('curva fechada para a direita: vira, e a velocidade cai para não tombar',r.dir[0]<-34 and r.dir[1]<-15 and r.r[1]>r.r[0]>0 and .9<vc<1.35); print('    ',round(vc,2),'m/s no centro')
r.anda(3,v=(0,100),j=DOB); t('só para o lado: para, põe as rodas em círculo e gira no lugar para a direita',r.modo==2 and r.r[0]<-.5 and r.r[1]>.5 and abs(r.r[0]+r.r[1])<.1)
r.anda(3,v=(80,100),diag=1,j=DOB); t('diagonal: as quatro rodas no mesmo ângulo e na mesma velocidade',r.modo==1 and max(r.dir)-min(r.dir)<.1 and r.dir[0]<-34 and abs(r.r[0]-r.r[1])<.1 and r.r[0]>2)
r=Robo(); r.anda(2,v=(100,0),j=DOB); r.solto=0; k=0
while r.modo!=3 and k<200: r.anda(.01,v=(100,0),j=DOB); k+=1
r.anda(.5,v=(100,0),j=DOB); t(f'botão vermelho em velocidade: motores na hora e rodas em X em {k/100:.1f} s',k<=100 and abs(r.dir[0]-44.8)<1)
r=Robo(); r.anda(2,v=(100,0),j=DOB); r.anda(.4,v=(0,0),j=ALC); r.anda(1,v=(0,0),j=ALC); t('parou e mexeu o braço: rodas em X sem esperar',r.modo==3)
r=Robo(); r.anda(5,j=[90,60,-70,10,0,30]); t('braço virado para o lado: X mais fechado, para apoiar mais largo',r.modo==3 and [round(a) for a in r.dir]==[20,-20,-20,20])
r=Robo(); r.dirok=0; r.anda(1.5,v=(100,0),j=DOB); t('módulo da direção sem resposta: rodas não andam e o app avisa',r.motor==[0,0] and r.av==5)
def freia(v):
    r=Robo(); r.anda(4,v=(v,0),j=[0,20,-20,0,0,30],carga=0); m=0; a0=sum(r.r)/4
    for i in range(150): r.anda(.01,v=(0,0),j=[0,20,-20,0,0,30]); a=sum(r.r)/4; m=max(m,(a0-a)*.377/.01); a0=a
    return m
t('braço esticado: a freada não passa de 3 m/s²',freia(100)<3)
lixo=[b'',b'{}',b'{"n":1,"parar":0,"v":[1],"j":[0,0,0,0,0,0]}',b'{"n":1,"parar":0,"v":[1,2],"j":[0,0,nan,0,0,0]}',b'{"n":1,"parar":0,"v":[1,2],"j":[0,0,0,0,0]}',b'x'*300]
r=Robo(); t('mensagens com defeito são ignoradas',not any(L.c_recebe(r.c,m,1000) for m in lixo))
r=Robo(); r.anda(4,j=ALC); r.cmd(j=ALC,guardar=1); r.anda(8,j=ALC); r.anda(1); r.cmd(j=ALC); r.anda(1,j=ALC); t('depois de guardar, espera o celular igualar a posição antes de mover',F(r.j)>30)
# de qualquer posição livre, Guardar tem de chegar aos batentes sem encostar em nada
random.seed(9); falha=0; pior=99; n=0; tempo=0
while n<400:
    j=[random.uniform(a,b) for a,b in zip((-135,0,-120,-90,-90,-8.8),(135,180,0,60,90,55))]
    if F(j)<5: continue
    n+=1; r=Robo(); L.c_retoma(r.c,A(j)); r.minf=99; r.o[5:11]=j; r.anda(.2,j=j); r.cmd(j=j,guardar=1)
    for k in range(400):
        r.anda(.05,j=j)
        if k>2 and r.est!=4: break
    if max(abs(a-b) for a,b in zip(r.j[1:5],DOB[1:5]))>1.5: falha+=1; print('   nao chegou de',[round(x) for x in j],'parou em',[round(x) for x in r.j],round(F(r.j),1),'est',r.est) if falha<6 else 0
    pior=min(pior,r.minf); tempo=max(tempo,k*.05)
t(f'Guardar chega de 400 posições sorteadas ({n-falha} chegaram, menor folga {pior:.1f} mm, até {tempo:.0f} s)',falha==0 and pior>=4.9)
print(ok,'de',len(T))
