# Disaster Risk & Pipeline Risk

Disaster data feeds, loan pipeline risk analysis, and the Disaster Risk AI assistant. Use this when working on FEMA overlays, flood zones, pipeline-risk-dashboard, or disaster-related AI.

## Overview

| Area | Purpose |
|------|---------|
| **Disasters Service** | Multi-source disaster data (FEMA, NASA FIRMS, USGS, NWS, NHC) |
| **Python/FastAPI Service** | PostGIS spatial queries, disaster data retrieval, analytics (port 8000) |
| **Loan Pipeline + Risk** | Pipeline loans, geocoding, FEMA overlap, flood zones, risk summaries |
| **Disaster Risk AI** | AI assistant for disaster impact on real estate |
| **Pipeline Risk Dashboard** | `public/finance/pipeline-risk-dashboard.html` – map, tables, AI widgets |
| **Unified Disasters** | `public/finance/disasters-unified.html` – multi-source disasters AG Grid, voice commands, disaster **processor** expert AI (`sessionId: unified-disaster-processor`) |
| **Hurricane Tracker** | `public/finance/disasters-hurricanes.html` – NHC track/cone + replay storms; **county impact predictor**; **Governor State of Emergency windows that vary by state**; FEMA EM/DR announcement estimates; loans in path; coastal webcams; spreadsheet cone analyzer. Governor windows are early-warning research only |
| **Governor Declarations** | `public/finance/disasters-governor-declarations.html` – editable working list. Federal DR/EM/FM from **live OpenFEMA** (same cadence as disaster feed + `POST /api/governor-declarations/sync`). FEMA rows are read-only except notes; governor orders are staff-entered real EOs. Shows Individual/Public Assistance, incident period, filing deadline, county list, and affected-loan count, with a Policy Desk hand-off per row. API `/api/governor-declarations`. Does not replace Policy Desk holds |
| **Disaster Policy Desk** | `apps/disaster-policy/` (built to `public/finance/disaster-policy/`, `npm run build:disaster-policy`) – declare a **Declared Disaster** or a **Pending Natural Disaster** hold: pick counties and/or ZIP Codes, review the preliminary list, declare; then append areas, set Incident Period End Dates, and pull impacted-loan reports. Does not record governor declarations. ZIP pick lists: `public/finance/assets/geo/zips/` (`npm run build:us-zips` — Census 2020 ZCTA↔county + GeoNames postal names, CC BY 4.0) |

### Service Architecture

The disaster system spans both Node.js and Python services:

**Node.js (Port 3000):**
- Disaster data ingestion and storage
- Web UI serving
- LangChain AI orchestration
- Real-time Socket.IO events

**Python/FastAPI (Port 8000):**
- PostGIS spatial queries (radius search, distance calculations)
- Disaster data retrieval with async database operations
- Spatial analytics and aggregation
- Data export and processing

Both services share the same PostgreSQL database with PostGIS extension.

## Data Sources (disasters.service.js)

| Source | Event Types | API/Endpoint |
|--------|-------------|--------------|
| **FEMA** | Disaster declarations | `https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries` |
| **NASA FIRMS** | Active fires (VIIRS) | `https://firms.modaps.eosdis.nasa.gov/api/...` (requires NASA_API_KEY) |
| **USGS** | Earthquakes | USGS earthquake feeds |
| **NWS** | Weather alerts | `https://api.weather.gov/alerts/active?status=actual&message_type=alert` |
| **NHC** | Hurricanes | NHC feeds |

Schema: `disasters` table (county_fips, source, event_type, start_time, lat, lng, etc.). Full table reference (including `fire_cameras`, `loans`, impact graph, and PostGIS): **`docs/UNIFIED_DISASTERS_DB_SCHEMA.md`**.

**Upsert:** `upsertDisasters` uses `ON CONFLICT … DO UPDATE` for mutable fields (title, severity, end_time, raw, county_name; lat/lng prefer existing curated coords). Duplicate keys refresh in place so Policy Desk multi-county FEMA declare stays current.

### PostGIS spatial graph (Render Postgres)

When `CREATE EXTENSION postgis` succeeds at startup, the app adds generated `geom geography(Point,4326)` columns (from existing lat/lng) on **`disasters`**, **`fire_cameras`**, and **`loans`**, with GiST indexes. Proximity uses `ST_DWithin` and KNN (`geom <-> point`) via `services/disaster-spatial.service.js`. If PostGIS is unavailable, behavior falls back to in-app Haversine (unchanged API shapes).

**Live `/near` vs graph `NEAR`:** `GET /api/disasters/near` is **operational truth** (query-time geometry). Impact-graph `NEAR` edges are a **persisted seed** (per-disaster nearest-N, default 25) with `seeded_at` in edge `metadata_json`. Do not treat graph `NEAR` as live proximity without checking that freshness stamp; reseed via disaster refresh / graph seed jobs.

Impact graph seeding adds **`NEAR`** edges (`disaster_event → loan`) from a spatial join when PostGIS is present. **pgRouting is not used** (not on Render’s extension allowlist).

### Loan ops triage score (not a probability)

`disaster_risk_score` on loans is an **ops triage** ranking from FEMA declaration contribution (optional distance × recency weights) plus an explicit flood-zone weight table in `services/disaster-risk.service.js`. It is **not** \(P(\text{loss})\) and does **not** fuse FIRMS/USGS/NWS — those stay on the multi-hazard `/near` / Unified Disasters channel.

### FIRMS clustering

FIRMS NRT detections are clustered with **union-find single-linkage** (`clusterFirmsDetectionsByDistance`): membership is order-independent; elongated fronts can chain beyond diameter \(2r\). Quality gates (confidence / thermal / cluster-or-strong-solo) remain precision-oriented. Ingest default confidence floor is **`nominal`** (`FIRMS_MIN_CONFIDENCE`); cluster rows store `raw.firms_confidence`. Unified Disasters UI filter: **High** (default) / **Nominal+** / **All** (`public/finance/js/disaster-firms-confidence-filter.js`).

**Upsert shape:** `aggregateFirmsClusterEvents` writes **one `disasters` row per qualifying cluster** (centroid + max FRP/brightness), not one row per VIIRS pixel. Stable `source_id` looks like `firms-cluster:YYYY-MM-DD:lat:lng`. Coordinates use `hasFiniteCoords` (allows `0°`; never falsy `lat && lng`).

### USGS magnitude floor

`ingestUsgsQuakes` keeps quakes with `mag >= USGS_MIN_MAG` (default **2.5**). Optional `USGS_MIN_SIG`: also keep when USGS significance ≥ that value even if mag is below the floor. This drops microquake “rumbling” from the daily event list.

| Component | Path |
|-----------|------|
| PostGIS bootstrap | `services/database.service.js` (`ensurePostgisExtension`, `ensureTableGeomColumn`) |
| Spatial queries | `services/disaster-spatial.service.js` |
| NEAR edge seed | `services/disaster-impact-graph.service.js` (`seedNearSpatialEdges`) |

## Key Paths

| Component | Path |
|-----------|------|
| Disasters controller | `controllers/disasters.controller.js` |
| Disasters service | `services/disasters.service.js` |
| Hazard webcam ingest | `services/hazard-webcam-ingest.service.js` |
| Hazard webcams UI | `public/finance/disasters-webcams.html`, `public/finance/js/hazard-webcam-viewer.js`, `public/finance/js/hazard-webcam-address-search.js` |
| Disaster risk service | `services/disaster-risk.service.js` |
| Loan pipeline controller | `controllers/loan-pipeline.controller.js` |
| Loan pipeline AI | `controllers/loan-pipeline-ai.controller.js` |
| Pipeline risk dashboard | `public/finance/pipeline-risk-dashboard.html` |

## API Endpoints

### Disasters (`/api/disasters`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List disasters (query: state, county, source, event, since) |
| POST | `/refresh` | Refresh from all sources (FEMA, FIRMS, USGS, NWS, NHC) |
| GET | `/stats` | Stats |
| GET | `/export.csv` | CSV export |
| POST | `/analyze-spreadsheet` | Analyze a spreadsheet/tape of properties (`properties[]`, `radiusMiles`, optional `disasters[]`) and return per-property risk triage, matched hazards, lender underwriting/closing checklists, and portfolio rollups (`services/disaster-spreadsheet.service.js`) |
| GET | `/hurricanes/active` | Hurricane Tracker catalog — live NHC cyclones (when available) + replay storms (`?mode=auto\|live\|replay`). Service: `services/hurricane-tracker.service.js`, replay data: `data/hurricane-replay-storms.json` |
| GET | `/hurricanes/predict` | County impact prediction for a storm/advisory (`stormId`, `advisoryIndex`, `mode`) — CPA, 34/50/64kt swath tiers, **Governor SoE windows (state-specific lags)**, FEMA EM/DR windows, pipeline loans in path, coastal webcams. Planning estimates only — not official announcements |
| POST | `/hurricanes/analyze-spreadsheet` | Property tape vs hurricane cone (`properties[]` or `useSample: true`) with per-row Governor SoE / declaration timeline and lender checklist |
| GET | `/geocode-address` | Forward geocode for webcam address search (`q` query param) |
| GET | `/near` | Nearby disasters, webcams, and loans — query: `lat`, `lng`, `radiusMiles` (1–500, default 50), `types` (comma: `disasters`, `cameras`, `loans`; default all), `limit` (max 500). PostGIS when available; Haversine fallback otherwise. Each row includes `distance_miles` when applicable. |
| GET | `/cameras` | Hazard webcams (national catalog) — query: `state`, `county` (ILIKE), `source`, `hazard` (JSONB tag), `mediaType`, `limit`, `offset`; geo: `nearLat`, `nearLng`, `radiusMiles` (1–500, default 50 when geo set) — PostGIS `ST_DWithin`/KNN when available, else Haversine; nearest-first, each row includes `distance_miles` when geo is used |
| GET | `/cameras/stats` | Counts by source + last update time |
| GET | `/cameras/:id/snapshot` | Latest still image URL (USGS NIMS resolves via listFiles on demand) |
| POST | `/refresh-cameras` | Ingest hazard webcams — query/body `sources=all` or comma list (`alertcalifornia`, `alertwest`, `usgs_nims`, `usgs_volcano`, `faa_weathercam`, `webcoos`, `ucsd_hpwren`, `ucsd_pier`, `caltrans_cwwp2`, `dot_511ny`); requires disaster refresh access |

### Governor Declarations (`/api/governor-declarations`)

Editable working list (not Policy Desk holds). Service: `services/governor-declarations.service.js`. Federal rows sync from live OpenFEMA with the disaster feed (`runScheduledDisasterIngest`, `scripts/refresh-disasters.js`, `POST /api/disasters/refresh`) and on demand via `/sync`.

- Reading is public. Writes (and all Policy Desk writes) need the signed `dc_finance_write` cookie issued at sign-in, or `DISASTER_REFRESH_TOKEN`. `GET /api/auth/session` returns `{ canWrite }`.
- FEMA rows (`source: openfema`) accept `notes` only and cannot be deleted. Sync refreshes them, keeps notes, and removes rows older than the window unless they have notes. It never removes staff rows.
- A declaration ID is unique within a state, not nationwide.
- `areas` lists every designated area with `ia` / `pa`. FEMA reports Individual Assistance in `ihProgramDeclared`, so both that and `iaProgramDeclared` count.
- `loanCount` uses the Policy Desk county match (`countLoansByAreaKey`). It is `null` when nothing can be matched, such as governor orders and tribal-only declarations.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | List — query: `since` (YYYY-MM-DD; default three months ago), `state`, `kind` (`governor_order` \| `federal_dr` \| `federal_em` \| `federal_fm`) |
| POST | `/` | Create declaration (staff governor orders / manual rows) |
| POST | `/sync` | Pull live OpenFEMA DR/EM/FM for the last ~3 months and upsert |
| GET | `/:id` | Get one |
| PATCH | `/:id` | Update fields (FEMA rows: `notes` only, otherwise 409) |
| DELETE | `/:id` | Delete a staff row (FEMA rows: 409) |

### Loan Pipeline (`/api/loan-pipeline`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/loans` | All loans — query: `milestone`, `state`, `county` (ILIKE), `riskLevel` (`low`/`medium`/`high`), `nearLat`, `nearLng`, `radiusMiles` (1–500; PostGIS radius filter when available, else Haversine; requires loan coordinates) |
| GET | `/loans/:id` | Single loan |
| POST | `/generate` | Generate test loans |
| POST | `/analyze` | Risk analysis for all loans |
| POST | `/analyze/:id` | Risk analysis for one loan |
| GET | `/risk-summary` | Risk analysis summary |
| GET | `/fema-disasters` | FEMA disasters from loan data |
| GET | `/query-fema` | Query FEMA API directly |
| GET | `/flood-zones` | FEMA NFHL flood zones |
| GET | `/flood-zones-loans` | Loans grouped by flood zones |
| POST | `/update-flood-zones` | Update flood zones for all loans |
| POST | `/geocode-loans` | Geocode loans missing coordinates |
| POST | `/regeocode-loans` | Re-geocode incorrect coordinates |
| GET | `/kml` | Download KML |
| DELETE | `/cleanup` | Cleanup test loans |

### Loan Pipeline AI (`/api/loan-pipeline/ai`)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/chat` | Chat with loan pipeline AI |
| POST | `/chat-disaster-expert` | Disaster expert AI — `expertProfile: processor` + `sessionId: unified-disaster-processor` for processor ops; `expertProfile: portfolio` + `sessionId: unified-disaster-portfolio` for portfolio exposure; context may include `selectedDisaster`, `nearbyLoans`, `loanFilterMeta`, `page: disasters-unified`. All profiles consume **44 CFR § 206.48** (Governor major-disaster request factors) via `services/disaster-stafford-knowledge.service.js` / `knowledge-sources/disaster/` — expert context only, not a live feed |
| POST | `/insights` | Generate AI insights |
| POST | `/analyze` | Analyze dashboard data |
| GET | `/history` | Conversation history |

## Environment Variables

- `NASA_API_KEY` – NASA FIRMS fire data
- `FIRMS_MIN_CONFIDENCE` / `FIRMS_MIN_BRIGHTNESS` / `FIRMS_MIN_FRP` / `FIRMS_CLUSTER_RADIUS_KM` – FIRMS quality gates (defaults: nominal / 330 / 4 / 5)
- `USGS_MIN_MAG` – Minimum earthquake magnitude to ingest (default `2.5`)
- `USGS_MIN_SIG` – Optional USGS significance floor; when set, keep quakes with `sig >=` this value even if mag is below `USGS_MIN_MAG`
- `DATABASE_URL` – PostgreSQL (disasters table, `fire_cameras` hazard webcams)
- `MAPBOX_ACCESS_TOKEN` – Geocoding (loan addresses, disaster county/state lookup, ALERTCalifornia camera county backfill)
- `WEBCOOS_API_TOKEN` – NOAA WebCOOS assets API (required for WebCOOS webcam ingest)
- `NY511_API_KEY` – 511NY developer key (required for `dot_511ny` ingest)
- `USGS_NIMS_API_KEY` – Optional USGS NIMS API key (higher rate limits if enforced)
- `ARCGIS_API_KEY` – Optional ArcGIS key for ALERTCalifornia ingest
- `DISASTER_REFRESH_TOKEN` – Bearer token or `x-disaster-refresh-token` for `POST /api/disasters/refresh` and `POST /api/disasters/refresh-cameras` when not on localhost
- `FINANCE_SESSION_SECRET` – Optional signing secret for the write cookie; defaults to a key derived from `DATABASE_URL`

## Hazard webcams (fixed mounts)

Webcams are **fixed mounts** stored in Postgres `fire_cameras` (not rolling disaster events). Sources:

| Source | Provider | Hazard tags | Media |
|--------|----------|-------------|-------|
| `alertcalifornia` | ALERTCalifornia ArcGIS | fire | live / still |
| `alertwest` | ALERTWest firecams API (non-CA US states) | fire | still_image |
| `usgs_nims` | USGS NIMS hydrology cams | river, flood, snow, hazard | still_image |
| `usgs_volcano` | USGS + AVO Ashcam (volcview + avo-volcview merged) | volcano | still_image |
| `faa_weathercam` | FAA Aviation Weather Cameras (`weathercams.faa.gov/api`) | aviation, weather | still_image |
| `webcoos` | NOAA WebCOOS | coastal | live_stream / still |
| `ucsd_hpwren` | HPWREN `sites.js` catalog | fire, hazard, storm | still_image |
| `ucsd_pier` | Scripps COOL Lab pier | coastal | live_stream |
| `caltrans_cwwp2` | Caltrans CWWP2 district CCTV JSON | storm, flood, visibility | still / live_stream |
| `dot_511ny` | 511NY traffic cameras | storm, flood, visibility | still / live_stream |

Ingest is **manual / separate cron** (heavy; can upsert 1000+ rows):

```bash
npm run refresh:hazard-webcams
# or subset:
node scripts/refresh-hazard-webcams.js --sources=usgs_nims,alertcalifornia
```

UCSD pier mounts are seeded from `data/hazard-webcam-seeds.json`. HPWREN mounts are loaded from `https://www.hpwren.ucsd.edu/cameras/sites.js` at ingest time. Each row stores `image_url`, `media_type`, `refresh_minutes`, and `hazard_types` for viewer refresh and future AI snapshot analysis (`nearbyCameras` in Disaster Processor Expert context).

UI: [`public/finance/disasters-webcams.html`](../public/finance/disasters-webcams.html) (legacy [`disasters-ca-cameras.html`](../public/finance/disasters-ca-cameras.html) redirects with `?state=CA&hazard=fire&source=alertcalifornia`).

**Address search:** Google Places autocomplete on the catalog page centers the map, draws a radius circle, and loads nearest mounts via `GET /api/disasters/cameras?nearLat=&nearLng=&radiusMiles=`. Deep links: `?lat=&lng=&radius=&address=`; camera by slug: `disasters-webcams.html?camera=walton_lighthouse` (also `?q=lighthouse` for name search). Alaska volcano cams remain on the national webcam catalog (`?state=AK&hazard=volcano`) but are outside the lending footprint used by Unified Disasters / loan proximity. If client Google geocode fails, search falls back to `GET /api/disasters/geocode-address?q=` (Mapbox/Nominatim via `geocodeAddressFree`; camera ingest geocode cache unchanged).

## Hurricane Tracker (Governor SoE varies by state)

Page: [`public/finance/disasters-hurricanes.html`](../public/finance/disasters-hurricanes.html).

Public announcement sequence modeled for ops planning (not official):

1. **NWS Watch / Warning** advisories
2. **Governor State of Emergency** — **timing differs by state** (`GOVERNOR_SOE_LAG_HOURS` / inland cascade table in `services/hurricane-tracker.service.js`). Coastal FL/LA often 24–72h pre-landfall; inland TN/KY/WV often after landfall as flooding cascades.
3. **FEMA Emergency Declaration (EM)** — typically near landfall for Category B protective measures
4. **Joint PDA** then **FEMA Major Disaster (DR)** public announcement — core Cat 3–5 counties often faster; secondary counties often via amendments

Off-season / quiet basin demos use replay storms (Milton, Helene, Ian, Beryl, synthetic Gulf Cat 4) with an advisory scrubber.

## Daily Refresh

Run disaster data pull once per day:

```bash
npm run refresh-disasters
```

Cron example (6 AM daily):

```
0 6 * * * cd /path/to/your-project && npm run refresh-disasters
```

## Mood music (Disaster Processor Expert)

When the floating **Disaster Processor Expert** AI chat opens on:

- `public/finance/disasters-unified.html`
- `public/finance/pipeline-risk-dashboard.html`

…the app plays a local ambient MP3 from `music/disasters/` based on the selected disaster type/source. Music does **not** auto-play on grid/marker selection alone.

| Mood | Typical signals | File |
|------|-----------------|------|
| fire | FIRMS, ALERTCalifornia, wildfire | `music/disasters/fire.mp3` |
| flood | flood zones, flooding | `music/disasters/flood.mp3` |
| hurricane | NHC, tropical storms | `music/disasters/hurricane.mp3` |
| earthquake | USGS, quake | `music/disasters/earthquake.mp3` |
| storm | NWS, severe weather | `music/disasters/storm.mp3` |
| default | FEMA/other | `music/disasters/default.mp3` |

Implementation: `public/shared/disaster-mood-music.js`, mapping in `lib/disaster-mood-music.js`, streamed via `/api/audio/stream/disasters%2F<file>.mp3`.

Mute: music icon in the AI chat header, or `localStorage` key `dc_disaster_music_muted` = `1`. See `music/disasters/README.md`.

## Unified Disasters UI (source command deck)

`public/finance/disasters-unified.html` surfaces multi-source provenance in the **source command deck**:

| UI element | Meaning |
|------------|---------|
| **Major now** | Sticky source-bar filter: keep only **High** (intensity ≥ 6) and **Critical** (≥ 10) events from the last **2 or 3 days**. Applies to the grid, map pins, stats, and risk intel. Event intensity is a relative ranking — not loan ops triage and not a loss probability. Deep link: `?major=1` (3 days) or `?major=2` / `?major=3`. |
| **Three 0–15 scores (do not conflate)** | **Event intensity** (grid) = relative hazard ranking. **Loan ops triage** (loans panel / pipeline) = FEMA + flood zone table only. **Proximity composite** (spreadsheet tape) = multi-hazard proximity (FIRMS/NHC/USGS/NWS/FEMA in range). None is a loss probability. |
| **Graph NEAR overlay** | Off by default on the hazard lens. Live `/near` is operational truth; graph `NEAR` is as-of `seeded_at` reseed. |
| **Showcase demo** | `?showcase=1` (or `?showcase=demo`) auto-runs **Run Full Showcase Demo**: seeds reference hazards if the DB is empty, opens hotspots + spreadsheet, and analyzes the hashed 12-loan sample tape (`LN-HASH-*` / `Borrower-A`…`L`). Disclose synthetic seed if used with external audiences. |

### Lending footprint

Alaska (`AK` / FIPS `02`) is **outside the lending footprint** — no loans are originated there. Unified Disasters list/`/near`/stats and the hazard-lens state picker exclude AK; mock loan seeds omit Alaska cities (`lib/lender-footprint.js`).

### Bank / EVP demo path (live DB)

Safe framing: **situational awareness · ops triage · processor checklist prompts · multi-source proximity.** Never claim loss probability, GSE/FHA mandate, live NHC cone, or graph NEAR = live distance.

1. Open `/finance/disasters-unified.html` — confirm · N DB on source chips; leave **Major now** off; Graph NEAR overlay stays off.
2. Pick a rehearsed hot state/county (FEMA + FIRMS or NWS). FIRMS confidence stays **High** (Nominal+ only if High is empty).
3. Select one strong event → live `/near` loans → “ops triage rank, not probability.”
4. County hotspots → “example processor checks,” not Fannie/FHA mandate.
5. **Analyze Sample Property Spreadsheet (12 Loans)** — say tape score is multi-hazard proximity composite; loan panel score is FEMA+flood only.
6. Optional: webcams or `/finance/pipeline-risk-dashboard.html` (FEMA+flood Channel A).

**Monday prep:** `npm run refresh-disasters` (or confirm scheduler); verify `GET /api/disasters/stats`; confirm FIRMS key; pre-pick county + event + `/near` loans; screenshot backup. Avoid mid-meeting Pull all sources, Impact Graph as live near, and undisclosed `?showcase=1`.
| **Freshness dot (green)** | Source is enabled and returned rows in the current grid load |
| **Freshness dot (amber)** | Source is enabled but returned zero rows (check filters or run **Refresh data**) |
| **Freshness dot (gray)** | Source is disabled |
| **Count badge** | Rows from that provider in the loaded grid |
| **· N DB** | Aggregate count from `GET /api/disasters/stats` (`bySource`) when the API is available |

Styles live in `public/finance/css/disasters-unified.css`. Per-source `last_refresh_at` is a future backend enhancement; until then, freshness is load-time heuristic only.

## Cinematic Google Earth KML (Unified Disasters)

On `public/finance/disasters-unified.html`, after you select a disaster and the page loads nearby **Encompass loans** and **hazard webcams**, use **Export Google Earth KML** in the selection banner. This is a **manual** action — nothing auto-downloads on row click.

The export uses the **current page state** (same loan list and camera list shown in the UI, same radius/scope filters).

| Layer | Contents |
|-------|----------|
| Selected disaster | Event placemark + optional radius ring |
| Affected Encompass loans | Risk-colored loan placemarks from the grid |
| Nearby hazard webcams | Camera placemarks with feed/snapshot links |
| `gx:Tour` | Guided flyover: disaster → loans → webcams → overview |
| `gx:SoundCue` | Disaster mood track via `/api/audio/stream/disasters%2F<file>.mp3` |

**Google Earth only:** `gx:Tour` and `gx:SoundCue` require Google Earth (desktop or web). Generic KML viewers may show placemarks but not the tour or audio.

**Audio fallback:** If the mapped MP3 is missing under `music/disasters/`, the KML still downloads; the tour runs without sound.

Implementation: `lib/disaster-kml-export.js`, browser wrapper `public/shared/disaster-kml-export.js`.

## Related

- **docs/UNIFIED_DISASTERS_DB_SCHEMA.md** – Postgres tables, graph approach, and SQL snippets for Unified Disasters
- **docs/UNIFIED_DISASTERS_DB_SCHEMA_VIDEO_SCRIPT.md** – HeyGen / teleprompter script (schema + graph explainer)
- **docs/AI_SYSTEM.md** – Disaster Risk AI architecture
- **docs/API_ROUTES.md** – Full API index
