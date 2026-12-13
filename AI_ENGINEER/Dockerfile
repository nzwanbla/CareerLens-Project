FROM python:3.11-slim

WORKDIR /app
COPY AI_ENGINEER/requirements.txt /app/AI_ENGINEER/requirements.txt
RUN pip install --no-cache-dir --timeout 1000 --retries 10 --index-url https://pypi.org/simple -r /app/AI_ENGINEER/requirements.txt
COPY AI_ENGINEER /app/AI_ENGINEER
COPY AI_ENGINEER/dataset /app/AI_ENGINEER/dataset
ENV PYTHONPATH=/app
EXPOSE 8000
CMD ["uvicorn", "AI_ENGINEER.api.main:app", "--host", "0.0.0.0", "--port", "8000"]
