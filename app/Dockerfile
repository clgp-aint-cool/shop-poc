# Ứng dụng không có thư viện ngoài nên không cần bước npm ci
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json ./
COPY src ./src
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
USER 1000:1000
EXPOSE 8080
CMD ["node", "src/server.js"]
