// As terras do leste: dá para chegar a tudo, cada missão, lenda, enigma, coleção e passagem funciona do começo ao fim, jogando pelas
// mesmas funções do botão A. Uso: node testes/mundo.mjs   (SO=<parte do nome>; NAVEGADOR e CAPTURAS: testes/apoio.mjs)
import assert from 'node:assert/strict';
import {abrir, ligar, navegador} from './apoio.mjs';

const abreCidade = async abre => { const j = await abre(); await j.cidade(); await j.jogo(({S}) => { S.pz.mu = null; S.pz.nov = 9; }); return j; };
const casos = {
  async 'tudo fica ao alcance'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, T}) => {
      const M = P.MUNDO, t = M.T, N = t.M.N, ruins = [], ok = (x, y, d = 1) => { for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) if (t.alcance[(y + b) * N + x + a]) return true; return false; };
      for (const l of M.H.LE) for (const p of l.ps) if (!ok(...p.em)) ruins.push('lenda ' + l.id + ' ' + p.em);
      for (const m of M.H.MI) if (m.ac && !ok(...m.ac)) ruins.push('missão ' + m.id);
      for (const b of M.H.BI) if (!ok(b.x, b.y)) ruins.push('bilhete ' + b.x + ',' + b.y);
      for (const m of M.H.MO) if (!ok(m.x, m.y)) ruins.push('morador ' + m.id);
      for (const [id, , x, y] of t.MARCOS) if (!t.alcance[(y + 1) * N + x]) ruins.push('marco ' + id);
      for (const o of t.O) if (o.id) { let v = false; for (let b = -1; b <= o.h; b++) for (let a = -1; a <= o.w; a++) if (t.alcance[(o.y + b) * N + o.x + a]) v = true; if (!v) ruins.push('objeto ' + o.id); }
      const c = document.createElement('canvas'), x = c.getContext('2d'); for (const i of M.H.IT) { const a = P.MAIS.thing(i.n); if (!a.getContext('2d').getImageData(0, 0, 16, 16).data.some(v => v)) ruins.push('desenho ' + i.n); }
      const lados = [0, 0]; for (let y = 0; y < t.M.NH; y++) for (let q = 0; q < N; q++) if (t.M.free(q, y)) lados[q < 44 ? 0 : 1]++;
      return {ruins, lados, regioes: new Set(M.itens.map(o => t.regiao(o.x, o.y))).size};
    });
    assert.deepEqual(r.ruins, []); assert.ok(r.lados[1] > 1.6 * r.lados[0], `o leste tem ${r.lados}`);
    // a pé, da fonte até a Vila Velha, e a coleta aparece em todas as regiões
    assert.deepEqual(await j.jogo(({P, T}) => { T.shut(); T.place(T.my, 50, 36); T.tick(.05); const l = T.route(22, 24, 118, 45).at(-1), M = P.MUNDO; return [l, new Set(M.itens.map(o => M.T.regiao(o.x, o.y))).size, M.itens.length > 180]; }), [[118, 45], 17, true]);
    return j;
  },
  async 'passagens: sem a ferramenta não abre, com ela abre e fica aberta'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, T, S}) => {
      const M = P.MUNDO, f = M.T.M.free, u = M.MU(), o = id => M.T.porId[id], v = [];
      v.push(f(68, 50), f(123, 33)); M.usa(o('g_ruina')); v.push(f(123, 33)); T.shut(); u.fe.picareta = 1; M.usa(o('g_ruina')); v.push(f(123, 33)); u.fe.botas = 1; M.refaz(); v.push(f(68, 50));
      M.usa(o('desce')); v.push(T.my.y < 84); T.shut(); u.fe.lanterna = 1; M.usa(o('desce')); v.push(M.fundo()); M.usa(o('sobe')); v.push(!M.fundo());
      M.usa(o('g_rei')); v.push(f(155, 123)); T.shut(); u.se = [0, 1, 2, 3, 4, 5, 6, 7]; M.usa(o('g_rei')); v.push(f(155, 123));
      S.pz = JSON.parse(JSON.stringify(S.pz)); M.MU(); v.push(f(123, 33), f(155, 123)); return v;
    });
    assert.deepEqual(r, [false, false, false, true, true, true, true, true, false, true, true, true]);
    return j;
  },
  async 'todas as missões, do pedido ao prêmio'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, T, S}) => {
      const M = P.MUNDO, u = M.MU(), H = M.H, feitas = [], op = n => { const o = T.menu?.opts.find(q => q[0] === n); if (!o) throw Error(`sem "${n}" em ${T.menu?.title}: ${T.menu?.opts.map(q => q[0])}`); o[1](); }, ir = (x, y) => { T.shut(); T.scene = null; T.place(T.my, x, y); }, gente = id => M.gente.find(e => e.r.id === id);
      u.se = [0, 1, 2, 3, 4]; u.fe.lanterna = 1;
      for (let volta = 0; volta < 6; volta++) for (const m of H.MI) {
        if (u.mi[m.id] || m.dep && u.mi[m.dep] !== 2 || H.MI.some(o => o.de === m.de && u.mi[o.id] === 1)) continue; const e = gente(m.de); M.falar(e); if (!T.menu.opts.some(o => o[0] === 'Precisa de ajuda?')) continue; op('Precisa de ajuda?'); if (T.menu.title !== m.t) { T.shut(); continue; } op('Aceitar');
        if (m.it) { S.pz.pan[m.it] = m.q; } if (m.fa) { M.falar(gente(m.fa)); op('Entregar o recado'); } if (m.doa) u.dn = m.doa;
        if (m.ac) { ir(...m.ac); const q = M.reach(); if (q[0] !== 'Investigar') { const it = q; it[1](); T.shut(); } T.shut(); for (let k = 0; k < 4 && !u.ach[m.id]; k++) { M.reach()[1](); T.shut(); T.scene = null; } }
        const antes = S.pts; M.falar(e); op('Terminar a missão'); if (u.mi[m.id] !== 2 || S.pts < antes) throw Error('não terminou ' + m.id); feitas.push(m.id); T.shut();
      }
      return {n: feitas.length, de: H.MI.length, fe: Object.keys(u.fe).sort(), sobra: Object.keys(S.pz.pan)};
    });
    assert.equal(r.n, r.de); assert.deepEqual(r.fe, ['botas', 'lanterna', 'machado', 'picareta']);
    return j;
  },
  async 'todas as lendas, com a hora e o tempo certos'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, T, S}) => {
      const M = P.MUNDO, u = M.MU(), f = []; u.se = [0, 1, 2, 3, 4, 5, 6, 7]; u.fe.botas = u.fe.lanterna = 1; M.refaz(); P.lab.h = 12; P.lab.rain = false;
      for (const l of M.H.LE) {
        const op = M.optLenda({id: l.q}); if (op.length !== 1) { f.push(l.id + ' sem quem conte'); continue; } op[0][1](); T.shut();
        l.ps.forEach((p, i) => {
          T.scene = null; T.shut(); T.place(T.my, ...p.em); const fim = i === l.ps.length - 1, v = u.le[l.id];
          if (p.c && p.c !== 'eco') { P.lab.h = 12; P.lab.rain = false; delete S.pz.pan.Lambari; M.investiga(l); if (u.le[l.id] !== v) f.push(l.id + ' andou fora da hora'); T.shut(); if (p.c === 'peixe') S.pz.pan.Lambari = 1; else if (p.c === 'espera') { T.tick(.01); for (let k = 0; k < 250; k++) { T.tick(.05); } } else if (p.c === 'casa') P.lab.rain = true; else P.lab.h = 23; }
          M.investiga(l);
          if (p.c === 'eco') { for (let k = 0; k < 6000 && T.scene?.est?.() && u.le[l.id] !== 9; k++) { T.tick(.05); const s = T.scene?.est?.(); if (s?.vez) { const d = {U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0]}[s.l[s.you]]; if (d) T.scene.nav(...d); } } }
          if (fim) { if (u.le[l.id] !== 9) f.push(l.id + ' não terminou: ' + u.le[l.id]); if (!T.scene) f.push(l.id + ' sem cena'); for (let k = 0; k < 90; k++) { T.tick(.05); if (k % 30 === 0) { T.scene.draw(); T.scene.over(); } } T.scene.key('A'); if (T.scene) f.push(l.id + ' prende'); }
          else if (u.le[l.id] !== i + 2) f.push(`${l.id} parou no passo ${i}`);
        });
      }
      return f;
    });
    assert.deepEqual(r, []);
    return j;
  },
  async 'os oito altares têm solução e dão os selos'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, T}) => {
      const M = P.MUNDO, u = M.MU(), f = [], D = {U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0]};
      for (const o of M.T.O.filter(o => o.k === 'altar').sort((a, b) => a.e - b.e)) {
        T.shut(); M.usa(o); T.menu.opts[0][1](); const s = T.scene, e = s.est(), vai = i => { let g = 99; const n = s.est().n; while (s.est().c % n !== i % n && g--) s.nav(1, 0); while (s.est().c !== i && g--) s.nav(0, 1); };
        if (e.enche) { for (let i = 0; i < e.p.length; i++) { const [x, y] = e.p[i], q = y * e.n + x; vai(q); let ok = false; const DR = [[0, -1], [1, 0], [0, 1], [-1, 0]], dd = (a, b) => DR.findIndex(d => d[0] === b[0] - a[0] && d[1] === b[1] - a[1]), B = {reto: [1, 0, 1, 0], curva: [1, 1, 0, 0], te: [1, 1, 0, 1]}, en = i ? dd(e.p[i], e.p[i - 1]) : 3, sa = i < e.p.length - 1 ? dd(e.p[i], e.p[i + 1]) : 1; for (let k = 0; k < 4; k++) { const c = s.est().g[q], ab = d => B[c.k][((d - c.v) % 4 + 4) % 4]; if (ab(en) && ab(sa)) { ok = true; break; } s.key('A'); } if (!ok) f.push('cano ' + o.e); } }
        else if (e.g) { const n = e.n, m = n * n; let sol = -1; for (let b = 0; b < 1 << m && sol < 0; b++) { let ok = true; for (let i = 0; i < m && ok; i++) { const x = i % n, y = i / n | 0; let v = e.g[i] ^ (b >> i & 1); if (x) v ^= b >> (i - 1) & 1; if (x < n - 1) v ^= b >> (i + 1) & 1; if (y) v ^= b >> (i - n) & 1; if (y < n - 1) v ^= b >> (i + n) & 1; ok = !!v; } if (ok) sol = b; } if (sol < 0) f.push('luz ' + o.e); else for (let i = 0; i < m; i++) if (sol >> i & 1) { vai(i); s.key('A'); } }
        else if (e.l) { for (let k = 0; k < 6000 && T.scene === s && !u.se.includes(o.e); k++) { T.tick(.05); const q = s.est(); if (q.vez && q.l[q.you]) s.nav(...D[q.l[q.you]]); } }
        else { const W = e.m[0].length, pa = p => e.m[p / W | 0][p % W] === '#', al = [...e.al].map(k => { const [x, y] = k.split(',').map(Number); return y * W + x; }), k0 = e.b.map(([x, y]) => y * W + x).sort((a, b) => a - b), Q = [[e.py * W + e.px, k0, null, null]], v = new Set([Q[0][0] + '|' + k0]); let fim = null; for (const q of Q) { if (q[1].every(b => al.includes(b))) { fim = q; break; } for (const [n, d] of [['L', -1], ['R', 1], ['U', -W], ['D', W]]) { const p = q[0] + d; if (pa(p)) continue; let b = q[1]; const i = b.indexOf(p); if (i >= 0) { if (pa(p + d) || b.includes(p + d)) continue; b = b.map((c, k) => k === i ? p + d : c).sort((a, c) => a - c); } const h = p + '|' + b; if (v.has(h)) continue; v.add(h); Q.push([p, b, q, n]); } } if (!fim) f.push('pedras ' + o.e); else { const c = []; for (let q = fim; q[2]; q = q[2]) c.unshift(q[3]); s.nav(...D[c[0]]); s.key('A'); for (const d of c) s.nav(...D[d]); } }
        s.draw(); s.over(); for (let k = 0; k < 60; k++) T.tick(.05); if (!u.se.includes(o.e)) f.push('sem selo ' + o.e); T.shut();
      }
      return [f, u.se.length];
    });
    assert.deepEqual(r, [[], 8]);
    return j;
  },
  async 'coletar, doar, encher estantes e mudar o mundo'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, T, S}) => {
      const M = P.MUNDO, u = M.MU(), v = {}; T.place(T.my, 50, 36); T.tick(.05); const o = M.itens.find(o => M.T.M.free(o.x, o.y)); T.place(T.my, o.x, o.y); const q = M.reach(); v.nome = q[0] === o.n; q[1](); v.pan = S.pz.pan[o.n]; v.sumiu = !M.vivo(o); T.shut();
      for (const c of M.H.CO) { for (const i of c.l) { S.pz.pan[i] = 1; u.it[i] = 1; } M.museu(); T.menu.opts.find(q => q[0] === c.n)[1](); T.menu.art(100); T.menu.opts[0][1](); if (!u.co.includes(c.id) || !S.pz.fur[c.f]) v.ruim = c.id; T.shut(); }
      S.pz.eco.xp = 1e7; const p = S.pts; M.usa(M.T.porId.moinho); v.moinho = S.pts - p; M.usa(M.T.porId.moinho); v.umaVez = S.pts - p; T.shut(); M.usa(M.T.porId.balao); T.menu.opts[0][1](); v.praca = [T.my.x, T.my.y];
      T.place(T.my, 118, 45); M.usa(M.T.porId.recados); v.recados = T.menu.opts.length; const rec = u.rec.l[0]; S.pz.pan[rec.n] = 9; T.menu.opts[0][1](); v.feito = rec.f; T.shut();
      u.bi = M.H.BI.map((_, i) => i); for (const b of M.H.BI) { T.place(T.my, b.x, b.y); let k = 6; while (k-- && M.reach()?.[0] !== 'Cavar') { M.reach()?.[1](); T.shut(); T.scene = null; T.place(T.my, b.x, b.y); } M.reach()?.[1](); T.shut(); } v.caixas = u.cav.length;
      u.est = [2, 2, 2, 2]; [3, 1, 0, 0].forEach((d, i) => { while (u.est[i] !== d) M.usa(M.T.porId['est' + i]); }); M.usa(M.T.porId.alcapao); v.estatuas = u.do.alcapao; T.shut(); return v;
    });
    assert.deepEqual(r, {nome: true, pan: 1, sumiu: true, moinho: 80, umaVez: 80, praca: [22, 24], recados: 4, feito: 1, caixas: 12, estatuas: 1});
    for (const [n, f] of [['caderno', '({P})=>P.MUNDO.caderno(1)'], ['mapa-leste', '({P,T})=>{T.shut();T.place(T.my,118,45);P.MUNDO.MU().fg=[...Array(400).keys()];P.MUNDO.mapa()}']]) { await j.jogo(f); await j.pg.waitForTimeout(500); await j.foto(n); }
    return j;
  },
  async 'mar do sul: a barca, os cais, o que há em cada lugar e a densidade'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, T, S}) => {
      const M = P.MUNDO, H = M.H, t = M.T, G = t.M, I = P.ILHAS, u = M.MU(), f = [], livre = (x, y) => t.alcance[y * G.N + x], corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); };
      for (const i of H.ILHAS) if (!livre(...i.p)) f.push('cais ' + i.id);
      // Da Costa Quebrada para cada lugar e de volta, pela barca; a ilhota só depois dos sete.
      T.shut(); T.scene = null; T.place(T.my, 124, 70); I.usa(t.porId.barca_costa); if (T.menu.opts.some(o => o[0] === 'Ilhota sem nome')) f.push('ilhota cedo demais');
      for (const i of H.ILHAS) { I.usa(t.porId.barca_costa); const o = T.menu.opts.find(o => o[0] === i.n); if (!o) { f.push('sem barca para ' + i.id); continue; } o[1](); T.shut(); corre(.3); if (t.regiao(T.my.x, T.my.y) !== i.id || !M.mar() || M.fundo()) f.push('chegou errado ' + i.id); I.usa(t.porId['barca_' + i.id]); T.menu.opts.find(o => o[0] === 'Porto quebrado')[1](); T.shut(); if (M.mar()) f.push('não voltou de ' + i.id); }
      // Tudo o que tem nome responde, e nada quebra ao desenhar.
      for (const o of t.O) if (o.id && I.nome(o)) { T.shut(); T.scene = null; if (!I.usa(o)) f.push('sem resposta: ' + o.id); T.shut(); T.scene = null; }
      const de = {}; for (let y = 0; y < G.NH; y++) for (let x = 44; x < G.N; x++) if (livre(x, y) && ![10, 15].includes(G.at(x, y))) { const q = t.regiao(x, y); (de[q] ??= [0, 0])[0]++; } for (const o of t.O) { const q = t.regiao(o.x, Math.min(o.y, G.NH - 1)); if (de[q]) de[q][1]++; }
      const pouco = ['costa', 'porto', 'coco', 'vulcao', 'flor', 'gelo', 'pirata', 'estrela'].filter(k => de[k][1] / de[k][0] < .3); if (pouco.length) f.push('vazio: ' + pouco.map(k => k + ' ' + Math.round(de[k][1] / de[k][0] * 100)));
      // Cinco achados por lugar, e todos nascem lá.
      for (const i of H.ILHAS.slice(0, 7)) { if (H.IT.filter(a => a.r[0] === i.id).length !== 5) f.push('achados ' + i.id); if (!M.itens.some(o => t.regiao(o.x, o.y) === i.id)) f.push('nada nasce em ' + i.id); }
      // De terra firme não se anda até as ilhas: a tela explica.
      T.place(T.my, 22, 24); P.LAR.guia([66, 176]); if (T.menu?.title !== 'Barca') f.push('sem aviso'); T.shut(); I.mapa(); T.scene.over(); P.key('B'); return f;
    });
    assert.deepEqual(r, []); await j.jogo(({T}) => T.place(T.my, 66, 158)); await j.foto('porto-do-mundo'); return j;
  },
  async 'casa de aluguel sem internet: aluga, presente, festa, lembrança e bom humor'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, T, S}) => {
      const I = P.ILHAS, z = S.pz, r = {}, corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); }, op = n => { const o = T.menu?.opts.find(q => q[0] === n); if (!o) throw Error(`sem "${n}" em ${T.menu?.title}`); o[1](); }; T.shut(); T.scene = null;
      r.casas = I.ALK.map(t => { const c = I.interior(t); return c.ks.every(k => c.cs[k].rm.length >= 2) && c.cs.sala.rm.length >= 6; });
      S.pts = 4000; I.usa({id: 'alu_lago'}); op('Alugar'); op('10 dias'); op('Alugar sozinho'); r.semSaldo = z.alu; T.shut(); S.pts = 6000; I.usa({id: 'alu_lago'}); op('Alugar'); op('10 dias'); op('Alugar sozinho'); r.pagou = S.pts; r.t = z.alu.t; T.shut();
      I.usa({id: 'alu_lago'}); op('Entrar'); r.dentro = !!T.scene?.room; r.presente = z.pan['Truta-espelho']; T.scene = null; T.shut(); I.usa({id: 'alu_lago'}); op('Entrar'); r.umSo = z.pan['Truta-espelho']; T.scene = null; T.shut();
      I.usa({id: 'alu_lago'}); op('Dar uma festa'); T.shut(); I.usa({id: 'alu_lago'}); r.umaFesta = T.menu.opts.some(o => o[0] === 'Dar uma festa'); T.shut(); I.usa({id: 'alu_vidro'}); r.umaDeCada = T.menu.opts.some(o => o[0] === 'Alugar'); T.shut();
      S.t += 10 * 864e5; corre(3); r.fim = [z.alu, z.fur.lagom0, T.menu?.title]; T.shut(); z.humD = 0; corre(2); r.humor = z.humD > 0; T.shut();
      // Online: o dia é o do servidor, a estadia que acabou não premia de novo, e a de sem internet não se perde.
      const D0 = 21000, fim = D0 + 3, R = I.R; R.aluguel(['lago', fim, [], D0 - 7, 0], {}, [], D0); r.on = I.alugada?.t; corre(2); r.on2 = I.alugada?.t; R.aluguel(['lago', fim, [], D0 - 7, 0], {}, [], fim); corre(2); T.shut(); R.aluguel(['lago', fim, [], D0 - 7, 0], {}, [], D0); corre(2); r.umaVez = [z.fur.lagom0, z.alu]; T.shut();
      I.comecou({t: 'farol', d: 30, n: []}); T.shut(); R.aluguel(['lago', fim + 5, [], D0, 0], {}, [], D0); r.fica = z.alu.t;
      // Voltar o relógio não faz o dia dos prêmios recomeçar.
      const u = I.usa, pts = () => S.pts; S.pts = 100; u({id: 'bauP'}); T.shut(); const um = pts(); S.t += 864e5; u({id: 'bauP'}); T.shut(); const dois = pts(); S.t -= 864e5; u({id: 'bauP'}); T.shut(); S.t += 864e5; u({id: 'bauP'}); T.shut(); r.relogio = [um > 100, dois > um, pts() === dois]; return r;
    });
    assert.deepEqual(r, {casas: [true, true, true, true, true], semSaldo: null, pagou: 1000, t: 'lago', dentro: true, presente: 1, umSo: 1, umaFesta: false, umaDeCada: false, fim: [null, 1, 'A estadia acabou'], humor: true, on: 'lago', on2: 'lago', umaVez: [2, null], fica: 'farol', relogio: [true, true, true]}); return j;
  },
  async 'o dono sem servidor: a cobertura duplex, os atalhos, e nada disso para os outros'({abre}) {
    const j = await abre({dono: true}); await j.cidade();
    const r = await j.jogo(({P, T, S}) => {
      const z = S.pz, f = [], corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); }; T.shut(); T.scene = null; z.cobV = 0; corre(2.5); const o = T.menu?.title; T.menu.opts[0][1](); T.menu.opts[0][1]();
      const r = {o, cob: z.lar.cob, baixo: T.scene.KS.join(), piano: z.cs.sala.rm.some(m => m.i === 'cauda1')}; T.scene.troca(); r.cima = T.scene.KS.join(); T.scene = null;
      // Todo atalho leva a algum lugar, sem erro e sem prender.
      P.NOV.lista(); const g = T.menu.opts.length - 1; for (let i = 0; i < g; i++) { P.NOV.lista(); T.menu.opts[i][1](); const n = T.menu.opts.length - 1; for (let k = 0; k < n; k++) { T.shut(); T.scene = null; P.NOV.lista(); T.menu.opts[i][1](); const nome = T.menu.opts[k][0]; T.menu.opts[k][1](); corre(.2); if (!T.menu && !T.scene && !P.MUNDO.fora() && i > 2) f.push(nome); } }
      T.shut(); T.scene = null; r.f = f; return r;
    });
    assert.deepEqual(r, {o: 'A cobertura é sua!', cob: 1, baixo: 'banho,estudio,escada,sala,fora', piano: true, cima: 'quarto2,banho2,escada2,quarto,fora2', f: []}); await j.fechar();
    const k = await abreCidade(abre); assert.deepEqual(await k.jogo(({P, T}) => { T.shut(); P.NOV.lista(); T.menu.opts[0][1](); return [P.REDE.dono, T.menu.opts.some(o => o[0] === 'A cobertura duplex')]; }), [false, false]); return k;
  },
  async 'obra de um dia para o outro, coleção da estação, salas da chave e cuidador'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, T, S}) => {
      const z = S.pz, N = P.NOV, r = {}, corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); }, op = n => T.menu.opts.find(o => o[0] === n)[1](); T.shut(); T.scene = null; S.pts = 6000;
      N.obras(); op('Sala de jogos'); op('Começar a obra'); T.shut(); r.pagou = S.pts <= 1000; corre(3); r.hoje = !!z.obras.jogos; T.shut(); S.t += 864e5; corre(2.5); r.amanha = [!!z.obras.jogos, T.menu?.title]; T.shut(); P.LAR.visit(); r.planta = T.scene.KS.includes('jogos') && z.cs.jogos.rm.length >= 6; T.scene = null;
      for (const k of ['estufa', 'spa']) z.obras[k] = 1; P.CASA.meus(); r.cheias = ['jogos', 'estufa', 'spa'].map(k => z.cs[k].rm.length === P.CASA.KIT[k].rm.length);
      const t0 = S.t, chaves = a => a.map(d => { S.t = Date.parse(d + 'T12:00Z'); return N.est().k; }); r.est = [new Set(chaves(['2026-11-21', '2026-12-01', '2027-01-31', '2027-02-19'])).size, new Set(chaves(['2027-02-20', '2027-02-21', '2027-05-20'])).size, new Set(chaves(['2026-12-25', '2027-12-25'])).size]; S.t = t0; z.est = {a: [], p: []};
      let d = 0; while (N.est().a.length < 6 && d++ < 5) { for (const q of N.tres()) { T.shut(); T.place(T.my, ...q); corre(.1); } S.t += 864e5; T.shut(); } r.colecao = [N.est().a.length, new Set(N.est().a).size, z.fur[N.CE[N.est().s][2]], z.ins.includes('estacao'), d]; T.shut();
      r.salas = Object.keys(N.SF).map(k => { N.sala(k); const n = T.scene.z?.cs?.sala.rm.length ?? 6; T.scene = null; return n >= 5; });
      z.bichos = [{id: 1, k: 'gato', c: 0, n: 'MIA', fo: 0, ca: 0, ac: 6, ga: 0}]; P.ECO.contrata(() => {}); op('Cuidador de bichos'); op('Contratar'); r.pet = z.bichos[0].fo === z.bichos[0].ca && z.bichos[0].fo > 0; T.shut(); return r;
    });
    assert.deepEqual(r, {pagou: true, hoje: false, amanha: [true, 'Obra pronta!'], planta: true, cheias: [true, true, true], est: [1, 1, 2], colecao: [6, 6, 1, true, 2], salas: Array(6).fill(true), pet: true}); return j;
  },
  async 'os textos do leste nos 8 idiomas'({abre}) {
    const j = await abreCidade(abre);
    for (const l of ['en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) {
      const falta = await j.pg.evaluate(l => { MopaluLang.set(l); const H = __duo.PZ.MUNDO.H, T = __duo.PZ.MUNDO.T, s = [...H.IT.map(i => i.n), ...H.CO.flatMap(c => [c.n, c.m]), ...H.MO.flatMap(m => m.l), ...H.MI.flatMap(m => [m.t, m.p, m.f, m.m, m.o]), ...H.LE.flatMap(x => [x.t, x.b, x.f, ...x.ps.flatMap(p => [p.t, p.nao])]), ...H.BI.map(b => b.t), ...Object.values(H.PL), ...Object.values(H.FE).flat(), ...T.REG.map(r => r[1]), ...T.MARCOS.map(m => m[1])].filter(Boolean), d = new Set(MopaluKeys); return s.filter(q => !d.has(q)); }, l);
      assert.deepEqual(falta, [], l);
    }
    await j.pg.evaluate(() => MopaluLang.set('pt')); return j;
  },
  async 'o prédio sem internet, a cobertura e nenhum móvel perdido'({abre}) {
    const j = await abreCidade(abre);
    const r = await j.jogo(({P, S, T}) => {
      const z = S.pz, soma = () => Object.values(z.fur).reduce((a, b) => a + b, 0), postos = () => Object.values(z.cs).reduce((n, c) => n + c.rm.length, 0), v = {};
      z.lar = {t: 'ap', n: 3, i: 2}; P.CASA.meus(); const antes = soma(); v.vagas = P.PREDIO.vagas().length; v.andares = P.PREDIO.andares();
      // O jogo salvo de antes: a porta antiga segue valendo, e nenhum morador do jogo mora nela.
      v.eu = P.PREDIO.porta(3, 2).t; v.viz = P.PREDIO.porta(1, 1).t;
      z.casa = 1; z.lar = {t: 'ap', n: 29, i: 0, cob: 1}; P.CASA.meus(); P.LAR.visit(); v.baixo = T.scene.KS.join(); T.scene.troca(); v.cima = T.scene.KS.join(); v.sobra = soma() - postos();
      // Hora de dormir embaixo: ele sobe e deita na cama do quarto.
      T.scene.troca(); S.P.sleep = true; P.frame(performance.now() + 5e6); P.frame(performance.now() + 5e6 + 50); v.dorme = [T.scene.an, T.scene.KS.length]; S.P.sleep = false; T.shut(); T.scene = null;
      // Volta para a casa da rua e doa: só sai o que foi na casa; o que ficou no duplex continua guardado.
      z.lar = {t: 'casa'}; P.CASA.meus(); const tinha = soma(), vai = P.CASA.planta().reduce((n, k) => n + z.cs[k].rm.length, 0); P.REDE._.R.doou(1); v.doou = [tinha - soma() === vai, z.lar, z.casa]; v.mais = tinha >= antes; T.shut(); return v;
    });
    assert.deepEqual(r, {vagas: 201, andares: 28, eu: 'eu', viz: 'npc', baixo: 'banho,estudio,escada,sala,fora', cima: 'quarto2,banho2,escada2,quarto,fora2', sobra: r.sobra, dorme: [1, 5], doou: [true, null, 0], mais: true}); assert.ok(r.sobra >= 0);
    return j;
  },
};

const s = await ligar(), nav = await navegador(false); let ruim = 0;
for (const [nome, f] of Object.entries(casos)) {
  if (process.env.SO && !nome.includes(process.env.SO)) continue; let j; const t = Date.now();
  try { j = await f({abre: o => abrir(nav, s.url, o).then(q => (j = q))}); assert.deepEqual(j.erros, []); console.log(`ok   ${nome} (${((Date.now() - t) / 1000).toFixed(1)} s)`); } catch (e) { ruim++; console.log(`RUIM ${nome}: ${e.message.slice(0, 1500)}\n`, j?.erros ?? []); } finally { await j?.fechar().catch(() => {}); }
}
await nav.close(); await s.parar(); process.exit(ruim ? 1 : 0);
