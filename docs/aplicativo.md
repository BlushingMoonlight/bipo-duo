# O aplicativo de Android

O jogo da pasta `jogo/` dentro de um aplicativo próprio, em `android/`: Kotlin puro, sem casca de terceiro. O jogo é copiado na
montagem e servido de dentro do aplicativo por um endereço `https` fixo, por isso funciona sem internet e o jogo salvo não muda de
lugar. As permissões são cinco: internet e saber se há rede, só para o online, avisar, reagendar os avisos depois que o celular reinicia e vibrar.

## O que ele faz além da página

| O quê | Como |
| --- | --- |
| Jogo salvo | Fica no armazenamento da página, como no navegador. Ao sair e a cada minuto, vai também para um arquivo do aplicativo, que entra no backup do Android e só volta se o armazenamento da página sumir |
| Avisos | Ao sair, o jogo simula as próximas 48 horas numa cópia e entrega até 3 avisos, com 45 minutos entre um e outro. O Android agenda, cancela ao abrir e não toca das 22h às 8h |
| Avisos da cidade | Com o online ligado e o jogo fechado, uma tarefa do Android pergunta em `GET /api/novo` quantas cartas, pedidos de amizade, vendas e vagas há (`Longe.kt`). O Android escolhe a hora, de 60 em 60 minutos ou mais; até 3 avisos por dia, e nunca das 22h às 8h |
| Botão Voltar | É o B na cidade e o C no aparelho. Sem nada para fechar, avisa e sai no segundo toque |
| Tela | O céu e o morro vão até as bordas; o jogo fica no espaço livre das barras, do recorte da câmera e do teclado |
| Queda da página | Se o Android matar a página por falta de memória, ela abre de novo do ponto salvo |

A conversa entre os dois lados é o `jogo/aparelho.js`, que no navegador não faz nada.

## Montar

Precisa do Java 21 e do SDK do Android (a variável `ANDROID_HOME` aponta para ele).

```
cd android
./gradlew testDebugUnitTest lintDebug assembleDebug   # a versão de teste, em app/build/outputs/apk/debug/
./gradlew assembleRelease bundleRelease               # a final: APK para instalar, AAB para a Play
```

A versão de teste tem outro id (termina em `.teste`) e convive com a final no mesmo celular. O nome, o id e a versão moram só no
`android/gradle.properties`; a cada entrega, suba os dois números da versão. Mudou o desenho do ícone: `node scripts/icones.mjs`.

## Assinar

A chave **nunca** entra no repositório. Quem perder a chave não consegue mais atualizar o aplicativo instalado: guarde uma cópia fora
do computador. O Gradle procura, nesta ordem:

1. as variáveis de ambiente `MOPALU_KEYSTORE` (o caminho do arquivo), `MOPALU_KEYSTORE_SENHA`, `MOPALU_ALIAS` e, se for outra,
   `MOPALU_CHAVE_SENHA`;
2. o arquivo `android/assinatura.properties`, que o git ignora, com `keystore`, `keystore_senha`, `alias` e `chave_senha`.

No GitHub, a versão assinada sai em Actions › Aplicativo de Android › Run workflow, com os segredos `MOPALU_KEYSTORE_BASE64` (o arquivo da
chave em base64), `MOPALU_KEYSTORE_SENHA` e `MOPALU_ALIAS`. O resultado fica 14 dias em Artifacts, que qualquer
pessoa com conta no GitHub pode baixar: rode só na hora de publicar.

## O endereço do servidor

O online precisa saber onde está o servidor. O endereço não entra no repositório: vai na linha `servidor` do `android/assinatura.properties`
ou na variável `MOPALU_SERVIDOR` (no GitHub, o segredo de mesmo nome), com `https://` e sem barra no fim. Sem ele, o Menu não mostra o Online e o
resto funciona igual. O aplicativo só fala com esse endereço.

## O aplicativo do dono

Com a linha `dono=1` no `android/assinatura.properties` (ou `MOPALU_DONO=1` no ambiente), sai o aplicativo do dono do jogo: a cobertura abre mesmo sem servidor
e Menu › O que fazer leva a qualquer lugar de um salto ([`fluxo/novidades.md`](fluxo/novidades.md)). É só para o celular do Jean: o arquivo para os
outros se monta sem essa linha. No servidor ele não dá poder nenhum.

## Instalar no celular

1. Abra o arquivo `.apk` no próprio celular.
2. Se o Android pedir, permita instalar por aquele aplicativo e volte.
3. Toque em Instalar. Para atualizar, é só abrir o APK novo por cima: o jogo salvo continua.

## A loja

O ícone (512×512) e o banner (1024×500) estão em [`loja/`](loja/). A Play exige hoje o alvo Android 16 (API 36), que é o deste projeto.
