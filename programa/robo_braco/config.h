// Tudo o que você pode precisar mudar está neste arquivo.
#pragma once

// ---------- Wi-Fi que o robô cria. TROQUE a senha antes de gravar (mínimo de 8 letras ou números).
#define WIFI_NOME  "Braco-Movel"
#define WIFI_SENHA "troque-esta-senha"

// ---------- Pinos do ESP32 (os mesmos da placa de controle v2)
#define PIN_BATERIA 36
#define PIN_BOTAO   39
#define PIN_DIR_R   25
#define PIN_DIR_L   26
#define PIN_ESQ_R   27
#define PIN_ESQ_L   14
#define PIN_DRIVERS 13
#define PIN_SDA     21
#define PIN_SCL     22
#define PIN_SERVOS  16     // OE do PCA9685: em nível baixo, os servos recebem sinal
#define PIN_RELE     4
#define PIN_TRIG     5
#define PIN_ECO      2
#define PIN_LED     15     // aceso em nível baixo

// Encoders: A e B de cada roda, na ordem frente direita, frente esquerda, trás direita, trás esquerda
const int PIN_ENC[4][2] = {{34, 35}, {32, 33}, {23, 19}, {18, 17}};
// Troque o sinal da roda que contar para trás quando o robô anda para a frente
const int SENTIDO_ENC[4] = {1, 1, 1, 1};
const float PULSOS_POR_VOLTA = 11 * 131 * 4;   // JGB37-520 com redução 1:131, lendo as quatro bordas

// Troque para -1 o lado que girar ao contrário
const int SENTIDO_MOTOR[2] = {1, -1};          // direita, esquerda

// ---------- Servos
// centro: pulso, em microssegundos, com a junta no ângulo "meio"
// curso:  quantos graus o servo gira de 500 a 2500 us (180 ou 270, conforme a versão comprada)
// sentido: 1 ou -1
struct Servo { int canal; float meio, centro, curso; int sentido; };
const Servo SERVOS[6] = {
  /* base     */ {0,   0,    1500, 270,  1},
  /* ombro    */ {1,  90,    1500, 270,  1},
  /* cotovelo */ {2, -60,    1500, 180,  1},
  /* punho    */ {3, -15,    1500, 180,  1},
  /* giro     */ {4,   0,    1500, 180,  1},
  /* garra    */ {5,  23.1f, 1500, 180, -1},
};

// Divisor da bateria: 82k e 27k. Ajuste "ganho" comparando com um multímetro.
const float BATERIA_GANHO = (82.0f + 27.0f) / 27.0f;
