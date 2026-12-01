# One image, two start commands: `api` or `worker` (argument, or the SERVICE env var).
#   docker build -f docker/api.Dockerfile -t crypt-api .
#   docker run crypt-api api      |   docker run crypt-api worker
FROM node:22-slim AS deps
RUN npm install -g pnpm@12.25.1
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/
COPY apps/worker/package.json apps/worker/
COPY apps/web/package.json apps/web/
COPY packages/ai/package.json packages/ai/
COPY packages/config/package.json packages/config/
COPY packages/contract/package.json packages/contract/
COPY packages/db/package.json packages/db/
COPY packages/dictionary/package.json packages/dictionary/
COPY packages/graph/package.json packages/graph/
COPY packages/tokens/package.json packages/tokens/
COPY packages/ui/package.json packages/ui/
COPY e2e/package.json e2e/
COPY evals/package.json evals/
RUN pnpm install --frozen-lockfile \
    --filter @crypt/api... --filter @crypt/worker...

FROM node:22-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps --chown=node:node /app/ ./
COPY --chown=node:node apps/api apps/api
COPY --chown=node:node apps/worker apps/worker
COPY --chown=node:node packages packages
COPY --chown=node:node docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
USER node
ENTRYPOINT ["/entrypoint.sh"]
CMD ["api"]
