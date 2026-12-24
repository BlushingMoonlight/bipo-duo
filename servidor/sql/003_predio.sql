-- O prédio: uma porta por conta, e uma conta por porta. Quem fica 60 dias sem entrar solta a porta (online.mjs, na faxina).
CREATE TABLE porta (
  conta text PRIMARY KEY REFERENCES conta ON DELETE CASCADE,
  andar int NOT NULL CHECK (andar > 0),
  porta int NOT NULL CHECK (porta BETWEEN 0 AND 7),
  desde timestamptz NOT NULL DEFAULT now(),
  UNIQUE (andar, porta)
);
-- A cobertura tem um dono só: a primeira conta que entrou com o nome da variável DONO.
CREATE TABLE cobertura (
  uma    boolean PRIMARY KEY DEFAULT true CHECK (uma),
  conta  text NOT NULL REFERENCES conta ON DELETE CASCADE,
  nome   text NOT NULL,
  aberto boolean NOT NULL DEFAULT true          -- o terraço
);
