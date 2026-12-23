// O servidor: a saúde, a página, a compressão, o "não mudou", o que ele não entrega e a parada limpa. Uso: node testes/servidor.mjs
import assert from 'node:assert/strict';
import http from 'node:http';
import {ligar} from './apoio.mjs';
const s = await ligar(), pedir = (caminho, op = {}) => new Promise((ok, erro) => {
  http.request(s.url + '/', {path: caminho, ...op}, r => { const p = []; r.on('data', d => p.push(d)); r.on('end', () => ok({st: r.statusCode, cab: r.headers, corpo: Buffer.concat(p)})); }).on('error', erro).end();
});
try {
  const saude = await pedir('/saude');
  assert.equal(saude.st, 200); assert.equal(String(saude.corpo), 'ok');
  const pagina = await pedir('/');
  assert.equal(pagina.st, 200); assert.match(String(pagina.corpo), /<h1>Bipo Duo<\/h1>/);
  assert.match(pagina.cab['content-security-policy'], /default-src 'self'/); assert.equal(pagina.cab['cache-control'], 'no-cache');
  const br = await pedir('/textos.js', {headers: {'accept-encoding': 'gzip, br'}}), cru = await pedir('/textos.js');
  assert.equal(br.cab['content-encoding'], 'br'); assert.equal(cru.cab['content-encoding'], undefined); assert.ok(br.corpo.length < cru.corpo.length / 2);
  assert.equal((await pedir('/textos.js', {headers: {'if-none-match': br.cab.etag}})).st, 304);
  assert.equal((await pedir('/fontes/jersey-15-latin-400-normal.woff2')).cab['content-type'], 'font/woff2');
  assert.equal((await pedir('/', {method: 'HEAD'})).corpo.length, 0);
  for (const fora of ['/nada.js', '/../package.json', '/..%2fpackage.json', '/servidor/servidor.mjs', '/%', '//etc/passwd', '/__proto__']) assert.equal((await pedir(fora)).st, 404, fora);
  assert.equal((await pedir('/', {method: 'POST'})).st, 405);
  await s.parar();
  assert.equal(s.filho.exitCode, 0, 'a parada tem que ser limpa');
  console.log('Servidor: tudo certo.');
} finally { s.filho.kill('SIGKILL'); }
