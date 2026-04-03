# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app

# Install minimal build dependencies
RUN apk add --no-cache python3 make g++ libc6-compat

# Copy only package files
COPY package.json package-lock.json ./

# Install production dependencies only
RUN npm ci --legacy-peer-deps --omit=dev --python=/usr/bin/python3 && \
    npm cache clean --force

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app

# Install build dependencies
RUN apk add --no-cache python3 make g++ libc6-compat eudev-dev libusb-dev

# Copy package files
COPY package.json package-lock.json ./

# Install all dependencies for build
RUN npm ci --legacy-peer-deps --python=/usr/bin/python3

# Copy source code (respecting .dockerignore)
COPY . .

# Set environment variables for build
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_LLM_BASE_URL
ARG JWT_SECRET
ARG OPENMETER_API_KEY
ARG NEXT_PUBLIC_OPENMETER_BASE_URL
ARG NEXT_PUBLIC_SOLANA_USDC_ADDRESS
ARG NEXT_PUBLIC_USDC_ADDRESS_ETH
ARG NEXT_PUBLIC_USDC_ADDRESS_BSC
ARG NEXT_PUBLIC_USDC_ADDRESS_POLYGON
ARG NEXT_PUBLIC_USDC_ADDRESS_BASE
ARG NEXT_PUBLIC_USDC_ADDRESS_ARBITRUM
ARG NEXT_PUBLIC_USDCE_ADDRESS_POLYGON
ARG NEXT_PUBLIC_USDCE_ADDRESS_ARBITRUM
ARG NEXT_PUBLIC_USDCE_ADDRESS_BASE
ARG NEXT_PUBLIC_POSTHOG_KEY
ARG NEXT_PUBLIC_POSTHOG_HOST

ENV NODE_ENV=production

# Build without turbopack (not supported in production)
RUN npx next build

# Stage 3: Production Runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000

# Install runtime dependencies only if needed
RUN apk add --no-cache dumb-init

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy standalone output from builder
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Switch to non-root user
USER nextjs

EXPOSE 3000

# Use dumb-init to handle signals properly
CMD ["dumb-init", "node", "server.js"]