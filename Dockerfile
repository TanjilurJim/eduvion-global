# Base stage
FROM node:24-bookworm-slim AS base

WORKDIR /app

# Development stage
FROM base AS development

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]