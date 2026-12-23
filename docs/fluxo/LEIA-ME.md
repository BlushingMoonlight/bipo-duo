# Fluxo: o esqueleto do Mopalu

O que o jogo faz, de onde cada parte nasce e para onde vai, sem nada de visual. Mudou o comportamento, muda aqui no mesmo PR.

## O caminho principal

```mermaid
flowchart TD
  abrir[Abrir o endereço] --> salvo{Tem jogo salvo?}
  salvo -- não --> hora[Acertar data, hora e aniversário] --> ovo[Ovo]
  salvo -- sim --> passou[Conta o tempo que passou] --> aparelho
  ovo --> nome[Nasce e ganha nome] --> aparelho[Aparelho]
  aparelho <-->|botão Cidade e botão Casa| cidade[Cidade]
  aparelho --> cuidar[Comer, banheiro, remédio, luz, disciplina]
  aparelho --> jogos[Seis jogos, loja, senha do dia]
  cidade --> praca[Praça e rua]
  cidade --> casa[Casa, prédio e terraço]
  cidade --> praia[Praia e ilha]
  cidade --> montanha[Montanha, termas e mina]
  aparelho -->|botão do menu| folha[Folha: fundo, idioma, som, pausa, hora, ajuda]
  cidade -->|Start| menu[Menu]
  cidade -->|Select| ficha[Ficha dele]
  menu --> ficha
  folha --> salvar
  cuidar --> salvar[(Salvo no aparelho)]
  jogos --> salvar
  cidade --> salvar
  cidade -->|Menu, Online| online[Outros jogadores: online.md]
```

## A vida

```mermaid
flowchart LR
  ovo[Ovo] --> bebe[Bebê] --> crianca[Criança] --> jovem[Jovem] --> adulto[Adulto] --> idoso[Idoso]
  adulto -->|casamenteira, agência ou amizade| casa[Casamento] --> filho[Bebê da família]
  filho -->|depois de um dia, à meia-noite| adeus[Os pais se despedem] --> nome[Nome do filho] --> bebe
  idoso --> fim[Despedida] --> novo[Ovo novo]
  crianca -.->|sem cuidado| fim
  jovem -.->|sem cuidado| fim
  adulto -.->|sem cuidado| fim
  idoso -.->|sem cuidado| fim
```

Crescer, casar, nascer e se despedir acontecem onde ele estiver: no aparelho ou na cidade. Se houver um jogo aberto na cidade, a
cena espera ele acabar. A casa, os móveis, os pontos e os amigos passam para a geração seguinte.

## Cada parte

| Parte | Entra por | Lê | Grava | Sai para |
| --- | --- | --- | --- | --- |
| Aparelho (`game.js`) | Abrir a página | O jogo salvo e a hora do aparelho | O estado inteiro | Cidade |
| Cidade (`praca.js`, `praca2.js`, `mapa.js`) | Botão Cidade; dormindo, só se tiver casa, bebê ou família | Hora, clima e estação | Lugar, mochila, amizades, álbum | Aparelho, pelo botão Casa |
| Casa (`casa.js`, `lar.js`, `terraco.js`) | A Cora, no prédio; depois, o botão Casa | Móveis e pontos | A casa escolhida e a arrumação | Rua ou aparelho |
| Cuidados (`cuidar.js`) | Menu › Cuidar | Fome, peso, saúde, sono | Os mesmos medidores do aparelho | Onde ele estava |
| Jogos (`jogos.js`) | Parque de jogos | Peso e saúde | Pontos, felicidade, peso, recorde | Onde ele estava |
| Praia (`praia.js`) | O caminho ao sul da rua | Hora e maré | Achados, conchas, notas | Rua ou, pelo teleférico, montanha |
| Montanha (`montanha.js`) | O teleférico | Hora e estação | Achados, cabras, recordes | Praia, pelo teleférico |
| Vida (`vida.js`) | O tempo, a casamenteira, a agência | Fase, idade, amizade | Família e geração | Onde ele estava |
| Aplicativo (`aparelho.js`, `android/`) | Abrir o aplicativo | O estado do jogo, para prever | A cópia e os avisos | Android |
| Online (`rede.js`) | Menu › Online, com 13 anos ou mais | Os outros jogadores | Amigos, cartas e casas, no servidor | A praça |
| Menu e ficha (`painel.js`) | Start e Select | Os medidores, os talentos e o álbum | Nada | Cuidados, álbum ou onde ele estava |
| Lojas (`loja.js`, `moveis.js`) | A loja, ou Casa › Comprar móveis | Pontos e o que ele já tem | Pontos, móveis, roupas e itens | A casa, com a peça na mão |
| Folha do aparelho (`index.html`, `game.js`) | O botão do menu | O estado do jogo | Som, pausa, hora e fundo | O aparelho |
| Fundos (`fundos.js`) | Folha › Fundo da tela; na cidade, a loja ou as Opções | Pontos | O fundo em uso e os comprados | Atrás do aparelho |
| Idiomas (`lingua.js`) | Folha › Idioma; na cidade, as Opções | `textos.js` | O idioma escolhido | Toda a tela |

## Comprar um móvel

```mermaid
flowchart TD
  loja[Catálogo] --> linha[Uma linha ou um assunto] --> peca[A peça: cores, tamanho, ligada e apagada]
  peca -->|Comprar| paga{Tem pontos?}
  paga -- não --> peca
  paga -- sim --> onde{Colocar agora?}
  onde -- sim --> casa[Escolhe o lugar em casa]
  onde -- não --> guardado[(Móveis guardados)] --> casa
  peca -->|Experimentar em casa| prova[Escolhe o lugar, sem pagar]
  prova -->|B, desiste| peca
  prova -->|A, num lugar que cabe| paga2{Comprar?}
  paga2 -- sim --> fica[Fica ali]
  paga2 -- não --> prova
```

Em casa, o A usa a peça: senta, deita, liga, toca, joga ou desce um nível da luz. O Painel de luz muda a força e a cor da luz do cômodo
inteiro. Dois Teletransportes levam de um para o outro.

## No aplicativo de Android

```mermaid
flowchart TD
  abrir[Abrir o aplicativo] --> some[Cancela os avisos] --> tem{O armazenamento da página está lá?}
  tem -- sim --> jogo[Jogo]
  tem -- não --> copia[(Cópia no aplicativo)] --> jogo
  jogo -->|ele já nasceu, uma vez só| quer{Quer avisos?}
  quer -- Quero --> permissao[O Android pede a permissão] --> jogo
  quer -- Agora não --> jogo
  jogo -->|sair, e a cada minuto| guarda[Salva a cópia e simula as próximas 48 horas] --> plano[Até 3 avisos]
  guarda --> copia
  plano --> hora{Entre 8h e 22h?}
  hora -- sim --> toca[Aviso] --> abrir
  hora -- não --> manha[Espera as 8h; o do sono é descartado] --> toca
```

Os avisos são: fome, tristeza, doença, sono e crescimento. O liga e desliga fica na folha, em "Avisos no celular". O botão Voltar fecha a folha; depois é o B
na cidade e o C no aparelho; sem nada para fechar, avisa, e o segundo toque sai. Em pausa, antes de nascer e depois da despedida não há
aviso.

## O que sai do aparelho

Sozinho: só os números de uso e as falhas, sem dizer de quem (dá para desligar), e a opinião que a pessoa escreve. Online: o que está em
[`online.md`](online.md). A lista para quem joga é a `/privacidade.html`. O jogo também
sabe guardar uma cópia e juntar dois aparelhos quando roda dentro do Claude, onde ele é testado; no endereço do jogo isso não existe, e a
parte "Conectar dois aparelhos" fica escondida.

No aplicativo é igual: ele só fala com o servidor do jogo, e montado sem o endereço dele nada sai. A cópia do jogo salvo entra no backup do
próprio Android, na conta de quem joga, se a pessoa usa esse backup. Ela vai sem a chave da conta do online e volta com o online
desligado; o código de recuperação traz a conta.

## A bancada de testes

Com `#lab` no fim do endereço aparecem a bancada (avançar o tempo, ganhar pontos, mudar a hora e o clima) e a troca de personagem pela
galeria. Sem isso, nenhuma das duas existe para quem joga, porque elas mexem no jogo salvo.
