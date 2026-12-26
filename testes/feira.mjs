// A feira pelo lado do servidor: peça rara única, compra e venda sem duplicar, pedido de ajuda, campeões do mês e tema da semana.
// Uso: BANCO_TESTE=postgres://... node testes/feira.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import WebSocket from 'ws';
import {bancoVazio} from './apoio.mjs';
import {abrirBanco} from '../servidor/banco.mjs';
import {criarOnline} from '../servidor/online.mjs';
import {CHANCE, RAROS, REGRA, mesDe, precoMax, semanaDe} from '../servidor/feira.mjs';

assert.equal(mesDe(new Date('2027-01-01T02:59:00Z')), '2026-12'); assert.equal(mesDe(new Date('2027-01-01T03:00:00Z')), '2027-01');
assert.equal(semanaDe(Date.parse('2026-12-28T03:00:00Z')) - semanaDe(Date.parse('2026-12-28T02:59:00Z')), 1, 'a semana vira na segunda, à meia-noite de Brasília');
assert.equal(precoMax(99, 0, false), precoMax(3, 0, false), 'nível inventado não vale em conta nova');

const moveis = fs.readFileSync(new URL('../jogo/moveis.js', import.meta.url), 'utf8'); for (const i in RAROS) assert.ok(moveis.includes(`${i.slice(0, -1)}:[`) && moveis.includes(`case"${i.slice(0, -1)}"`), `${i} não tem desenho no jogo`);
assert.equal((moveis.match(/"unico"\]/g) ?? []).length, Object.keys(RAROS).length, 'peça rara do jogo que o servidor não conhece');

const vazio = await bancoVazio(); if (!vazio) { console.log('Sem BANCO_TESTE, só as regras rodaram.'); process.exit(process.env.CI ? 1 : 0); }
const banco = await abrirBanco(vazio.url); let sorte = [];
const o = criarOnline(banco, {sorteia: () => sorte.length ? sorte.shift() : .999}), h = http.createServer((p, r) => o.api(p).then(([st, cab, c]) => { r.writeHead(st, cab); r.end(c); }));
h.on('upgrade', o.sobe); await new Promise(ok => h.listen(0, ok)); const porta = h.address().port, dorme = ms => new Promise(ok => setTimeout(ok, ms)); let ip = 0;
const eu = o => ({n: 'TICO', j: 'JOANA', f: 's1', g: 'M', st: 'adult', w: {}, c: null, s: 3, nv: 5, a: 'normal', d: true, b: false, ...o});
async function jogador(j, moedas = 1000, c) {
  c ??= await (await fetch(`http://127.0.0.1:${porta}/api/conta`, {method: 'POST', headers: {'x-forwarded-for': `10.0.0.${++ip}`}})).json();
  const ws = new WebSocket(`ws://127.0.0.1:${porta}/online`, {headers: {'x-forwarded-for': `10.1.0.${++ip}`}}), l = [], esp = [];
  ws.on('message', d => { const m = JSON.parse(d), e = esp.find(e => e.k === m[0]); if (e) { esp.splice(esp.indexOf(e), 1); e.ok(m); } else l.push(m); });
  const p = {c, id: c.id, ws, l, manda: (...m) => ws.send(JSON.stringify(m)), limpa: () => { l.length = 0; }, tem: k => l.filter(m => m[0] === k),
    espera: k => { const i = l.findIndex(m => m[0] === k); if (i >= 0) return Promise.resolve(l.splice(i, 1)[0]); return new Promise((ok, nao) => { esp.push({k, ok}); setTimeout(() => nao(new Error(`${j}: não chegou ${k}; veio ${JSON.stringify(l).slice(0, 400)}`)), 2500).unref(); }); },
    saldo: async () => (await banco.q('SELECT saldo FROM cofre WHERE conta = $1', [c.id]))[0]?.saldo};
  await new Promise(ok => ws.on('open', ok)); p.manda('ola', {v: 2, ...c, eu: eu({j, n: 'B' + j}), x: 22, y: 24}); await p.espera('meus');
  if (moedas) { p.manda('cofre', moedas, 1); await p.espera('cofre'); await p.espera('cofre'); } await dorme(60); p.limpa(); return p;
}
const calmo = async () => { await dorme(2100); };
const caso = async (n, f) => { const t = Date.now(); try { await f(); console.log(`ok   ${n} (${Date.now() - t} ms)`); } catch (e) { console.error(`RUIM ${n}: ${e.stack}`); process.exitCode = 1; } };
const A = await jogador('ANA'), B = await jogador('BETO'), C = await jogador('CAIO', 0);

await caso('peça rara: o servidor sorteia, numera e não repete', async () => {
  const unico = Object.keys(RAROS).filter(i => RAROS[i] === 1); sorte = [0, 0]; A.manda('sorte'); assert.deepEqual(await A.espera('achou'), ['achou', unico[0], 1, 1]);
  const [r] = (await A.espera('raros'))[1]; assert.deepEqual(r.slice(1, 5), [unico[0], 1, 1, 'ANA']); assert.match(r[5], /^\d\d\/\d\d$/);
  sorte = [0, 0]; B.manda('sorte'); assert.equal((await B.espera('achou'))[1], unico[1], 'a única que saiu não sai de novo');
  sorte = [CHANCE[0][1] + CHANCE[1][1] + .0001, 0]; B.manda('sorte'); const l = await B.espera('achou'); assert.equal(l[3], 50); await dorme(50); B.limpa();
  await banco.q('UPDATE sorte SET n = $2 WHERE conta = $1', [B.id, REGRA.tentativas]); sorte = [0, 0]; B.manda('sorte'); await dorme(150); assert.equal(B.tem('achou').length, 0, 'tentativas do dia'); sorte = [];
});
await caso('vender a rara: sai de casa, muda de dono e guarda quem achou', async () => {
  const [k] = await banco.q('SELECT id, item FROM peca WHERE dono = $1', [A.id]); A.limpa(); A.manda('vende', 1, 'raro', Number(k.id), 900); assert.deepEqual(await A.espera('negocio'), ['negocio', 1, 1]); assert.deepEqual((await A.espera('raros'))[1], []);
  A.manda('vende', 2, 'raro', Number(k.id), 900); assert.deepEqual(await A.espera('negocio'), ['negocio', 2, 0], 'a mesma peça não vai para duas bancas');
  B.manda('feira', {tipo: 'raro'}); const f = (await B.espera('feira'))[1]; assert.equal(f.l.length, 1); assert.deepEqual(f.l[0].slice(1, 7), ['ANA', 'raro', k.item, 1, 900, 0]); B.limpa();
  // Dois tocam em comprar na mesma hora: um leva.
  C.manda('cofre', 5000, 1); await C.espera('cofre'); C.limpa(); B.manda('compra', f.l[0][0]); C.manda('compra', f.l[0][0]); await dorme(300); assert.equal(B.tem('comprou').length + C.tem('comprou').length, 1);
  const q = B.tem('comprou').length ? B : C; assert.equal(await q.saldo(), q === B ? 100 : 4100); assert.equal(await A.saldo(), 1810, 'dez por cento somem da economia'); assert.deepEqual((await A.espera('vendeu'))[1], [[k.item, 810]]);
  const [n] = (await q.espera('raros'))[1].filter(r => r[1] === k.item); assert.equal(n[4], 'ANA', 'quem achou fica na peça'); q.manda('precos', k.item); assert.deepEqual((await q.espera('precos'))[2], [900]);
});
await caso('item comum: a entrega espera o aparelho confirmar', async () => {
  await calmo(); A.limpa(); B.limpa(); A.manda('vende', 3, 'item', 'Carpa dourada', 60); await A.espera('negocio'); A.manda('vende', 3, 'item', 'Carpa dourada', 60); await A.espera('negocio'); assert.equal((await banco.q("SELECT 1 FROM negocio WHERE item = 'Carpa dourada'")).length, 1, 'o mesmo número não abre duas');
  A.manda('vende', 4, 'item', 'Carpa dourada', 999999); assert.deepEqual(await A.espera('nao'), ['nao', 'preco']); A.manda('vende', 5, 'item', '<b>', 5); assert.deepEqual(await A.espera('nao'), ['nao', 'feira']); A.manda('vende', 6, 'movel', Object.keys(RAROS)[0], 5); assert.deepEqual(await A.espera('nao'), ['nao', 'feira'], 'rara não passa por comum');
  const [n] = await banco.q("SELECT id FROM negocio WHERE item = 'Carpa dourada'"); A.manda('compra', Number(n.id)); assert.deepEqual(await A.espera('nao'), ['nao', 'vendido'], 'não compra de si mesmo');
  const q = C; q.limpa(); q.manda('compra', Number(n.id)); const e = (await q.espera('entrega'))[1]; assert.deepEqual(e[0].slice(1), ['item', 'Carpa dourada', 1, 0]);
  q.ws.close(); await dorme(100); const q2 = await (async () => { const p = await jogador('CAIO', 0, q.c); return p; })(); Object.assign(C, q2);
  assert.equal((await banco.q("SELECT estado FROM negocio WHERE id = $1", [n.id]))[0].estado, 'feito'); C.manda('recebi', [Number(n.id)]); await dorme(80); assert.equal((await banco.q('SELECT estado FROM negocio WHERE id = $1', [n.id]))[0].estado, 'fim');
});
await caso('sem saldo não compra, e fechar a banca devolve', async () => {
  await calmo(); await banco.q('UPDATE cofre SET saldo = 5 WHERE conta = $1', [B.id]); A.limpa(); B.limpa(); A.manda('vende', 7, 'movel', 'sofa', 200); await A.espera('negocio'); const id = (await A.espera('meus'))[1][0][0];
  B.manda('compra', id); assert.deepEqual(await B.espera('nao'), ['nao', 'saldo']); assert.equal(await B.saldo(), 5); B.manda('fecha', id); assert.deepEqual(await B.espera('nao'), ['nao', 'vendido'], 'a banca é de outro');
  A.manda('fecha', id); assert.deepEqual((await A.espera('entrega'))[1][0].slice(1), ['movel', 'sofa', 1, 1]); A.manda('recebi', [id]);
  await calmo(); A.manda('vende', 8, 'movel', 'sofa', 200); await A.espera('negocio'); await banco.q("UPDATE negocio SET ate = now() - interval '1 minute' WHERE conta = $1 AND num = 8", [A.id]); await o.faxina(); assert.equal((await banco.q('SELECT estado FROM negocio WHERE conta = $1 AND num = 8', [A.id]))[0].estado, 'volta', 'venceu, volta sozinho');
});
await caso('pedido de ajuda: o pagamento fica guardado e sai uma vez', async () => {
  await calmo(); A.limpa(); C.limpa(); const a0 = await A.saldo(), c0 = await C.saldo(); A.manda('pede', 20, 'busca', 'Concha rosa', 3, 90); await A.espera('negocio'); assert.equal(await A.saldo(), a0 - 90); const id = (await A.espera('meus'))[1].at(-1)[0];
  A.manda('pega', id); assert.deepEqual(await A.espera('nao'), ['nao', 'vendido'], 'não ajuda a si mesmo'); C.manda('ajudou', id); assert.deepEqual((await C.espera('ajudou')).slice(1, 3), [id, 0], 'sem reservar não vale');
  C.manda('pega', id); assert.deepEqual(await C.espera('pegou'), ['pegou', id, 'busca', 'Concha rosa', 3, 90]); B.limpa(); B.manda('pega', id); assert.deepEqual(await B.espera('nao'), ['nao', 'vendido'], 'reservado');
  C.manda('ajudou', id); assert.deepEqual(await C.espera('ajudou'), ['ajudou', id, 1, 90]); C.manda('ajudou', id); assert.deepEqual((await C.espera('ajudou')).slice(2), [1, 0], 'repetido não paga de novo'); assert.equal(await C.saldo(), c0 + 90); assert.deepEqual((await A.espera('entrega'))[1].at(-1).slice(1), ['busca', 'Concha rosa', 3, 0]);
  await calmo(); A.manda('pede', 21, 'limpa', null, 1, 50); await A.espera('negocio'); await dorme(50); const a1 = await A.saldo(), [n] = await banco.q('SELECT id FROM negocio WHERE conta = $1 AND num = 21', [A.id]); A.manda('fecha', Number(n.id)); await dorme(120); assert.equal(await A.saldo(), a1 + 50, 'desistiu, volta');
  A.manda('pede', 22, 'rega', null, 1, 99999); await dorme(100); assert.equal(await A.saldo(), a1 + 50);
});
await caso('campeões do mês: teto por dia, e o pódio do mês passado', async () => {
  await calmo(); A.limpa(); A.manda('placar', {pesca: 50, colecao: 900, chute: 5}); A.manda('placar', {pesca: 50}); await dorme(150); A.manda('campeoes', 'pesca'); const p = await A.espera('campeoes'); assert.deepEqual([p[2][0][5], p[3], p[4]], [60, 1, 60]); A.manda('campeoes', 'colecao'); assert.equal((await A.espera('campeoes'))[4], 20);
  await banco.q("UPDATE placar SET mes = (mes - interval '1 month')::date WHERE tipo = 'pesca'"); A.ws.close(); await dorme(120); const c = A.c, w = new WebSocket(`ws://127.0.0.1:${porta}/online`); const m = await new Promise(ok => { w.on('open', () => w.send(JSON.stringify(['ola', {v: 2, ...c, eu: eu({j: 'ANA', n: 'BANA'}), x: 22, y: 24}]))); w.on('message', d => { const q = JSON.parse(d); if (q[0] === 'podio') ok(q); }); });
  assert.deepEqual(m, ['podio', [['pesca', 1, mesDe(new Date(Date.UTC(+mesDe().slice(0, 4), +mesDe().slice(5) - 2, 15)))]], 0, 0]); w.close(); await dorme(100); Object.assign(A, await jogador('ANA', 0, c));
});
await caso('tema da semana: inscreve, vota em até cinco e paga uma vez', async () => {
  const casa = {ap: true, n: 3, cs: {quarto: {wall: 1, floor: 0, rm: []}, sala: {wall: 6, floor: 1, rm: [{i: 'sofa', x: 1, y: 0}, {i: Object.keys(RAROS)[5], x: 3, y: 0}]}}, fishN: {}, bugN: {}};
  A.limpa(); B.limpa(); A.manda('tema', 'entra', casa); assert.equal((await A.espera('tema'))[3], 1); B.manda('tema', 'vota', B.id); B.manda('tema', 'vota', A.id); assert.deepEqual(await B.espera('votou'), ['votou', 1]); const t = await B.espera('tema'); assert.deepEqual([t[2][0][0], t[2][0][5], t[5]], [A.id, 1, 4]); B.manda('tema', 'vota', A.id); assert.deepEqual(await B.espera('votou'), ['votou', 0]);
  B.manda('tema', 'casa', A.id); assert.deepEqual((await B.espera('vitrine'))[3].cs.sala.rm.map(m => m.i), ['sofa'], 'rara que não é dele não aparece');
  const s = semanaDe(); await banco.q('UPDATE tema SET semana = $1', [s - 1]); await banco.q("UPDATE voto SET chave = $1 WHERE chave LIKE 'tema:%'", ['tema:' + (s - 1)]); const a0 = await A.saldo(), c = A.c;
  for (const ganha of [300, 0]) { A.ws.close(); await dorme(120); Object.assign(A, await jogador('ANA', 0, c)); assert.equal(await A.saldo(), a0 + 300, String(ganha)); }
});
await caso('gostar da casa só depois de visitar', async () => { B.limpa(); B.manda('gostei', A.id); await dorme(120); assert.equal(B.tem('votou').length, 0); assert.equal((await banco.q("SELECT 1 FROM placar WHERE tipo = 'casa'")).length, 0); });
await caso('casa de aluguel: divide, cobra todos ou ninguém, enche e tem fila', async () => {
  await calmo(); await banco.q('UPDATE cofre SET saldo = 9000'); await banco.q('INSERT INTO amizade (de, para, aceita) VALUES ($1, $2, true)', [A.id, B.id]); for (const j of [A, B]) { const c = j.c; j.ws.close(); await dorme(120); Object.assign(j, await jogador(j === A ? 'ANA' : 'BETO', 0, c)); }
  A.manda('aluga', 'lago', 9, []); assert.deepEqual(await A.espera('nao'), ['nao', 'calma'], 'dez dias no mínimo'); A.manda('aluga', 'lago', 10, [B.id, C.id]); const d = await B.espera('dividir'); assert.deepEqual(d.slice(2), ['BANA', 'lago', 10, 2500], 'só quem é amigo recebe'); assert.equal(C.tem('dividir').length, 0);
  B.manda('divide', d[1], 1); const al = await A.espera('alugou'); assert.deepEqual([al[1], al[2], al[4]], ['lago', 10, ['BETO']]); await B.espera('alugou'); await dorme(60); assert.deepEqual([await A.saldo(), await B.saldo()], [6500, 6500]); B.manda('divide', d[1], 1); await B.espera('nao');
  A.manda('aluga', 'vinha', 10, []); assert.deepEqual(await A.espera('nao'), ['nao', 'alugada']); await banco.q('DELETE FROM aluguel'); await calmo(); await banco.q('UPDATE cofre SET saldo = 100 WHERE conta = $1', [B.id]); A.manda('aluga', 'lago', 10, [B.id]); const e = await B.espera('dividir'); B.manda('divide', e[1], 1); assert.deepEqual(await A.espera('nao'), ['nao', 'saldoG']); assert.equal(await A.saldo(), 6500, 'faltou para um, ninguém paga');
  // Cheia: quem chega entra na fila; abriu, é a vez dele, e quem não está na fila não passa na frente.
  const {hoje} = await import('../servidor/aluguel.mjs'); await banco.q("INSERT INTO aluguel (tipo, dias, inicio, fim) SELECT 'lago', 10, $1, $1 + k FROM generate_series(3, 6) k", [hoje()]); await banco.q('INSERT INTO hospede (aluguel, conta, ordem, pagou) SELECT id, $1, 0, 0 FROM aluguel', [C.id]); await calmo(); A.limpa(); A.manda('aluguel'); const v = (await A.espera('aluguel'))[2].lago; assert.deepEqual([v[0], v[2], v[3]], [0, 0, 0]); A.manda('aluga', 'lago', 10, []); assert.deepEqual(await A.espera('nao'), ['nao', 'cheia']);
  A.manda('fila', 'lago', 1); assert.deepEqual(await A.espera('fila'), ['fila', 'lago', 1]); await banco.q("DELETE FROM aluguel WHERE fim = $1", [hoje() + 3]); await o.faxina(); assert.deepEqual(await A.espera('vez'), ['vez', 'lago']); await banco.q('UPDATE cofre SET saldo = 9000'); await calmo(); B.limpa(); B.manda('aluga', 'lago', 10, []); assert.deepEqual(await B.espera('nao'), ['nao', 'cheia'], 'a vaga é de quem foi chamado');
  A.manda('aluga', 'lago', 10, []); await A.espera('alugou'); A.manda('festa'); assert.deepEqual((await B.espera('convite')).slice(1), [A.id, 4]); A.manda('festa'); await dorme(150); assert.equal(B.tem('convite').length, 0, 'uma festa por estadia');
});
await caso('o que a revisão achou: folga fracionada, uma ajuda por vez, vez guardada, casa sem ninguém e prêmio de quem voltou tarde', async () => {
  const {hoje} = await import('../servidor/aluguel.mjs'), religa = async (p, n) => { p.ws.close(); await dorme(150); Object.assign(p, await jogador(n, 0, p.c)); };
  await banco.q("UPDATE cofre SET folga = .4, em = now() - interval '4 seconds' WHERE conta = $1", [B.id]); await calmo(); const [f0] = await banco.q('SELECT num FROM cofre WHERE conta = $1', [B.id]); B.limpa(); B.manda('cofre', -1, f0.num + 1); await B.espera('cofre'); const [f1] = await banco.q('SELECT folga FROM cofre WHERE conta = $1', [B.id]); assert.ok(f1.folga > .45 && f1.folga < 1, 'a fração não se perde: ' + f1.folga);
  await calmo(); A.manda('pede', 40, 'rega', null, 1, 50); await A.espera('negocio'); A.manda('pede', 41, 'limpa', null, 1, 50); await A.espera('negocio'); await dorme(60); const l = await banco.q("SELECT id FROM negocio WHERE conta = $1 AND num IN (40, 41) ORDER BY num", [A.id]); B.limpa(); B.manda('pega', Number(l[0].id)); await B.espera('pegou'); B.manda('pega', Number(l[1].id)); assert.deepEqual(await B.espera('nao'), ['nao', 'umaAjuda']);
  await banco.q('DELETE FROM aluguel'); await banco.q('DELETE FROM fila'); await banco.q("INSERT INTO aluguel (tipo, dias, inicio, fim) SELECT 'farol', 10, $1, $1 + 10 FROM generate_series(1, 3)", [hoje()]); await banco.q("INSERT INTO aluguel (tipo, dias, inicio, fim) SELECT 'vinha', 10, $1, $1 + 10 FROM generate_series(1, 4)", [hoje()]);
  await banco.q("INSERT INTO fila (tipo, conta) VALUES ('farol', $1), ('farol', $2)", [A.id, B.id]); B.manda('aluguel'); A.manda('aluguel'); await dorme(250); assert.equal((await banco.q("SELECT count(*)::int AS n FROM fila WHERE chamado IS NOT NULL"))[0].n, 1, 'uma vaga, um chamado'); const [vz] = await banco.q('SELECT conta FROM fila WHERE chamado IS NOT NULL'), quem = [A, B].find(x => x.id === vz.conta); quem.ws.close(); await dorme(150);
  const w = new WebSocket(`ws://127.0.0.1:${porta}/online`); await new Promise((ok, nao) => { setTimeout(() => nao(new Error('entrou e não soube da vez')), 3000); w.on('open', () => w.send(JSON.stringify(['ola', {v: 2, ...quem.c, eu: eu({j: quem === A ? 'ANA' : 'BETO', n: quem === A ? 'BANA' : 'BBETO'}), x: 22, y: 24}]))); w.on('message', d => JSON.parse(d)[0] === 'vez' && ok()); }); w.close(); await dorme(150); Object.assign(quem, await jogador(quem === A ? 'ANA' : 'BETO', 0, quem.c));
  await o.faxina(); assert.equal((await banco.q('SELECT count(*)::int AS n FROM aluguel'))[0].n, 0, 'casa sem ninguém fica livre'); await banco.q('DELETE FROM fila');
  const s = semanaDe() - 3; await banco.q("DELETE FROM voto WHERE chave LIKE 'tema:%'"); await banco.q('DELETE FROM tema'); await banco.q("INSERT INTO tema (semana, conta, casa) VALUES ($1, $2, '{}')", [s, A.id]); await banco.q('INSERT INTO voto (chave, de, para) VALUES ($1, $2, $3)', ['tema:' + s, B.id, A.id]); await dorme(60); const a0 = await A.saldo(); await religa(A, 'ANA'); assert.equal(await A.saldo(), a0 + 300, 'voltou três semanas depois e recebeu');
});
await caso('mistério do mês: o servidor diz se está perto, cinco por dia, e o primeiro leva a única', async () => {
  const mes = (await banco.q("SELECT to_char(now() - interval '3 hours', 'YYYY-MM-01') AS m"))[0].m; await banco.q('INSERT INTO misterio (mes, x, y) VALUES ($1, 24, 44) ON CONFLICT (mes) DO UPDATE SET x = 24, y = 44, conta = NULL, item = NULL, achado = NULL', [mes]);
  A.limpa(); B.limpa(); A.manda('misterio'); assert.deepEqual(await A.espera('misterio'), ['misterio', null, '', 0, 5]);
  await calmo(); A.manda('cava'); const c = await A.espera('cavou'); assert.deepEqual([c[1], c[2], c[3]], [1, 2, 4], 'vinte para baixo: morno');
  await banco.q('UPDATE misterio SET x = 22, y = 25'); sorte = [0, 0]; await banco.q('UPDATE conta SET criada = now() WHERE id = $1', [B.id]); await banco.q("UPDATE conta SET criada = now() - interval '4 days' WHERE id = $1", [A.id]); await calmo(); A.manda('cava'); assert.deepEqual((await A.espera('desvendou')).slice(0, 2), ['desvendou', 1]); A.manda('cava'); assert.equal((await A.espera('misterio'))[3], 1, 'já achou');
  await calmo(); B.manda('cava'); assert.deepEqual(await B.espera('desvendou'), ['desvendou', 0, ''], 'o segundo não leva a peça'); await banco.q('DELETE FROM cavada'); await banco.q('UPDATE misterio SET x = 160, y = 80');
  for (let i = 0; i < 6; i++) { await calmo(); B.manda('cava'); await dorme(700); } assert.equal((await banco.q('SELECT n FROM cavada WHERE conta = $1', [B.id]))[0].n, 5, 'cinco por dia');
  sorte = [0, 0, 0]; A.limpa(); await banco.q('UPDATE conta SET criada = now() WHERE id = $1', [A.id]); A.manda('lenda', 'capitao'); await dorme(150); assert.equal(A.tem('achou').length, 0, 'conta nova espera'); await banco.q("UPDATE conta SET criada = now() - interval '4 days' WHERE id = $1", [A.id]);
  sorte = [0, 0, 0, 0]; A.manda('lenda', 'chute'); A.manda('lenda', 'yeti'); await A.espera('achou'); A.manda('lenda', 'capitao'); A.manda('lenda', 'rei'); await dorme(150); assert.equal(A.tem('achou').length, 0, 'uma por dia'); sorte = [];
});
await caso('quem divide o aluguel se vê lá dentro, e o aviso com o jogo fechado só conta', async () => {
  const {hoje} = await import('../servidor/aluguel.mjs'); await banco.q('DELETE FROM aluguel'); const [a] = await banco.q("INSERT INTO aluguel (tipo, dias, inicio, fim) VALUES ('lago', 10, $1, $1 + 10) RETURNING id", [hoje()]); await banco.q('INSERT INTO hospede (aluguel, conta, ordem, pagou) VALUES ($1, $2, 0, 0), ($1, $3, 1, 0)', [a.id, A.id, B.id]);
  A.limpa(); B.limpa(); A.manda('alu'); assert.deepEqual(await A.espera('aluCom'), ['aluCom', []]); B.manda('alu'); assert.equal((await B.espera('aluCom'))[1][0][0], A.id); assert.equal((await A.espera('chegou'))[1], B.id); B.manda('casa', 50, 100, 0, 0); assert.equal((await A.espera('casa'))[1], B.id);
  A.manda('casaSai'); assert.equal((await B.espera('casaFim'))[1], A.id); A.limpa(); A.manda('alu'); assert.equal((await A.espera('aluCom'))[1][0][0], B.id, 'quem ficou continua lá'); A.manda('casaSai'); B.manda('casaSai');
  await banco.q('INSERT INTO carta (de, para, frase) VALUES ($1, $2, 1)', [A.id, B.id]); const r = await fetch(`http://127.0.0.1:${porta}/api/novo`, {headers: {Authorization: `Bearer ${B.c.id}.${B.c.chave}`}}), o1 = await r.json(); assert.deepEqual([o1.carta >= 1, Object.keys(o1).sort().join()], [true, 'amigo,carta,venda,vez']); assert.equal((await fetch(`http://127.0.0.1:${porta}/api/novo`)).status, 401);
});
await caso('apagar a conta solta a peça rara para o mundo', async () => {
  const [k] = await banco.q('SELECT item, dono FROM peca WHERE num = 1 AND item = $1', [Object.keys(RAROS)[0]]); await banco.q('DELETE FROM conta WHERE id = $1', [k.dono]); const [d] = await banco.q('SELECT dono FROM peca WHERE item = $1', [k.item]); assert.equal(d.dono, null);
  sorte = [0, 0]; A.manda('sorte'); assert.equal((await A.espera('achou'))[1], k.item);
});
o.fim(); h.close(); await dorme(100); await banco.fim(); await vazio.apagar?.(); process.exit();
