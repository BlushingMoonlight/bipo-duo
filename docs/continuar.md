# Como continuar este projeto em outra sessão

Para quem chega sem ter visto nada. Leia nesta ordem: o [`CLAUDE.md`](../CLAUDE.md), este arquivo, o [`fluxo/`](fluxo/LEIA-ME.md) e as
[`decisoes.md`](decisoes.md). O que falta fazer mora só na lista única, a Issue saas-standards#88: procure por "Mopalu".

## Como o Jean trabalha neste projeto

- Ele joga no celular e vai pedindo mudanças. O pedido vira um PR, uma versão nova e um APK assinado, que ele instala por cima da anterior.
- O arquivo só vai para ele no fim, com tudo o que pediu, e com o que conferir no aparelho de verdade.
- A arte, os sons e os nomes são originais (DEC-002). A imagem do jogo é o bichinho, não o aparelho físico (DEC-021).
- Detalhe de tela conta: nada quebrado em duas linhas, cortado na borda ou escondido pela barra do sistema, em nenhum dos 8 idiomas.

## Preparar o ambiente

```
npm ci
npx playwright install chromium                  # ou NAVEGADOR=/caminho/do/chrome
export BANCO_TESTE=postgres://postgres@127.0.0.1:5432/postgres
node scripts/verificar.mjs                       # segundos: textos, marcas, segredos e versão
npm run teste                                    # uns 8 minutos: servidor, online, jogo, leste e dois navegadores
SO=lendas node testes/mundo.mjs                  # só os casos com aquele pedaço de nome (vale também no jogo.mjs)
```

Os testes abrem o jogo em `/#lab`, que expõe `__duo`; o `testes/apoio.mjs` tem os atalhos (`abrir`, `cidade`, `jogo`). `CAPTURAS=pasta`
guarda fotos das telas. O bichinho dorme de noite: teste que o leva à cidade fixa a hora.

## Texto novo

Nasce em português no código. O `verificar.mjs` diz o que falta; ponha no fim dos 8 arquivos de `idiomas/`, na mesma posição, e rode
`node scripts/textos.mjs`. Parte variável vira `{0}`.

## Entregar uma versão

1. Suba a versão em `package.json`, `package-lock.json` (duas vezes), no `VER` do `jogo/rede.js` e nas duas linhas do `android/gradle.properties`.
2. PR em português, revisor independente, CI verde (`conferir`, `testar` e, se mexeu em `android/`, `montar`), Merge.
3. Monte o APK assinado, como no [`aplicativo.md`](aplicativo.md): com `dono=1` o do Jean, sem ela o dos outros. Confira com o `apksigner verify --print-certs` se a impressão da chave
   (SHA-256) começa por `f28f4251`. Com outra chave, o celular recusa a atualização e o Jean perderia o jogo salvo.

Na nuvem do Claude, o SDK do Android se instala com o `sdkmanager` (`platforms;android-36`, `build-tools;36.0.0`). Se o Maven Central for
recusado, use um espelho num arquivo de inicialização do Gradle (`-I`), fora do repositório.

## O que não está no repositório, e por quê

| O quê | Por quê | Onde está |
| --- | --- | --- |
| A chave que assina o aplicativo e a senha dela | O repositório é público | Com o Jean, no arquivo `mopalu-chave-guardar.zip`. Ele anexa na sessão que for montar o APK; o caminho da linha `keystore` do `assinatura.properties` se ajusta à pasta nova |
| O endereço do servidor | O mesmo | Com o Jean, depois que o serviço existir ([`dokploy.md`](dokploy.md)) |
| Os APK e o vídeo prontos | São resultado, e pesados | Saem do código: [`aplicativo.md`](aplicativo.md) e [`../video/`](../video/LEIA-ME.md) |

Os textos dos posts e da loja estão em [`loja/textos.md`](loja/textos.md).
