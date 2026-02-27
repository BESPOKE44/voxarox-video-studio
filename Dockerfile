# Multi-stage build for Voxarox Video Studio (Railway)

# Stage 1: Build
FROM node:22-alpine AS builder

WORKDIR /app

# Install pnpm via corepack
RUN corepack enable && corepack prepare pnpm@10.4.1 --activate

# Copy dependency manifests and patches first (better layer caching)
COPY package.json pnpm-lock.yaml ./
COPY patches ./patches

# Install all dependencies (dev included for build)
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build frontend (Vite) and backend (esbuild)
RUN pnpm build

# Stage 2: Production runtime
FROM node:22-alpine

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.4.1 --activate

# Copy dependency manifests and patches
COPY package.json pnpm-lock.yaml ./
COPY patches ./patches

# Install production dependencies only
RUN pnpm install --prod --frozen-lockfile

# Copy built artifacts from builder
# esbuild outputs server bundle to dist/index.js
# vite outputs frontend to dist/public/
COPY --from=builder /app/dist ./dist

# Copy drizzle migrations for db:push
COPY --from=builder /app/drizzle ./drizzle

# Railway injects PORT at runtime (defaults to 3000)
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# Start the server
CMD ["node", "dist/index.js"]
