-- As casas de aluguel (docs/fluxo/ilhas.md): poucas de cada tipo, com fila. Quem divide paga a sua parte e mora junto.
CREATE TABLE aluguel (
  id     bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tipo   text NOT NULL,
  dias   int NOT NULL,
  inicio int NOT NULL,                             -- o dia, contado de 1970, no horário de Brasília
  fim    int NOT NULL
);
CREATE INDEX aluguel_tipo ON aluguel (tipo, fim);
CREATE TABLE hospede (aluguel bigint NOT NULL REFERENCES aluguel ON DELETE CASCADE, conta text NOT NULL REFERENCES conta ON DELETE CASCADE, ordem int NOT NULL, pagou int NOT NULL, festa boolean NOT NULL DEFAULT false, PRIMARY KEY (aluguel, conta));
CREATE INDEX hospede_conta ON hospede (conta);
CREATE TABLE fila (tipo text NOT NULL, conta text NOT NULL REFERENCES conta ON DELETE CASCADE, em timestamptz NOT NULL DEFAULT now(), chamado timestamptz, PRIMARY KEY (tipo, conta));
