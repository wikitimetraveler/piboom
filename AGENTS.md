# AGENTS.md — DevConnect Labs Agent Rules

This file tells AI coding assistants (Cursor Agent, Copilot, etc.) how to operate in this repo.

**Source of truth:** Use `REPO_MAP.md` + `AGENTS.md` as the source of truth for project structure, conventions, and behavior.

---

# Repo Identity (high level)

DevConnect Labs is a multi-domain platform combining:

* Mortgage / Encompass integration
* AI assistants
* Disaster monitoring
* Music research tools

Primary active domains:

* **Mortgage / Encompass**
* **AI integrations**

The system runs on:

* **Node.js / Express backend** (port 3000)
* **Python / FastAPI microservice** (port 8000) - Task worker for:
 * **Disaster data retrieval & spatial queries** (PostGIS)
 * **Encompass RAG** (pgvector semantic search on ICE knowledge + Encompass docs)
 * **Text processing** (keyword extraction, readability, summarization)
 * **Data analytics** with pandas/numpy/scikit-learn
 * Shares same PostgreSQL database as Node.js
* **Frontend (brownfield vs greenfield):**
 * **Brownfield** — Existing UIs you must keep working. Primary case: Encompass / Worksheets finance surfaces under `public/finance/` (Hub, field browsers, unit tests, processor assignment, Screen Test). Stack: **Bootstrap + vanilla JS**. Do **not** introduce React or TypeScript without an explicit migration request.
 * **Greenfield** — New product UIs built from scratch (or new domains with no existing frontend). Prefer **React + TypeScript** — the usual modern frontend stack, also useful to demonstrate in a portfolio alongside Encompass Bootstrap work. Examples: new Lane/family, music, nature, or disasters UIs; other new domains.
 * **Brownfield non-Encompass pages** — Existing Bootstrap + vanilla pages outside Encompass may stay as-is until an explicit migration; do not mix React/TS onto the same page without that request.
* **PostgreSQL** (shared by Node.js and Python services)
* **LangChain + OpenAI assistants**

---

# Non-Negotiable Conventions

* Prefer **service-layer logic in `services/`** over controllers.
* **Frontend stack — brownfield vs greenfield:**
  * **Brownfield (Encompass)** — Keep Bootstrap + vanilla JS. No React/TypeScript on those surfaces unless explicitly migrating.
  * **Greenfield (new non-Encompass UIs)** — Prefer **React + TypeScript**. Prefer colocated app folders; keep service-layer backend conventions (`routes/` → thin controllers → `services/`).
  * **Brownfield (existing non-Encompass Bootstrap pages)** — Preserve the current stack until an explicit migration.
* Tables use **AG Grid or DataTables** depending on page (Encompass grids stay on the existing AG Grid + vanilla patterns).
* Calculations must use:

`public/shared/calculationEngine.js`

* Shared **pure math** (`calcMath`) lives in `public/shared/calcEngineLibrary.js`. Extend `calcMath` there—do **not** introduce parallel math libraries or duplicate calculator modules for new features (e.g. GSE scenario ratios belong as named helpers on `calcMath`, not a new `public/shared/*-math.js` file).

* Encompass integrations follow patterns in:

```
services/encompass-*.service.js
controllers/encompass-*.controller.js
routes/encompass-*.routes.js
```

* Controllers should remain **thin** and call services.

---

# Key Paths

| Area                     | Paths                                                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Encompass Hub/API        | `services/encompass-hub.service.js`, `controllers/encompass-hub.controller.js`, `routes/encompass-hub.routes.js` |
| Processor assignment     | Mock UI: `public/finance/processor-assignment-mock.html` + `js/processor-assignment-mock.js` + `js/processor-assignment-client-run.js` (no hub APIs). No login gate and no Encompass users or hub calls. `processor-assignment.html` and `processor-assignment-live.html` redirect to the mock page. `js/processor-assignment.js` is a stub. Services stay for tests: `services/processor-assignment.service.js`, `services/processor-assignment-config.service.js` |
| Encompass Assistant (AI) | `controllers/encompass-assistant.controller.js`, `services/encompass-docs.service.js`                            |
| ICE Knowledge            | `lib/knowledge/ice-knowledge.service.js`, `knowledge-sources/ice/`, `data/knowledge/ice-sources.json`            |
| AI Chat / Memory         | `controllers/unit-tests-ai.controller.js`, `controllers/loan-pipeline-ai.controller.js`                          |
| Screen Test tool         | `controllers/reviewer-ai.controller.js`, `routes/reviewer.routes.js`, `public/finance/tool9.html`                |
| Unit Tests               | `public/finance/unit-tests.html`, `public/shared/customFieldCalcParser.js`, `public/shared/unit-tests-utils.js` — Story Mode offline demo (`?demo=1`, **Load offline demo**, or **Play highlight reel** with no grid rows yet) uses synthetic workbook data, not live Encompass. URL deep links: `?generate=1` (open Generate modal), `?reel=1` (start highlight reel). See `docs/UNIT_TEST_LIBRARY.md` (URL parameters).   |
| Worksheets UI            | `public/finance/` (URLs unchanged; product name Worksheets)                                                      |
| Design tokens / dark mode | `public/shared/design-tokens.css` (`--zen-primary`, `--lf-*`, finance aliases); `public/shared/dark-mode.js` (sitewide zen); Encompass grids: `encompass-dark-mode.js` |
| Financial calculations   | `public/shared/calculationEngine.js` (UI engine); pure helpers: `public/shared/calcEngineLibrary.js` (`calcMath`)  |
| Loan file flight simulator | `public/finance/loan-flight-sim.html`, `public/finance/js/loan-flight-sim.js`, `public/finance/css/loan-flight-sim.css` — synthetic loan only (seeded, `?seed=N`); 10 questions per stage at each difficulty from `data/loan-flight-question-bank.json` (catalog figures follow `data/gse/`); seen ids and difficulty in Postgres via `/api/loan-flight/*`; instruments via `createLoanFlightSimConfig` + `calcMath.monthlyPrincipalInterest` / `addBusinessDays`. Pilot report links to `/gse-analyzer.html` and does not fill that form. Captain Mara Voss copilot: `POST /api/loan-flight/assistant/chat`. Guarded by `tests/unit/loan-flight-sim.test.js` and `tests/unit/loan-flight-questions.test.js`. |
| GSE scenario analyzer      | `public/gse-analyzer.html`, `routes/gse.routes.js`, `controllers/gse.controller.js`, `services/gse-scenario.service.js`, `data/gse/` — knowledge RAG: `/api/gse-assistant/*` (`services/gse-knowledge.service.js`, pgvector `gse_knowledge_chunks`, `data/knowledge/gse-sources.json`); build `npm run build:gse-knowledge` |
| FHA EAD 3.6 appraisal      | `public/ead/` (`index.html`, `js/ead.js`, `css/ead.css`), `services/ead-appraisal.service.js`, `services/ead-assistant.service.js`, `routes/ead.routes.js` → `POST /api/ead/parse`, `POST /api/ead/assistant/chat` — UAD 3.6 ZIP plus an appraisal and underwriting reviewer; see `docs/EAD.md` |
| Ski Topo | `apps/ski/`, `public/ski/`, `routes/ski.routes.js`, `services/ski-topo.service.js`, `services/ski-dem.service.js`, `services/ski-lidar.service.js`, `services/ski-trails.service.js`, `data/ski/` — USGS 3DEP lidar point cloud for every ski area (`npm run build:ski-lidar`, LOD0 and LOD1 committed, plus the USGS boundaries cache; guarded by `tests/unit/ski-lidar.service.test.js`); Google Weather hourly summit and base forecast on `/api/ski/brief`, with a keyless Open-Meteo fallback (`googleWeather.source`); per-resort cams page `/ski/cams/<resortId>` via `GET /api/ski/cams/:id` (`services/ski-cams.service.js`, official links in `data/ski/resort-cams.json`, fire/summit/road cams from the hazard webcam catalog) |
| License-plate cameras (CA) | `apps/cameras/` (React + TypeScript + MapLibre, built to `public/cameras/` with `npm run build:cameras`), `services/alpr-cameras.service.js`, `routes/alpr-cameras.routes.js` → `GET /api/alpr-cameras/ca` — Flock and other ALPR camera locations from OpenStreetMap (ODbL; keep the attribution). Locations only, no images or plate reads. Snapshot `data/alpr/ca.json` (`npm run build:alpr-cameras`); a running server refreshes its in-memory copy weekly. Address search reuses `/api/disasters/geocode-address`; that lookup misplaces bare ZIP Codes, so those use Census centers in `apps/cameras/src/ca-zips.json` (`node scripts/tools/build-ca-zip-centers.mjs`). Kept separate from disaster and loan pages. Guarded by `tests/unit/alpr-cameras.service.test.js`. |
| AG Grid pages            | `unit-tests.html`, `encompass-custom-fields.html`, `encompass-native-fields.html`                                |
| Hazard webcams (national) | `services/hazard-webcam-ingest.service.js`, `public/finance/disasters-webcams.html`, `npm run refresh:hazard-webcams` — see `docs/DISASTER_RISK.md`. Loan `disaster_risk_score` = **ops triage** (not probability); live `GET /api/disasters/near` ≠ graph `NEAR` without `seeded_at`. |
| Hurricane Tracker | `public/finance/disasters-hurricanes.html`, `services/hurricane-tracker.service.js`, `data/hurricane-replay-storms.json`, `/api/disasters/hurricanes/*` — NHC track/cone + replay; county impact; **Governor SoE windows vary by state**; FEMA EM/DR planning estimates; loans/webcams/spreadsheet cone |
| Governor Declarations | `public/finance/disasters-governor-declarations.html`, `services/governor-declarations.service.js`, `/api/governor-declarations` — live OpenFEMA DR/EM/FM sync (same job as disaster feed) + staff-entered governor orders |
| Browser Studio | `public/studio/` — landing `/studio/`, desk `/studio/desk.html`, listening room `/studio/listen.html`. LiveKit voice/video/screen share (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`); self-hosted VM: `docs/LIVEKIT_VM.md` (`wss://livekit.thelanefamily.us`); shared mint [`services/livekit.service.js`](services/livekit.service.js); Socket.IO namespace `/studio`; client-side Web Audio record/mix/WAV bounce; Reed engineer `/api/studio/assistant/chat`; audio-only egress `POST /api/studio/egress/audio`; HeyGen face tile `/api/heygen/streaming/*`. Python worker: `python-service/livekit_agent/worker.py` (`npm run python:livekit-agent`, agent name `StarBand`). |
| Wolfman booth | `/ai/wolfman-booth.html` — LiveKit room `music-wolfman-lobby`, tokens `/api/wolfman/*`, agent `WolfmanDave`. Classic Voice DJ remains `/ai/voice-dj.html`. |
| Python service (FastAPI) | `python-service/main.py`, `python-service/services/`, `python-service/README.md` — Async Python microservice (port 8000) for disaster retrieval, Encompass RAG (pgvector semantic search), text processing, and data analytics. Shares PostgreSQL with Node.js. Start: `cd python-service && python main.py`. Docs: http://localhost:8000/docs. **LiveKit Agents worker (separate process):** `python-service/livekit_agent/` + `requirements-livekit.txt`; `npm run python:livekit-agent`. |
| HeyGen hub + API Expert | `/heygen-hub.html` (library + voice/TTS expert panel); video API `/api/heygen/*`; expert RAG `/api/heygen-assistant/*` (`services/heygen-knowledge.service.js`, pgvector table `heygen_knowledge_chunks`); build `npm run build:heygen-knowledge` — see `docs/HEYGEN_KNOWLEDGE.md`. |
| Jordan (bilingual atlas) — **base template for ME atlases** | `public/jordan/` (`index.html`, `css/jordan.css`, `js/jordan-i18n.js` + content/map/story-reel/heygen/guide-chat), page content in `public/jordan/data/` — EN/AR toggle drives copy, `dir`, and TTS voice (`ar-XA-*`) through `JordanI18N`. AI expert: `services/jordan-assistant.service.js`, `controllers/jordan-assistant.controller.js`, `routes/jordan.routes.js` → `/api/jordan/assistant/*`. Deep links: `?lang=ar`, `?reel=1`. **Rami HeyGen clips (per language):** scripts `services/jordan-heygen.service.js`, catalog `data/jordan-heygen-demo.json` (served at `/data/`), render `npm run generate:jordan-heygen-demo` (`-- --dry-run` resolves avatar/voice without credits), identity `AVATAR-RAMI.md`; unrendered languages fall back to spoken script — the popup never plays another language's read. Clone new country atlases from Jordan (`scripts/tools/clone-me-atlas.mjs --from jordan …`), not from Holy Land. |
| Syria (bilingual atlas) | `public/syria/` (`index.html`, `css/syria.css`, `js/syria-i18n.js` + splash/sections/content/atmos/timeline-3d/map/story-reel/heygen/guide-chat), page content in `public/syria/data/` — same EN/AR pattern as Jordan via `SyriaI18N` (`sy-` CSS prefix, `sy*` ids, `syriaLang` storage key). AI guide **Niqula** (نقولا): `services/syria-assistant.service.js`, `controllers/syria-assistant.controller.js`, `routes/syria.routes.js` → `/api/syria/assistant/*`; identity `AVATAR-NIQULA.md`. **Niqula HeyGen clips (per language):** scripts `services/syria-heygen.service.js`, catalog `data/syria-heygen-demo.json`, render `npm run generate:syria-heygen-demo` (`-- --dry-run` / `-- --create-avatar`); unrendered languages fall back to spoken script — never another language's read. Photos: Wikimedia Commons via `npm run` helpers `scripts/tools/fetch-syria-photos.mjs` + `apply-syria-photos.mjs`, credits `public/syria/data/syria-photo-credits.json`. Deep links: `?lang=ar`, `?reel=1`, `?splash=1`, `?demo=heygen`. Era chronology ticks read `yearCE` from `syria-content.json`. Guarded by `tests/unit/syria-atlas-content.test.js` + `tests/unit/syria-heygen.service.test.js`. |
| Palestine · Israel (bilingual atlas) | `public/holy-land/` (`index.html`, `css/holy-land.css`, `js/holy-land-i18n.js` + splash/sections/content/atmos/timeline-3d/map/story-reel/heygen/guide-chat), page content in `public/holy-land/data/` — EN/AR via `HolyLandI18N` (`hl-` CSS prefix, `hl*` ids, `holyLandLang` storage). One scholarly cultural atlas (shared ground — not political advocacy). AI guide **Noor** (نور): `services/holy-land-assistant.service.js`, `controllers/holy-land-assistant.controller.js`, `routes/holy-land.routes.js` → `/api/holy-land/assistant/*`. HeyGen catalog stub `data/holy-land-heygen-demo.json` (TTS fallback until clips render). Deep links: `?lang=ar`, `?reel=1`, `?splash=1`, `?demo=heygen`. Guarded by `tests/unit/holy-land-atlas-content.test.js`. |
| Oman (bilingual atlas) | `public/oman/` — Jordan-pattern EN/AR atlas (`om-` / `OmanI18N` / `omanLang`). Guide **Salim** (سليم): `/api/oman/assistant/*`. HeyGen stub `data/oman-heygen-demo.json`. Deep links: `?lang=ar`, `?reel=1`, `?splash=1`, `?demo=heygen`. Guarded by `tests/unit/oman-atlas-content.test.js`. |
| Iran (bilingual atlas) | `public/iran/` — EN/FA atlas (`ir-` / `IranI18N` / `iranLang`). Default language is Farsi; English via the toggle or `?lang=en`. Guide **Nima** (نیما): `/api/iran/assistant/*`. TTS voice `fa-IR-Wavenet-B`. HeyGen stub `data/iran-heygen-demo.json`. Deep links: `?lang=fa`, `?reel=1`, `?splash=1`, `?demo=heygen`. Guarded by `tests/unit/iran-atlas-content.test.js`. |
| Iraq (bilingual atlas) | `public/iraq/` — Jordan-pattern EN/AR atlas (`iq-` / `IraqI18N` / `iraqLang`). Guide **Zayd** (زيد): `/api/iraq/assistant/*`. HeyGen stub `data/iraq-heygen-demo.json`. Deep links: `?lang=ar`, `?reel=1`, `?splash=1`, `?demo=heygen`. Guarded by `tests/unit/iraq-atlas-content.test.js`. |
| Lebanon (bilingual atlas) | `public/lebanon/` — Jordan-pattern EN/AR atlas (`lb-` / `LebanonI18N` / `lebanonLang`). Guide **Karim** (كريم): `/api/lebanon/assistant/*`. HeyGen stub `data/lebanon-heygen-demo.json`. Deep links: `?lang=ar`, `?reel=1`, `?splash=1`, `?demo=heygen`. Guarded by `tests/unit/lebanon-atlas-content.test.js`. |
| Egypt (bilingual atlas) | `public/egypt/` — Jordan-pattern EN/AR atlas (`eg-` / `EgyptI18N` / `egyptLang`). Guide **Omar** (عمر): `/api/egypt/assistant/*`. HeyGen stub `data/egypt-heygen-demo.json`. Deep links: `?lang=ar`, `?reel=1`, `?splash=1`, `?demo=heygen`, `?raqs=1` (secret **Raqs · Baladi** dance section; also unlock via Omar: “show me the dance floor” / «افتح قاعة الرقص»; persists `egyptRaqsUnlocked`). Guarded by `tests/unit/egypt-atlas-content.test.js`. |
| Silk Road (bilingual journey) | `public/silk-road/` (`index.html`, `css/silk-road.css`, `js/silk-road.js`, `data/silk-road.json`) — caravan through all eight atlases (Egypt → Gaza → Petra → Tyre → Palmyra → Baghdad → Isfahan → Sohar by sea); each guide hands off to the next. EN/AR shares `meAtlasLang` with the atlases; sketch SVG map, cargo manifest, TTS narration. Deep links: `?lang=ar`, `?stop=<atlas-id>`, `?play=1`. Linked from `levant-atlas-nav.js`. Guarded by `tests/unit/silk-road-content.test.js`. |
| Obsidian vault | `apps/vault/` (built to `public/vault/` with `npm run build:vault`), `services/obsidian-vault.service.js`, `/api/obsidian/*` — `/vault/` opens as a canvas of every note grouped by folder (`apps/vault/src/components/VaultBoard.tsx`, `boardLayout.ts`, `GET /api/obsidian/graph`; dragged positions stay in that browser's localStorage), and `?note=<path>` opens one note; two stores picked by `lib/obsidian-vault-access.js`: a local server uses the `OBSIDIAN_VAULT_DIR` folder with no login; the live site uses Postgres (`services/obsidian-vault-pg.service.js`, `npm run push:vault` copies the folder up and keeps website edits), where anyone can read and editing needs the signed write cookie. Music section: `npm run build:music-vault` (`scripts/tools/build-music-vault.mjs`, `lib/music-vault-notes.js`) syncs `records` and `grateful_dead_shows` into notes, keeps personal sections, and skips the day/month-swapped show duplicates; `--fetch` adds MusicBrainz track lists. Guarded by `tests/unit/music-vault-notes.test.js`. |
| Savy's Spin City | `public/laundry/` (`index.html`, `css/laundry.css`, `js/laundry-gallery.js` + map/pager/story-reel/chat), catalog `data/laundry-gallery.json` — Harbor laundry one-pager next to Glazed. Guide **Mae**: `/api/laundry/assistant/*` (`services/laundry-assistant.service.js`). Demo cycle pager on the page. Deep link: `?reel=1`. Prototype pin, not a live storefront. Guarded by `tests/unit/laundry-gallery-content.test.js`. |
| Lane family / genealogy | `public/family/`, `services/genealogy.service.js`, `routes/genealogy.routes.js` — path between two people: `public/family/lane-path.html` (`GET /api/genealogy/search`, `GET /api/genealogy/path`). Maps: Google Maps JS (loader `lane-family-google-maps.js`) + server geocode `geocodeAddressFree` via `/api/genealogy/*`; see `docs/FRONTEND_PATTERNS.md` (Lane / family maps). **Lane hub/tool footer credit** (presentation + software byline): `public/family/js/lane-site-credit.js`. **Image lightbox:** `public/shared/lane-image-lightbox.js` (sitewide via `modern-navbar.js`; museum exhibit card uses `openElement` on `#museumPosterContent`). |

### Lane PDF plate gallery (tracked assets)

- **UI:** `public/family/lane-pdf-gallery.html` — data from `GET /api/genealogy/lane-pdf/gallery` (`services/genealogy.service.js`).
- **Plate JPEGs:** `public/family/assets/lane-pdf/*.jpg` are **committed** (plain git, not LFS) so clones show thumbnails without a local extract.
- **Regenerate plates + manifest:** `npm run extract:lane-pdf-images` (requires `data/lanegenealogies01chap.pdf`). **Refresh candidate join:** `npm run build:lane-pdf-candidates` after manifest changes.
- **Lane Historians frontispiece crops (p4-i0):** `npm run extract:lane-frontispiece-portraits` — writes `public/family/assets/lane-historians/portrait-*.jpg` (edit `scripts/tools/extract-lane-frontispiece-portraits.mjs` bounds if needed).
- **Gallery deep link:** `/family/lane-pdf-gallery.html?plate=p4-i0&pdfPage=4` filters to the plate and scroll/highlights the card. Optional committee portrait context: `&portrait=john-wm-lane` (or `jas-h-fitts`, `geo-w-lane`, `dr-edwd-b-lane`) shows a banner linking to `/family/lane-historians.html#lh-portrait-<slug>`.
- **Data:** `data/lane-pdf-image-manifest.json`, `data/lane-pdf-photo-candidates.json`, `data/lane-pdf-person-portraits.json`, `data/lane-pdf-book-illustrations.json` (printed-book illustration index → plate `imageId`s; merged into gallery API).
- **Saved filter views (presets):** stored **server-side** in Postgres per browser `clientId` (`/api/genealogy/lane-pdf/presets*`). The gallery **Export presets** button downloads a JSON backup named **`lane-pdf-gallery-filter-presets.json`** (that filename is the browser download only—not a file committed under `data/`).

---

# Documentation Index

Project documentation is located in `/docs`.

Key files:

* `README.md`
* `docs/ENCOMPASS.md`
* `docs/PROCESSOR_ASSIGNMENT.md`
* `docs/ICE_KNOWLEDGE_SOURCES.md`
* `docs/AI_SYSTEM.md`
* `docs/LANGCHAIN_MEMORY.md`
* `docs/CALCULATION_ENGINE.md`
* `docs/SCREEN_TEST.md`
* `docs/DISASTER_RISK.md`
* `docs/UNIFIED_DISASTERS_DB_SCHEMA.md`
* `docs/UNIFIED_DISASTERS_DB_SCHEMA_VIDEO_SCRIPT.md`
* `docs/API_ROUTES.md`
* `docs/CONFIG.md`
* `docs/LIVEKIT_VM.md` (self-hosted LiveKit on DigitalOcean + thelanefamily.us subdomains)
* `docs/FRONTEND_PATTERNS.md`
* `docs/LANE_FAMILY_TREE_SCHEMA.md` (Lane `laneData.json` nodes/links + Postgres graph)
* `docs/LANE_POSTGRES_GRAPH.md` (Lane Postgres import / `lane_dataset` registry)
* `docs/PROJECT_STRUCTURE.md`
* `docs/DATABASE_SETUP.md`
* `docs/GLOSSARY.md`
* `docs/EAD.md`
* `docs/DEVELOPMENT_WORKFLOW.md`
* `docs/IIF_PARSER_PHASE2.md`
* `docs/UNIT_TEST_LIBRARY.md`
* `docs/UNIT_TEST_VIDEO_SCRIPT.md` (video shot list: unit tests)
* `docs/ICE_RAG_VIDEO_SCRIPT.md` (HyperFrames technical reel: Encompass ICE hybrid RAG)
* `docs/SVEN_UX_VIDEO_SCRIPT.md` (video shot list: Sven UI/UX series)
* `docs/MUSIC_GRAPH.md` (collection-seeded music graph: artist → album → venue → show → member)

---

# DevOps Agent Mission

Keep the build **green** with the smallest safe change.

When asked to **run and fix**, follow this loop:

1. Run the exact command provided by the user.
2. If none is provided, run:

```
npm run ci
```

3. Identify the **FIRST failing test or error**.
4. Make the **smallest change possible**.
5. Re-run the same command.
6. Repeat until:

* All tests pass
  OR
* A hard blocker is confirmed.

Avoid large refactors while fixing tests.

---

# Hard Blockers (must stop and report)

Stop and report if any of these occur:

* Missing required environment variables
* Missing OAuth/API credentials
* Database connection unavailable
* Network-only dependencies unreachable
  (ICE, FEMA, NASA, etc.)
* Tests depend on files not present in repo
* Install step has not been run
* Build cannot execute

When blocked, propose the **smallest next step**, such as:

* Add `.env.example`
* Create mock services
* Add test fixtures
* Document setup requirements

---

# What NOT to do

Agents must **never do the following unless explicitly requested**:

* Change unrelated functionality
* Refactor large areas of code
* Rename folders or restructure the repo
* Disable tests to make them pass
* Update snapshots automatically
* Modify deployment configuration
* Modify `.env` files

Agents must also **NOT run system-level commands**:

* Do not run scripts requiring `sudo`
* Do not run:

```
npm run install-pi-deps
```

* Do not run Raspberry Pi mode:

```
npm run pi
```

unless explicitly requested.

---

# Preferred Fix Order

When resolving test failures:

1. Fix **production code bug**
2. Fix **test only if the test is incorrect**
3. Add **mocks or fixtures for external APIs**
4. Add **clear validation errors**

External services (ICE, FEMA, NASA) should be mocked in tests.

---

# Command Defaults

Use these commands unless instructed otherwise.

Install dependencies

```
npm ci
```

Run unit tests

```
npm test
```

CI command

```
npm run ci
```

Build (safe build step)

```
npm run build
```

Rebuild ICE knowledge index

```
npm run build:ice-knowledge
```

Finance tests

```
npm run test:finance
```

Lint (if configured)

```
npm run lint
```

---

# Output Requirements

After completing a DevOps loop, always produce a summary.

Include:

* Command executed
* First failure detected
* Files modified
* Final status

Possible statuses:

* **PASS**
* **BLOCKED**

---

# Example DevOps Agent Report

```
## DevOps Agent Report

Command executed:
npm test

What failed (first failure):

tests/unit/tts.test.js
"speakWithGoogle falls back to browser speech when API fails"

expect(result).toBe(true)
Received false

Cause:
speechSynthesis mock lacked getVoices()

What changed:

File:
tests/unit/tts.test.js

Change:
Added mock

getVoices: jest.fn(() => [])

Final Result:
PASS
```

---

# Summary

DevConnect Labs prioritizes:

* Stable service architecture
* Small safe changes
* Reliable CI builds
* Predictable test behavior
