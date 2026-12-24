#include "../robo_braco/controle.h"
using namespace robo;
extern "C" {
Controle *novo(){return new Controle();}
float c_folga(const float*j){return folga(j);} float c_esforco(const float*j,int g){return esforco(j,g);} float c_abre(float g){return aberturaGarra(g);}
void c_geo(const float*j,float*o){Braco g=geometria(j);o[0]=g.cot.x;o[1]=g.cot.z;o[2]=g.pun.x;o[3]=g.pun.z;o[4]=g.ponta.x;o[5]=g.ponta.z;}
int c_recebe(Controle*c,const char*t,uint32_t ms){Comando k;if(!leComando(t,k))return 0;c->recebe(k,ms);return 1;}
void c_passo(Controle*c,uint32_t ms,float dt,int solto,int dirOk,float bat,const float*rodas,float*o){Sentidos s;s.botaoSolto=solto;s.direcaoOk=dirOk;s.bateria=bat;memcpy(s.roda,rodas,16);Saidas q=c->passo(ms,dt,s);
 o[0]=q.motor[0];o[1]=q.motor[1];o[2]=q.rele;o[3]=q.drivers;o[4]=q.servos;for(int i=0;i<NJ;i++)o[5+i]=q.j[i];o[11]=c->estado;o[12]=c->aviso;for(int i=0;i<4;i++)o[13+i]=q.dir[i];o[17]=c->modo;}
void c_direcao(int m,float t,float*o){Direcao d=direcao((Modo)m,t);for(int i=0;i<4;i++)o[i]=d.ang[i];o[4]=d.lado[0];o[5]=d.lado[1];o[6]=d.raio;}
void c_retoma(Controle*c,const float*j){c->retoma(j);}
}
