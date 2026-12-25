// O servidor do Mopalu: entrega o jogo (a pasta jogo/), responde em /saude e, com banco, cuida da parte online (online.mjs).
// Tudo é lido e comprimido uma vez, ao ligar: nenhum pedido toca o disco, e só existe o que está na lista.
// Uso: node servidor/servidor.mjs
//   PORT          a porta (o padrão é 3000)
//   DATABASE_URL  o Postgres; sem ela, o jogo funciona inteiro e a parte online fica desligada
//   DONO          o nome de jogador de quem é a cobertura do prédio (docs/dokploy.md)
//   CHAT_LIVRE    "nao" desliga a conversa escrita entre amigos com 18 anos ou mais; na rua, sempre só frases prontas
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import {abrirBanco} from './banco.mjs';
import {criarOnline} from './online.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..', 'jogo');
const PORTA = Number(process.env.PORT ?? 3000);
const TIPOS = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8'};

const arquivos = new Map();
for (const e of fs.readdirSync(RAIZ, {recursive: true, withFileTypes: true})) {
  const tipo = TIPOS[path.extname(e.name)];
  if (!e.isFile() || !tipo) continue;
  const caminho = path.join(e.parentPath, e.name), corpo = fs.readFileSync(caminho), texto = !tipo.startsWith('font/') && !tipo.startsWith('image/png');
  const nome = '/' + path.relative(RAIZ, caminho).split(path.sep).join('/');
  arquivos.set(nome, {tipo, corpo, etag: `"${crypto.createHash('sha256').update(corpo).digest('base64url').slice(0, 22)}"`,
    br: texto ? zlib.brotliCompressSync(corpo, {params: {[zlib.constants.BROTLI_PARAM_QUALITY]: 9}}) : null, gzip: texto ? zlib.gzipSync(corpo) : null});
}
arquivos.set('/', arquivos.get('/index.html'));

// O banco pode demorar mais que o jogo para ligar: o jogo entra no ar na hora, e o online assim que o banco responder.
let online = null, banco = null, fechando = false;
async function ligarOnline(espera = 1000) {
  if (!process.env.DATABASE_URL || fechando) return;
  try { banco = await abrirBanco(process.env.DATABASE_URL); online = criarOnline(banco, {chat: process.env.CHAT_LIVRE !== 'nao', dono: (process.env.DONO ?? '').trim().toUpperCase()}); console.log('Parte online ligada.'); }
  catch (e) { console.error('Parte online esperando o banco:', e.message); setTimeout(ligarOnline, espera, Math.min(espera * 2, 60_000)).unref(); }
}

const SEGURANCA = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()', 'X-Robots-Tag': 'noindex'};

const servidor = http.createServer((pedido, resposta) => {
  const fim = (codigo, cab, corpo) => { resposta.writeHead(codigo, {...SEGURANCA, ...cab}); resposta.end(pedido.method === 'HEAD' ? undefined : corpo); };
  const simples = (codigo, corpo) => fim(codigo, {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(corpo)}, corpo);
  if (pedido.url.startsWith('/api/')) {
    if (online) return void online.api(pedido).then(([st, cab, corpo]) => { if (!resposta.destroyed) fim(st, cab, corpo); });
    return fim(200, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}, '{"online":false}');
  }
  if (pedido.method !== 'GET' && pedido.method !== 'HEAD') return simples(405, 'Método não aceito');
  const nome = pedido.url.split('?')[0];
  if (nome === '/saude') return simples(200, 'ok');
  const a = arquivos.get(nome);
  if (!a) return simples(404, 'Não encontrado');
  // O navegador sempre pergunta se mudou: a versão nova chega na próxima abertura, sem trocar o nome dos arquivos.
  const cab = {'Content-Type': a.tipo, ETag: a.etag, 'Cache-Control': nome.startsWith('/fontes/') || nome.startsWith('/vendor/') ? 'public, max-age=604800' : 'no-cache', Vary: 'Accept-Encoding'};
  if ((pedido.headers['if-none-match'] ?? '').split(',').some(e => e.trim().replace(/^W\//, '') === a.etag)) return fim(304, cab);
  const aceita = (pedido.headers['accept-encoding'] ?? '').split(',').map(p => p.trim()).filter(p => !/;\s*q=0(\.0*)?$/.test(p)).map(p => p.split(';')[0]);
  const cod = a.br && aceita.includes('br') ? 'br' : a.gzip && aceita.includes('gzip') ? 'gzip' : null;
  const corpo = cod ? a[cod] : a.corpo;
  if (cod) cab['Content-Encoding'] = cod;
  fim(200, {...cab, 'Content-Length': corpo.length}, corpo);
});
servidor.requestTimeout = 15_000;
servidor.on('upgrade', (p, s, c) => { s.on('error', () => {}); if (online) online.sobe(p, s, c); else s.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n'); });
servidor.listen(PORTA, () => console.log(`Mopalu no ar na porta ${servidor.address().port}, com ${arquivos.size - 1} arquivos`));
// O Dokploy pede para parar a cada versão nova: termina o que está respondendo e sai.
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => {
  fechando = true; online?.fim();
  servidor.close(() => { Promise.resolve(banco?.fim()).finally(() => process.exit(0)); });
  servidor.closeIdleConnections(); setTimeout(() => process.exit(0), 5000).unref();
});
await ligarOnline();
