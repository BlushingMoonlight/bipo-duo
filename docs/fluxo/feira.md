# Fluxo: a feira e o que passa entre jogadores

Bancas, ajuda paga, peças raras, campeões do mês, tema da semana, convites e a conversa escrita (DEC-027). Tudo passa pelo servidor
(`servidor/feira.mjs`): a coisa e a moeda mudam de dono na mesma transação, ou nada muda. Não existe troca direta entre duas pessoas.

## Vender e comprar

```mermaid
flowchart TD
  banca[As bancas ao pé do prédio, ou Online, Feira] --> vender[Vender: móvel guardado, item da mochila ou peça rara]
  vender -->|preço até o limite do nível| sai[A coisa sai do aparelho] --> guarda[(O servidor guarda, até 7 dias)]
  guarda -->|alguém compra| paga[Comprador paga; 10% somem; o vendedor recebe, mesmo fora] --> entrega[Entrega ao comprador] --> confirma[O aparelho confirma que recebeu]
  guarda -->|7 dias, ou o dono fecha| volta[Volta para o dono]
  banca --> achar[Procurar pelo nome, pelo vendedor, só raras ou mais baratos]
```

O nome procurado casa no idioma de quem procura. Escolher o vendedor mostra só a banca dele. A oferta mostra as últimas cinco vendas. São até 8 bancas abertas e 20 anúncios novos por dia.
O limite de preço cresce com o nível, e conta nova não alcança preço alto. Na primeira semana a conta gasta aos poucos: 1000 moedas no primeiro dia e mais
1000 a cada dia. O servidor não sabe se um móvel comum foi mesmo comprado na loja: por
isso só a peça rara tem garantia de ser única.

## Pedir e dar ajuda

| Pedido | O que o outro faz | O que quem pediu recebe |
| --- | --- | --- |
| Procuro uma coisa | Entrega de 1 a 10 da mochila | As coisas |
| Faxina na casa | Um turno de jardim e limpeza | Casa sem pó o dia inteiro |
| Cuidar da horta | O mesmo turno | Tudo regado |

As moedas saem de quem pede e ficam guardadas. Quem escolhe ajudar tem dez minutos de reserva, uma ajuda de cada vez, e recebe na hora. Sem ninguém em 3 dias, elas voltam.

## Peças raras

```mermaid
flowchart LR
  faz[Pescar, colher, trabalhar, achar] -->|até 12 vezes por dia| sorteio[O servidor sorteia] -->|quase sempre| nada[Nada, e não avisa]
  sorteio -->|raro| peca[Nº 17 de 50, com quem achou e o dia] --> casa[Móvel em casa] --> vender[Pode ser vendida]
```

São 16 desenhos: 3 com uma só no mundo, 5 com 10 e 8 com 50. O nome de quem achou fica na peça depois de vendida; quem apaga a conta some dela.
Cada lenda resolvida dá uma chance em doze de achar uma, uma vez por lenda, uma
lenda por dia e só com 3 dias de conta; as outras esperam a vez.
Sem o servidor confirmar, a peça não aparece em casa nem na visita.

## O mês e a semana

| O quê | Como soma | Prêmio |
| --- | --- | --- |
| Casa mais querida | Quem visita diz se gostou, uma vez por mês | Insígnia para os três primeiros de cada lista, no mês seguinte |
| Maior coleção | Descobertas novas no álbum, até 20 por dia | A mesma |
| Mestre da pesca | Peixes, até 60 por dia | A mesma |
| Melhor ajudante | Turnos de trabalho, 3 pontos cada | A mesma |
| Melhor companhia | Visitas, cartas e ajudas | A mesma |
| Tema da semana | A casa inscrita, com até cinco votos por pessoa | 300, 200 e 100 moedas e insígnia; o primeiro leva uma peça das que existem em dez |
| Mistério do mês ([`novidades.md`](novidades.md)) | Cavar nas terras do leste, cinco vezes por dia | 200 moedas e insígnia; o primeiro leva uma peça única |

Quem ficou fora recebe quando volta: o pódio do mês espera três meses, e o do tema, quatro semanas.
O mês vira no dia 1º e a semana na segunda-feira, à meia-noite de Brasília.

## Convites e conversa escrita

```mermaid
flowchart LR
  amigo[Ficha do amigo, ou Falar, Chamar os amigos] --> frase[Uma de seis frases] --> chega[Aparece no jogo do outro] -->|Tô indo!| salta[Teletransporte até lá]
  escrever[Escrever para ele] --> dois{Os dois têm 18 anos ou mais?}
  dois -- sim --> filtro[Filtro de palavrão, contato e link] --> le[Só o amigo lê]
  dois -- não --> frases[Só as frases prontas]
```

O convite só chega a quem está com o jogo aberto na cidade; a carta, a amizade, a venda e a vez na fila avisam também com ele fechado. Ele não leva a um lugar que o convidado ainda não conhece no leste. Na rua ninguém
escreve: são sempre as frases prontas. A denúncia leva as últimas falas, também as escritas.
