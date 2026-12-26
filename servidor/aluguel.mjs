// As casas de aluguel: cinco tipos, quatro casas de cada, no mínimo dez dias e até três amigos dividindo (docs/fluxo/ilhas.md).
// Ninguém fica com metade: ou todos os que aceitaram pagam na mesma transação, ou a casa não é alugada.
export const CASAS = {lago: 500, vinha: 1200, arvore: 1500, farol: 2000, vidro: 3000};
export const LIMITE = {casas: 4, min: 10, max: 30, amigos: 3, resposta: 50_000, vez: 24};
const inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
export const hoje = (d = Date.now()) => Math.floor((d - 3 * 36e5) / 864e5);
const dia = d => new Date(d * 864e5).toISOString().slice(5, 10).split('-').reverse().join('/');

export function criarAluguel({q, tx, cofre, on, ve, amigos, convida}) {
  let emFila = Promise.resolve(); const uma = f => { const r = emFila.then(f); emFila = r.catch(() => {}); return r; };
  const propostas = new Map(); let nProp = 0;
  const dele = async (id, f = q) => (await f('SELECT a.*, h.festa FROM hospede h JOIN aluguel a ON a.id = h.aluguel WHERE h.conta = $1 AND a.fim > $2 LIMIT 1', [id, hoje()]))[0];
  const nomes = async (id, eu) => (await q("SELECT c.eu->>'j' AS j FROM hospede h JOIN conta c ON c.id = h.conta WHERE h.aluguel = $1 AND h.conta <> $2 ORDER BY h.ordem", [id, eu])).map(r => r.j);
  /** Vagas de um tipo: as livres, menos as guardadas para quem foi chamado na fila. */
  async function vagas(tipo, conta, f = q) {
    const [a] = await f('SELECT count(*)::int AS n, min(fim) AS fim FROM aluguel WHERE tipo = $1 AND fim > $2', [tipo, hoje()]);
    const l = await f("SELECT conta, chamado IS NOT NULL AS sim FROM fila WHERE tipo = $1 AND (chamado IS NULL OR chamado > now() - $2 * interval '1 hour') ORDER BY em", [tipo, LIMITE.vez]);
    const eu = l.findIndex(r => r.conta === conta), livres = Math.max(0, LIMITE.casas - a.n - l.filter(r => r.sim && r.conta !== conta).length);
    // Enquanto há fila, a vaga que abre é de quem espera: quem não está nela não passa na frente.
    const minha = eu >= 0 && l[eu].sim, resta = minha ? livres : Math.max(0, livres - l.filter(r => !r.sim && r.conta !== conta).length);
    return [resta, a.fim ? dia(a.fim) : '', minha ? -1 : eu + 1, l.length];
  }
  /** Abriu lugar: chama quem está há mais tempo na fila, que tem um dia para decidir. */
  async function chama(tipo) {
    // Contar e chamar na mesma transação e na mesma fila do alugar: senão chamava mais gente do que há vaga.
    const l = await uma(() => tx(async q => {
      await q("DELETE FROM fila WHERE tipo = $1 AND chamado < now() - $2 * interval '1 hour'", [tipo, LIMITE.vez]);
      const [a] = await q('SELECT $2 - (SELECT count(*) FROM aluguel WHERE tipo = $1 AND fim > $3)::int - (SELECT count(*) FROM fila WHERE tipo = $1 AND chamado IS NOT NULL)::int AS n', [tipo, LIMITE.casas, hoje()]);
      return a.n > 0 ? await q('UPDATE fila SET chamado = now() WHERE tipo = $1 AND conta IN (SELECT conta FROM fila WHERE tipo = $1 AND chamado IS NULL ORDER BY em LIMIT $2) RETURNING conta', [tipo, a.n]) : [];
    }));
    for (const r of l) on(r.conta)?.manda(['vez', tipo]);
  }
  async function conta(p) {
    for (const t in CASAS) await chama(t);
    const a = await dele(p.id), c = {}; for (const t in CASAS) c[t] = await vagas(t, p.id);
    const fe = await q("SELECT h.conta, c.eu->>'j' AS j, a.tipo FROM aluguel a JOIN hospede h ON h.aluguel = a.id AND h.ordem = 0 JOIN conta c ON c.id = h.conta WHERE a.fim > $1 AND h.conta <> $2 ORDER BY a.id DESC LIMIT 12", [hoje(), p.id]);
    p.manda(['aluguel', a ? [a.tipo, a.fim, await nomes(a.id, p.id), a.inicio, a.festa ? 1 : 0] : null, c, fe.filter(r => !p.bloq.has(r.conta) && !p.bloqPor.has(r.conta)).slice(0, 5).map(r => [r.j, r.tipo]), hoje()]);
    return c;
  }
  /** Casa em que não sobrou ninguém (a conta foi apagada) fica livre. */
  async function orfaos() { await q('DELETE FROM aluguel a WHERE NOT EXISTS (SELECT 1 FROM hospede h WHERE h.aluguel = a.id)'); }
  const parte = (o, n) => Math.ceil(CASAS[o.tipo] * o.dias / n);
  async function fecha(o) {
    if (!propostas.delete(o.id)) return; clearTimeout(o.relogio); const p = on(o.dono); if (!p) return;
    const l = [p, ...[...o.para].filter(([, v]) => v === true).map(([id]) => on(id)).filter(Boolean)], cada = parte(o, l.length);
    // A parte cresce quando alguém recusa: quem aceitou por um valor não paga mais que ele, e o dono cobre a diferença.
    const paga = l.map((x, i) => i ? Math.min(cada, parte(o, o.para.size + 1)) : 0); paga[0] = CASAS[o.tipo] * o.dias - paga.reduce((a, b) => a + b, 0);
    const r = await uma(() => tx(async f => {
      for (const x of l) if (await dele(x.id, f)) throw Object.assign(new Error('já tem'), {nao: 'alugada'});
      if ((await vagas(o.tipo, p.id, f))[0] < 1) throw Object.assign(new Error('cheia'), {nao: 'cheia'});
      for (const [i, x] of l.entries()) if (!await cofre.muda(x.id, -paga[i], 'aluguel', f)) throw Object.assign(new Error('saldo'), {nao: 'saldoG'});
      const [a] = await f('INSERT INTO aluguel (tipo, dias, inicio, fim) VALUES ($1, $2, $3, $4) RETURNING id, fim', [o.tipo, o.dias, hoje(), hoje() + o.dias]);
      for (const [i, x] of l.entries()) await f('INSERT INTO hospede (aluguel, conta, ordem, pagou) VALUES ($1, $2, $3, $4)', [a.id, x.id, i, paga[i]]);
      await f('DELETE FROM fila WHERE tipo = $1 AND conta = $2', [o.tipo, p.id]); return a;
    })).catch(e => { if (!e.nao) console.error('aluguel:', e.message); return {nao: e.nao ?? 'cheia'}; });
    if (r.nao) { for (const x of l) x.manda(['nao', r.nao]); return; }
    for (const x of l) { x.manda(['alugou', o.tipo, o.dias, r.fim, l.filter(y => y !== x).map(y => y.eu.j)]); await cofre.mostra(x); }
  }
  return {
    hoje,
    fazer: {
      aluguel: p => p.olha.usa() ? conta(p) : p.manda(['nao', 'calma']),
      async aluga(p, tipo, dias, ids) {
        if (!Object.hasOwn(CASAS, tipo) || !inteiro(dias, LIMITE.min, LIMITE.max) || !p.negocia.usa()) return p.manda(['nao', 'calma']);
        if ([...propostas.values()].some(o => o.dono === p.id)) return p.manda(['nao', 'calma']); if (await dele(p.id)) return p.manda(['nao', 'alugada']);
        const l = [...new Set(Array.isArray(ids) ? ids.filter(i => typeof i === 'string') : [])].slice(0, LIMITE.amigos).map(on).filter(o => o && o !== p && amigos(p, o.id) && ve(p, o));
        const o = {id: ++nProp, dono: p.id, tipo, dias, para: new Map(l.map(x => [x.id, null]))}; propostas.set(o.id, o); if (!l.length) return fecha(o);
        o.relogio = setTimeout(() => fecha(o).catch(e => console.error('aluguel:', e.message)), LIMITE.resposta); o.relogio.unref();
        for (const x of l) x.manda(['dividir', o.id, p.eu.n, tipo, dias, parte(o, l.length + 1)]);
      },
      async divide(p, id, ok) { const o = propostas.get(id); if (!o?.para.has(p.id) || o.para.get(p.id) !== null) return p.manda(['nao', 'longe']); o.para.set(p.id, !!ok); if ([...o.para.values()].every(v => v !== null)) await fecha(o); },
      async fila(p, tipo, entra) {
        if (!Object.hasOwn(CASAS, tipo) || !p.negocia.usa()) return p.manda(['nao', 'calma']);
        if (entra) await q('INSERT INTO fila (tipo, conta) VALUES ($1, $2) ON CONFLICT DO NOTHING', [tipo, p.id]); else await q('DELETE FROM fila WHERE tipo = $1 AND conta = $2', [tipo, p.id]);
        p.manda(['fila', tipo, entra ? Math.max(1, (await vagas(tipo, p.id))[2]) : 0]); await chama(tipo);
      },
      /** Uma festa por estadia: chama os amigos que estão na cidade. */
      async festa(p) { const a = await dele(p.id); if (a && (await q('UPDATE hospede SET festa = true WHERE aluguel = $1 AND conta = $2 AND NOT festa RETURNING 1', [a.id, p.id])).length) convida(p); }
    },
    /** Ao entrar: quem foi chamado na fila enquanto estava fora também fica sabendo. */
    async chega(p) { const c = await conta(p); for (const t in c) if (c[t][2] === -1) p.manda(['vez', t]); },
    orfaos, dele,
    async limpa() { await orfaos(); for (const t in CASAS) await chama(t); await q('DELETE FROM aluguel WHERE fim < $1', [hoje() - 60]); }
  };
}
