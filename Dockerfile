FROM oven/bun:1-slim AS builder

WORKDIR /app

# Install dependencies using committed bun.lock
COPY package.json bun.lock ./
RUN NODE_ENV=development bun install --frozen-lockfile

# Copy application source (secrets excluded by .dockerignore)
COPY index.html tsconfig.json vite.config.ts server.ts firebase-applet-config.json ./
COPY src ./src
COPY public ./public

# Build production React/Vite bundle
RUN bun run build

FROM oven/bun:1-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts

# Run as non-root user
USER bun

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD bun -e "fetch('http://127.0.0.1:3000/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["bun", "run", "server.ts"]
