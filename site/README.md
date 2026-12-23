# Página do projeto

A página cabe em uma tela no computador: abas e carrossel embaixo, quadro no centro e ficha à direita. No celular, os blocos ficam um abaixo do outro.

| Arquivo | O que faz |
| --- | --- |
| `dados.js` | Todos os textos, em português e inglês, e a lista de quadros |
| `palcos.js` | O que aparece em cada tipo de quadro |
| `motor.js` | O robô em 3D, usado por vários quadros |
| `app.js` | Abas, carrossel, busca, apresentação, tema e idioma |
| `estilo.css` | Visual, com a mesma base do [portfólio](https://renato-santana-filho.github.io/) |

## Acrescentar um quadro

1. Em `dados.js`, copie um item de `QUADROS` e troque os textos. Os tipos de quadro prontos são `modelo`, `garra`, `ombro`, `suspensao`, `aberto`, `simulador`, `terreno`, `tomba`, `barras`, `pontos`, `desenho`, `app`, `protecoes`, `lista`, `partilha`, `arquivos` e `ficha`.
2. Coloque a miniatura em `img/quadros/`, com o `id` do quadro como nome.

## Atalhos

← → quadros · ↑ ↓ ou 1 a 5 abas · Ctrl+K busca · P apresentação · T tema · L idioma
