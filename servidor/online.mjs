// A parte online: a conta sem e-mail nem senha, a cópia do jogo, as praças e tudo o que passa de um jogador para outro.
// O servidor nunca acredita no aparelho: confere a forma de cada pedido (regras.mjs), o ritmo, o bloqueio e a amizade.
import crypto from 'node:crypto';
import {WebSocketServer} from 'ws';
import * as R from './regras.mjs';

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

export function criarOnline(banco, {chat = false} = {}) {
  const {q} = banco, sal = crypto.randomBytes(16);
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
    const [c] = await q('SELECT id, chave, silencio_ate FROM conta WHERE id = $1', [id]);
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
    const l = await q("UPDATE doacao SET estado = 'volta' WHERE para = $1 AND estado = 'espera' RETURNING de", [id]); await q('DELETE FROM conta WHERE id = $1', [id]);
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

  // ---------- as praças ----------
  const porId = new Map(), salas = new Map(), redes = new Map(); let nSala = 0;
  const ve = (a, b) => !a.bloq.has(b.id) && !b.bloq.has(a.id);
  const ficha = p => [p.id, p.eu, p.x, p.y, p.m, p.cena ? 1 : 0];
  const paraSala = (p, m, eu) => { for (const o of p.sala?.gente ?? []) if ((eu || o !== p) && ve(p, o)) o.manda(m); };
  const viu = (a, b) => { if (a.viu.size < 3000) a.viu.add(b.id); };
  const calado = p => p.silencio > Date.now();
  const on = id => porId.get(id);

  function escolhe(p, alvo) {
    if (alvo?.sala && alvo.sala.gente.size < R.LIMITE.salaAmigo) return alvo.sala;
    const l = [...salas.values()].filter(s => s.gente.size < R.LIMITE.sala || s.gente.size < R.LIMITE.salaAmigo && [...s.gente].some(o => p.amigos.get(o.id)));
    const nota = s => { let n = s.gente.size / 100; for (const o of s.gente) { if (p.amigos.get(o.id)) n += 10; if (!ve(p, o)) n -= 20; } return n; };
    const s = l.sort((a, b) => nota(b) - nota(a))[0];
    if (s && nota(s) > -5) return s;
    const nova = {n: ++nSala, gente: new Set()}; salas.set(nova.n, nova); return nova;
  }
  function entra(p, alvo) {
    sai(p); const s = p.sala = escolhe(p, alvo);
    s.gente.add(p); for (const o of s.gente) if (o !== p) { viu(p, o); viu(o, p); }
    p.manda(['sala', s.n, [...s.gente].filter(o => o !== p && ve(p, o)).map(ficha)]);
    paraSala(p, ['entra', ficha(p)]);
  }
  function sai(p) { const s = p.sala; if (!s) return; paraSala(p, ['sai', p.id]); s.gente.delete(p); p.sala = null; if (!s.gente.size) salas.delete(s.n); }
  setInterval(() => { for (const s of salas.values()) { const l = [...s.gente].filter(p => p.mexeu); if (!l.length) continue; for (const o of s.gente) { const v = l.filter(p => p !== o && ve(p, o)).map(p => [p.id, p.x, p.y, p.m]); if (v.length) o.manda(['anda', v]); } for (const p of l) p.mexeu = false; } }, 120).unref();

  // ---------- as visitas: o dono abre a porta, e quem está dentro se vê ----------
  const dentro = p => (p.casa ? [p.casa.dono, ...p.casa.gente] : []);
  const paraCasa = (p, m) => { for (const o of dentro(p)) if (o !== p && ve(p, o)) o.manda(m); };
  function saiCasa(p) {
    const c = p.casa; if (!c) return;
    if (c.dono === p) { for (const o of c.gente) { o.casa = null; o.manda(['casaFim', p.id]); } p.casa = null; }
    else { c.gente.delete(p); p.casa = null; c.dono.manda(['casaFim', p.id]); for (const o of c.gente) o.manda(['casaFim', p.id]); if (!c.gente.size) c.dono.casa = null; }
  }

  const pares = async p => (await q(`SELECT c.id, c.eu, a.aceita, a.de = $1 AS pedi FROM amizade a JOIN conta c ON c.id = CASE WHEN a.de = $1 THEN a.para ELSE a.de END WHERE a.de = $1 OR a.para = $1 ORDER BY c.vista DESC LIMIT 200`, [p.id]));
  const amigoDe = (o, p) => ({id: o.id, eu: o.eu, ok: o.aceita, pedi: o.pedi, on: on(o.id) && ve(p, on(o.id)) ? on(o.id).sala?.n ?? 0 : null});
  async function mandaAmigos(p) { const l = await pares(p); p.amigos = new Map(l.map(o => [o.id, o.aceita])); p.manda(['amigos', l.filter(o => !p.bloq.has(o.id)).map(o => amigoDe(o, p))]); }
  async function mandaCorreio(p) {
    const cartas = await q('SELECT k.id, k.de, c.eu, k.frase, k.presente FROM carta k JOIN conta c ON c.id = k.de WHERE k.para = $1 AND k.lida IS NULL ORDER BY k.id LIMIT 30', [p.id]);
    const doa = await q(`SELECT d.id, d.de, d.para, d.estado, c.eu, CASE WHEN d.estado <> 'espera' THEN d.casa END AS casa FROM doacao d LEFT JOIN conta c ON c.id = CASE WHEN d.de = $1 THEN d.para ELSE d.de END
      WHERE (d.para = $1 AND d.estado IN ('espera', 'aceita')) OR (d.de = $1 AND d.estado = 'volta') OR (d.de = $1 AND d.estado = 'espera') ORDER BY d.id LIMIT 10`, [p.id]);
    p.manda(['correio', cartas.map(c => [Number(c.id), c.de, c.eu, c.frase, c.presente]), doa.map(d => ({id: Number(d.id), de: d.de, minha: d.de === p.id, estado: d.estado, eu: d.eu, casa: d.casa}))]);
  }
  const amigos = (p, id) => p.amigos.get(id) === true;
  const avisaAmigos = (p, m) => { for (const [id, ok] of p.amigos) if (ok) { const o = on(id); if (o && ve(p, o)) o.manda(m); } };

  const pesos = new Map();                                         // conta denunciada -> redes que pesam, com a hora; só na memória
  const fazer = {
    anda(p, x, y, m) { if (!R.lugar(x, y)) return; if (Math.abs(x - p.x) + Math.abs(y - p.y) > 4 && !p.salto.usa()) return; p.x = x; p.y = y; p.m = Number.isInteger(m) && m >= 0 && m < 16 ? m : 0; p.mexeu = true; },
    cena(p, v) { p.cena = !!v; paraSala(p, ['cena', p.id, p.cena ? 1 : 0]); },
    async eu(p, o) {
      const b = R.bicho(o); if (!b) return;
      if (b.n !== p.eu.n || b.j !== p.eu.j) { if (!p.troca.usa()) return p.manda(['nao', 'calma']); const nao = await reserva(p.id, b); if (nao) { p.manda(['nomes', nao]); if (nao.j) b.j = p.eu.j; if (nao.p) b.n = p.eu.n; } }
      p.eu = b; paraSala(p, ['eu', p.id, b]); await q('UPDATE conta SET eu = $2 WHERE id = $1', [p.id, b]); },
    frase(p, n) { if (calado(p)) return p.manda(['calado']); if (!Number.isInteger(n) || n < 0 || n >= R.FRASES || !p.fala.usa()) return; p.disse(`frase ${n}`); (p.casa ? paraCasa : paraSala)(p, ['frase', p.id, n]); },
    cara(p, k) { if (calado(p) || !R.CARAS.includes(k) || !p.fala.usa()) return; (p.casa ? paraCasa : paraSala)(p, ['cara', p.id, k]); },
    texto(p, s, id) {
      if (!chat) return; if (calado(p)) return p.manda(['calado']); 
      const f = R.fala(s); if (f.nao) return p.manda(['nao', f.nao]); if (!p.fala.usa(1.5)) return p.manda(['nao', 'calma']);
      p.disse(f.texto);
      if (id != null) { const o = on(id); if (!amigos(p, id) || !o || !ve(p, o)) return p.manda(['nao', 'longe']); o.manda(['texto', p.id, f.texto, 1]); } else (p.casa ? paraCasa : paraSala)(p, ['texto', p.id, f.texto, 0]);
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
    ir(p, id) { const o = on(id); if (!amigos(p, id) || !o?.sala || !ve(p, o)) return p.manda(['nao', 'longe']); if (o.sala === p.sala) return p.manda(['nao', 'juntos']); if (o.sala.gente.size >= R.LIMITE.salaAmigo) return p.manda(['nao', 'cheia']); entra(p, o); },
    visita(p, id) { const o = on(id); if (calado(p) || !p.pede.usa()) return; if (!amigos(p, id) || !o || !ve(p, o)) return p.manda(['nao', 'longe']); o.toc.set(p.id, Date.now()); o.manda(['campainha', p.id, p.eu]); },
    porta(p, id, ok, casa) {
      const o = on(id), t = p.toc.get(id); p.toc.delete(id); if (!o || !t || Date.now() - t > 40_000 || !ve(p, o)) return;
      if (!ok) return o.manda(['nao', 'ocupado']);
      const c = R.casa(casa); if (!c || p.casa && p.casa.dono !== p || p.casa?.gente.size >= 3 || p.casa && [...p.casa.gente].some(k => !ve(k, o))) return o.manda(['nao', 'ocupado']);
      saiCasa(o); p.casa ??= {dono: p, gente: new Set()}; p.casa.gente.add(o); o.casa = p.casa; for (const k of dentro(o)) if (k !== o) { viu(o, k); viu(k, o); }
      o.manda(['entrou', p.id, p.eu, c, [...p.casa.gente].filter(k => k !== o).map(k => [k.id, k.eu])]); paraCasa(o, ['chegou', o.id, o.eu]); conta('visita').catch(() => {});
    },
    casa(p, x, y, f) { if (p.casa && Number.isInteger(x) && Number.isInteger(y) && x >= -20 && x < 1200 && y >= 0 && y < 200) paraCasa(p, ['casa', p.id, x, y, f ? 1 : 0]); },
    casaSai(p) { saiCasa(p); },
    async carta(p, id, frase, item) {
      if (calado(p)) return p.manda(['calado']); if (!amigos(p, id) || !Number.isInteger(frase) || frase < 0 || frase >= R.CARTAS) return p.manda(['nao', 'longe']); const o = on(id); if (p.bloq.has(id) || o && !ve(p, o)) return;
      const [n] = await q("SELECT count(*)::int AS hoje, count(*) FILTER (WHERE para = $2 AND presente IS NOT NULL)::int AS dados, count(*) FILTER (WHERE para = $2)::int AS dele FROM carta WHERE de = $1 AND criada > now() - interval '20 hours'", [p.id, id]);
      if (n.hoje >= 20 || n.dele >= 3) return p.manda(['nao', 'cartas']); const g = item == null ? null : R.presente(item); if (g && n.dados) return p.manda(['nao', 'presente']);
      await q('INSERT INTO carta (de, para, frase, presente) VALUES ($1, $2, $3, $4)', [p.id, id, frase, g]); p.manda(['foi', id, g]); conta('carta').catch(() => {}); if (o) await mandaCorreio(o);
    },
    async leu(p, id) { if (Number.isSafeInteger(id)) await q('UPDATE carta SET lida = now() WHERE id = $1 AND para = $2', [id, p.id]); },
    casar(p, id) { const o = on(id); if (calado(p) || !p.pede.usa()) return; if (!amigos(p, id) || !o || !ve(p, o)) return p.manda(['nao', 'longe']); if (!podeCasar(p, o)) return p.manda(['nao', 'casar']); p.noivo = {id, t: Date.now()}; o.manda(['pedido', p.id, p.eu]); },
    casarR(p, id, ok) {
      const o = on(id); if (!o || o.noivo?.id !== p.id || Date.now() - o.noivo.t > 60_000) return p.manda(['nao', 'longe']); o.noivo = null; if (!ok) return o.manda(['nao', 'recusou']);
      if (!ve(p, o) || !podeCasar(p, o)) { p.manda(['nao', 'casar']); return o.manda(['nao', 'casar']); }
      p.eu.b = o.eu.b = true; p.manda(['casou', o.id, o.eu]); o.manda(['casou', p.id, p.eu]); conta('casamento').catch(() => {});
    },
    async doar(p, id, casa) {
      const c = R.casa(casa); if (calado(p) || !c || !amigos(p, id) || p.bloq.has(id)) return p.manda(['nao', 'longe']);
      const [n] = await q("SELECT 1 FROM doacao WHERE de = $1 AND (estado <> 'fechada' OR criada > now() - interval '7 days') LIMIT 1", [p.id]); if (n) return p.manda(['nao', 'doacao']);
      const [d] = await q('INSERT INTO doacao (de, para, casa) VALUES ($1, $2, $3) RETURNING id', [p.id, id, c]); p.manda(['doou', Number(d.id)]); conta('doacao').catch(() => {}); if (on(id)) await mandaCorreio(on(id));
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
      if (o) { if (o.casa && o.casa === p.casa) saiCasa(o.casa.dono === o ? p : o); o.manda(['sai', p.id]); p.manda(['sai', o.id]); } p.bloq.add(id); await mandaAmigos(p); if (o) await mandaAmigos(o);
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
      espera++; fila = fila.then(async () => { if (!p) { if (m[0] === 'ola') p = await chega(ws, m[1]); return; } if (Object.hasOwn(fazer, m[0]) && porId.get(p.id) === p) await fazer[m[0]](p, ...m.slice(1, 6)); }).catch(e => console.error('online:', m[0], e.message)).finally(() => { espera--; });
    });
    ws.abuso = 0;
    ws.on('close', () => { clearTimeout(prazo); fila = fila.then(() => { if (!p) return; saiCasa(p); sai(p); if (porId.get(p.id) !== p) return; porId.delete(p.id); avisaAmigos(p, ['amigoOff', p.id]); return q('UPDATE conta SET vista = now() WHERE id = $1', [p.id]); }).catch(() => {}); });
    async function chega(ws, o) {
      const eu = R.bicho(o?.eu), c = await quem(o?.id, o?.chave);
      if (!c) return void ws.close(4401); if (!eu || !R.lugar(o.x, o.y) || o.v !== 1) return void ws.close(4400);
      const nao = await reserva(c.id, eu); if (nao) { ws.send(JSON.stringify(['nomes', nao])); return void ws.close(4004); }
      const p = {id: c.id, eu, x: o.x, y: o.y, m: 0, cena: !!o.cena, mexeu: false, sala: null, casa: null, noivo: null, rede: minhaRede, viu: new Set(), toc: new Map(), falas: [], silencio: +(c.silencio_ate ?? 0), amigos: new Map(), bloq: new Set(),
        fala: new Balde(.8, 4), pede: new Balde(1 / 6, 6), troca: new Balde(1 / 10, 12), salto: new Balde(1, 4), disse(s) { this.falas.push(s); if (this.falas.length > 20) this.falas.shift(); },
        manda(m) { if (ws.readyState === 1 && ws.bufferedAmount < 500_000) ws.send(JSON.stringify(m)); }, fecha: k => ws.close(k)};
      // Primeiro tudo o que depende do banco; a troca de lugar, depois, é de uma vez só: a mesma conta nunca fica duas vezes na praça.
      p.bloq = new Set((await q('SELECT para FROM bloqueio WHERE de = $1', [p.id])).map(r => r.para)); p.amigos = new Map((await pares(p)).map(a => [a.id, a.aceita]));
      await q('UPDATE conta SET eu = $2, vista = now() WHERE id = $1', [p.id, eu]);
      clearTimeout(prazo); if (ws.readyState !== 1) return null;
      const velho = porId.get(p.id); if (velho) { saiCasa(velho); sai(velho); velho.fecha(4001); }
      porId.set(p.id, p); p.manda(['oi', {id: p.id, chat}]); entra(p); avisaAmigos(p, ['amigoOn', p.id, p.eu, p.sala.n]); if (calado(p)) p.manda(['calado']);
      Promise.all([mandaAmigos(p), mandaCorreio(p)]).catch(e => { console.error('chegada:', e.message); ws.close(1011); });
      return p;
    }
  }
  setInterval(() => { for (const ws of wss.clients) { if (!ws.vivo) { ws.terminate(); continue; } ws.vivo = false; ws.ping(); } }, 30_000).unref();

  // ---------- a faxina ----------
  const faxina = async () => {
    await q("UPDATE doacao SET estado = 'volta' WHERE estado = 'espera' AND criada < now() - interval '14 days'"); await q("DELETE FROM doacao WHERE estado = 'fechada' AND criada < now() - interval '30 days'");
    await q("DELETE FROM carta WHERE lida < now() - interval '30 days' OR criada < now() - interval '180 days'"); await q("DELETE FROM denuncia WHERE criada < now() - interval '180 days'");
    await q("DELETE FROM opiniao WHERE criada < now() - interval '1 year'"); await q("DELETE FROM falha WHERE ultima < now() - interval '90 days'"); await q("DELETE FROM conta WHERE vista < now() - interval '18 months'");
  };
  const f0 = () => faxina().catch(e => console.error('faxina:', e.message)); setTimeout(f0, 60_000).unref(); setInterval(f0, 6 * 36e5).unref();
  return {api, sobe, faxina, fim: () => { for (const ws of wss.clients) ws.close(1012); }};
}
