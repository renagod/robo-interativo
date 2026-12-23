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

// Altura do próprio robô a uma distância r do centro, na direção para onde a base aponta
inline float alturaRobo(float r, float dir, float meiaLargura) {
  float lado = fabsf(r * sinf(dir)) + meiaLargura, frente = fabsf(r * cosf(dir)) - meiaLargura * fabsf(sinf(dir));
  float capo = cosf(dir) < 0 ? 153 : 138;
  if (r < 34) return 277;                                  // tampa do ombro
  if (r < 68) return 217;                                  // torre
  if (r < 165) return frente > 95 && lado < 103 ? capo : 197;   // suportes dos amortecedores
  if (r < 178) return capo;
  if (r < 292) return lado < 138 ? 0 : 134;                // entre as rodas o caminho é livre
  return 0;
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
  float m = comprimentoMao(j[GARRA]), aberta = 18 + 52 * sinf(j[GARRA] * RAD) + 12;
  for (int i = 0; i <= 16; i++) {
    float t = 30 + (m - 30) * i / 16, baixo, cima;
    if (t < 62) baixo = cima = 27;
    else if (t < 140) { baixo = 18 + 28 * sg; cima = 58 * cg; if (cima < baixo) cima = baixo; }
    else baixo = cima = 13 + (aberta > 13 ? (aberta - 13) * sg : 0);
    float meia = t < 62 ? 34 : t < 140 ? fmaxf(46, 60 * sg) : fmaxf(14, aberta * cg);
    ve({g.pun.x + t * c + baixo * s, g.pun.z + t * s - baixo * c}, true, meia);
    ve({g.pun.x + t * c - cima * s, g.pun.z + t * s + cima * c}, true, meia);
  }
  return f;
}
const float FOLGA_MIN = 5;

// Distância do cotovelo ao objeto que cada carga permite (cálculo da etapa 2: cotovelo até metade da força)
const int CARGAS[3] = {300, 500, 750};
const float ALCANCE[3] = {318, 243, 184};
inline float bracoDeCarga(const float *j) {
  Braco g = geometria(j); float m = comprimentoMao(j[GARRA]) - 39;
  return fabsf(g.pun.x + m * cosf(g.c) - g.cot.x);
}

// ---------- o que chega do celular
struct Comando { uint32_t n = 0; bool parar = false, guardar = false; float v[2] = {0, 0}; float j[NJ] = {0}; int carga = 0; };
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
  if (!lista(t, "\"v\"", k.v, 2) || !lista(t, "\"j\"", k.j, NJ)) return false;
  c = k; return true;
}

// ---------- o que o robô sente e o que ele manda fazer
struct Sentidos { bool botaoSolto = true; float bateria = 12; float roda[4] = {0}; };   // voltas por segundo: FD, FE, TD, TE
struct Saidas { float motor[2] = {0, 0}; bool rele = false, drivers = false, servos = false; float j[NJ]; };  // motor: -1 a 1

enum Estado { LIVRE = 0, PARADO = 1, BOTAO = 2, SEM_CELULAR = 3, GUARDANDO = 4, BATERIA = 5, PODE_DESLIGAR = 6, IGUALANDO = 7 };
enum Aviso { NADA = 0, LIMITE = 1, CARGA = 2, RODA_PRESA = 3, BATERIA_FRACA = 4 };

const float VOLTAS_MAX = 1.27f;         // JGB37-520 de 76 rpm
const uint32_t SEM_MENSAGEM = 400;      // ms

class Controle {
 public:
  float j[NJ], vel[NJ] = {0}, alvo[NJ];
  Estado estado = SEM_CELULAR; Aviso aviso = NADA; float bat = 12; int carga = 0;
  bool servos = false;

  Controle() { memcpy(j, DOBRADO, sizeof j); memcpy(alvo, j, sizeof j); }
  // Depois de um reinício do ESP32, o PCA9685 ainda segura os servos: continua de onde o braço está
  void retoma(const float *q) { for (int i = 0; i < NJ; i++) alvo[i] = j[i] = lim(q[i], JMIN[i], JMAX[i]); servos = true; }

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
    o.servos = servos; memcpy(o.j, j, sizeof j);
    return o;
  }

 private:
  Comando cmd; uint32_t ultimo = 0; bool temCmd = false, travado = false, viuParar = false, guardar = false, semBateria = false, igual = false;
  float tBat = 0, tFim = 0, alvoRoda[2] = {0}, integral[2] = {0}, tPresa[2] = {0}, tDescanso[2] = {0}, tRele = 0; int via = 0;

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
    if (usaCarga) { float b = bracoDeCarga(q); if (b > ALCANCE[carga] && b > bracoDeCarga(j) + 1e-4f) { aviso = CARGA; return false; } }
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
  void rodas(bool pode, float dt, const Sentidos &s, Saidas &o) {
    // Menos roda quando o braço faz força ou está esticado: protege o fusível e evita tombo
    float teto = 1; Braco g = geometria(j);
    if (fabsf(vel[OMBRO]) > 5 || fabsf(vel[COTOVELO]) > 5) teto = 0.6f;
    if (fabsf(g.ponta.x) > 340) teto = 0.45f;
    float real[2] = {(s.roda[0] + s.roda[2]) / 2, (s.roda[1] + s.roda[3]) / 2};      // direita, esquerda
    bool girando = false;
    for (int k = 0; k < 2; k++) {
      float q = pode ? lim(cmd.v[1 - k] / 100, -1, 1) * teto : 0;                    // v chega como [esquerda, direita]
      if (tDescanso[k] > 0) { tDescanso[k] -= dt; q = 0; aviso = RODA_PRESA; }
      float passo = (fabsf(q) < fabsf(alvoRoda[k]) ? 4.0f : 2.2f) * dt; if (!pode) passo = 1;
      alvoRoda[k] += lim(q - alvoRoda[k], -passo, passo);
      float quer = alvoRoda[k] * VOLTAS_MAX, erro = quer - real[k];
      if (fabsf(alvoRoda[k]) < 0.02f) { integral[k] = 0; o.motor[k] = 0; tPresa[k] = 0; continue; }
      integral[k] = lim(integral[k] + erro * 1.2f * dt, -0.35f, 0.35f);
      o.motor[k] = lim(alvoRoda[k] + erro * 0.35f + integral[k], -1, 1); girando = true;
      // Motor com força e roda parada por 0,7 s: solta por 1 s em vez de forçar
      tPresa[k] = fabsf(o.motor[k]) > 0.3f && fabsf(real[k]) < 0.06f ? tPresa[k] + dt : 0;
      if (tPresa[k] > 0.7f) { tPresa[k] = 0; tDescanso[k] = 1; integral[k] = 0; alvoRoda[k] = 0; o.motor[k] = 0; }
    }
    // O relé das rodas só abre depois que a corrente já caiu
    tRele = pode ? 0.3f : fmaxf(0, tRele - dt);
    o.rele = pode || tRele > 0; o.drivers = pode && o.rele; (void)girando;
  }
};

}  // namespace robo
