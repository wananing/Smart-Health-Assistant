FROM ghcr.io/astral-sh/uv:python3.13-bookworm-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy

WORKDIR /workspace/backend

# Cache dependencies before copying application code
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

# Copy shared protocol contract and backend source
COPY contracts /workspace/contracts
COPY backend /workspace/backend
RUN uv sync --frozen --no-dev

EXPOSE 8000

CMD ["sh", "-c", "if [ ! -f rag/chroma_db/chroma.sqlite3 ]; then echo '--- [Docker] Building initial RAG index ---' && uv run --no-sync python -m rag.ingest; fi && exec uv run --no-sync uvicorn main:app --host 0.0.0.0 --port 8000"]
