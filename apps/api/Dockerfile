FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY tsconfig.json ./
COPY vitest.config.ts ./
COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src
COPY tests ./tests

EXPOSE 3000

CMD ["npm", "run", "dev"]
