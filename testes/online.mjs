// A parte online pelo lado do servidor, com jogadores simulados: a conta e a recuperação, as praças, o bloqueio, a visita, a carta,
// o casamento, a doação da casa, o teclado, a denúncia e o que ele recusa. Uso: BANCO_TESTE=postgres://... node testes/online.mjs
import assert from 'node:assert/strict';
import WebSocket from 'ws';
import {bancoVazio, ligar} from './apoio.mjs';
import {bicho, casa, fala, nomeLimpo} from '../servidor/regras.mjs';

// 1. As regras, sem servidor.
for (const s of ['oi, tudo bem?', 'Vamos pescar no lago', 'classe de computação', 'I love this shop', 'ça va bien ?', 'Está linda a sua casa!', 'skate às 15h']) assert.equal(fala(s).texto, s, s);
for (const s of ['meu zap é 9', 'www.x', 'entra em jogo.com', 'fala comigo @fulano', '1 2 3 4 5 6 7', 'meu insta', 'http://a']) assert.equal(fala(s).nao, 'contato', s);
for (const s of ['vai se f0der', 'FUCK', 'f u c k', 'p.o.r.r.a', 'púta', 'sh1t']) assert.equal(fala(s).nao, 'feia', s);
assert.equal(fala('\u200b  ').nao, 'vazia'); assert.equal(fala('a'.repeat(99)).texto.length, 60);
assert.equal(nomeLimpo('BIPO'), true); assert.equal(nomeLimpo('CUTE'), true); assert.equal(nomeLimpo('FUCK'), false);
const eu = (o = {}) => ({n: 'TICO', f: 's1', g: 'M', st: 'adult', w: {hat: 'palha'}, c: null, s: 3, a: 'normal', d: true, b: false, ...o});
assert.equal(bicho({...eu(), f: '<b>'}), null); assert.equal(bicho({...eu(), n: 'tico'}), null); assert.deepEqual(bicho({...eu(), w: {hat: '<i>', x: 'a'}, z: 1}).w, {});
const CASA = {ap: false, n: 0, cs: {quarto: {wall: 1, floor: 0, rm: [{i: 'casal', x: 1, y: 1}]}, sala: {wall: 6, floor: 1, rm: [{i: 'sofa', x: 1, y: 0}]}}, fishN: {'Carpa dourada': 1}, bugN: {}};
assert.deepEqual(casa(CASA), CASA); assert.equal(casa({cs: {sala: CASA.cs.sala}}), null); assert.equal(casa({cs: {...CASA.cs, sala: {wall: 1, floor: 1, rm: Array(99).fill({i: 'a', x: 0, y: 0})}}}), null);

const banco = await bancoVazio(); if (!banco) { console.log('Regras: tudo certo. Sem BANCO_TESTE, o resto não rodou.'); process.exit(process.env.CI ? 1 : 0); }
const s = await ligar({DATABASE_URL: banco.url, CHAT_LIVRE: 'sim'}), dorme = ms => new Promise(ok => setTimeout(ok, ms));
const api = async (m, u, c, corpo, cab = {}) => { const r = await fetch(s.url + '/api/' + u, {method: m, headers: {...(c ? {authorization: `Bearer ${c.id}.${c.chave}`} : {}), 'x-forwarded-for': `10.0.0.${++ip % 250}`, ...cab}, body: corpo && JSON.stringify(corpo)}); return {st: r.status, ...(await r.json().catch(() => ({})))}; };
let ip = 0;
async function jogador(o, c, op) {
  c ??= await api('POST', 'conta'); const ws = new WebSocket(s.url.replace('http', 'ws') + '/online', {headers: {'x-forwarded-for': `10.1.0.${++ip % 250}`}, ...op}), l = [], esp = [];
  ws.on('message', d => { const m = JSON.parse(d); l.push(m); for (const e of [...esp]) if (e.f(m)) { esp.splice(esp.indexOf(e), 1); e.ok(m); } });
  const j = {...c, c, ws, l, fechou: new Promise(ok => ws.on('close', ok)), manda: (...m) => ws.send(JSON.stringify(m)), tem: k => l.filter(m => m[0] === k), limpa: () => { l.length = 0; },
    espera: (k, f = () => true, ms = 3000) => { const g = m => m[0] === k && f(m), i = l.findIndex(g); if (i >= 0) return Promise.resolve(l.splice(i, 1)[0]); return new Promise((ok, nao) => { esp.push({f: g, ok: m => { l.splice(l.indexOf(m), 1); ok(m); }}); setTimeout(() => nao(new Error(`${o?.n}: não chegou ${k}; veio ${JSON.stringify(l).slice(0, 300)}`)), ms).unref(); }); }};
  await new Promise((ok, nao) => { ws.on('open', ok); ws.on('error', nao); }); j.manda('ola', {v: 1, ...c, eu: eu(o), x: 22, y: 24}); await j.espera('correio'); return j;
}
const caso = async (n, f) => { const t = Date.now(); try { await f(); console.log(`ok   ${n} (${Date.now() - t} ms)`); } catch (e) { console.error(`RUIM ${n}: ${e.stack}`); process.exitCode = 1; } };
let A, B, C;
await caso('a conta, a cópia do jogo e a recuperação', async () => {
  assert.equal((await api('GET', 'estado')).online, true);
  const c = await api('POST', 'conta'); assert.match(c.id, /^[A-Z2-9]{10}$/);
  assert.equal((await api('PUT', 'jogo', c, {jogo: '{"v":1}'})).st, 200); assert.equal((await api('PUT', 'jogo', {...c, chave: 'x'}, {jogo: '{}'})).st, 401); assert.equal((await api('PUT', 'jogo', c, {jogo: 'x'})).st, 400);
  assert.equal((await api('PUT', 'jogo', c, {jogo: '{' + 'a'.repeat(900_000)}).catch(() => ({st: 413}))).st, 413);
  const {codigo} = await api('POST', 'codigo', c); assert.match(codigo, /^(\w{4}-){3}\w{4}$/);
  const n = await api('POST', 'recuperar', null, {codigo: codigo.toLowerCase().replaceAll('-', ' ')}); assert.equal(n.id, c.id); assert.equal(n.jogo, '{"v":1}');
  assert.equal((await api('PUT', 'jogo', c, {jogo: '{}'})).st, 401, 'a chave velha não vale mais'); assert.equal((await api('POST', 'recuperar', null, {codigo: 'AAAA'})).st, 404);
  const [g] = await banco.q('SELECT * FROM conta WHERE id = $1', [c.id]); assert.ok(!JSON.stringify(g).includes(n.chave) && !Buffer.from(g.chave).toString('base64url').includes(n.chave), 'a chave não fica no banco');
  assert.equal((await api('DELETE', 'conta', n)).st, 200); assert.equal((await banco.q('SELECT 1 FROM conta WHERE id = $1', [c.id])).length, 0);
  const cab = {'x-forwarded-for': '9.9.9.9'}; let st; for (let i = 0; i < 12; i++) st = (await api('POST', 'conta', null, null, cab)).st; assert.equal(st, 429, 'criar conta tem limite por rede');
  assert.equal((await api('POST', 'conta', null, null, {origin: 'https://exemplo.test'})).st, 403);
});
await caso('a praça: entrar, andar, frase e sair', async () => {
  A = await jogador({n: 'ANA', g: 'F'}); B = await jogador({n: 'BETO'}); const e = await A.espera('entra'); assert.equal(e[1][0], B.id); assert.equal(e[1][1].n, 'BETO');
  B.manda('anda', 23, 24, 1); assert.deepEqual((await A.espera('anda'))[1], [[B.id, 23, 24, 1]]); B.manda('anda', 999, 1); B.manda('anda', 'x', {}); B.manda('frase', 3); assert.deepEqual(await A.espera('frase'), ['frase', B.id, 3]);
  B.manda('cara', 'heart'); await A.espera('cara'); B.manda('cara', '<b>'); B.manda('constructor'); B.manda('__proto__', 1); B.ws.send('lixo'); B.ws.send('{}'); await dorme(200); assert.equal(A.tem('anda').length + A.tem('cara').length, 0);
  B.manda('texto', 'vamos pescar?'); assert.deepEqual(await A.espera('texto'), ['texto', B.id, 'vamos pescar?', 0]); B.manda('texto', 'me chama no zap'); assert.deepEqual(await B.espera('nao'), ['nao', 'contato']);
  const d = await jogador({n: 'DUDA'}); await A.espera('entra'); d.ws.close(); assert.equal((await A.espera('sai'))[1], d.id); await B.espera('sai');
});
await caso('amizade, visita e carta', async () => {
  B.manda('visita', A.id); assert.deepEqual(await B.espera('nao'), ['nao', 'longe'], 'só amigo visita');
  B.limpa(); A.manda('amigo', 'pedir', B.id); await B.espera('amigos', m => m[1][0]?.id === A.id && !m[1][0].pedi); B.manda('amigo', 'aceita', A.id); await A.espera('novoAmigo'); await A.espera('amigos', m => m[1][0]?.ok);
  B.manda('visita', A.id); assert.equal((await A.espera('campainha'))[1], B.id); A.manda('porta', B.id, 1, CASA); const en = await B.espera('entrou'); assert.deepEqual(en[3], CASA); await A.espera('chegou');
  B.manda('casa', 100, 90, 1); assert.deepEqual(await A.espera('casa'), ['casa', B.id, 100, 90, 1]); A.manda('frase', 0); await B.espera('frase'); B.manda('casaSai'); await A.espera('casaFim'); A.manda('porta', B.id, 1, CASA); await dorme(100); assert.equal(B.tem('entrou').length, 0, 'sem campainha ninguém entra');
  B.ws.close(); await A.espera('amigoOff'); A.manda('carta', B.id, 2, 'Tomate'); await A.espera('foi'); A.manda('carta', B.id, 1, 'Milho'); assert.deepEqual(await A.espera('nao'), ['nao', 'presente']);
  B = await jogador({n: 'BETO'}, B.c); await A.espera('entra'); A.limpa(); B.manda('leu', 1); B.ws.close(); await A.espera('sai'); const [k] = await banco.q('SELECT * FROM carta'); assert.equal(k.presente, 'Tomate'); assert.ok(k.lida); B = await jogador({n: 'BETO'}, B.c);
});
await caso('casamento só com os dois', async () => {
  C = await jogador({n: 'CAIO'}); A.limpa(); C.manda('casar', A.id); assert.deepEqual(await C.espera('nao'), ['nao', 'longe']); A.manda('casarR', C.id, 1); assert.deepEqual(await A.espera('nao'), ['nao', 'longe']);
  B.manda('casar', A.id); await A.espera('pedido'); A.manda('casarR', B.id, 1); assert.equal((await A.espera('casou'))[2].n, 'BETO'); assert.equal((await B.espera('casou'))[2].n, 'ANA'); B.manda('casar', A.id); assert.deepEqual(await B.espera('nao'), ['nao', 'casar']);
});
await caso('doar a casa: aceita, volta e não duplica', async () => {
  A.limpa(); B.limpa(); A.manda('doar', B.id, CASA); const id = (await A.espera('doou'))[1]; const d = (await B.espera('correio'))[2][0]; assert.equal(d.id, id); assert.equal(d.casa, null, 'a casa só chega depois do sim');
  A.manda('doar', B.id, CASA); assert.deepEqual(await A.espera('nao'), ['nao', 'doacao']); B.manda('doacao', id, 1); assert.deepEqual((await B.espera('correio'))[2][0].casa, CASA); await A.espera('doacaoR'); B.manda('doacao', id, 0); B.manda('doacaoOk', id); await dorme(150); assert.equal((await banco.q('SELECT estado FROM doacao'))[0].estado, 'fechada');
  await banco.q("UPDATE doacao SET criada = now() - interval '8 days'"); A.manda('doar', B.id, CASA); const i2 = (await A.espera('doou'))[1]; A.limpa(); B.manda('doacao', i2, 0); const v = (await A.espera('correio', m => m[2][0]?.estado === 'volta'))[2][0]; assert.deepEqual(v.casa, CASA); A.manda('doacaoOk', i2);
});
await caso('bloqueio some dos dois lados e desfaz a amizade', async () => {
  await dorme(100); A.limpa(); B.limpa(); B.manda('bloqueia', A.id); await A.espera('sai', m => m[1] === B.id); await B.espera('sai', m => m[1] === A.id); await dorme(100); A.limpa(); B.limpa(); A.manda('frase', 1); A.manda('anda', 22, 25, 0); A.manda('amigo', 'pedir', B.id); A.manda('carta', B.id, 1); await dorme(400);
  assert.equal(B.l.length, 0, JSON.stringify(B.l)); assert.equal((await banco.q('SELECT 1 FROM amizade')).length, 0); assert.ok(C.tem('frase').length, 'os outros continuam vendo');
});
await caso('três denúncias calam por um dia', async () => {
  const l = [await jogador({n: 'EVA'}), await jogador({n: 'FAB'}), await jogador({n: 'GIL'})]; C.limpa(); C.manda('texto', 'oi gente'); for (const j of l) { j.manda('denuncia', C.id, 'fala'); await j.espera('denunciou'); } await C.espera('calado'); l[0].limpa(); C.manda('frase', 1); await C.espera('calado');
  const [d] = await banco.q('SELECT falas FROM denuncia LIMIT 1'); assert.ok(d.falas.includes('oi gente')); C.ws.close(); C = await jogador({n: 'CAIO'}, C.c); await C.espera('calado'); for (const j of l) j.ws.close();
});
await caso('praças cheias abrem outra, e amigo vai para a do amigo', async () => {
  const l = []; for (let i = 0; i < 26; i++) l.push(await jogador({n: 'P' + i})); const n = new Set(l.map(j => j.tem('sala')[0][1])); assert.ok(n.size >= 2); const x = l[0], y = l.find(j => j.tem('sala')[0][1] !== x.tem('sala')[0][1]);
  await banco.q('INSERT INTO amizade VALUES ($1, $2, true)', [x.id, y.id]); y.ws.close(); await y.fechou; const z = await jogador({n: 'ZE'}, y.c); assert.equal(z.tem('sala')[0][1], x.tem('sala')[0][1], 'cai na praça do amigo'); for (const j of [...l, z]) j.ws.close();
});
await caso('dois aparelhos, conta errada, mensagem demais e gente demais', async () => {
  const j = await jogador({n: 'UM'}), k = await jogador({n: 'UM'}, j.c); assert.equal(await j.fechou, 4001, 'o aparelho de antes sai'); const r = new WebSocket(s.url.replace('http', 'ws') + '/online'); r.on('open', () => r.send(JSON.stringify(['ola', {v: 1, id: 'X', chave: 'Y', eu: eu(), x: 1, y: 1}]))); assert.equal(await new Promise(ok => r.on('close', ok)), 4401);
  for (let i = 0; i < 600; i++) k.manda('anda', 20 + i % 3, 20, 0); assert.equal(await k.fechou, 4003); const e = new WebSocket(s.url.replace('http', 'ws') + '/online', {origin: 'https://exemplo.test'}); assert.match((await new Promise(ok => e.on('error', ok))).message, /403/);
});
await caso('opinião, falha e uso, sem dizer de quem', async () => {
  assert.equal((await api('POST', 'opiniao', null, {texto: 'Adorei o gato', versao: '1', idioma: 'pt'})).st, 200); assert.equal((await api('POST', 'opiniao', null, {texto: ''})).st, 400); for (let i = 0; i < 2; i++) await api('POST', 'falha', null, {texto: 'TypeError: x', versao: '1'}); assert.equal((await banco.q('SELECT vezes FROM falha'))[0].vezes, 2);
  await api('POST', 'uso', null, {abriu: 1, outro: 5, jogo: -3}); assert.deepEqual((await banco.q("SELECT evento, vezes FROM uso WHERE evento IN ('abriu', 'outro', 'jogo')")), [{evento: 'abriu', vezes: 1}]);
  assert.deepEqual((await banco.q("SELECT table_name, column_name FROM information_schema.columns WHERE table_name IN ('opiniao', 'falha', 'uso') AND column_name IN ('conta', 'ip', 'de')")), []);
});
for (const j of [A, B, C]) j?.ws.close(); await s.parar(); assert.equal(s.filho.exitCode, 0); await banco.apagar();
process.exit(process.exitCode ?? 0);
