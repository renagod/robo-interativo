# Compacta o app e grava em pagina.h, dentro do programa do ESP32
import os; AQUI=os.path.dirname(os.path.abspath(__file__))
import gzip,re,sys
h=open(AQUI+'/../app/index.html',encoding='utf-8').read()
h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>\n?','',h); h=re.sub(r'<meta name="claude:search"[^>]*>\n?','',h)
assert 'https://' not in h, re.findall(r'https://[^"\' ]+',h)
z=gzip.compress(h.encode(),9,mtime=0)
s='// Gerado a partir do app. Não edite à mão.\n#pragma once\n#include <stdint.h>\nconst uint8_t PAGINA[] PROGMEM = {\n'+'\n'.join(','.join(str(b) for b in z[i:i+40])+',' for i in range(0,len(z),40))+'\n};\n'
open(AQUI+'/../robo_braco/pagina.h','w').write(s); print('pagina',len(h),'->',len(z),'bytes')
