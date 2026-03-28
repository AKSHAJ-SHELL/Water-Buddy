# Demo Runbook

## Pre-Demo

1. Start backend and confirm `GET /api/health` returns `ok`.
2. Post at least one reading for each active zone.
3. Open mobile app and verify Home Dashboard zone cards load.
4. Trigger schedule generation and confirm fallback or LLM flag appears.
5. Open Statistics screen and confirm gallons saved and charts render.

## Failure Modes

- Sensor offline: use last-known reading and show stale badge in UI.
- Weather API offline: fallback weather profile is used.
- Ollama unavailable: deterministic schedule with fallback explanation.
