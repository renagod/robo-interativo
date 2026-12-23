# Simulações

| Simulação | Onde ver |
| --- | --- |
| Circuito com terreno, objetos e tombamento | [Simulador](https://renagod.github.io/robo-interativo/simulador/) |
| Terreno difícil, com o robô andando sozinho | [Quadro "Terreno difícil"](https://renagod.github.io/robo-interativo/#terreno) |
| Tombamento com peso na garra | [Quadro "Teste de tombamento"](https://renagod.github.io/robo-interativo/#tombamento) |
| Resistência das peças | Tabela abaixo |

## Tombamento

Robô de 5,4 kg parado, com o braço todo esticado e o peso solto de uma vez.

| Direção | Aguenta | Tomba |
| --- | --- | --- |
| À frente | 1,25 kg | 1,5 kg |
| Ao lado | 2,5 kg | 3 kg |

O cotovelo cede antes: com o braço esticado, o servo trava com cerca de 940 g. Por isso o programa limita a carga a 300 g com o braço esticado, 500 g até 24 cm do cotovelo e 750 g até 18 cm.

## Degrau

| Situação | Sobe | Não sobe |
| --- | --- | --- |
| Braço dobrado | 45 mm | 50 mm |
| Braço esticado, com 500 g | 30 mm | 40 mm |

## Resistência das peças

Margem é quantas vezes a peça aguenta a carga do teste. Um tranco de 3 g equivale a três vezes o peso do robô.

| Peça | Situação | Margem | Meta |
| --- | --- | --- | --- |
| Berço do ombro | 500 g na garra | 3,21 | 3 |
| Lateral do braço | 500 g na garra | 4,64 | 3 |
| Lateral do chassi | Tranco de 3 g | 4,35 | 3 |
| Braço da suspensão | Buraco a 3 g | 3,18 | 3 |
| Torre dos amortecedores | Tranco de 3 g | 3,22 | 3 |
| Braço dentado da garra | Servo travado | 4,7 | 2 |
| Dedo da garra | Servo travado | 16 | 2 |

## Limites

São estimativas de computador para peças em PETG. Impressão real varia com a orientação das camadas, o preenchimento e a temperatura. Teste as peças com carga antes de confiar nelas.

O teste interativo usa a mesma física do simulador, escrita em [`simulador/fisica.js`](../simulador/fisica.js): corpo rígido sobre quatro rodas com suspensão. Os números das tabelas vêm dos testes feitos no modelo 3D do projeto. No tombamento, as duas simulações dão o mesmo resultado.
