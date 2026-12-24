# O vídeo de divulgação

Um minuto e seis segundos, em pé (1080×1920, 30 quadros), em inglês, filmado do próprio jogo. O vídeo pronto não fica no repositório, pelo
tamanho (uns 75 MB): estes arquivos o montam de novo.

| Arquivo | O que faz |
| --- | --- |
| `filme.js` | O roteiro: dez trechos, de A a J, no compasso da música. É aqui que se muda texto, ordem e duração |
| `cena.js` | O palco: transforma a cidade, o leste e os personagens em cubos 3D |
| `base.mjs` | Abre o jogo no Chrome, com o relógio parado |
| `foto.mjs`, `junta.py` | Fotos de alguns quadros, para olhar antes de gravar |
| `rende.mjs` | Grava os trechos pedidos, um arquivo por trecho |
| `mus.mjs`, `som.py` | A música do jogo e a trilha, com os efeitos |

Rode `npm ci` no repositório e trabalhe numa pasta fora do repositório, porque tudo sai na pasta em que se está. Precisa do ffmpeg, do Python com numpy, scipy e Pillow, e do
Chromium do Playwright (ou `NAVEGADOR` com o caminho do Chrome).

```
V=/caminho/do/repositorio/video
node $V/foto.mjs D 14,50,92 && python3 $V/junta.py    # olhar: sai em s.png
node $V/rende.mjs ABCDEFGHIJ                          # gravar: uns 20 minutos com dois processadores, dividindo os trechos em dois comandos
node $V/mus.mjs && python3 $V/som.py                  # o som
for x in A B C D E F G H I J; do echo "file '$PWD/$x.mp4'"; done > l.txt
ffmpeg -f concat -safe 0 -i l.txt -i s.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 224k -movflags +faststart mopalu-video.mp4
```

Mudou um trecho só, grave só a letra dele e junte de novo. Mudou a duração, ajuste os começos (`sA` a `sJ`) e o total (`D`) no `som.py`;
passando de 70 segundos, aumente também o tempo do `mus.mjs`.
O vídeo mostra jogadores na praça: só se publica com o online no ar.
