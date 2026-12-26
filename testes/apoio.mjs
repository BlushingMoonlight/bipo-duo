// O que os testes têm em comum: o servidor de verdade numa porta livre e a página aberta no Chromium, com #lab (que dá acesso ao
// jogo por dentro). NAVEGADOR=<caminho> usa outro Chromium; CAPTURAS=<pasta> grava uma foto por caso.
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
export async function ligar(env = {}) {
  const filho = spawn(process.execPath, [path.join(import.meta.dirname, '../servidor/servidor.mjs')], {env: {...process.env, DATABASE_URL: '', PORT: '0', ...env}, stdio: ['ignore', 'pipe', 'inherit']});
  let saida = '';
  const porta = await new Promise((ok, erro) => {
    filho.stdout.on('data', d => { saida += d; const m = saida.match(/porta (\d+)/); if (m && (!env.DATABASE_URL || saida.includes('online ligada'))) ok(m[1]); });
    filho.on('exit', c => erro(new Error(`o servidor saiu com ${c}`)));
  });
  return {url: `http://127.0.0.1:${porta}`, filho, parar: () => new Promise(ok => { filho.on('exit', ok); filho.kill('SIGTERM'); })};
}
/** Um banco vazio só para o teste, dentro do Postgres de BANCO_TESTE. */
export async function bancoVazio() {
  const base = process.env.BANCO_TESTE; if (!base) return null;
  const pg = (await import('pg')).default, nome = `teste_${process.pid}_${Date.now()}`, c = new pg.Client({connectionString: base});
  await c.connect(); await c.query(`CREATE DATABASE ${nome}`);
  const u = new URL(base); u.pathname = `/${nome}`;
  const b = new pg.Client({connectionString: u.href}); await b.connect();
  const q = async (s, v) => (await b.query(s, v)).rows;
  return {url: u.href, q, tx: async f => { await b.query('BEGIN'); try { const r = await f(q); await b.query('COMMIT'); return r; } catch (e) { await b.query('ROLLBACK'); throw e; } }, apagar: async () => { await b.end(); await c.query(`DROP DATABASE ${nome} WITH (FORCE)`); await c.end(); }};
}
export async function navegador(tresD) {
  const {chromium} = await import('playwright');
  return chromium.launch({executablePath: process.env.NAVEGADOR || undefined, args: tresD ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--disable-gpu', '--disable-3d-apis', '--disable-features=LocalNetworkAccessChecks,PrivateNetworkAccessChecks']});
}
export async function abrir(nav, url, {lingua = 'pt', lab = true, tresD = false, dono = false} = {}) {
  const ctx = await nav.newContext({viewport: {width: 412, height: 870}, locale: 'pt-BR'}), pg = await ctx.newPage(), erros = [];
  pg.on('pageerror', e => erros.push(e.message));
  pg.on('console', m => { if (m.type() === 'error' && (tresD || !/WebGL/i.test(m.text()))) erros.push(m.text()); });
  pg.on('request', r => { if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url())) erros.push(`pediu algo de fora: ${r.url()}`); });
  if (dono) await pg.addInitScript(() => { window.MOPALU_DONO = true; });
  await pg.goto(url + (lab ? '/#lab' : '/'));
  await pg.waitForFunction(l => (l ? window.__duo : document.querySelector('#cast button')), lab);
  await pg.evaluate(l => MopaluLang.set(l), lingua);
  // Um adulto pronto, às 14 h, sem chuva: o ponto de partida de quase todo caso.
  const jogo = (f, a) => pg.evaluate(`(()=>{const D=__duo,P=D.PZ,T=P.T,S=D.S;return (${f})({D,P,T,S},${JSON.stringify(a ?? null)})})()`);
  const cidade = async () => {
    await pg.evaluate(() => [...document.querySelectorAll('#cast button')].find(b => b.textContent === 'Astro').click());
    await jogo(({D, P, S}) => { S.pts = 3000; S.t = Date.UTC(2026, 11, 22, 14); P.lab.h = 14; P.lab.rain = false; P.lab.sea = 0; D.bulk(false); });
    await pg.click('#out');
    await pg.waitForFunction(() => __duo.ui.mode === 'praca');
    await jogo(({T, S}) => { T.shut(); S.pz.wel = 1; S.pz.paisP = 1; S.pz.psH = 1; S.pz.lar = {t: 'ap', n: 2, i: 3}; });
  };
  const foto = async nome => { if (process.env.CAPTURAS) { fs.mkdirSync(process.env.CAPTURAS, {recursive: true}); await pg.screenshot({path: path.join(process.env.CAPTURAS, `${nome}.png`)}); } };
  return {pg, erros, jogo, cidade, foto, fechar: () => ctx.close()};
}
