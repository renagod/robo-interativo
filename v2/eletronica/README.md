# Eletrônica

| Arquivo | O que é |
| --- | --- |
| [`esquema_placa_controle.pdf`](esquema_placa_controle.pdf) | Esquema elétrico |
| [`diagrama_de_ligacao.pdf`](diagrama_de_ligacao.pdf) | Como ligar bateria, fusíveis, relés, motores, servos e direção |
| [`placa_controle/`](placa_controle) | Projeto do KiCad 7, arquivos de fabricação (`gerber/`) e lista de componentes |
| [`placa_controle_kicad.zip`](placa_controle_kicad.zip) | Tudo acima em um arquivo só |

![Placa de controle em 3D](../img/placa.webp)

A placa é a da versão 1, na revisão 3: o conector do cotovelo leva só sinal, porque o servo novo usa 12 V. Ela tem 96 × 53 mm e duas camadas. Ela leva um ESP32, um PCA9685 para os servos e os conectores dos motores, sensores e relés. A pinagem está em [`placa_controle/LEIA-ME.txt`](placa_controle/LEIA-ME.txt).

## Segurança

- O botão vermelho solta dois relés, que tiram os motores do circuito e os põem em curto, o que freia. As rodas viram em X. O braço continua ligado, para não cair.
- Fusíveis: 40 A geral, 25 A nas rodas, quatro de 10 A no braço e na direção e 3 A na placa. Uma roda travada não corta a energia do braço.
- Os quatro servos da direção têm conversor próprio e um módulo PCA9685 pronto, ligado ao conector I2C da placa.

## Estado

A placa ainda não foi fabricada nem testada. A verificação de regras do KiCad (DRC) não encontrou erros, só quatro avisos de texto na borda e um sobre um furo, e o esquema bate com a placa pino a pino, mas o ERC do KiCad ainda precisa ser rodado. Peça a revisão de alguém com experiência em eletrônica antes de fabricar, e leia os avisos do `LEIA-ME.txt` antes de ligar a bateria LiPo.
