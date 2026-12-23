# O jogo e o servidor dele, num contêiner só. O Dokploy monta a cada Merge na main (docs/dokploy.md).
FROM node:22-alpine
ENV NODE_ENV=production PORT=3000
WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund && npm cache clean --force
COPY --chown=node:node servidor ./servidor
COPY --chown=node:node jogo ./jogo
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=4s --start-period=10s --retries=3 CMD wget -qO- http://127.0.0.1:3000/saude || exit 1
CMD ["node", "--max-old-space-size=160", "servidor/servidor.mjs"]
