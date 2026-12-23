# Braço robótico móvel

Braço de seis juntas sobre quatro rodas com suspensão, para andar em asfalto, cascalho e terreno esburacado e pegar objetos pelo caminho.

- **Página do projeto, com o modelo 3D interativo:** https://renagod.github.io/robo-interativo/
- **Simulador:** https://renagod.github.io/robo-interativo/simulador/

![Robô pegando um objeto no simulador](img/simulador.jpg)

## Pilotar com o celular

1. Abra o simulador no computador.
2. Aponte a câmera do celular para o código que aparece na tela.
3. O celular vira o controle e a pista fica no computador.

Também funciona só no celular, ou só no computador com o teclado.

A ligação entre os aparelhos é direta (WebRTC). O serviço público do [PeerJS](https://peerjs.com) é usado só para um aparelho encontrar o outro.

## Pastas

| Pasta | Conteúdo |
| --- | --- |
| `simulador/` | Circuito 3D, física do robô, regras do braço e controles |
| `arquivos/` | Modelo 3D (STEP), placa de controle (KiCad), esquema, diagrama de ligação e programa do ESP32 |
| `lib/` | Bibliotecas de terceiros, com as licenças em `LICENCAS.txt` |

O site é estático e não precisa de compilação. Para abrir no computador, rode `python -m http.server` na pasta e acesse http://localhost:8000.

## Estado do projeto

Projeto digital. O modelo, a placa e o programa foram verificados por cálculo e simulação, mas esta versão ainda não foi montada nem testada com peças reais.

É a evolução do [braço robótico com luva inercial](https://doi.org/10.5281/zenodo.10171749), projeto em equipe apresentado no XV SEB, em 2023.
