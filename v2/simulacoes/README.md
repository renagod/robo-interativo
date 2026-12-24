# Simulações, versão 2

As duas versões passaram pelos mesmos testes.

## Tombamento

Robô parado, braço todo esticado e peso solto de uma vez. Na versão 2, as rodas ficam em X, como o programa faz quando ele para.

| Direção | Versão 1 | Versão 2 |
| --- | --- | --- |
| À frente | segura 1,25 kg, tomba com 1,5 | segura 2 kg, tomba com 2,25 |
| Ao lado | segura 2,25 kg, tomba com 2,5 | segura 2,75 kg |

Com o braço de lado, o programa fecha o X para 20 graus, porque o apoio fica mais largo.

## Degrau

As duas versões sobem 50 mm e param no de 55 mm, com o braço dobrado. Com o braço esticado e sem carga, sobem 50 mm.

## Resistência das peças

| Peça | Situação | Margem | Meta |
| --- | --- | --- | --- |
| Berço do ombro | 1 kg na garra | 3,13 | 3 |
| Lateral do braço | 1 kg na garra | 3,12 | 3 |
| Antebraço | 1 kg na garra | 3,38 | 3 |
| Braço da suspensão | Batida numa roda | 2,21 | 2 |
| Manga da roda | Batida numa roda | 2,22 | 2 |
| Torre dos amortecedores | Batida numa roda | 2,26 | 2 |
| Lateral do chassi | Batida numa roda | 2,0 | 2 |
| Engrenagem da garra | Servo travado | 2,94 | 2 |
| Dedo da garra | Servo travado | 10 | 2 |

A batida é de 100 N para cima, 50 N para trás e 30 N de lado em uma roda só, cerca de duas vezes o peso do robô.

## Limites

São estimativas de computador para peças impressas. Teste as peças com carga antes de confiar nelas.
