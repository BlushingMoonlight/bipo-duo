# Fluxo: a economia e a vida de morador

De onde a moeda vem, para onde vai e o que faz a pessoa querer voltar amanhã, sem castigo para quem não volta (DEC-025).

## O dia

```mermaid
flowchart TD
  manha[Primeira vez no dia] --> tres[3 tarefas sorteadas, só as que ele consegue fazer]
  tres -->|cada uma feita| m40[+40 moedas]
  m40 -->|as três| bonus[+60 moedas e um dia na conta das insígnias]
  tres -->|não fez| nada[Nada se perde; amanhã vêm outras]
  hoje[Menu, Hoje] --> tres
  hoje --> trabalho[Trabalhar: 6 empregos, 2 turnos por dia]
  hoje --> conta[Conta de luz e água]
  hoje --> insignias[Insígnias: a escolhida aparece na porta e na ficha]
```

## Trabalho

| Emprego | Onde | O que se faz |
| --- | --- | --- |
| Bar do terraço | Prédio | A seta serve o pedido |
| Peixaria | Quiosque da praia | O A pesa o peixe na hora certa |
| Jardim | Canteiros ao sul da praça | Andar e cuidar: mato, água, lixo |
| Correio | Correio | A seta manda a carta para a sacola do selo |
| Recepção | Prédio | Guardar os andares e repetir |
| Casa das Lembranças | Vila Velha | Achar a peça igual na estante |

Um turno dura menos de um minuto e paga conforme o acerto, até 120 moedas no nível 1; o segundo do dia paga 60%. Quem erra quase tudo não gasta o
turno. São cinco níveis (0, 3, 8, 16 e 30 turnos), cada um com 12% a mais; no segundo vem o uniforme
e, no terceiro, a chave de uma sala ([`novidades.md`](novidades.md)). Bebê e criança não trabalham.

## Casa

```mermaid
flowchart LR
  segunda[Segunda-feira] --> chega[A conta chega: cômodos e aparelhos] -->|3 dias| venc{Pagou?}
  venc -- sim --> dia[Conta no prazo, para a insígnia]
  venc -- não --> fraca[Luz fraca e aparelhos desligados] -->|paga| volta[Volta na hora]
  po[A poeira sobe um pouco por dia] --> varre[Chegar perto e apertar A] 
  ajuda[Contratar um morador por um dia] --> varre
  ajuda --> pet[Os bichos comem e ganham carinho]
  solar[Painel solar] -->|metade, para sempre| chega
```

A conta nunca acumula: enquanto há uma por pagar, não chega outra. Ninguém perde casa, móvel ou bicho por dívida.

## Nível e insígnias

Toda moeda ganha conta para o nível, e nada tira. Cada nível novo dá um prêmio pequeno. As insígnias são de quem conquistou: não se compram, não
se vendem e não passam para outra pessoa.

## A moeda no servidor

```mermaid
flowchart TD
  entra[Entra no online] --> tem{Já tem cofre?}
  tem -- não --> cria[Cria com o que há no aparelho, até 10.000]
  tem -- sim --> junta[Vale o saldo do servidor, mais o que mudou desde a última vez]
  cria --> joga[Joga]
  junta --> joga
  joga -->|a cada poucos segundos, se mudou| manda[Manda só a diferença, com número] --> teto{Cabe no teto do dia?}
  teto -- sim --> soma[Soma ou desconta] --> joga
  teto -- não --> corta[Entra até o teto] --> joga
```

O teto é de 3.000 por dia, e guarda até 10 dias de folga para quem joga sem internet; o dono do jogo não tem teto. O número do acerto impede que ele
valha duas vezes quando a conexão cai. Sem online, a moeda fica só no aparelho.
