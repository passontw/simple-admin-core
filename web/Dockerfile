# 需以 repo 根目錄為 build context（vite.config.js 透過 @shared 參照根目錄的 shared/）：
#   docker build -f web/Dockerfile -t <image> .
FROM node:22-alpine AS build

WORKDIR /app

COPY web/package.json web/yarn.lock ./
RUN yarn install --frozen-lockfile

COPY web/ .
COPY shared/ ../shared/

# 版號在建置時壓入靜態檔案，之後不會隨環境變數改變（鎖版）
ARG VITE_APP_VERSION=dev
ENV VITE_APP_VERSION=${VITE_APP_VERSION}
RUN yarn build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY web/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
