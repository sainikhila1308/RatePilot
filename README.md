# RatePilot

**Stay smarter. Spend less.** Compare fictional hotel demonstration offers across two suppliers, with the lowest rate selected by a real Temporal workflow.

> Hotels, ratings, amenities, availability and rates are fictional demonstration data in INR. Offers are not live and cannot be booked. Hotel photography is representative.

## Product features

- Photo-first hotel search and responsive results cards with 16:9 local images, location/category, rating, amenities and favorite controls.
- Side-by-side Supplier A/B nightly and total-stay pricing, Best Rate, calculated per-night and stay savings, price/rating/savings sorting, and supplier filtering.
- Curated 150-property catalog across Goa, Mumbai, Shillong, Jaipur, Bengaluru, Manali, Udaipur, Kochi, Hyderabad and New Delhi.
- Actual workflow progress/status, cancellation, partial supplier recovery, bounded retry and timeout behavior.
- Reliability Lab with ten workflow scenarios and a live Workflow Inspector.
- Local photography assets under the Unsplash License, with source/license note in `frontend/public/images/ATTRIBUTION.txt`.

## Architecture

```mermaid
flowchart LR
  UI[React + Vite] -->|/api proxy| API[Express API]
  API --> TC[Temporal client]
  TC --> WF[searchWorkflow: ratepilot queue]
  WF -->|parallel activities| A[Supplier A activity]
  WF -->|parallel activities| B[Supplier B activity]
  A --> SA[Supplier A mock HTTP endpoint]
  B --> SB[Supplier B mock HTTP endpoint]
  A --> CAT[hotel_catalog.demo.json]
  B --> CAT
  WF --> R[Cheapest rate; ties prefer A]
  R --> API --> UI
```

## Repository structure

```text
frontend/src/                  React + TypeScript UI and styles
frontend/public/images/        Local representative hotel photography
frontend/vite.config.ts        /api proxy to backend port 3002
backend/src/index.ts           Express endpoints and mock suppliers
backend/src/workflows.ts       deterministic parallel Temporal orchestration
backend/src/activities.ts      HTTP supplier activities
backend/src/worker.ts          Temporal worker
backend/src/domain.ts          stable rate ranking
backend/src/domain.test.ts     unit tests
backend/scripts/assessment-smoke.mjs  live ten-scenario assertions
backend/data/hotel_catalog.demo.json  150 fictional property fixtures
backend/docs/                  architecture documentation
package.json / package-lock.json
.env.example / .gitignore
```

## Prerequisites and startup (Windows PowerShell)

Install Node.js 20+ and npm. Install the Temporal CLI using its official Windows installation instructions, then check `temporal --version`.

From the repository root:

```powershell
npm install
```

Open three terminals at the repository root:

```powershell
# Terminal 1 — local Temporal server and Web UI
temporal server start-dev

# Terminal 2 — Express API and Vite frontend
npm run dev

# Terminal 3 — Temporal worker
npm run worker
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3002
- Temporal Web UI: http://localhost:8233
- Temporal gRPC: localhost:7233

Defaults are `PORT=3002` and `TEMPORAL_ADDRESS=localhost:7233`. Set `$env:PORT` or `$env:TEMPORAL_ADDRESS` in the terminal before launching to override. `.env.example` records defaults; local `.env` files are ignored by Git.

## API

- `GET /api/health` reports backend and Temporal connectivity.
- `POST /api/search-hotels` accepts `{"city":"Goa","checkIn":"2026-12-14","checkOut":"2026-12-16"}` plus optional `scenario`, validates the dates and returns HTTP 202 with workflow and run IDs.
- `GET /api/search-hotels/:id` returns live queried workflow state or the completed offers and supplier outcomes.
- `POST /api/search-hotels/:id/cancel` sends a real Temporal cancellation request.
- `POST /supplierA/hotels` and `POST /supplierB/hotels` are local mock endpoints used by activities.

## Temporal behavior

Both supplier activities start in parallel. Each activity has a five-second start-to-close and schedule-to-close budget, a heartbeat timeout, and up to three attempts with a 200 ms fixed retry interval. Successful results are retained when the other supplier fails or times out. Supplier A wins exact price ties. The workflow propagates user cancellation; timeouts preserve the available supplier's results. Two failed suppliers produce a meaningful error, while two empty responses report “No hotels found.”

## Verification

Verified against Temporal CLI 1.10.1 / server 1.32.2 on 2026-12-03:

- `npm run typecheck` — passed for frontend and backend TypeScript.
- `npm test` — **3/3 unit tests passed**.
- `npm run build` — **passed**, including type checks and Vite production bundle.
- `npm run test:assessment` — **10/10 actual workflow scenarios passed**. Requires Temporal server, API, and worker already running.
- Normal Goa search integration — 30 supplier offers, 15 canonical hotels, both suppliers present, all referenced local image URLs returned HTTP 200.
- API health, frontend-proxied health, and frontend root — HTTP 200; Temporal health true.
- Browser visual inspection — unavailable: browser automation service timed out; no screenshot is claimed.

Run the checks from the project root:

```powershell
npm run typecheck
npm test
npm run build
npm run test:assessment
```

`npm run test:assessment` executes isolated workflows through Express/Temporal and asserts each observed result, including timeout, retry count, and cancelled terminal status. It is a live integration smoke test rather than a time-skipping test suite.

## Known limitations

- Supplier/API data is deterministic demo data, not live inventory. The catalog and ratings are fictional; there is no trained ML model.
- The supplier retry attempt map is in-memory and process-local.
- Search history is session-only. Maps, saved-hotel collection page, price watches, analytics, exports, replay and circuit breakers are not implemented.
- Browser-based visual review was unavailable in this environment.

## GitHub submission

A local Git repository has been initialized. After creating the remote repository, from this project directory:

```powershell
git add .
git commit -m "Polish RatePilot hotel comparison experience"
git branch -M main
git remote add origin https://github.com/<username>/<repository>.git
git push -u origin main
```

Then open **Settings ? Collaborators** and grant `kaushal@tripare.com` read access. No invite has been sent.
