// Monta os ícones e as imagens da loja a partir do desenho do próprio jogo: o aparelho laranja e um personagem do jogo/art.js.
// Um desenho só (a lista de formas abaixo) vira SVG, PNG e o vetor do Android; assim nada fica diferente entre a página e o aplicativo.
// Uso: node scripts/icones.mjs   (precisa do Chromium do Playwright, ou NAVEGADOR=<caminho>)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {ligar, navegador} from '../testes/apoio.mjs';
const RAIZ = path.resolve(import.meta.dirname, '..'), RES = path.join(RAIZ, 'android/app/src/main/res');
const janela = {}; vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'jogo/art.js'), 'utf8'), {window: janela});
const {pose} = janela.DuoArt, n = v => +v.toFixed(2);

// As formas, num quadro de 108: o Android corta a borda, então o desenho todo cabe no círculo de raio 33 do meio.
const circulo = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
const ret = (x, y, w, h, r) => `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const seixo = (x, y, a, b, k = .8) => `M${n(x - a)} ${y}C${n(x - a)} ${n(y - b * k)} ${n(x - a * k)} ${n(y - b)} ${x} ${n(y - b)}S${n(x + a)} ${n(y - b * k)} ${n(x + a)} ${y}S${n(x + a * k)} ${n(y + b)} ${x} ${n(y + b)}S${n(x - a)} ${n(y + b * k)} ${n(x - a)} ${y}Z`;
const pontos = (id, ex, x, y, q) => pose(id, ex, 0).flatMap((r, j) => [...r.matchAll(/#+/g)].map(m => `M${n(x + m.index * q)} ${n(y + j * q)}h${n(m[0].length * q)}v${q}h${n(-m[0].length * q)}Z`)).join('');
const Q = 1.62, bicho = pontos('s1', 'ok', 54 - 8 * Q, 38.2, Q);
const APARELHO = [
  ['#1f47bd', circulo(41, 29.5, 6.6) + circulo(67, 29.5, 6.6)], ['#5b83f5', circulo(39.8, 27.6, 2.1) + circulo(65.8, 27.6, 2.1)],
  ['#b8430f', seixo(54, 57.6, 25, 28.4)], ['#ff7a35', seixo(54, 55.8, 25, 27.6)],
  ['#fff3dc', ret(37, 34.6, 34, 33, 6)], ['#23306b', ret(39, 36.4, 30, 29.4, 3.6)], ['#e4ecd6', ret(40, 37.4, 28, 27.4, 2.8)], ['#16232c', bicho],
  ['#a33c0b', circulo(43.6, 74.4, 3.7) + circulo(54, 77, 3.7) + circulo(64.4, 74.4, 3.7)], ['#2c5be8', circulo(43.6, 73.8, 3) + circulo(54, 76.4, 3) + circulo(64.4, 73.8, 3)]];
const FUNDO = [['#7fd0f2', 'M0 0h108v108h-108Z'], ['#a6dff7', circulo(54, 54, 50)], ['#cdeefb', circulo(54, 54, 41)], ['#ffffff', circulo(54, 54, 32)]];
// Uma cor só, para o ícone temático e para o aviso: o corpo com a tela, os botões e o rosto recortados.
const corpo = seixo(54, 56, 25, 27.8), furos = ret(38, 35.4, 32, 31.4, 4.6) + circulo(43.6, 74.2, 3) + circulo(54, 76.8, 3) + circulo(64.4, 74.2, 3);
const UMA = [['#ffffff', circulo(41, 29, 6.2) + circulo(67, 29, 6.2) + corpo + furos], ['#ffffff', bicho]];

const caminhos = l => l.map(([c, d], i) => `<path fill="${c}"${l === UMA && !i ? ' fill-rule="evenodd"' : ''} d="${d}"/>`).join('');
const svg = (dentro, vb = '0 0 108 108') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${dentro}</svg>`;
const vetor = (l, [x, y, t] = [0, 0, 108], dp = t) => `<?xml version="1.0" encoding="utf-8"?>\n<!-- Montado pelo scripts/icones.mjs: não editar à mão. -->\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="${dp}dp" android:height="${dp}dp" android:viewportWidth="${t}" android:viewportHeight="${t}">\n  <group android:translateX="${-x}" android:translateY="${-y}">\n${l.map(([c, d], i) => `    <path android:fillColor="${c}"${l === UMA && !i ? ' android:fillType="evenOdd"' : ''} android:pathData="${d}"/>`).join('\n')}\n  </group>\n</vector>\n`;
const grava = (f, s) => { fs.mkdirSync(path.dirname(f), {recursive: true}); fs.writeFileSync(f, s); };
grava(path.join(RES, 'drawable/icone_frente.xml'), vetor(APARELHO));
grava(path.join(RES, 'drawable/icone_fundo.xml'), vetor(FUNDO));
grava(path.join(RES, 'drawable/icone_uma_cor.xml'), vetor(UMA));
grava(path.join(RES, 'drawable/aviso.xml'), vetor(UMA, [24, 21, 65], 24));
// Na página e na loja o quadro é o miolo de 72, que é o que o Android mostra.
const MIOLO = '18 18 72 72', cheio = caminhos(FUNDO) + caminhos(APARELHO);
grava(path.join(RAIZ, 'jogo/icones/icone.svg'), svg(`<clipPath id="c"><path d="${ret(18, 18, 72, 72, 16)}"/></clipPath><g clip-path="url(#c)">${cheio}</g>`, MIOLO) + '\n');

const s = await ligar(), nav = await navegador(true);
const foto = async (html, w, h, arq, transparente) => { const p = await nav.newPage({viewport: {width: w, height: h}}); await p.goto(s.url + '/saude'); await p.setContent(`<link rel="stylesheet" href="${s.url}/fontes/fontes.css"><style>*{margin:0}svg{display:block}</style>${html}`); await p.evaluate(() => document.fonts.load('800 90px Grandstander').then(() => document.fonts.ready)); await p.screenshot({path: path.join(RAIZ, arq), omitBackground: transparente}); await p.close(); };
const icone = fs.readFileSync(path.join(RAIZ, 'jogo/icones/icone.svg'), 'utf8');
for (const t of [192, 512]) await foto(`<div style="width:${t}px">${icone}</div>`, t, t, `jogo/icones/icone-${t}.png`, true);
await foto(svg(cheio, '9 9 90 90'), 512, 512, 'jogo/icones/icone-mascara-512.png');
await foto(svg(cheio, MIOLO), 512, 512, 'docs/loja/icone-512.png');

// O banner da loja: o aparelho 3D do jogo, de verdade, fotografado com o personagem na tela.
const p = await nav.newPage({viewport: {width: 700, height: 900}, deviceScaleFactor: 2});
await p.goto(s.url + '/#lab'); await p.waitForFunction(() => window.__duo?.D3); await p.waitForTimeout(3500);
await p.evaluate(() => { [...document.querySelectorAll('#cast button')].find(b => b.textContent === 'Astro').click(); __duo.S.t = Date.UTC(2026, 11, 22, 14); });
await p.evaluate(() => { const D = __duo; D.clearQ(); D.D3.look(-.32, .1); });
await p.waitForTimeout(1500);
const aparelho = await p.evaluate(() => new Promise(ok => { const c = document.querySelector('#stage canvas'), D = __duo; const f = () => { D.D3.look(-.32, .1); D.render(); ok(c.toDataURL('image/png')); }; requestAnimationFrame(f); }));
await p.close();
const bichos = [['k5', 'joy'], ['k3', 'ok'], ['t3', 'joy'], ['oF', 'ok']].map(([id, ex], i) => `<path fill="${['#ff9a5f', '#ffd45c', '#7fe0c0', '#f6b6d2'][i]}" d="${pontos(id, ex, 432 + i * 142, 356 - (i % 2) * 14, 6)}"/>`).join('');
await foto(`<div style="position:relative;width:1024px;height:500px;overflow:hidden;background:#7fd0f2"><svg style="position:absolute;inset:0" viewBox="0 0 1024 500"><g fill="none" stroke="#fff" stroke-width="30"><circle cx="225" cy="250" r="190" opacity=".9"/><circle cx="225" cy="250" r="280" opacity=".55"/><circle cx="225" cy="250" r="370" opacity=".32"/><circle cx="225" cy="250" r="460" opacity=".18"/></g><circle cx="225" cy="250" r="140" fill="#fff"/><path d="M0 400C160 350 300 390 460 372S800 330 1024 384V500H0Z" fill="#4b8df0"/><path d="M0 456C200 420 420 470 620 440S900 430 1024 446V500H0Z" fill="#23306b"/>${bichos}</svg>
<img src="${aparelho}" style="position:absolute;left:-62px;top:-6px;height:512px;width:574px;object-fit:contain"><b style="position:absolute;left:440px;top:92px;font:800 128px/1 Grandstander;color:#16204f;letter-spacing:-2px">Bipo Duo</b></div>`, 1024, 500, 'docs/loja/banner-1024x500.png');
await nav.close(); await s.parar();
console.log('Ícones e banner prontos.');
