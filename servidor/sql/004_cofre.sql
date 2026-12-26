-- As moedas de quem joga online (docs/fluxo/economia.md). O aparelho conta o que ganhou e gastou; o saldo que vale é este.
CREATE TABLE cofre (
  conta text PRIMARY KEY REFERENCES conta ON DELETE CASCADE,
  saldo int NOT NULL DEFAULT 0 CHECK (saldo >= 0),
  folga int NOT NULL,                              -- quanto ainda pode entrar; enche um pouco por dia
  num   int NOT NULL DEFAULT 0,                    -- o último acerto recebido: repetido não conta duas vezes
  em    timestamptz NOT NULL DEFAULT now()
);
-- Toda moeda que muda de mão ou que o servidor paga, para poder conferir depois.
CREATE TABLE extrato (
  id     bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conta  text NOT NULL REFERENCES conta ON DELETE CASCADE,
  delta  int NOT NULL,
  motivo text NOT NULL,
  em     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX extrato_conta ON extrato (conta, em);
