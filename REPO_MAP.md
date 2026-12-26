# REPO_MAP.md — DevConnect Labs (Architecture Snapshot)

**Source of truth:** Use `REPO_MAP.md` + `AGENTS.md` as the source of truth for project structure, conventions, and behavior.

## Runtime entrypoints
- Server: `server.js`
- Public web root: `public/`

## Layering rules
- Routes -> Controllers -> Services
- Controllers are thin: request parsing + response formatting only
- Services contain business logic and external integrations
- Frontend stack — brownfield vs greenfield:
  - **Brownfield (Encompass)** (`public/finance/` Hub/Worksheets, field browsers, unit tests, processor assignment, Screen Test): Bootstrap + vanilla JS + AG Grid/DataTables. No React/TypeScript without an explicit migration.
  - **Greenfield** (new product UIs / new domains from scratch): Prefer React + TypeScript (modern industry default; strong portfolio complement to Encompass Bootstrap work).
  - **Brownfield (existing non-Encompass Bootstrap pages)**: Stay as-is until an explicit migration; do not mix stacks on the same page.
- Calculations live in `public/shared/calculationEngine.js` (factory functions)

## Backend structure
- Routes: `routes/`
- Controllers: `controllers/`
- Services: `services/`
- DB: `services/database.service.js`
- Knowledge: `lib/knowledge/ice-knowledge.service.js`

## Key domains
### Encompass
- Auth: `services/encompass-auth.service.js`
- Hub: `services/encompass-hub.service.js`
- Controllers: `controllers/encompass-*.controller.js`
- Routes: `routes/encompass-*.routes.js`

### AI / LangChain
- Memory: `services/langchain-memory.service.js`, `docs/LANGCHAIN_MEMORY.md`
- Assistants: `controllers/*-ai.controller.js` (encompass-assistant, unit-tests-ai, loan-pipeline-ai, reviewer-ai)

### Worksheets tools (paths `public/finance/`)
- UI: `public/finance/` — calculators, Encompass tools, unit tests (branding: Worksheets)
- Unit Tests: `public/finance/unit-tests.html`, `public/finance/js/unit-tests.js`, `public/shared/customFieldCalcParser.js`, `public/shared/brRuleParser.js`, `public/shared/tool8FieldMatrix.js` (Tool 8 / Alchemist field-matrix JSON), `public/shared/unit-tests-utils.js`, `services/unit-tests-file.service.js`, `services/business-rule-files.service.js` — library APIs under `/api/unit-tests/files` (Excel) and `/api/unit-tests/br-rules` (BR XML, VB snippet, Tool 8 JSON; Postgres `br_rule_files`)
- Screen Test: `public/finance/tool9.html`, `controllers/reviewer-ai.controller.js`
- Encompass field browsers: `encompass-custom-fields.html`, `encompass-native-fields.html`
- Loan batch update: `public/finance/loan-batch-update.html` (AG Grid + env-scoped native/custom catalogs via hub APIs; SheetJS import; `loanFields` + `loanData.customFields`) → `POST /api/encompass-hub/loan-batch/update-requests` → Encompass `loanBatch/updateRequests`
- Processor assignment UI: `public/finance/processor-assignment-mock.html` (synthetic data only; no user session and no hub calls). Test services: `services/processor-assignment.service.js`, `services/processor-assignment-config.service.js` (`GET`/`PUT /api/encompass-hub/processor-assignment/config`, `POST /api/encompass-hub/processor-assignment/run` — not used by the page)

### Nature
- UI: `public/nature/` (nature-hub.html, tree-discovery.html, critter-discovery.html, fish-identification.html, rock-discovery.html, rock-collection.html, tree/critter/fish-collection.html, share-collection.html)
- Lat/long auto-fill from device GPS on mobile for tree, critter, fish, rock discovery pages
- Routes: `routes/nature-collection.routes.js`, `routes/critter-collection.routes.js`, `routes/critter-discovery.routes.js`, `routes/rock-discovery.routes.js`, `routes/rock-collection.routes.js` (API: `/api/rock-discovery`, `/api/rock-specimens`)

### Local Spots
- UI: `public/local/local-spots.html` (thrift, taco trucks, gardens, bike trails; lat/lng auto-fill when adding spot on mobile)
- Routes: `routes/local-spots.routes.js`

### Savy's Spin City
- UI: `public/laundry/` — Harbor laundry one-pager with Mae, flip cards, cycle pager, shop pin
- Catalog: `data/laundry-gallery.json`; reel: `data/laundry-story-reel.json`
- API: `routes/laundry.routes.js` → `/api/laundry/assistant/*` (`services/laundry-assistant.service.js`)
- Deep link: `/laundry/?reel=1`

### Finds (thrift / flea / vintage)
- UI: `public/finds/` — `index.html`, `discovery.html`, `detail.html`; JS `public/finds/js/`
- API: `routes/finds.routes.js` → `/api/finds` (Postgres `finds` table); services: `finds.service.js`, `finds-ai.service.js`, `finds-voice.service.js`
- Vision: OpenAI `gpt-4o-mini`; TTS: existing `POST /api/voice/synthesize`

## Commands (source of truth)
- Dev: `npm run dev`
- Test: `npm run test`
- CI: `npm run ci`
- Build: `npm run build`
- ICE knowledge: `npm run build:ice-knowledge`

## "Don't surprise me" constraints
- Avoid repo-wide refactors unless asked
- Prefer smallest safe change
- Don't run docker/pi/sudo scripts unless asked
