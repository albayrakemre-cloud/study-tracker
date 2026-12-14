FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /app

# Dependency files first: this layer is reused while they do not change
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

USER node
EXPOSE 3000
CMD ["node", "server.js"]