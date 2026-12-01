# Build from the repo root: docker build -f apps/api/Dockerfile -t crypt-api .
FROM node:22-slim
RUN npm install -g pnpm@12.25.1
WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY packages/contract/package.json packages/contract/
RUN pnpm install --frozen-lockfile --filter @crypt/api...
COPY apps/api apps/api
COPY packages/contract packages/contract
ENV NODE_ENV=production
USER node
WORKDIR /app/apps/api
CMD ["node_modules/.bin/tsx", "src/server.ts"]
