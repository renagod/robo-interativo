// Cérebro do robô: regras de movimento e de proteção, sem nada de hardware.
// Por não depender do ESP32, este arquivo também é testado no computador.
#pragma once
#include <math.h>
#include <stdint.h>
#include <string.h>
#include <stdlib.h>

namespace robo {

enum { BASE, OMBRO, COTOVELO, PUNHO, GIRO, GARRA, NJ };
const float RAD = 0.017453293f;

// Limites das juntas (graus) e velocidade máxima de cada uma (graus por segundo)
const float JMIN[NJ] = {-135,   0, -120, -90, -90, -8.8f};
const float JMAX[NJ] = { 135, 180,    0,  60,  90, 55};
const float JVEL[NJ] = {  70,  60,   80, 110, 140, 70};
const float JACE[NJ] = { 180, 150,  220, 320, 420, 300};

// Poses: braço dobrado sobre os batentes, e a passagem alta que todo trajeto longo usa
const float DOBRADO[NJ] = {0, 180, -112, -74, 0, -8.8f};
const float ALTO[NJ]    = {0,  78,  -72, -62, 0, -8.8f};

// Medidas do modelo 3D, em mm
const float L1 = 165, L2 = 106, EIXO = 253;
inline float comprimentoMao(float garra) { return 185.6f + 52 * cosf(garra * RAD); }
inline float aberturaGarra(float garra) { return 104 * (sinf(garra * RAD) + 0.15299f); }

struct Ponto { float x, z; };
struct Braco { Ponto cot, pun, ponta; float a, b, c; };   // ângulos absolutos, em radianos
inline Braco geometria(const float *j) {
  Braco g;
  g.a = j[OMBRO] * RAD; g.b = g.a + j[COTOVELO] * RAD; g.c = g.b + j[PUNHO] * RAD;
  g.cot = {L1 * cosf(g.a), EIXO + L1 * sinf(g.a)};
  g.pun = {g.cot.x + L2 * cosf(g.b), g.cot.z + L2 * sinf(g.b)};
  float m = comprimentoMao(j[GARRA]);
  g.ponta = {g.pun.x + m * cosf(g.c), g.pun.z + m * sinf(g.c)};
  return g;
}

// Altura do próprio robô a uma distância r do centro, na direção para onde a base aponta.
// Cada caixa vale para os quatro cantos: frente de f0 a f1, lado de l0 a l1 e altura z. Medidas tiradas do modelo 3D,
// com as rodas em qualquer posição da direção.
struct Caixa { float f0, f1, l0, l1, z; };
const Caixa CORPO[] = {
  {  0, 176,   0, 115, 138},     // chassi e capôs
  {  0,  70, 110, 185, 112},     // braços da suspensão
  { 66, 108,  86, 142, 199},     // torres dos amortecedores
  { 98, 184, 116, 184, 148},     // servos da direção
  { 78, 252, 138, 258, 123},     // rodas
};
inline float alturaRobo(float r, float dir, float meiaLargura) {
  if (r < 34) return 277;                                  // tampa do ombro
  if (r < 73) return 217;                                  // torre
  float s = fabsf(sinf(dir)), c = fabsf(cosf(dir)), df = meiaLargura * s, dl = meiaLargura * c, f = r * c, l = r * s, z = 0;
  for (const Caixa &k : CORPO) if (f + df > k.f0 && f - df < k.f1 && l + dl > k.l0 && l - dl < k.l1 && k.z > z) z = k.z;
  if (cosf(dir) < 0 && f + df > 126 && f - df < 162 && l - dl < 20 && z < 153) z = 153;   // botão vermelho
  return z;
}
inline float distSegmento(Ponto p, Ponto a, Ponto b) {
  float dx = b.x - a.x, dz = b.z - a.z, t = ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return hypotf(p.x - a.x - t * dx, p.z - a.z - t * dz);
}

// Quanto falta para o braço encostar no chão, no robô ou nele mesmo, em mm. Negativo: encostou.
inline float folga(const float *j) {
  Braco g = geometria(j);
  float f = 999, sg = fabsf(sinf(j[GIRO] * RAD)), cg = fabsf(cosf(j[GIRO] * RAD)), base = j[BASE] * RAD;
  auto ve = [&](Ponto p, bool mao, float meia) {
    float d = p.z - alturaRobo(fabsf(p.x), p.x < 0 ? base + 3.14159265f : base, meia);
    if (d < f) f = d;
    if (mao) { d = distSegmento(p, {0, EIXO}, g.cot) - 31; if (d < f) f = d; }
  };
  float s = sinf(g.b), c = cosf(g.b);
  for (int i = 0; i <= 4; i++) for (int k = -1; k <= 1; k += 2) {
    float t = 40 + i * 20.5f;                                // antebraço
    ve({g.cot.x + t * c - k * 27 * s, g.cot.z + t * s + k * 27 * c}, false, 32);
  }
  s = sinf(g.c); c = cosf(g.c);
  // Mão: caixa medida no modelo 3D ao longo do comprimento. Girada, a largura vira altura
  float m = comprimentoMao(j[GARRA]), abre = fmaxf(0, 52 * sinf(j[GARRA] * RAD));
  for (int i = 0; i <= 16; i++) {
    float t = 30 + (m - 30) * i / 16, baixo = 27, cima = 27, meia = 34;
    if (t >= 62) {
      float larga = t < 105 ? 48 : t < 165 ? 48 + abre : 40 + abre - 22 * (t - 165) / (m - 165), alta = t < 138 ? 58 : 28;
      baixo = 8 * cg + larga * sg; cima = alta * cg + larga * sg; meia = larga * cg + alta * sg;
    }
    ve({g.pun.x + t * c + baixo * s, g.pun.z + t * s - baixo * c}, true, meia);
    ve({g.pun.x + t * c - cima * s, g.pun.z + t * s + cima * c}, true, meia);
  }
  return f;
}
const float FOLGA_MIN = 5;

// Força que cada servo faz para segurar o braço e a carga, comparada à metade da força máxima dele (1 = no limite)
const int CARGAS[3] = {500, 1000, 1200};                   // gramas
const float SERVO_NM[3] = {14.7f, 14.7f, 3.92f};           // ombro e cotovelo de 150 kgf.cm, punho de 40
inline float esforco(const float *j, int gramas) {
  Braco g = geometria(j); float ca = cosf(g.a), cb = cosf(g.b), cc = cosf(g.c), o = comprimentoMao(j[GARRA]) - 39;
  float x[4] = {75 * ca, g.cot.x + 41 * cb, g.pun.x + 102 * cc, g.pun.x + o * cc}, m[4] = {0.172f, 0.366f, 0.428f, gramas / 1000.0f};
  float eixo[3] = {0, g.cot.x, g.pun.x}, pior = 0;
  for (int k = 0; k < 3; k++) {
    float t = 0; for (int i = k; i < 4; i++) t += m[i] * 9.81f * (x[i] - eixo[k]) / 1000;
    pior = fmaxf(pior, fabsf(t) / (SERVO_NM[k] / 2));
  }
  return pior;
}

// ---------- rodas que esterçam. Ângulos em graus, positivos para a esquerda. Ordem: frente direita, frente esquerda, trás direita, trás esquerda
const float PINO_F = 165, PINO_L = 166, RAIO_PINO = 42, RODA_M = 0.12f * 3.14159265f;    // m por volta
const float DIR_MIN[4] = {-35, -56, -56, -35}, DIR_MAX[4] = {56, 35, 35, 56};
const float CURVA_MAX = 35, GIRO_ANG = 44.8f, DIR_VEL = 220;                             // graus e graus por segundo
enum Modo { CURVA = 0, DIAGONAL = 1, NO_LUGAR = 2, EM_X = 3 };
struct Direcao { float ang[4]; float lado[2]; float raio; };   // lado: quanto cada lado gira (direito, esquerdo); raio da curva em metros
// t: ângulo da roda de dentro na curva, de todas na diagonal, ou do X (0 usa o ângulo cheio)
inline Direcao direcao(Modo m, float t) {
  Direcao d = {{0, 0, 0, 0}, {1, 1}, 1e6f};
  if (m == EM_X || m == NO_LUGAR) {       // o mesmo desenho: freia em X parado e gira no lugar com os lados opostos
    float g = m == EM_X && t > 0 ? t : GIRO_ANG; d.ang[0] = g; d.ang[1] = -g; d.ang[2] = -g; d.ang[3] = g;
    d.lado[0] = m == EM_X ? 0 : 1; d.lado[1] = m == EM_X ? 0 : -1;
  } else if (m == DIAGONAL) for (float &a : d.ang) a = t;
  else if (fabsf(t) > 0.3f) {
    float a = fabsf(t) * RAD, Rc = PINO_L + PINO_F / tanf(a), fora = atan2f(PINO_F, Rc + PINO_L) / RAD;
    float dentro = (hypotf(PINO_F, Rc - PINO_L) - RAIO_PINO) / Rc, longe = (hypotf(PINO_F, Rc + PINO_L) + RAIO_PINO) / Rc;
    bool esq = t > 0;                     // curva para a esquerda: a roda de dentro é a esquerda
    d.ang[esq ? 1 : 0] = t; d.ang[esq ? 0 : 1] = copysignf(fora, t);
    d.ang[esq ? 3 : 2] = -t; d.ang[esq ? 2 : 3] = -copysignf(fora, t);
    d.lado[esq ? 1 : 0] = dentro; d.lado[esq ? 0 : 1] = longe; d.raio = Rc / 1000;
  }
  return d;
}

// ---------- o que chega do celular
struct Comando { uint32_t n = 0; bool parar = false, guardar = false; float v[2] = {0, 0}; float j[NJ] = {0}; int carga = 0; bool diagonal = false; };   // v: andar e virar, de -100 a 100; virar positivo é para a direita
inline bool lista(const char *t, const char *nome, float *v, int n) {
  const char *p = strstr(t, nome); if (!p) return false;
  p = strchr(p, '['); if (!p) return false; p++;
  for (int i = 0; i < n; i++) {
    char *fim; float x = strtof(p, &fim);
    if (fim == p || !isfinite(x)) return false;
    v[i] = x; p = fim; while (*p == ' ') p++;
    if (i < n - 1) { if (*p != ',') return false; p++; }
  }
  return *p == ']';
}
inline bool numero(const char *t, const char *nome, float &v) {
  const char *p = strstr(t, nome); if (!p) return false;
  p = strchr(p, ':'); if (!p) return false; char *fim; v = strtof(p + 1, &fim); return fim != p + 1 && isfinite(v);
}
inline bool leComando(const char *t, Comando &c) {
  Comando k; float x;
  if (!numero(t, "\"n\"", x)) return false;
  k.n = (uint32_t)x;
  if (!numero(t, "\"parar\"", x)) return false;
  k.parar = x != 0;
  if (numero(t, "\"guardar\"", x)) k.guardar = x != 0;
  if (numero(t, "\"carga\"", x)) k.carga = x < 0 ? 0 : x > 2 ? 2 : (int)x;
  if (numero(t, "\"diag\"", x)) k.diagonal = x != 0;
  if (!lista(t, "\"v\"", k.v, 2) || !lista(t, "\"j\"", k.j, NJ)) return false;
  c = k; return true;
}

// ---------- o que o robô sente e o que ele manda fazer
struct Sentidos { bool botaoSolto = true, direcaoOk = true; float bateria = 12; float roda[4] = {0}; };   // voltas por segundo: FD, FE, TD, TE
struct Saidas { float motor[2] = {0, 0}; bool rele = false, drivers = false, servos = false; float j[NJ]; float dir[4]; };  // motor: -1 a 1

enum Estado { LIVRE = 0, PARADO = 1, BOTAO = 2, SEM_CELULAR = 3, GUARDANDO = 4, BATERIA = 5, PODE_DESLIGAR = 6, IGUALANDO = 7 };
enum Aviso { NADA = 0, LIMITE = 1, CARGA = 2, RODA_PRESA = 3, BATERIA_FRACA = 4, SEM_DIRECAO = 5 };

const float VOLTAS_MAX = 4.6f;          // Pololu 4844: 300 rpm a 12 V. São cerca de 1,7 m/s
const float ACEL_LADO = 3.5f;           // m/s²: quanto a curva pode empurrar o robô para o lado
const uint32_t SEM_MENSAGEM = 400;      // ms

class Controle {
 public:
  float j[NJ], vel[NJ] = {0}, alvo[NJ];
  Estado estado = SEM_CELULAR; Aviso aviso = NADA; float bat = 12; int carga = 0;
  bool servos = false; Modo modo = EM_X; float dir[4];

  Controle() { memcpy(j, DOBRADO, sizeof j); memcpy(alvo, j, sizeof j); memcpy(dir, direcao(EM_X, 0).ang, sizeof dir); }
  // Depois de um reinício do ESP32, o PCA9685 ainda segura os servos: continua de onde o braço está
  void retoma(const float *q) { for (int i = 0; i < NJ; i++) alvo[i] = j[i] = lim(q[i], JMIN[i], JMAX[i]); servos = true; }
  void retomaDirecao(const float *q) { for (int i = 0; i < 4; i++) dir[i] = lim(q[i], DIR_MIN[i], DIR_MAX[i]); }

  void recebe(const Comando &c, uint32_t t) {
    cmd = c; ultimo = t; temCmd = true; carga = c.carga;
    if (c.parar) viuParar = true;
    if (c.guardar) guardar = true;
  }

  Saidas passo(uint32_t t, float dt, const Sentidos &s) {
    Saidas o;
    bat += (s.bateria - bat) * fminf(1, dt / 0.5f);
    bool ligado = temCmd && t - ultimo < SEM_MENSAGEM;
    // Botão vermelho: para tudo e só volta quando o celular mandar parar e depois liberar
    if (!s.botaoSolto) { travado = true; viuParar = false; }
    else if (travado && ligado && viuParar && !cmd.parar) travado = false;
    // Bateria fraca: 5 s seguidos abaixo de 10,2 V fazem o robô dobrar o braço sozinho
    tBat = bat < 10.2f ? tBat + dt : fmaxf(0, tBat - dt);
    if (tBat > 5) semBateria = true;

    aviso = bat < 10.6f ? BATERIA_FRACA : NADA;
    bool podeAndar = false;
    if (travado) { estado = BOTAO; guardar = false; congela(dt); }
    else if (semBateria) { estado = chegou(DOBRADO) ? PODE_DESLIGAR : BATERIA; if (estado == BATERIA) dobra(dt); else { congela(dt); tFim += dt; if (tFim > 3) servos = false; } }
    else if (!ligado) { estado = SEM_CELULAR; guardar = false; congela(dt); }
    else if (cmd.parar) { estado = PARADO; guardar = false; congela(dt); }
    else if (guardar) { estado = GUARDANDO; servos = true; dobra(dt); if (chegou(DOBRADO)) guardar = false; }
    else if (!igual) {                  // o celular ainda não mostra a posição real: espera ele copiar a do robô
      estado = IGUALANDO; congela(dt); igual = true;
      for (int i = 0; i < NJ; i++) if (fabsf(cmd.j[i] - j[i]) > 6) igual = false;
    }
    else { estado = LIVRE; servos = true; podeAndar = true; segue(cmd.j, dt); }
    if (estado != LIVRE && estado != IGUALANDO) igual = false;

    rodas(podeAndar, dt, s, o);
    o.servos = servos; memcpy(o.j, j, sizeof j); memcpy(o.dir, dir, sizeof dir);
    return o;
  }

 private:
  Comando cmd; uint32_t ultimo = 0; bool temCmd = false, travado = false, viuParar = false, guardar = false, semBateria = false, igual = false;
  float tBat = 0, tFim = 0, alvoRoda[2] = {0}, integral[2] = {0}, tPresa[2] = {0}, tDescanso[2] = {0}, tRele = 0, tParado = 0, tTroca = 0, curva = 0, alvoAnda = 0; bool alinhado = true; int via = 0;

  static float lim(float v, float a, float b) { return v < a ? a : v > b ? b : v; }
  bool chegou(const float *q) { for (int i = 1; i < GARRA; i++) if (fabsf(j[i] - q[i]) > 0.3f) return false; return true; }   // a garra fica como está
  void congela(float dt) {              // freia cada junta sem tranco e segura
    float q[NJ]; for (int i = 0; i < NJ; i++) { float v = vel[i], d = JACE[i] * dt; vel[i] = fabsf(v) <= d ? 0 : v - copysignf(d, v); q[i] = lim(j[i] + vel[i] * dt, JMIN[i], JMAX[i]); }
    if (folga(q) >= fminf(FOLGA_MIN, folga(j))) memcpy(j, q, sizeof q); else memset(vel, 0, sizeof vel);
    via = 0;
  }
  // Um passo de cada junta em direção ao alvo, com velocidade e arranque limitados
  void aproxima(const float *q, float dt, float *novo) {
    for (int i = 0; i < NJ; i++) {
      float d = lim(q[i], JMIN[i], JMAX[i]) - j[i], v = sqrtf(2 * JACE[i] * fabsf(d)) * 0.8f;
      v = fminf(v, JVEL[i]); if (v * dt > fabsf(d)) v = fabsf(d) / dt;
      vel[i] = lim(copysignf(v, d), vel[i] - JACE[i] * dt, vel[i] + JACE[i] * dt);
      novo[i] = lim(j[i] + vel[i] * dt, JMIN[i], JMAX[i]);
    }
  }
  bool pode(const float *q, bool usaCarga) {
    float f = folga(q);
    if (f < FOLGA_MIN && f < folga(j) - 1e-4f) { aviso = LIMITE; return false; }
    if (usaCarga) { float b = esforco(q, CARGAS[carga]); if (b > 1 && b > esforco(j, CARGAS[carga]) + 1e-5f) { aviso = CARGA; return false; } }
    return true;
  }
  void segue(const float *q, float dt, bool usaCarga = true) {
    float n[NJ]; aproxima(q, dt, n);
    if (pode(n, usaCarga)) { memcpy(j, n, sizeof n); return; }
    // O movimento junto não cabe: tenta junta por junta, e as que não podem ficam paradas
    for (int i = 0; i < NJ; i++) { float u[NJ]; memcpy(u, j, sizeof j); u[i] = n[i]; if (pode(u, usaCarga)) j[i] = n[i]; else vel[i] = 0; }
  }
  // Dobrar: sobe pela passagem alta, inclina para trás e só então deita nos batentes
  void dobra(float dt) {
    float p[3][NJ]; memcpy(p[0], ALTO, sizeof ALTO); memcpy(p[1], DOBRADO, sizeof DOBRADO); memcpy(p[2], DOBRADO, sizeof DOBRADO);
    p[1][OMBRO] = 140;
    p[0][BASE] = p[1][BASE] = p[2][BASE] = j[BASE]; p[0][GARRA] = p[1][GARRA] = p[2][GARRA] = j[GARRA];
    if (via == 0 && j[OMBRO] > 120) via = 1;
    bool perto = true; for (int i = 1; i < GARRA; i++) if (fabsf(j[i] - p[via][i]) > 3) perto = false;
    if (perto && via < 2) via++;
    segue(p[via], dt, false);
  }
  static float anda(float de, float para, float passo) { return de + lim(para - de, -passo, passo); }
  void rodas(bool pode, float dt, const Sentidos &s, Saidas &o) {
    Braco g = geometria(j); float alcance = fabsf(g.ponta.x);
    float real[2] = {(s.roda[0] + s.roda[2]) / 2, (s.roda[1] + s.roda[3]) / 2};      // direito, esquerdo
    bool rodando = fmaxf(fabsf(real[0]), fabsf(real[1])) > 0.35f, soltou = fabsf(alvoAnda) < 0.02f;
    if (pode && !s.direcaoOk) { pode = false; aviso = SEM_DIRECAO; }

    // Que jeito de andar o celular pede. Parado por 1,5 s, ou com o braço em movimento, as rodas ficam em X: ele não rola
    float y = pode ? lim(cmd.v[0] / 100, -1, 1) : 0, x = pode ? lim(cmd.v[1] / 100, -1, 1) : 0;
    bool noLugar = !cmd.diagonal && fabsf(x) > 0.2f && fabsf(y) < (modo == NO_LUGAR ? 0.25f : 0.15f);
    bool quer = fabsf(y) > 0.02f || noLugar, bracoAnda = fabsf(vel[OMBRO]) > 5 || fabsf(vel[COTOVELO]) > 5;
    tParado = quer ? 0 : tParado + dt;
    Modo m = !pode || (!quer && (tParado > 1.5f || bracoAnda)) ? EM_X : !quer ? modo : noLugar ? NO_LUGAR : cmd.diagonal ? DIAGONAL : CURVA;
    if (m != modo) {                      // só troca o desenho das rodas depois de parar; se a ladeira o empurra, troca em 0,8 s
      tTroca += dt; y = x = 0;
      if ((soltou && !rodando) || (!pode && tTroca > 0.8f)) { modo = m; alinhado = false; curva = 0; tTroca = 0; }
    } else tTroca = 0;

    // Direção: todas as rodas giram em torno do mesmo ponto, então nenhuma arrasta
    if (modo == CURVA || modo == DIAGONAL) curva = anda(curva, quer && m == modo ? -x * CURVA_MAX : curva, 120 * dt);
    // Com o braço virado para o lado, o X é mais fechado: o apoio lateral fica mais largo e ele segura mais peso
    Direcao d = direcao(modo, modo == EM_X ? (fabsf(sinf(j[BASE] * RAD)) > 0.7f ? 20 : 0) : curva); float falta = 0;
    if (servos) for (int i = 0; i < 4; i++) { dir[i] = anda(dir[i], lim(d.ang[i], DIR_MIN[i], DIR_MAX[i]), DIR_VEL * dt); falta = fmaxf(falta, fabsf(d.ang[i] - dir[i])); }
    if (falta < 5) alinhado = true;

    // Velocidade: menos com o braço em movimento ou esticado, e nas curvas só até onde ele não tomba
    float teto = bracoAnda ? 0.6f : 1, lado = ACEL_LADO; if (alcance > 340) { teto = 0.45f; lado = 2; }
    float q = modo == NO_LUGAR ? -x * 0.5f : y, maior = fmaxf(fabsf(d.lado[0]), fabsf(d.lado[1])); if (modo == EM_X || !alinhado || m != modo) q = 0;
    teto = fminf(teto, sqrtf(lado * d.raio) / (VOLTAS_MAX * RODA_M)); if (maior > 1) teto = fminf(teto, 1 / maior);
    q = lim(q, -teto, teto);
    bool descansa = false; for (int k = 0; k < 2; k++) if (tDescanso[k] > 0) { tDescanso[k] -= dt; descansa = true; }
    if (descansa) { q = 0; aviso = RODA_PRESA; }
    float passo = (fabsf(q) < fabsf(alvoAnda) ? 2.4f : 1.3f) * (alcance > 340 ? 0.6f : 1) * dt; if (!pode) passo = 1;
    alvoAnda = anda(alvoAnda, q, passo);
    for (int k = 0; k < 2; k++) {
      alvoRoda[k] = alvoAnda * d.lado[k];
      float erro = alvoRoda[k] * VOLTAS_MAX - real[k];
      if (fabsf(alvoRoda[k]) < 0.01f) { integral[k] = 0; o.motor[k] = 0; tPresa[k] = 0; continue; }
      integral[k] = lim(integral[k] + erro * 0.33f * dt, -0.35f, 0.35f);
      o.motor[k] = lim(alvoRoda[k] + erro * 0.1f + integral[k], -1, 1);
      // Motor com força e roda parada por 0,7 s: solta por 1 s em vez de forçar
      tPresa[k] = fabsf(o.motor[k]) > 0.3f && fabsf(real[k]) < 0.15f ? tPresa[k] + dt : 0;
      if (tPresa[k] > 0.7f) { tPresa[k] = 0; tDescanso[k] = 1; integral[k] = 0; alvoAnda = 0; o.motor[0] = o.motor[1] = 0; break; }
    }
    // Os relés das rodas soltam depois que a corrente já caiu. Soltos, põem os motores em curto: isso também freia
    tRele = pode ? 0.3f : fmaxf(0, tRele - dt);
    o.rele = pode || tRele > 0; o.drivers = pode && o.rele;
  }
};

}  // namespace robo
