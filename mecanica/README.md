# Mecânica

`braco_movel.step`: o robô inteiro, com todas as peças separadas e nomeadas. Abre no Fusion, Onshape, FreeCAD e Inventor.

## Principais escolhas

- **Um motor por junta.** São seis servos: base, ombro, cotovelo, punho, giro da mão e garra. No ombro há um só servo de 150 kgf·cm, porque dois motores no mesmo eixo precisam andar sincronizados.
- **Garra paralela.** Um servo move dois dedos ligados por engrenagem. Abre cerca de 100 mm e tem borrachas de TPU com um V no meio.
- **Suspensão independente.** Cada roda tem braço, mola e amortecedor próprios.
- **Batentes na torre.** Com o braço dobrado, ele descansa em dois apoios de TPU e não cai quando a energia é desligada.

## Material

Peças impressas em PETG (cerca de 1.660 g) e TPU (cerca de 19 g). O robô completo pesa cerca de 5,4 kg.

## Antes de imprimir

- A posição do eixo do servo do ombro é uma estimativa. Meça o servo real e ajuste o berço.
- O braço nunca foi montado: imprima e confira os encaixes de uma junta antes de imprimir o resto.
