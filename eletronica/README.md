# Eletrônica

| Arquivo | O que é |
| --- | --- |
| [`esquema_placa_controle.pdf`](esquema_placa_controle.pdf) | Esquema elétrico |
| [`diagrama_de_ligacao.pdf`](diagrama_de_ligacao.pdf) | Como ligar bateria, fusíveis, relés, motores e servos |
| [`placa_controle/`](placa_controle) | Projeto do KiCad 7, arquivos de fabricação (`gerber/`) e lista de componentes |
| [`placa_controle_kicad.zip`](placa_controle_kicad.zip) | Tudo acima em um arquivo só, com a placa em 3D |

![Placa de controle em 3D](../img/placa.webp)

A placa tem 96 × 53 mm e duas camadas. Ela leva um ESP32, um PCA9685 para os servos e os conectores dos motores, sensores e relés. A pinagem está em [`placa_controle/LEIA-ME.txt`](placa_controle/LEIA-ME.txt).

## Segurança

- O botão vermelho corta só as rodas. Os servos continuam ligados, para o braço não cair.
- Fusíveis: 20 A geral, 10 A no servo do ombro e 3 A na placa.

## Estado

A placa ainda não foi fabricada nem testada. A verificação de regras do KiCad não encontrou erros, mas o ERC do KiCad ainda precisa ser rodado. Peça a revisão de alguém com experiência em eletrônica antes de fabricar, e leia os avisos do `LEIA-ME.txt` antes de ligar a bateria LiPo.
