# ==============================================================================
# Multi-Stage Production Dockerfile for NukkadNow Microservices
# Optimized for shared BuildKit layer caching, pnpm store mounts & pruned runners
# ==============================================================================

FROM node:24-alpine AS base
WORKDIR /app
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV npm_config_store_dir="/pnpm/store"

RUN apk add --no-cache openssl && \
    corepack enable && \
    corepack prepare pnpm@9.12.3 --activate

# ------------------------------------------------------------------------------
# Shared Dependencies Stage (cached ONCE across all 12 microservices)
# ------------------------------------------------------------------------------
FROM base AS deps
COPY .npmrc package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/config/package.json ./packages/config/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/eslint-config/package.json ./packages/eslint-config/package.json
COPY packages/messaging/package.json ./packages/messaging/package.json
COPY packages/observability/package.json ./packages/observability/package.json
COPY packages/platform-kernel/package.json ./packages/platform-kernel/package.json
COPY packages/security/package.json ./packages/security/package.json
COPY packages/testing/package.json ./packages/testing/package.json
COPY apps/analytics-service/package.json ./apps/analytics-service/package.json
COPY apps/api-gateway/package.json ./apps/api-gateway/package.json
COPY apps/catalog-service/package.json ./apps/catalog-service/package.json
COPY apps/discovery-service/package.json ./apps/discovery-service/package.json
COPY apps/fulfillment-service/package.json ./apps/fulfillment-service/package.json
COPY apps/identity-service/package.json ./apps/identity-service/package.json
COPY apps/merchant-service/package.json ./apps/merchant-service/package.json
COPY apps/notification-service/package.json ./apps/notification-service/package.json
COPY apps/order-service/package.json ./apps/order-service/package.json
COPY apps/payment-service/package.json ./apps/payment-service/package.json
COPY apps/review-support-service/package.json ./apps/review-support-service/package.json
COPY apps/subscription-service/package.json ./apps/subscription-service/package.json

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

# ------------------------------------------------------------------------------
# Shared Workspace Packages Stage (compiled ONCE across all 12 microservices)
# ------------------------------------------------------------------------------
FROM deps AS packages-builder
COPY turbo.json tsconfig.base.json nest-cli.json ./
COPY packages ./packages
RUN pnpm --filter "./packages/*" build

# ------------------------------------------------------------------------------
# Shared Prisma CLI Stage (single read-only layer for container startup db push)
# ------------------------------------------------------------------------------
FROM base AS prisma-cli
WORKDIR /opt/prisma
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    printf '{"name":"prisma-cli","private":true,"dependencies":{"prisma":"5.22.0"}}\n' > package.json && \
    pnpm install --prod && \
    /opt/prisma/node_modules/.bin/prisma -v && \
    chmod -R a+rX /opt/prisma

# ------------------------------------------------------------------------------
# Per-Service Builder & Production Prune Stage
# ------------------------------------------------------------------------------
FROM packages-builder AS builder
ARG SERVICE_NAME
WORKDIR /app

# Copy only the target microservice so edits to one service don't bust others
COPY apps/${SERVICE_NAME} ./apps/${SERVICE_NAME}

# Generate Prisma Client for linux-musl-openssl-3.0.x if schema exists
RUN if [ -f "./apps/${SERVICE_NAME}/prisma/schema.prisma" ]; then \
      pnpm --filter "@nukkadnow/${SERVICE_NAME}" prisma:generate; \
    fi

# Compile target service, prune production deps via pnpm deploy, and stage clean dist + Prisma assets
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm --filter "@nukkadnow/${SERVICE_NAME}" build && \
    pnpm deploy --filter="@nukkadnow/${SERVICE_NAME}" --prod --prefer-offline "/prod/${SERVICE_NAME}" && \
    rm -rf "/prod/${SERVICE_NAME}/src" "/prod/${SERVICE_NAME}/test" "/prod/${SERVICE_NAME}/dist" "/prod/${SERVICE_NAME}/prisma/client" && \
    cp -r "/app/apps/${SERVICE_NAME}/dist" "/prod/${SERVICE_NAME}/dist" && \
    rm -rf "/prod/${SERVICE_NAME}/dist/packages" && \
    find "/prod/${SERVICE_NAME}/dist" -path "*/prisma/client" -prune -o -type f \( -name "*.js.map" -o -name "*.d.ts" -o -name "*.d.ts.map" \) -exec rm -f {} + && \
    node -e "const p=require('/prod/${SERVICE_NAME}/package.json');for(const k of Object.keys(p.dependencies||{})){if(k.startsWith('@nukkadnow/'))require.resolve(k,{paths:['/prod/${SERVICE_NAME}']});}" && \
    if [ -f "/prod/${SERVICE_NAME}/prisma/schema.prisma" ]; then \
      ls "/prod/${SERVICE_NAME}/dist/apps/${SERVICE_NAME}/prisma/client/index.js" \
         /prod/${SERVICE_NAME}/dist/apps/${SERVICE_NAME}/prisma/client/*linux-musl*.node >/dev/null; \
    fi && \
    (test -f "/prod/${SERVICE_NAME}/dist/apps/${SERVICE_NAME}/src/main.js" || \
     test -f "/prod/${SERVICE_NAME}/dist/src/main.js" || \
     test -f "/prod/${SERVICE_NAME}/dist/main.js")

# ------------------------------------------------------------------------------
# Shared Runner Base (built & stored ONCE across all 12 service images)
# ------------------------------------------------------------------------------
FROM node:24-alpine AS runner-base
WORKDIR /app
ENV NODE_ENV=production \
    HOME=/home/nestjs \
    PRISMA_HIDE_UPDATE_MESSAGE=1 \
    CHECKPOINT_DISABLE=1

RUN apk add --no-cache openssl && \
    addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs && \
    mkdir -p /home/nestjs /app/storage/merchants && \
    chown -R nestjs:nodejs /home/nestjs /app/storage

COPY --from=prisma-cli --chown=root:root /opt/prisma /opt/prisma

# ------------------------------------------------------------------------------
# Final Pruned Per-Service Runner Stage
# ------------------------------------------------------------------------------
FROM runner-base AS runner
ARG SERVICE_NAME
ARG SERVICE_PORT=4000
ENV SERVICE_NAME=${SERVICE_NAME}
ENV PORT=${SERVICE_PORT}

COPY --from=builder --chown=nestjs:nodejs /prod/${SERVICE_NAME} /app/apps/${SERVICE_NAME}
WORKDIR /app/apps/${SERVICE_NAME}

USER nestjs
EXPOSE ${SERVICE_PORT}

CMD ["sh", "-c", "if [ -f prisma/schema.prisma ]; then if [ \"${RUN_DB_PUSH_ON_BOOT:-false}\" = \"true\" ]; then /opt/prisma/node_modules/.bin/prisma db push --schema=prisma/schema.prisma --skip-generate; fi; fi; if [ -f dist/apps/${SERVICE_NAME}/src/main.js ]; then exec node dist/apps/${SERVICE_NAME}/src/main.js; elif [ -f dist/src/main.js ]; then exec node dist/src/main.js; else exec node dist/main.js; fi"]
