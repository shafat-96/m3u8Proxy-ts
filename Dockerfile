# Build stage
FROM node:20-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN npm ci --omit=dev || npm install --omit=dev

# Copy source
COPY tsconfig.json ./
COPY src ./src
COPY .env ./.env

# Build TS -> JS
RUN npm install --only=dev && npm run build

# Runtime stage
FROM node:20-bookworm-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production

# Copy only runtime deps and built files
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/.env ./.env

EXPOSE 3000
CMD ["node", "dist/index.js"]
