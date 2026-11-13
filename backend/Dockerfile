FROM node:24-alpine

WORKDIR /app

COPY backend/package.json backend/package-lock.json* ./
RUN npm ci --only=production

COPY backend/server.js .
COPY backend/db.json .

ENV PORT=3000

EXPOSE 3000

CMD ["node", "server.js"]
