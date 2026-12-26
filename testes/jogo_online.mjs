// O jogo de verdade em dois navegadores, com o servidor e um banco: um vê o outro, viram amigos, visitam, mandam carta, casam e doam a
// casa, e o código de recuperação traz o bichinho de volta. Uso: BANCO_TESTE=postgres://... node testes/jogo_online.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {abrir, bancoVazio, ligar, navegador} from './apoio.mjs';
const banco = await bancoVazio(); if (!banco) { console.log('Sem BANCO_TESTE: não rodou.'); process.exit(process.env.CI ? 1 : 0); }
const s = await ligar({DATABASE_URL: banco.url, DONO: 'chefe'}), nav = await navegador();
const caso = async (n, f) => { const t = Date.now(); try { await f(); console.log(`ok   ${n} (${((Date.now() - t) / 1000).toFixed(1)} s)`); } catch (e) { process.exitCode = 1; console.error(`RUIM ${n}: ${e.message}`, A?.erros, B?.erros); await A?.foto('erro-a').catch(() => {}); await B?.foto('erro-b').catch(() => {}); } };
const ate = async (j, f, a, ms = 12000) => { const fim = Date.now() + ms; for (;;) { let r; try { r = await j.pg.evaluate(`(${f})(${JSON.stringify(a ?? null)})`); } catch {} if (r) return; if (Date.now() > fim) throw new Error(`não aconteceu: ${f} ${JSON.stringify(a) ?? ''}`); await j.pg.waitForTimeout(50); } };
// Escolhe no menu aberto, como o jogador: pelo nome da opção.
const toca = async (j, nome) => { await ate(j, `n=>__duo.PZ.T.menu?.opts.some(o=>o[0]===n)`, nome); await j.jogo(({T, P}, n) => { T.menu.cur = T.menu.opts.findIndex(o => o[0] === n); P.key('A'); }, nome); };
const id = j => j.pg.evaluate(() => __duo.PZ.REDE._.conta.id), titulo = j => j.pg.evaluate(() => __duo.PZ.T.menu?.title);
async function novo(nome, sexo, dono = 'J' + nome) {
  const j = await abrir(nav, s.url); await j.cidade();
  await j.jogo(({S}, [n, g, d]) => { S.P.name = n; S.owner = d; S.P.g = g; S.P.m = 2000; S.P.f = 's1'; S.P.sleep = false; }, [nome, sexo, dono]);
  await j.jogo(({P}) => P.mainMenu()); await ate(j, '()=>__duo.PZ.REDE.ha'); await toca(j, 'Online'); await toca(j, 'Entrar no online'); await toca(j, 'Tenho 13 anos ou mais'); await ate(j, '()=>__duo.PZ.REDE.on()'); await j.jogo(({T}) => T.shut()); return j;
}
let A, B, ida, idb;
await caso('os dois entram e se veem andar', async () => {
  A = await novo('ANA', 'F'); B = await novo('BETO', 'M'); [ida, idb] = [await id(A), await id(B)];
  await ate(A, 'i=>__duo.PZ.REDE._.gente.has(i)', idb); await B.jogo(({T}) => T.place(T.my, 22, 24)); await A.jogo(({T}) => T.place(T.my, 23, 24));
  await ate(A, 'i=>{const p=__duo.PZ.REDE._.gente.get(i);return p.x===22&&p.y===24}', idb); await B.pg.keyboard.down('ArrowDown'); await ate(B, '()=>__duo.PZ.T.my.y>=26'); await B.pg.keyboard.up('ArrowDown'); const y = await B.jogo(({T}) => T.my.y); await ate(A, '([i,y])=>__duo.PZ.REDE._.gente.get(i).y===y', [idb, y]);
  await B.jogo(({T}) => T.place(T.my, 22, 24)); await B.jogo(({P}) => P.phrases()); await toca(B, 'Vamos pescar?'); await ate(A, 'i=>__duo.PZ.REDE._.gente.get(i).sy==="Vamos pescar?"', idb); await A.foto('online-praca');
});
await caso('nome repetido: a tela pede outro e ele entra', async () => {
  const c = await abrir(nav, s.url); await c.cidade(); await c.jogo(({S}) => { S.P.name = 'ANA'; S.owner = 'JANA'; S.P.sleep = false; });
  await c.jogo(({P}) => P.mainMenu()); await ate(c, '()=>__duo.PZ.REDE.ha'); await toca(c, 'Online'); await toca(c, 'Entrar no online'); await toca(c, 'Tenho 13 anos ou mais');
  for (const [velho, novo] of [['JANA', 'Clara 9'], ['ANA', 'nuvem']]) {
    await ate(c, `()=>document.querySelector('#nome').open&&document.querySelector('#nmi').value==='${velho}'&&document.querySelector('#nma').dataset.k==='dono'&&document.querySelector('#nmo').disabled`); await c.foto(`nome-${velho}`);
    await c.pg.fill('#nmi', velho === 'ANA' ? 'BETO' : 'JBETO'); await ate(c, "()=>document.querySelector('#nma').dataset.k==='dono'"); await c.pg.fill('#nmi', novo); await ate(c, "()=>document.querySelector('#nma').dataset.k==='livre'"); await c.pg.click('#nmo');
  }
  await ate(c, '()=>__duo.PZ.REDE.on()'); assert.deepEqual(await c.jogo(({S}) => [S.owner, S.P.name]), ['CLARA9', 'NUVEM']); assert.deepEqual(c.erros, []); await c.fechar(); await A.pg.waitForTimeout(300);
});
await caso('amizade pela tela', async () => {
  await ate(A, 'i=>{const p=__duo.PZ.REDE._.gente.get(i);return Math.hypot(p.px-23,p.py-24)<1.3}', idb); await A.jogo(({P}, i) => P.REDE.perfil(i), idb); await A.pg.waitForTimeout(80); await A.foto('online-perfil'); await toca(A, 'Pedir amizade');
  await ate(B, 'i=>__duo.PZ.REDE._.amigos.some(a=>a.id===i)', ida); await B.jogo(({P}, i) => P.REDE.perfil(i), ida); await toca(B, 'Aceitar amizade'); await ate(A, '()=>__duo.PZ.REDE._.amigos[0]?.ok');
});
await caso('visita: a campainha, a casa do outro e os dois se veem', async () => {
  await B.jogo(({P}, i) => P.REDE.perfil(i), ida); await toca(B, 'Tocar a campainha'); await ate(A, '()=>__duo.PZ.T.menu?.title==="Ding-dong!"'); await A.pg.waitForTimeout(80); await A.foto('online-campainha'); await toca(A, 'Deixar entrar'); await ate(B, '()=>__duo.PZ.T.scene?.room&&!__duo.PZ.T.scene.own');
  await ate(A, '()=>__duo.PZ.T.scene?.gs.some(g=>g.r.n==="BETO")'); assert.deepEqual(await B.jogo(({T}) => T.scene.KS), await A.jogo(({T}) => T.scene.KS));
  await A.jogo(({T}) => { T.scene.me.x -= 24; }); const x = await A.jogo(({T}) => Math.round(T.scene.me.x)); await ate(B, 'x=>Math.abs(__duo.PZ.T.scene.gs[0].x-x)<2', x); await B.foto('online-visita'); await A.jogo(({P}) => P.phrases()); await toca(A, 'Que fofo!'); await ate(B, '()=>__duo.PZ.T.scene.gs[0].sy==="Que fofo!"');
  await B.jogo(({P}) => P.key('C')); await toca(B, 'Ir embora'); await ate(A, '()=>!__duo.PZ.T.scene.gs.some(g=>g.r.j)'); await A.jogo(({T}) => { T.scene = null; }); assert.match(await B.jogo(({T}) => T.scene.lug), /^a\d+$/, 'sai no corredor da casa que visitou'); await B.jogo(({T}) => { T.scene = null; });
});
await caso('gostou da casa, convite aceito e conversa só entre maiores', async () => {
  await toca(B, 'Adorei!'); for (let k = 0; k < 20 && !(await banco.q("SELECT 1 FROM placar WHERE tipo = 'casa' AND conta = $1", [ida])).length; k++) await A.pg.waitForTimeout(100); assert.equal((await banco.q("SELECT pontos FROM placar WHERE tipo = 'casa' AND conta = $1", [ida])).length, 1);
  await A.jogo(({T}) => { T.shut(); T.scene = null; T.place(T.my, 14, 9); }); await A.pg.waitForTimeout(700); await A.jogo(({P}, i) => P.FEI.convida(i, () => {}), idb); await toca(A, 'Vamos pescar juntos?'); await ate(B, '()=>__duo.PZ.T.menu?.title==="ANA"'); await B.foto('feira-convite'); await toca(B, 'Tô indo!'); await ate(B, '()=>{const m=__duo.PZ.T.my;return !__duo.PZ.T.scene&&Math.abs(m.x-14)<4&&Math.abs(m.y-9)<4}');
  await B.jogo(({P, T}, i) => { T.shut(); P.REDE.perfil(i); }, ida); await toca(B, 'Escrever para ele'); await B.foto('feira-idade'); await toca(B, 'Tenho 18 anos ou mais'); await B.pg.waitForSelector('#ty', {state: 'visible'}); await B.pg.fill('#ty', 'oi'); await B.pg.press('#ty', 'Enter');
  assert.deepEqual((await banco.q('SELECT adulto FROM conta WHERE id = ANY($1) ORDER BY adulto', [[ida, idb]])).map(r => r.adulto), [false, true]); await B.jogo(({T}) => T.shut());
});
await caso('a feira: um vende, o outro compra, e a coisa muda de casa', async () => {
  for (const j of [A, B]) await j.jogo(({T, S}) => { T.shut(); T.scene = null; S.pts = 3000; S.pz.pan = {'Lambari': 4}; S.pz.fur.dado0 = 1; }); await ate(A, '()=>__duo.S.pz.cof.s===3000'); await ate(B, '()=>__duo.S.pz.cof.s===3000');
  await A.jogo(({P}) => P.FEI.menu()); await A.foto('feira-menu'); await toca(A, 'Vender'); await A.foto('feira-vender'); await toca(A, 'Dado gigante'); await A.pg.waitForTimeout(400); await A.foto('feira-preco'); await A.jogo(({P}) => P.key('A')); await ate(A, '()=>__duo.PZ.FEI&&!__duo.S.pz.fei.p'); assert.equal(await A.jogo(({S}) => S.pz.fur.dado0), undefined);
  const [n] = await banco.q("SELECT preco FROM negocio WHERE item = 'dado0'"); await B.jogo(({P}) => P.FEI.menu()); await toca(B, 'Ver o que tem'); await ate(B, '()=>__duo.PZ.T.menu?.title==="Feira dos jogadores"&&!!__duo.PZ.T.menu.tela'); await B.foto('feira-lista'); await toca(B, 'Dado gigante'); await B.pg.waitForTimeout(300); await B.foto('feira-oferta'); await toca(B, 'Comprar');
  await ate(B, '()=>__duo.S.pz.fur.dado0===2'); await ate(B, `()=>__duo.S.pts===${3000 - n.preco}`); await ate(A, `()=>__duo.S.pts===${3000 + n.preco - Math.floor(n.preco / 10)}`); await ate(B, '()=>true'); await B.pg.waitForTimeout(300); assert.equal((await banco.q("SELECT estado FROM negocio WHERE item = 'dado0'"))[0].estado, 'fim');
  // Pedido de ajuda: B pede peixe, A entrega da mochila.
  await B.jogo(({P, T}) => { T.shut(); P.FEI.menu(); }); await toca(B, 'Pedir ajuda'); await toca(B, 'Procuro uma coisa'); await toca(B, 'Lambari'); await toca(B, '3'); await B.foto('feira-pagar'); await B.jogo(({P}) => P.key('A')); await A.pg.waitForTimeout(900);
  await A.jogo(({P, T}) => { T.shut(); P.FEI.menu(); }); await toca(A, 'Ajudar alguém'); await ate(A, '()=>__duo.PZ.T.menu?.title==="Quem precisa de ajuda"'); await toca(A, 'Lambari'); await A.foto('feira-ajuda'); await toca(A, 'Ajudar'); await ate(A, '()=>__duo.S.pz.pan.Lambari===1&&!__duo.S.pz.fei.a'); await ate(B, '()=>__duo.S.pz.pan.Lambari===7');
});
await caso('peça rara em casa, campeões e tema da semana', async () => {
  await banco.q("INSERT INTO peca (item, num, achou, dono) VALUES ('dragaoj0', 1, $1, $1), ('raposa0', 17, $2, $1)", [ida, idb]); await A.jogo(({P}) => P.REDE.manda('vende', 9e8, 'raro', 9e8, 1)); await A.jogo(({P}) => P.FEI.R.raros([[1, 'dragaoj0', 1, 1, 'JANA', '25/12'], [2, 'raposa0', 17, 50, 'JBETO', '24/12']])); assert.deepEqual(await A.jogo(({S}) => [S.pz.fur.dragaoj0, S.pz.fur.raposa0]), [1, 1]);
  await A.jogo(({T, P}) => { T.shut(); P.FEI.menu(); }); await toca(A, 'Minhas peças raras'); await A.foto('feira-raras'); await A.jogo(({P}) => P.FEI.R.raros([])); assert.equal(await A.jogo(({S}) => S.pz.fur.dragaoj0), undefined, 'sem o servidor confirmar, não fica');
  await A.jogo(({P, T}) => { T.shut(); P.FEI.campeoes(); }); await ate(A, '()=>__duo.PZ.T.menu?.title==="Campeões do mês"'); await A.pg.waitForTimeout(400); await A.foto('feira-campeoes');
  await A.jogo(({P, T}) => { T.shut(); P.FEI.tema(); }); await toca(A, 'Inscrever a minha casa'); await ate(A, '()=>__duo.PZ.T.menu?.opts.some(o=>o[0]==="Atualizar a minha casa")'); await A.foto('feira-tema');
  await B.jogo(({P, T}) => { T.shut(); P.FEI.tema(); }); await toca(B, 'Ver as casas'); await toca(B, 'JANA'); await ate(B, '()=>__duo.PZ.T.scene?.room'); await B.pg.waitForTimeout(300); await B.foto('feira-vitrine'); await B.jogo(({P}) => P.key('C')); await toca(B, 'Ir embora'); await toca(B, 'Votar nela'); await ate(B, '()=>true'); await B.pg.waitForTimeout(300); assert.equal((await banco.q("SELECT 1 FROM voto WHERE chave LIKE 'tema:%' AND para = $1", [ida])).length, 1);
  await banco.q('DELETE FROM peca'); for (const j of [A, B]) await j.jogo(({T}) => { T.shut(); T.scene = null; });
});
await caso('o mesmo prédio para os dois: a porta, o corredor e o terraço', async () => {
  for (const j of [A, B]) await j.jogo(({S, P, T}, l) => { T.shut(); S.pz.lar = l; P.CASA.meus(); }, j === A ? {t: 'ap', n: 12, i: 5} : {t: 'ap', n: 12, i: 6});
  await ate(B, 'i=>__duo.PZ.PREDIO.porta(12,5).j?.id===i', ida); await ate(A, 'i=>__duo.PZ.PREDIO.porta(12,6).j?.id===i', idb);
  // A porta escolhida sem conexão já tinha dono: ganha outra, e o que pagou volta.
  await B.jogo(({S, P}) => { S.pts = 1000; P.LAR.flat(12, 4); }); await toca(B, 'Morar aqui'); await ate(B, '()=>__duo.S.pts===900'); await ate(A, 'i=>__duo.PZ.PREDIO.porta(12,4).j?.id===i', idb); await B.jogo(({T}) => T.shut());
  await B.jogo(({S}) => { S.pz.lar = {t: 'ap', n: 12, i: 5}; }); await ate(B, '()=>__duo.S.pz.lar.i===4'); assert.equal(await B.jogo(({S}) => S.pts), 900);
  // No corredor, os dois se veem andar e falar.
  await A.jogo(({P}) => P.PREDIO.hall(12)); await B.jogo(({P}) => P.PREDIO.hall(12, P.PREDIO.emFrente(4))); await ate(A, 'i=>__duo.PZ.REDE.dentro().some(p=>p.id===i)', idb); await ate(B, 'i=>__duo.PZ.REDE.dentro().some(p=>p.id===i)', ida); await A.jogo(({T, P}) => Object.assign(T.scene.me, P.PREDIO.emFrente(4), {x: P.PREDIO.emFrente(4).x + 24, y: 90}));
  await ate(B, 'i=>{const p=__duo.PZ.REDE.dentro().find(p=>p.id===i);return Math.abs(p.y-90)<2}', ida); await B.jogo(({P}) => P.phrases()); await toca(B, 'Que legal!'); await ate(A, 'i=>__duo.PZ.REDE.dentro().find(p=>p.id===i).sy==="Que legal!"', idb); await A.pg.waitForTimeout(200); await A.foto('predio-corredor');
  await A.jogo(({P}) => P.PREDIO.panel(12)); await toca(A, 'Procurar morador'); await A.pg.waitForTimeout(150); await A.pg.keyboard.type('jbeto'); await A.pg.keyboard.press('Enter'); await toca(A, 'Ir até lá'); await ate(A, '()=>__duo.PZ.T.scene?.lug==="a12"');
  // O terraço é de todos; quando o dono fecha, quem está lá desce.
  for (const j of [A, B]) await j.jogo(({P}) => P.TER.roof()); await ate(A, 'i=>__duo.PZ.REDE.dentro().some(p=>p.id===i)', idb); await A.pg.waitForTimeout(200); await A.foto('predio-terraco');
  await B.jogo(({T}) => { T.scene = null; T.place(T.my, 22, 24); }); await ate(A, '()=>__duo.PZ.REDE.dentro().length===0'); await A.jogo(({T}) => { T.scene = null; T.place(T.my, 23, 24); }); await ate(A, 'i=>__duo.PZ.REDE._.gente.has(i)', idb);
});
await caso('o dono da cobertura muda, abre o terraço e recebe visita no duplex', async () => {
  const c = await novo('REI', 'M', 'CHEFE'); await ate(c, '()=>__duo.PZ.REDE.dono&&__duo.S.pz.cobV===1'); await c.jogo(({P}) => P.LAR.oferta()); await c.pg.waitForTimeout(80); await c.foto('cobertura-sua'); await toca(c, 'Mudar para lá'); await toca(c, 'Ver a casa'); await ate(c, '()=>__duo.PZ.T.scene?.room'); assert.deepEqual(await c.jogo(({T}) => T.scene.KS), ['banho', 'estudio', 'escada', 'sala', 'fora']);
  await c.pg.waitForTimeout(200); await c.foto('cobertura-sala'); await c.jogo(({T}) => T.scene.troca()); assert.deepEqual(await c.jogo(({T}) => T.scene.KS), ['quarto2', 'banho2', 'escada2', 'quarto', 'fora2']); await c.pg.waitForTimeout(200); await c.foto('cobertura-em-cima');
  // O elevador particular sai no terraço; o dono fecha, e quem está lá desce.
  await c.jogo(({T, P}) => { T.scene.me.x += 44; T.scene.me.y = 70; P.key('A'); }); await ate(c, '()=>__duo.PZ.T.scene?.lug==="terraco"'); await B.jogo(({P}) => P.TER.roof()); await ate(c, 'i=>__duo.PZ.REDE.dentro().some(p=>p.id===i)', idb); await c.pg.waitForTimeout(200); await c.foto('cobertura-terraco');
  await c.jogo(({P}) => P.key('C')); await toca(c, 'Fechar o terraço'); await ate(B, '()=>__duo.PZ.T.scene?.lug==="saguao"'); assert.equal(await c.jogo(({T}) => T.scene.lug), 'terraco'); await B.jogo(({P}) => P.PREDIO.panel(0)); await B.pg.waitForTimeout(80); await B.foto('elevador'); await toca(B, 'Terraço'); await B.pg.waitForTimeout(300); assert.equal(await B.jogo(({T}) => T.scene.lug), 'saguao'); await c.jogo(({P}) => P.key('C')); await toca(c, 'Abrir o terraço');
  // Visita no duplex: os dois andares, com as mesmas peças, e um não vê o outro quando estão em andares diferentes.
  await banco.q('INSERT INTO amizade VALUES ($1, $2, true)', [idb, await id(c)]); for (const j of [c, B]) await j.jogo(({P, T}) => { T.shut(); T.scene = null; P.REDE.leave(); P.REDE.enter(); }); await ate(B, '()=>__duo.PZ.REDE._.amigos.some(a=>a.eu.j==="CHEFE"&&a.ok&&a.on)', null, 15000); await B.jogo(async ({P}, i) => P.REDE.perfil(i), await id(c)); await B.pg.waitForTimeout(80); await B.foto('cobertura-ficha'); await toca(B, 'Tocar a campainha'); await toca(c, 'Deixar entrar'); await ate(B, '()=>__duo.PZ.T.scene?.room&&!__duo.PZ.T.scene.own');
  assert.deepEqual(await B.jogo(({T}) => T.scene.KS), await c.jogo(({T}) => T.scene.KS)); await B.jogo(({T}) => T.scene.troca()); await ate(c, '()=>__duo.PZ.T.scene.gs.find(p=>p.r.j)?.an===1'); await B.pg.waitForTimeout(150); assert.deepEqual(c.erros, []); await B.jogo(({P}) => P.key('C')); await toca(B, 'Ir embora'); await ate(B, '()=>__duo.PZ.T.scene?.lug==="saguao"'); await B.jogo(({T}) => { T.scene = null; }); await c.fechar();
});
await caso('carta com presente', async () => {
  await A.jogo(({S}) => { S.pz.pan = {Tomate: 2}; }); await B.jogo(({S}) => { S.pz.pan = {}; }); await A.jogo(({P}, i) => P.REDE.perfil(i), idb); await toca(A, 'Mandar carta'); await toca(A, 'Obrigado pela visita!'); await toca(A, 'Tomate'); await ate(B, '()=>__duo.PZ.REDE._.cartas.length===1');
  await B.jogo(({P}) => P.REDE.menu()); await B.pg.waitForTimeout(80); await B.foto('online-menu'); await toca(B, 'Cartas'); await B.pg.waitForTimeout(80); await B.foto('online-carta'); await toca(B, 'Guardar'); assert.deepEqual(await B.jogo(({S}) => S.pz.pan), {Tomate: 1}); await ate(A, '()=>__duo.S.pz.pan.Tomate===1');
});
await caso('doar a casa e ela chegar mobiliada', async () => {
  const antes = await A.jogo(({S, P}) => { S.pz.casa = 1; S.pz.lar = {t: 'casa'}; P.CASA.meus(); return Object.values(S.pz.cs).reduce((n, c) => n + c.rm.length, 0); }); const tinha = await B.jogo(({S, P}) => { P.CASA.meus(); return Object.values(S.pz.fur).reduce((a, b) => a + b, 0); });
  await A.jogo(({P}, i) => P.REDE.perfil(i), idb); await toca(A, 'Doar a minha casa'); await toca(A, 'Doar de verdade'); await ate(A, '()=>__duo.PZ.T.menu?.title==="Casa doada!"'); assert.deepEqual(await A.jogo(({S}) => [S.pz.casa, S.pz.lar]), [0, null]); await A.jogo(({T}) => T.shut());
  await B.jogo(({T}) => T.shut()); await ate(B, '()=>__duo.PZ.REDE._.doa.length===1'); await B.jogo(({P}) => P.REDE.menu()); await toca(B, 'Uma casa de presente!'); await toca(B, 'Aceitar'); await ate(B, '()=>__duo.PZ.T.menu?.title==="Casa nova!"');
  const d = await B.jogo(({S}) => ({lar: S.pz.lar, casa: S.pz.casa, postos: Object.values(S.pz.cs).reduce((n, c) => n + c.rm.length, 0), fur: Object.values(S.pz.fur).reduce((a, b) => a + b, 0)})); assert.deepEqual(d.lar, {t: 'casa'}); assert.equal(d.postos, antes); assert.equal(d.fur, tinha + antes);
  await toca(B, 'Ver a casa'); await B.pg.waitForTimeout(300); await B.foto('online-casa'); await B.jogo(({T}) => { T.scene = null; }); await A.jogo(({S, P}) => { S.pz.lar = {t: 'ap', n: 2, i: 3}; P.CASA.meus(); });
});
await caso('a casa doada não se duplica se a conexão cai antes da resposta', async () => {
  const conta = async j => j.jogo(({S}) => Object.values(S.pz.fur).reduce((a, b) => a + b, 0)); await banco.q("UPDATE doacao SET criada = now() - interval '9 days', estado = 'fechada'");
  await A.jogo(({S, P}) => { S.pz.casa = 1; S.pz.lar = {t: 'casa'}; P.CASA.meus(); }); const tinha = await conta(A), postos = await A.jogo(({S}) => Object.values(S.pz.cs).reduce((n, c) => n + c.rm.length, 0));
  await A.jogo(({P}) => { P.REDE._.R.doou = () => {}; }); await A.jogo(({P}, i) => P.REDE.perfil(i), idb); await toca(A, 'Doar a minha casa'); await toca(A, 'Doar de verdade'); await ate(B, '()=>__duo.PZ.REDE._.doa.length===1'); assert.equal(await conta(A), tinha, 'a resposta se perdeu');
  await A.jogo(({P, T}) => { T.shut(); P.REDE.leave(); P.REDE.enter(); }); await ate(A, '()=>__duo.S.pz.lar===null'); assert.equal(await conta(A), tinha - postos); await B.jogo(({P}) => P.REDE.menu()); await toca(B, 'Uma casa de presente!'); await toca(B, 'Não, obrigado'); await ate(A, '()=>__duo.PZ.T.menu?.title==="A casa voltou!"'); assert.equal(await conta(A), tinha); await A.jogo(({T}) => T.shut()); await A.jogo(({S, P}) => { S.pz.lar = {t: 'ap', n: 2, i: 3}; P.CASA.meus(); });
});
await caso('uma venda com um acerto no ar não cria nem perde moeda', async () => {
  // O acerto 6 (-500) ainda voa quando chega a venda (+90) com o número 5; depois vem a resposta do 6.
  const r = await A.jogo(({P, S}) => { const R = P.REDE._.R, z = S.pz, antes = [S.pts, z.cof]; z.cof = {s: 3000, n: 5, p: {n: 6, d: -500}}; S.pts = 2500; R.cofre(3090, 5); const v = [S.pts, z.cof.p?.n]; R.cofre(2590, 6); v.push(S.pts, z.cof.p, z.cof.s); [S.pts, z.cof] = antes; return v; });
  assert.deepEqual(r, [2590, 6, 2590, null, 2590]);
});
await caso('casamento entre os dois', async () => {
  await B.pg.waitForTimeout(2300); await B.jogo(({P}, i) => P.REDE.perfil(i), ida); await toca(B, 'Pedir em casamento'); await toca(B, 'Fazer o pedido'); await toca(A, 'Sim, casar'); await ate(A, '()=>!!__duo.S.fam'); await ate(B, '()=>!!__duo.S.fam'); await A.pg.waitForTimeout(5000); await A.foto('online-casamento');
  assert.equal(await A.jogo(({S}) => S.par[0].mn), 'BETO'); assert.equal(await B.jogo(({S}) => S.par[0].mn), 'ANA'); await A.pg.waitForTimeout(6500); for (const j of [A, B]) { await j.pg.keyboard.press('a'); await j.pg.waitForTimeout(300); await j.jogo(({T}) => T.shut()); }
});
await caso('a conexão cai e volta sozinha', async () => { await B.pg.evaluate(() => { window.__w = WebSocket; }); await banco.q('SELECT 1'); await A.jogo(({P}) => P.REDE._.manda('nada')); await B.pg.context().setOffline(true); await B.jogo(({P}) => P.REDE.leave()); await B.jogo(({P}) => P.REDE.enter()); await B.pg.waitForTimeout(500); await B.pg.context().setOffline(false); await B.jogo(({P}) => P.REDE.liga()); await ate(B, '()=>__duo.PZ.REDE.on()', null, 30000); B.erros.length = 0; });
await caso('o código traz o bichinho para outro aparelho, e apagar apaga', async () => {
  await A.jogo(({P}) => P.REDE.menu()); await toca(A, 'Minha conta'); await toca(A, 'Ver o código'); await ate(A, '()=>__duo.PZ.T.menu?.title==="Código de recuperação"'); const cod = await A.jogo(({T}) => T.menu.cod); assert.match(cod, /^(\w{4}-){3}\w{4}$/); await A.foto('online-codigo'); await A.pg.waitForTimeout(500);
  const c = await abrir(nav, s.url); await c.cidade(); await c.jogo(({P}) => P.mainMenu()); await ate(c, '()=>__duo.PZ.REDE.ha'); await toca(c, 'Online'); await toca(c, 'Já tenho um código'); await c.pg.fill('#ty', cod.toLowerCase()); await c.foto('online-digitar'); await c.pg.press('#ty', 'Enter'); await ate(c, '()=>__duo.PZ.T.menu?.title==="Conta recuperada!"'); await toca(c, 'Ficar com o daqui'); await toca(c, 'Não'); await toca(c, 'Decidir depois'); await c.pg.waitForTimeout(2500); assert.match((await banco.q('SELECT jogo FROM conta WHERE id = $1', [ida]))[0].jogo, /"name":"ANA"/, 'decidir depois não apaga o guardado'); await c.jogo(({P}) => P.REDE.menu()); await toca(c, 'Minha conta'); await toca(c, 'Já tenho um código'); await c.pg.fill('#ty', cod); await c.pg.press('#ty', 'Enter'); await toca(c, 'Trazer o guardado');
  await ate(c, '()=>__duo.S.P.name==="ANA"&&__duo.ui.mode==="main"'); await ate(A, '()=>!__duo.PZ.REDE.on()'); await c.pg.click('#out'); await ate(c, '()=>__duo.PZ.REDE.on()'); await ate(c, '()=>__duo.PZ.REDE._.amigos[0]?.ok');
  await c.jogo(({P, T}) => { T.shut(); P.REDE.menu(); }); await toca(c, 'Minha conta'); await toca(c, 'Apagar minha conta'); await toca(c, 'Apagar'); await ate(c, '()=>!__duo.PZ.REDE._.conta'); assert.equal((await banco.q('SELECT 1 FROM conta WHERE id = $1', [ida])).length, 0); assert.equal(await c.jogo(({S}) => S.P.name), 'ANA', 'o bichinho fica'); assert.deepEqual(c.erros, []); await c.fechar();
});
await caso('opinião e página de privacidade nos 8 idiomas', async () => {
  await B.jogo(({P, T}) => { T.shut(); P.REDE.opina(); }); await B.pg.fill('#ty', 'Gostei do gato'); await B.pg.press('#ty', 'Enter'); await B.pg.waitForTimeout(400); assert.equal((await banco.q('SELECT texto FROM opiniao'))[0].texto, 'Gostei do gato');
  const pg = await B.pg.context().newPage(), er = []; pg.on('pageerror', e => er.push(e.message)); pg.on('console', m => m.type() === 'error' && er.push(m.text())); await pg.goto(s.url + '/privacidade.html'); for (const l of ['en', 'es', 'fr', 'de', 'it', 'nl', 'pl', 'pt']) { await pg.selectOption('#lang', l); assert.equal(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, l); if (l !== 'pt') assert.ok(!(await pg.textContent('main')).includes('bichinho'), l); }
  await pg.fill('#cod', 'AAAA-AAAA-AAAA-AAAA'); await pg.click('#apaga button'); await pg.click('#apaga button'); await pg.waitForFunction(() => document.querySelector('#fim').textContent.startsWith('Esse código')); assert.deepEqual(er.filter(e => !/404/.test(e)), []); if (process.env.CAPTURAS) await pg.screenshot({path: `${process.env.CAPTURAS}/privacidade.png`});
});
await caso('o jogo que volta do backup não entra sozinho nem passa por cima do servidor', async () => {
  const c = await abrir(nav, s.url); await c.cidade(); await c.jogo(({S}) => { S.pts = 1000; S.pz.net = 1; S.owner = 'JCOPIA'; S.P.name = 'COPIA'; }); await c.jogo(({P}) => P.REDE.liga()); await ate(c, '()=>__duo.PZ.REDE.on()'); const quem = await id(c); await c.jogo(({P}) => P.REDE.leave()); await c.pg.waitForTimeout(300); await banco.q("UPDATE conta SET jogo = '{\"novo\":1}' WHERE id = $1", [quem]); const antes = (await banco.q('SELECT count(*)::int AS n FROM conta'))[0].n;
  // Como o Copia.kt faz: sem a chave da conta e com a marca.
  await c.jogo(({D}) => D.S.pz.net = 1); await c.pg.evaluate(() => { dispatchEvent(new Event('pagehide')); localStorage.removeItem('mopalu-conta'); localStorage.setItem('mopalu-backup', '1'); }); await c.pg.addInitScript(() => {}); await c.pg.reload(); await c.pg.waitForFunction(() => window.__duo); await c.pg.click('#out'); await ate(c, '()=>__duo.PZ.REDE.ha'); await c.pg.waitForTimeout(1500);
  assert.equal(await c.jogo(({P, S}) => P.REDE.on() || !!S.pz.net), false); assert.equal((await banco.q('SELECT jogo FROM conta WHERE id = $1', [quem]))[0].jogo, '{"novo":1}'); assert.equal((await banco.q('SELECT count(*)::int AS n FROM conta'))[0].n, antes); await c.fechar();
});
await caso('o endereço de dentro do aplicativo fala com o servidor', async () => {
  const ctx = await nav.newContext({viewport: {width: 412, height: 870}}), pg = await ctx.newPage(), raiz = path.join(import.meta.dirname, '../jogo'), tipo = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2'};
  await ctx.route('https://appassets.androidplatform.net/jogo/**', r => { const f = path.join(raiz, new URL(r.request().url()).pathname.slice(6)); return r.fulfill({body: fs.readFileSync(f), contentType: tipo[path.extname(f)] ?? 'text/plain'}); });
  await pg.addInitScript(u => { window.MOPALU_SERVIDOR = u; }, s.url); await pg.goto('https://appassets.androidplatform.net/jogo/index.html#lab'); await pg.waitForFunction(() => window.__duo); const j = {pg};
  await pg.evaluate(() => { MopaluLang.set('pt'); [...document.querySelectorAll('#cast button')].find(b => b.textContent === 'Astro').click(); __duo.S.t = Date.UTC(2026, 11, 22, 14); /* de noite ele não sai de casa */ __duo.S.P.name = 'APP'; __duo.S.owner = 'JAPP'; __duo.S.pz && (__duo.S.pz.net = 1); }); await pg.click('#out'); await pg.waitForFunction(() => __duo.ui.mode === 'praca' && __duo.S.pz); await pg.evaluate(() => { __duo.PZ.T.shut(); __duo.S.pz.net = 1; }); await ate(j, '()=>{__duo.PZ.REDE.liga();return __duo.PZ.REDE.on()}');
  await ate(B, '()=>[...__duo.PZ.REDE._.gente.values()].some(p=>p.eu.n==="APP")'); await ctx.close();
});
for (const j of [A, B]) if (j && j.erros.filter(e => !/WebSocket|ERR_INTERNET|Failed to load/.test(e)).length) { console.error('erros na página:', j.erros); process.exitCode = 1; }
await nav.close(); await s.parar(); await banco.apagar(); process.exit(process.exitCode ?? 0);
