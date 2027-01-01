// Calculation Engine Library
// ============================================================================
// @author David Lane
// Pure calculation helpers (no DOM). Attaches to global for browser use.
// ============================================================================
(function (global) {
  const STRICT_NUMBER_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

  /**
   * Centralized policy/formula constants so thresholds are defined once.
   */
  const CALC_CONSTANTS = Object.freeze({
    ASSET_MIN_THRESHOLD: 500000,
    DEFAULT_MAX_DTI_RATIO: 0.43,
    RET_AGE_THRESHOLD_YEARS: 56.9,
    RET_FACTOR_OVER_AGE: 1.0,
    RET_FACTOR_UNDER_AGE: 0.7,
    UFMIP_CUTOFF_ISO: '2009-05-31',
    UFMIP_LEGACY_RATE: 0.01,
    UFMIP_CURRENT_RATE: 0.0175,
    // 3% APR (0.25% monthly) over 84 months for Asset Qualifier supportable payment
    SUPPORTABLE_PAYMENT_MONTHLY_RATE: 0.0025,
    SUPPORTABLE_PAYMENT_TERM_MONTHS: 84,
    AVG_DAYS_PER_YEAR: 365.2425
  });

  const isStrictNumericParsing = (ctx) => Boolean(ctx?.meta?.strictNumericParsing);

  /**
   * Normalize currency/comma noise in permissive mode only.
   * Strict mode rejects formatting symbols outright.
   */
  const stripPermissiveFormatting = (raw) => raw.replace(/[$,]/g, '').trim();

  const toNumber = (v, ctx, options = {}) => {
    const { invalidValue = 0 } = options;
    if (typeof v === 'number') return Number.isFinite(v) ? v : invalidValue;
    if (v === null || v === undefined) return invalidValue;

    const raw = String(v).trim();
    if (!raw) return invalidValue;

    if (isStrictNumericParsing(ctx)) {
      if (!STRICT_NUMBER_RE.test(raw)) return invalidValue;
      const n = Number(raw);
      return Number.isFinite(n) ? n : invalidValue;
    }

    const cleaned = stripPermissiveFormatting(raw);
    if (!cleaned) return invalidValue;
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : invalidValue;
  };

  /**
   * Parse an array of inputs respecting ctx.meta.strictNumericParsing.
   * Returns null in strict mode when any value is invalid.
   */
  const parseValues = (values, ctx) => {
    const strict = isStrictNumericParsing(ctx);
    const invalidValue = strict ? null : 0;
    const arr = Array.isArray(values) ? values : [];
    const nums = arr.map((v) => toNumber(v, ctx, { invalidValue }));
    if (strict && nums.some((n) => n === null)) return null;
    return nums;
  };

  /**
   * Symmetric half-away-from-zero decimal rounding with scale-relative epsilon
   * so large dollar amounts and negative numbers round accurately.
   */
  const roundHalfAwayFromZero = (n, decimals = 0) => {
    if (!Number.isFinite(n) || n === 0) return 0;
    const sign = n < 0 ? -1 : 1;
    const abs = Math.abs(n);
    const factor = decimals === 0 ? 1 : Math.pow(10, decimals);
    const scaled = abs * factor;
    const eps = Number.EPSILON * Math.max(1, scaled) * 8;
    const rounded = (sign * Math.floor(scaled + 0.5 + eps)) / factor;
    return rounded === 0 ? 0 : rounded;
  };

  const round2 = (n) => roundHalfAwayFromZero(n, 2);

  const dollarsToCents = (value, ctx) => {
    const n = toNumber(value, ctx, { invalidValue: 0 });
    if (!Number.isFinite(n) || n === 0) return 0;
    const sign = n < 0 ? -1 : 1;
    const scaled = Math.abs(n) * 100;
    const eps = Number.EPSILON * Math.max(1, scaled) * 8;
    const cents = sign * Math.floor(scaled + 0.5 + eps);
    return cents === 0 ? 0 : cents;
  };

  const centsToDollars = (cents) => {
    const c = typeof cents === 'number' ? cents : toNumber(cents);
    if (!Number.isFinite(c) || c === 0) return 0;
    return c / 100;
  };

  /**
   * True floor to whole-dollar cents (matches minRoundDown / roundDown on dollars,
   * including negative values: -150¢ → -200¢).
   */
  const floorToDollarCents = (cents) => {
    const c = typeof cents === 'number' ? cents : toNumber(cents);
    if (!Number.isFinite(c) || c === 0) return 0;
    const out = Math.floor(c / 100) * 100;
    return out === 0 ? 0 : out;
  };

  /**
   * Symmetric half-away-from-zero round(a * b / denom).
   * Uses BigInt for exact integer arithmetic when available (no overflow, exact odd denom).
   */
  const roundHalfUpMulDiv = (a, b, denom) => {
    const aa = typeof a === 'number' ? a : toNumber(a);
    const bb = typeof b === 'number' ? b : toNumber(b);
    const dd = typeof denom === 'number' ? denom : toNumber(denom);
    if (!(dd > 0) || !Number.isFinite(aa) || !Number.isFinite(bb)) return 0;
    if (aa === 0 || bb === 0) return 0;

    const sign = (aa < 0 ? -1 : 1) * (bb < 0 ? -1 : 1);
    const absA = Math.abs(aa);
    const absB = Math.abs(bb);

    if (
      typeof BigInt === 'function' &&
      Number.isInteger(absA) &&
      Number.isInteger(absB) &&
      Number.isInteger(dd)
    ) {
      const num = BigInt(absA) * BigInt(absB);
      const den = BigInt(dd);
      const rounded = (num * 2n + den) / (den * 2n);
      const out = Number(rounded) * sign;
      return out === 0 ? 0 : out;
    }

    const q = Math.trunc(absA / dd);
    const r = absA % dd;
    const hi = q * absB;
    const lo = Math.floor((2 * r * absB + dd) / (2 * dd));
    const out = (hi + lo) * sign;
    return out === 0 ? 0 : out;
  };

  /**
   * Parse a date string into UTC midnight milliseconds (calendar day).
   * Validates calendar dates so values like 2026-02-30 return null.
   */
  const makeValidatedUtcMs = (y, m, d) => {
    if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (
      dt.getUTCFullYear() !== y ||
      dt.getUTCMonth() !== m - 1 ||
      dt.getUTCDate() !== d
    ) {
      return null;
    }
    return dt.getTime();
  };

  const parseUnitTestDateMs = (value) => {
    if (value === null || value === undefined) return null;
    if (value instanceof Date) {
      if (Number.isNaN(value.getTime())) return null;
      return Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
    }
    const raw = String(value).trim();
    if (!raw) return null;

    const slash = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slash) {
      return makeValidatedUtcMs(Number(slash[3]), Number(slash[1]), Number(slash[2]));
    }

    const isoDay = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/);
    if (isoDay) {
      return makeValidatedUtcMs(Number(isoDay[1]), Number(isoDay[2]), Number(isoDay[3]));
    }

    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return null;
    return Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  };

  const maxUFMPamountImpl = (values = [], ctx) => {
    const strict = isStrictNumericParsing(ctx);
    const invalidValue = strict ? null : 0;
    const a = toNumber(values[0], ctx, { invalidValue });
    const b = toNumber(values[1], ctx, { invalidValue });
    if (a === null || b === null) return null;
    if (1 + b === 0) return strict ? null : '';
    const adjusted = a - round2((a * b) / (1 + b));
    return round2(Math.trunc(adjusted) * b);
  };

  const calcMath = {
    CONSTANTS: CALC_CONSTANTS,

    // Legacy behaviors preserved (now ctx-aware & comma/currency-safe)
    sumInputs(values = [], ctx) {
      const nums = parseValues(values, ctx);
      if (nums === null) return null;
      return nums.reduce((acc, val) => acc + val, 0);
    },

    subtractInputs(values = [], ctx) {
      const nums = parseValues(values, ctx);
      if (nums === null) return null;
      if (!nums.length) return 0;
      return nums.slice(1).reduce((acc, val) => acc - val, nums[0]);
    },

    truncateAndSumInputs(values = [], ctx) {
      const nums = parseValues(values, ctx);
      if (nums === null) return null;
      return nums.map(Math.trunc).reduce((acc, val) => acc + val, 0);
    },

    minInputs(values = [], ctx) {
      const nums = parseValues(values, ctx);
      if (nums === null) return null;
      if (!nums.length) return '';
      const min = Math.min(...nums);
      return Number.isFinite(min) ? min : '';
    },

    maxUFMPamount: maxUFMPamountImpl,
    maxUfmipAmount: maxUFMPamountImpl,

    newUfmipFactor(values = []) {
      const cutoffMs = parseUnitTestDateMs(CALC_CONSTANTS.UFMIP_CUTOFF_ISO);
      const raw = values[0];
      if (!raw) return 0;
      const dateMs = parseUnitTestDateMs(raw);
      if (dateMs === null || cutoffMs === null) return 0;
      return dateMs < cutoffMs
        ? CALC_CONSTANTS.UFMIP_LEGACY_RATE
        : CALC_CONSTANTS.UFMIP_CURRENT_RATE;
    },

    // Reusable rounded helpers
    sumRounded(values = [], ctx) {
      const nums = parseValues(values, ctx);
      if (nums === null) return null;
      const total = nums.reduce((a, b) => a + b, 0);
      return round2(total);
    },

    subtractRounded(values = [], ctx) {
      const nums = parseValues(values, ctx);
      if (nums === null) return null;
      if (!nums.length) return 0;
      if (nums.length === 1) return round2(nums[0]);
      const diff = nums.slice(1).reduce((acc, val) => acc - val, nums[0]);
      return round2(diff);
    },

    copyValue(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const n = toNumber(values[0], ctx, { invalidValue: strict ? null : 0 });
      if (n === null) return null;
      return round2(n);
    },

    minRoundDown(values = [], ctx) {
      const nums = parseValues(values, ctx);
      if (nums === null) return null;
      if (!nums.length) return '';
      const min = Math.min(...nums);
      return Number.isFinite(min) ? Math.floor(min) : '';
    },

    roundDown(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const n = toNumber(values[0], ctx, { invalidValue: strict ? null : 0 });
      if (n === null) return null;
      const out = Math.floor(n);
      return out === 0 ? 0 : out;
    },

    multiplyPercentage(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const base = toNumber(values[0], ctx, { invalidValue });
      const pct = toNumber(values[1], ctx, { invalidValue });
      if (base === null || pct === null) return null;
      return round2(base * (pct / 100));
    },

    divideRounded(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const a = toNumber(values[0], ctx, { invalidValue });
      const b = toNumber(values[1], ctx, { invalidValue });
      if (a === null || b === null) return null;
      if (b === 0) return strict ? null : '';
      return round2(a / b);
    },

    annualToMonthly(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const annual = toNumber(values[0], ctx, { invalidValue: strict ? null : 0 });
      if (annual === null) return null;
      return round2(annual / 12);
    },

    calculateDTI(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const payment = toNumber(values[0], ctx, { invalidValue });
      let income = toNumber(values[1], ctx, { invalidValue });
      const gm = ctx?.additionalData?.grossMonthly;
      const grossMonthly = gm !== undefined ? toNumber(gm, ctx, { invalidValue }) : 0;
      if (payment === null || income === null || grossMonthly === null) return null;
      if (grossMonthly > 0) income = grossMonthly;
      if (income === 0) return strict ? null : '';
      return round2((payment / income) * 100);
    },

    calculateMinIncome(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const totalPayment = toNumber(values[0], ctx, { invalidValue: strict ? null : 0 });
      if (totalPayment === null) return null;
      return round2(totalPayment / CALC_CONSTANTS.DEFAULT_MAX_DTI_RATIO);
    },

    /**
     * Retirement asset factor based on borrower DOB vs asOfDate (UTC calendar day).
     * Pass ctx.asOfDate or ctx.meta.asOfDate for deterministic evaluation.
     */
    ageBasedRetFactor(values = [], ctx) {
      const raw = values[0];
      if (!raw) return CALC_CONSTANTS.RET_FACTOR_UNDER_AGE;
      const dobMs = parseUnitTestDateMs(raw);
      if (dobMs === null) return CALC_CONSTANTS.RET_FACTOR_UNDER_AGE;

      const asOfSource = ctx?.asOfDate ?? ctx?.meta?.asOfDate;
      const now = new Date();
      const asOfMs = asOfSource !== undefined
        ? parseUnitTestDateMs(asOfSource)
        : Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
      if (asOfMs === null) return CALC_CONSTANTS.RET_FACTOR_UNDER_AGE;

      const ageYears = (asOfMs - dobMs) / (CALC_CONSTANTS.AVG_DAYS_PER_YEAR * 24 * 60 * 60 * 1000);
      return ageYears > CALC_CONSTANTS.RET_AGE_THRESHOLD_YEARS
        ? CALC_CONSTANTS.RET_FACTOR_OVER_AGE
        : CALC_CONSTANTS.RET_FACTOR_UNDER_AGE;
    },

    multiplyRounded(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const a = toNumber(values[0], ctx, { invalidValue });
      const b = toNumber(values[1], ctx, { invalidValue });
      if (a === null || b === null) return null;
      return round2(a * b);
    },

    minAssetsPass(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const liquid = toNumber(values[0], ctx, { invalidValue });
      const other = toNumber(values[1], ctx, { invalidValue });
      const retirement = toNumber(values[2], ctx, { invalidValue });
      const required = toNumber(values[3], ctx, { invalidValue });
      if (liquid === null || other === null || retirement === null || required === null) return null;
      const pass = liquid + other + retirement - required >= CALC_CONSTANTS.ASSET_MIN_THRESHOLD;
      return pass ? 'PASS' : 'FAIL';
    },

    supportablePaymentRounded(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const netAssets = toNumber(values[0], ctx, { invalidValue: strict ? null : 0 });
      if (netAssets === null) return null;
      const r = CALC_CONSTANTS.SUPPORTABLE_PAYMENT_MONTHLY_RATE;
      const growth = Math.pow(1 + r, CALC_CONSTANTS.SUPPORTABLE_PAYMENT_TERM_MONTHS);
      const factor = (r * growth) / (growth - 1);
      return round2(netAssets * factor);
    },

    messagesC31C32(values = [], ctx) {
      const nonBorrower = String(values[0] ?? '').trim();
      const hist12mo = String(values[1] ?? '').trim();
      const liquid = toNumber(values[2], ctx);
      const other = toNumber(values[3], ctx);
      const retirement = toNumber(values[4], ctx);

      const msgs = [];
      if (!nonBorrower) msgs.push('Confirmation Required');
      else if (nonBorrower === 'Yes') msgs.push('Guidelines do not accept assets from non-borrowers');
      else if (liquid + other + retirement < CALC_CONSTANTS.ASSET_MIN_THRESHOLD) {
        msgs.push('A minimum of $500,000 is required');
      }

      if (!hist12mo) msgs.push('Missing data entry: 12-month account history required');
      else if (hist12mo === 'No') msgs.push('Most recent 12-month account history is required');

      return msgs.join(' | ') || '';
    },

    /**
     * GSE scenario support (Fannie/Freddie research tool): LTV% from loan amount and purchase price.
     * @param {number[]} values [loanAmount, purchasePrice]
     */
    gseLtvPercent(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const loan = toNumber(values[0], ctx, { invalidValue });
      const price = toNumber(values[1], ctx, { invalidValue });
      if (loan === null || price === null) return null;
      if (price <= 0) return 0;
      return round2((loan / price) * 100);
    },

    /**
     * GSE scenario support: CLTV% from first lien + subordinate liens over purchase price.
     * @param {number[]} values [loanAmount, subordinateFinancing, purchasePrice]
     */
    gseCltvPercent(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const loan = toNumber(values[0], ctx, { invalidValue });
      const rawSub = toNumber(values[1], ctx, { invalidValue });
      const price = toNumber(values[2], ctx, { invalidValue });
      if (loan === null || rawSub === null || price === null) return null;
      const sub = Math.max(0, rawSub);
      if (price <= 0) return 0;
      return round2(((loan + sub) / price) * 100);
    },

    /**
     * GSE scenario support: borrower qualifying income as a percent of area median income (AMI).
     * Returns '' when AMI is blank or zero (or null in strict mode for invalid inputs).
     * @param {number[]} values [annualIncome, areaMedianIncome]
     */
    gseAmiPercent(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const income = toNumber(values[0], ctx, { invalidValue });
      const ami = toNumber(values[1], ctx, { invalidValue });
      if (income === null || ami === null) return null;
      if (!(ami > 0)) return '';
      return round2((income / ami) * 100);
    },

    /**
     * Compare loan amount to one conforming limit for the subject unit count (FHFA / county).
     * @param {number[]} values [loanAmount, conformingLimit]
     * @returns {'within-limit'|'above-limit'|'unknown'}
     */
    gseConformingBand(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const loan = toNumber(values[0], ctx, { invalidValue });
      const limit = toNumber(values[1], ctx, { invalidValue });
      if (loan === null || limit === null) return 'unknown';
      if (!(limit > 0)) return 'unknown';
      return loan <= limit ? 'within-limit' : 'above-limit';
    },

    /**
     * Coarse risk tier for UI coloring only (not underwriting).
     * @param {number[]} values [dti, reservesMonths, ltv]
     */
    gseScenarioRiskLevel(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const dti = toNumber(values[0], ctx, { invalidValue });
      const reserves = toNumber(values[1], ctx, { invalidValue });
      const ltv = toNumber(values[2], ctx, { invalidValue });
      if (dti === null || reserves === null || ltv === null) return null;
      let pts = 0;
      if (dti >= 45) pts += 2;
      else if (dti >= 40) pts += 1;
      if (reserves < 2) pts += 2;
      else if (reserves < 4) pts += 1;
      if (ltv > 95) pts += 2;
      else if (ltv > 90) pts += 1;
      if (pts >= 4) return 'high';
      if (pts >= 2) return 'medium';
      return 'low';
    },

    /**
     * Fully amortizing monthly principal + interest.
     * @param {number[]} values [loanAmount, annualRatePercent, termMonths]
     */
    monthlyPrincipalInterest(values = [], ctx) {
      const strict = isStrictNumericParsing(ctx);
      const invalidValue = strict ? null : 0;
      const loan = toNumber(values[0], ctx, { invalidValue });
      const rate = toNumber(values[1], ctx, { invalidValue });
      const rawTerm = toNumber(values[2], ctx, { invalidValue });
      if (loan === null || rate === null || rawTerm === null) return null;
      const term = Math.trunc(rawTerm);
      if (!(loan > 0) || !(term > 0)) return 0;
      const r = rate / 100 / 12;
      if (r === 0) return round2(loan / term);
      const growth = Math.pow(1 + r, term);
      return round2((loan * r * growth) / (growth - 1));
    },

    /**
     * Shift a calendar date by business days (negative counts backward). Sundays never count;
     * Saturdays count only when the third value is true. Federal holidays are not modeled.
     * @param {Array} values [isoDate 'YYYY-MM-DD', days, saturdayCounts]
     * @returns {string} ISO date or '' for invalid input
     */
    addBusinessDays(values = [], ctx) {
      const m = String(values[0] ?? '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return '';
      const ms = makeValidatedUtcMs(Number(m[1]), Number(m[2]), Number(m[3]));
      if (ms === null) return '';
      const dt = new Date(ms);
      const strict = isStrictNumericParsing(ctx);
      const rawDays = toNumber(values[1], ctx, { invalidValue: strict ? null : 0 });
      if (rawDays === null) return '';
      const days = Math.trunc(rawDays);
      const saturdayCounts = values[2] === true || values[2] === 'true';
      const step = days < 0 ? -1 : 1;
      let left = Math.abs(days);
      while (left > 0) {
        dt.setUTCDate(dt.getUTCDate() + step);
        const dow = dt.getUTCDay();
        if (dow === 0 || (dow === 6 && !saturdayCounts)) continue;
        left -= 1;
      }
      return dt.toISOString().slice(0, 10);
    },

    /**
     * Unit Test COMPARE: parse Encompass-style date strings to UTC midnight ms (calendar day).
     * @param {*} value
     * @returns {number|null}
     */
    parseUnitTestDateMs,

    /**
     * Unit Test COMPARE: numeric tolerance (default 2-decimal money-style).
     * @param {*} actual
     * @param {*} expected
     * @param {{ epsilon?: number }} [opts]
     */
    approxEqual(actual, expected, opts = {}) {
      const epsilon = opts.epsilon ?? 0.005;
      const a = toNumber(actual, null, { invalidValue: NaN });
      const b = toNumber(expected, null, { invalidValue: NaN });
      if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
      return Math.abs(a - b) <= epsilon;
    },

    /**
     * Nearest-cent conversion (symmetric half-away-from-zero). Integer cents are the
     * exact money representation — GPU f32 dollar floats are not.
     * @param {*} value dollars
     * @returns {number} integer cents
     */
    dollarsToCents,

    /**
     * @param {*} cents integer cents
     * @returns {number} dollars (binary64 of n/100; exact for integer cents)
     */
    centsToDollars,

    /**
     * True floor to whole-dollar cents (matches minRoundDown / roundDown on dollars).
     * @param {number} cents
     */
    floorToDollarCents,

    /**
     * Symmetric half-away-from-zero round(a * b / denom).
     * Uses BigInt for exact integer arithmetic when available.
     */
    roundHalfUpMulDiv,

    /**
     * f32 stand-in for multiplyPercentage (WebGPU default float). Heuristic only.
     */
    multiplyPercentageF32(values = []) {
      const base = Math.fround(toNumber(values[0]));
      const pct = Math.fround(toNumber(values[1]));
      const prod = Math.fround(Math.fround(base * pct) / Math.fround(100));
      const asCents = Math.fround(prod * Math.fround(100));
      return Math.fround(Math.round(asCents) / 100);
    },

    /**
     * Canned G24 × 1.75% where integer cents and f32 rounded cents disagree by 1¢.
     * Not HUD policy — documents why dollar f32 is unsafe at FHA scale.
     */
    FHA_F32_UFMIP_DIVERGENCE: {
      g24Dollars: 300000.27,
      d29: 1.75,
      integerCents: 525000
    },

    /**
     * FHA Streamline loan-amount chain in integer cents (and g33 in whole ratio hundredths).
     * UFMIP: round_half_up(g24Cents * pctBps / 10000) with 1.75% → 175 bps.
     * Note: d29 is rounded to 2 decimal places (basis points) via dollarsToCents;
     * g33Hundredths is kept as integer percent points (e.g. 50 for 50%) for WebGPU parity.
     * Not HUD-certified; matches the DAG in createFHACalculatorConfig.
     * @param {{ g7?:*, g8?:*, g9?:*, g12?:*, g13?:*, g14?:*, d29?:* }} input dollars
     */
    fhaLoanAmountIntegerCents(input = {}) {
      const g7 = dollarsToCents(input.g7);
      const g8 = dollarsToCents(input.g8);
      const g9 = dollarsToCents(input.g9);
      const g12 = dollarsToCents(input.g12);
      const g13 = dollarsToCents(input.g13);
      const g14 = dollarsToCents(input.g14);
      const pctBps = dollarsToCents(input.d29);
      const g15 = g12 + g13 + g14;
      const g18 = g15;
      const g19 = g9;
      const g20 = g18 - g19;
      const g22 = g8;
      const g24 = floorToDollarCents(Math.min(g20, g22));
      const g28 = g24;
      const e29 = roundHalfUpMulDiv(g24, pctBps, 10000);
      const g29 = floorToDollarCents(e29);
      const g30 = g28 + g29;
      const g33Hundredths = g7 === 0 ? 0 : roundHalfUpMulDiv(g24, 100, g7);
      return {
        g7,
        g8,
        g9,
        g12,
        g13,
        g14,
        pctBps,
        g15,
        g18,
        g19,
        g20,
        g22,
        g24,
        g28,
        e29,
        g29,
        g30,
        g33Hundredths
      };
    }
  };

  if (global) {
    global.calcMath = calcMath;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = calcMath;
  }
})(typeof window !== 'undefined' ? window : globalThis);
