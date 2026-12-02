# ---------- build: o Vite gera os arquivos estáticos em dist/ ----------
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---------- execução: NGINX serve o dist/ e encaminha /api para o backend ----------
# Em produção não existe servidor do Vite: só arquivos estáticos.
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
