# Imagem de produção do frontend. Quem a sobe é o docker-compose.producao.yml do
# pidge-backend, atrás do mesmo Caddy da API (o passo a passo está lá, em
# docs/implantacao.md).
#
# Node 24 e pnpm 10.33, os mesmos do backend. Debian slim, como lá.
FROM node:24-bookworm-slim AS base
RUN npm install -g pnpm@10.33.0
WORKDIR /app

FROM base AS construcao
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# A fonte do título (next/font/google) é baixada aqui, no build, e servida
# daqui em diante pelo próprio Next: o navegador não fala com o Google.
RUN pnpm build

FROM node:24-bookworm-slim AS web
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000
WORKDIR /app
# O servidor standalone não copia os estáticos sozinho: nem os do build, nem
# os de public/ (as logos da landing e do cabeçalho).
COPY --from=construcao --chown=node:node /app/.next/standalone ./
COPY --from=construcao --chown=node:node /app/.next/static ./.next/static
COPY --from=construcao --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=4 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/login').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "server.js"]
