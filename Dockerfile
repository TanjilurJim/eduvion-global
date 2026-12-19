# Base stage
FROM node:24-bookworm-slim AS base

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

COPY --chown=node:node . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]