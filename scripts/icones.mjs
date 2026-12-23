// Monta os ícones e as imagens da loja a partir do desenho do próprio jogo: o rosto do bichinho.
// Um desenho só (a lista de formas abaixo) vira SVG, PNG e o vetor do Android; assim nada fica diferente entre a página e o aplicativo.
// Uso: node scripts/icones.mjs   (precisa do Chromium do Playwright, ou NAVEGADOR=<caminho>)
import fs from 'node:fs';
import path from 'node:path';
import {ligar, navegador} from '../testes/apoio.mjs';
const RAIZ = path.resolve(import.meta.dirname, '..'), RES = path.join(RAIZ, 'android/app/src/main/res');
const n = v => +v.toFixed(2);

// As formas, num quadro de 108: o Android corta a borda, então rosto e antenas cabem no círculo de raio 33 do meio; só o corpo sangra embaixo.
// Cada forma: [tinta, caminho, largura do traço (0 = cheio), opacidade]. Tinta: uma cor, ou {r: [x, y, raio]} / {l: [x1, y1, x2, y2]} com c: as cores.
const circulo = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
const oval = (x, y, a, b) => `M${n(x - a)} ${n(y)}a${a} ${b} 0 1 1 ${2 * a} 0a${a} ${b} 0 1 1 ${-2 * a} 0Z`;
const ret = (x, y, w, h, r) => `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const brilho = (x, y, r) => `M${x} ${n(y - r)}Q${x} ${y} ${n(x + r)} ${y}Q${x} ${y} ${x} ${n(y + r)}Q${x} ${y} ${n(x - r)} ${y}Q${x} ${y} ${x} ${n(y - r)}Z`;
// O rosto dele: redondo, largo e de perto, encostado embaixo do quadro.
const corpo = k => { const x = 54, y = 66.500, a = 30.500 + k, b = 26 + k, q = .74; return `M${n(x - a)} ${y}C${n(x - a)} ${n(y - b * q)} ${n(x - a * q)} ${n(y - b)} ${x} ${n(y - b)}S${n(x + a)} ${n(y - b * q)} ${n(x + a)} ${y}S${n(x + a * q)} ${n(y + b)} ${x} ${n(y + b)}S${n(x - a)} ${n(y + b * q)} ${n(x - a)} ${y}Z`; };
const ANT = ['M45.5 43C44 37.500 41 33.500 36.500 31.500', 'M62.500 43C64 37.500 67 33.500 71.500 31.500'], BOLA = circulo(35.5, 30.6, 4.7) + circulo(72.5, 30.6, 4.7);
const BOCA = 'M48.4 72.300C50.200 73.200 57.800 73.200 59.600 72.300C60.300 72 61 72.600 60.800 73.400C60 77.800 57.400 80.200 54 80.200S48 77.800 47.200 73.400C47 72.600 47.700 72 48.400 72.300Z';
const ESC = '#5b1f52', BICHO = [
  [ESC, ANT.join(''), 6.4], [ESC, circulo(35.5, 30.6, 6.3) + circulo(72.5, 30.6, 6.3)], [ESC, corpo(1.7)],
  ['#ff8fae', ANT.join(''), 3.2], [{r: [34, 28.6, 7], c: ['#fff3b8', '#ffc93f']}, circulo(35.5, 30.6, 4.7)], [{r: [71, 28.6, 7], c: ['#fff3b8', '#ffc93f']}, circulo(72.5, 30.6, 4.7)],
  [{r: [45, 50, 50], c: ['#ffd9e3', '#ff9fb8', '#ec6a93']}, corpo(0)], ['#ffffff', oval(43, 48.4, 7.4, 3), 0, .55],
  ['#ff5f8a', oval(35.4, 72.4, 4.8, 3.1) + oval(72.6, 72.4, 4.8, 3.1), 0, .55],
  ['#2b1445', oval(43.4, 63, 5.9, 7.5) + oval(64.6, 63, 5.9, 7.5)], ['#ffffff', circulo(45.4, 59.8, 2.4) + circulo(66.6, 59.8, 2.4) + circulo(41.3, 66.4, 1.2) + circulo(62.5, 66.4, 1.2)],
  ['#2b1445', BOCA], ['#ff6f8f', 'M50.200 78.200C51.200 76.200 56.800 76.200 57.800 78.200C56.800 79.500 55.500 80.200 54 80.200S51.200 79.500 50.200 78.200Z']];
const FUNDO = [[{l: [30, 10, 80, 100], c: ['#64d8ff', '#3b7bf2', '#5a37cf']}, 'M0 0h108v108h-108Z'], [{r: [54, 56, 46], c: ['#ffffff8c', '#ffffff00']}, circulo(54, 56, 46)],
  ['#ffffff', brilho(54, 27.4, 4.4) + brilho(23.6, 38.6, 3) + brilho(84.6, 39.4, 2.4), 0, .95]];
// Uma cor só, para o ícone temático e para o aviso: a silhueta, com os olhos e a boca recortados.
const UMA = [['#ffffff', corpo(0) + oval(43.4, 63, 5.4, 7) + oval(64.6, 63, 5.4, 7) + BOCA], ['#ffffff', ANT.join(''), 4], ['#ffffff', BOLA]];

let nTinta = 0;
const caminhos = l => l.map(([c, d, t = 0, o = 1]) => {
  let tinta = c, def = '';
  if (c.c) { const id = `t${nTinta++}`, st = c.c.map((k, i) => `<stop offset="${n(i / (c.c.length - 1))}" stop-color="${k.slice(0, 7)}"${k.length > 7 ? ` stop-opacity="${n(parseInt(k.slice(7), 16) / 255)}"` : ''}/>`).join(''); tinta = `url(#${id})`;
    def = c.r ? `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${c.r[0]}" cy="${c.r[1]}" r="${c.r[2]}">${st}</radialGradient>` : `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${c.l[0]}" y1="${c.l[1]}" x2="${c.l[2]}" y2="${c.l[3]}">${st}</linearGradient>`; }
  return `${def}<path ${t ? `fill="none" stroke="${tinta}" stroke-width="${t}" stroke-linecap="round"` : `fill="${tinta}"${l === UMA ? ' fill-rule="evenodd"' : ''}`}${o < 1 ? ` opacity="${o}"` : ''} d="${d}"/>`;
}).join('');
const svg = (dentro, vb = '0 0 108 108') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${dentro}</svg>`;
const argb = k => '#' + (k.length > 7 ? k.slice(7) : 'ff') + k.slice(1, 7);
const vForma = l => ([c, d, t = 0, o = 1]) => {
  const oq = t ? 'stroke' : 'fill', at = `${t ? ` android:strokeWidth="${t}" android:strokeLineCap="round"` : l === UMA ? ' android:fillType="evenOdd"' : ''}${o < 1 ? ` android:${oq}Alpha="${o}"` : ''} android:pathData="${d}"`;
  if (!c.c) return `    <path android:${oq}Color="${c}"${at}/>`;
  const g = c.r ? `android:type="radial" android:centerX="${c.r[0]}" android:centerY="${c.r[1]}" android:gradientRadius="${c.r[2]}"` : `android:type="linear" android:startX="${c.l[0]}" android:startY="${c.l[1]}" android:endX="${c.l[2]}" android:endY="${c.l[3]}"`;
  return `    <path${at}>\n      <aapt:attr name="android:${oq}Color"><gradient ${g}>${c.c.map((k, i) => `<item android:offset="${n(i / (c.c.length - 1))}" android:color="${argb(k)}"/>`).join('')}</gradient></aapt:attr>\n    </path>`;
};
const vetor = (l, [x, y, t] = [0, 0, 108], dp = t) => `<?xml version="1.0" encoding="utf-8"?>\n<!-- Montado pelo scripts/icones.mjs: não editar à mão. -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt" android:width="${dp}dp" android:height="${dp}dp" android:viewportWidth="${t}" android:viewportHeight="${t}">\n  <group android:translateX="${-x}" android:translateY="${-y}">\n${l.map(vForma(l)).join('\n')}\n  </group>\n</vector>\n`;
const grava = (f, s) => { fs.mkdirSync(path.dirname(f), {recursive: true}); fs.writeFileSync(f, s); };
grava(path.join(RES, 'drawable/icone_frente.xml'), vetor(BICHO));
grava(path.join(RES, 'drawable/icone_fundo.xml'), vetor(FUNDO));
grava(path.join(RES, 'drawable/icone_uma_cor.xml'), vetor(UMA));
grava(path.join(RES, 'drawable/aviso.xml'), vetor(UMA, [22, 25, 64], 24));
// Na página e na loja o quadro é o miolo de 72, que é o que o Android mostra.
const MIOLO = '18 18 72 72', cheio = caminhos(FUNDO) + caminhos(BICHO);
grava(path.join(RAIZ, 'jogo/icones/icone.svg'), svg(`<clipPath id="c"><path d="${ret(18, 18, 72, 72, 16)}"/></clipPath><g clip-path="url(#c)">${cheio}</g>`, MIOLO) + '\n');

const s = await ligar(), nav = await navegador(false);
const foto = async (html, w, h, arq, transparente) => { const p = await nav.newPage({viewport: {width: w, height: h}}); await p.goto(s.url + '/saude'); await p.setContent(`<link rel="stylesheet" href="${s.url}/fontes/fontes.css"><style>*{margin:0}svg{display:block}</style>${html}`); await p.evaluate(() => document.fonts.load('800 90px Grandstander').then(() => document.fonts.ready)); await p.screenshot({path: path.join(RAIZ, arq), omitBackground: transparente}); await p.close(); };
const icone = fs.readFileSync(path.join(RAIZ, 'jogo/icones/icone.svg'), 'utf8');
for (const t of [192, 512]) await foto(`<div style="width:${t}px">${icone}</div>`, t, t, `jogo/icones/icone-${t}.png`, true);
await foto(svg(cheio, '9 9 90 90'), 512, 512, 'jogo/icones/icone-mascara-512.png');
await foto(svg(cheio, MIOLO), 512, 512, 'docs/loja/icone-512.png');

// O banner da loja: o rosto dele e o nome.
await foto(`<div style="position:relative;width:1024px;height:500px;overflow:hidden;background:linear-gradient(160deg,#64d8ff,#3b7bf2 55%,#5a37cf)"><svg style="position:absolute;inset:0" viewBox="0 0 1024 500"><circle cx="225" cy="270" r="230" fill="#fff" opacity=".22"/><circle cx="225" cy="270" r="330" fill="#fff" opacity=".1"/><path d="M0 456C200 420 420 470 620 440S900 430 1024 446V500H0Z" fill="#23306b"/><path fill="#fff" d="${brilho(420, 60, 20)}${brilho(970, 70, 26)}${brilho(60, 80, 18)}"/></svg>
<svg style="position:absolute;left:-30px;top:-40px;width:540px;height:600px" viewBox="9 14 90 100">${caminhos(BICHO)}</svg><b style="position:absolute;left:470px;top:96px;font:800 128px/1 Grandstander;color:#fff;letter-spacing:-2px;text-shadow:0 6px 0 #23306b66">Mopalu</b></div>`, 1024, 500, 'docs/loja/banner-1024x500.png');
await nav.close(); await s.parar();
console.log('Ícones e banner prontos.');
