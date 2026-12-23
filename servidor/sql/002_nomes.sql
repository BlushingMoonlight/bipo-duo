-- O nome do jogador ('j') e o do bichinho ('p') têm um dono só. Trocar de nome ou apagar a conta solta o antigo.
CREATE TABLE nome (
  tipo  char(1) NOT NULL CHECK (tipo IN ('j', 'p')),
  nome  text NOT NULL,
  conta text NOT NULL REFERENCES conta ON DELETE CASCADE,
  PRIMARY KEY (tipo, nome),
  UNIQUE (conta, tipo)
);
