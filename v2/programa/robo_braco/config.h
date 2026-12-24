// Tudo o que você pode precisar mudar está neste arquivo.
#pragma once

// ---------- Wi-Fi que o robô cria. TROQUE a senha antes de gravar (mínimo de 8 letras ou números).
#define WIFI_NOME  "Braco-Movel"
#define WIFI_SENHA "troque-esta-senha"

// ---------- Pinos do ESP32 (os mesmos da placa de controle v3)
#define PIN_BATERIA 36
#define PIN_BOTAO   39
#define PIN_DIR_R   25     // fio RPWM da placa: vai em PWM do driver G2 da direita
#define PIN_DIR_L   26     // fio LPWM da placa: vai em DIR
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
const float PULSOS_POR_VOLTA = 48 * 34.014f;   // Pololu 4844: 48 bordas por volta do motor, redução 34,014:1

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
  /* cotovelo */ {2, -60,    1500, 270,  1},
  /* punho    */ {3, -15,    1500, 180,  1},
  /* giro     */ {4,   0,    1500, 180,  1},
  /* garra    */ {5,  23.1f, 1500, 180, -1},
};

// ---------- Direção: um servo sobre cada roda, no módulo PCA9685 de endereço 0x41 (jumper A0 soldado)
// Ordem: frente direita, frente esquerda, trás direita, trás esquerda. Ângulo positivo: roda virada para a esquerda.
// Com 1500 us, a roda fica no ângulo "meio", não reta: é o centro do curso de cada uma.
#define PCA_DIRECAO 0x41
const Servo DIRECAO[4] = {
  {0,  10.5f, 1500, 180, 1},
  {1, -10.5f, 1500, 180, 1},
  {2, -10.5f, 1500, 180, 1},
  {3,  10.5f, 1500, 180, 1},
};

// Divisor da bateria: 82k e 27k. Ajuste "ganho" comparando com um multímetro.
const float BATERIA_GANHO = (82.0f + 27.0f) / 27.0f;
