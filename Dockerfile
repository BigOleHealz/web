# syntax=docker/dockerfile:1
# Multi-stage Next.js build — produces a minimal standalone image.
#
# Stage 1 (deps)    — install node_modules
# Stage 2 (builder) — generate Prisma client, run `next build`
# Stage 3 (runner)  — copy only the standalone output + static assets

FROM node:20-alpine AS base
# Prisma's query engine requires OpenSSL. Install it once here so both the
# builder (prisma generate) and runner stages have the correct shared libraries.
RUN apk add --no-cache openssl

# ── Stage 1: install dependencies ─────────────────────────────────────────
FROM base AS deps
WORKDIR /app

COPY package.json ./
# Install all deps (devDeps included — needed for prisma generate & next build)
RUN npm install

# ── Stage 2: build ────────────────────────────────────────────────────────
FROM base AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate the Prisma client into src/generated/prisma (per schema.prisma output path)
# DATABASE_URL is not required at build time — Prisma only needs it at runtime.
RUN npx prisma generate

# Build Next.js (standalone output enabled in next.config.ts)
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
RUN npm run build

# ── Stage 3: minimal runtime image ────────────────────────────────────────
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs && \
    adduser  --system --uid 1001 nextjs

# Copy the standalone server bundle
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
# Copy static assets (CSS, JS chunks, images)
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Copy the public folder (favicon, mockServiceWorker.js, etc.)
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
