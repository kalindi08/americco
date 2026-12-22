# Public entry point: automatic Let's Encrypt certificates and a reverse proxy to the web server.
FROM caddy:2-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0
RUN apk upgrade --no-cache
COPY infra/caddy/Caddyfile /etc/caddy/Caddyfile
