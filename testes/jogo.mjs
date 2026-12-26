// O jogo no Chromium do Playwright, com o servidor de verdade: abre sem pedir nada de fora, fala os 8 idiomas, os seis jogos e os
// três da montanha vão até o fim, o ciclo de vida acontece na cidade e um jogo salvo antigo continua abrindo.
// Uso: node testes/jogo.mjs   (SO=<parte do nome> roda só esses casos; CAPTURAS e NAVEGADOR: testes/apoio.mjs)
import assert from 'node:assert/strict';
import {abrir, ligar, navegador} from './apoio.mjs';

const casos = {
  async 'abre limpo e guarda no aparelho'({abre}) {
    const j = await abre();
    assert.equal(await j.pg.title(), 'Mopalu, bichinho que conecta');
    assert.equal(await j.pg.locator('#par').isVisible(), false, 'a conexão entre aparelhos só aparece quando existe');
    await j.cidade();
    await j.jogo(({T}) => { for (let i = 0; i < 100; i++) T.tick(.05); });
    await j.foto('cidade');
    await j.pg.waitForFunction(() => ['Jersey 15', 'Figtree', 'Grandstander'].every(n => [...document.fonts].some(f => f.family.includes(n) && f.status === 'loaded')));
    await j.pg.reload();
    await j.pg.waitForFunction(() => window.__duo?.S.pts >= 3000);
    return j;
  },
  async 'quem joga não vê a bancada'({abre}) {
    const j = await abre({lab: false});
    assert.deepEqual(await j.pg.evaluate(() => [typeof window.__duo, document.querySelector('#bench').hidden, [...document.querySelectorAll('#cast button')].every(b => b.disabled)]), ['undefined', true, true]);
    return j;
  },
  async 'o aparelho 3D abre'({abre3D}) {
    const j = await abre3D();
    await j.pg.waitForFunction(() => window.__duo.D3 && document.querySelector('#stage canvas'), null, {timeout: 20000});
    await j.foto('aparelho-3d');
    return j;
  },
  async 'o menu do aparelho: idioma, som, pausa e fundo'({abre}) {
    const j = await abre(), q = (f, a) => j.pg.evaluate(f, a);
    await q(() => [...document.querySelectorAll('#cast button')].find(b => b.textContent === 'Astro').click());
    await j.jogo(({S}) => { S.pts = 800; });
    await j.pg.click('#mn'); await j.pg.click('#snd'); await j.pg.click('#pau');
    assert.deepEqual(await j.jogo(({S}) => [S.sound, S.paused]), [false, true]);
    await j.pg.click('#pau'); await j.pg.click('[data-p=idioma]'); await j.pg.click('#idiomas button:nth-child(2)');
    assert.equal(await q(() => document.documentElement.lang + document.querySelector('#ft').textContent), 'enLanguage');
    await q(() => MopaluLang.set('pt')); await j.pg.click('#fv'); await j.pg.click('[data-p=fundos]');
    const toca = n => j.pg.click(`#fundos button:nth-child(${n})`);
    await toca(2); assert.equal(await j.jogo(({S}) => S.pts), 800, 'o primeiro toque só pergunta');
    await toca(2); assert.deepEqual(await j.jogo(({S}) => [S.pts, S.pz.fu, S.pz.fus]), [500, 'menta', ['ceu', 'menta']]);
    await toca(12); await toca(12); assert.equal(await j.jogo(({S}) => S.pts), 500, 'sem pontos não compra');
    await toca(1); await j.pg.waitForTimeout(100); assert.equal(await j.jogo(({S}) => S.pz.fu), 'ceu');
    await j.foto('fundos'); await j.pg.click('#fx'); assert.equal(await q(() => document.querySelector('#folha').open), false);
    return j;
  },
  async 'Select, Start e a ficha dele'({abre}) {
    const j = await abre(); await j.cidade();
    await j.pg.click('#bsel'); assert.equal(await j.jogo(({T}) => T.menu?.title), 'Cuidar dele'); await j.pg.click('#bsel'); assert.equal(await j.jogo(({T}) => T.menu), null);
    await j.jogo(({P}) => P.PAINEL.ficha());
    for (let i = 0; i < 4; i++) { await j.jogo(({P}) => P.nav([1, 0])); await j.pg.waitForTimeout(60); }
    await j.foto('ficha'); await j.pg.click('#bsel'); assert.equal(await j.jogo(({T}) => T.menu), null);
    await j.pg.click('#bbag'); assert.ok(await j.jogo(({T}) => T.menu.title === 'Menu' && T.menu.opts.every(o => o[4])), 'todo item do Menu tem desenho');
    // as setas passam por todos os quadros, para qualquer lado, sem sair da lista
    assert.deepEqual(await j.jogo(({P, T}) => { const v = new Set(), n = T.menu.opts.length; for (const d of [[1, 0], [0, 1], [0, -1], [-1, 0]]) for (let i = 0; i < 30; i++) { P.nav(d); v.add(T.menu.cur); } return [v.size === n, Math.max(...v) < n]; }), [true, true]);
    await j.pg.click('#bbag'); await j.pg.click('#bsay'); assert.equal(await j.jogo(({T}) => T.menu.opts[0][0]), 'Escrever');
    await j.jogo(({P}) => P.key('A')); assert.ok(await j.pg.locator('#ty').isVisible());
    await j.pg.click('#tyx'); assert.equal(await j.jogo(({P, T}) => { T.shut(); T.scene = {walking: true, draw() {}, key() {}}; P.select(); const m = T.menu; T.scene = null; return m; }), null, 'no meio de um jogo o Select não abre');
    return j;
  },
  async 'som, cuidados à mão, teletransporte e a lista de amigos'({abre}) {
    const j = await abre(); await j.cidade();
    // Cada lugar com as suas camadas, a música de cada um e o volume zero calando.
    const v = await j.jogo(({P, T, S}) => {
      const som = P.SOM, r = {ruins: []}, corre = n => { for (let i = 0; i < n; i++) T.tick(.05); };
      for (const k in som.TE) { const c = som.compoe(k); if (!(c.len > 20 && c.len < 90 && c.n.every(q => q[0] > 40 && q[0] < 2200))) r.ruins.push(k); }
      T.place(T.my, 20, 58); r.praia = som.lugar(); corre(12); r.onda = som.estado.camadas.includes('onda');
      T.place(T.my, 24, 90); r.neve = som.lugar(); som.agora(); corre(12); r.tema = som.estado.tema;
      S.pz.vo = [0, 0, 0]; r.zero = [som.nivel('mus'), som.nivel('nat'), som.nivel('efe')]; S.pz.vo = [3, 3, 3]; som.para(); r.fim = som.estado; T.place(T.my, 22, 24); return r;
    });
    assert.deepEqual(v, {ruins: [], praia: 'praia', onda: true, neve: 'neve', tema: 'neve', zero: [0, 0, 0], fim: {tema: null, camadas: []}});
    // Com fome e nada por perto, o A já oferece a comida.
    assert.deepEqual(await j.jogo(({P, T, S}) => { T.place(T.my, 22, 30); T.pets.length = 0; S.P.hu = 0; S.P.call.hu = 0; P.key('A'); const m = T.menu; T.shut(); S.P.hu = 4; delete S.P.call.hu; return [m?.title, m?.opts[m.cur][0]]; }), ['Cuidar dele', 'Comer']);
    // O teletransporte leva para casa e não deixa ele preso se a pessoa sair no meio.
    assert.equal(await j.jogo(({P, T}) => { P.LAR.quantico(); for (let i = 0; i < 40; i++) T.tick(.05); const o = !!T.scene?.own; T.scene = null; P.LAR.quantico(); T.tick(.05); P.LAR.enter(); T.tick(1); return o && !T.scene && !P.LAR.indo(); }), true);
    // Cresceu e foi dormir de uma vez: a cena de crescer espera o teletransporte e não some.
    assert.equal(await j.jogo(({D, P, T, S}) => { T.scene = null; const f0 = S.P.f; P.LAR.quantico(); P.vida('evo', f0); for (let i = 0; i < 24; i++) T.tick(.05); const c = T.scene; return !!c && !c.own; }), true);
    await j.jogo(({T}) => { T.scene = null; T.shut(); T.place(T.my, 22, 24); });
    // As falas não se repetem até acabar, respeitam a amizade e a hora, e as histórias vão na ordem.
    const f = await j.jogo(({P, T, S}) => {
      const r = P.AMI.POR.momo, z = S.pz, ruins = []; z.fr.momo = {p: 5, n: 1}; const F = window.MopaluFalas;
      for (const id in P.AMI.POR) { const n = F[id] && Object.values(F[id]).flat().length; if (n !== (window.Historias.ILHAS.some(i => i.id === P.MUNDO.T.regiao(P.AMI.POR[id].x, P.AMI.POR[id].y)) ? 19 : 40)) ruins.push(id + n); }
      if (new Set(Object.values(P.AMI.POR).map(q => q.n)).size !== Object.keys(P.AMI.POR).length || Object.keys(P.AMI.POR).length !== 43) ruins.push('nome repetido');
      const vistas = Array.from({length: 14}, () => P.AMI.escolhe(r)); if (new Set(vistas).size !== 14) ruins.push('repetiu');
      if (vistas.some(s => F.momo.amigo.includes(s) || F.momo.melhor.includes(s) || F.momo.noite.includes(s))) ruins.push('fora de hora');
      z.fr.momo.p = 90; const m = []; for (let i = 0; i < 300; i++) { const s = P.AMI.escolhe(r); if (F.momo.melhor.includes(s) && !m.includes(s)) m.push(s); }
      if (m.join() !== F.momo.melhor.join()) ruins.push('ordem'); return ruins;
    });
    assert.deepEqual(f, []);
    // A lista: moradores e jogadores, e o aparelho com os mesmos moradores.
    await j.jogo(({P, T, S}) => { T.shut(); for (const k of ['nico', 'olaf', 'alma', 'bia', 'leo', 'tess', 'yuna', 'kai', 'zuzu']) S.pz.fr[k] = {p: 30, n: 2}; S.friends = {abc1: {fr: 40, n: 'PALU', f: 'n1', g: 'M'}}; P.AMI.lista(); });
    await j.jogo(({P}) => { for (let i = 0; i < 9; i++) P.nav([0, 1]); }); await j.foto('amigos');
    assert.deepEqual(await j.jogo(({P, T}) => { P.key('A'); const a = T.menu.title; P.AMI.lista(); P.nav([1, 0]); P.key('A'); const b = T.menu.title; T.shut(); return [!!P.AMI.POR && a.length > 1, b, P.AMI.doBolso().length]; }), [true, 'PALU', 10]);
    return j;
  },
  async 'casa: bichos, horta na parede, país, porta, passaporte e festas'({abre}) {
    const j = await abre(); await j.cidade();
    const v = await j.jogo(({P, T, S}) => {
      const B = P.BIC, D = P.DAT, z = S.pz, r = {}, dia = () => Math.floor(S.t / 864e5), corre = s => { for (let i = 0; i < s * 20; i++) T.tick(.05); };
      T.shut(); z.lar ??= {}; S.pts = 5000;
      z.bichos = Object.keys(B.KI).map((k, i) => ({id: i + 1, k, c: 0, n: 'B' + i, fo: dia(), ca: dia(), ac: 0, ga: dia()}));
      r.feliz = z.bichos.every(B.feliz); S.t += 10 * 864e5; r.fora = z.bichos.every(B.fora3) && z.bichos.length === 6;
      const m = S.pts; B.lista(T.shut); T.menu.cur = 6; P.key('A'); r.cuidou = [z.bichos.every(B.feliz), m - S.pts >= 60]; T.shut();
      // O cachorro acha no máximo três coisas por dia; o cavalo só anda ao ar livre no leste.
      z.sai = 2; for (let i = 0; i < 900; i++) { T.my.px += i % 2 ? 1 : -1; B.tick(.05); } r.cao = z.far.n;
      T.scene = null; T.place(T.my, 21, 26); B.monta(z.bichos[5]); r.cavNao = !T.my.cav; T.place(T.my, 70, 36); B.monta(z.bichos[5]); r.cav = !!T.my.cav; B.desce(); r.desceu = !T.my.cav; T.shut();
      // País, porta e passaporte.
      z.pais = 'fi'; z.dec = {b: 1, c: 2, g: 3, a: [4, 5]}; r.cod = D.cod(); D.carimba('br'); D.carimba('br'); D.carimba('xx'); r.pas = Object.keys(z.car0 ?? {}).length || (z.car0 ?? []).length;
      D.passaporte(T.shut); corre(.2); T.shut(); D.calendario(T.shut); T.shut();
      // Cada festa: os seis achados na rua, uma vez por dia.
      r.festas = D.FE.map(f => { for (let d = dia(); d < dia() + 400; d++) { D.lab = d; if (D.festa()?.id === f.id) break; } T.scene = null; const n = D.seis().length; for (const q of D.seis()) { T.place(T.my, q[0], q[1]); D.tick(.05); corre(.1); T.shut(); } return D.festa()?.id === f.id && n === 6 && z.fes.a?.length === 6; });
      D.lab = null; return r;
    });
    assert.deepEqual(v, {feliz: true, fora: true, cuidou: [true, true], cao: 3, cavNao: true, cav: true, desceu: true, cod: '12345', pas: 1, festas: [true, true, true, true, true]});
    return j;
  },
  async 'a economia: tarefas, nível, insígnias, empregos, conta e pó'({abre}) {
    const j = await abre(); await j.cidade();
    const v = await j.jogo(({P, T, S}) => {
      const e = P.ECO, z = S.pz, r = {}, corre = (s) => { for (let i = 0; i < s * 20; i++) T.tick(.05); };
      T.shut(); corre(2); r.tres = z.eco.t.length; for (const t of z.eco.t) t.q = -99; const m = S.pts; corre(4); r.fechou = z.eco.fe; r.ganhou = S.pts - m >= 180; const m2 = S.pts; corre(3); r.umaVez = S.pts === m2;
      // O dia seguinte traz outras três, e faltar não tira nada.
      S.t += 5 * 864e5; const x = z.eco.xp; corre(2); r.outro = [z.eco.t.length, z.eco.fe, z.eco.xp >= x, z.eco.dias];
      r.nivel = [e.nivel(0), e.nivel(200), e.nivel(100000) > 25]; r.casa = z.ins.includes('casa');
      // A conta: vence, a luz enfraquece, paga e volta; ausência longa não acumula.
      z.eco.cv = 100; z.eco.cd = Math.floor(S.t / 864e5) - 1; r.luz = e.semLuz(); S.pts = 500; e.pagar(); P.key('A'); r.paga = [e.semLuz(), S.pts]; T.shut();
      z.eco.cv = 0; const w = z.eco.w; S.t += 60 * 864e5; corre(2); r.uma = z.eco.cv > 0 && z.eco.cv <= 320 && z.eco.w > w; r.po = z.po > 0 && z.po <= 96;
      const a = z.po; e.varre(); r.varre = z.po < a && z.limN === 1; T.shut(); return r;
    });
    assert.deepEqual(v, {tres: 3, fechou: 1, ganhou: true, umaVez: true, outro: [3, 0, true, 1], nivel: [1, 2, true], casa: true, luz: true, paga: [false, 400], uma: true, po: true, varre: true});
    // Os seis turnos até o fim, com quem joga bem; o terceiro do dia não abre.
    for (const id of ['bar', 'peixe', 'flor', 'carta', 'porta', 'museu']) {
      const q = await j.jogo(({P, T, S}, id) => {
        const z = S.pz; T.shut(); T.scene = null; z.tur = {d: 0, n: 0}; z.car[id] = 2; P.EMP.comeca(P.EMP.EI[id]); const c = T.scene, jo = c.j, SE = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let n = 0;
        for (let i = 0; i < 1300 && T.scene === c; i++) { T.tick(.05); c.draw(); c.over(); if (i % 5) continue;
          if (jo.f?.[0] && jo.f[0].x <= 70) c.nav(...SE[jo.f[0].q]); else if (Array.isArray(jo.l) && id === 'peixe') { if (jo.l.some(p => !p.k && Math.abs(p.x - 80) < 13) && !jo.l.some(p => p.k && Math.abs(p.x - 80) < 16)) c.key('A'); }
          else if (jo.q) { const k = [...jo.q.keys()][0]; if (k) { jo.p = k.split(',').map(Number); c.key('A'); } } else if (id === 'porta' && jo.vez?.()) { for (const s of [...jo.l]) c.nav(...SE[s]); } else if (id === 'museu' && jo.alvo >= 0) { jo.c = jo.alvo; c.key('A'); } }
        const r = [T.menu?.title, z.tur.n, z.car[id], z.cl.length > 0]; T.shut(); return r;
      }, id);
      assert.deepEqual(q, ['Turno perfeito!', 1, 3, true], id); await j.foto(`turno-${id}`);
    }
    assert.equal(await j.jogo(({P, T, S}) => { S.pz.tur.n = 2; P.EMP.comeca(P.EMP.EM[0]); return T.scene; }), null);
    await j.jogo(({P}) => P.ECO.hoje()); await j.foto('hoje'); await j.jogo(({P}) => P.ECO.insignias()); await j.foto('insignias');
    return j;
  },
  async 'o catálogo de móveis: olhar, experimentar, comprar e usar'({abre}) {
    const j = await abre(); await j.cidade();
    const r = await j.jogo(({P, T, S}) => {
      P.CASA.meus(); S.pts = 99999; const I = P.MAIS.I, M = I.MOV, ruins = [], c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 120; c.height = 100;
      for (const f of M.FU) { x.clearRect(0, 0, 120, 100); for (const e of [0, 1, 3]) I.drawF(x, f.id, 20, 62, e); if (!x.getImageData(0, 0, 120, 100).data.some(v => v)) ruins.push(f.id); if (f.id.length > 12) ruins.push('nome ' + f.id); if (f.u && !I.USE[f.id]) ruins.push('uso ' + f.id); }
      // experimentar não cobra; desistir devolve tudo como estava
      P.CASA.room(); const sc = T.scene, n = () => Object.values(S.pz.cs).reduce((a, q) => a + q.rm.length, 0), antes = [S.pts, n()];
      let voltou = 0; sc.prova('mopufe3', () => { voltou = 1; }); sc.key('B'); const desistiu = [S.pts === antes[0], n() === antes[1], voltou];
      sc.prova('mopufe3', () => {}); sc.key('A'); P.key('A'); const comprou = [S.pts < antes[0], n() - antes[1], S.pz.fur.mopufe3];
      // dormir no meio da prova não deixa rastro: o que já é dele nunca é cobrado de novo
      sc.prova('mopufe3', () => {}); S.P.sleep = true; sc.tick(.05); S.P.sleep = false; sc.tick(.05); S.pz.fur.mopufe3++; const p0 = S.pts, n0 = n(); sc.take('mopufe3'); sc.key('A'); comprou.push(S.pts === p0, n() - n0);
      return {total: M.FU.length, modelos: new Set(M.FU.map(f => f.b)).size, ruins, desistiu, comprou};
    });
    assert.deepEqual(r.ruins, []); assert.ok(r.total > 1500 && r.modelos > 190); assert.deepEqual(r.desistiu, [true, true, 1]); assert.deepEqual(r.comprou, [true, 1, 1, true, 1]);
    assert.deepEqual(await j.pg.evaluate(() => { const l = __duo.PZ.MAIS.I.MOV.FU.map(f => f.n).filter(n => n.includes(' · ')), r = []; for (const q of ['en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) { MopaluLang.set(q); for (const n of l) { const [a, b] = n.split(' · '); if (MopaluTr(n) !== `${MopaluTr(a)} · ${MopaluTr(b)}` || q !== 'es' && MopaluTr(a) === a && / de /.test(a)) r.push(q + n); } } MopaluLang.set('pt'); return r; }), []);
    // cada peça que se usa é usada de verdade: ele chega perto e aperta A
    const usos = await j.jogo(({P, T, S}) => {
      const I = P.MAIS.I, z = S.pz, vistos = {}, falhas = [];
      for (const f of I.MOV.FU.filter(f => f.u && !f.c)) {
        if (vistos[f.u + f.k]) continue; vistos[f.u + f.k] = 1; T.shut(); z.cs.sala.rm = [{i: f.id, x: 5, y: f.l === 1 ? -1 : 1}]; z.fur[f.id] = 1; T.scene = null; P.CASA.room(); const s = T.scene, me = s.me;
        me.x += 28 + f.w * 10 - 8; me.y = f.l === 1 ? 50 : f.l === 2 ? 80 : 90; me.dir = [0, -1]; const k = s.look();
        if (!k || k[0] !== I.USE[f.id]) { falhas.push(`${f.id}: ${k?.[0]}`); continue; } try { k[2](); s.tick(.05); s.draw(); s.over(); } catch (e) { falhas.push(`${f.id}: ${e.message}`); }
        T.shut();
      }
      return {n: Object.keys(vistos).length, falhas, apagada: Object.values(z.off).includes(2)};
    });
    assert.deepEqual(usos.falhas, []); assert.ok(usos.n > 55); assert.ok(usos.apagada, 'a luz desce um nível por toque');
    await j.jogo(({P, T}) => { T.scene = null; T.shut(); P.MAIS.furni(); T.menu.opts[3][1](); }); await j.pg.waitForTimeout(150); await j.foto('catalogo');
    await j.jogo(({T, P}) => { P.key('A'); P.nav([1, 0]); P.nav([0, 1]); }); await j.pg.waitForTimeout(150); await j.foto('catalogo-peca');
    return j;
  },
  async 'os 8 idiomas'({abre}) {
    const j = await abre();
    await j.cidade();
    for (const l of ['pt', 'en', 'es', 'fr', 'de', 'it', 'nl', 'pl']) {
      await j.pg.evaluate(q => { MopaluLang.set(q); window.__miss = new Set(); }, l);
      // As telas com mais texto da cidade: cada uma é desenhada e todo texto que passou sem tradução aparece aqui.
      for (const tela of ['P.mainMenu()', 'P.JOG.menu()', 'P.CUI.menu()', 'P.CUI.brincar()', 'P.LAR.passos()', 'M.album()', 'M.clothes()', 'M.furni()', 'M.kitchen()', 'T.map()', 'T.A.loja()', 'T.A.agencia()', 'P.MONTE.cafe()', 'P.VIDA.casamenteira()']) {
        await j.pg.evaluate(`(()=>{const P=__duo.PZ,T=P.T,M=P.MAIS;T.scene=null;T.shut();${tela}})()`);
        await j.pg.waitForTimeout(60);
      }
      const [lang, falta] = await j.pg.evaluate(l => [document.documentElement.lang, [...__miss].filter(s => /[a-zà-ú]{3}/.test(s) && !__duo.PZ.T.RES.some(r => r.n === s) && !MopaluDict[l]?.some(v => v.toLowerCase().includes(s.toLowerCase().slice(0, 14))))], l);
      assert.equal(lang, l === 'pt' ? 'pt-BR' : l);
      assert.deepEqual(falta, [], `sem tradução em ${l}`);
      await j.foto(`idioma-${l}`);
    }
    return j;
  },
  async 'os seis jogos até o fim'({abre}) {
    const j = await abre();
    await j.cidade();
    for (const k of ['get', 'bump', 'flag', 'head', 'mem', 'sprint']) {
      // Um jogador que lê o estado e aperta na hora certa: o jogo tem que terminar e pagar.
      const r = await j.jogo(({P, T, S}, k) => {
        T.shut(); S.P.wt = 60; S.P.ha = 3; S.P.call = {}; S.P.sick = S.P.tooth = S.P.pre = 0;
        const antes = S.pts, t0 = T.now(); let lp = -9;
        P.JOG.joga(k);
        for (let i = 0; i < 60000 && T.scene; i++) {
          T.tick(.02); const s = T.scene; if (!s?.est) break; if (T.now() - t0 < 3.1) continue;
          const e = s.est(), t = T.now(), vai = d => { s.pad = d; s.pad = null; }, lado = {L: [-1, 0], R: [1, 0], U: [0, -1]};
          if (k === 'get') { const w = e.kind === 'sujo' ? (e.c === 1 ? 0 : 1) : e.c; if (w < e.col) vai([-1, 0]); if (w > e.col) vai([1, 0]); }
          if (k === 'bump' && e.f === 2 && e.v >= Math.min(.93, e.need + .04)) s.key('A');
          if (k === 'flag' && e.o && e.o.k !== 'N') vai(lado[e.o.k]);
          if (k === 'head') { if (e.c < e.x) vai([-1, 0]); else if (e.c > e.x) vai([1, 0]); if (!e.sobe && e.q > .7 && e.x === e.c) s.key('A'); }
          if (k === 'mem' && e.vez && !e.fim) vai(lado[e.l[e.you.length]]);
          if (k === 'sprint' && e.f === 2 && t - lp > 1 / 9) { lp = t; s.key('A'); }
        }
        const fim = {menu: !!T.menu, preso: !!T.scene, ganho: S.pts - antes, peso: S.P.wt}; T.shut(); return fim;
      }, k);
      assert.ok(r.menu && !r.preso, `${k} não terminou`); assert.ok(r.ganho > 0, `${k} não pagou`); assert.ok(r.peso < 60, `${k} não gastou peso`);
    }
    return j;
  },
  async 'a montanha: a escalada, a caminhada guiada e a mina'({abre}) {
    const j = await abre();
    await j.cidade();
    const topo = await j.jogo(({P, T, S}) => {
      T.place(T.my, 20, 100); const t0 = T.now(), antes = S.pts; let lp = 0; P.MONTE.escala();
      for (let i = 0; i < 9000 && T.scene; i++) { T.tick(.02); const s = T.scene; if (!s?.est) break; if (T.now() - t0 > 3.1 && T.now() - lp > .3) { lp = T.now(); s.pad = {L: [-1, 0], R: [1, 0], U: [0, -1]}[s.est()]; s.pad = null; } }
      const r = [!!T.menu, !!T.scene, S.pts - antes]; T.shut(); return r;
    });
    assert.deepEqual(topo.slice(0, 2), [true, false]); assert.ok(topo[2] > 0);
    // Da praça à mina, com o Menu aberto no meio do caminho.
    await j.jogo(({P, T}) => { T.scene = null; T.shut(); T.place(T.my, 22, 24); P.LAR.guia([34, 114]); for (let i = 0; i < 40; i++) T.tick(.05); P.mainMenu(); for (let i = 0; i < 20; i++) T.tick(.05); P.key('B'); });
    await j.pg.evaluate(() => { window.__i = setInterval(() => { for (let i = 0; i < 12; i++) if (__duo.PZ.T.scene?.nome !== 'Mina') __duo.PZ.T.tick(.05); }, 5); });
    await j.pg.waitForFunction(() => __duo.PZ.T.scene?.nome === 'Mina', null, {timeout: 40000});
    await j.foto('mina');
    return j;
  },
  async 'o ciclo de vida na cidade'({abre}) {
    const j = await abre(), A = async () => { await j.pg.keyboard.press('a'); await j.pg.waitForTimeout(250); };
    await j.cidade();
    await j.jogo(({D, P, T, S}) => { S.P = D.born('bbM', {name: 'TICO', hu: 4, ha: 4}); S.g = 'M'; S.grp = 'first'; S.P.m = 59; T.place(T.my, 22, 25); D.minute(); });
    await j.pg.waitForTimeout(5800); await A();
    assert.notEqual(await j.jogo(({S}) => S.P.f), 'bbM', 'o bebê tem que crescer');
    await j.jogo(({D, P, T, S}) => { T.scene = null; T.shut(); S.P = D.born('oM', {name: 'VOVO', hu: 3, ha: 3}); P.VIDA.casar({f: 'oF', n: 'BELA', luck: 3, ad: 'normal'}); });
    await j.pg.waitForTimeout(10800); await A(); await A();
    assert.equal(await j.jogo(({S}) => !!S.fam), true, 'o casamento tem que dar um bebê');
    await j.foto('familia');
    await j.jogo(({D, S}) => { S.fam.m = 1500; S.t = S.t - S.t % 864e5 + 864e5; D.minute(); });
    await j.pg.waitForTimeout(5200); await A();
    assert.equal(await j.jogo(({S}) => S.gen), 2, 'a despedida passa para a geração seguinte');
    assert.equal(await j.jogo(({S}) => S.st), 'name');
    await j.pg.waitForSelector('#nome[open]'); assert.equal(await j.pg.isDisabled('#nmo'), true); await j.pg.fill('#nmi', 'zé 2'); assert.equal(await j.pg.inputValue('#nmi'), 'ZE2'); await j.foto('nome'); await j.pg.keyboard.press('Enter');
    await j.pg.waitForFunction(() => __duo.S.st === 'on'); assert.deepEqual(await j.jogo(({S}) => [S.P.name, S.gen]), ['ZE2', 2]);
    return j;
  },
  async 'os nomes no começo e na folha'({abre}) {
    const j = await abre(); assert.equal(await j.jogo(({S}) => S.st), 'off');
    for (const k of ['b', 'c', 'c']) { await j.pg.keyboard.press(k); await j.pg.waitForTimeout(120); } await j.pg.waitForSelector('#nome[open]');
    assert.equal(await j.pg.textContent('#nmt'), 'Seu nome de jogador'); await j.pg.fill('#nmi', 'Jô 27'); await j.pg.click('#nmo'); await j.pg.waitForFunction(() => __duo.S.st === 'egg'); assert.equal(await j.jogo(({S}) => S.owner), 'JO27');
    await j.jogo(({D}) => { for (let i = 0; i < 3; i++) D.minute(); }); await j.pg.waitForFunction(() => document.querySelector('#nome').open, null, {timeout: 20000}); assert.equal(await j.pg.textContent('#nmt'), 'Nome do bichinho');
    await j.pg.fill('#nmi', 'CAPITAO77'); await j.pg.click('#nmo'); await j.pg.waitForFunction(() => __duo.S.st === 'on'); assert.equal(await j.jogo(({S}) => S.P.name), 'CAPITAO77');
    await j.pg.click('#mn'); await j.pg.click('#nomes'); await j.foto('nomes'); await j.pg.click('#njb'); await j.pg.fill('#nmi', 'jean'); await j.pg.click('#nmo'); assert.equal(await j.pg.textContent('#njv'), 'JEAN');
    return j;
  },
  async 'o tempo bravo: aviso, abrigo, corações e o desmaio'({abre}) {
    const j = await abre(); await j.cidade();
    const r = await j.jogo(({P, T, S}) => {
      const t = P.TEMPO, v = {}, corre = (seg, f) => { for (let i = 0; i < seg * 20 && !f?.(); i++) T.tick(.05); }; S.pz.nov = 9;
      const fora = [22, 33];
      for (const k of Object.keys(t.TP)) { T.shut(); T.place(T.my, ...fora); if (!t.comeca(k)) { v[k] = 'não começou'; continue; } const c = t.rota(); corre(30); if (t.st !== 1 || t.coracoes !== 5) v[k] = 'machucou no aviso'; T.place(T.my, ...c.at(-1)); if (!t.seguro()) v[k] = 'o abrigo não vale'; T.my.path = []; corre(130, () => { T.my.path = []; T.my.x !== c.at(-1)[0] && T.place(T.my, ...c.at(-1)); return !t.st; }); if (t.st || S.P.sick) v[k] = 'não passou a salvo'; }
      // De todo canto da cidade e do leste, há um teto a menos de 60 passos, longe o bastante para caber no aviso.
      const M = P.MUNDO, N = M.T.M.N; let sem = 0, total = 0; for (let y = 2; y < 84; y += 7) for (let x = 2; x < N; x += 7) { const ok = x < 44 ? P.MAIS.X?.reachT?.(x, y) ?? M.T.M.free(x, y) : M.T.alcance[y * N + x]; if (!ok || !M.T.M.free(x, y)) continue; T.place(T.my, x, y); total++; if (!t.rota()) sem++; } v.sem = Math.round(sem / total * 100);
      // Ao relento o tempo todo: perde um coração por vez, demora mais de 25 segundos e acorda em casa, doente, vivo.
      // Com o mapa, um menu ou a folha à frente, a contagem espera.
      T.shut(); T.place(T.my, ...fora); t.comeca('chuva'); T.map(); corre(200); if (t.st !== 1) v.mapa = 'correu com o mapa'; T.scene = null; document.querySelector('#folha').showModal(); corre(200); if (t.st !== 1) v.folha = 'correu com a folha'; document.querySelector('#folha').close(); T.place(T.my, ...fora); const ab = t.rota().at(-1); corre(130, () => { T.my.path = []; T.place(T.my, ...ab); return !t.st; }); S.P.sick = 0;
      T.shut(); T.place(T.my, ...fora); t.comeca('furacao'); corre(46); const c0 = S.P.ills; let n = 0; while (t.st && n < 4000) { n++; T.tick(.05); if (t.st) T.place(T.my, ...fora); } v.seg = n / 20; v.fim = [S.P.sick, S.st, S.P.ills - c0, T.menu?.title]; return v;
    });
    assert.ok(r.seg > 25 && r.seg < 55, `aguentou ${r.seg} s`); assert.ok(r.sem <= 6, `${r.sem}% dos lugares sem abrigo perto`); delete r.seg; delete r.sem; assert.deepEqual(r, {fim: [2, 'on', 0, 'Ele desmaiou']});
    return j;
  },
  async 'a ponte com o aplicativo de Android'({abre}) {
    const j = await abre();
    assert.equal(await j.pg.evaluate(() => typeof window.MopaluAparelho + document.querySelector('#avisos').hidden + localStorage.getItem('mopalu-aparelho')), 'undefinedtruenull', 'fora do aplicativo não muda nada');
    // Um aplicativo de mentira, que anota os recados do jogo.
    await j.pg.addInitScript(() => { window.__rec = []; window.MopaluAndroid = {postMessage: m => __rec.push(JSON.parse(m))}; });
    await j.pg.reload();
    await j.pg.waitForFunction(() => window.__duo && __rec.some(r => r.t === 'oi'));
    await j.pg.evaluate(() => { MopaluAndroid.onmessage({data: '{"avisos":true,"perguntou":false}'}); });
    await j.pg.evaluate(() => [...document.querySelectorAll('#cast button')].find(b => b.textContent === 'Nino').click());
    await j.pg.waitForFunction(() => __rec.some(r => r.t === 'perguntar'), null, {timeout: 8000});
    // Meio-dia no jogo e no celular: a previsão não mexe no jogo e respeita o limite, a distância e o silêncio.
    for (const hora of [12, 21, 23]) {
      const r = await j.jogo(({S}, hora) => {
        const d = new Date(); d.setHours(hora, 0, 0, 0); const agora = Date.now, pausa = S.t, ms = S.ms; Date.now = () => +d;
        S.t = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), hora); S.ms = 0; const antes = JSON.stringify(S), l = MopaluAparelho.preve(), igual = antes === JSON.stringify(S);
        Date.now = agora; S.t = pausa; S.ms = ms; return {igual, agora: +d, l: l.map(a => ({...a, h: new Date(a.em).getHours()}))};
      }, hora);
      assert.ok(r.igual, 'a previsão mexeu no jogo'); assert.ok(r.l.length > 0 && r.l.length <= 3, `${hora}h: ${r.l.length} avisos`);
      r.l.forEach((a, i) => { assert.ok(a.h >= 8 && a.h < 22, `aviso às ${a.h}h`); assert.ok(a.em > (i ? r.l[i - 1].em + 44 * 6e4 : r.agora)); assert.ok(a.titulo && a.texto); });
      if (hora === 12) assert.ok(r.l.some(a => /^Está (com fome|triste)/.test(a.texto)));
    }
    // O Voltar: fecha o que está aberto e só avisa da saída quando não há mais nada.
    const voltar = () => j.pg.evaluate(() => MopaluAparelho.voltar()), SAIR = 'Aperte voltar de novo para sair.';
    await j.jogo(({D}) => { D.clearQ(); D.go('main'); }); assert.equal(await voltar(), SAIR);
    await j.jogo(({D}) => D.openIcon(8)); assert.equal(await voltar(), ''); assert.equal(await j.jogo(({D}) => D.ui.mode), 'main');
    await j.cidade(); assert.equal(await voltar(), SAIR);
    await j.jogo(({P}) => P.mainMenu()); assert.equal(await voltar(), ''); assert.equal(await j.jogo(({P}) => P.busy()), false);
    await j.pg.evaluate(() => { __rec.length = 0; dispatchEvent(new Event('pagehide')); });
    const recados = await j.pg.evaluate(() => __rec);
    assert.ok(Object.keys(recados.find(r => r.t === 'copia').d).includes('mopalu-v1-1')); assert.ok(recados.some(r => r.t === 'avisos'));
    // O segredo do volume: 14 toques, nada; 15 e uma pausa, 1000 pontos; 20 seguidos, tudo cheio e nenhum ponto.
    const toca = async n => { const p = await j.pg.evaluate(n => { const S = __duo.S; Object.assign(S.P, {hu: 1, ha: 1, tr: 1, sick: 2}); for (let i = 0; i < n; i++) MopaluAparelho.volume(); return S.pts; }, n); await j.pg.waitForTimeout(3000); return j.pg.evaluate(p => { const {S} = __duo; return [Math.floor((S.pts - p) / 1000) * 1000, S.P.hu, S.P.ha, S.P.tr, S.P.sick]; }, p); };
    assert.deepEqual([await toca(14), await toca(15), await toca(18), await toca(20)], [[0, 1, 1, 1, 2], [1000, 1, 1, 1, 2], [1000, 1, 1, 1, 2], [0, 6, 5, 10, 0]]);
    return j;
  },
  async 'jogo salvo antigo e campo que falta'({abre}) {
    const j = await abre();
    await j.cidade();
    const ruins = await j.jogo(({P, T, S}) => {
      const tudo = JSON.stringify(S.pz), ruins = {}, onde = {praia: [21, 46], lago: [14, 9], montanha: [21, 143], rua: [22, 37], termas: [8, 131]};
      for (const k of Object.keys(S.pz)) { if (['ok', 'seen'].includes(k)) continue; for (const f in onde) {
        S.pz = JSON.parse(tudo); delete S.pz[k];
        try { T.scene = null; T.shut(); T.place(T.my, ...onde[f]); for (let i = 0; i < 30; i++) T.tick(.05); } catch (e) { (ruins[k] ??= []).push(`${f}: ${e.message}`); } } }
      S.pz = JSON.parse(tudo); return ruins;
    });
    assert.deepEqual(ruins, {});
    // O caminho da praça para a praia, com o jogo salvo de antes de a praia existir.
    await j.jogo(({T, S}) => { for (const k of ['nota', 'shN', 'dvN', 'lar', 'ps', 'mt', 'six']) delete S.pz[k]; S.pz = JSON.parse(JSON.stringify(S.pz)); T.scene = null; T.shut(); T.place(T.my, 21, 39); });
    await j.pg.keyboard.down('ArrowDown');
    await j.pg.waitForFunction(() => __duo.PZ.T.my.y >= 50, null, {timeout: 15000});
    await j.pg.keyboard.up('ArrowDown');
    return j;
  },
};

const so = process.env.SO, s = await ligar(), nav = await navegador(), nav3 = await navegador(true);
let ruins = 0;
for (const [nome, caso] of Object.entries(casos)) {
  if (so && !nome.includes(so)) continue;
  const t = Date.now(); let j;
  try {
    await caso({abre: async op => (j = await abrir(nav, s.url, op)), abre3D: async () => (j = await abrir(nav3, s.url, {tresD: true}))});
    assert.deepEqual(j.erros, [], 'erros na página');
    console.log(`ok   ${nome} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
  } catch (e) { ruins++; console.error(`RUIM ${nome}: ${e.message}`, j?.erros); await j?.foto('erro').catch(() => {}); }
  await j?.fechar();
}
await nav.close(); await nav3.close(); await s.parar();
process.exit(ruins ? 1 : 0);
