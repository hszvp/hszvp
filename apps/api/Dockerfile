FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN corepack enable
COPY . .
RUN npm i -g pnpm && pnpm install --ignore-workspace && pnpm build
CMD ["pnpm", "start"]
