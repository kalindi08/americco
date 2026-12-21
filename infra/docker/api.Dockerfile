FROM ghcr.io/astral-sh/uv:0.10.7@sha256:edd1fd89f3e5b005814cc8f777610445d7b7e3ed05361f9ddfae67bebfe8456a AS uv
FROM python:3.14-alpine@sha256:9d944bbbe74e157fd2489f44c5217fdf29c5edde90a11f1a99626570ae0ce193 AS base
RUN apk upgrade --no-cache && python -m pip uninstall -y pip
WORKDIR /srv
ENV PATH="/srv/.venv/bin:$PATH" UV_PYTHON_DOWNLOADS=never PYTHONDONTWRITEBYTECODE=1
COPY apps/api/pyproject.toml apps/api/uv.lock ./
RUN --mount=from=uv,source=/uv,target=/bin/uv uv sync --locked --no-dev --no-cache
COPY apps/api/app app
COPY apps/api/alembic alembic
COPY apps/api/alembic.ini ./

FROM base AS checks
RUN --mount=from=uv,source=/uv,target=/bin/uv uv sync --locked --no-cache
COPY apps/api/tests tests
USER 10001
CMD ["python", "-m", "pytest", "-q", "-m", "integration", "-p", "no:cacheprovider"]

FROM base AS run
USER 10001
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--no-access-log", "--no-proxy-headers"]
