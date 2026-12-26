-- O mistério do mês e as lendas que dão sorte (docs/fluxo/feira.md).
CREATE TABLE misterio (mes date PRIMARY KEY, x int NOT NULL, y int NOT NULL, conta text REFERENCES conta ON DELETE SET NULL, item text, achado timestamptz);
-- As cavadas de cada um: cinco por dia, e se já achou.
CREATE TABLE cavada (mes date NOT NULL, conta text NOT NULL REFERENCES conta ON DELETE CASCADE, dia date NOT NULL, n int NOT NULL, achou boolean NOT NULL DEFAULT false, PRIMARY KEY (mes, conta));
-- O que só vale uma vez por conta, como a sorte de cada lenda resolvida; tirada é o dia em que a sorte saiu.
CREATE TABLE feito (conta text NOT NULL REFERENCES conta ON DELETE CASCADE, chave text NOT NULL, em timestamptz NOT NULL DEFAULT now(), tirada date, PRIMARY KEY (conta, chave));
