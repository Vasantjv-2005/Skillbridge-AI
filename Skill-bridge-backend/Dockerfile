# SkillBridge AI Backend - Dockerfile (Production-oriented foundation)
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Create non-root runtime user
RUN groupadd --system skillbridge && useradd --system --gid skillbridge skillbridge

# Install runtime dependencies
COPY requirements.txt .
RUN pip install --upgrade pip && \
    pip install fastapi uvicorn bcrypt PyJWT email-validator python-multipart \
                pymongo dnspython pydantic pydantic-settings python-dotenv \
                networkx numpy python-docx pypdf

COPY app ./app
COPY scripts ./scripts

USER skillbridge

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
