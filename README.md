# Braço robótico móvel

Braço de seis juntas sobre quatro rodas com suspensão, para andar em asfalto, cascalho e terreno esburacado e pegar objetos pelo caminho.

- **Versão 2, com rodas que esterçam:** https://renagod.github.io/robo-interativo/v2/ (arquivos em [`v2/`](v2))
- **Página do projeto, com 18 quadros interativos:** https://renagod.github.io/robo-interativo/
- **Simulador:** https://renagod.github.io/robo-interativo/simulador/

![Robô pegando um objeto no simulador](img/simulador.jpg)

## Pilotar com o celular

1. Abra o simulador no computador.
2. Aponte a câmera do celular para o código que aparece na tela.
3. O celular vira o controle: uma alavanca dirige, e uma chave alterna entre o braço automático, com um botão que pega e entrega, e o controle total de cada junta. A pista fica no computador.

O controle é compartilhado: a pessoa dirige e decide, e o robô cuida dos movimentos finos do braço. O controle completo continua disponível, na chave do celular ou no teclado. No controle total, o computador mostra também a câmera da garra.

Também funciona só no celular, ou só no computador.

No circuito, o robô sente o que encosta: empurra e é freado pelos objetos, bate nos pneus e no portal, e volta sozinho às rodas se tombar. Cada chão tem aderência, som e marcas próprias. O tempo das quatro entregas fica registrado; cada cone derrubado soma 2 segundos. As texturas ficam prontas em `simulador/texturas/`, junto com os programas que as geram (`gera.js` e `chao.js`); céu e sons são feitos na hora.

A ligação entre os aparelhos é direta (WebRTC). O serviço público do [PeerJS](https://peerjs.com) é usado só para um aparelho encontrar o outro.

## O que há aqui

| Pasta | Conteúdo |
| --- | --- |
| [`mecanica/`](mecanica) | Modelo 3D completo em STEP e as escolhas do projeto |
| [`eletronica/`](eletronica) | Placa de controle no KiCad, esquema e diagrama de ligação |
| [`programa/`](programa) | Programa do ESP32, app do celular e testes automáticos |
| [`simulacoes/`](simulacoes) | Tombamento, degrau e resistência das peças |
| [`simulador/`](simulador) | Circuito 3D para pilotar com o celular ou o teclado |
| [`site/`](site) | Página do projeto. Textos e quadros ficam em `dados.js` |
| `lib/`, `img/` | Bibliotecas de terceiros, com as licenças em `LICENCAS.txt`, e imagens |

O site é estático e não precisa de compilação. Para abrir no computador, rode `python -m http.server` na pasta e acesse http://localhost:8000.

## Estado do projeto

Projeto digital. O modelo, a placa e o programa foram verificados por cálculo e simulação, mas esta versão ainda não foi montada nem testada com peças reais.

É a evolução do [braço robótico com luva inercial](https://doi.org/10.5281/zenodo.10171749), projeto em equipe apresentado no XV SEB, em 2023.

## Licença

Pode usar, mudar e compartilhar, até em trabalho comercial, desde que mantenha o crédito.

| O quê | Licença |
| --- | --- |
| Código: site, simulador, programa do ESP32 e app | [MIT](LICENSE): mantenha o aviso com o nome do autor |
| Modelo 3D, projeto da placa, diagramas, imagens e textos | [CC BY 4.0](LICENSE-CC-BY-4.0): cite o autor, ponha o link e diga se mudou algo |

Crédito sugerido:

> Braço robótico móvel, de Renato Souza Santana Filho. https://github.com/renagod/robo-interativo

Ficam de fora, com as licenças dos próprios autores: as bibliotecas em `lib/` (veja `lib/LICENCAS.txt`) e os símbolos, desenhos de componentes e modelos 3D que vieram das bibliotecas do KiCad e dos fabricantes, em `eletronica/placa_controle/` e no arquivo zip.
