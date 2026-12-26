-- A feira dos jogadores, os pedidos de ajuda, as peças raras, os campeões do mês e o tema da semana (docs/fluxo/feira.md).
-- A peça rara existe aqui, e não no aparelho: por isso não se copia. Quem achou primeiro fica escrito nela para sempre.
CREATE TABLE peca (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  item  text NOT NULL,
  num   int NOT NULL,                              -- a número 17 de 50
  achou text REFERENCES conta ON DELETE SET NULL,
  dono  text REFERENCES conta ON DELETE SET NULL,  -- sem dono: volta a poder ser achada
  em    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (item, num)
);
CREATE INDEX peca_dono ON peca (dono);
-- Quantas vezes a sorte já foi tentada hoje.
CREATE TABLE sorte (conta text PRIMARY KEY REFERENCES conta ON DELETE CASCADE, dia date NOT NULL, n int NOT NULL);
-- Uma banca (vende) ou um pedido (pede). O que está à venda e o pagamento do pedido ficam guardados aqui até alguém fechar negócio.
CREATE TABLE negocio (
  id     bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conta  text NOT NULL REFERENCES conta ON DELETE CASCADE,
  num    int NOT NULL,                             -- o número que o aparelho deu: repetido não abre duas vezes
  lado   text NOT NULL CHECK (lado IN ('vende', 'pede')),
  tipo   text NOT NULL,                            -- vende: movel, item, raro; pede: busca, limpa, rega
  item   text,
  peca   bigint REFERENCES peca ON DELETE CASCADE,
  qtd    int NOT NULL DEFAULT 1 CHECK (qtd > 0),
  preco  int NOT NULL CHECK (preco > 0),
  estado text NOT NULL DEFAULT 'aberto' CHECK (estado IN ('aberto', 'feito', 'volta', 'fim')),
  outro  text REFERENCES conta ON DELETE SET NULL, -- quem comprou ou ajudou
  pego   timestamptz,                              -- o ajudante reservou até daqui a dez minutos
  avisou boolean NOT NULL DEFAULT false,
  em     timestamptz NOT NULL DEFAULT now(),
  ate    timestamptz NOT NULL,
  feito  timestamptz,
  UNIQUE (conta, num)
);
CREATE INDEX negocio_aberto ON negocio (lado, em DESC) WHERE estado = 'aberto';
CREATE INDEX negocio_item ON negocio (item, feito DESC) WHERE estado IN ('feito', 'fim');
CREATE INDEX negocio_outro ON negocio (outro) WHERE estado = 'feito';
-- Os cinco campeonatos do mês: começam do zero no dia 1º.
CREATE TABLE placar (
  mes    date NOT NULL,
  tipo   text NOT NULL,
  conta  text NOT NULL REFERENCES conta ON DELETE CASCADE,
  pontos int NOT NULL DEFAULT 0,
  dia    date NOT NULL,                            -- o teto é por dia
  hoje   int NOT NULL DEFAULT 0,
  em     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (mes, tipo, conta)
);
CREATE INDEX placar_ordem ON placar (mes, tipo, pontos DESC, em);
-- A casa inscrita no tema da semana, como estava na hora.
CREATE TABLE tema (semana int NOT NULL, conta text NOT NULL REFERENCES conta ON DELETE CASCADE, casa jsonb NOT NULL, pago boolean NOT NULL DEFAULT false, em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (semana, conta));
-- Um voto por pessoa: "casa:2026-12" ou "tema:2960".
CREATE TABLE voto (chave text NOT NULL, de text NOT NULL REFERENCES conta ON DELETE CASCADE, para text NOT NULL REFERENCES conta ON DELETE CASCADE, em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (chave, de, para));
CREATE INDEX voto_para ON voto (chave, para);
-- Escrever com as próprias palavras é só entre amigos com 18 anos ou mais, os dois.
ALTER TABLE conta ADD COLUMN adulto boolean NOT NULL DEFAULT false;
