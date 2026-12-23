# Decisões

Toda decisão local do Mopalu, da mais nova para a mais antiga. O próximo número entra **no topo**; decisão que muda outra marca a
antiga como "substituída por DEC-NNN". Em assunto transversal, o ADR do `saas-standards` vence a DEC.

Próximo número livre: **DEC-018**.

## DEC-017 — O catálogo de móveis é uma tabela, e tudo se vê antes de comprar

23/12/2026. Pedido do Jean, depois de jogar. São oito linhas de móveis e peças avulsas, cada uma em várias cores: a peça é uma linha da tabela em
`jogo/moveis.js` e cada cor é um móvel com o próprio id, que não muda mais, porque o jogo salvo e as visitas dependem dele. Toda loja mostra a
coisa desenhada; o móvel ainda pode ser experimentado em casa, e nada é cobrado se a pessoa desistir. A peça que liga ou regula a luz guarda o
estado no jogo salvo. O lanche das máquinas é um por dia, para não virar fonte de comida sem fim.

## DEC-016 — O menu fica numa folha, e a cidade tem Select e Start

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

23/12/2026. Entre jogadores, a conversa é por 24 frases prontas e 6 carinhas, traduzidas em cada aparelho. O teclado livre, na praça e só
entre amigos, está pronto e testado, e só liga com `CHAT_LIVRE=sim` no servidor. O filtro barra palavrão, contato e link, e vale no
servidor, não no aparelho. Bloquear e denunciar funcionam desde o começo; três denúncias em um dia calam a conta por
24 horas, e só pesa a de quem esteve com ela, tem conta há mais de um dia e está em outra rede, para ninguém calar os outros com contas falsas. Ligar o teclado é decisão do Jean.

## DEC-008 — Na praça só vale o que os dois aceitam

23/12/2026. Visita, casamento e casa doada precisam de amizade e do sim de quem recebe. A casa doada fica guardada no servidor até o sim; sem
resposta em 14 dias, ou com um não, ela volta. Cada um casa no próprio aparelho e tem o próprio bebê. Só a Casa da rua se doa, uma por
semana. O jogo salvo é do aparelho: o servidor não tenta impedir quem muda o próprio jogo, só confere a forma do que vai para os outros.

## DEC-007 — Praças de até 24, com os amigos juntos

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
- sem batalha e sem castigo na cidade: a horta não murcha, os pedidos esperam;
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
