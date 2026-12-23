# Decisões

Toda decisão local do Bipo Duo, da mais nova para a mais antiga. O próximo número entra **no topo**; decisão que muda outra marca a
antiga como "substituída por DEC-NNN". Em assunto transversal, o ADR do `saas-standards` vence a DEC.

Próximo número livre: **DEC-006**.

## DEC-005 — O lugar e o limite de máquina no Dokploy

23/12/2026. Projeto próprio no Dokploy, montado pelo `Dockerfile` a cada Merge na `main`, no endereço automático com HTTPS (ADR 0011).
Limite de 256 MB de memória e meio processador, para o jogo nunca tirar máquina de outro projeto. O passo a passo:
[`dokploy.md`](dokploy.md).

## DEC-004 — O jogo salvo fica no aparelho, e o banco só entra com a parte online

23/12/2026. Hoje nada do jogador sai do aparelho. Quando a parte online existir, ela usa um Postgres próprio, dentro do projeto do jogo
no Dokploy e sem porta pública: aqui não há n8n para dividir o banco (ADR 0012). A conta será automática, com uma chave no aparelho e
um código de recuperação, sem e-mail e sem senha.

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
virtuais, é conhecido. Nada daqui cita marca de terceiro; o `scripts/verificar.mjs` barra os nomes da lista dele. O nome Bipo Duo é provisório; trocar o nome do repositório
não quebra os endereços antigos, porque o GitHub redireciona.

## DEC-001 — Um repositório só, com o jogo e o servidor

23/12/2026. O padrão separa `{saas}` e `{saas}-sistema`. Aqui os dois ficam juntos: o mesmo servidor entrega o jogo e vai cuidar da
parte online, os dois mudam no mesmo PR, e não há n8n nem site à parte. Sem licença: todos os direitos reservados.
