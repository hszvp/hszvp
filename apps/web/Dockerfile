FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm i -g pnpm
COPY . .
RUN pnpm install --ignore-workspace && pnpm build
CMD ["pnpm", "start"]
