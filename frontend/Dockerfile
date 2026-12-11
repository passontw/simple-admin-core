# build context 為 frontend/，以 --build-arg APP=platform 或 APP=tenant 指定要建置的後台
FROM node:22-alpine AS builder

ARG APP
WORKDIR /app

COPY . .
RUN yarn install --frozen-lockfile --ignore-scripts && yarn workspace @sa/${APP} build

FROM nginx:1.27-alpine

ARG APP
COPY --from=builder /app/apps/${APP}/dist /usr/share/nginx/html

# SPA fallback: 所有路由都回傳 index.html
RUN printf 'server {\n\
    listen 3000;\n\
    root /usr/share/nginx/html;\n\
    index index.html;\n\
    location / {\n\
        try_files $uri $uri/ /index.html;\n\
    }\n\
    gzip on;\n\
    gzip_types text/css application/javascript application/json image/svg+xml;\n\
}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
