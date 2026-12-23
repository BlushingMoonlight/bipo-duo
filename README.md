# bipo-duo

O Bipo Duo: um bichinho virtual em pixel art que mora num aparelho 3D e sai para passear numa cidade com praça, praia e
montanha. Roda no navegador, no celular e no tablet, em 8 idiomas, e também como aplicativo de Android. Aqui moram o jogo, o servidor
que o entrega e o aplicativo.

## Como funciona

- **O aparelho:** três botões, dez ícones, seis jogos e o ciclo de vida completo, do ovo à geração seguinte.
- **A cidade:** setas, A e B. Casa própria, moradores, cuidados, jogos, pesca, horta, praia e montanha.
- **O jogo salvo** fica no próprio aparelho. Hoje não há conta, banco nem conexão entre jogadores: todos na cidade são moradores
  do próprio jogo.
- **O servidor** entrega os arquivos do jogo e responde `ok` em `/saude`. Não guarda nada.
- **O aplicativo de Android** traz o jogo inteiro dentro, funciona sem internet e avisa quando ele precisa de você.
- **Nada de fora:** o three.js e as letras são servidos daqui; a política de segurança da página barra qualquer outro endereço.

O fluxo inteiro: [`docs/fluxo/`](docs/fluxo/LEIA-ME.md). As decisões: [`docs/decisoes.md`](docs/decisoes.md). Como pôr no ar:
[`docs/dokploy.md`](docs/dokploy.md). O aplicativo: [`docs/aplicativo.md`](docs/aplicativo.md).

## Arquivos

| Pasta | O que tem |
| --- | --- |
| `jogo/` | A página (`index.html`) e os arquivos do jogo, sem etapa de montagem |
| `jogo/fontes/`, `jogo/vendor/` | As letras (licença OFL, junto) e o three.js r160 (licença MIT, junto) |
| `jogo/icones/`, `docs/loja/` | Os ícones da página e as imagens da loja, montados pelo `scripts/icones.mjs` |
| `android/` | O aplicativo: a tela, a cópia do jogo salvo e os avisos |
| `idiomas/` | Os textos: `pt.json` é a lista; os outros 7 seguem a mesma ordem |
| `servidor/` | O servidor, só com Node |
| `scripts/` | `verificar.mjs` (a conferência leve), `textos.mjs` (monta o `jogo/textos.js`) e `icones.mjs` (monta os ícones) |
| `testes/` | O servidor e o jogo no Chromium do Playwright |
| `Dockerfile` | A imagem que o Dokploy monta |

Dentro de `jogo/`: `game.js` é o aparelho e o ciclo de vida; `art.js` e `d3.js`, os desenhos e o aparelho 3D; `praca.js` e
`praca2.js`, a cidade; `mapa.js`, o mapa; `casa.js`, `lar.js` e `terraco.js`, a casa e o prédio; `cuidar.js`, os cuidados;
`vida.js`, o crescer, o casar e a despedida; `jogos.js`, os seis jogos; `praia.js` e `montanha.js`, as duas áreas; `tenda.js`, a
loja de fora; `luz.js` e `musica.js`, a luz e o som; `lingua.js` e `textos.js`, os idiomas; `aparelho.js`,
a ponte com o aplicativo.

## Rodar e conferir

```
npm ci
npm start                       # http://localhost:3000
node scripts/verificar.mjs      # a conferência leve
npx playwright install chromium
npm run teste                   # o servidor e o jogo
```

## Padrões

Este projeto segue os padrões do `saas-standards` (ver o bloco no topo do `CLAUDE.md`).

## Direitos

Todos os direitos reservados. O código é público para leitura; não há licença de uso. As letras e o three.js têm as licenças
deles, nas pastas onde estão.
