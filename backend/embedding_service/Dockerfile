# syntax=docker/dockerfile:1

FROM python:3.10-slim as builder

WORKDIR /backend
COPY /embedding_service/requirements.txt .

RUN python -m venv /opt/venv && \
    /opt/venv/bin/pip install --no-cache-dir --upgrade pip && \
    /opt/venv/bin/pip install --no-cache-dir -r requirements.txt

FROM python:3.10-slim

WORKDIR /backend

COPY --from=builder /opt/venv /opt/venv

ENV PATH="/opt/venv/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

RUN useradd -m -u 1000 appuser && \
    chown -R appuser:appuser /app

COPY --chown=appuser:appuser backend/app/embedding_service /app/embedding_service
COPY --chown=appuser:appuser backend/app/__init__.py /app/__init__.py

USER appuser

EXPOSE 8001

HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:8001/health', timeout=2)" || exit 1

CMD ["uvicorn", "embedding_service.main:app", "--host", "0.0.0.0", "--port", "8001"]
