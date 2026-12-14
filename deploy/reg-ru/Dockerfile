FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npx --yes npm@11 ci --include=dev --no-audit --no-fund
COPY . .
ARG SITE_URL
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN mkdir -p .local/photos && chown -R node:node .local && \
    SITE_URL="$SITE_URL" PAYLOAD_SECRET=temporary-build-only-not-a-runtime-secret npm run build
USER node
CMD ["npm","start","--","--hostname","0.0.0.0"]
