# Decisões

Toda decisão local do Mopalu, da mais nova para a mais antiga. O próximo número entra **no topo**; decisão que muda outra marca a
antiga como "substituída por DEC-NNN". Em assunto transversal, o ADR do `saas-standards` vence a DEC.

Próximo número livre: **DEC-030**.

## DEC-029 — Tudo à vista: a lista do que fazer e o aplicativo do dono

26/12/2026. Pedido do Jean, que não achava no jogo o que já estava pronto. O Menu ganhou "O que fazer", que leva a cada coisa, e existe um aplicativo só do dono,
que abre a cobertura e os atalhos sem depender do servidor; a marca vem da montagem, e o servidor a ignora. Na mesma versão saíram as obras,
a coleção da estação, as salas da chave, o mistério do mês, quem divide o aluguel se vendo lá dentro e os avisos da cidade com o jogo fechado.
Estes são o Android perguntando ao servidor do jogo, de hora em hora: nenhum serviço de terceiro entra. Muda a DEC-027 no que ela diz do aviso de
fora: o convite continua só com o jogo aberto, porque de hora em hora chegaria tarde.

## DEC-028 — Um mar ao sul, com barca de graça, e casas de aluguel contadas

25/12/2026. Planos aprovados pelo Jean. O mundo ganha uma faixa de mar com o Porto do Mundo, seis ilhas e uma ilhota; o Porto do Mundo saiu junto com as
ilhas, e não antes, porque a barca é a mesma. O porto mistura construções de muitos lugares, sem copiar nenhuma de verdade nem dizer que um país é assim.
A barca não custa nada. A casa de aluguel é o gasto grande do jogo: quatro de cada tipo, no mínimo dez dias, fila justa e divisão com amigos em que
ou todos pagam ou ninguém paga. No fim fica a lembrança, nunca uma vantagem que outro não possa ter. Os moradores das ilhas têm 19 conversas cada.

## DEC-027 — Feira pelo servidor, peça rara numerada e escrever só com 18 anos

25/12/2026. Planos aprovados pelo Jean. Não há troca direta: tudo passa por uma banca, com 10% que saem da economia e preço máximo por nível. A peça
rara nasce de um sorteio no servidor, tem número e o nome de quem achou, e pode ser vendida; as insígnias não. Os campeonatos são cinco e recomeçam
no dia 1º. A conversa escrita só existe entre dois amigos com 18 anos ou mais, pela palavra deles, com filtro, bloqueio e denúncia; vem ligada
e se desliga com `CHAT_LIVRE=nao`. Substitui a DEC-009. O convite só chega com o jogo aberto, porque aviso de fora exigiria um serviço de terceiro.

## DEC-026 — Bichos sem castigo, país por escolha e festas do mundo inteiro

25/12/2026. Planos aprovados pelo Jean. O bicho é companhia: pede comida e carinho uma vez por dia e, sem ninguém, descansa no hotelzinho. O país é
opcional, sem cidade, e pode ser escondido. As festas são as que quase todo mundo conhece, mais uma por país, contada por um morador, sem religião
como regra nem data que só um lugar entenda sem explicação.

## DEC-025 — Vontade de voltar, sem armadilha, e a moeda guardada no servidor

25/12/2026. Planos aprovados pelo Jean. As metas são de hoje, da semana e de meses, e faltar nunca tira nada nem zera sequência; não há prêmio por
tempo de tela. A moeda é uma só e se chama moeda. Quem joga online tem o saldo no servidor, com teto do que entra por dia; o dono do jogo não tem
teto. Quem já jogava antes dela recomeça com até 500 moedas, fica com tudo o que comprou e ganha a insígnia de Fundador. O segredo do volume segue dando
moedas, por escolha do Jean. Moeda nunca se troca por dinheiro.

## DEC-024 — Uma lista de amigos só, e cada morador com 40 conversas

25/12/2026. Pedido do Jean. Moradores e jogadores ficam na mesma lista, igual na cidade e no aparelho; quem o aparelho encontrou de perto aparece
nela. Cada um dos 36 moradores tem 40 falas em `jogo/falas.js`, com a condição em que cabem (hora, clima, estação, roupa, amizade); nenhuma volta
antes de a lista acabar, e as histórias em capítulos vão na ordem. A volta depois de dias fora é recebida com carinho, nunca com cobrança.

## DEC-023 — Som por lugar, cuidados num toque e volta por teletransporte

25/12/2026. Pedido do Jean. Cada lugar tem natureza e música próprias, geradas por código, com três volumes. O Select abre os cuidados, e a ficha
fica dentro deles (muda a DEC-016); um coração no canto da tela diz como ele está. A volta para casa se chama teletransporte quântico, com efeito de
um segundo. Cada bairro tem a sua arquitetura e o seu piso, desenhados aqui: sobrados na rua, linhas curvas na orla, pedra na vila.

## DEC-022 — Uma cidade só e um prédio só, com a cobertura do dono

24/12/2026. Pedido do Jean: os 200 jogadores no mesmo mundo e no mesmo prédio. Substitui a DEC-007. São 28 andares de 8 portas, com 202 para
jogadores; lotou, nasce outro andar embaixo da cobertura. A porta é uma por conta, no banco, com o nome do jogador à vista de todos. Quem fica 60 dias
sem entrar solta a porta e não perde mais nada. A cobertura é um duplex só do Jean, sem preço nem sorteio: é da primeira conta que entra com o nome
da variável `DONO`, e fica com ela mesmo que troque de nome. O elevador particular vai ao terraço, que é dele e de uso de todos: ele abre e fecha.
Para 200 pessoas caberem no celular, cada aparelho recebe só quem está perto, até 40. A Casa da rua continua sendo de cada um: cada jogador vê a sua.
O fluxo: [`fluxo/predio.md`](fluxo/predio.md).

## DEC-021 — O ícone é o rosto do bichinho

23/12/2026. Pedido do Jean: sem o aparelho físico, que dava cara de jogo barato. O desenho é um só, em `scripts/icones.mjs`, e vira SVG, PNG,
o vetor do Android e o banner da loja.

## DEC-020 — O tempo bravo pode fazer mal, com aviso

23/12/2026. Pedido do Jean. Muda a DEC-003 num ponto: na cidade só o tempo bravo pune, e sempre depois de um aviso com tempo de achar um teto e
de uma seta até ele. Quem fica ao relento perde corações; sem nenhum, desmaia e acorda doente. Nunca morre na hora, e o desmaio não entra na
conta das doenças da fase.

## DEC-019 — O nome do jogador e o do bichinho têm um dono só

23/12/2026. Pedido do Jean. De 3 a 10 letras sem acento e números; cada tipo tem a sua lista, então um jogador e um bichinho podem ter o mesmo
nome. A reserva é da conta, no banco, ao entrar no online: antes disso não há conta de quem o nome possa ser. Trocar de nome, a geração
nova e apagar a conta soltam o antigo. Nome curto ou com ponto, de antes desta regra, continua valendo se estiver livre.

## DEC-018 — O mundo cresce para o leste

23/12/2026. Pedido do Jean: um mapa muito maior, com coisas para juntar, enigmas, mistérios, missões e lendas. O mapa antigo não muda de lugar;
o novo começa onde a rua acaba, e o chão é desenhado em pedaços. A distância se resolve com os marcos e o balão. Quem abre caminho é
ferramenta ganha em missão, nunca comprada. Nenhuma missão tem prazo e nada do que se coleta estraga.

## DEC-017 — O catálogo de móveis é uma tabela, e tudo se vê antes de comprar

23/12/2026. Pedido do Jean, depois de jogar. São oito linhas de móveis e peças avulsas, cada uma em várias cores: a peça é uma linha da tabela em
`jogo/moveis.js` e cada cor é um móvel com o próprio id, que não muda mais, porque o jogo salvo e as visitas dependem dele. Toda loja mostra a
coisa desenhada; o móvel ainda pode ser experimentado em casa, e nada é cobrado se a pessoa desistir. A peça que liga ou regula a luz guarda o
estado no jogo salvo. O lanche das máquinas é um por dia, para não virar fonte de comida sem fim.

## DEC-016 — O menu fica numa folha, e a cidade tem Select e Start

Mudada pela DEC-023: o Select abre os cuidados, e a ficha fica dentro deles.

23/12/2026. Pedido do Jean. A tela do aparelho mostra só ele, o botão Cidade e o do menu; idioma, som, pausa, ajuda e o fundo ficam na folha. Na
cidade, o Start abre o menu e o Select abre a ficha dele, onde ele estiver, menos no meio de um jogo. Falar e Frases são um botão só. O fundo
da tela se compra com os pontos do jogo, os mesmos do resto; nenhum custa dinheiro.

## DEC-015 — O nome é Mopalu

23/12/2026. Escolha do Jean. O nome provisório de antes lembrava uma doença em vários idiomas e já existia em outro aplicativo. A triagem nas
lojas e na web não achou nada igual; a busca em base de marcas fica com o Jean, antes de divulgar. Vale para o jogo, o aplicativo (id
`io.github.blushingmoonlight.mopalu`), o repositório e o Dokploy.

## DEC-014 — O jogo salvo tem uma cópia no aplicativo

23/12/2026. Ela entra no backup do Android, na conta de quem joga, e só volta se o armazenamento da página sumir. Vai
sem a chave da conta do online e volta com o online desligado, para um jogo velho não apagar o mais novo do servidor. Completa a DEC-004. A
`/privacidade.html` conta isso.

## DEC-013 — Os avisos são do próprio celular

23/12/2026. O jogo prevê e o Android agenda, sem servidor nem serviço de terceiro. No máximo 3 por saída, nada das 22h às 8h, e só para quem
disser que quer. Sem alarme exato, para não pedir mais uma permissão: um aviso pode atrasar até cerca de uma hora.

## DEC-012 — O aplicativo de Android é próprio

23/12/2026. Kotlin com WebView, sem casca de terceiro. O jogo vai dentro e é servido por um endereço `https` fixo, que não pode mudar, porque o
jogo salvo depende dele. A internet é só para o online, e só com o servidor do jogo; o endereço entra na montagem, fora do repositório. O id
fica definitivo na primeira publicação na Play.

## DEC-011 — Opinião, falhas e números sem dizer de quem

23/12/2026. "Mandar opinião", o aviso de falha e a contagem de uso vão ao servidor sem conta, sem endereço de rede e sem nenhum número que
ligue um ao outro. A contagem é só um total por dia. Dá para desligar em Opções. O endereço de rede é usado só na memória, contra abuso.

## DEC-010 — O online é uma escolha, a partir dos 13 anos

23/12/2026. Ninguém entra no online sem tocar em "Entrar no online" e dizer que tem 13 anos ou mais. O jogo sozinho continua inteiro e sem
servidor. Quem tem menos de 18 é avisado de pedir a um
responsável. Motivo: as regras da Play Store para jogo com contato entre pessoas e o ECA Digital (Lei 15.211/2025), que pede interação
limitada por padrão em jogo que criança pode acessar. Se isso basta, é avaliação do Jean antes de divulgar. Regras e privacidade ficam em
`/privacidade.html`, nos 8 idiomas, com o pedido de apagar a conta sem precisar do jogo.

## DEC-009 — O teclado livre nasce desligado

> Substituída pela DEC-027: só entre amigos com 18 anos ou mais, e nunca na rua.

23/12/2026. Entre jogadores, a conversa é por 24 frases prontas e 6 carinhas, traduzidas em cada aparelho. O teclado livre, na praça e só
entre amigos, está pronto e testado, e só liga com `CHAT_LIVRE=sim` no servidor. O filtro barra palavrão, contato e link, e vale no
servidor, não no aparelho. Bloquear e denunciar funcionam desde o começo; três denúncias em um dia calam a conta por
24 horas, e só pesa a de quem esteve com ela, tem conta há mais de um dia e está em outra rede, para ninguém calar os outros com contas falsas. Ligar o teclado é decisão do Jean.

## DEC-008 — Na praça só vale o que os dois aceitam

23/12/2026. Visita, casamento e casa doada precisam de amizade e do sim de quem recebe. A casa doada fica guardada no servidor até o sim; sem
resposta em 14 dias, ou com um não, ela volta. Cada um casa no próprio aparelho e tem o próprio bebê. Só a Casa da rua se doa, uma por
semana. O jogo salvo é do aparelho: o servidor não tenta impedir quem muda o próprio jogo, só confere a forma do que vai para os outros.

## DEC-007 — Praças de até 24, com os amigos juntos (substituída por DEC-022)

23/12/2026. O servidor põe a pessoa na praça onde há mais amigos; sem amigo, na mais cheia que ainda tem lugar. Para amigo, a praça estica até
30. As praças vivem só na memória: reiniciar o servidor não perde nada, e os aparelhos voltam sozinhos.

## DEC-006 — O servidor online: Node, WebSocket e Postgres, no mesmo contêiner

23/12/2026. O mesmo servidor entrega o jogo e cuida do online, com duas dependências (`ws` e `pg`), de versão fixa. Sem `DATABASE_URL`, o jogo
funciona e o online some do Menu. As migrações de `servidor/sql` rodam sozinhas ao ligar. Um contêiner só: com 300 jogadores simulados ele
usou 2% de um processador e 150 MB. Dividir em dois é assunto para muito mais gente do que isso.

## DEC-005 — O lugar e o limite de máquina no Dokploy

23/12/2026. Projeto próprio no Dokploy, montado pelo `Dockerfile` a cada Merge na `main`, no endereço automático com HTTPS (ADR 0011).
Limite de 256 MB de memória e meio processador, para o jogo nunca tirar máquina de outro projeto. O passo a passo:
[`dokploy.md`](dokploy.md).

## DEC-004 — O jogo salvo fica no aparelho, e o banco é só da parte online

23/12/2026. O jogo salvo é do aparelho. O online usa um Postgres próprio, dentro do projeto do jogo no Dokploy e sem porta pública: aqui não
há n8n para dividir o banco (ADR 0012). A conta é automática, com uma chave no aparelho e um código de recuperação, sem e-mail e sem senha; o
banco guarda só o resumo dos dois. Quem está online manda uma cópia do jogo a cada 5 minutos, para o código trazer o bichinho de volta.

## DEC-003 — O que o jogo é

Decisões do Jean, de dezembro de 2026, reunidas aqui:

- só setas, A e B na cidade; intuitivo, sem manual;
- sem batalha e sem castigo na cidade: a horta não murcha, os pedidos esperam (o tempo bravo é a exceção, DEC-020);
- a casa passa para a geração seguinte;
- um mistério leve, sem susto;
- português e mais 7 idiomas;
- primeiro uma versão de teste em APK, depois a Play Store.

## DEC-002 — Obra original

23/12/2026. Ordem do Jean: nada de clone. Nome, desenho, som e texto são feitos para este jogo; o gênero, o dos bichinhos
virtuais, é conhecido. Nada daqui cita marca de terceiro; o `scripts/verificar.mjs` barra os nomes da lista dele.

## DEC-001 — Um repositório só, com o jogo e o servidor

23/12/2026. O padrão separa `{saas}` e `{saas}-sistema`. Aqui os dois ficam juntos: o mesmo servidor entrega o jogo e vai cuidar da
parte online, os dois mudam no mesmo PR, e não há n8n nem site à parte. Sem licença: todos os direitos reservados.
