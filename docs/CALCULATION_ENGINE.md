# Calculation Engine

Reusable calculator framework for mortgage and finance calculations. Use this when building or modifying DTI, FHA, asset qualifier, GSE scenario, loan flight sim, closing cost, or other financial forms that need to map to Encompass field IDs.

## Overview

| File | Purpose |
|------|---------|
| `public/shared/calcEngineLibrary.js` | Pure calculation helpers (no DOM). Attaches to global `calcMath` and exports via `module.exports` when available. |
| `public/shared/calculationEngine.js` | DAG-lite framework: binds inputs → outputs with debouncing, topological cascade propagation, diagnostics, and cleanup. |

**Usage order:** Include `calcEngineLibrary.js` *before* `calculationEngine.js` so `calcMath` is available.

## Engine Options & Methods (`CalculationsEngine`)

```javascript
const engine = new CalculationsEngine(config, {
  debounceMs: 50,             // debounce per group input listener
  math: globalThis.calcMath,  // injectable math library
  strictNumericParsing: false,// when true, rejects formatted/mixed strings (e.g. '$1,200', '12abc')
  enableDagLite: true,        // propagate changes downstream in topological order
  maxCascadeDepth: 25,        // cycle/depth guard for cascade propagation
  listenToChange: true,       // attach 'change' listeners alongside 'input'
  enableReentryGuard: true,   // queue root calls that arrive mid-cascade
  dropOnReentry: false,       // set true to drop instead of queue while computing
  onCellComputed: null,       // ({ resultId, value, raw, calculation }) when a result changes
  formatResult: null,         // ({ resultId, value, raw, calculation }) => string
  dispatchEvents: false       // dispatch 'input' and 'change' events on computed outputs
});
```

| Method | Description |
|--------|-------------|
| `recalculate(resultId)` | Evaluate a single registered result node (and cascade if `enableDagLite`). |
| `updateResult(calculation, resultId)` | Evaluate a result node; `calculation` defaults to the group's configured helper. |
| `recalculateAll()` | Evaluate all valid groups in topological order (acyclic nodes once, even when configured out of order). |
| `getDiagnostics()` | Returns `{ validGroups, skippedGroups, duplicateResultIds, cycleNodes, topoOrder }`. |
| `destroy()` | Cancels pending debounce timers, removes all registered event listeners, and clears the re-entry queue. |

Non-input result elements (`<span>`, `<div>`, etc.) are supported via `textContent` fallback when `'value' in el` is false. Duplicate `resultId` entries are ignored with a warning and recorded in `getDiagnostics().duplicateResultIds`.

## Factory Functions

### DTI Calculator

```javascript
const config = createDTICalculatorConfig({
  prefix: 'dti',           // optional, default 'dti'
  customIds: {             // optional – map to Encompass field IDs
    annualIncome: 'CX.RS.INCOME',
    grossMonthly: 'CX.RS.GROSS_MONTHLY',
    principalInterest: '4002',
    // ... see full list in calculationEngine.js
  }
});
```

**customIds** keys: `annualIncome`, `monthlyIncomeCalc`, `grossMonthly`, `principalInterest`, `propertyTaxes`, `hazardInsurance`, `mortgageInsurance`, `hoa`, `totalHousing`, `frontEnd`, `autoLoan`, `creditCards`, `studentLoans`, `personalLoans`, `otherDebts`, `totalDebts`, `totalMonthlyPayment`, `backEnd`, `minIncomeNeeded`.

### FHA Calculator

Live worksheet: **`/finance/fha-streamline-loan-amount-calculator.html`** (uses `createFHACalculatorConfig()` + DAG-lite). Embeds a collapsible **Calculation graph** card that paints the FHA DAG via WebGPU (canvas 2D fallback) and pulses on `onCellComputed` — graphics only; CPU `calcMath` still computes values. HeyGen script: [CALCULATION_ENGINE_VIDEO_SCRIPT.md](CALCULATION_ENGINE_VIDEO_SCRIPT.md).

WebGPU research demo (integer-cent verifier + f32 drift exhibit): **`/finance/calc-engine-webgpu.html`**. Default GPU `f32` cannot safely round FHA-scale cents; this is **not** a speed-up (11 sequential cells vs dispatch + readback). Helpers: `dollarsToCents`, `centsToDollars`, `floorToDollarCents`, `roundHalfUpMulDiv`, `fhaLoanAmountIntegerCents`, `multiplyPercentageF32`.

**Private on-device agent (same page only):** [`public/shared/js/webgpu-private-agent.js`](../public/shared/js/webgpu-private-agent.js) loads WebLLM in the browser on WebGPU. It explains the DAG / f32 drift and runs local what-if / small batch tools through the integer-cent path. Loan inputs and chat stay in the browser — no Node/LangChain assistant routes. Other site assistants are unchanged. While the model is busy, the DAG viz pauses and tools prefer CPU integer cents so WebLLM can hold the GPU.

```javascript
const config = createFHACalculatorConfig({
  prefix: 'fs',
  customIds: { g12: 'CX.FHA.G12', g13: 'CX.FHA.G13', /* ... */ }
});
```

**customIds** keys: `g12`, `g13`, `g14`, `g15`, `g18`, `g9`, `g19`, `g20`, `g8`, `g22`, `g24`, `g28`, `d29`, `e29`, `g29`, `g30`, `g7`, `g33`.

### Asset Qualifier

```javascript
const config = createAssetQualifierConfig({
  prefix: 'aq',
  customIds: {
    liquidAssets: 'CX.RS.LIQUID',
    retirementAssets: 'CX.RS.RETIREMENT',
    // ...
  }
});
```

**customIds** keys: `cat1Factor`, `liquidAssets`, `cat1Eligible`, `cat2Factor`, `otherAssets`, `cat2Eligible`, `dob`, `retFactor`, `retirementAssets`, `retEligible`, `totalEligibleAssets`, `reserveMonths`, `monthlyPayment`, `requiredReserves`, `minAssetsResult`, `netEligibleAssets`, `supportablePayment`, `nonBorrowerAssets`, `hist12mo`, `messages`.

### GSE Scenario Config

```javascript
const config = createGseScenarioConfig({
  customIds: { loanAmount: 'loanAmount', purchasePrice: 'purchasePrice', /* ... */ }
});
```

**customIds** keys: `loanAmount`, `purchasePrice`, `subordinateFinancing`, `ltv`, `cltv`, `income`, `areaMedianIncome`, `amiPercent`, `dti`, `reservesMonths`, `conformingLimit`, `riskLevel`, `conformingBand`.

### Loan Flight Simulator Config

```javascript
const config = createLoanFlightSimConfig({ prefix: 'lfs' });
```

Computes `Ltv`, `Pi`, `Housing`, `TotalPayment`, `MonthlyIncome`, `FrontDti`, `BackDti`, `Reserves`, and `Risk`.

## `calcMath` Functions (`calcEngineLibrary.js`)

All numeric helpers accept an optional `ctx` (`{ additionalData?, asOfDate?, meta?: { strictNumericParsing?, asOfDate? } }`).

- **Compat mode (default):** strips `$`, `,`, and surrounding whitespace before `parseFloat`; blank/non-numeric values coerce to `0`.
- **Strict mode (`strictNumericParsing: true`):** requires strict numeric syntax (`^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$`); invalid values return `null` (which `CalculationsEngine` writes as `''`).
- **Rounding:** symmetric half-away-from-zero with scale-relative epsilon (`round2` / `dollarsToCents`) so negative numbers and mortgage-scale values round consistently without `-0`.

| Function | Description | Zero / Invalid Return |
|----------|-------------|-----------------------|
| `CONSTANTS` | Frozen policy constants (`ASSET_MIN_THRESHOLD`, `DEFAULT_MAX_DTI_RATIO`, `RET_AGE_THRESHOLD_YEARS`, `UFMIP_*`, `SUPPORTABLE_PAYMENT_*`). | — |
| `sumInputs` / `subtractInputs` / `truncateAndSumInputs` | Legacy unrounded math helpers (now `ctx`-aware). | `null` in strict mode |
| `minInputs` | Minimum of inputs. | `''` when empty; `null` in strict mode |
| `maxUFMPamount` / `maxUfmipAmount` | Adjusted FHA UFMIP amount (alias fixes legacy spelling); guards `1 + b === 0`. | `''` (compat) / `null` (strict) |
| `newUfmipFactor` | `0.01` before `2009-05-31`, else `0.0175` (UTC calendar-day comparison). | `0` for blank/invalid date |
| `sumRounded` | Sum of inputs, rounded to 2 decimals. | `null` in strict mode |
| `subtractRounded` | First value minus remaining values (`v0 - v1 - ...`), rounded to 2 decimals. | `null` in strict mode |
| `copyValue` | Copy first value, rounded to 2 decimals. | `null` in strict mode |
| `minRoundDown` | Min of inputs, floored (`Math.floor`). | `''` when empty; `null` in strict mode |
| `roundDown` | Floor of first value (`Math.floor`). | `null` in strict mode |
| `multiplyPercentage` | `base × (pct / 100)`, rounded to 2 decimals. | `null` in strict mode |
| `multiplyRounded` | `a × b`, rounded to 2 decimals. | `null` in strict mode |
| `divideRounded` | `a / b`, rounded to 2 decimals. | `''` (compat) / `null` (strict) when `b === 0` |
| `annualToMonthly` | `annual / 12`, rounded to 2 decimals. | `null` in strict mode |
| `calculateDTI` | `(payment / income) × 100`. Uses `ctx.additionalData.grossMonthly` when `> 0`. | `''` (compat) / `null` (strict) when `income === 0` |
| `calculateMinIncome` | `totalPayment / 0.43` (`DEFAULT_MAX_DTI_RATIO`). | `null` in strict mode |
| `ageBasedRetFactor` | `1.0` if age > `56.9`, else `0.7` (UTC calendar-day delta; supports `ctx.asOfDate`). | `0.7` for blank/invalid date |
| `minAssetsPass` | `'PASS'` if `liquid + other + retirement - required >= 500000`, else `'FAIL'`. | `null` in strict mode |
| `supportablePaymentRounded` | Amortized payment on `netAssets` using 3% APR / 84 mo (`CALC_CONSTANTS`). | `null` in strict mode |
| `messagesC31C32` | Asset qualifier guidance messages. | `''` when valid |
| `gseLtvPercent` | `(loan / price) × 100`, rounded to 2 decimals. | `0` when `price <= 0`; `null` in strict mode |
| `gseCltvPercent` | `((loan + max(0, sub)) / price) × 100`, rounded to 2 decimals. | `0` when `price <= 0`; `null` in strict mode |
| `gseAmiPercent` | `(income / ami) × 100`, rounded to 2 decimals. | `''` when `ami <= 0`; `null` in strict mode |
| `gseConformingBand` | Compares loan amount against conforming limit. | `'within-limit' \| 'above-limit' \| 'unknown'` |
| `gseScenarioRiskLevel` | Coarse UI risk tier from `[dti, reservesMonths, ltv]`. | `'low' \| 'medium' \| 'high'`; `null` in strict mode |
| `monthlyPrincipalInterest` | Fully amortizing monthly P&I from `[loan, annualRatePct, termMonths]`. | `0` when `loan <= 0` or `term <= 0`; `null` in strict mode |
| `addBusinessDays` | Shifts ISO date `YYYY-MM-DD` by business days (optional Saturday flag; UTC calendar math). | `''` for invalid date/days |
| `parseUnitTestDateMs` | Parses slash or ISO date strings to **UTC midnight ms** (validates real calendar dates). | `null` for blank/invalid date |
| `approxEqual` | Numeric comparison within `opts.epsilon` (default `0.005`). | `false` for non-numeric |
| `dollarsToCents` / `centsToDollars` | Exact integer-cent conversion (symmetric half-away-from-zero). | `0` for invalid |
| `floorToDollarCents` | True floor (`Math.floor`) to whole-dollar cents (matches `roundDown` on negatives). | `0` for invalid |
| `roundHalfUpMulDiv` | Symmetric half-away-from-zero `round(a × b / denom)` using `BigInt` for integer operands. | `0` when `denom <= 0` or invalid |
| `fhaLoanAmountIntegerCents` | FHA loan-amount DAG in integer cents (`g33Hundredths` is whole percent points for WebGPU parity; `d29` rounds to bps). | — |
| `multiplyPercentageF32` | `f32` stand-in for UFMIP; documents cent drift vs integer cents. | — |

## DAG-Lite (Topological Cascade Propagation)

The engine precomputes a topological order (Kahn's algorithm) during `initializeGroups()`:

- **Glitch-free cascades:** when a result changes, reachable downstream nodes are processed via a min-rank dirty set so diamond nodes (e.g., `g30` in FHA, `backEnd` in DTI) compute **once** with fresh upstream values.
- **Out-of-order configs:** `recalculateAll()` runs in `_topoOrder` (followed by any cycle nodes), so configs work even with `enableDagLite: false`.
- **Safety:** `maxCascadeDepth` bounds cascades, cycles are detected and surfaced in `getDiagnostics().cycleNodes`, and `enableReentryGuard` queues root calls triggered inside `onCellComputed` or `dispatchEvents`.

## Encompass Field Mapping

Pass `customIds` with Encompass field IDs (native `[4002]` or custom `CX.RS.X`) so the engine reads/writes the correct elements. The engine expects `document.getElementById(id)` – ensure your form elements use these IDs.

## Related

- **AGENTS.md** – Conventions: use `calculationEngine` + `customIds`
- **docs/ENCOMPASS.md** – Encompass integration
- **docs/CALCULATION_ENGINE_VIDEO_SCRIPT.md** – HeyGen / teleprompter script (DAG-lite explainer)
- **WebGPU DAG demo** – `/finance/calc-engine-webgpu.html` (paint + integer-cent verifier)
- **Encompass Assistant** – Knows calc methods (`sumRounded`, `calculateDTI`, etc.) for Q&A
