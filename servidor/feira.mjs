// O que passa de um jogador para outro pela mão do servidor: peças raras, bancas, pedidos de ajuda, campeões do mês e tema da semana.
// Regra de tudo aqui: a coisa e a moeda mudam de dono na mesma transação, ou nada muda (docs/fluxo/feira.md).
import crypto from 'node:crypto';
import * as R from './regras.mjs';
import {CANTOS, LENDAS} from './cantos.mjs';

/** As peças raras e quantas existem no mundo. A arte está no jogo/moveis.js, com o mesmo nome. */
export const RAROS = {
  coroalua0: 1, dragaoj0: 1, relogiomar0: 1,
  baleiavd0: 10, arvcrist0: 10, globoneve0: 10, harpa0: 10, espelhoest0: 10,
  vasoazul0: 50, lampfolha0: 50, raposa0: 50, barcogar0: 50, caixamus0: 50, cogulampada0: 50, telescop0: 50, tapetenuv0: 50
};
/** A chance de cada tentativa, do mais raro para o menos raro. */
export const CHANCE = [[1, 1 / 6000], [10, 1 / 450], [50, 1 / 60]];
export const REGRA = {tentativas: 12, bancas: 8, pedidos: 4, novos: 20, dias: 7, diasPede: 3, taxa: .1, reserva: 10, votosTema: 5, gastoNovo: 1000, cavadas: 5, sorteLenda: 1 / 12, diasSorte: 3};
export const TETO_DIA = {colecao: 20, pesca: 60, trabalho: 6};
const PREMIO = [300, 200, 100], inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
/** O nível vem do aparelho; a idade da conta segura quem inventa um nível alto no primeiro dia. */
export const precoMax = (nv, dias, raro) => { const n = Math.min(nv, 3 + dias); return raro ? 3000 + 1000 * n : 200 + 200 * n; };
export const mesDe = (d = new Date()) => new Date(+d - 3 * 36e5).toISOString().slice(0, 7);                 // o mês e a semana viram à meia-noite de Brasília
export const semanaDe = (d = Date.now()) => Math.floor((Math.floor((d - 3 * 36e5) / 864e5) + 3) / 7);
const mesAntes = m => { const [a, b] = m.split('-').map(Number); return b === 1 ? `${a - 1}-12` : `${a}-${String(b - 1).padStart(2, '0')}`; };

export function criarFeira({q, tx, cofre, on, ve, amigos, viuCasa, sorteia = () => crypto.randomInt(2 ** 40) / 2 ** 40}) {
  let fila = Promise.resolve(); const emFila = f => { const r = fila.then(f); fila = r.catch(() => {}); return r; };
  const quando = d => { const t = new Date(+new Date(d) - 3 * 36e5); return `${String(t.getUTCDate()).padStart(2, '0')}/${String(t.getUTCMonth() + 1).padStart(2, '0')}`; };
  const PECA = "SELECT k.id, k.item, k.num, k.em, a.eu->>'j' AS j FROM peca k LEFT JOIN conta a ON a.id = k.achou";
  const peca = r => [Number(r.id), r.item, r.num, RAROS[r.item] ?? r.num, r.j ?? '', quando(r.em)];
  /** As peças raras que são dele e não estão numa banca. */
  async function raros(p) {
    const l = await q(`${PECA} WHERE k.dono = $1 AND NOT EXISTS (SELECT 1 FROM negocio n WHERE n.peca = k.id AND n.estado = 'aberto') ORDER BY k.id`, [p.id]);
    p.raros = new Set(l.map(r => r.item)); p.manda(['raros', l.map(peca)]);
  }
  /** O que falta entregar no aparelho: o comprado, o achado de um pedido, o serviço feito e o que voltou da banca. */
  async function entregas(p) {
    const l = await q(`SELECT n.id, n.lado, n.tipo, n.item, n.qtd, n.estado FROM negocio n WHERE n.tipo <> 'raro' AND
      ((n.estado = 'feito' AND CASE WHEN n.lado = 'vende' THEN n.outro ELSE n.conta END = $1) OR (n.estado = 'volta' AND n.conta = $1 AND n.lado = 'vende')) ORDER BY n.id LIMIT 40`, [p.id]);
    if (l.length) p.manda(['entrega', l.map(r => [Number(r.id), r.tipo, r.item, r.qtd, r.estado === 'volta' ? 1 : 0])]);
  }
  async function meus(p) {
    const l = await q(`SELECT n.id, n.num, n.lado, n.tipo, n.item, n.qtd, n.preco, n.ate FROM negocio n WHERE n.conta = $1 AND n.estado = 'aberto' ORDER BY n.id`, [p.id]);
    const [u] = await q('SELECT coalesce(max(num), 0)::int AS n FROM negocio WHERE conta = $1', [p.id]);
    p.manda(['meus', l.map(r => [Number(r.id), r.lado, r.tipo, r.item, r.qtd, r.preco, Math.max(0, Math.ceil((+r.ate - Date.now()) / 864e5))]), u.n]);
  }
  async function novidades(p) {
    const l = await q("UPDATE negocio SET avisou = true WHERE conta = $1 AND NOT avisou AND lado = 'vende' AND estado IN ('feito', 'fim') AND outro IS NOT NULL RETURNING item, preco", [p.id]);
    if (l.length) p.manda(['vendeu', l.map(r => [r.item, r.preco - Math.floor(r.preco * REGRA.taxa)])]);
  }
  /** Os pódios que ainda estão guardados: três meses de placar e quatro semanas de tema. Quem ficou fora recebe quando volta, uma vez só. */
  async function podios(p) {
    const l = await q("SELECT tipo, pos::int, to_char(mes, 'YYYY-MM') AS mes FROM (SELECT mes, tipo, conta, row_number() OVER (PARTITION BY mes, tipo ORDER BY pontos DESC, em) AS pos FROM placar WHERE mes < $1::date AND pontos > 0) t WHERE conta = $2 AND pos <= 3 ORDER BY mes DESC", [mesDe() + '-01', p.id]);
    const ts = await q("SELECT semana, pos::int, pago FROM (SELECT t.semana, t.conta, t.pago, row_number() OVER (PARTITION BY t.semana ORDER BY count(v.de) DESC, t.em) AS pos, count(v.de) AS n FROM tema t LEFT JOIN voto v ON v.para = t.conta AND v.chave = 'tema:' || t.semana WHERE t.semana < $1 AND t.semana IN (SELECT semana FROM tema WHERE conta = $2) GROUP BY t.semana, t.conta, t.pago, t.em) x WHERE conta = $2 AND pos <= 3 AND n > 0 ORDER BY pos", [semanaDe(), p.id]);
    let ganhou = 0, primeiro = false;
    for (const t of ts) if (!t.pago) await tx(async f => {
      if (!(await f('UPDATE tema SET pago = true WHERE semana = $1 AND conta = $2 AND NOT pago RETURNING 1', [t.semana, p.id])).length) return;
      if (!await cofre.muda(p.id, PREMIO[t.pos - 1], 'tema', f)) throw new Error('sem cofre');       // desfaz: paga quando ele tiver cofre
      ganhou += PREMIO[t.pos - 1]; if (t.pos === 1) primeiro = true;
    }).catch(e => { if (e.message !== 'sem cofre') throw e; });
    if (l.length || ts.length) p.manda(['podio', l.map(r => [r.tipo, r.pos, r.mes]), ts[0]?.pos ?? 0, ganhou]);
    if (ganhou) await cofre.mostra(p);
    if (primeiro) await emFila(() => entrega(p, 10));                          // o primeiro lugar do tema também leva uma das dez
  }
  /** Soma no placar do mês, com o teto do dia. */
  async function soma(id, tipo, n, teto) {
    await q(`INSERT INTO placar AS x (mes, tipo, conta, pontos, dia, hoje) VALUES ($1::date, $2, $3, least($4::int, $5::int), $6::date, least($4::int, $5::int))
      ON CONFLICT (mes, tipo, conta) DO UPDATE SET pontos = x.pontos + greatest(0, least($4::int, $5::int - CASE WHEN x.dia = $6::date THEN x.hoje ELSE 0 END)), hoje = least($5::int, $4::int + CASE WHEN x.dia = $6::date THEN x.hoje ELSE 0 END), dia = $6::date, em = now()`, [mesDe() + '-01', tipo, id, n, teto, new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10)]);
  }
  const idade = async id => (await q('SELECT floor(extract(epoch FROM now() - criada) / 86400)::int AS d FROM conta WHERE id = $1', [id]))[0]?.d ?? 0;
  const some = (p, o) => p.bloq.has(o) || p.bloqPor.has(o);
  const nao = (p, m) => p.manda(['nao', m]);

  /** Dá uma peça rara do tipo pedido. Só dentro da fila, para dois não ficarem com o mesmo número. */
  async function entrega(p, qual) {
    // Do tipo sorteado, só o que ainda tem número livre; acabou, não vem outro no lugar: raro é raro.
    const usados = new Map((await q('SELECT item, array_agg(num) AS l FROM peca WHERE dono IS NOT NULL GROUP BY item')).map(r => [r.item, new Set(r.l)]));
    const l = Object.keys(RAROS).filter(i => RAROS[i] === qual && (usados.get(i)?.size ?? 0) < qual); if (!l.length) return null;
    const item = l[Math.floor(sorteia() * l.length)], u = usados.get(item) ?? new Set(); let num = 1; while (u.has(num)) num++;
    const [k] = await q('INSERT INTO peca AS k (item, num, achou, dono) VALUES ($1, $2, $3, $3) ON CONFLICT (item, num) DO UPDATE SET achou = $3, dono = $3, em = now() WHERE k.dono IS NULL RETURNING id', [item, num, p.id]);
    if (!k) return null;
    p.manda(['achou', item, num, qual]); await raros(p); return item;
  }
  // O mistério do mês: um lugar escondido, sorteado aqui. Quem cava ouve se está perto e para que lado é.
  const doMes = async () => {
    const m = mesDe() + '-01', [x, y] = CANTOS[crypto.randomInt(CANTOS.length)];
    await q('INSERT INTO misterio (mes, x, y) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [m, x, y]);
    return (await q("SELECT m.x, m.y, m.item, m.achado, c.eu->>'j' AS j FROM misterio m LEFT JOIN conta c ON c.id = m.conta WHERE m.mes = $1::date", [m]))[0];
  };
  const hojeBR = () => new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
  async function misterio(p) {
    const s = await doMes(), [c] = await q('SELECT n, achou, dia = $3::date AS hoje FROM cavada WHERE mes = $1::date AND conta = $2', [mesDe() + '-01', p.id, hojeBR()]);
    p.manda(['misterio', s.achado ? s.j ?? '' : null, s.item ?? '', c?.achou ? 1 : 0, REGRA.cavadas - (c?.hoje ? c.n : 0)]);
  }
  /** O aparelho diz que resolveu a lenda, e o servidor não tem como ver: por isso uma chance por dia, e só com a conta madura. As outras esperam. */
  async function lendas(p) {
    if (await idade(p.id) < REGRA.diasSorte) return;
    const r = await q(`UPDATE feito SET tirada = $2::date WHERE conta = $1 AND chave = (SELECT chave FROM feito WHERE conta = $1 AND tirada IS NULL ORDER BY em, chave LIMIT 1)
      AND NOT EXISTS (SELECT 1 FROM feito WHERE conta = $1 AND tirada = $2::date) RETURNING 1`, [p.id, hojeBR()]);
    if (r.length && sorteia() < REGRA.sorteLenda) await entrega(p, 10);
  }
  const fazer = {
    misterio: p => p.olha.usa() ? emFila(() => misterio(p)) : nao(p, 'calma'),
    /** Cava onde ele está: o lugar é o que o servidor viu, não o que o aparelho diz. */
    cava: p => emFila(async () => {
      if (!p.negocia.usa() || p.cena || p.esp !== 'rua') return nao(p, 'calma');
      const m = mesDe() + '-01', dia = hojeBR(), s = await doMes();
      const [c] = await q('INSERT INTO cavada AS c (mes, conta, dia, n) VALUES ($1::date, $2, $3::date, 1) ON CONFLICT (mes, conta) DO UPDATE SET n = CASE WHEN c.dia = $3::date THEN c.n + 1 ELSE 1 END, dia = $3::date WHERE NOT c.achou AND (c.dia <> $3::date OR c.n < $4) RETURNING n', [m, p.id, dia, REGRA.cavadas]);
      if (!c) return misterio(p);
      const dx = s.x - p.x, dy = s.y - p.y, d = Math.max(Math.abs(dx), Math.abs(dy)), resta = REGRA.cavadas - c.n;
      if (d > 1) return p.manda(['cavou', d <= 5 ? 3 : d <= 14 ? 2 : d <= 32 ? 1 : 0, Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0, resta]);
      await q('UPDATE cavada SET achou = true WHERE mes = $1::date AND conta = $2', [m, p.id]);
      // O primeiro do mês, com a conta madura, leva a peça única; acabaram as únicas, uma das dez.
      const primeiro = !s.achado && await idade(p.id) >= REGRA.diasSorte, item = primeiro ? await entrega(p, 1) ?? await entrega(p, 10) : null;
      if (primeiro) await q('UPDATE misterio SET conta = $2, item = $3, achado = now() WHERE mes = $1::date', [m, p.id, item]);
      await cofre.muda(p.id, 200, 'mistério'); p.manda(['desvendou', primeiro ? 1 : 0, item ?? '']); await cofre.mostra(p);
    }),
    /** Resolveu uma lenda: uma chance, uma vez só por lenda, de uma das dez. */
    lenda: (p, id) => emFila(async () => {
      if (!LENDAS.has(id) || !(await q('INSERT INTO feito (conta, chave) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING 1', [p.id, 'lenda:' + id])).length) return;
      await lendas(p);
    }),
    /** Achou alguma coisa no jogo: tenta a sorte. Quem sorteia é o servidor. */
    sorte: p => emFila(async () => {
      if (!p.sorte.usa()) return;
      const dia = new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 10);
      const [s] = await q('INSERT INTO sorte AS s (conta, dia, n) VALUES ($1, $2::date, 1) ON CONFLICT (conta) DO UPDATE SET dia = $2::date, n = CASE WHEN s.dia = $2::date THEN s.n + 1 ELSE 1 END RETURNING n', [p.id, dia]);
      if (s.n > REGRA.tentativas) return;
      let v = sorteia(), qual = 0; for (const [n, c] of CHANCE) { if (v < c) { qual = n; break; } v -= c; } if (!qual) return;
      await entrega(p, qual);
    }),
    /** Abre uma banca. O item comum já saiu da mochila do aparelho; a peça rara é daqui. */
    async vende(p, num, tipo, item, preco) {
      if (!inteiro(num, 1, 2 ** 31 - 1) || !['movel', 'item', 'raro'].includes(tipo)) return;
      const volta = m => { p.manda(['negocio', num, 0]); if (m) nao(p, m); };
      if (p.silencio > Date.now() || !p.negocia.usa()) return volta('calma');
      if (tipo === 'raro' ? !inteiro(item, 1, Number.MAX_SAFE_INTEGER) : !R.presente(item) || Object.hasOwn(RAROS, item)) return volta('feira');
      if (!inteiro(preco, 1, precoMax(p.eu.nv, await idade(p.id), tipo === 'raro'))) return volta('preco');
      const ok = await emFila(() => tx(async f => {
        if ((await f('SELECT 1 FROM negocio WHERE conta = $1 AND num = $2', [p.id, num])).length) return true;
        const [n] = await f("SELECT count(*) FILTER (WHERE estado = 'aberto')::int AS a, count(*) FILTER (WHERE em > now() - interval '20 hours')::int AS h FROM negocio WHERE conta = $1 AND lado = 'vende'", [p.id]);
        if (n.a >= REGRA.bancas || n.h >= REGRA.novos) return false;
        let k = null, nome = item;
        if (tipo === 'raro') { [k] = await f("SELECT id, item FROM peca k WHERE id = $1 AND dono = $2 AND NOT EXISTS (SELECT 1 FROM negocio n WHERE n.peca = k.id AND n.estado = 'aberto') FOR UPDATE", [item, p.id]); if (!k) return false; nome = k.item; }
        await f(`INSERT INTO negocio (conta, num, lado, tipo, item, peca, preco, ate) VALUES ($1, $2, 'vende', $3, $4, $5, $6, now() + $7 * interval '1 day')`, [p.id, num, tipo, nome, k?.id ?? null, preco, REGRA.dias]); return true;
      }));
      if (!ok) return volta('bancas'); p.manda(['negocio', num, 1]); if (tipo === 'raro') await raros(p); await meus(p);
    },
    /** Pede ajuda: o pagamento sai do cofre agora e fica guardado. */
    async pede(p, num, tipo, item, qtd, preco) {
      if (!inteiro(num, 1, 2 ** 31 - 1) || !['busca', 'limpa', 'rega'].includes(tipo) || p.silencio > Date.now() || !p.negocia.usa()) return nao(p, 'calma');
      if (tipo === 'busca' ? !R.presente(item) || Object.hasOwn(RAROS, item) || !inteiro(qtd, 1, 10) : item != null || qtd !== 1) return nao(p, 'feira');
      if (!inteiro(preco, 10, precoMax(p.eu.nv, await idade(p.id), false))) return nao(p, 'preco');
      const r = await emFila(() => tx(async f => {
        if ((await f('SELECT 1 FROM negocio WHERE conta = $1 AND num = $2', [p.id, num])).length) return 'ok';
        const [n] = await f("SELECT count(*) FILTER (WHERE estado = 'aberto')::int AS a, count(*) FILTER (WHERE em > now() - interval '20 hours')::int AS h FROM negocio WHERE conta = $1 AND lado = 'pede'", [p.id]);
        if (n.a >= REGRA.pedidos || n.h >= REGRA.novos) return 'bancas';
        if (!await cofre.muda(p.id, -preco, 'pedido', f)) return 'saldo';
        await f(`INSERT INTO negocio (conta, num, lado, tipo, item, qtd, preco, ate) VALUES ($1, $2, 'pede', $3, $4, $5, $6, now() + $7 * interval '1 day')`, [p.id, num, tipo, item ?? null, qtd, preco, REGRA.diasPede]); return 'ok';
      }));
      if (r !== 'ok') return nao(p, r); p.manda(['negocio', num, 1]); await cofre.mostra(p); await meus(p);
    },
    /** O que há na feira ou no quadro de pedidos. O nome traduzido quem procura é o aparelho, que manda os itens que casam. */
    async feira(p, o) {
      if (!o || typeof o !== 'object' || !p.olha.usa()) return;
      const lado = o.lado === 'pede' ? 'pede' : 'vende', itens = Array.isArray(o.itens) ? o.itens.filter(i => R.presente(i)).slice(0, 60) : null, tipo = ['movel', 'item', 'raro'].includes(o.tipo) ? o.tipo : null, de = typeof o.de === 'string' && /^[A-Z0-9.]{1,10}$/.test(o.de) ? o.de : null, pag = inteiro(o.pag, 0, 50) ? o.pag : 0;
      const l = await q(`SELECT n.id, n.conta, c.eu->>'j' AS dono, n.tipo, n.item, n.qtd, n.preco, k.num, k.em, a.eu->>'j' AS achou FROM negocio n JOIN conta c ON c.id = n.conta LEFT JOIN peca k ON k.id = n.peca LEFT JOIN conta a ON a.id = k.achou
        WHERE n.estado = 'aberto' AND n.ate > now() AND n.lado = $1 AND ($2::text[] IS NULL OR n.item = ANY($2)) AND ($3::text IS NULL OR n.tipo = $3) AND ($4::text IS NULL OR c.eu->>'j' = $4) AND n.conta <> ALL($5) AND (n.pego IS NULL OR n.outro = $6 OR n.pego < now() - $7 * interval '1 minute')
        ORDER BY ${o.ordem === 'barato' ? 'n.preco, n.id' : 'n.id DESC'} LIMIT 13 OFFSET $8`, [lado, itens, tipo, de, [...p.bloq, ...p.bloqPor], p.id, REGRA.reserva, pag * 12]);
      p.manda(['feira', {lado, pag, mais: l.length > 12 ? 1 : 0, l: l.slice(0, 12).map(r => [Number(r.id), r.dono, r.tipo, r.item, r.qtd, r.preco, r.conta === p.id ? 1 : 0, r.num ? [r.num, RAROS[r.item] ?? r.num, r.achou ?? '', quando(r.em)] : 0])}]);
    },
    /** Por quanto saiu nas últimas vezes. */
    async precos(p, item) {
      if (!R.presente(item) || !p.olha.usa()) return;
      const l = await q("SELECT preco FROM negocio WHERE item = $1 AND lado = 'vende' AND estado IN ('feito', 'fim') AND outro IS NOT NULL ORDER BY feito DESC LIMIT 5", [item]); p.manda(['precos', item, l.map(r => r.preco)]);
    },
    async compra(p, id) {
      if (!Number.isSafeInteger(id) || !p.negocia.usa()) return nao(p, 'calma');
      const r = await emFila(() => tx(async f => {
        const [n] = await f("SELECT * FROM negocio WHERE id = $1 AND lado = 'vende' AND estado = 'aberto' AND ate > now() FOR UPDATE", [id]);
        if (!n || n.conta === p.id || some(p, n.conta)) return {nao: 'vendido'};
        if (!await cofre.muda(p.id, -n.preco, 'compra', f)) return {nao: 'saldo'};
        // Conta de poucos dias gasta aos poucos: senão cada conta nova traria as moedas do começo dela para a mesma pessoa.
        const [g] = await f("SELECT extract(epoch FROM now() - c.criada)::int / 86400 AS dias, (SELECT coalesce(-sum(delta), 0)::int FROM extrato WHERE conta = c.id AND motivo = 'compra') AS gasto FROM conta c WHERE c.id = $1", [p.id]);
        if (g.dias < 7 && g.gasto > REGRA.gastoNovo * (1 + g.dias)) throw Object.assign(new Error('novata'), {nao: 'novata'});
        // Vendedor sem cofre: joga fora a transação inteira, e o comprador fica com as moedas dele.
        if (!await cofre.muda(n.conta, n.preco - Math.floor(n.preco * REGRA.taxa), 'venda', f)) throw Object.assign(new Error('venda'), {nao: 'vendido'});
        if (n.peca) await f('UPDATE peca SET dono = $2 WHERE id = $1', [n.peca, p.id]);
        await f('UPDATE negocio SET estado = $3, outro = $2, feito = now() WHERE id = $1', [id, p.id, n.peca ? 'fim' : 'feito']); return n;
      })).catch(e => { if (e.nao) return e; throw e; });
      if (r.nao) return nao(p, r.nao);
      p.manda(['comprou', id, r.item]); await cofre.mostra(p); r.peca ? await raros(p) : await entregas(p);
      const o = on(r.conta); if (o) { await cofre.mostra(o); await novidades(o); await meus(o); }
    },
    /** Guarda o que é seu: a banca fecha e a coisa volta; o pedido fecha e o pagamento volta. */
    async fecha(p, id) {
      if (!Number.isSafeInteger(id)) return;
      const [n] = await emFila(() => tx(f => volta(f, 'id = $1 AND conta = $2', [id, p.id]))); if (!n) return nao(p, 'vendido');
      await meus(p); if (n.lado === 'pede') await cofre.mostra(p); else if (n.peca) await raros(p); else await entregas(p);
    },
    async recebi(p, l) { if (Array.isArray(l)) await q("UPDATE negocio SET estado = 'fim' WHERE id = ANY($2::bigint[]) AND ((estado = 'feito' AND CASE WHEN lado = 'vende' THEN outro ELSE conta END = $1) OR (estado = 'volta' AND conta = $1))", [p.id, l.filter(Number.isSafeInteger).slice(0, 40)]); },
    /** Vai ajudar: o pedido fica reservado por dez minutos. */
    async pega(p, id) {
      if (!Number.isSafeInteger(id) || !p.negocia.usa()) return nao(p, 'calma');
      // Uma ajuda de cada vez, e pedir de novo a mesma não renova os dez minutos.
      if ((await q("SELECT 1 FROM negocio WHERE outro = $2 AND id <> $1 AND lado = 'pede' AND estado = 'aberto' AND pego > now() - $3 * interval '1 minute' LIMIT 1", [id, p.id, REGRA.reserva])).length) return nao(p, 'umaAjuda');
      const [n] = await q("UPDATE negocio SET outro = $2, pego = CASE WHEN outro = $2 AND pego > now() - $4 * interval '1 minute' THEN pego ELSE now() END WHERE id = $1 AND lado = 'pede' AND estado = 'aberto' AND ate > now() AND conta <> $2 AND conta <> ALL($3) AND (pego IS NULL OR outro = $2 OR pego < now() - $4 * interval '1 minute') RETURNING id, tipo, item, qtd, preco", [id, p.id, [...p.bloq, ...p.bloqPor], REGRA.reserva]);
      n ? p.manda(['pegou', Number(n.id), n.tipo, n.item, n.qtd, n.preco]) : nao(p, 'vendido');
    },
    /** Entregou o que pediram ou fez o serviço: recebe na hora. */
    async ajudou(p, id) {
      if (!Number.isSafeInteger(id)) return;
      const n = await emFila(() => tx(async f => {
        const [n] = await f("UPDATE negocio SET estado = 'feito', feito = now() WHERE id = $1 AND lado = 'pede' AND estado = 'aberto' AND outro = $2 RETURNING *", [id, p.id]); if (!n) return null;
        // Quem ainda não tem cofre não recebe: a transação se desfaz, e o pedido continua aberto.
        if (!await cofre.muda(p.id, n.preco, 'ajuda', f)) throw new Error('sem cofre'); return n;
      })).catch(() => null);
      // A resposta se perdeu e o aparelho perguntou de novo: já estava feito, e não paga outra vez.
      const ja = !n && (await q("SELECT 1 FROM negocio WHERE id = $1 AND outro = $2 AND estado IN ('feito', 'fim')", [id, p.id])).length;
      p.manda(['ajudou', id, n || ja ? 1 : 0, n?.preco ?? 0]); if (!n) return; await cofre.mostra(p); await soma(p.id, 'amizade', 5, 100);
      const o = on(n.conta); if (o) { await entregas(o); await meus(o); }
    },
    /** Os números que só o aparelho sabe, com teto por dia. */
    async placar(p, o) { if (!o || typeof o !== 'object' || !p.placar.usa()) return; for (const k in TETO_DIA) if (inteiro(o[k], 1, 1000)) await soma(p.id, k, o[k], TETO_DIA[k]); },
    async campeoes(p, tipo) {
      if (!['casa', 'colecao', 'pesca', 'trabalho', 'amizade'].includes(tipo)) return; if (!p.olha.usa()) return nao(p, 'calma');
      const l = await q("SELECT x.conta, c.eu->>'j' AS j, c.eu->>'n' AS n, c.eu->>'f' AS f, c.eu->>'c' AS c, x.pontos, row_number() OVER (ORDER BY x.pontos DESC, x.em)::int AS pos FROM placar x JOIN conta c ON c.id = x.conta WHERE x.mes = $1::date AND x.tipo = $2 AND x.pontos > 0", [mesDe() + '-01', tipo]);
      const eu = l.find(r => r.conta === p.id);
      p.manda(['campeoes', tipo, l.filter(r => !some(p, r.conta)).slice(0, 10).map(r => [r.pos, r.j, r.n, r.f, r.c, r.pontos, r.conta === p.id ? 1 : 0]), eu?.pos ?? 0, eu?.pontos ?? 0]);
    },
    /** Gostou da casa que visitou: uma vez por mês para cada casa. */
    async gostei(p, id) {
      if (typeof id !== 'string' || id === p.id || !viuCasa(p, id)) return;
      if (!(await q('INSERT INTO voto (chave, de, para) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING 1', ['casa:' + mesDe(), p.id, id])).length) return p.manda(['votou', 0]);
      await soma(id, 'casa', 1, 200); p.manda(['votou', 1]); const o = on(id); if (o && ve(p, o)) o.manda(['gostou', p.eu.n]);
    },
    /** O tema da semana: inscreve a casa, vê as inscritas e vota em até cinco. */
    async tema(p, acao, v) {
      const s = semanaDe(), chave = 'tema:' + s; if (!p.olha.usa()) return nao(p, 'calma');
      if (acao === 'entra') { const c = semRaro(R.casa(v), p); if (p.silencio > Date.now()) p.manda(['calado']); else if (!c) nao(p, 'longe'); else await q('INSERT INTO tema (semana, conta, casa) VALUES ($1, $2, $3) ON CONFLICT (semana, conta) DO UPDATE SET casa = $3', [s, p.id, c]); }
      else if (acao === 'vota') {
        if (typeof v !== 'string' || v === p.id || !(await q('SELECT 1 FROM tema WHERE semana = $1 AND conta = $2', [s, v])).length) return;
        const r = await emFila(async () => { const [n] = await q('SELECT count(*)::int AS n FROM voto WHERE chave = $1 AND de = $2', [chave, p.id]); if (n.n >= REGRA.votosTema) return 0; return (await q('INSERT INTO voto (chave, de, para) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING 1', [chave, p.id, v])).length; });
        p.manda(['votou', r]);
      } else if (acao === 'casa') { const [t] = typeof v === 'string' && !some(p, v) ? await q('SELECT t.casa, c.eu FROM tema t JOIN conta c ON c.id = t.conta WHERE t.semana = $1 AND t.conta = $2', [s, v]) : []; return t ? p.manda(['vitrine', v, t.eu, t.casa]) : nao(p, 'longe'); }
      const l = await q("SELECT t.conta, c.eu->>'j' AS j, c.eu->>'n' AS n, c.eu->>'f' AS f, c.eu->>'c' AS c, EXISTS (SELECT 1 FROM voto v WHERE v.chave = $2 AND v.de = $3 AND v.para = t.conta) AS meu, (SELECT count(*) FROM voto v WHERE v.chave = $2 AND v.para = t.conta)::int AS votos FROM tema t JOIN conta c ON c.id = t.conta WHERE t.semana = $1 AND t.conta <> ALL($4) ORDER BY md5(t.conta || $3) LIMIT 60", [s, chave, p.id, [...p.bloq, ...p.bloqPor]]);
      const [n] = await q('SELECT EXISTS (SELECT 1 FROM tema WHERE semana = $1 AND conta = $3) AS eu, (SELECT count(*) FROM voto WHERE chave = $2 AND para = $3)::int AS votos, (SELECT count(*) FROM voto WHERE chave = $2 AND de = $3)::int AS deu', [s, chave, p.id]);
      p.manda(['tema', s, l.filter(r => r.conta !== p.id).map(r => [r.conta, r.j, r.n, r.f, r.c, r.meu ? 1 : 0]), n.eu ? 1 : 0, n.votos, REGRA.votosTema - n.deu]);
    }
  };
  /** Fecha negócios abertos e devolve o que estava guardado. */
  async function volta(f, onde, v) {
    const l = await f(`UPDATE negocio SET estado = CASE WHEN lado = 'pede' OR peca IS NOT NULL THEN 'fim' ELSE 'volta' END, outro = NULL, feito = now() WHERE estado = 'aberto' AND ${onde} RETURNING *`, v);
    for (const n of l) if (n.lado === 'pede') await cofre.muda(n.conta, n.preco, 'devolução', f); return l;
  }
  /** Na casa que os outros veem, peça rara só aparece se for dele. */
  function semRaro(c, p) { if (c) for (const k in c.cs) c.cs[k].rm = c.cs[k].rm.filter(m => !Object.hasOwn(RAROS, m.i) || p?.raros?.has(m.i)); return c; }
  return {fazer, semRaro, soma, raros,
    async chega(p) { await raros(p); await meus(p); await entregas(p); await novidades(p); await podios(p); await emFila(() => lendas(p)); },
    async limpa() {
      await emFila(() => tx(f => volta(f, 'ate < now() AND (pego IS NULL OR pego < now() - $1 * interval \'1 minute\')', [REGRA.reserva])));
      await q("DELETE FROM negocio WHERE estado = 'fim' AND coalesce(feito, em) < now() - interval '60 days'"); await q("DELETE FROM placar WHERE mes < now() - interval '3 months'");
      await q("DELETE FROM misterio WHERE mes < now() - interval '13 months'"); await q("DELETE FROM cavada WHERE mes < now() - interval '2 months'");
      await q('DELETE FROM tema WHERE semana < $1', [semanaDe() - 4]); await q("DELETE FROM voto WHERE em < now() - interval '3 months'"); await q("DELETE FROM sorte WHERE dia < now() - interval '3 days'");
    }
  };
}
