# Garden Grower Backend

FastAPI backend for sensor ingestion, weather fusion, schedule generation, and weekly savings stats.

## Run

```bash
cd ..
python3.12 -m venv .venv312
source .venv312/bin/activate
pip install -r backend/requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 --app-dir backend
```

## Core Endpoints

- `POST /api/readings`
- `GET /api/readings/latest`
- `POST /api/onboarding`
- `POST /api/zones`
- `GET /api/schedule/weekly`
- `POST /api/schedule/recompute`
- `GET /api/recommendations/current`
- `GET /api/stats/weekly`
- `POST /api/knowledge/ingest`
- `POST /api/knowledge/query`
- `POST /api/automation/sprinkler`
- `GET /api/health`
