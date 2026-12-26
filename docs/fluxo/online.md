# Fluxo: o online

Outros jogadores na cidade, que é uma só para todos. É opcional: sem ele, o jogo é o mesmo. Tudo começa no Menu › Online ou ao chegar perto de alguém e apertar A.

## Entrar e sair

```mermaid
flowchart TD
  menu[Menu, Online] --> tem{O servidor responde?}
  tem -- não --> sem[Agora não há conexão]
  tem -- sim --> idade[Entrar no online: o que os outros veem, 13 anos ou mais]
  idade -->|Tenho 13 anos ou mais| conta[Conta automática: chave no aparelho] --> nomes{Os dois nomes estão livres?}
  nomes -- não --> outro[Escolher outro] --> nomes
  nomes -- sim, ficam reservados --> vaga{Há lugar entre os 200?}
  vaga -- não --> espera[Joga sozinho e tenta de novo sozinho] --> vaga
  vaga -- sim --> praca[A cidade]
  idade -->|Agora não| volta[Jogo sozinho]
  praca -->|voltar ao aparelho| sai[Sai da cidade e manda a cópia do jogo]
  sai -->|voltar à cidade| praca
  praca -->|a conexão cai| tenta[Tenta de novo sozinho] --> praca
```

## Com outra pessoa

```mermaid
flowchart LR
  perto[Perto de alguém, A] --> perfil[A ficha dela]
  perfil --> oi[Cumprimentar e frases prontas]
  perfil --> amizade[Pedir amizade] -->|a outra aceita| amigo[Amigos]
  amigo --> visita[Tocar a campainha] -->|o dono abre| casa[Os dois na casa dele]
  amigo --> carta[Carta, com presente da mochila] --> guardada[(Espera quem está fora)]
  amigo --> casar[Pedido de casamento] -->|a outra aceita| festa[Cada um tem a festa e o bebê no seu aparelho]
  amigo --> doar[Doar a Casa da rua] -->|a outra aceita| mora[Ela se muda, com os móveis]
  doar -->|não, ou 14 dias| devolve[A casa volta]
  amigo --> chama[Chamar para cá] -->|Tô indo!| junto[Os dois no mesmo lugar]
  perfil --> bloqueia[Bloquear ou denunciar] --> some[Um some para o outro]
```

## O que passa e o que fica

| O quê | Quem vê | O servidor guarda |
| --- | --- | --- |
| Nome do jogador; nome, forma e roupa do bichinho | Quem está na cidade e os amigos | A última versão |
| A porta dele no prédio, com o nome do jogador | Todos na cidade, mesmo com ele fora | Até ele se mudar ou ficar 60 dias sem entrar ([`predio.md`](predio.md)) |
| Onde ele está | Quem está perto, na rua, no saguão, no corredor ou no terraço; os amigos podem perguntar | Não |
| Frases e carinhas; palavras escritas só entre amigos com 18 anos ou mais | Quem está perto ou na casa; a escrita, só o amigo | Só as últimas 20 falas de quem é denunciado |
| A casa por dentro | Quem o dono deixa entrar | Só a casa doada, até ela ser aceita |
| Cartas | Quem recebe | Até 30 dias depois de lida |
| O país, se a pessoa contou, os enfeites da porta e o bicho que passeia junto | Quem está perto, os amigos e quem passa pela porta | A última versão |
| O nível e a insígnia escolhida | Quem está perto, os amigos e, a insígnia, na porta | A última versão |
| As moedas ([`economia.md`](economia.md)) | Ninguém | O saldo, e por 60 dias o que o servidor pagou ou cobrou |
| Bancas, pedidos, peças raras, pontos do mês, votos e a casa do tema ([`feira.md`](feira.md)) | Todos no online | Até fechar; negócio feito, 60 dias; pontos e votos, 3 meses; casa do tema, 4 semanas |
| A casa alugada, com quem ele divide, e a fila de espera ([`ilhas.md`](ilhas.md)) | Quem está de férias e onde: todos no online; com quem divide: os da casa; a fila: só quantos esperam | O aluguel, até 60 dias depois do fim; a fila, até a vez passar |
| As cavadas do mistério do mês e as lendas resolvidas ([`novidades.md`](novidades.md)) | O nome de quem achou primeiro: todos no online | As cavadas, 2 meses; quem achou, 13 meses; as lendas, com a conta |
| Se a pessoa disse ter 18 anos ou mais | Ninguém | Até ela mudar |
| Amigos e bloqueios | Os dois | Até desfazer |
| A cópia do jogo | Ninguém | A última, para o código de recuperação |

## Limites

20 cartas por dia, 3 para a mesma pessoa e um presente por amigo; uma casa doada por semana; 100 amigos; 3 visitas ao mesmo tempo. Quem abre a
conta em outro aparelho sai do primeiro. Conta parada há 18 meses é apagada.

## Minha conta

Ver o código de recuperação (cada código novo cancela o anterior), usar um código para trazer o bichinho guardado e apagar a conta. Apagar
também funciona em `/privacidade.html`, só com o código.
