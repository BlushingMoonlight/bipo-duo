// A conferência leve, em todo PR: a sintaxe, os textos e as traduções, os arquivos da página, nada de fora, nenhuma
// marca de terceiro e nenhum segredo. Uso: node scripts/verificar.mjs (precisa do acorn: npm ci)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {parse} from 'acorn';
import {simple} from 'acorn-walk';
import {montar} from './textos.mjs';
const RAIZ = path.resolve(import.meta.dirname, '..'), JOGO = path.join(RAIZ, 'jogo'), erros = [];
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');

// 1. A página: todo script existe, nada vem de fora e todo arquivo .js está na página.
const pagina = ler('jogo/index.html'), scripts = [...pagina.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const s of scripts) if (!fs.existsSync(path.join(JOGO, s))) erros.push(`a página pede ${s}, que não existe`);
if (/(?:src|href)="(?:https?:)?\/\//.test(pagina) || /<script(?![^>]*\bsrc=)/.test(pagina)) erros.push('a página carrega algo de fora ou tem script solto');
const js = fs.readdirSync(JOGO).filter(f => f.endsWith('.js'));
for (const f of js) if (!scripts.includes(f)) erros.push(`jogo/${f} não está na página`);

// 2. Os textos: o textos.js em dia e todo texto que aparece na cidade com tradução.
const {pt, erros: dosTextos, js: montado} = montar();
erros.push(...dosTextos);
if (ler('jogo/textos.js') !== montado) erros.push('jogo/textos.js está velho: rode node scripts/textos.mjs');
const tem = new Set(pt), SO_CODIGO = new Set(['melhor amig', 'a corrida', 'a estátua', 'Já ganhou o máximo de pontos hoje.', 'Téo: ']);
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

// 3. O repositório é público: nenhuma marca de terceiro (docs/decisoes.md, DEC-002) e nenhum segredo.
const MARCAS = ['dGFtYWdvdGNoaQ==', 'YmFuZGFp', 'ZGlnaW1vbg==', 'cG9rZW1vbg==', 'cG9rw6ltb24=', 'bmludGVuZG8=', 'aGFiYm8='].map(b => Buffer.from(b, 'base64').toString('utf8'));
const SEGREDO = /-----BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{20}|github_pat[_]|sk-[A-Za-z0-9-]{20}|postgres(?:ql)?:\/\/[^\s:]+:[^\s@<]+@|\d{1,3}(?:-\d{1,3}){3}\.sslip\.io|\b\d{1,3}(?:\.\d{1,3}){3}\.sslip\.io/;
const versionados = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], {cwd: RAIZ, encoding: 'utf8'}).trim().split('\n');
for (const f of versionados) {
  if (/\.(woff2|png)$/.test(f) || f.startsWith('jogo/vendor/') || f === 'package-lock.json' || !fs.existsSync(path.join(RAIZ, f))) continue;
  const s = ler(f), m = MARCAS.find(q => s.toLowerCase().includes(q));
  if (m) erros.push(`${f}: tem o nome de uma marca de terceiro`);
  if (SEGREDO.test(s)) erros.push(`${f}: parece ter um segredo ou um endereço de servidor`);
}
if (erros.length) { console.error(`${erros.length} problema(s):\n- ${erros.join('\n- ')}`); process.exit(1); }
console.log(`Tudo certo: ${js.length} arquivos do jogo, ${pt.length} textos em 8 idiomas, ${versionados.length} arquivos no repositório.`);
