# Garden Grower Architecture

## Layers

1. Edge: ESP32 + 3-4 capacitive sensors posting moisture readings every 30 minutes.
2. Backend: FastAPI receives readings, validates quality, stores state in SQLite, computes deterministic irrigation needs, and optionally enriches with Ollama reasoning.
3. Frontend: Expo app for onboarding, live zone dashboard, AI schedule, and competition statistics.

## Deterministic Safety

- All watering durations and gallons are deterministic calculations.
- LLM output is advisory and must match JSON schema contract.
- Fallback response is emitted when LLM is slow or malformed.
