FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    MUJOCO_GL=egl

RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    libegl1 \
    libgl1 \
    libosmesa6 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY pyproject.toml README.md ./
COPY src ./src
COPY index.html privacy.html terms.html ./
COPY assets ./assets

RUN pip install --no-cache-dir .

EXPOSE 8000

CMD ["axium-cloud", "serve", "--host", "0.0.0.0", "--port", "8000"]
