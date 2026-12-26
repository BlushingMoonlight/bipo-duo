# Fluxo: o mar do sul e as casas de aluguel

O Porto do Mundo, as seis ilhas, a ilhota e as casas de férias (DEC-028). O mapa nasce em `ilhas_mapa.js`, os textos em `ilhas_textos.js` e
`ilhas_falas.js`, o que cada coisa faz em `ilhas.js`, e o servidor cuida do aluguel em `servidor/aluguel.mjs`.

## A barca

```mermaid
flowchart LR
  costa[Porto quebrado, na Costa Quebrada] -->|barca, de graça| porto[Porto do Mundo]
  costa --> ilhas[Coqueiros, Vulcão, Flores, Gelada, Piratas, Estrelas]
  porto <--> ilhas
  porto --> costa
  ilhas -->|depois de conhecer os sete lugares| ilhota[Ilhota sem nome]
```

A barca sai de qualquer píer para qualquer outro. O balão, o marco e a caminhada guiada não atravessam o mar: a tela explica de onde ela sai. No mar
do sul, o Mapa do menu mostra as ilhas e o que já foi achado em cada uma. O Teletransporte quântico leva para casa dali também.

## O que há em cada lugar

| Lugar | O que se faz | Morador |
| --- | --- | --- |
| Porto do Mundo | Casas de dez países, casa de chá, mercado com uma peça por dia em desconto | Mei |
| Ilha dos Coqueiros | Suco, redes, totem | Noa |
| Ilha do Vulcão | Banho quente, forno, ovo de pedra | Brasa |
| Ilha das Flores | Coreto, colmeia, fonte dos pedidos | Hana |
| Ilha Gelada | Iglu, lago de gelo, foca | Siku |
| Ilha dos Piratas | Navio, caverna, canhão de confete, baú com moedas uma vez por dia | Bartô |
| Ilha das Estrelas | Telescópio à noite, com moedas uma vez por noite; círculo de pedras | Noor |

Cada lugar tem cinco achados, que enchem uma estante da Casa das Lembranças, duas missões e uma lenda. Tudo segue o fluxo das terras do leste.

## Alugar uma casa

| Casa | Onde | Moedas por dia | Presente do dia |
| --- | --- | --- | --- |
| Cabana do lago | Lago Espelho | 500 | Truta-espelho |
| Casa do vinhedo | Campos dourados | 1200 | Uva do vinhedo |
| Casa da árvore gigante | Bosque dos Sussurros | 1500 | Fruta da copa |
| Farol particular | Campo dos Ventos | 2000 | Lagosta azul |
| Casa sobre o mar | Ilha dos Coqueiros | 3000 | Pérola rosa |

```mermaid
flowchart TD
  porta[A porta da casa] --> vaga{Há vaga?}
  vaga -- não --> fila[Entrar na fila] -->|abriu| vez[Um dia para decidir] --> dias
  vaga -- sim --> dias[De 10 a 30 dias] --> quem{Dividir com até 3 amigos?}
  quem -- não --> paga[Paga tudo]
  quem -- sim --> chama[Os amigos com o jogo aberto respondem em 50 segundos] --> todos{Todos os que aceitaram têm a sua parte?}
  todos -- sim --> paga
  todos -- não --> nada[Ninguém paga nada]
  paga --> mora[Entra quando quiser, com os bichos] --> dia[Um presente por dia e uma festa por estadia]
  mora -->|acabaram os dias| fim[Uma lembrança para a casa e uma semana de bom humor]
```

São quatro casas de cada tipo e uma por pessoa de cada vez. Se um amigo recusa, quem alugou cobre a diferença; quem aceitou nunca paga mais do que viu.
O mural mostra quem está de férias. Quem divide a casa se vê e conversa lá dentro. Sem internet dá para
alugar também, sem fila e sem dividir.

Com o presente de cada casa dá para cozinhar uma receita que só existe assim, e a lembrança guarda a data da estadia. A Casa sobre o mar dá também uma
Alga doce por dia.
