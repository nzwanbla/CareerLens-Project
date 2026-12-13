FROM python:3.11-slim

WORKDIR /app
COPY DATA_SCIENTIST/dashboard/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt
COPY DATA_SCIENTIST/dashboard /app/DATA_SCIENTIST/dashboard
COPY DATA_SCIENTIST/dataset /app/DATA_SCIENTIST/dataset
EXPOSE 8501
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8501/_stcore/health', timeout=5)"
CMD ["streamlit", "run", "DATA_SCIENTIST/dashboard/app.py", "--server.address=0.0.0.0", "--server.port=8501", "--server.headless=true"]
