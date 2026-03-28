# Garden Grower v1.0

Local-first smart irrigation prototype for Bay Area homeowners.

## Components

- `backend/`: FastAPI + SQLite API for ingest, schedules, and stats.
- `mobile/`: React Native Expo client with onboarding, dashboard, schedule, and stats screens.
- `firmware/esp32/`: ESP32 sketch to stream sensor data.
- `ml/`: lightweight reproducible scripts for regression artifact and weekly simulation.
- `docs/`: architecture, data dictionary, and demo runbook.

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e .
uvicorn app.main:app --reload
```

### Mobile

```bash
cd mobile
npm install
npm run start
```
