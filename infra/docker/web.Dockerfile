FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS node
WORKDIR /srv
ENV NEXT_TELEMETRY_DISABLED=1

FROM node AS build
ARG NEXT_PUBLIC_ENQUIRY_MODE=preview
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
RUN --mount=type=cache,target=/root/.npm npm ci --ignore-scripts --no-audit --no-fund
COPY packages/contracts/api.d.ts packages/contracts/
COPY apps/web/ apps/web/
RUN npm run build

FROM alpine:3.25@sha256:deacde40308b959536d03736c06b3d40e090189155a25fe244ec5c606cf9dc2e AS run
WORKDIR /srv
RUN apk upgrade --no-cache && apk add --no-cache libstdc++
COPY --from=node /usr/local/bin/node /usr/local/bin/node
ENV NEXT_TELEMETRY_DISABLED=1 NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build /srv/apps/web/.next/standalone ./
COPY --from=build /srv/apps/web/.next/static ./apps/web/.next/static
COPY --from=build /srv/apps/web/public ./apps/web/public
COPY --from=build /srv/apps/web/content ./apps/web/content
USER 10001
CMD ["node", "apps/web/server.js"]
