# Fluxo: o prédio da cidade

Um prédio só, o mesmo para todos os jogadores. Quem guarda as portas é o servidor. Sem internet, o prédio continua lá, com os moradores do jogo.

## O prédio

| Andar | O que tem | Quem entra |
| --- | --- | --- |
| Térreo | Saguão, Cora e elevador | Todos |
| 1 a 28 | 8 portas cada: 224, sendo 22 dos moradores do jogo e 202 para jogadores | Todos no corredor; em cada casa, quem o dono deixa |
| 29 e 30 | A cobertura: um duplex, com escada e elevador só dela | O dono do jogo e quem ele convida |
| Topo | O terraço | Todos, enquanto o dono deixar aberto |

Lotou? Nasce um andar novo embaixo da cobertura, que continua sempre no alto.

## Ganhar e perder a porta

```mermaid
flowchart TD
  escolhe[Escolher com a Cora ou no corredor] --> net{Está no online?}
  net -- não --> aqui[A porta vale só neste aparelho]
  aqui -->|entrar no online| pede
  net -- sim --> pede[Pede a porta ao servidor] --> livre{Está livre?}
  livre -- sim --> dele[A porta é dele, e todos veem o nome]
  livre -- não --> outra[Fica onde estava ou ganha a livre mais perto; o que pagou volta]
  dele -->|60 dias sem entrar no online| solta[A porta fica livre]
  dele -->|muda para a Casa da rua, doa a casa ou apaga a conta| solta
  solta -->|ele volta| pede
```

Os móveis ficam no jogo de cada um: perder a porta nunca perde móvel.

## Andar pelo prédio

```mermaid
flowchart TD
  rua[Rua] --> saguao[Saguão] --> elev{Elevador}
  elev -->|Minha casa| casa[A casa dele]
  elev -->|um andar| corredor[Corredor] -->|porta de jogador| ficha[A ficha: campainha, carta, amizade]
  corredor -->|porta livre| muda[Mudar para lá]
  elev -->|Procurar morador| corredor
  elev -->|Terraço| aberto{Está aberto?}
  aberto -- sim --> terraco[Terraço]
  aberto -- não --> elev
  elev -->|Cobertura, só o dono| duplex1[Duplex, embaixo] <-->|escada| duplex2[Duplex, em cima]
  duplex1 & duplex2 <-->|elevador particular| terraco
  terraco -->|o dono abre ou fecha| aberto
```

O elevador mostra quantos moram em cada andar e de que países são. No saguão, nos corredores e no terraço, um jogador vê o outro andar e falar. Se o dono fecha o terraço, quem está lá desce para o saguão.

## O dono da cobertura

O servidor sabe o nome de jogador do dono pela variável `DONO` ([`dokploy.md`](../dokploy.md)). A primeira conta que entra com esse nome fica com a
cobertura para sempre, mesmo que troque de nome. Ninguém compra nem ganha a cobertura. O aplicativo do dono ([`novidades.md`](novidades.md)) mostra a
cobertura também sem servidor, só no aparelho dele.

A cobertura já vem mobiliada, uma vez só, com janelas largas para a cidade. Em cima cabem também a Sala de banho e, embaixo, o Jardim de inverno e a Sala
de jogos, quando a obra fica pronta.

## Uma cidade só

Os 200 jogadores ficam na mesma cidade. Cada aparelho recebe só quem está perto, até 40 de uma vez, com os amigos primeiro. Com 200 dentro, quem chega
espera a vez e continua no jogo sozinho; o dono entra sempre.
