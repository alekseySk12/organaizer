FROM node:20-slim
WORKDIR /app
# инструменты сборки нужны только если для bcrypt не нашлась готовая сборка
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
ENV NODE_ENV=production
EXPOSE 4000
# Миграции и seed идемпотентны, поэтому выполняются при каждом запуске
CMD ["sh", "-c", "npm run migrate && npm run seed && node src/server.js"]
