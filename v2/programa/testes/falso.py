# Robô de mentira: serve o app e conversa com ele usando o programa de verdade
import os; AQUI=os.path.dirname(os.path.abspath(__file__))
"""robô de mentira: a página e as regras são as de verdade, só motores, bateria e botão são simulados"""
import asyncio, json, re, http.server, threading, ctypes as C, time, sys
exec(open(AQUI+'/testes.py').read().split("ok=0\ndef t")[0])
import websockets
B=bytes(int(x) for x in re.search(r'\{\n(.*)\n\}',open(AQUI+'/../robo_braco/pagina.h').read(),re.S).group(1).replace('\n','').strip(',').split(','))
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s): s.send_response(200); s.send_header('Content-Type','text/html; charset=utf-8'); s.send_header('Content-Encoding','gzip'); s.end_headers(); s.wfile.write(B)
    def log_message(s,*a): pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8090),H).serve_forever,daemon=True).start()
R=Robo(); R.s0=time.time(); R.ult=None; R.nmsg=0; R.ruins=0
async def ciclo(cli):
    k=0; ini=time.time()
    while True:
        alvo=int((time.time()-ini)*100)
        while k<alvo:
            o=(C.c_float*18)(); L.c_passo(R.c,R.t,.01,R.solto,R.dirok,R.bat,A(R.r),o); a=list(o); R.o=a; R.minf=min(R.minf,F(a[5:11])); R.t+=10; k+=1
            for w in range(4): q=0 if R.presa or not a[3] else a[w%2]*4.9; R.r[w]+=(q-R.r[w])*.08
            if k%10==0 and cli: 
                m=json.dumps(dict(bat=round(R.bat,2),dist=None,est=R.est,av=R.av,modo=R.modo,j=[round(x,1) for x in R.j]))
                for c in list(cli): await c.send(m)
        await asyncio.sleep(.004)
cli=set()
async def liga(ws):
    cli.add(ws)
    try:
        async for m in ws:
            R.nmsg+=1; R.ruins+=not L.c_recebe(R.c,m.encode() if isinstance(m,str) else m,R.t); R.ult=m
    except Exception: pass
    finally: cli.discard(ws)
async def servidor():
    async with websockets.serve(liga,'127.0.0.1',81): await ciclo(cli)
def sobe(): threading.Thread(target=lambda:asyncio.run(servidor()),daemon=True).start(); time.sleep(1)
