-- O que ainda pode entrar enche aos poucos: com número inteiro, quem acertava a cada poucos segundos perdia ou ganhava no arredondamento.
ALTER TABLE cofre ALTER COLUMN folga TYPE double precision;
