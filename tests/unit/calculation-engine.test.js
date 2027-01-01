/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';
import '../../public/shared/calcEngineLibrary.js';
import '../../public/shared/calculationEngine.js';

const {
  CalculationsEngine,
  createAssetQualifierConfig,
  createDTICalculatorConfig,
  createFHACalculatorConfig,
  createGseScenarioConfig,
  createLoanFlightSimConfig,
} = globalThis;

function makeMockField(id, value = '') {
  const listeners = new Map();
  return {
    id,
    value,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    listenerCount(type) {
      return listeners.get(type)?.size || 0;
    },
  };
}

describe('calculationEngine factory configs', () => {
  test('createDTICalculatorConfig wires housing, debts, DTI, and min income', () => {
    const config = createDTICalculatorConfig({ prefix: 'dti' });
    const byResult = Object.fromEntries(config.groups.map((g) => [g.resultId, g]));
    expect(config.groups).toHaveLength(7);
    expect(byResult.dti_monthly_income_calc.calculation).toBe('annualToMonthly');
    expect(byResult.dti_front_end.additionalInputIds.grossMonthly).toBe('dti_gross_monthly');
    expect(byResult.dti_back_end.inputIds).toEqual(['dti_total_monthly_payment', 'dti_monthly_income_calc']);
    expect(byResult.dti_min_income_needed.calculation).toBe('calculateMinIncome');
  });

  test('createFHACalculatorConfig builds 11 groups ending at g30 and g33', () => {
    const config = createFHACalculatorConfig({ prefix: 'fs' });
    const byResult = Object.fromEntries(config.groups.map((g) => [g.resultId, g]));
    expect(config.groups).toHaveLength(11);
    expect(byResult.fs_g24.calculation).toBe('minRoundDown');
    expect(byResult.fs_e29.calculation).toBe('multiplyPercentage');
    expect(byResult.fs_g30.inputIds).toEqual(['fs_g28', 'fs_g29']);
    expect(byResult.fs_g33.calculation).toBe('divideRounded');
  });

  test('createLoanFlightSimConfig builds 9 groups wired to calcMath helpers', () => {
    const config = createLoanFlightSimConfig({ prefix: 'lfs' });
    const byResult = Object.fromEntries(config.groups.map((g) => [g.resultId, g]));
    expect(config.groups).toHaveLength(9);
    expect(byResult.lfsPi.calculation).toBe('monthlyPrincipalInterest');
    expect(byResult.lfsBackDti.calculation).toBe('calculateDTI');
    expect(byResult.lfsRisk.calculation).toBe('gseScenarioRiskLevel');
  });
});

describe('calculationEngine GSE scenario config', () => {
  function makeFields(overrides = {}) {
    const values = {
      loanAmount: '725000',
      subordinateFinancing: '12200',
      purchasePrice: '760000',
      ltv: '',
      cltv: '',
      income: '85000',
      areaMedianIncome: '109000',
      amiPercent: '',
      dti: '43',
      reservesMonths: '2',
      gseLimitAmount: '',
      gseLiveRisk: '',
      gseLiveConforming: '',
      ...overrides
    };
    return Object.fromEntries(
      Object.entries(values).map(([id, value]) => [id, makeMockField(id, value)])
    );
  }

  function withEngine(fields, fn) {
    const originalDocument = globalThis.document;
    globalThis.document = { getElementById: (id) => fields[id] || null };
    try {
      const engine = new CalculationsEngine(createGseScenarioConfig(), {
        math: globalThis.calcMath,
        debounceMs: 0,
        listenToChange: false
      });
      fn(engine);
    } finally {
      globalThis.document = originalDocument;
    }
  }

  test('wires LTV, CLTV, AMI, risk, and conforming groups to calcMath helpers', () => {
    const byResult = Object.fromEntries(createGseScenarioConfig().groups.map((g) => [g.resultId, g]));
    expect(byResult.ltv.calculation).toBe('gseLtvPercent');
    expect(byResult.cltv.inputIds).toEqual(['loanAmount', 'subordinateFinancing', 'purchasePrice']);
    expect(byResult.amiPercent.calculation).toBe('gseAmiPercent');
    expect(byResult.gseLiveRisk.inputIds).toContain('ltv');
    expect(byResult.gseLiveConforming.inputIds).toEqual(['loanAmount', 'gseLimitAmount']);
  });

  test('recalculates derived scenario fields and cascades LTV into risk', () => {
    const fields = makeFields();
    withEngine(fields, (engine) => {
      engine.recalculateAll();
      expect(fields.ltv.value).toBe('95.39');
      expect(fields.cltv.value).toBe('97');
      expect(fields.amiPercent.value).toBe('77.98');
      expect(fields.gseLiveRisk.value).toBe('high');
      expect(fields.gseLiveConforming.value).toBe('unknown');

      fields.loanAmount.value = '600000';
      engine.recalculate('ltv');
      expect(fields.ltv.value).toBe('78.95');
      expect(fields.gseLiveRisk.value).toBe('medium');

      fields.gseLimitAmount.value = '1209750';
      engine.recalculate('gseLiveConforming');
      expect(fields.gseLiveConforming.value).toBe('within-limit');

      fields.loanAmount.value = '1300000';
      engine.recalculate('gseLiveConforming');
      expect(fields.gseLiveConforming.value).toBe('above-limit');
    });
  });

  test('blank area median income leaves AMI % empty', () => {
    const fields = makeFields({ areaMedianIncome: '' });
    withEngine(fields, (engine) => {
      engine.recalculateAll();
      expect(fields.amiPercent.value).toBe('');
    });
  });
});

describe('calculationEngine asset qualifier config', () => {
  test('builds expected asset qualifier groups', () => {
    const config = createAssetQualifierConfig({ prefix: 'aq' });
    expect(config.groups).toHaveLength(10);

    const groupByResult = Object.fromEntries(
      config.groups.map((group) => [group.resultId, group]),
    );

    expect(groupByResult.aq_cat1_eligible.calculation).toBe('multiplyRounded');
    expect(groupByResult.aq_cat2_eligible.calculation).toBe('multiplyRounded');
    expect(groupByResult.aq_ret_factor.calculation).toBe('ageBasedRetFactor');
    expect(groupByResult.aq_ret_eligible.calculation).toBe('multiplyRounded');
    expect(groupByResult.aq_total_eligible_assets.calculation).toBe('sumRounded');
    expect(groupByResult.aq_required_reserves.calculation).toBe('multiplyRounded');
    expect(groupByResult.aq_min_assets_result.calculation).toBe('minAssetsPass');
    expect(groupByResult.aq_net_eligible_assets.calculation).toBe('subtractRounded');
    expect(groupByResult.aq_supportable_payment.calculation).toBe('supportablePaymentRounded');
    expect(groupByResult.aq_messages.calculation).toBe('messagesC31C32');
  });

  test('respects custom IDs', () => {
    const config = createAssetQualifierConfig({
      prefix: 'custom',
      customIds: {
        liquidAssets: 'liquid_assets_custom',
        messages: 'messages_custom',
      },
    });

    const groupByResult = Object.fromEntries(
      config.groups.map((group) => [group.resultId, group]),
    );

    expect(groupByResult.custom_cat1_eligible.inputIds).toContain('liquid_assets_custom');
    expect(groupByResult.messages_custom.calculation).toBe('messagesC31C32');
  });
});

describe('CalculationsEngine DAG-lite topological propagation', () => {
  test('recomputes a shared downstream node once in diamond DAG with fresh inputs', () => {
    const originalDocument = globalThis.document;
    const fields = {
      x: makeMockField('x', '1'),
      r1: makeMockField('r1', ''),
      r2: makeMockField('r2', ''),
      r3: makeMockField('r3', ''),
      r4: makeMockField('r4', ''),
    };

    globalThis.document = {
      getElementById(id) {
        return fields[id] || null;
      },
    };

    const math = {
      copyValue(values = []) {
        return Number(values[0] || 0);
      },
      sumRounded(values = []) {
        return values.reduce((sum, value) => sum + Number(value || 0), 0);
      },
    };

    const config = {
      groups: [
        // Intentionally out of order to verify topological sorting
        { inputIds: ['r2', 'r3'], resultId: 'r4', calculation: 'sumRounded' },
        { inputIds: ['r1'], resultId: 'r3', calculation: 'copyValue' },
        { inputIds: ['r1'], resultId: 'r2', calculation: 'copyValue' },
        { inputIds: ['x'], resultId: 'r1', calculation: 'copyValue' },
      ],
    };

    const seen = [];
    try {
      const engine = new CalculationsEngine(config, {
        math,
        debounceMs: 0,
        listenToChange: false,
        enableDagLite: true,
        onCellComputed(evt) {
          seen.push(evt.resultId);
        },
      });

      engine.recalculateAll();
      expect(fields.r4.value).toBe('2');
      expect(seen).toHaveLength(4);
      expect(seen[0]).toBe('r1');
      expect(seen[3]).toBe('r4');
      expect(new Set(seen)).toEqual(new Set(['r1', 'r2', 'r3', 'r4']));

      seen.length = 0;
      fields.x.value = '2';
      engine.updateResult('copyValue', 'r1');

      expect(seen).toHaveLength(4);
      expect(seen[0]).toBe('r1');
      expect(seen[3]).toBe('r4');
      expect(new Set(seen)).toEqual(new Set(['r1', 'r2', 'r3', 'r4']));
      expect(seen.filter((id) => id === 'r4')).toHaveLength(1);
      expect(fields.r4.value).toBe('4');
    } finally {
      globalThis.document = originalDocument;
    }
  });

  test('recalculateAll handles out-of-order config even when enableDagLite is false', () => {
    const originalDocument = globalThis.document;
    const fields = {
      x: makeMockField('x', '5'),
      a: makeMockField('a', ''),
      b: makeMockField('b', ''),
    };
    globalThis.document = { getElementById: (id) => fields[id] || null };

    const math = {
      copyValue: (v) => Number(v[0] || 0),
      double: (v) => Number(v[0] || 0) * 2,
    };

    const config = {
      groups: [
        { inputIds: ['a'], resultId: 'b', calculation: 'double' },
        { inputIds: ['x'], resultId: 'a', calculation: 'copyValue' },
      ],
    };

    try {
      const engine = new CalculationsEngine(config, {
        math,
        debounceMs: 0,
        listenToChange: false,
        enableDagLite: false,
      });
      engine.recalculateAll();
      expect(fields.a.value).toBe('5');
      expect(fields.b.value).toBe('10');
    } finally {
      globalThis.document = originalDocument;
    }
  });

  test('detects cycles, terminates safely, and reports them in getDiagnostics', () => {
    const originalDocument = globalThis.document;
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const fields = {
      seed: makeMockField('seed', '1'),
      a: makeMockField('a', '0'),
      b: makeMockField('b', '0'),
    };
    globalThis.document = { getElementById: (id) => fields[id] || null };

    const math = {
      addOne: (v) => Number(v[0] || 0) + 1,
    };

    const config = {
      groups: [
        { inputIds: ['b'], resultId: 'a', calculation: 'addOne' },
        { inputIds: ['a'], resultId: 'b', calculation: 'addOne' },
      ],
    };

    try {
      const engine = new CalculationsEngine(config, {
        math,
        debounceMs: 0,
        listenToChange: false,
        enableDagLite: true,
        maxCascadeDepth: 5,
      });
      const diag = engine.getDiagnostics();
      expect(diag.cycleNodes).toEqual(expect.arrayContaining(['a', 'b']));
      engine.recalculate('a');
      expect(fields.a.value).toBe('1');
      expect(fields.b.value).toBe('2');
    } finally {
      warnSpy.mockRestore();
      globalThis.document = originalDocument;
    }
  });

  test('respects maxCascadeDepth on long chains', () => {
    const originalDocument = globalThis.document;
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const fields = {
      n0: makeMockField('n0', '1'),
      n1: makeMockField('n1', ''),
      n2: makeMockField('n2', ''),
      n3: makeMockField('n3', ''),
    };
    globalThis.document = { getElementById: (id) => fields[id] || null };
    const math = { copyValue: (v) => Number(v[0] || 0) };
    const config = {
      groups: [
        { inputIds: ['n0'], resultId: 'n1', calculation: 'copyValue' },
        { inputIds: ['n1'], resultId: 'n2', calculation: 'copyValue' },
        { inputIds: ['n2'], resultId: 'n3', calculation: 'copyValue' },
      ],
    };

    try {
      const engine = new CalculationsEngine(config, {
        math,
        debounceMs: 0,
        listenToChange: false,
        maxCascadeDepth: 1,
      });
      engine.recalculate('n1');
      expect(fields.n1.value).toBe('1');
      expect(fields.n2.value).toBe('1');
      expect(fields.n3.value).toBe('');
      expect(warnSpy).toHaveBeenCalled();
    } finally {
      warnSpy.mockRestore();
      globalThis.document = originalDocument;
    }
  });
});

describe('CalculationsEngine lifecycle, diagnostics, formatting, and re-entry', () => {
  test('skips duplicate resultId and missing DOM nodes and exposes diagnostics', () => {
    const originalDocument = globalThis.document;
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const fields = {
      a: makeMockField('a', '10'),
      out: makeMockField('out', ''),
    };
    globalThis.document = { getElementById: (id) => fields[id] || null };

    const config = {
      groups: [
        { inputIds: ['a'], resultId: 'out', calculation: 'copyValue' },
        { inputIds: ['a'], resultId: 'out', calculation: 'copyValue' },
        { inputIds: ['missing_input'], resultId: 'missing_out', calculation: 'copyValue' },
      ],
    };

    try {
      const engine = new CalculationsEngine(config, {
        math: { copyValue: (v) => Number(v[0] || 0) },
        debounceMs: 0,
      });
      const diag = engine.getDiagnostics();
      expect(diag.validGroups).toEqual(['out']);
      expect(diag.duplicateResultIds).toEqual(['out']);
      expect(diag.skippedGroups).toHaveLength(2);
      expect(fields.a.listenerCount('input')).toBe(1);
      expect(fields.a.listenerCount('change')).toBe(1);
    } finally {
      errorSpy.mockRestore();
      warnSpy.mockRestore();
      globalThis.document = originalDocument;
    }
  });

  test('destroy removes all listeners and prevents subsequent updates', () => {
    const originalDocument = globalThis.document;
    const fields = {
      a: makeMockField('a', '10'),
      out: makeMockField('out', ''),
    };
    globalThis.document = { getElementById: (id) => fields[id] || null };

    try {
      const engine = new CalculationsEngine(
        { groups: [{ inputIds: ['a'], resultId: 'out', calculation: 'copyValue' }] },
        { math: { copyValue: (v) => Number(v[0] || 0) }, debounceMs: 0 }
      );
      expect(fields.a.listenerCount('input')).toBe(1);
      expect(fields.a.listenerCount('change')).toBe(1);

      engine.destroy();
      expect(fields.a.listenerCount('input')).toBe(0);
      expect(fields.a.listenerCount('change')).toBe(0);

      engine.recalculate('out');
      expect(fields.out.value).toBe('');
    } finally {
      globalThis.document = originalDocument;
    }
  });

  test('supports formatResult hook and textContent output elements', () => {
    const originalDocument = globalThis.document;
    const span = { id: 'out', textContent: '' };
    const fields = {
      a: makeMockField('a', '1896.2'),
      out: span,
    };
    globalThis.document = { getElementById: (id) => fields[id] || null };

    try {
      const engine = new CalculationsEngine(
        { groups: [{ inputIds: ['a'], resultId: 'out', calculation: 'copyValue' }] },
        {
          math: globalThis.calcMath,
          debounceMs: 0,
          listenToChange: false,
          formatResult: ({ raw }) => (typeof raw === 'number' ? raw.toFixed(2) : ''),
        }
      );
      engine.recalculateAll();
      expect(span.textContent).toBe('1896.20');
    } finally {
      globalThis.document = originalDocument;
    }
  });

  test('queues re-entrant root calls made inside onCellComputed', () => {
    const originalDocument = globalThis.document;
    const fields = {
      a: makeMockField('a', '2'),
      b: makeMockField('b', '3'),
      r1: makeMockField('r1', ''),
      r2: makeMockField('r2', ''),
    };
    globalThis.document = { getElementById: (id) => fields[id] || null };

    try {
      let triggered = false;
      const engine = new CalculationsEngine(
        {
          groups: [
            { inputIds: ['a'], resultId: 'r1', calculation: 'copyValue' },
            { inputIds: ['b'], resultId: 'r2', calculation: 'copyValue' },
          ],
        },
        {
          math: { copyValue: (v) => Number(v[0] || 0) },
          debounceMs: 0,
          listenToChange: false,
          onCellComputed(evt) {
            if (evt.resultId === 'r1' && !triggered) {
              triggered = true;
              engine.recalculate('r2');
            }
          },
        }
      );
      engine.recalculate('r1');
      expect(fields.r1.value).toBe('2');
      expect(fields.r2.value).toBe('3');
    } finally {
      globalThis.document = originalDocument;
    }
  });
});

describe('CalculationsEngine strict parsing and invalid boundary handling', () => {
  test('maps null helper outputs to empty string at result boundary', () => {
    const originalDocument = globalThis.document;
    const fields = {
      a: makeMockField('a', '10'),
      out: makeMockField('out', 'keep'),
    };

    globalThis.document = {
      getElementById(id) {
        return fields[id] || null;
      },
    };

    const math = {
      alwaysNull() {
        return null;
      },
    };

    const config = {
      groups: [{ inputIds: ['a'], resultId: 'out', calculation: 'alwaysNull' }],
    };

    try {
      const engine = new CalculationsEngine(config, {
        math,
        debounceMs: 0,
        listenToChange: false,
      });
      engine.recalculateAll();
      expect(fields.out.value).toBe('');
    } finally {
      globalThis.document = originalDocument;
    }
  });

  test('passes strictNumericParsing flag through ctx.meta', () => {
    const originalDocument = globalThis.document;
    const fields = {
      a: makeMockField('a', '10'),
      out: makeMockField('out', ''),
    };

    globalThis.document = {
      getElementById(id) {
        return fields[id] || null;
      },
    };

    const math = {
      strictFlagEcho(_values = [], ctx = {}) {
        return ctx?.meta?.strictNumericParsing ? 'strict' : 'compat';
      },
    };

    const config = {
      groups: [{ inputIds: ['a'], resultId: 'out', calculation: 'strictFlagEcho' }],
    };

    try {
      const compatEngine = new CalculationsEngine(config, {
        math,
        debounceMs: 0,
        listenToChange: false,
      });
      compatEngine.recalculateAll();
      expect(fields.out.value).toBe('compat');

      const strictEngine = new CalculationsEngine(config, {
        math,
        debounceMs: 0,
        listenToChange: false,
        strictNumericParsing: true,
      });
      strictEngine.recalculateAll();
      expect(fields.out.value).toBe('strict');
    } finally {
      globalThis.document = originalDocument;
    }
  });
});
