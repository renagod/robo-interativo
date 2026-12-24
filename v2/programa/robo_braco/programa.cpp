// Programa principal: liga os pinos, o Wi-Fi e o celular às regras de controle.h
#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <WebSocketsServer.h>
#include <Wire.h>
#include <driver/pulse_cnt.h>
#include <esp_task_wdt.h>
#include "config.h"
#include "controle.h"
#include "pagina.h"

using namespace robo;
Controle controle;
WebServer http(80);
WebSocketsServer ws(81);
int piloto = -1;                    // só um celular comanda por vez
bool bancada = false;               // modo de teste pelo monitor serial

// ---------- PCA9685: gera o sinal dos servos sozinho, mesmo se o ESP32 reiniciar
const uint8_t PCA = 0x40;            // na placa: braço. O de endereço PCA_DIRECAO é o módulo dos servos da direção
bool pcaOk = false, direcaoOk = false;
bool pcaEscreve(uint8_t reg, const uint8_t *d, int n, uint8_t qual = PCA) { Wire.beginTransmission(qual); Wire.write(reg); Wire.write(d, n); return Wire.endTransmission() == 0; }
bool pcaEscreve(uint8_t reg, uint8_t v, uint8_t qual = PCA) { return pcaEscreve(reg, &v, 1, qual); }
int pcaLe(uint8_t reg, uint8_t qual = PCA) { Wire.beginTransmission(qual); Wire.write(reg); if (Wire.endTransmission(false) || Wire.requestFrom(qual, (uint8_t)1) != 1) return -1; return Wire.read(); }
const float US_POR_PASSO = 122 * 4 / 100.0f;      // com PRE_SCALE = 121, em 50 Hz

float pulso(const Servo &s, float ang) {
  return constrain(s.centro + s.sentido * (ang - s.meio) * 2000.0f / s.curso, 500.0f, 2500.0f);
}
float angulo(const Servo &s, float us) { return s.meio + s.sentido * (us - s.centro) * s.curso / 2000.0f; }
bool servoPulso(int canal, float us, uint8_t qual = PCA) {
  uint16_t fim = us <= 0 ? 0 : (uint16_t)lroundf(us / US_POR_PASSO);
  uint8_t d[4] = {0, 0, (uint8_t)(fim & 255), (uint8_t)(us <= 0 ? 0x10 : fim >> 8)};   // 0x10: saída desligada
  return pcaEscreve(6 + 4 * canal, d, 4, qual);
}
// Se o PCA9685 já estava ligado, o ESP32 só reiniciou: lê onde os servos estão e continua dali
bool pcaRetoma(uint8_t qual, const Servo *s, int n, float *q) {
  int modo = pcaLe(0x00, qual); if (modo < 0 || modo & 0x10 || pcaLe(0xFE, qual) != 121) return false;
  for (int i = 0; i < n; i++) {
    int r = 6 + 4 * s[i].canal, a = pcaLe(r + 2, qual), b = pcaLe(r + 3, qual);
    if (a < 0 || b < 0 || b & 0x10 || (a | b << 8) < 90) return false;
    q[i] = angulo(s[i], (a | (b & 15) << 8) * US_POR_PASSO);
  }
  return true;
}
void pcaZera(uint8_t qual) {
  pcaEscreve(0x00, 0x10, qual); pcaEscreve(0xFE, 121, qual); pcaEscreve(0x01, 0x04, qual); pcaEscreve(0x00, 0x20, qual); delay(1);
  for (int c = 0; c < 16; c++) servoPulso(c, 0, qual);
}
void pcaInicia() {
  float q[NJ];
  pcaOk = pcaLe(0x00) >= 0; direcaoOk = pcaLe(0x00, PCA_DIRECAO) >= 0;
  if (!pcaOk) Serial.println("ERRO: o PCA9685 da placa não respondeu. Confira SDA, SCL e os 3,3 V.");
  if (!direcaoOk) Serial.println("ERRO: o módulo da direção não respondeu. Confira J20 e o jumper A0. As rodas ficam travadas.");
  if (pcaOk) { if (pcaRetoma(PCA, SERVOS, NJ, q)) { controle.retoma(q); Serial.println("ESP32 reiniciou: braço mantido onde estava."); } else pcaZera(PCA); }
  if (direcaoOk) { if (pcaRetoma(PCA_DIRECAO, DIRECAO, 4, q)) controle.retomaDirecao(q); else pcaZera(PCA_DIRECAO); }
}

// ---------- rodas, encoders, sonar, tensões
pcnt_unit_handle_t conta[4]; int antes[4]; float roda[4];
void encodersInicia() {
  for (int i = 0; i < 4; i++) {
    pcnt_unit_config_t u = {}; u.low_limit = -30000; u.high_limit = 30000; u.flags.accum_count = 1;
    ESP_ERROR_CHECK(pcnt_new_unit(&u, &conta[i]));
    pcnt_glitch_filter_config_t f = {}; f.max_glitch_ns = 1000; pcnt_unit_set_glitch_filter(conta[i], &f);
    for (int k = 0; k < 2; k++) {
      pcnt_chan_config_t c = {}; c.edge_gpio_num = PIN_ENC[i][k]; c.level_gpio_num = PIN_ENC[i][1 - k];
      pcnt_channel_handle_t h; ESP_ERROR_CHECK(pcnt_new_channel(conta[i], &c, &h));
      auto sobe = k ? PCNT_CHANNEL_EDGE_ACTION_INCREASE : PCNT_CHANNEL_EDGE_ACTION_DECREASE, desce = k ? PCNT_CHANNEL_EDGE_ACTION_DECREASE : PCNT_CHANNEL_EDGE_ACTION_INCREASE;
      pcnt_channel_set_edge_action(h, sobe, desce);
      pcnt_channel_set_level_action(h, PCNT_CHANNEL_LEVEL_ACTION_KEEP, PCNT_CHANNEL_LEVEL_ACTION_INVERSE);
    }
    pcnt_unit_add_watch_point(conta[i], 30000); pcnt_unit_add_watch_point(conta[i], -30000);
    pcnt_unit_enable(conta[i]); pcnt_unit_clear_count(conta[i]); pcnt_unit_start(conta[i]);
  }
}
void encodersLe(float dt) {
  for (int i = 0; i < 4; i++) {
    int n = 0; pcnt_unit_get_count(conta[i], &n); int d = n - antes[i]; antes[i] = n;
    roda[i] += (SENTIDO_ENC[i] * d / PULSOS_POR_VOLTA / dt - roda[i]) * 0.25f;
  }
}
// Driver Pololu G2 18v17: um fio dá a força (PWM) e o outro, o sentido (DIR). Com força zero ele freia
void motor(int lado, float f) {
  int d = (int)(constrain(f * SENTIDO_MOTOR[lado], -1.0f, 1.0f) * 1000);
  digitalWrite(lado ? PIN_ESQ_L : PIN_DIR_L, d < 0); ledcWrite(lado ? PIN_ESQ_R : PIN_DIR_R, abs(d));
}
volatile uint32_t ecoSobe = 0, ecoLargura = 0;
void IRAM_ATTR eco() { uint32_t t = micros(); if (digitalRead(PIN_ECO)) ecoSobe = t; else if (ecoSobe) { ecoLargura = t - ecoSobe; ecoSobe = 0; } }
float distancia = -1;               // cm; negativo quando não há obstáculo
void sonar() {
  static uint32_t ult = 0; if (millis() - ult < 80) return; ult = millis();
  uint32_t w = ecoLargura; ecoLargura = 0; distancia = w > 100 && w < 17500 ? w / 58.0f : -1;
  digitalWrite(PIN_TRIG, HIGH); delayMicroseconds(10); digitalWrite(PIN_TRIG, LOW);
}
float volts(int pino) { uint32_t s = 0; for (int i = 0; i < 8; i++) s += analogReadMilliVolts(pino); return s / 8000.0f * BATERIA_GANHO; }

// ---------- conversa com o celular
void recebe(uint8_t id, WStype_t tipo, uint8_t *d, size_t n) {
  if (tipo == WStype_CONNECTED) { if (piloto < 0) piloto = id; else ws.sendTXT(id, "{\"ocupado\":1}"); }
  else if (tipo == WStype_DISCONNECTED) { if (piloto == id) piloto = -1; }
  else if (tipo == WStype_TEXT && n < 400) {
    if (piloto < 0) piloto = id;
    Comando c; if (piloto == id && !bancada && leComando((const char *)d, c)) controle.recebe(c, millis());
  }
}
void conta_ao_celular() {
  static uint32_t ult = 0; if (piloto < 0 || millis() - ult < 100) return; ult = millis();
  char t[240]; const float *j = controle.j; char dist[12] = "null"; if (distancia >= 0) snprintf(dist, sizeof dist, "%.0f", distancia);
  int n = snprintf(t, sizeof t, "{\"bat\":%.2f,\"dist\":%s,\"est\":%d,\"av\":%d,\"modo\":%d,\"j\":[%.1f,%.1f,%.1f,%.1f,%.1f,%.1f]}", controle.bat, dist, controle.estado, controle.aviso, controle.modo, j[0], j[1], j[2], j[3], j[4], j[5]);
  ws.sendTXT(piloto, t, n);
}
void led() {                        // aceso: pronto. Pisca devagar: sem celular. Rápido: parado. Dois toques: pode desligar
  uint32_t t = millis(); bool a = true;
  if (controle.estado == PODE_DESLIGAR) a = t % 1200 < 120 || (t % 1200 > 240 && t % 1200 < 360);
  else if (controle.estado == BOTAO || controle.estado == PARADO || controle.estado == BATERIA) a = t % 250 < 125;
  else if (controle.estado == SEM_CELULAR) a = t % 1500 < 200;
  digitalWrite(PIN_LED, !a);
}

// ---------- testes de bancada pelo monitor serial
void serial() {
  static String l; while (Serial.available()) {
    char c = Serial.read(); if (c != '\n' && c != '\r') { if (l.length() < 60) l += c; continue; } if (!l.length()) continue;
    int a = 0, b = 0;
    if (l == "ajuda") Serial.println("ver              mostra bateria, botão, encoders e sonar\nbancada          libera os testes (rodas fora do chão e braço apoiado)\nservo CANAL US   servo do braço: pulso de 500 a 2500, ex.: servo 0 1500\nvira RODA GRAUS  servo da direção: 0 frente dir., 1 frente esq., 2 trás dir., 3 trás esq.; ex.: vira 1 0\nsolta            desliga o sinal dos servos\nroda LADO FORÇA  0 = direita, 1 = esquerda, de -60 a 60 %, por 1 s\nsair             volta ao normal, reiniciando");
    else if (l == "ver") Serial.printf("bateria %.2f V | botão %s | encoders %d %d %d %d | sonar %.0f cm | braço %s | direção %s\n", volts(PIN_BATERIA), volts(PIN_BOTAO) > 6 ? "solto" : "APERTADO", antes[0], antes[1], antes[2], antes[3], distancia, pcaOk ? "ok" : "SEM RESPOSTA", direcaoOk ? "ok" : "SEM RESPOSTA");
    else if (l == "bancada") { bancada = true; Serial.println("Modo bancada. O celular não comanda até você digitar sair."); }
    else if (l == "sair") { for (int c = 0; c < 16; c++) { servoPulso(c, 0); servoPulso(c, 0, PCA_DIRECAO); } ESP.restart(); }
    else if (!bancada) Serial.println("Digite ajuda. Para mover algo, digite bancada antes.");
    else if (l == "solta") { for (int c = 0; c < 16; c++) { servoPulso(c, 0); servoPulso(c, 0, PCA_DIRECAO); } Serial.println("servos soltos"); }
    else if (sscanf(l.c_str(), "servo %d %d", &a, &b) == 2 && a >= 0 && a < 7 && b >= 500 && b <= 2500) { servoPulso(a, b); Serial.printf("canal %d em %d us\n", a, b); }
    else if (sscanf(l.c_str(), "vira %d %d", &a, &b) == 2 && a >= 0 && a < 4 && b >= DIR_MIN[a] && b <= DIR_MAX[a]) { servoPulso(DIRECAO[a].canal, pulso(DIRECAO[a], b), PCA_DIRECAO); Serial.printf("roda %d virada em %d graus\n", a, b); }
    else if (sscanf(l.c_str(), "roda %d %d", &a, &b) == 2 && a >= 0 && a < 2 && abs(b) <= 60) {
      if (volts(PIN_BOTAO) < 6) Serial.println("O botão vermelho está apertado.");
      else { int x = antes[a], y = antes[a + 2]; digitalWrite(PIN_RELE, HIGH); delay(150); digitalWrite(PIN_DRIVERS, HIGH); motor(a, b / 100.0f); uint32_t t = millis(); while (millis() - t < 1000 && volts(PIN_BOTAO) > 6) { delay(10); esp_task_wdt_reset(); } motor(a, 0); digitalWrite(PIN_DRIVERS, LOW); encodersLe(1); digitalWrite(PIN_RELE, LOW); Serial.printf("encoders: frente %d, trás %d\n", antes[a] - x, antes[a + 2] - y); }
    } else Serial.println("Não entendi. Digite ajuda.");
    l = "";
  }
}

void setup() {
  pinMode(PIN_DRIVERS, OUTPUT); digitalWrite(PIN_DRIVERS, LOW); pinMode(PIN_RELE, OUTPUT); digitalWrite(PIN_RELE, LOW);
  pinMode(PIN_SERVOS, OUTPUT); digitalWrite(PIN_SERVOS, LOW); pinMode(PIN_LED, OUTPUT); pinMode(PIN_TRIG, OUTPUT); pinMode(PIN_ECO, INPUT);
  Serial.begin(115200);
  for (int p : {PIN_DIR_R, PIN_ESQ_R}) { ledcAttach(p, 18000, 10); ledcWrite(p, 0); }
  for (int p : {PIN_DIR_L, PIN_ESQ_L}) { pinMode(p, OUTPUT); digitalWrite(p, LOW); }
  Wire.begin(PIN_SDA, PIN_SCL, 400000); Wire.setTimeOut(5); pcaInicia();
  encodersInicia(); attachInterrupt(digitalPinToInterrupt(PIN_ECO), eco, CHANGE);
  controle.bat = volts(PIN_BATERIA);

  WiFi.mode(WIFI_AP); WiFi.setSleep(false);
  if (!WiFi.softAP(WIFI_NOME, WIFI_SENHA, 6, 0, 2)) Serial.println("ERRO: a senha do Wi-Fi precisa de 8 caracteres ou mais.");
  http.on("/", [] { http.sendHeader("Content-Encoding", "gzip"); http.sendHeader("Cache-Control", "no-cache"); http.send_P(200, "text/html; charset=utf-8", (const char *)PAGINA, sizeof PAGINA); });
  http.onNotFound([] { http.sendHeader("Location", "http://192.168.4.1/"); http.send(302, "text/plain", ""); });
  http.begin(); ws.begin(); ws.onEvent(recebe); ws.enableHeartbeat(1000, 800, 2);

  esp_task_wdt_config_t w = {}; w.timeout_ms = 1500; w.trigger_panic = true; esp_task_wdt_reconfigure(&w); esp_task_wdt_add(NULL);
  Serial.printf("Robô pronto. Wi-Fi %s, controle em http://%s\n", WIFI_NOME, WiFi.softAPIP().toString().c_str());
}

void loop() {
  static uint32_t ult = micros();
  esp_task_wdt_reset(); http.handleClient(); ws.loop(); serial(); sonar(); led();
  uint32_t agora = micros(), d = agora - ult; if (d < 10000) return; ult = agora;     // 100 vezes por segundo
  float dt = fminf(d / 1e6f, 0.05f); encodersLe(d / 1e6f);
  if (bancada) return;
  Sentidos s; s.bateria = volts(PIN_BATERIA); s.botaoSolto = volts(PIN_BOTAO) > 6; s.direcaoOk = direcaoOk; memcpy(s.roda, roda, sizeof roda);
  Saidas o = controle.passo(millis(), dt, s);
  digitalWrite(PIN_RELE, o.rele); digitalWrite(PIN_DRIVERS, o.drivers); motor(0, o.motor[0]); motor(1, o.motor[1]);
  static bool ligados = false; static uint32_t tServo = 0;
  if (o.servos && millis() - tServo >= 20) { tServo = millis(); bool ok = true; for (int i = 0; i < NJ; i++) ok &= servoPulso(SERVOS[i].canal, pulso(SERVOS[i], o.j[i])); pcaOk = ok;
    ok = true; for (int i = 0; i < 4; i++) ok &= servoPulso(DIRECAO[i].canal, pulso(DIRECAO[i], o.dir[i]), PCA_DIRECAO); direcaoOk = ok; ligados = true; }
  if (!o.servos && ligados) { ligados = false; for (int i = 0; i < NJ; i++) servoPulso(SERVOS[i].canal, 0); for (int i = 0; i < 4; i++) servoPulso(DIRECAO[i].canal, 0, PCA_DIRECAO); }
  conta_ao_celular();
}
