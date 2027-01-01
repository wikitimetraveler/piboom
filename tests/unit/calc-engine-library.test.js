/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';
import '../../public/shared/calcEngineLibrary.js';

const { calcMath } = globalThis;

describe('calcEngineLibrary helpers', () => {
  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-02-01T00:00:00Z'));
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test('exposes frozen policy constants', () => {
    expect(calcMath.CONSTANTS.ASSET_MIN_THRESHOLD).toBe(500000);
    expect(calcMath.CONSTANTS.DEFAULT_MAX_DTI_RATIO).toBe(0.43);
    expect(calcMath.CONSTANTS.RET_AGE_THRESHOLD_YEARS).toBe(56.9);
    expect(Object.isFrozen(calcMath.CONSTANTS)).toBe(true);
  });

  test('sumRounded returns a rounded sum', () => {
    expect(calcMath.sumRounded([1.005, 2.005])).toBe(3.01);
  });

  test('sumRounded handles negative and large-magnitude half-cents symmetrically', () => {
    expect(calcMath.sumRounded([-1.005])).toBe(-1.01);
    expect(calcMath.sumRounded([300000.005])).toBe(300000.01);
    expect(calcMath.sumRounded([35.855])).toBe(35.86);
    expect(Object.is(calcMath.sumRounded([-0]), 0)).toBe(true);
  });

  test('currency and comma-formatted strings parse cleanly in compat mode and reject in strict mode', () => {
    expect(calcMath.sumRounded(['$1,200.50', '300.25'])).toBe(1500.75);
    expect(calcMath.gseLtvPercent(['$380,000', '$400,000'])).toBe(95);
    expect(calcMath.sumRounded(['$1,200.50', '300.25'], { meta: { strictNumericParsing: true } })).toBeNull();
    expect(calcMath.gseLtvPercent(['$380,000', '400000'], { meta: { strictNumericParsing: true } })).toBeNull();
  });

  test('subtractRounded handles 1, 2, and N operands', () => {
    expect(calcMath.subtractRounded([100])).toBe(100);
    expect(calcMath.subtractRounded([100, 35.25])).toBe(64.75);
    expect(calcMath.subtractRounded([100, 20, 15.5])).toBe(64.5);
    expect(calcMath.subtractRounded([])).toBe(0);
  });

  test('multiplyPercentage, annualToMonthly, calculateMinIncome, supportablePaymentRounded', () => {
    expect(calcMath.multiplyPercentage([300000, 1.75])).toBe(5250);
    expect(calcMath.annualToMonthly([120000])).toBe(10000);
    expect(calcMath.calculateMinIncome([4300])).toBe(10000);
    // 100k amortized at 3% APR (0.0025/mo) over 84 months
    expect(calcMath.supportablePaymentRounded([100000])).toBe(1321.33);
  });

  test('maxUFMPamount / maxUfmipAmount alias and division guard', () => {
    expect(calcMath.maxUfmipAmount).toBe(calcMath.maxUFMPamount);
    const val = calcMath.maxUFMPamount([300000, 0.0175]);
    expect(val).toBeCloseTo(5159.7, 2);
    expect(calcMath.maxUFMPamount([100000, -1])).toBe('');
    expect(calcMath.maxUFMPamount([100000, -1], { meta: { strictNumericParsing: true } })).toBeNull();
  });

  test('newUfmipFactor compares UTC calendar days across ISO and slash formats', () => {
    expect(calcMath.newUfmipFactor(['2009-05-30'])).toBe(0.01);
    expect(calcMath.newUfmipFactor(['05/30/2009'])).toBe(0.01);
    expect(calcMath.newUfmipFactor(['2009-05-31'])).toBe(0.0175);
    expect(calcMath.newUfmipFactor(['05/31/2009'])).toBe(0.0175);
    expect(calcMath.newUfmipFactor([''])).toBe(0);
    expect(calcMath.newUfmipFactor(['not-a-date'])).toBe(0);
  });

  test('ageBasedRetFactor returns 1.0 for age over threshold and supports ctx.asOfDate', () => {
    expect(calcMath.ageBasedRetFactor(['1960-01-01'])).toBe(1.0);
    expect(calcMath.ageBasedRetFactor(['1975-01-01'], { asOfDate: '2026-02-01' })).toBe(0.7);
    expect(calcMath.ageBasedRetFactor(['1969-01-01'], { asOfDate: '2026-02-01' })).toBe(1.0);
    expect(calcMath.ageBasedRetFactor(['1970-01-01'], { asOfDate: '2026-02-01' })).toBe(0.7);
  });

  test('ageBasedRetFactor returns 0.7 for missing or invalid dates', () => {
    expect(calcMath.ageBasedRetFactor([''])).toBe(0.7);
    expect(calcMath.ageBasedRetFactor(['not-a-date'])).toBe(0.7);
  });

  test('parseUnitTestDateMs returns UTC midnight ms and rejects invalid calendar dates', () => {
    expect(calcMath.parseUnitTestDateMs('2025-01-15')).toBe(Date.UTC(2025, 0, 15));
    expect(calcMath.parseUnitTestDateMs('01/15/2025')).toBe(Date.UTC(2025, 0, 15));
    expect(calcMath.parseUnitTestDateMs('2025-01-15T23:59:59Z')).toBe(Date.UTC(2025, 0, 15));
    expect(calcMath.parseUnitTestDateMs('2026-02-30')).toBeNull();
    expect(calcMath.parseUnitTestDateMs('')).toBeNull();
  });

  test('approxEqual handles numeric strings, epsilon, and invalid values', () => {
    expect(calcMath.approxEqual('1.004', 1.0)).toBe(true);
    expect(calcMath.approxEqual(1.02, 1.0, { epsilon: 0.01 })).toBe(false);
    expect(calcMath.approxEqual('', 0)).toBe(false);
    expect(calcMath.approxEqual('abc', 'abc')).toBe(false);
  });

  test('minAssetsPass returns PASS/FAIL based on threshold', () => {
    expect(calcMath.minAssetsPass([300000, 150000, 100000, 20000])).toBe('PASS');
    expect(calcMath.minAssetsPass([100000, 100000, 100000, 20000])).toBe('FAIL');
  });

  test('messagesC31C32 returns missing data messages', () => {
    const message = calcMath.messagesC31C32(['', '', 10000, 10000, 10000]);
    expect(message).toContain('Confirmation Required');
    expect(message).toContain('Missing data entry: 12-month account history required');
  });

  test('gseLtvPercent', () => {
    expect(calcMath.gseLtvPercent([380000, 400000])).toBe(95);
    expect(calcMath.gseLtvPercent([100, 0])).toBe(0);
  });

  test('gseCltvPercent adds subordinate liens to the first lien', () => {
    expect(calcMath.gseCltvPercent([725000, 12200, 760000])).toBe(97);
    expect(calcMath.gseCltvPercent(['380000', '', '400000'])).toBe(95);
    expect(calcMath.gseCltvPercent([380000, -5000, 400000])).toBe(95);
    expect(calcMath.gseCltvPercent([380000, 20000, 0])).toBe(0);
  });

  test('gseAmiPercent divides income by area median income', () => {
    expect(calcMath.gseAmiPercent([85000, 109000])).toBe(77.98);
    expect(calcMath.gseAmiPercent(['85000', '100000'])).toBe(85);
    expect(calcMath.gseAmiPercent([85000, ''])).toBe('');
    expect(calcMath.gseAmiPercent([85000, 0])).toBe('');
  });

  test('monthlyPrincipalInterest amortizes a fixed-rate loan', () => {
    expect(calcMath.monthlyPrincipalInterest([300000, 6.5, 360])).toBe(1896.2);
    expect(calcMath.monthlyPrincipalInterest(['200000', '0', '240'])).toBe(833.33);
    expect(calcMath.monthlyPrincipalInterest([0, 6.5, 360])).toBe(0);
    expect(calcMath.monthlyPrincipalInterest([300000, 6.5, 0])).toBe(0);
  });

  test('addBusinessDays skips Sundays, optionally Saturdays, and rejects invalid dates', () => {
    expect(calcMath.addBusinessDays(['2026-10-05', 3, false])).toBe('2026-10-08');
    expect(calcMath.addBusinessDays(['2026-10-08', 3, false])).toBe('2026-10-13');
    expect(calcMath.addBusinessDays(['2026-10-08', 3, true])).toBe('2026-10-12');
    expect(calcMath.addBusinessDays(['2026-10-13', -3, true])).toBe('2026-10-09');
    expect(calcMath.addBusinessDays(['2026-10-13', -3, false])).toBe('2026-10-08');
    expect(calcMath.addBusinessDays(['10/13/2026', 3])).toBe('');
    expect(calcMath.addBusinessDays(['2026-02-30', 3])).toBe('');
  });

  test('gseConformingBand', () => {
    expect(calcMath.gseConformingBand([500000, 806500])).toBe('within-limit');
    expect(calcMath.gseConformingBand([900000, 806500])).toBe('above-limit');
    expect(calcMath.gseConformingBand([500000, 0])).toBe('unknown');
  });

  test('gseScenarioRiskLevel', () => {
    expect(calcMath.gseScenarioRiskLevel([38, 6, 80])).toBe('low');
    expect(calcMath.gseScenarioRiskLevel([43, 2, 91])).toBe('medium');
    expect(calcMath.gseScenarioRiskLevel([46, 1, 96])).toBe('high');
  });

  test('calculateDTI uses ctx additional grossMonthly override when present', () => {
    const value = calcMath.calculateDTI([3000, 5000], { additionalData: { grossMonthly: 10000 } });
    expect(value).toBe(30);
  });

  test('calculateDTI returns empty string when income is zero', () => {
    expect(calcMath.calculateDTI([1000, 0], {})).toBe('');
  });

  test('divideRounded returns empty string when dividing by zero', () => {
    expect(calcMath.divideRounded([1000, 0])).toBe('');
  });

  test('divideRounded keeps permissive parsing by default', () => {
    expect(calcMath.divideRounded(['12abc', 3], {})).toBe(4);
  });

  test('strictNumericParsing is enforced across numeric helpers', () => {
    const strict = { meta: { strictNumericParsing: true } };
    expect(calcMath.divideRounded(['12abc', 3], strict)).toBeNull();
    expect(calcMath.divideRounded([1000, 0], strict)).toBeNull();
    expect(calcMath.calculateDTI([1000, 0], strict)).toBeNull();
    expect(calcMath.sumRounded(['10', '20abc'], strict)).toBeNull();
    expect(calcMath.subtractRounded(['100', 'bad'], strict)).toBeNull();
    expect(calcMath.multiplyRounded(['10', 'bad'], strict)).toBeNull();
    expect(calcMath.multiplyPercentage(['100', '1.5%'], strict)).toBeNull();
    expect(calcMath.annualToMonthly(['bad'], strict)).toBeNull();
    expect(calcMath.calculateMinIncome(['bad'], strict)).toBeNull();
    expect(calcMath.gseLtvPercent(['bad', 400000], strict)).toBeNull();
    expect(calcMath.gseCltvPercent([300000, 'bad', 400000], strict)).toBeNull();
    expect(calcMath.gseAmiPercent([85000, 'bad'], strict)).toBeNull();
    expect(calcMath.gseScenarioRiskLevel([40, 'bad', 80], strict)).toBeNull();
    expect(calcMath.monthlyPrincipalInterest([300000, 'bad', 360], strict)).toBeNull();
    expect(calcMath.minAssetsPass([300000, 'bad', 100000, 20000], strict)).toBeNull();
    expect(calcMath.supportablePaymentRounded(['bad'], strict)).toBeNull();
    expect(calcMath.sumInputs(['10', '20abc'], strict)).toBeNull();
  });
});

describe('calcMath integer cents (FHA Streamline)', () => {
  test('dollarsToCents / centsToDollars round-trip 2-decimal dollars including negatives', () => {
    expect(calcMath.dollarsToCents(12.34)).toBe(1234);
    expect(calcMath.centsToDollars(1234)).toBe(12.34);
    expect(calcMath.dollarsToCents(-12.345)).toBe(-1235);
    expect(calcMath.dollarsToCents(300000.005)).toBe(30000001);
    expect(calcMath.dollarsToCents('$1,234.56')).toBe(123456);
    expect(calcMath.dollarsToCents('')).toBe(0);
  });

  test('floorToDollarCents matches minRoundDown / roundDown on positive and negative dollars', () => {
    expect(calcMath.floorToDollarCents(12345)).toBe(12300);
    expect(calcMath.minRoundDown([123.45, 200])).toBe(123);
    expect(calcMath.floorToDollarCents(-150)).toBe(-200);
    expect(calcMath.roundDown([-1.5])).toBe(-2);
    expect(calcMath.minRoundDown([-1.5, 200])).toBe(-2);
  });

  test('roundHalfUpMulDiv handles odd denominators and negative inputs accurately', () => {
    expect(calcMath.roundHalfUpMulDiv(1, 1, 3)).toBe(0);
    expect(calcMath.roundHalfUpMulDiv(1, 2, 3)).toBe(1);
    expect(calcMath.roundHalfUpMulDiv(2, 1, 5)).toBe(0);
    expect(calcMath.roundHalfUpMulDiv(3, 1, 5)).toBe(1);
    expect(calcMath.roundHalfUpMulDiv(-3, 1, 2)).toBe(-2);
    expect(calcMath.roundHalfUpMulDiv(3, -1, 2)).toBe(-2);
    expect(Object.is(calcMath.roundHalfUpMulDiv(0, 175, 10000), 0)).toBe(true);
  });

  test('fhaLoanAmountIntegerCents add/sub/copy and floor-to-dollar', () => {
    const out = calcMath.fhaLoanAmountIntegerCents({
      g7: 400000,
      g8: 350000.99,
      g9: 1000,
      g12: 5000.1,
      g13: 2500.2,
      g14: 1000.3,
      d29: 1.75
    });
    expect(out.g15).toBe(500010 + 250020 + 100030);
    expect(out.g18).toBe(out.g15);
    expect(out.g19).toBe(100000);
    expect(out.g20).toBe(out.g15 - out.g19);
    expect(out.g22).toBe(35000099);
    expect(out.g24).toBe(calcMath.floorToDollarCents(Math.min(out.g20, out.g22)));
    expect(out.g24 % 100).toBe(0);
    expect(out.g24).toBeGreaterThan(0);
    expect(out.g28).toBe(out.g24);
    expect(out.g29).toBe(calcMath.floorToDollarCents(out.e29));
    expect(out.g30).toBe(out.g28 + out.g29);
  });

  test('UFMIP uses round_half_up(g24 * 175 / 10000)', () => {
    const e29 = calcMath.roundHalfUpMulDiv(1000000, 175, 10000);
    expect(e29).toBe(17500);
    const out = calcMath.fhaLoanAmountIntegerCents({
      g7: 10000,
      g8: 10000,
      g9: 0,
      g12: 10000,
      g13: 0,
      g14: 0,
      d29: 1.75
    });
    expect(out.pctBps).toBe(175);
    expect(out.g24).toBe(1000000);
    expect(out.e29).toBe(17500);
  });

  test('g33 hundredths is scaled ratio; zero G7 is 0', () => {
    const out = calcMath.fhaLoanAmountIntegerCents({
      g7: 200000,
      g8: 100000,
      g9: 0,
      g12: 100000,
      g13: 0,
      g14: 0,
      d29: 0
    });
    expect(out.g33Hundredths).toBe(50);
    const zeroBase = calcMath.fhaLoanAmountIntegerCents({
      g7: 0,
      g8: 100,
      g9: 0,
      g12: 50,
      g13: 0,
      g14: 0,
      d29: 0
    });
    expect(zeroBase.g33Hundredths).toBe(0);
  });

  test('f32 UFMIP diverges from integer cents on canned G24 × 1.75%', () => {
    const { g24Dollars, d29, integerCents } = calcMath.FHA_F32_UFMIP_DIVERGENCE;
    expect(calcMath.roundHalfUpMulDiv(calcMath.dollarsToCents(g24Dollars), 175, 10000)).toBe(
      integerCents
    );
    const f32Dollars = calcMath.multiplyPercentageF32([g24Dollars, d29]);
    const f32Cents = Math.round(f32Dollars * 100 + Number.EPSILON);
    expect(f32Cents).not.toBe(integerCents);
    expect(f32Cents - integerCents).toBe(1);
  });
});
