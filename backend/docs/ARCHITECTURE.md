# Architecture and implementation notes

## Runtime
React/Vite calls Express. Express uses the Temporal TypeScript client to start a workflow on the `ratepilot` queue. A Temporal worker registers `searchWorkflow` and supplier activities. Activities make abortable HTTP calls to mock supplier endpoints. Workflow code performs only deterministic orchestration and price selection.

## Resilience policy
Supplier activities use a five-second schedule-to-close and start-to-close limit, a heartbeat timeout, and up to three attempts with short fixed backoff. The two activities are launched concurrently. Activity failures are isolated; successful offers are retained. A timeout or failure produces a partial response if the other supplier returns offers. No offers is represented by `best: null` and an empty offer list. Equal rates place Supplier A first.

## Tradeoffs and current gaps
Mock suppliers run in the API process for simple local setup. Reliability fixtures are scoped by workflow ID for attempt counting, but their map is currently unbounded and in-memory. There is no durable app-level history or idempotency cache. Temporal remains the source of truth for workflow state. Live status uses query polling; SSE is omitted because polling is sufficient for this assessment UI.

See README for startup and API details. Runtime claims remain unverified until Temporal is available and tests are run.
