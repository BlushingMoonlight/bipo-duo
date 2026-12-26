// Escolhe os lugares em que o mistério do mês pode estar: chão alcançável a pé, longe da rua e com folga em volta. O servidor não
// conhece o mapa, então a lista fica pronta no servidor/cantos.mjs. Uso: node scripts/cantos.mjs   (precisa do Chromium do Playwright)
import fs from 'node:fs';
import path from 'node:path';
import {abrir, ligar, navegador} from '../testes/apoio.mjs';
const s = await ligar(), nav = await navegador(), j = await abrir(nav, s.url); await j.cidade();
const [l, le] = await j.jogo(({P}) => {
  const t = P.MUNDO.T, G = t.M, r = [], livre = (x, y) => t.alcance[y * G.N + x];
  for (let y = 4; y < 88; y += 3) for (let x = 46 + y % 2; x < G.N - 2; x += 4) if (livre(x, y) && livre(x + 1, y) && livre(x, y + 1) && livre(x - 1, y) && ![10, 15].includes(G.at(x, y)) && t.regiao(x, y)) r.push([x, y]);
  return [r, window.Historias.LE.map(l => l.id)];
});
fs.writeFileSync(path.join(import.meta.dirname, '../servidor/cantos.mjs'), `// Montado pelo scripts/cantos.mjs: não editar à mão. Os lugares do mistério do mês e as lendas do jogo.\nexport const CANTOS = ${JSON.stringify(l)};\nexport const LENDAS = new Set(${JSON.stringify(le)});\n`);
console.log(l.length, 'lugares,', le.length, 'lendas'); await nav.close(); await s.parar(); process.exit();
