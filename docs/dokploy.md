# Pôr no ar pelo Dokploy

Para o Jean, uma vez só. Depois disso, todo Merge na `main` entra no ar sozinho. O endereço gerado não vai para nenhum arquivo daqui.

1. **Create Project**, com o nome `mopalu`.
2. Dentro dele, **Create Service › Application**, também com o nome `mopalu`.
3. Em **General › Provider**, escolha **GitHub** e preencha: Repository `mopalu`, Branch `main`, Build Path `/`. Confira se o
   **Autodeploy** está ligado e toque em **Save**. Se o repositório não aparecer na lista, libere-o no aplicativo do Dokploy no
   GitHub (Settings › Applications › Configure › Repository access).
4. Em **Build Type**, escolha **Dockerfile**, com o Docker File `Dockerfile`, e toque em **Save**.
5. Em **Advanced › Resources**, só os números, sem unidade (o Dokploy não entende `256m` nem `0.5`):

   | Campo | Valor | O que é |
   | --- | --- | --- |
   | Memory Limit | `268435456` | 256 MB |
   | Memory Reservation | `67108864` | 64 MB |
   | CPU Limit | `500000000` | meio processador |

6. Volte ao projeto e toque em **Create Service › Database › PostgreSQL**. Nome `mopalu-banco`, banco `mopalu`, usuário `mopalu`, e a senha que o
   Dokploy sugere. Toque em **Deploy**. Não ligue porta externa (External Port): o banco fica só dentro do projeto.
7. Na página do banco, copie a **Internal Connection URL**.
8. No serviço do jogo, em **Environment**, escreva as duas linhas abaixo e salve. A primeira é segredo: não vai para nenhum
   arquivo, conversa ou Issue. A segunda é o seu nome de jogador no Mopalu, e dá a cobertura do prédio a você.

   ```
   DATABASE_URL=<cole aqui a Internal Connection URL>
   DONO=<o seu nome de jogador>
   ```

9. Em **General**, toque em **Deploy**. Espere ficar verde.
10. Em **Domains**, toque em **Generate Domain** (o dado). Edite o domínio: Container Port `3000`, **HTTPS** ligado, Certificate
    **Let's Encrypt**. Salve.
11. Abra o endereço no celular: o jogo aparece. Com `/api/estado` no fim, a página mostra `"online":true`.
12. No jogo, com esse mesmo nome de jogador, entre no online (Menu › Online) **antes de passar o endereço a alguém**: a cobertura fica com a
    primeira conta que entra com o nome. Aparece "A cobertura é sua!". Guarde o código em Minha conta.

O banco se monta sozinho na primeira vez. A conversa escrita só existe entre amigos com 18 anos ou mais; para desligar, a variável é `CHAT_LIVRE=nao` (DEC-027).

## Se algo der errado

- **O Deploy falhou:** a aba **Deployments** mostra o motivo.
- **O jogo abre, mas `/api/estado` mostra `"online":false`:** a `DATABASE_URL` está errada ou o banco está parado; os **Logs** do jogo dizem qual.
  Ele tenta de novo sozinho.
- **A cobertura não apareceu:** o `DONO` está diferente do seu nome de jogador (Folha › Nomes mostra qual é). Corrija, salve e faça o Deploy.
- **O endereço dá erro 502:** a porta do domínio não é a `3000`.
- **A versão nova veio com defeito:** o conserto é reverter o PR no GitHub; o Dokploy põe a versão de antes no ar sozinho.
