// Monta o jogo/textos.js a partir de idiomas/*.json (o pt.json é a lista de textos; os outros, na mesma ordem).
// Uso: node scripts/textos.mjs            grava o jogo/textos.js
//      node scripts/textos.mjs --conferir só diz se está em dia (é o que o verificar.mjs usa)
import fs from 'node:fs';
import path from 'node:path';
const RAIZ = path.resolve(import.meta.dirname, '..'), SAIDA = path.join(RAIZ, 'jogo/textos.js');
export const IDIOMAS = ['en', 'es', 'fr', 'de', 'it', 'nl', 'pl'];
const ler = l => JSON.parse(fs.readFileSync(path.join(RAIZ, 'idiomas', `${l}.json`), 'utf8'));
const marcas = s => (s.match(/\{\d\}/g) ?? []).sort().join();
export function montar() {
  const pt = ler('pt'), dic = {}, erros = [];
  if (new Set(pt).size !== pt.length) erros.push('idiomas/pt.json tem texto repetido');
  for (const l of IDIOMAS) {
    const v = ler(l);
    if (v.length !== pt.length) erros.push(`idiomas/${l}.json tem ${v.length} textos; o pt.json tem ${pt.length}`);
    pt.forEach((p, i) => {
      if (typeof v[i] !== 'string' || !v[i].trim()) erros.push(`${l}: falta a tradução de "${p}"`);
      else if (marcas(p) !== marcas(v[i])) erros.push(`${l}: os marcadores de "${p}" não batem`);
    });
    dic[l] = v;
  }
  return {pt, erros, js: `/* Textos do jogo e traduções, na mesma ordem. Montado pelo scripts/textos.mjs: não editar à mão. */\nwindow.MopaluKeys=${JSON.stringify(pt)};\nwindow.MopaluDict=${JSON.stringify(dic)};\n`};
}
if (process.argv[1] === import.meta.filename) {
  const {erros, js} = montar();
  if (!erros.length && process.argv.includes('--conferir') && fs.readFileSync(SAIDA, 'utf8') !== js) erros.push('jogo/textos.js está velho: rode node scripts/textos.mjs');
  if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
  if (!process.argv.includes('--conferir')) fs.writeFileSync(SAIDA, js);
  console.log('Textos em dia.');
}
