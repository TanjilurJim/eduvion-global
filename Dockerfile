# Base stage
FROM node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8 AS base

WORKDIR /app

# Development stage
FROM base AS development

RUN apt-get update \
    && apt-get install -y --no-install-recommends git openssh-client ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && chown node:node /app

USER node

COPY --chown=node:node package.json package-lock.json ./

RUN npm ci && mkdir -p .next

# Install Chromium only in development and CI. Keep the browser owned by the test user.
USER root
RUN ./node_modules/.bin/playwright install-deps chromium && rm -rf /var/lib/apt/lists/*
USER node
RUN ./node_modules/.bin/playwright install chromium --only-shell

COPY --chown=node:node . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]

# The build and the one-shot migration job use the same locked tools.
FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS migrate
COPY drizzle.config.ts ./
COPY drizzle ./drizzle
COPY src/infrastructure/database/schema.ts ./src/infrastructure/database/schema.ts
USER node
CMD ["npm", "run", "db:migrate"]

FROM dependencies AS builder
ENV NEXT_TELEMETRY_DISABLED=1 BUILD_STANDALONE=1
COPY next.config.ts tsconfig.json ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
RUN mkdir -p .next/cache && chown node:node .next/cache
USER node
EXPOSE 3000
CMD ["node", "server.js"]
