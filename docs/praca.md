# Cuidar da cidade

Para o Jean: as consultas de quem cuida do online. No Dokploy, abra o banco `mopalu-banco` › **Open Terminal**.

Primeiro, entrar no banco:

```
psql -U mopalu -d mopalu
```

As denúncias dos últimos 7 dias, das contas mais denunciadas para as menos:

```
SELECT contra, count(DISTINCT de) AS pessoas, string_agg(DISTINCT motivo, ', ') AS motivos, max(criada) AS ultima, (array_agg(falas ORDER BY criada DESC))[1] AS falas FROM denuncia WHERE criada > now() - interval '7 days' GROUP BY contra ORDER BY pessoas DESC LIMIT 20;
```

Calar uma conta por 30 dias (troque `CONTA` pelo código da coluna `contra`):

```
UPDATE conta SET silencio_ate = now() + interval '30 days' WHERE id = 'CONTA';
```

Vale na próxima vez que a pessoa entrar. Devolver a fala:

```
UPDATE conta SET silencio_ate = NULL WHERE id = 'CONTA';
```

Apagar uma conta de vez, com tudo o que é dela (não tem volta):

```
DELETE FROM conta WHERE id = 'CONTA';
```

Quem mora no prédio, do alto para baixo, e a última vez que entrou:

```
SELECT p.andar, p.porta + 1 AS porta, c.eu->>'j' AS jogador, c.vista::date AS entrou FROM porta p JOIN conta c ON c.id = p.conta ORDER BY p.andar DESC, p.porta;
```

As opiniões mais novas:

```
SELECT criada::date AS dia, idioma, texto FROM opiniao ORDER BY id DESC LIMIT 30;
```

As falhas que mais acontecem:

```
SELECT vezes, versao, ultima::date AS ultima, left(texto, 200) AS texto FROM falha ORDER BY vezes DESC LIMIT 20;
```

O uso por dia:

```
SELECT dia, evento, vezes FROM uso WHERE dia > current_date - 14 ORDER BY dia DESC, vezes DESC;
```
