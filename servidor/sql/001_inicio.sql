-- O banco do Bipo Duo. Nenhum nome de pessoa, e-mail, telefone ou endereço de rede entra aqui (jogo/privacidade.html).
CREATE TABLE conta (
  id           text PRIMARY KEY,                 -- público, sorteado
  chave        bytea NOT NULL,                   -- só o resumo (sha256) da chave que fica no aparelho
  codigo       bytea UNIQUE,                     -- só o resumo do código de recuperação
  criada       timestamptz NOT NULL DEFAULT now(),
  vista        timestamptz NOT NULL DEFAULT now(),
  eu           jsonb,                            -- o bichinho como os outros veem: nome, forma, roupa
  jogo         text,                             -- a cópia do jogo salvo
  jogo_em      timestamptz,
  silencio_ate timestamptz
);
CREATE INDEX conta_vista ON conta (vista);
CREATE TABLE amizade (
  de     text NOT NULL REFERENCES conta ON DELETE CASCADE,   -- quem pediu
  para   text NOT NULL REFERENCES conta ON DELETE CASCADE,
  aceita boolean NOT NULL DEFAULT false,
  criada timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (de, para), CHECK (de <> para)
);
CREATE INDEX amizade_para ON amizade (para);
CREATE UNIQUE INDEX amizade_par ON amizade (least(de, para), greatest(de, para));
CREATE TABLE bloqueio (
  de   text NOT NULL REFERENCES conta ON DELETE CASCADE,
  para text NOT NULL REFERENCES conta ON DELETE CASCADE,
  PRIMARY KEY (de, para)
);
CREATE INDEX bloqueio_para ON bloqueio (para);
CREATE TABLE denuncia (
  id     bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  de     text REFERENCES conta ON DELETE SET NULL,
  contra text NOT NULL REFERENCES conta ON DELETE CASCADE,
  motivo text NOT NULL,
  falas  jsonb NOT NULL DEFAULT '[]',             -- as últimas falas de quem foi denunciado
  criada timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX denuncia_contra ON denuncia (contra, criada);
CREATE TABLE carta (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  de       text NOT NULL REFERENCES conta ON DELETE CASCADE,
  para     text NOT NULL REFERENCES conta ON DELETE CASCADE,
  frase    int NOT NULL,                          -- o número da frase pronta; o texto é traduzido em cada aparelho
  presente text,                                  -- o código de um item da mochila
  criada   timestamptz NOT NULL DEFAULT now(),
  lida     timestamptz
);
CREATE INDEX carta_para ON carta (para) WHERE lida IS NULL;
CREATE INDEX carta_de ON carta (de, criada);
CREATE TABLE doacao (
  id     bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  de     text NOT NULL REFERENCES conta ON DELETE CASCADE,
  para   text REFERENCES conta ON DELETE SET NULL,   -- quem ia receber apagou a conta: a casa volta
  casa   jsonb NOT NULL,
  estado text NOT NULL DEFAULT 'espera' CHECK (estado IN ('espera', 'aceita', 'volta', 'fechada')),
  criada timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX doacao_viva ON doacao (para, de) WHERE estado <> 'fechada';
-- Sem conta e sem identificador nenhum:
CREATE TABLE opiniao (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, texto text NOT NULL, versao text, idioma text, criada timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE falha (
  resumo text PRIMARY KEY, texto text NOT NULL, versao text, vezes int NOT NULL DEFAULT 1,
  primeira timestamptz NOT NULL DEFAULT now(), ultima timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE uso (dia date NOT NULL, evento text NOT NULL, vezes int NOT NULL DEFAULT 0, PRIMARY KEY (dia, evento));
