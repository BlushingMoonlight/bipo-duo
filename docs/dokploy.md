# Pôr no ar pelo Dokploy

Para o Jean, uma vez só. Depois disso, todo Merge na `main` entra no ar sozinho. O endereço gerado não vai para nenhum arquivo daqui.

1. **Create Project**, com o nome `bipo-duo`.
2. Dentro dele, **Create Service › Application**, também com o nome `bipo-duo`.
3. Em **General › Provider**, escolha **GitHub** e preencha: Repository `bipo-duo`, Branch `main`, Build Path `/`. Confira se o
   **Autodeploy** está ligado e toque em **Save**. Se o repositório não aparecer na lista, libere-o no aplicativo do Dokploy no
   GitHub (Settings › Applications › Configure › Repository access).
4. Em **Build Type**, escolha **Dockerfile**, com o Docker File `Dockerfile`, e toque em **Save**.
5. Em **Advanced › Resources**, só os números, sem unidade (o Dokploy não entende `256m` nem `0.5`):

   | Campo | Valor | O que é |
   | --- | --- | --- |
   | Memory Limit | `268435456` | 256 MB |
   | Memory Reservation | `67108864` | 64 MB |
   | CPU Limit | `500000000` | meio processador |

6. Volte a **General** e toque em **Deploy**. Espere ficar verde.
7. Em **Domains**, toque em **Generate Domain** (o dado). Edite o domínio: Container Port `3000`, **HTTPS** ligado, Certificate
   **Let's Encrypt**. Salve.
8. Abra o endereço no celular: o jogo aparece. Com `/saude` no fim, a página mostra `ok`.

Não precisa de variável em **Environment**, nem de banco, nem de volume: o servidor não guarda nada. O Postgres entra só com a parte
online (DEC-004).

## Se algo der errado

- **O Deploy falhou:** a aba **Deployments** mostra o motivo.
- **O endereço dá erro 502:** a porta do domínio não é a `3000`.
- **A versão nova veio com defeito:** o conserto é reverter o PR no GitHub; o Dokploy põe a versão de antes no ar sozinho.
