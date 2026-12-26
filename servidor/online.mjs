// A parte online: a conta sem e-mail nem senha, a cópia do jogo, a cidade, o prédio e tudo o que passa de um jogador para outro.
// O servidor nunca acredita no aparelho: confere a forma de cada pedido (regras.mjs), o ritmo, o bloqueio e a amizade.
import crypto from 'node:crypto';
import {WebSocketServer} from 'ws';
import * as R from './regras.mjs';
import {criarCofre} from './cofre.mjs';
import {criarFeira} from './feira.mjs';
import {criarAluguel} from './aluguel.mjs';

const ALFA = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';                      // sem letra que se confunde
const sorteio = n => Array.from(crypto.randomBytes(n * 2)).filter(b => b < 240).slice(0, n).map(b => ALFA[b % 30]).join('').padEnd(n, 'X');
const resumo = s => crypto.createHash('sha256').update(s).digest();
const igual = (a, b) => a?.length === b?.length && crypto.timingSafeEqual(a, b);
const APP = 'https://appassets.androidplatform.net';                // a origem da página dentro do aplicativo

/** Balde de fichas: `por` por segundo, com folga de `folga`. */
class Balde {
  constructor(por, folga) { this.por = por; this.folga = folga; this.n = folga; this.t = Date.now(); }
  usa(q = 1) { const t = Date.now(); this.n = Math.min(this.folga, this.n + (t - this.t) / 1000 * this.por); this.t = t; if (this.n < q) return false; this.n -= q; return true; }
}
/** O mesmo, por rede: o endereço nunca é guardado nem escrito, só um resumo com sal que morre com o servidor. */
class PorRede {
  constructor(por, folga) { this.por = por; this.folga = folga; this.m = new Map(); }
  usa(k, q) { let b = this.m.get(k); if (!b) { if (this.m.size > 20_000) this.m.clear(); this.m.set(k, b = new Balde(this.por, this.folga)); } return b.usa(q); }
}

export function criarOnline(banco, {chat = false, dono: donoNome = '', sorteia} = {}) {
  const {q, tx} = banco, sal = crypto.randomBytes(16);
  const rede = p => resumo(Buffer.concat([sal, Buffer.from(String(p.headers['x-forwarded-for'] ?? p.socket.remoteAddress).split(',').at(-1).trim())])).toString('base64url').slice(0, 16);
  const novas = new PorRede(20 / 3600, 20), codigos = new PorRede(10 / 3600, 10), envios = new PorRede(1 / 20, 15), falhas = new PorRede(1 / 10, 10), usos = new PorRede(1 / 10, 10), nomes = new PorRede(1, 40);

  // ---------- pedidos comuns ----------
  const corpo = (p, max) => new Promise((ok, nao) => {
    let n = 0; const l = [];
    p.on('data', d => { n += d.length; if (n > max) { nao(Object.assign(new Error('grande demais'), {st: 413})); p.destroy(); } else l.push(d); });
    p.on('end', () => { try { const o = l.length ? JSON.parse(Buffer.concat(l).toString('utf8')) : {}; ok(o && typeof o === 'object' ? o : {}); } catch { nao(Object.assign(new Error('não entendi'), {st: 400})); } });
    p.on('error', nao);
  });
  const erro = (st, m) => Object.assign(new Error(m), {st});
  async function quem(id, chave) {
    if (typeof id !== 'string' || typeof chave !== 'string' || id.length > 20 || chave.length > 80) return null;
    const [c] = await q('SELECT id, chave, silencio_ate, adulto FROM conta WHERE id = $1', [id]);
    return c && igual(c.chave, resumo(chave)) ? c : null;
  }
  const dono = async p => { const [id, chave] = String(p.headers.authorization ?? '').replace(/^Bearer /, '').split('.'); const c = await quem(id, chave); if (!c) throw erro(401, 'conta'); return c.id; };
  const rotas = {
    'GET /api/estado': async () => ({online: true, chat, gente: porId.size}),
    'POST /api/conta': async p => {
      if (!novas.usa(rede(p))) throw erro(429, 'devagar');
      const chave = crypto.randomBytes(32).toString('base64url');
      for (let i = 0; i < 5; i++) { const id = sorteio(10); if ((await q('INSERT INTO conta (id, chave) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING id', [id, resumo(chave)])).length) return {id, chave}; }
      throw erro(500, 'sorteio');
    },
    // Só para a tela do nome avisar na hora: a reserva de verdade é a da chegada, porque sem conta não há de quem ser o nome.
    'POST /api/nome': async p => {
      const {t, n} = await corpo(p, 200); if (!nomes.usa(rede(p))) throw erro(429, 'devagar'); if (!['j', 'p'].includes(t)) throw erro(400, 'tipo');
      const nao = R.nomeNao(n); if (nao) return {nao};
      const id = p.headers.authorization ? await dono(p).catch(() => null) : null, [r] = await q('SELECT conta FROM nome WHERE tipo = $1 AND nome = $2', [t, n]);
      return {nao: r && r.conta !== id ? 'dono' : null};
    },
    'POST /api/codigo': async p => { const id = await dono(p); if (!codigos.usa(rede(p))) throw erro(429, 'devagar'); const c = sorteio(16); await q('UPDATE conta SET codigo = $2 WHERE id = $1', [id, resumo(c)]); return {codigo: c.match(/.{4}/g).join('-')}; },
    'POST /api/recuperar': async p => {
      const {codigo} = await corpo(p, 200);
      if (!codigos.usa(rede(p))) throw erro(429, 'devagar');
      const c = String(codigo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const chave = crypto.randomBytes(32).toString('base64url');
      // O código continua valendo; a chave do aparelho antigo deixa de valer.
      const [r] = c.length === 16 ? await q('UPDATE conta SET chave = $2, vista = now() WHERE codigo = $1 RETURNING id, jogo', [resumo(c), resumo(chave)]) : [];
      if (!r) throw erro(404, 'codigo');
      porId.get(r.id)?.fecha(4001);
      return {id: r.id, chave, jogo: r.jogo};
    },
    'POST /api/apagar': async p => {
      const {codigo} = await corpo(p, 200); if (!codigos.usa(rede(p))) throw erro(429, 'devagar');
      const c = String(codigo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''), [r] = c.length === 16 ? await q('SELECT id FROM conta WHERE codigo = $1', [resumo(c)]) : [];
      if (!r) throw erro(404, 'codigo'); porId.get(r.id)?.fecha(4002); await apaga(r.id); return {ok: 1};
    },
    'PUT /api/jogo': async p => {
      const id = await dono(p); if (!envios.usa(id)) throw erro(429, 'devagar');
      const {jogo} = await corpo(p, R.LIMITE.jogo * 2);
      if (typeof jogo !== 'string' || jogo.length > R.LIMITE.jogo || jogo[0] !== '{') throw erro(400, 'jogo');
      await q('UPDATE conta SET jogo = $2, jogo_em = now(), vista = now() WHERE id = $1', [id, jogo.replaceAll('\u0000', '')]); return {ok: 1};
    },
    // O aplicativo fechado pergunta de vez em quando o que chegou: só quantos, nunca de quem nem o texto.
    'GET /api/novo': async p => {
      const id = await dono(p); if (!envios.usa(id)) throw erro(429, 'devagar');
      const [r] = await q(`SELECT (SELECT count(*) FROM carta WHERE para = $1 AND lida IS NULL)::int AS carta, (SELECT count(*) FROM amizade WHERE para = $1 AND NOT aceita)::int AS amigo,
        (SELECT count(*) FROM negocio WHERE conta = $1 AND NOT avisou AND lado = 'vende' AND estado IN ('feito', 'fim') AND outro IS NOT NULL)::int AS venda,
        (SELECT count(*) FROM fila WHERE conta = $1 AND chamado IS NOT NULL)::int AS vez`, [id]);
      return r;
    },
    'DELETE /api/conta': async p => { const id = await dono(p); porId.get(id)?.fecha(4002); await apaga(id); return {ok: 1}; },
    'POST /api/opiniao': async p => { if (!falhas.usa(rede(p), 3)) throw erro(429, 'devagar'); const o = await corpo(p, 8000), t = R.texto(o.texto, 1000); if (t.length < 3) throw erro(400, 'vazia'); await q('INSERT INTO opiniao (texto, versao, idioma) VALUES ($1, $2, $3)', [t, R.texto(o.versao, 20), R.texto(o.idioma, 5)]); return {ok: 1}; },
    'POST /api/falha': async p => {
      if (!falhas.usa(rede(p))) throw erro(429, 'devagar');
      const o = await corpo(p, 12_000), t = R.texto(o.texto, 2000), v = R.texto(o.versao, 20); if (!t) throw erro(400, 'vazia');
      await q(`INSERT INTO falha (resumo, texto, versao) SELECT $1, $2, $3 WHERE (SELECT count(*) FROM falha) < 2000 OR EXISTS (SELECT 1 FROM falha WHERE resumo = $1)
        ON CONFLICT (resumo) DO UPDATE SET vezes = falha.vezes + 1, ultima = now()`, [resumo(v + t).toString('hex').slice(0, 24), t, v]); return {ok: 1};
    },
    'POST /api/uso': async p => {
      if (!usos.usa(rede(p))) throw erro(429, 'devagar');
      const o = await corpo(p, 1000);
      for (const e of R.EVENTOS) if (Number.isInteger(o[e]) && o[e] > 0) await conta(e, Math.min(o[e], 50));
      return {ok: 1};
    }
  };
  /** Apaga a conta; a casa que ela ainda não tinha aceitado volta para o dono. */
  async function apaga(id) {
    const l = await q("UPDATE doacao SET estado = 'volta' WHERE para = $1 AND estado = 'espera' RETURNING de", [id]); await q('DELETE FROM conta WHERE id = $1', [id]); await aluguel.orfaos(); predio.esquece([id]);
    for (const {de} of l) if (on(de)) await mandaCorreio(on(de));
  }
  /** Reserva o nome do jogador e o do bichinho para a conta. Devolve o que não deu, {j, p}, ou null. PALU é o ainda sem nome. */
  async function reserva(id, eu) {
    const nao = {};
    for (const [t, n] of [['j', eu.j], ['p', eu.n]]) {
      if (n === 'PALU') { if (t === 'j') nao.j = 'forma'; continue; }
      if (!R.nomeLimpo(n) || R.nomeEquipe(n)) { nao[t] = 'feia'; continue; }
      try { await q('INSERT INTO nome (tipo, nome, conta) VALUES ($1, $2, $3) ON CONFLICT (conta, tipo) DO UPDATE SET nome = excluded.nome', [t, n, id]); } catch (e) { if (e.code !== '23505') throw e; nao[t] = 'dono'; }
    }
    return nao.j || nao.p ? nao : null;
  }
  const conta = (evento, n = 1) => q("INSERT INTO uso (dia, evento, vezes) VALUES ((now() AT TIME ZONE 'America/Sao_Paulo')::date, $1, $2) ON CONFLICT (dia, evento) DO UPDATE SET vezes = uso.vezes + $2", [evento, n]);
  const origemBoa = p => { const o = p.headers.origin; if (!o || o === APP) return true; try { return new URL(o).host === p.headers.host; } catch { return false; } };
  /** Atende /api/...; devolve [código, cabeçalhos, corpo]. */
  async function api(p) {
    const cab = {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(p.headers.origin === APP ? {'Access-Control-Allow-Origin': APP, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Max-Age': '86400', Vary: 'Origin'} : {})};
    try {
      if (!origemBoa(p)) throw erro(403, 'origem');
      if (p.method === 'OPTIONS') return [204, cab, ''];
      const r = rotas[`${p.method} ${p.url.split('?')[0]}`]; if (!r) throw erro(404, 'nada aqui');
      return [200, cab, JSON.stringify(await r(p))];
    } catch (e) { if (!e.st) console.error('api:', e.message); return [e.st ?? 500, cab, JSON.stringify({erro: e.st ? e.message : 'falhou'})]; }
  }

  // ---------- a cidade: uma só, e cada aparelho recebe quem está perto ----------
  const porId = new Map(), redes = new Map(); let gente0 = 0;
  const ve = (a, b) => !a.bloq.has(b.id) && !b.bloq.has(a.id);
  const ficha = p => [p.id, p.eu, p.x, p.y, p.m];
  /** Para quem está vendo `p` agora. */
  const paraPerto = (p, m) => { for (const o of porId.values()) if (o.vejo.has(p.id)) o.manda(m); };
  const paraTodos = m => { for (const o of porId.values()) o.manda(m); };
  const viu = (a, b) => { if (a.viu.size < 3000) a.viu.add(b.id); };
  const calado = p => p.silencio > Date.now();
  const on = id => porId.get(id);
  /** Refaz a lista de quem `p` vê: no mesmo espaço, na rua até 24 passos (30 para sair, para não piscar), amigo primeiro. */
  function olha(p) {
    const l = [];
    for (const o of porId.values()) {
      if (o === p || o.esp !== p.esp || o.cena || !ve(p, o)) continue;
      const ja = p.vejo.has(o.id), d = p.esp === 'rua' ? Math.max(Math.abs(o.x - p.x), Math.abs(o.y - p.y)) : 0;
      if (d <= (ja ? 30 : 24)) l.push([d - (p.amigos.get(o.id) ? 100 : 0) - (ja ? 6 : 0), o]);
    }
    if (l.length > R.LIMITE.perto) { l.sort((a, b) => a[0] - b[0]); l.length = R.LIMITE.perto; }
    const novo = new Set(l.map(q => q[1].id));
    for (const id of p.vejo) if (!novo.has(id)) p.manda(['sai', id]);
    for (const [, o] of l) if (!p.vejo.has(o.id)) { p.manda(['entra', ficha(o)]); viu(p, o); viu(o, p); }
    p.vejo = novo;
  }
  /** `p` some da vista de todos: mudou de espaço, entrou em casa ou saiu. */
  const some = p => { for (const o of porId.values()) if (o.vejo.delete(p.id)) o.manda(['sai', p.id]); };
  /** Chegou ao espaço: ele vê quem está, e quem ele vê passa a vê-lo na mesma hora. O resto fica para a volta de 400 ms. */
  function aparece(p) { olha(p); if (!p.cena) for (const id of p.vejo) { const o = on(id); if (!o.vejo.has(p.id) && o.vejo.size < R.LIMITE.perto) { o.vejo.add(p.id); o.manda(['entra', ficha(p)]); } } }
  /** Pedido acima do ritmo: vale só o último, daqui a pouco. */
  const depois = (p, k, f, ms) => { p.adia[k] = f; p.relogio[k] ??= setTimeout(() => { const g = p.adia[k]; p.relogio[k] = p.adia[k] = null; if (on(p.id) === p) Promise.resolve(g()).catch(e => console.error('online:', k, e.message)); }, ms).unref(); };
  setInterval(() => { for (const p of porId.values()) olha(p); }, 400).unref();
  setInterval(() => {
    const l = [...porId.values()].filter(p => p.mexeu); if (!l.length) return;
    for (const o of porId.values()) { if (!o.vejo.size) continue; const v = l.filter(p => o.vejo.has(p.id)).map(p => [p.id, p.x, p.y, p.m]); if (v.length) o.manda(['anda', v]); }
    for (const p of l) p.mexeu = false;
  }, 120).unref();
  setInterval(() => { if (porId.size !== gente0) { gente0 = porId.size; paraTodos(['gente', gente0]); } }, 3000).unref();

  // ---------- o prédio: um só para todos (docs/fluxo/predio.md) ----------
  const predio = (() => {
    const portas = new Map(), dele = new Map(), chave = (n, i) => n * 10 + i;          // porta -> {id, eu, n, i}; conta -> a mesma
    let andares = R.ANDARES, cob = null, fechou = false, fila = Promise.resolve();                       // cob: {id, eu, aberto}
    const emFila = f => { const r = fila.then(f); fila = r.catch(() => {}); return r; };
    const oculto = (o, id) => o.bloq.has(id) || o.bloqPor.has(id);
    const cartao = (o, v) => oculto(o, v.id) ? null : [v.id, v.eu.j, v.eu.n, v.eu.f, v.eu.c, on(v.id) ? 1 : 0, v.eu.i ?? '', v.eu.p ?? '', v.eu.dp ?? ''];
    const conta0 = a => { let n = 0; for (let k = 1; k <= a; k++) for (let i = 0; i < R.PORTAS; i++) if (R.portaBoa(k, i, a)) n++; return n; };
    /** Lotou, nasce um andar; esvaziou, volta, mas nunca abaixo de quem mora no alto. */
    function mede() {
      let a = R.ANDARES; for (const v of portas.values()) a = Math.max(a, v.n);
      while (portas.size >= conta0(a)) a++;
      if (a !== andares) { andares = a; paraTodos(['andares', a]); }
    }
    const avisaPorta = (n, i) => { const v = portas.get(chave(n, i)); for (const o of porId.values()) o.manda(['porta', n, i, v ? cartao(o, v) : 0]); };
    const avisaCob = () => { for (const o of porId.values()) o.manda(['cobertura', cob ? cartao(o, cob) : 0, cob?.aberto ?? true ? 1 : 0]); };
    function solta(id) { const v = dele.get(id); if (!v) return; dele.delete(id); portas.delete(chave(v.n, v.i)); avisaPorta(v.n, v.i); }
    async function carrega() {
      const l = await q('SELECT p.andar AS n, p.porta AS i, c.id, c.eu FROM porta p JOIN conta c ON c.id = p.conta WHERE c.eu IS NOT NULL');
      if (donoNome) await q('DELETE FROM cobertura WHERE nome <> $1', [donoNome]);
      const [c] = donoNome ? await q('SELECT c.id, c.eu, k.aberto FROM cobertura k JOIN conta c ON c.id = k.conta') : [];
      for (const v of l) { portas.set(chave(v.n, v.i), v); dele.set(v.id, v); } cob = c ?? null; mede();
    }
    // O banco tropeçou bem na partida: tenta de novo até conseguir, e ninguém entra antes disso.
    const pronto = emFila(async () => { for (let ms = 500; !fechou; ms = Math.min(ms * 2, 15_000)) { try { return await carrega(); } catch (e) { console.error('prédio:', e.message); await new Promise(ok => setTimeout(ok, ms).unref()); } } });
    /** O banco sabe de uma porta que a memória não sabia (dois servidores no ar ao mesmo tempo): acerta a memória. */
    async function acerta(n, i) { const [v] = await q('SELECT p.andar AS n, p.porta AS i, c.id, c.eu FROM porta p JOIN conta c ON c.id = p.conta WHERE p.andar = $1 AND p.porta = $2', [n, i]); if (!v) return; const w = dele.get(v.id); if (w) portas.delete(chave(w.n, w.i)); portas.set(chave(n, i), v); dele.set(v.id, v); mede(); avisaPorta(n, i); }
    /** A porta livre mais perto da que ele queria. */
    function vaga(n, i) {
      let m = null;
      for (let a = 1; a <= andares; a++) for (let k = 0; k < R.PORTAS; k++) if (R.portaBoa(a, k, andares) && !portas.has(chave(a, k))) { const d = Math.abs(a - n) * 10 + Math.abs(k - i); if (!m || d < m[0]) m = [d, a, k]; }
      return m && [m[1], m[2]];
    }
    return {
      pronto, emFila, fim() { fechou = true; }, get andares() { return andares; }, dono: id => cob?.id === id, vaiSerDono: j => !cob && !!donoNome && j === donoNome, aberto: () => cob?.aberto ?? true,
      /** A primeira conta com o nome do dono fica com a cobertura. */
      async chega(p) {
        if (donoNome && !cob && p.eu.j === donoNome && (await q('INSERT INTO cobertura (conta, nome) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING 1', [p.id, donoNome])).length) { cob = {id: p.id, eu: p.eu, aberto: true}; avisaCob(); }
      },
      conta(p) { p.manda(['predio', {a: andares, d: [...portas.values()].map(v => [v.n, v.i, cartao(p, v)]), c: cob ? cartao(p, cob) : 0, ab: cob?.aberto ?? true ? 1 : 0, eu: cob?.id === p.id ? 1 : 0}]); },
      /** Entrou, saiu ou trocou de nome: a porta mostra. */
      mudou(p) { const v = dele.get(p.id); if (v) { v.eu = p.eu; avisaPorta(v.n, v.i); } if (cob?.id === p.id) { cob.eu = p.eu; avisaCob(); } },
      /** Quem bloqueou não lê mais o nome na porta. */
      refaz(p, id) { const v = dele.get(id); if (v) p.manda(['porta', v.n, v.i, cartao(p, v)]); if (cob?.id === id) p.manda(['cobertura', cartao(p, cob), cob.aberto ? 1 : 0]); },
      esquece(ids) { for (const id of ids) { solta(id); if (cob?.id === id) { cob = null; avisaCob(); } } mede(); },
      /** Quer morar na porta (n, i), ou em nenhuma. Responde sempre com a porta que ficou. */
      mora: (p, n, i, num) => emFila(async () => {
        const diz = ok => { const v = dele.get(p.id); p.manda(['minha', v?.n ?? null, v?.i ?? null, ok ? 1 : 0, ...(Number.isInteger(num) ? [num] : [])]); };
        const v = dele.get(p.id);
        if (n == null ? !v : v && v.n === n && v.i === i) return diz(1);
        if (n != null && (!Number.isInteger(n) || !Number.isInteger(i))) return diz(0);
        if (n != null && v && !(R.portaBoa(n, i, andares) && !portas.has(chave(n, i))) || !p.muda.usa()) return diz(0);
        try {
          if (n == null) { await q('DELETE FROM porta WHERE conta = $1', [p.id]); solta(p.id); mede(); return diz(1); }
          for (let vez = 0; vez < 5; vez++) {
            const livre = R.portaBoa(n, i, andares) && !portas.has(chave(n, i)); if (!livre && dele.has(p.id)) return diz(0);
            const [a, k] = livre ? [n, i] : vaga(n, i);
            try { await q('INSERT INTO porta (conta, andar, porta) VALUES ($1, $2, $3) ON CONFLICT (conta) DO UPDATE SET andar = $2, porta = $3, desde = now()', [p.id, a, k]); } catch (e) { if (e.code !== '23505') throw e; await acerta(a, k); continue; }
            solta(p.id); const m = {id: p.id, eu: p.eu, n: a, i: k}; portas.set(chave(a, k), m); dele.set(p.id, m); mede(); avisaPorta(a, k); return diz(livre);
          }
        } catch (e) { console.error('porta:', e.message); }
        diz(0);
      }),
      async terraco(p, v) {
        if (cob?.id !== p.id) return; if (!p.abre.usa()) return p.manda(['cobertura', cartao(p, cob), cob.aberto ? 1 : 0]);
        cob.aberto = !!v; avisaCob();
        // Fechou: quem não é o dono já não está lá, queira o aparelho ou não.
        if (!cob.aberto) for (const o of porId.values()) if (o.esp === 'terraco' && o !== p) { some(o); o.vejo.clear(); o.esp = 'saguao'; o.x = 72; o.y = 58; o.cena = true; o.manda(['terraco']); }
        await q('UPDATE cobertura SET aberto = $1', [!!v]);
      },
      /** 60 dias sem entrar: a porta fica livre. Quem está dentro agora não conta como sumido. */
      limpa: () => emFila(async () => {
        const l = (await q("SELECT p.conta FROM porta p JOIN conta c ON c.id = p.conta WHERE c.vista < now() - interval '60 days'")).map(r => r.conta).filter(id => !on(id));
        if (l.length) { await q('DELETE FROM porta WHERE conta = ANY($1)', [l]); for (const id of l) solta(id); mede(); }
      })
    };
  })();

  // ---------- as visitas: o dono abre a porta, e quem está dentro se vê ----------
  const dentro = p => (p.casa ? [p.casa.dono, ...p.casa.gente] : []);
  const paraCasa = (p, m) => { for (const o of dentro(p)) if (o !== p && ve(p, o)) o.manda(m); };
  function saiCasa(p) {
    const c = p.casa; if (!c) return;
    // Na casa alugada não há anfitrião: quem fica continua lá.
    if (c.alu) { p.casa = null; c.gente.delete(p); if (c.dono === p) { [c.dono] = c.gente; if (!c.dono) return; c.gente.delete(c.dono); } for (const o of [c.dono, ...c.gente]) o.manda(['casaFim', p.id]); return; }
    if (c.dono === p) { for (const o of c.gente) { o.casa = null; o.manda(['casaFim', p.id]); } p.casa = null; }
    else { c.gente.delete(p); p.casa = null; c.dono.manda(['casaFim', p.id]); for (const o of c.gente) o.manda(['casaFim', p.id]); if (!c.gente.size) c.dono.casa = null; }
  }

  const pares = async p => (await q(`SELECT c.id, c.eu, a.aceita, a.de = $1 AS pedi FROM amizade a JOIN conta c ON c.id = CASE WHEN a.de = $1 THEN a.para ELSE a.de END WHERE a.de = $1 OR a.para = $1 ORDER BY c.vista DESC LIMIT 200`, [p.id]));
  const amigoDe = (o, p) => ({id: o.id, eu: o.eu, ok: o.aceita, pedi: o.pedi, on: on(o.id) && ve(p, on(o.id)) ? 1 : null});
  async function mandaAmigos(p) { const l = await pares(p); p.amigos = new Map(l.map(o => [o.id, o.aceita])); p.manda(['amigos', l.filter(o => !p.bloq.has(o.id)).map(o => amigoDe(o, p))]); }
  async function mandaCorreio(p) {
    const cartas = await q('SELECT k.id, k.de, c.eu, k.frase, k.presente FROM carta k JOIN conta c ON c.id = k.de WHERE k.para = $1 AND k.lida IS NULL ORDER BY k.id LIMIT 30', [p.id]);
    const doa = await q(`SELECT d.id, d.de, d.para, d.estado, c.eu, CASE WHEN d.estado <> 'espera' THEN d.casa END AS casa FROM doacao d LEFT JOIN conta c ON c.id = CASE WHEN d.de = $1 THEN d.para ELSE d.de END
      WHERE (d.para = $1 AND d.estado IN ('espera', 'aceita')) OR (d.de = $1 AND d.estado = 'volta') OR (d.de = $1 AND d.estado = 'espera') ORDER BY d.id LIMIT 10`, [p.id]);
    p.manda(['correio', cartas.map(c => [Number(c.id), c.de, c.eu, c.frase, c.presente]), doa.map(d => ({id: Number(d.id), de: d.de, minha: d.de === p.id, estado: d.estado, eu: d.eu, casa: d.casa}))]);
  }
  const amigos = (p, id) => p.amigos.get(id) === true;
  const avisaAmigos = (p, m) => { for (const [id, ok] of p.amigos) if (ok) { const o = on(id); if (o && ve(p, o)) o.manda(m); } };

  const cofre = criarCofre({q, semTeto: id => predio.dono(id)});
  const feira = criarFeira({q, tx, cofre, on, ve, sorteia, viuCasa: (p, id) => p.visitou.has(id)});
  const aluguel = criarAluguel({q, tx, cofre, on, ve, amigos, convida: p => { p.pede.n = Math.max(p.pede.n, 1); fazer.convite(p, null, 4); }});
  const pesos = new Map();                                         // conta denunciada -> redes que pesam, com a hora; só na memória
  const fazer = {
    anda(p, x, y, m) {
      if (p.esp !== 'rua') { if (!R.ponto(x, y)) return; p.x = x; p.y = y; p.m = Number.isInteger(m) && m >= 0 && m < 16 ? m : 0; p.mexeu = true; return; }
      if (!R.lugar(x, y)) return; if (Math.abs(x - p.x) + Math.abs(y - p.y) > 4 && !p.salto.usa()) return; p.x = x; p.y = y; p.m = Number.isInteger(m) && m >= 0 && m < 16 ? m : 0; p.mexeu = true;
    },
    /** Dentro de casa ou num jogo: some da rua até voltar. */
    cena(p, v) { p.cena = !!v; if (p.cena) some(p); },
    /** Mudou de espaço: some de um, aparece no outro. A resposta diz a partir de quando as posições são do espaço novo. */
    lugar(p, e, x, y, c) {
      if (!R.espaco(e, predio.andares) || !(e === 'rua' ? R.lugar : R.ponto)(x, y)) return;
      if (e === 'terraco' && !predio.aberto() && !predio.dono(p.id)) return p.manda(['terraco']);
      if (!p.passo.usa()) return depois(p, 'lugar', () => fazer.lugar(p, e, x, y, c), 700);
      if (p.esp === 'rua') p.rua = [p.x, p.y]; else if (e === 'rua' && Math.abs(x - p.rua[0]) + Math.abs(y - p.rua[1]) > 4 && !p.salto.usa()) [x, y] = p.rua;
      some(p); p.vejo.clear(); p.esp = e; p.x = x; p.y = y; p.m = 0; p.cena = !!c; p.mexeu = false; p.manda(['lugar', e]); aparece(p);
    },
    mora: (p, n, i, num) => predio.mora(p, n, i, num),
    terraco: (p, v) => predio.terraco(p, v),
    onde(p, id) { const o = on(id); if (!amigos(p, id) || !o || !ve(p, o)) return p.manda(['nao', 'longe']); p.manda(['onde', id, o.cena ? 'casa' : o.esp, o.x, o.y]); },
    async eu(p, o) {
      const b = R.bicho(o); if (!b) return; if (!p.veste.usa()) return depois(p, 'eu', () => fazer.eu(p, o), 2500);
      if (b.n !== p.eu.n || b.j !== p.eu.j) { if (!p.troca.usa()) return p.manda(['nao', 'calma']); const nao = await reserva(p.id, b); if (nao) { p.manda(['nomes', nao]); if (nao.j) b.j = p.eu.j; if (nao.p) b.n = p.eu.n; } }
      const porta = ['j', 'n', 'f', 'c', 'i', 'p', 'dp'].some(k => b[k] !== p.eu[k]); p.eu = b; paraPerto(p, ['eu', p.id, b]); if (porta) predio.mudou(p); await q('UPDATE conta SET eu = $2 WHERE id = $1', [p.id, b]); },
    frase(p, n) { if (calado(p)) return p.manda(['calado']); if (!Number.isInteger(n) || n < 0 || n >= R.FRASES || !p.fala.usa()) return; p.disse(`frase ${n}`); (p.casa ? paraCasa : paraPerto)(p, ['frase', p.id, n]); },
    cara(p, k) { if (calado(p) || !R.CARAS.includes(k) || !p.fala.usa()) return; (p.casa ? paraCasa : paraPerto)(p, ['cara', p.id, k]); },
    /** Palavras próprias: só entre dois amigos, os dois com 18 anos ou mais. Na rua, só as frases prontas. */
    texto(p, s, id) {
      if (!chat) return; if (calado(p)) return p.manda(['calado']);
      const o = on(id); if (!amigos(p, id) || !o || !ve(p, o)) return p.manda(['nao', 'longe']); if (!p.adulto || !o.adulto) return p.manda(['nao', 'idade']);
      const f = R.fala(s); if (f.nao) return p.manda(['nao', f.nao]); if (!p.fala.usa(1.5)) return p.manda(['nao', 'calma']);
      p.disse(f.texto); viu(p, o); viu(o, p); o.manda(['texto', p.id, f.texto, 1]);
    },
    async idade(p, v) { p.adulto = v === 18; await q('UPDATE conta SET adulto = $2 WHERE id = $1', [p.id, p.adulto]); p.manda(['idade', p.adulto ? 1 : 0]); },
    /** "Vem aqui!": para um amigo ou para todos os que estão na cidade. Quem aceita recebe o lugar. */
    convite(p, id, n) {
      if (calado(p) || !p.pede.usa()) return p.manda(['nao', 'calma']); if (!Number.isInteger(n) || n < 0 || n >= R.CONVITES || p.cena || !['rua', 'saguao', 'terraco'].includes(p.esp)) return p.manda(['nao', 'convite']);
      const l = (id == null ? [...p.amigos.keys()] : [id]).filter(k => amigos(p, k)).map(on).filter(o => o && ve(p, o)); if (!l.length) return p.manda(['nao', 'longe']);
      for (const o of l) { o.convites.set(p.id, Date.now()); o.manda(['convite', p.id, n]); } p.manda(['convidou', l.length]);
    },
    vou(p, id) {
      const o = on(id), t = p.convites.get(id); p.convites.delete(id); if (!t || Date.now() - t > 120_000 || !amigos(p, id) || !o || !ve(p, o) || o.cena) return p.manda(['nao', 'longe']);
      p.salto.n = Math.max(p.salto.n, 1); p.manda(['vai', id, o.esp, o.x, o.y]); o.manda(['vem', p.id]);
    },
    async amigo(p, acao, id) {
      if (typeof id !== 'string' || id === p.id || id.length > 20) return; const o = on(id);
      if (acao === 'pedir') {
        if (calado(p) || !p.pede.usa() || !o || !ve(p, o)) return;
        if (p.amigos.size >= R.LIMITE.amigos || o.amigos.size >= R.LIMITE.amigos) return p.manda(['nao', 'lista']);
        if (p.amigos.has(id)) { if (!p.amigos.get(id)) return fazer.amigo(p, 'aceita', id); return; }
        await q('INSERT INTO amizade (de, para) VALUES ($1, $2) ON CONFLICT DO NOTHING', [p.id, id]);
      } else if (acao === 'aceita') { if (!(await q('UPDATE amizade SET aceita = true WHERE de = $2 AND para = $1 RETURNING 1', [p.id, id])).length) return; o?.manda(['novoAmigo', p.id, p.eu]); }
      else if (acao === 'desfaz') { if (!(await q('DELETE FROM amizade WHERE (de = $1 AND para = $2) OR (de = $2 AND para = $1) RETURNING 1', [p.id, id])).length) return; }
      else return;
      await mandaAmigos(p); if (o) await mandaAmigos(o);
    },
    visita(p, id) { const o = on(id); if (calado(p) || !p.pede.usa()) return; if (!amigos(p, id) || !o || !ve(p, o)) return p.manda(['nao', 'longe']); o.toc.set(p.id, Date.now()); o.manda(['campainha', p.id, p.eu]); },
    porta(p, id, ok, casa) {
      const o = on(id), t = p.toc.get(id); p.toc.delete(id); if (!o || !t || Date.now() - t > 40_000 || !ve(p, o)) return;
      if (!ok) return o.manda(['nao', 'ocupado']);
      const c = feira.semRaro(R.casa(casa), p); if (!c || p.casa && (p.casa.dono !== p || p.casa.alu) || p.casa?.gente.size >= 3 || p.casa && [...p.casa.gente].some(k => !ve(k, o))) return o.manda(['nao', 'ocupado']);
      saiCasa(o); p.casa ??= {dono: p, gente: new Set()}; p.casa.gente.add(o); o.casa = p.casa; for (const k of dentro(o)) if (k !== o) { viu(o, k); viu(k, o); }
      o.manda(['entrou', p.id, p.eu, c, [...p.casa.gente].filter(k => k !== o).map(k => [k.id, k.eu])]); paraCasa(o, ['chegou', o.id, o.eu]); conta('visita').catch(() => {});
      if (!o.visitou.has(p.id)) { o.visitou.add(p.id); for (const k of [o, p]) feira.soma(k.id, 'amizade', 3, 100).catch(() => {}); }
    },
    casa(p, x, y, f, a) { if (p.casa && Number.isInteger(x) && Number.isInteger(y) && x >= -20 && x < 1200 && y >= 0 && y < 200) paraCasa(p, ['casa', p.id, x, y, f ? 1 : 0, a ? 1 : 0]); },
    casaSai(p) { saiCasa(p); },
    /** Entrou na casa que alugou: quem divide com ele e já está lá dentro aparece. */
    async alu(p) {
      const a = p.muda.usa() && await aluguel.dele(p.id); if (!a) return; saiCasa(p);
      const o = [...porId.values()].find(k => k !== p && k.casa?.alu === a.id && k.casa.dono === k && [k, ...k.casa.gente].every(z => ve(p, z)));
      if (!o) { p.casa = {dono: p, gente: new Set(), alu: a.id}; return p.manda(['aluCom', []]); }
      o.casa.gente.add(p); p.casa = o.casa; const l = dentro(p).filter(k => k !== p); for (const k of l) { viu(p, k); viu(k, p); }
      p.manda(['aluCom', l.map(k => [k.id, k.eu])]); paraCasa(p, ['chegou', p.id, p.eu]);
    },
    async carta(p, id, frase, item) {
      if (calado(p)) return p.manda(['calado']); if (!amigos(p, id) || !Number.isInteger(frase) || frase < 0 || frase >= R.CARTAS) return p.manda(['nao', 'longe']); const o = on(id); if (p.bloq.has(id) || o && !ve(p, o)) return;
      const [n] = await q("SELECT count(*)::int AS hoje, count(*) FILTER (WHERE para = $2 AND presente IS NOT NULL)::int AS dados, count(*) FILTER (WHERE para = $2)::int AS dele FROM carta WHERE de = $1 AND criada > now() - interval '20 hours'", [p.id, id]);
      if (n.hoje >= 20 || n.dele >= 3) return p.manda(['nao', 'cartas']); const g = item == null ? null : R.presente(item); if (g && n.dados) return p.manda(['nao', 'presente']);
      await q('INSERT INTO carta (de, para, frase, presente) VALUES ($1, $2, $3, $4)', [p.id, id, frase, g]); p.manda(['foi', id, g]); conta('carta').catch(() => {}); feira.soma(p.id, 'amizade', 1, 100).catch(() => {}); if (o) await mandaCorreio(o);
    },
    ...feira.fazer,
    ...aluguel.fazer,
    cofre: (p, delta, num) => cofre.acerta(p, delta, num),
    async leu(p, id) { if (Number.isSafeInteger(id)) await q('UPDATE carta SET lida = now() WHERE id = $1 AND para = $2', [id, p.id]); },
    casar(p, id) { const o = on(id); if (calado(p) || !p.pede.usa()) return; if (!amigos(p, id) || !o || !ve(p, o)) return p.manda(['nao', 'longe']); if (!podeCasar(p, o)) return p.manda(['nao', 'casar']); p.noivo = {id, t: Date.now()}; o.manda(['pedido', p.id, p.eu]); },
    casarR(p, id, ok) {
      const o = on(id); if (!o || o.noivo?.id !== p.id || Date.now() - o.noivo.t > 60_000) return p.manda(['nao', 'longe']); o.noivo = null; if (!ok) return o.manda(['nao', 'recusou']);
      if (!ve(p, o) || !podeCasar(p, o)) { p.manda(['nao', 'casar']); return o.manda(['nao', 'casar']); }
      p.eu.b = o.eu.b = true; p.manda(['casou', o.id, o.eu]); o.manda(['casou', p.id, p.eu]); conta('casamento').catch(() => {});
    },
    async doar(p, id, casa) {
      const c = feira.semRaro(R.casa(casa)); if (calado(p) || !c || !amigos(p, id) || p.bloq.has(id)) return p.manda(['nao', 'longe']);
      const [n] = await q("SELECT 1 FROM doacao WHERE de = $1 AND (estado <> 'fechada' OR criada > now() - interval '7 days') LIMIT 1", [p.id]); if (n) return p.manda(['nao', 'doacao']);
      const [d] = await q('INSERT INTO doacao (de, para, casa) VALUES ($1, $2, $3) RETURNING id', [p.id, id, c]); p.manda(['doou', Number(d.id)]); await feira.raros(p); conta('doacao').catch(() => {}); if (on(id)) await mandaCorreio(on(id));
    },
    async doacao(p, id, ok) {
      if (!Number.isSafeInteger(id)) return; const [d] = await q("UPDATE doacao SET estado = $3 WHERE id = $1 AND para = $2 AND estado = 'espera' RETURNING de", [id, p.id, ok ? 'aceita' : 'volta']); if (!d) return;
      await mandaCorreio(p); if (on(d.de)) { on(d.de).manda(['doacaoR', p.eu, ok ? 1 : 0]); await mandaCorreio(on(d.de)); }
    },
    async doacaoOk(p, id) { if (Number.isSafeInteger(id)) await q("UPDATE doacao SET estado = 'fechada' WHERE id = $1 AND ((para = $2 AND estado = 'aceita') OR (de = $2 AND estado = 'volta'))", [id, p.id]); },
    async bloqueia(p, id) {
      if (typeof id !== 'string' || id === p.id || id.length > 20 || p.bloq.size > 500) return; const o = on(id);
      await q('INSERT INTO bloqueio (de, para) SELECT $1, id FROM conta WHERE id = $2 ON CONFLICT DO NOTHING', [p.id, id]); await q('DELETE FROM amizade WHERE (de = $1 AND para = $2) OR (de = $2 AND para = $1)', [p.id, id]);
      await q('UPDATE carta SET lida = now() WHERE para = $1 AND de = $2 AND lida IS NULL', [p.id, id]); await q("UPDATE doacao SET estado = 'volta' WHERE estado = 'espera' AND ((de = $1 AND para = $2) OR (de = $2 AND para = $1))", [p.id, id]);
      if (o) { if (o.casa && o.casa === p.casa) saiCasa(o.casa.dono === o ? p : o); o.bloqPor.add(p.id); if (o.vejo.delete(p.id)) o.manda(['sai', p.id]); if (p.vejo.delete(o.id)) p.manda(['sai', o.id]); predio.refaz(o, p.id); } p.bloq.add(id); predio.refaz(p, id); await mandaAmigos(p); if (o) await mandaAmigos(o);
    },
    async denuncia(p, id, motivo) {
      if (typeof id !== 'string' || id === p.id || !R.MOTIVOS.includes(motivo) || !p.pede.usa(2)) return; const o = on(id);
      const [ja] = await q("SELECT 1 FROM denuncia WHERE de = $1 AND contra = $2 AND criada > now() - interval '24 hours'", [p.id, id]);
      if (!ja) await q('INSERT INTO denuncia (de, contra, motivo, falas) SELECT $1, id, $3, $4 FROM conta WHERE id = $2', [p.id, id, motivo, JSON.stringify([...(o ? [o.eu?.n] : []), ...(o?.falas ?? [])])]);
      // Três pessoas em um dia: a conta fica um dia sem falar, até alguém olhar. Só pesa quem esteve com ela, tem conta há mais de um dia e
      // está em outra rede: uma pessoa com três contas não cala ninguém. A denúncia fica guardada de qualquer jeito.
      const [eu] = await q("SELECT 1 FROM conta WHERE id = $1 AND criada < now() - interval '1 day'", [p.id]);
      if (eu && p.viu.has(id)) { const m = pesos.get(id) ?? new Map(); m.set(p.rede, Date.now()); for (const [r, t] of m) if (t < Date.now() - 864e5) m.delete(r); pesos.set(id, m); if (pesos.size > 5000) pesos.delete(pesos.keys().next().value); }
      if ((pesos.get(id)?.size ?? 0) >= 3) { pesos.delete(id); const [c] = await q("UPDATE conta SET silencio_ate = greatest(silencio_ate, now() + interval '24 hours') WHERE id = $1 RETURNING silencio_ate", [id]); if (o && c) { o.silencio = +c.silencio_ate; o.manda(['calado']); } }
      await fazer.bloqueia(p, id); p.manda(['denunciou']);
    }
  };
  const podeCasar = (a, b) => a.eu.g !== b.eu.g && a.eu.d && b.eu.d && !a.eu.b && !b.eu.b && a.eu.st === b.eu.st && ['adult', 'elder'].includes(a.eu.st);

  // ---------- a ligação ----------
  const lotada = (id, j) => porId.size >= R.LIMITE.cidade && !porId.has(id) && !predio.dono(id) && !predio.vaiSerDono(j);
  const wss = new WebSocketServer({noServer: true, maxPayload: 24_000, perMessageDeflate: false});
  function sobe(pedido, soquete, cabeca) {
    const k = rede(pedido);
    if (pedido.url.split('?')[0] !== '/online' || !origemBoa(pedido)) return soquete.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    if (wss.clients.size >= R.LIMITE.ligacoes || (redes.get(k) ?? 0) >= R.LIMITE.porRede) return soquete.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');
    wss.handleUpgrade(pedido, soquete, cabeca, ws => { redes.set(k, (redes.get(k) ?? 0) + 1); ws.on('close', () => { const n = redes.get(k) - 1; n ? redes.set(k, n) : redes.delete(k); }); liga(ws, k); });
  }
  function liga(ws, minhaRede) {
    let p = null, fila = Promise.resolve(), espera = 0; const ritmo = new Balde(25, 60), prazo = setTimeout(() => ws.close(4000), 8000);
    ws.vivo = true; ws.on('pong', () => { ws.vivo = true; }); ws.on('error', () => {});
    ws.on('message', (d, binario) => {
      if (binario || !ritmo.usa() || espera > 50) { if (ritmo.n < 1 && ++ws.abuso > 200) ws.close(4003); return; }
      let m; try { m = JSON.parse(d); } catch { return; }
      if (!Array.isArray(m) || typeof m[0] !== 'string') return;
      espera++; fila = fila.then(async () => { if (!p) { if (m[0] === 'ola') p = await chega(ws, m[1]); return; } if (Object.hasOwn(fazer, m[0]) && porId.get(p.id) === p) await fazer[m[0]](p, ...m.slice(1, 7)); }).catch(e => console.error('online:', m[0], e.message)).finally(() => { espera--; });
    });
    ws.abuso = 0;
    ws.on('close', () => { clearTimeout(prazo); fila = fila.then(() => { if (!p) return; saiCasa(p); if (porId.get(p.id) !== p) return; some(p); porId.delete(p.id); predio.mudou(p); avisaAmigos(p, ['amigoOff', p.id]); return q('UPDATE conta SET vista = now() WHERE id = $1', [p.id]); }).catch(() => {}); });
    async function chega(ws, o) {
      const eu = R.bicho(o?.eu), c = await quem(o?.id, o?.chave);
      if (!c) return void ws.close(4401); if (!eu || !R.lugar(o.x, o.y) || o.v !== 2) return void ws.close(4400);
      await predio.pronto;
      // Duzentos na cidade: quem já está dentro continua, o dono sempre entra, e os outros tentam de novo daqui a pouco.
      if (lotada(c.id, eu.j)) return void ws.close(4005);
      const nao = await reserva(c.id, eu); if (nao) { ws.send(JSON.stringify(['nomes', nao])); return void ws.close(4004); }
      const p = {id: c.id, eu, x: o.x, y: o.y, m: 0, esp: 'rua', vejo: new Set(), cena: !!o.cena, mexeu: false, casa: null, noivo: null, rede: minhaRede, viu: new Set(), toc: new Map(), falas: [], silencio: +(c.silencio_ate ?? 0), amigos: new Map(), bloq: new Set(), bloqPor: new Set(), muda: new Balde(1 / 5, 6), abre: new Balde(1 / 3, 6), passo: new Balde(2, 8), veste: new Balde(1 / 2, 6), rua: [o.x, o.y], adia: {}, relogio: {},
        banco: new Balde(1 / 2, 6), negocia: new Balde(1 / 2, 8), olha: new Balde(2, 12), sorte: new Balde(1 / 5, 6), placar: new Balde(1 / 20, 4), adulto: !!c.adulto, raros: new Set(), visitou: new Set(), convites: new Map(), fala: new Balde(.8, 4), pede: new Balde(1 / 6, 6), troca: new Balde(1 / 10, 12), salto: new Balde(1, 4), disse(s) { this.falas.push(s); if (this.falas.length > 20) this.falas.shift(); },
        manda(m) { if (ws.readyState === 1 && ws.bufferedAmount < 500_000) ws.send(JSON.stringify(m)); }, fecha: k => ws.close(k)};
      // Primeiro tudo o que depende do banco; a troca de lugar, depois, é de uma vez só: a mesma conta nunca fica duas vezes na praça.
      p.bloq = new Set((await q('SELECT para FROM bloqueio WHERE de = $1', [p.id])).map(r => r.para)); p.bloqPor = new Set((await q('SELECT de FROM bloqueio WHERE para = $1', [p.id])).map(r => r.de)); p.amigos = new Map((await pares(p)).map(a => [a.id, a.aceita]));
      await q('UPDATE conta SET eu = $2, vista = now() WHERE id = $1', [p.id, eu]); await predio.emFila(() => predio.chega(p));
      clearTimeout(prazo); if (ws.readyState !== 1) return null;
      if (lotada(p.id, eu.j)) return void ws.close(4005);
      const velho = porId.get(p.id); if (velho) { saiCasa(velho); some(velho); velho.fecha(4001); }
      porId.set(p.id, p); p.manda(['oi', {id: p.id, chat, adulto: p.adulto ? 1 : 0, gente: porId.size}]); predio.mudou(p); predio.conta(p); aparece(p); avisaAmigos(p, ['amigoOn', p.id, p.eu]); if (calado(p)) p.manda(['calado']);
      Promise.all([mandaAmigos(p), mandaCorreio(p), cofre.chega(p), feira.chega(p), aluguel.chega(p)]).catch(e => { console.error('chegada:', e.message); ws.close(1011); });
      return p;
    }
  }
  setInterval(() => { for (const ws of wss.clients) { if (!ws.vivo) { ws.terminate(); continue; } ws.vivo = false; ws.ping(); } }, 30_000).unref();

  // ---------- a faxina ----------
  const faxina = async () => {
    await q("UPDATE doacao SET estado = 'volta' WHERE estado = 'espera' AND criada < now() - interval '14 days'"); await q("DELETE FROM doacao WHERE estado = 'fechada' AND criada < now() - interval '30 days'");
    await q("DELETE FROM carta WHERE lida < now() - interval '30 days' OR criada < now() - interval '180 days'"); await q("DELETE FROM denuncia WHERE criada < now() - interval '180 days'");
    await q("DELETE FROM opiniao WHERE criada < now() - interval '1 year'"); await q("DELETE FROM falha WHERE ultima < now() - interval '90 days'"); await predio.limpa(); await cofre.limpa(); await feira.limpa(); await aluguel.limpa();
    predio.esquece((await q("DELETE FROM conta WHERE vista < now() - interval '18 months' AND id NOT IN (SELECT conta FROM cobertura) RETURNING id")).map(r => r.id));
  };
  const f0 = () => faxina().catch(e => console.error('faxina:', e.message)); setTimeout(f0, 60_000).unref(); setInterval(f0, 6 * 36e5).unref();
  return {api, sobe, faxina, fim: () => { predio.fim(); for (const ws of wss.clients) ws.close(1012); }};
}
