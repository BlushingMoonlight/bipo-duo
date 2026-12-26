# mopalu

O Mopalu: um bichinho virtual em pixel art que mora num aparelho 3D e sai para passear numa cidade com praça, praia e
montanha. Roda no navegador, no celular e no tablet, em 8 idiomas, e também como aplicativo de Android. Aqui moram o jogo, o servidor
que o entrega e o aplicativo.

## Como funciona

- **O aparelho:** três botões, dez ícones, seis jogos e o ciclo de vida completo, do ovo à geração seguinte.
- **A cidade:** setas, A e B. Casa própria, moradores, cuidados, jogos, pesca, horta, praia, montanha, as terras do leste e as ilhas do mar do sul, com missões, lendas e enigmas.
- **O jogo salvo** fica no próprio aparelho. Sozinho, todos na cidade são moradores do próprio jogo.
- **Online**, só para quem escolhe: até 200 jogadores na mesma cidade e no mesmo prédio, amigos, frases prontas, visitas, cartas, casamento e a casa doada. Sem e-mail e
  sem senha: a conta é uma chave no aparelho, com um código de recuperação.
- **O servidor** entrega o jogo, responde `ok` em `/saude` e cuida do online quando tem banco (`DATABASE_URL`).
- **O aplicativo de Android** traz o jogo inteiro dentro, funciona sem internet e avisa quando ele precisa de você.
- **Nada de fora:** o three.js e as letras são servidos daqui; a política de segurança da página barra qualquer outro endereço.

O fluxo inteiro: [`docs/fluxo/`](docs/fluxo/LEIA-ME.md). As decisões: [`docs/decisoes.md`](docs/decisoes.md). Como pôr no ar:
[`docs/dokploy.md`](docs/dokploy.md). Como cuidar da cidade: [`docs/praca.md`](docs/praca.md). O aplicativo:
[`docs/aplicativo.md`](docs/aplicativo.md). Vai continuar o projeto? Comece por [`docs/continuar.md`](docs/continuar.md).

## Arquivos

| Pasta | O que tem |
| --- | --- |
| `jogo/` | A página (`index.html`) e os arquivos do jogo, sem etapa de montagem |
| `jogo/fontes/`, `jogo/vendor/` | As letras (licença OFL, junto) e o three.js r160 (licença MIT, junto) |
| `jogo/icones/`, `docs/loja/` | Os ícones da página e as imagens da loja, montados pelo `scripts/icones.mjs` |
| `android/` | O aplicativo: a tela, a cópia do jogo salvo e os avisos |
| `idiomas/` | Os textos: `pt.json` é a lista; os outros 7 seguem a mesma ordem |
| `servidor/` | O servidor: `servidor.mjs` entrega o jogo, `online.mjs` cuida do online, `regras.mjs` confere o que chega, `cofre.mjs`, `feira.mjs` e `aluguel.mjs` cuidam das moedas, dos negócios e das casas de férias, `sql/` é o banco |
| `scripts/` | `verificar.mjs` (a conferência leve), `textos.mjs` (monta o `jogo/textos.js`) e `icones.mjs` (monta os ícones) |
| `testes/` | O servidor, o online com jogadores simulados e o jogo no Chromium do Playwright, sozinho e em dois navegadores |
| `video/` | O que monta o vídeo de divulgação |
| `docs/loja/textos.md` | Os posts e a página da loja, prontos para colar |
| `Dockerfile` | A imagem que o Dokploy monta |

Dentro de `jogo/`: `game.js` é o aparelho e o ciclo de vida; `art.js` e `d3.js`, os desenhos e o aparelho 3D; `praca.js` e
`praca2.js`, a cidade; `mapa.js`, o mapa; `predio.js`, `casa.js`, `lar.js` e `terraco.js`, o prédio e a casa; `cuidar.js`, os cuidados;
`vida.js`, o crescer, o casar e a despedida; `jogos.js`, os seis jogos; `praia.js` e `montanha.js`, as duas áreas; `terras.js`, `mundo.js`, `historias.js` e `enigmas.js`, o leste; `ilhas*.js`, o mar do sul e as casas de aluguel; `tempo.js`, o tempo bravo; `nome.js`, os nomes; `tenda.js`, a
loja de fora; `rede.js`, o online; `luz.js`, `musica.js` e `som.js`, a luz e o som; `amigos.js` e `falas.js`, os amigos e as conversas; `economia.js` e `trabalho.js`, as tarefas, o nível, a conta e os empregos; `lingua.js` e `textos.js`, os idiomas;
`aparelho.js`, a ponte com o aplicativo.

## Rodar e conferir

```
npm ci
npm start                       # http://localhost:3000
node scripts/verificar.mjs      # a conferência leve
npx playwright install chromium
BANCO_TESTE=postgres://postgres@127.0.0.1:5432/postgres npm run teste   # tudo, com um Postgres de teste
```

## Padrões

Este projeto segue os padrões do `saas-standards` (ver o bloco no topo do `CLAUDE.md`).

## Direitos

Todos os direitos reservados. O código é público para leitura; não há licença de uso. As letras e o three.js têm as licenças
deles, nas pastas onde estão.
