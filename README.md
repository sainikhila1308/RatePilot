# RatePilot

**Stay smarter. Spend less.** RatePilot compares fictional hotel offers from two supplier APIs and uses Temporal to keep the comparison resilient when a supplier fails, returns nothing, retries, or times out.

> All properties, availability, reviews, amenities, and prices are demonstration data in INR. They are not live offers and cannot be booked.

## What’s included

- React + TypeScript hotel discovery interface with city/date search, destination suggestions, comparison results, best-rate selection, Workflow Inspector, and Reliability Lab.
- Express + TypeScript API with validation, health, workflow start/status/cancel endpoints, and two mock supplier endpoints.
- Real Temporal workflow and worker. Supplier activities execute in parallel, retry under a bounded policy, and return partial results when one supplier fails.
- Ten-scenario smoke runner that starts actual workflows through the API and asserts the returned results and cancellation state.

## Architecture

```mermaid
flowchart LR
  UI[React + Vite frontend] -->|/api proxy| API[Express API]
  API --> TC[Temporal client]
  TC --> WF[searchWorkflow on ratepilot queue]
  WF -->|parallel activities| A[Supplier A activity]
  WF -->|parallel activities| B[Supplier B activity]
  A --> SA[Mock Supplier A HTTP endpoint]
  B --> SB[Mock Supplier B HTTP endpoint]
  WF --> R[Cheapest offer; Supplier A wins ties]
  R --> API --> UI
```

## Repository structure

```text
frontend/
  src/                         React UI and styles
  index.html
  vite.config.ts               proxies /api to port 3002
  tsconfig.json
backend/
  src/index.ts                 Express API and supplier fixtures behavior
  src/workflows.ts             deterministic Temporal orchestration
  src/activities.ts            supplier HTTP activities
  src/worker.ts                Temporal worker
  src/domain.ts                deterministic offer ranking
  src/domain.test.ts           unit tests
  scripts/assessment-smoke.mjs real workflow scenario assertions
  data/hotel_catalog.demo.json fictional hotel catalog fixture
  docs/                         architecture notes
.env.example
package.json
package-lock.json
.gitignore
```

## Prerequisites

- Node.js 20 or newer and npm.
- Temporal CLI installed and available as `temporal` on PATH.

Verify the CLI with `temporal --version`. Start a local Temporal development server with `temporal server start-dev`; its default gRPC endpoint is `localhost:7233` and Web UI is http://localhost:8233.

## Install and run (Windows PowerShell)

From the repository root:

```powershell
npm install
```

Use three terminals, all opened at the repository root:

```powershell
# Terminal 1 — Temporal server
temporal server start-dev

# Terminal 2 — API and frontend
npm run dev

# Terminal 3 — Temporal worker
npm run worker
```

The frontend is http://localhost:5173, the API is http://localhost:3002, and Temporal Web UI is http://localhost:8233. `npm run dev` launches both the API and frontend; run the worker separately. The Vite `/api` proxy connects the browser UI to the API.

The defaults are `PORT=3002` and `TEMPORAL_ADDRESS=localhost:7233`. To override them in PowerShell, set `$env:PORT` or `$env:TEMPORAL_ADDRESS` before starting the relevant process. `.env.example` documents the local defaults; `.env` is excluded from Git.

## API

### `GET /api/health`

Returns backend status and a real Temporal connectivity check, for example:

```json
{"backend":true,"temporal":true,"address":"localhost:7233"}
```

### `POST /api/search-hotels`

Request:

```json
{"city":"Mumbai","checkIn":"2026-12-14","checkOut":"2026-12-16","scenario":"a-cheaper"}
```

Requires a city and ISO date strings with checkout after check-in. Returns HTTP 202 with a workflow ID and run ID. Poll `GET /api/search-hotels/:id` for live status/results. Request actual cancellation with `POST /api/search-hotels/:id/cancel`.

### Mock suppliers

`POST /supplierA/hotels` and `POST /supplierB/hotels` are internal demonstration endpoints called by Temporal activities. The scenario field is used by the smoke runner to inject deterministic failures, empty responses, slow responses, or retry recovery.

## Temporal reliability behavior

The workflow starts Supplier A and Supplier B activities concurrently. Each activity has a five-second start-to-close and schedule-to-close limit, a heartbeat timeout, and up to three attempts with 200 ms fixed retry intervals. Successful responses are retained if the other supplier fails or times out. When rates tie, Supplier A is selected deterministically. If both fail, the response explains that both suppliers are unavailable; if both return no offers, it reports “No hotels found.”

A user cancellation calls Temporal’s workflow cancellation API. The workflow races the parallel activity work against the cancellation request so cancellation propagates rather than being converted into a successful partial result. The timeout scenario verifies that the slow activity times out while the other supplier’s result survives.

## Verification

Verified on 2026-12-03 with Temporal CLI 1.10.1, server 1.32.2, Node v24.18.0, npm 11.16.0:

- `npm run typecheck` — included in the successful production build.
- `npm test` — **3/3 unit tests passed** (lowest rate, deterministic tie, total stay price).
- `npm run build` — **passed**, including frontend and backend TypeScript checks and Vite production bundling.
- `npm run test:assessment` — **10/10 real Temporal workflow scenarios passed** (requires Temporal server, API, and worker already running).
- Direct API health and frontend-proxied health — HTTP 200 with `temporal: true`; frontend root returned HTTP 200.
- Browser visual inspection — not verified: the available browser automation service timed out. No screenshot is included.

Run tests from the repository root:

```powershell
npm run typecheck
npm test
npm run build
npm run test:assessment
```

`npm run test:assessment` starts each workflow independently, asserts its actual response, and also asserts the final cancelled state for the cancellation case. It is a live integration smoke test, not a Temporal time-skipping test suite.

## Known limitations

- Supplier offers and hotel metadata are hand-authored demo fixtures; no live supplier integrations or trained ML model/dataset exist.
- Search attempt counters are in-memory and process-local; they are used only by scenario fixtures and are not durable.
- Search history, maps, saved hotels, price watches, analytics, report exports, replay, and supplier circuit breakers are not implemented.
- Browser visual QA could not be completed because browser automation timed out.

## GitHub submission

Initialize/push to your chosen GitHub repository, then go to **Settings ? Collaborators** and grant `kaushal@tripare.com` read access. No repository invitation has been sent from this workspace.
