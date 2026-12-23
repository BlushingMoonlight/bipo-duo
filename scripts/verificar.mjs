// A conferência leve, em todo PR: a sintaxe, os textos da cidade e da página com tradução, os arquivos da página, nenhum
// endereço de fora, os nomes de marca da lista e os formatos conhecidos de segredo, contato e endereço de servidor. O que não tem
// formato conhecido continua com o revisor. Uso: node scripts/verificar.mjs (precisa do acorn: npm ci)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {parse} from 'acorn';
import {simple} from 'acorn-walk';
import {montar} from './textos.mjs';
const RAIZ = path.resolve(import.meta.dirname, '..'), JOGO = path.join(RAIZ, 'jogo'), erros = [];
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

// 1. A página: todo arquivo pedido existe, nada vem de fora, nada em linha (a política de segurança bloquearia) e todo .js está nela.
const pagina = ler('jogo/index.html'), scripts = [...pagina.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const [, s] of pagina.matchAll(/\b(?:src|href)=["']?([^"'\s>]+)/g)) if (!/^(data:|#)/.test(s) && !fs.existsSync(path.join(JOGO, s))) erros.push(`a página pede ${s}, que não existe aqui`);
if (/<script(?![^>]*\bsrc=)/.test(pagina) || /<[^>]*\son[a-z]+=/.test(pagina)) erros.push('a página tem script em linha');
for (const f of fs.readdirSync(JOGO, {recursive: true}).filter(f => /\.(html|css|js)$/.test(f) && !f.startsWith('vendor'))) {
  for (const [u] of ler(`jogo/${f}`).matchAll(/(?:https?:)?\/\/[a-z0-9-]+\.[a-z][^\s"'`)]*/gi)) if (!u.includes('www.w3.org')) erros.push(`jogo/${f}: endereço de fora: ${u}`);
}
const privacidade = ler('jogo/privacidade.html'); scripts.push('privacidade.js');
const js = fs.readdirSync(JOGO).filter(f => f.endsWith('.js'));
for (const f of js) if (!scripts.includes(f)) erros.push(`jogo/${f} não está na página`);

// 2. Os textos: o textos.js em dia e todo texto que aparece na cidade com tradução.
const {pt, erros: dosTextos, js: montado} = montar(), juntos = new Set(pt);
erros.push(...dosTextos);
for (const [arq, html] of [['index.html', pagina], ['privacidade.html', privacidade]]) {
const principal = html.slice(html.indexOf('<main')).replace(/<(style|script|svg)[\s\S]*?<\/\1>/g, '').replace(/<details id="bench"[\s\S]*?<\/details>/, '');
for (const [, bruto] of principal.matchAll(/>([^<]*)</g)) { const s = bruto.trim().replace(/\s+/g, ' '); if (/[a-zà-ú]{3}/.test(s) && !juntos.has(s) && s !== 'Bipo Duo') erros.push(`jogo/${arq}: falta no idiomas/pt.json: "${s}"`); }
}
if (ler('jogo/textos.js') !== montado) erros.push('jogo/textos.js está velho: rode node scripts/textos.mjs');
const tem = new Set(pt), SO_CODIGO = new Set(['melhor amig', 'a corrida', 'a estátua', 'Já ganhou o máximo de pontos hoje.', 'Téo: ', 'Bearer {0}.{1}']);
const letra = s => s.length > 1 && /[a-zà-úA-ZÀ-Ú]{2}/.test(s) && (/[A-ZÀ-Ú]/.test(s[0]) || / /.test(s) || /[à-úç]/.test(s)) &&
  !/^#|^rgba|px |^M\d|sans-serif|evenodd|destination|source-over|^Arrow|Enter$|pointer|visibility|mousedown|[{}<>=]|\|/.test(s) && !/^[A-Z0-9\-\s.!?+/:'’()]+$/.test(s);
for (const f of js) {
  let arvore;
  try { arvore = parse(ler(`jogo/${f}`), {ecmaVersion: 2024}); } catch (e) { erros.push(`jogo/${f}: ${e.message}`); continue; }
  if (['game.js', 'textos.js', 'lingua.js', 'art.js', 'd3.js', 'mapa.js', 'luz.js'].includes(f)) continue;
  const conferir = s => { if (letra(s.replace(/\{\d\}/g, 'X')) && /[a-zà-ú]{2}/.test(s.replace(/\{\d\}/g, '')) && s !== 'use strict' && !tem.has(s) && !SO_CODIGO.has(s) && !/^[a-z\d ]+$/.test(s)) erros.push(`jogo/${f}: falta no idiomas/pt.json: "${s}"`); };
  simple(arvore, {Literal(n) { if (typeof n.value === 'string') conferir(n.value); },
    TemplateLiteral(n) { conferir(n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? `{${i}}` : '')).join('')); }});
}

if (!ler('jogo/rede.js').includes(`VER="${JSON.parse(ler('package.json')).version}"`)) erros.push('a versão do jogo/rede.js não é a do package.json');

// 3. O repositório é público: nenhuma marca de terceiro (docs/decisoes.md, DEC-002) e nenhum segredo.
const MARCAS = ['dGFtYWdvdGNoaQ==', 'YmFuZGFp', 'aXBhZA==', 'aXBob25l', 'ZGlnaW1vbg==', 'cG9rZW1vbg==', 'cG9rw6ltb24=', 'bmludGVuZG8=', 'aGFiYm8='].map(b => Buffer.from(b, 'base64').toString('utf8'));
const SEGREDO = [/-----BEGIN [A-Z ]*PRIVATE KEY/, /gh[pousr]_[A-Za-z0-9]{20}|github_pat[_]/, /\bsk-[\w-]{20}|\bAKIA[A-Z0-9]{16}|\bxox[abp]-[\w-]{10}|\bAIza[\w-]{30}|\beyJ[\w-]{10,}\.[\w-]{10,}\./,
  /\b[a-z]+:\/\/[^\s:/]+:[^\s@<]+@/, /(?<![\w.-])(?!127\.0\.0\.1|0\.0\.0\.0)(?=[\d.-]{9})\d{1,3}(?:[.-]\d{1,3}){3}(?![\w-]|\.\d)/, /[\w.+-]+@[\w-]+\.[a-z]{2,}/i, /\(?\b\d{2}\)?\s?9\d{4}[-\s]?\d{4}\b/, /\b(?:senha|password|token|secret|api_?key)\s*[:=]\s*["']?(?=[A-Za-z]*\d)[A-Za-z0-9]{6,}/i];
const versionados = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], {cwd: RAIZ, encoding: 'utf8'}).trim().split('\n');
for (const f of versionados) {
  if (/\.(woff2|png|jar)$/.test(f) || f.startsWith('jogo/vendor/') || f.startsWith('jogo/fontes/OFL') || f === 'package-lock.json' || !fs.statSync(path.join(RAIZ, f), {throwIfNoEntry: false})?.isFile()) continue;
  const s = ler(f), m = MARCAS.find(q => s.toLowerCase().includes(q));
  if (m) erros.push(`${f}: tem o nome de uma marca de terceiro`);
  for (const r of SEGREDO) { const a = s.match(r); if (a) erros.push(`${f}: parece ter segredo, contato ou endereço de servidor: ${a[0].slice(0, 12)}…`); }
}
if (erros.length) { console.error(`${erros.length} problema(s):\n- ${erros.join('\n- ')}`); process.exit(1); }
console.log(`Tudo certo: ${js.length} arquivos do jogo, ${pt.length} textos em 8 idiomas, ${versionados.length} arquivos no repositório.`);
