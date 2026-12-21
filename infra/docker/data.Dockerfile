# Keep the upstream entrypoints and patch the OS in each development image.
FROM postgres:17-alpine@sha256:84962f84a57fd2e6333de040999ad81cb6497e10bbf428579955fec06c5db325 AS postgres
# Use Alpine's maintained gosu package in place of the bundled Go binary.
RUN apk upgrade --no-cache && apk add --no-cache gosu \
    && unlink /usr/local/bin/gosu && gosu postgres true

FROM redis:7.4-alpine@sha256:7f7d30b7fdd09467bac58198a1f166dd69789d348d4fe859cccb20e0cf287fbe AS redis
RUN apk upgrade --no-cache
