# RatePilot project status

## Repository layout
- `frontend/`: React/Vite app, assets, Vite configuration.
- `backend/`: Express API, Temporal worker/workflow/activities, tests, documentation, and fixture data.
- `backend/data/hotel_catalog.demo.json`: fictional demo catalog kept separate from application logic; not a trained ML dataset.
- Root: shared package manifest/lockfile, scripts, environment example, README, and `.gitignore`.

## Implemented
- Frontend and backend separated into folders with root npm scripts.
- Express Temporal client routes and mock supplier endpoints.
- Parallel supplier activities, deterministic price ranking, Supplier A tie preference, scenario fixtures.
- Responsive discovery/search UI, result cards, inspector and reliability presets.
- Unit tests for lowest price, tie-breaking and total stay price.
- Ignore rules for dependencies, generated builds, caches, logs, secrets, editor and OS files.

## Verified after restructuring
- `npm run build`: passed (backend TypeScript check + frontend Vite production bundle).
- `npm test`: passed (3 unit tests).
- `npm run dev`: frontend at http://localhost:5173 and API at http://localhost:3002.

## Remaining
- Temporal CLI/service and worker not available; genuine workflows and all ten required scenarios remain NOT VERIFIED.
- Browser visual QA timed out in the available automation service.
- Advanced features from the extended product brief (map, favorites, watches, persistent history, analytics, exports, replay) are not implemented.
- Demo fixture catalog is fictional and manually authored. No trained model or training dataset exists.


## Latest live verification (2026-12-03)
- Temporal CLI 1.10.1 connected to local server 1.32.2 and UI 2.56.4.
- API, frontend and `ratepilot` worker started successfully.
- Direct backend and frontend-proxied health checks: HTTP 200, `temporal: true`.
- `npm run build`: PASS.
- `npm test`: PASS, 3 unit tests.
- `node backend/scripts/assessment-smoke.mjs`: PASS, all 10 real workflow scenarios, including actual cancellation and supplier timeout.
- Scenario runner: backend/scripts/assessment-smoke.mjs.
