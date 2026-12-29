# syntax=docker/dockerfile:1
FROM node:26-alpine AS builder
WORKDIR /build
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --ignore-scripts --no-audit --no-fund
COPY index.html tsconfig.json vite.config.ts ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
ENV NGINX_ENVSUBST_FILTER=BFF_URL
USER root
RUN rm /etc/nginx/conf.d/default.conf && chown 101:101 /etc/nginx/conf.d && chmod 775 /etc/nginx/conf.d
USER 101
COPY nginx/default.conf.template /etc/nginx/templates/
COPY --chmod=755 nginx/40-wait-for-bff.sh /docker-entrypoint.d/
COPY --from=builder /build/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:8080/health || exit 1
