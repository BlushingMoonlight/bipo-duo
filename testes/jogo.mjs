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
