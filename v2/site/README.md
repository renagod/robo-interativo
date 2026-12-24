# Página do projeto

A página cabe em uma tela no computador: abas e carrossel embaixo, quadro no centro e ficha à direita. No celular, os blocos ficam um abaixo do outro.

As cores são preto, amarelo e branco. O palco fica amarelo nos quadros com o robô 3D e preto nos quadros de dados e desenhos (lista `PRETO` em `app.js`). No computador, o carrossel começa andando sozinho e para no primeiro clique, tecla ou rolagem.

| Arquivo | O que faz |
| --- | --- |
| `dados.js` | Todos os textos, em português e inglês, e a lista de quadros |
| `palcos.js` | O que aparece em cada tipo de quadro |
| `motor.js` | O robô em 3D, usado por vários quadros |
| `app.js` | Abas, carrossel, busca, apresentação, tema e idioma |
| `estilo.css` | Visual |

## Acrescentar um quadro

1. Em `dados.js`, copie um item de `QUADROS` e troque os textos. Os tipos de quadro prontos são `modelo`, `garra`, `ombro`, `suspensao`, `aberto`, `simulador`, `terreno`, `tomba`, `barras`, `pontos`, `desenho`, `app`, `protecoes`, `lista`, `partilha`, `arquivos` e `ficha`.
2. Coloque a miniatura em `img/quadros/`, com o `id` do quadro como nome. Se houver uma animação, salve como `id-vivo.webp` e inclua o `id` na lista `VIVOS` em `app.js`: ela toca quando o cartão está ativo.

## Atalhos

← → quadros · ↑ ↓ ou 1 a 5 abas · Ctrl+K busca · P apresentação · T tema · L idioma
