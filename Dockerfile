# syntax=docker/dockerfile:1

FROM node:22-slim AS builder
WORKDIR /app

COPY package.json ./
RUN npm install --no-audit --no-fund

COPY tsconfig.json firebase-applet-config.json ./
COPY server ./server
COPY src/db ./src/db
COPY src/lib ./src/lib
COPY src/data ./src/data
COPY src/types ./src/types

RUN npm run build:cloudrun

FROM node:22-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

# Install Latin and Arabic fonts for PDFKit document exports
RUN apt-get update \
  && apt-get install -y --no-install-recommends fonts-noto-core fonts-dejavu fontconfig \
  && fc-cache -fv \
  && rm -rf /var/lib/apt/lists/*

COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY --from=builder /app/cloudrun.js ./cloudrun.js

# Pre-create writable ephemeral local-storage directories for non-root USER node
RUN mkdir -p /app/storage/uploads /app/storage/resources \
  && chown -R node:node /app/storage

USER node

EXPOSE 8080

CMD ["node", "cloudrun.js"]
