# syntax=docker/dockerfile:1

FROM mambaorg/micromamba:1.5-jammy as builder

USER root

# Install system dependencies for OCR
RUN apt-get update && apt-get install -y --no-install-recommends \
    poppler-utils \
    tesseract-ocr \
    tesseract-ocr-eng \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

USER $MAMBA_USER

WORKDIR /app

# Copy environment file
COPY --chown=$MAMBA_USER:$MAMBA_USER backend/ocr_service/environment.yml /tmp/environment.yml

# Create conda environment with mamba
RUN micromamba install -y -n base -f /tmp/environment.yml && \
    micromamba clean --all --yes

# Final stage
FROM mambaorg/micromamba:1.5-jammy

USER root

# Install runtime dependencies only
RUN apt-get update && apt-get install -y --no-install-recommends \
    poppler-utils \
    tesseract-ocr \
    tesseract-ocr-eng \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# Create app user and directories
RUN useradd -m -u 1000 appuser && \
    mkdir -p /app/data/raw_pdf /app/data/extracted_text && \
    chown -R appuser:appuser /app

# Copy conda environment from builder
COPY --from=builder /opt/conda /opt/conda

# Set environment variables
ENV PATH="/opt/conda/bin:$PATH" \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    MAMBA_ROOT_PREFIX=/opt/conda

WORKDIR /app

# Copy application code
COPY --chown=appuser:appuser backend/app/ocr_service /app/ocr_service
COPY --chown=appuser:appuser backend/app/__init__.py /app/__init__.py

USER appuser

EXPOSE 8002

HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:8002/health', timeout=2)" || exit 1

CMD ["uvicorn", "ocr_service.main:app", "--host", "0.0.0.0", "--port", "8002"]
