FROM node:22-alpine AS build
WORKDIR /app
# NEXT_PUBLIC_* values are inlined into the bundle at build time, so they are build arguments
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_PAGE_SIZE
ARG NEXT_PUBLIC_SYNC_POLL_MS
ARG NEXT_PUBLIC_SEARCH_DEBOUNCE_MS
ARG NEXT_PUBLIC_DEMO_ADMIN_TOKEN
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_PAGE_SIZE=$NEXT_PUBLIC_PAGE_SIZE \
    NEXT_PUBLIC_SYNC_POLL_MS=$NEXT_PUBLIC_SYNC_POLL_MS \
    NEXT_PUBLIC_SEARCH_DEBOUNCE_MS=$NEXT_PUBLIC_SEARCH_DEBOUNCE_MS \
    NEXT_PUBLIC_DEMO_ADMIN_TOKEN=$NEXT_PUBLIC_DEMO_ADMIN_TOKEN
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.ts ./next.config.ts
COPY --from=build /app/scripts ./scripts
CMD ["npm", "start"]
