# Programa

| Pasta | O que é |
| --- | --- |
| [`robo_braco/`](robo_braco) | Programa do ESP32 (Arduino). Comece pelo [`LEIA-ME.txt`](robo_braco/LEIA-ME.txt) |
| [`app/`](app) | App de controle, em uma página só. [Abrir no navegador](https://renagod.github.io/robo-interativo/programa/app/) |
| [`testes/`](testes) | Testes automáticos, com motores, bateria e botão simulados |
| [`programa_esp32.zip`](programa_esp32.zip) | A pasta `robo_braco` pronta para baixar |

## Como funciona

O ESP32 cria uma rede Wi-Fi e entrega o app ao celular. O app manda os comandos 20 vezes por segundo, e o robô responde com a posição, a bateria e os avisos. As regras de proteção estão em `controle.h` e valem mesmo se o app falhar.

## Rodar os testes

```
cd programa/testes
g++ -shared -fPIC -O2 -o ponte.so ponte.cpp
python testes.py
```

## Antes de gravar

- Troque a senha do Wi-Fi em `config.h`.
- O programa compila com o pacote esp32 3.3.13 e a biblioteca WebSockets 2.7.3, mas nunca rodou em um ESP32 real.
