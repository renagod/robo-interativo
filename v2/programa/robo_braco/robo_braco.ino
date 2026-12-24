/*
  Braço robótico móvel: programa do ESP32
  Placa: ESP32 Dev Module. Pacote "esp32" da Espressif 3.3.x. Biblioteca "WebSockets", de Markus Sattler.

  O robô cria o próprio Wi-Fi e mostra o controle em http://192.168.4.1
  As regras de movimento e proteção estão em controle.h; o que se ajusta está em config.h.
  No monitor serial (115200), digite "ajuda" para testar cada parte antes de montar.

  Este arquivo só abre o projeto no Arduino IDE. O programa está em programa.cpp, na aba ao lado.
*/
