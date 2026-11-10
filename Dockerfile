# Étape 1 : Build de l'application
FROM node:22-alpine AS builder

WORKDIR /app

# Optimisation du cache npm
COPY package*.json ./
RUN npm ci

# Copie des sources et compilation
COPY . .
RUN npm run build

# Étape 2 : Serveur de production ultra-léger et durci
FROM nginx:alpine-slim

# Configuration Nginx optimisée pour SPA avec compression et sécurité
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copie des artefacts de build
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
