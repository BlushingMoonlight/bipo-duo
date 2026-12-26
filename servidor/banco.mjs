// O banco: a ligação e as migrações de servidor/sql, em ordem, uma vez cada, com trava para dois servidores não rodarem juntas.
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

export async function abrirBanco(url) {
  const pool = new pg.Pool({connectionString: url, max: 8, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5000, statement_timeout: 8000});
  pool.on('error', e => console.error('banco:', e.message));
  const c = await pool.connect();
  try {
    await c.query('SELECT pg_advisory_lock(72001)');
    await c.query('CREATE TABLE IF NOT EXISTS migracao (nome text PRIMARY KEY, em timestamptz NOT NULL DEFAULT now())');
    const feitas = new Set((await c.query('SELECT nome FROM migracao')).rows.map(r => r.nome));
    const pasta = path.join(import.meta.dirname, 'sql');
    for (const nome of fs.readdirSync(pasta).filter(f => f.endsWith('.sql')).sort()) {
      if (feitas.has(nome)) continue;
      await c.query('BEGIN');
      try { await c.query(fs.readFileSync(path.join(pasta, nome), 'utf8')); await c.query('INSERT INTO migracao (nome) VALUES ($1)', [nome]); await c.query('COMMIT'); }
      catch (e) { await c.query('ROLLBACK'); throw new Error(`migração ${nome}: ${e.message}`); }
      console.log(`Migração ${nome} feita.`);
    }
  } finally { await c.query('SELECT pg_advisory_unlock(72001)').catch(() => {}); c.release(); }
  return {q: async (sql, v) => (await pool.query(sql, v)).rows,
    /** Tudo ou nada: `f` recebe o q da transação. O que ela joga desfaz tudo. */
    async tx(f) { const t = await pool.connect(); try { await t.query('BEGIN'); const r = await f(async (sql, v) => (await t.query(sql, v)).rows); await t.query('COMMIT'); return r; } catch (e) { await t.query('ROLLBACK').catch(() => {}); throw e; } finally { t.release(); } },
    fim: () => pool.end()};
}
