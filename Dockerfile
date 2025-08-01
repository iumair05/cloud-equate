FROM node:20-alpine

ENV SERVER_URL=http://localhost:8080

WORKDIR /usr/src/app

COPY . .
RUN npm ci --legacy-peer-deps
RUN npm run build:prod

RUN npm install --global express

EXPOSE 3000
CMD ["node", "server.js"]
