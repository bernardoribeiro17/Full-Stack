# ---------- build ----------
FROM node:22-slim AS build
WORKDIR /app
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci
COPY . .
# "npm run build" já roda `prisma generate` antes de compilar (script prebuild).
RUN npm run build

# ---------- execução ----------
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/package.json ./package.json
EXPOSE 3000
# Aplica as migrations pendentes, cria o ADMIN (seed, se ADMIN_EMAIL/ADMIN_PASSWORD existirem) e sobe a API.
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/seed && node dist/main"]
