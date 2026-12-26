// As moedas no servidor: o aparelho manda a diferença, e o saldo daqui é o que vale. O que entra tem um teto por dia, folgado para quem
// joga e baixo para quem mexe no próprio jogo; o dono do jogo não tem teto. Tudo com número, para um acerto repetido não valer duas vezes.
export const TETO = {saldo: 99_999, inicio: 10_000, dia: 3000, folga: 30_000};
const inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

export function criarCofre({q, semTeto}) {
  const le = async id => (await q('SELECT saldo, num, least($2, folga + $3 * extract(epoch FROM now() - em) / 86400) AS folga FROM cofre WHERE conta = $1', [id, TETO.folga, TETO.dia]))[0];
  const conta = c => ['cofre', c ? c.saldo : null, c ? c.num : 0];
  return {
    /** Ao entrar: o saldo e o número do último acerto; null é quem ainda não tem cofre. */
    async chega(p) { p.manda(conta(await le(p.id))); },
    async acerta(p, delta, num) {
      if (!inteiro(delta, -1_000_000, 1_000_000) || !inteiro(num, 1, 2 ** 31 - 1) || !p.banco.usa()) return;     // sem resposta, o aparelho manda de novo, com o mesmo número
      const livre = semTeto(p.id); let c = await le(p.id);
      if (!c) {
        const s = Math.max(0, Math.min(delta, livre ? TETO.saldo : TETO.inicio));
        await q('INSERT INTO cofre (conta, saldo, folga, num) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING', [p.id, s, TETO.dia, num]);
      } else if (num > c.num) {
        const d = delta > 0 && !livre ? Math.min(delta, Math.floor(c.folga)) : delta;
        await q('UPDATE cofre SET saldo = greatest(0, least($2, saldo + $3)), folga = $4, num = $5, em = now() WHERE conta = $1 AND num < $5', [p.id, TETO.saldo, d, Math.max(0, c.folga - Math.max(0, d)), num]);
      }
      p.manda(conta(await le(p.id)));
    },
    /** O servidor paga ou cobra. Devolve false se não há saldo. `f` é o q de uma transação, quando há. */
    async muda(id, delta, motivo, f = q) {
      const l = await f('UPDATE cofre SET saldo = least($3, saldo + $2) WHERE conta = $1 AND saldo + $2 >= 0 RETURNING saldo', [id, delta, TETO.saldo]);
      if (!l.length) return false;
      await f('INSERT INTO extrato (conta, delta, motivo) VALUES ($1, $2, $3)', [id, delta, motivo]); return true;
    },
    async mostra(p) { if (p) p.manda(conta(await le(p.id))); },
    limpa: () => q("DELETE FROM extrato WHERE em < now() - interval '60 days'")
  };
}
