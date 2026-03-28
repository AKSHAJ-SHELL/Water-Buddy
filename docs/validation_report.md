# Validation Report

Date: 2026-03-19

## Automated Checks

- Python syntax check: `python3 -m compileall backend ml` passed.
- Backend tests: `10 passed` (`pytest backend/tests -q`).
- Weekly replay simulation: saved `143.71 gallons` (`29.39%`) in synthetic week.
- End-to-end API smoke:
  - `LATEST_COUNT=2`
  - `SCHEDULE_ITEMS=2`
  - `WEEKLY_GAL=182.52`
  - `SAVED_GAL=457.47`
  - `SAVED_USD=3.2`

## Reliability Hardening Implemented

- Sensor quality filter for impossible jumps with smoothing fallback.
- Weather source fallback if CIMIS/OpenWeather unavailable.
- Deterministic schedule fallback when Ollama is unavailable or returns invalid JSON.
- Explicit `llm_used` and `llm_fallback_used` flags in schedule API response.
- Demo runbook and failure mode documentation prepared in `docs/demo_runbook.md`.
