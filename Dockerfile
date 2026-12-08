FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN mkdir -p .local/photos && chown -R node:node .local
RUN PAYLOAD_SECRET=build-only-placeholder-not-used-at-runtime npm run build
USER node
CMD ["npm","start"]
