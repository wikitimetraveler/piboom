// calculationEngine.js
// ============================================================================
// Calculations Engine - Reusable Calculator Framework (DAG-lite enabled)
// ============================================================================
// @author David Lane
// @version 2.1.0
// ============================================================================

// Fallback to global calcMath if available; otherwise use empty object (caller can inject).
const __calcMath = (typeof calcMath !== 'undefined') ? calcMath : {};

class CalculationsEngine {
  constructor(
    config,
    {
      debounceMs = 50,
      math = __calcMath,
      strictNumericParsing = false,

      // DAG-lite knobs
      enableDagLite = true,
      maxCascadeDepth = 25,

      // Host-compat knobs (Encompass / embedded browsers can be quirky)
      listenToChange = true,      // add 'change' listeners alongside 'input'
      enableReentryGuard = true,  // queue root calls while cascading
      dropOnReentry = false,      // set true to restore legacy drop-while-computing behavior
      onCellComputed = null,      // ({ resultId, value, raw, calculation }) when a result value changes
      formatResult = null,        // ({ resultId, value, raw, calculation }) => string
      dispatchEvents = false      // dispatch input/change events on computed outputs
    } = {}
  ) {
    this.groups = config?.groups || [];
    this.inputElements = {}; // keyed by resultId
    this.debounceMs = debounceMs;
    this.math = math || (typeof window !== 'undefined' ? window.calcMath : {});
    this.strictNumericParsing = strictNumericParsing;

    // DAG-lite state
    this.enableDagLite = enableDagLite;
    this.maxCascadeDepth = maxCascadeDepth;
    this.dependentsByInputId = new Map(); // inputId -> Set(resultId)
    this._topoOrder = [];
    this._topoRank = new Map(); // resultId -> topo index
    this._cycleNodes = [];

    // Host safety & lifecycle
    this.listenToChange = listenToChange;
    this.enableReentryGuard = enableReentryGuard;
    this.dropOnReentry = dropOnReentry;
    this.onCellComputed = typeof onCellComputed === 'function' ? onCellComputed : null;
    this.formatResult = typeof formatResult === 'function' ? formatResult : null;
    this.dispatchEvents = Boolean(dispatchEvents);
    this._isComputing = false;
    this._pendingQueue = [];
    this._listeners = [];
    this._timers = new Set();
    this._destroyed = false;

    this._diagnostics = {
      validGroups: [],
      skippedGroups: [],
      duplicateResultIds: [],
      cycleNodes: [],
      topoOrder: []
    };

    this.initializeGroups();
  }

  initializeGroups() {
    this.groups.forEach(group => {
      if (!group || !group.resultId) {
        this._diagnostics.skippedGroups.push({ group, reason: 'missing-resultId' });
        console.error('Invalid group configuration:', group);
        return;
      }

      if (this.inputElements[group.resultId]) {
        this._diagnostics.duplicateResultIds.push(group.resultId);
        this._diagnostics.skippedGroups.push({ group, reason: 'duplicate-resultId' });
        console.warn('Duplicate resultId ignored:', group.resultId, group);
        return;
      }

      const inputIds = Array.isArray(group.inputIds) ? group.inputIds : [];
      const missingInputIds = inputIds.filter(id => !document.getElementById(id));
      const inputElements = inputIds.map(id => document.getElementById(id));
      const resultElement = document.getElementById(group.resultId);

      // Additional inputs (optional)
      const additionalInputElements = {};
      if (group.additionalInputIds) {
        Object.keys(group.additionalInputIds).forEach(key => {
          const element = document.getElementById(group.additionalInputIds[key]);
          if (element) additionalInputElements[key] = element;
        });
      }

      if (!inputElements.length || missingInputIds.length > 0 || !resultElement) {
        this._diagnostics.skippedGroups.push({
          group,
          reason: !resultElement ? 'missing-result-element' : 'missing-input-elements',
          missingInputIds,
          missingResultId: resultElement ? null : group.resultId
        });
        console.error('Invalid group configuration:', group);
        return;
      }

      this.inputElements[group.resultId] = {
        inputs: inputElements,
        result: resultElement,
        additionalInputs: additionalInputElements,
        groupConfig: group
      };
      this._diagnostics.validGroups.push(group.resultId);

      // Build reverse dependency index (inputId -> Set(resultId)) for topo sort & DAG-lite
      const allInputIds = [
        ...inputIds,
        ...(group.additionalInputIds ? Object.values(group.additionalInputIds) : [])
      ];
      allInputIds.forEach(inputId => this._addDependent(inputId, group.resultId));

      const debouncedUpdate = this.debounce(
        () => this.updateResult(group.calculation, group.resultId),
        this.debounceMs
      );

      // listeners for primary inputs
      inputElements.forEach(input => {
        this._attachListener(input, 'input', debouncedUpdate);
        if (this.listenToChange) this._attachListener(input, 'change', debouncedUpdate);
      });

      // listeners for additional inputs
      Object.values(additionalInputElements).forEach(input => {
        this._attachListener(input, 'input', debouncedUpdate);
        if (this.listenToChange) this._attachListener(input, 'change', debouncedUpdate);
      });
    });

    this._computeTopologicalOrder();
  }

  _computeTopologicalOrder() {
    const resultIds = Object.keys(this.inputElements);
    const resultSet = new Set(resultIds);
    const inDegree = new Map();
    const adj = new Map();

    resultIds.forEach(id => {
      inDegree.set(id, 0);
      adj.set(id, new Set());
    });

    resultIds.forEach(sourceId => {
      const deps = this.dependentsByInputId.get(sourceId);
      if (!deps) return;
      deps.forEach(targetId => {
        if (!resultSet.has(targetId)) return;
        const targets = adj.get(sourceId);
        if (!targets.has(targetId)) {
          targets.add(targetId);
          inDegree.set(targetId, (inDegree.get(targetId) || 0) + 1);
        }
      });
    });

    const queue = [];
    resultIds.forEach(id => {
      if ((inDegree.get(id) || 0) === 0) queue.push(id);
    });

    const order = [];
    let head = 0;
    while (head < queue.length) {
      const current = queue[head++];
      order.push(current);
      const targets = adj.get(current);
      if (!targets) continue;
      targets.forEach(targetId => {
        const nextDeg = (inDegree.get(targetId) || 0) - 1;
        inDegree.set(targetId, nextDeg);
        if (nextDeg === 0) queue.push(targetId);
      });
    }

    const cycleNodes = resultIds.filter(id => !order.includes(id));
    this._topoOrder = order;
    this._topoRank = new Map(order.map((id, idx) => [id, idx]));
    this._cycleNodes = cycleNodes;
    this._diagnostics.topoOrder = [...order];
    this._diagnostics.cycleNodes = [...cycleNodes];

    if (cycleNodes.length > 0) {
      console.warn('CalculationsEngine: cycle detected among result fields', cycleNodes);
    }
  }

  _attachListener(el, type, handler) {
    if (!el || typeof el.addEventListener !== 'function') return;
    el.addEventListener(type, handler);
    this._listeners.push({ el, type, handler });
  }

  _addDependent(inputId, resultId) {
    if (!inputId) return;
    if (!this.dependentsByInputId.has(inputId)) {
      this.dependentsByInputId.set(inputId, new Set());
    }
    this.dependentsByInputId.get(inputId).add(resultId);
  }

  _readElementValue(el) {
    if (!el) return '';
    if ('value' in el) return el.value;
    return el.textContent ?? '';
  }

  _writeElementValue(el, nextValue) {
    if (!el) return;
    if ('value' in el) {
      el.value = nextValue;
    } else {
      el.textContent = nextValue;
    }
  }

  debounce(func, delay) {
    let timer = null;
    return (...args) => {
      if (this._destroyed) return;
      if (timer !== null) {
        clearTimeout(timer);
        this._timers.delete(timer);
      }
      timer = setTimeout(() => {
        this._timers.delete(timer);
        timer = null;
        if (!this._destroyed) func(...args);
      }, delay);
      this._timers.add(timer);
    };
  }

  _resolveMathFn(calculation) {
    // Late-bind math from global if not provided or missing
    if ((!this.math || !Object.keys(this.math).length) && typeof window !== 'undefined' && window.calcMath) {
      this.math = window.calcMath;
    }

    let fn = this.math && this.math[calculation];
    if (typeof fn !== 'function' && typeof window !== 'undefined' && window.calcMath) {
      this.math = window.calcMath;
      fn = this.math[calculation];
    }
    return fn;
  }

  _evaluateNode(calculation, resultId) {
    const group = this.inputElements[resultId];
    if (!group) return false;

    const calcName = calculation || group.groupConfig?.calculation;
    const fn = this._resolveMathFn(calcName);
    if (typeof fn !== 'function') {
      console.error('Unknown calculation:', calcName, { calculation: calcName, group });
      return false;
    }

    // Gather raw values (math layer coerces)
    const values = group.inputs.map(input => this._readElementValue(input));

    const additionalData = {};
    if (group.additionalInputs) {
      Object.keys(group.additionalInputs).forEach(key => {
        additionalData[key] = this._readElementValue(group.additionalInputs[key]);
      });
    }

    const ctx = {
      additionalData: Object.keys(additionalData).length ? additionalData : undefined,
      meta: {
        ...(group.groupConfig?.meta || {}),
        strictNumericParsing: this.strictNumericParsing
      }
    };

    const computed = fn(values, ctx);

    const invalid =
      computed === null ||
      computed === undefined ||
      (typeof computed === 'number' && !Number.isFinite(computed));

    const rawFormatted = invalid ? '' : String(computed);
    const nextValue = this.formatResult
      ? String(this.formatResult({ resultId, value: rawFormatted, raw: computed, calculation: calcName }) ?? '')
      : rawFormatted;

    const prevValue = String(this._readElementValue(group.result) ?? '');

    if (prevValue !== nextValue) {
      this._writeElementValue(group.result, nextValue);

      if (this.dispatchEvents && typeof group.result.dispatchEvent === 'function' && typeof Event === 'function') {
        group.result.dispatchEvent(new Event('input', { bubbles: true }));
        group.result.dispatchEvent(new Event('change', { bubbles: true }));
      }

      if (this.onCellComputed) {
        this.onCellComputed({
          resultId,
          value: nextValue,
          raw: computed,
          calculation: calcName
        });
      }
      return true;
    }

    return false;
  }

  _enqueuePending(calculation, resultId) {
    const existing = this._pendingQueue.find(item => item.resultId === resultId);
    if (existing) {
      existing.calculation = calculation || existing.calculation;
      return;
    }
    this._pendingQueue.push({ calculation, resultId });
  }

  /**
   * Evaluate a single result node and (when enableDagLite is true) propagate
   * downstream in topological order so diamond nodes compute once with fresh inputs.
   */
  updateResult(calculation, resultId, _cascade = null) {
    if (this._destroyed) return;
    const isRootCall = !_cascade;

    const group = this.inputElements[resultId];
    if (!group) return;

    const calcName = calculation || group.groupConfig?.calculation;

    if (isRootCall && this.enableReentryGuard && this._isComputing) {
      if (!this.dropOnReentry) {
        this._enqueuePending(calcName, resultId);
      }
      return;
    }

    // Legacy recursive cascade path (kept if internal callers ever pass _cascade)
    if (!isRootCall) {
      if (_cascade.depth > this.maxCascadeDepth) {
        console.warn('DAG-lite: max cascade depth reached', { resultId, cascade: _cascade });
        return;
      }
      if (_cascade.path.has(resultId)) return;
      const currentPath = new Set(_cascade.path);
      currentPath.add(resultId);
      try {
        const changed = this._evaluateNode(calcName, resultId);
        if (changed && this.enableDagLite) {
          this._propagateFromField(group.result, { depth: _cascade.depth, path: currentPath });
        }
      } catch (error) {
        console.error('Error during calculation:', calcName, error);
      }
      return;
    }

    this._isComputing = true;
    try {
      this._runRootAndCascade(calcName, resultId);

      // Flush any updates queued during onCellComputed / dispatchEvents (bounded)
      let flushCount = 0;
      const maxFlushes = Math.max(50, this.maxCascadeDepth * 4);
      while (this._pendingQueue.length > 0 && flushCount < maxFlushes && !this._destroyed) {
        const next = this._pendingQueue.shift();
        flushCount += 1;
        this._runRootAndCascade(next.calculation, next.resultId);
      }
      if (this._pendingQueue.length > 0) {
        console.warn('CalculationsEngine: max re-entry queue flushes reached', this._pendingQueue.length);
        this._pendingQueue.length = 0;
      }
    } finally {
      this._isComputing = false;
    }
  }

  _runRootAndCascade(calculation, resultId) {
    let changed = false;
    try {
      changed = this._evaluateNode(calculation, resultId);
    } catch (error) {
      console.error('Error during calculation:', calculation, error);
      return;
    }

    if (!changed || !this.enableDagLite) return;

    const rootGroup = this.inputElements[resultId];
    if (!rootGroup?.result?.id) return;

    // Topological dirty-set evaluation (glitch-free for DAGs; bounded for cycles)
    const dirty = new Map(); // depResultId -> depth
    const visitedInCycle = new Set([resultId]);
    const evalCounts = new Map();
    const enqueueDeps = (sourceId, nextDepth) => {
      const deps = this.dependentsByInputId.get(sourceId);
      if (!deps) return;
      deps.forEach(depId => {
        if (!this.inputElements[depId]) return;
        if (nextDepth > this.maxCascadeDepth) {
          console.warn('DAG-lite: max cascade depth reached', { resultId: depId, depth: nextDepth });
          return;
        }
        const prevDepth = dirty.get(depId);
        if (prevDepth === undefined || nextDepth < prevDepth) {
          dirty.set(depId, nextDepth);
        }
      });
    };

    enqueueDeps(rootGroup.result.id, 1);

    const maxRank = this._topoOrder.length + 1;
    while (dirty.size > 0 && !this._destroyed) {
      // Pick dirty node with smallest topological rank (acyclic nodes first)
      let nextId = null;
      let nextRank = Infinity;
      let nextDepth = Infinity;

      dirty.forEach((depth, id) => {
        const rank = this._topoRank.has(id) ? this._topoRank.get(id) : maxRank;
        if (rank < nextRank || (rank === nextRank && depth < nextDepth)) {
          nextId = id;
          nextRank = rank;
          nextDepth = depth;
        }
      });

      dirty.delete(nextId);

      // Guard cycles: do not revisit a cycle node already processed in this cascade
      if (nextRank === maxRank) {
        if (visitedInCycle.has(nextId)) continue;
        visitedInCycle.add(nextId);
      }

      const count = (evalCounts.get(nextId) || 0) + 1;
      if (count > this.maxCascadeDepth + 1) {
        console.warn('DAG-lite: max cascade depth reached', { resultId: nextId, count });
        continue;
      }
      evalCounts.set(nextId, count);

      const depGroup = this.inputElements[nextId];
      const depCalc = depGroup?.groupConfig?.calculation;
      if (!depCalc) continue;

      let depChanged = false;
      try {
        depChanged = this._evaluateNode(depCalc, nextId);
      } catch (error) {
        console.error('Error during calculation:', depCalc, error);
        continue;
      }

      if (depChanged && depGroup.result?.id) {
        enqueueDeps(depGroup.result.id, nextDepth + 1);
      }
    }
  }

  _propagateFromField(fieldEl, cascade) {
    if (!fieldEl || !fieldEl.id) return;

    const dependents = this.dependentsByInputId.get(fieldEl.id);
    if (!dependents || !dependents.size) return;

    const nextCascade = {
      depth: cascade.depth + 1,
      path: cascade.path
    };

    dependents.forEach(depResultId => {
      const depGroup = this.inputElements[depResultId];
      const depCalc = depGroup?.groupConfig?.calculation;
      if (!depCalc) return;

      this.updateResult(depCalc, depResultId, nextCascade);
    });
  }

  /**
   * Convenience wrapper when callers only know resultId.
   */
  recalculate(resultId) {
    const group = this.inputElements[resultId];
    if (!group) return;
    this.updateResult(group.groupConfig?.calculation, resultId);
  }

  /**
   * Evaluate all valid groups in topological order so every acyclic node
   * computes once with fresh upstream values even if groups were configured out of order.
   */
  recalculateAll() {
    if (this._destroyed) return;
    const orderedIds = [...this._topoOrder, ...this._cycleNodes];
    orderedIds.forEach(resultId => {
      const group = this.inputElements[resultId];
      if (!group) return;
      this.updateResult(group.groupConfig?.calculation, resultId);
    });
  }

  /**
   * Returns diagnostic metadata about initialization and dependency graph health.
   */
  getDiagnostics() {
    return {
      validGroups: [...this._diagnostics.validGroups],
      skippedGroups: [...this._diagnostics.skippedGroups],
      duplicateResultIds: [...this._diagnostics.duplicateResultIds],
      cycleNodes: [...this._diagnostics.cycleNodes],
      topoOrder: [...this._diagnostics.topoOrder]
    };
  }

  /**
   * Remove all DOM listeners, cancel pending debounce timers, and clear queues.
   */
  destroy() {
    this._destroyed = true;
    this._timers.forEach(timer => clearTimeout(timer));
    this._timers.clear();
    this._listeners.forEach(({ el, type, handler }) => {
      if (el && typeof el.removeEventListener === 'function') {
        el.removeEventListener(type, handler);
      }
    });
    this._listeners = [];
    this._pendingQueue = [];
  }
}

// ============================================================================
// Factory Functions for Calculator Configurations
// ============================================================================

function createDTICalculatorConfig(options = {}) {
  const prefix = options.prefix || 'dti';
  const ids = {
    annualIncome: options.customIds?.annualIncome || `${prefix}_annual_income`,
    monthlyIncomeCalc: options.customIds?.monthlyIncomeCalc || `${prefix}_monthly_income_calc`,
    grossMonthly: options.customIds?.grossMonthly || `${prefix}_gross_monthly`,
    principalInterest: options.customIds?.principalInterest || `${prefix}_principal_interest`,
    propertyTaxes: options.customIds?.propertyTaxes || `${prefix}_property_taxes`,
    hazardInsurance: options.customIds?.hazardInsurance || `${prefix}_hazard_insurance`,
    mortgageInsurance: options.customIds?.mortgageInsurance || `${prefix}_mortgage_insurance`,
    hoa: options.customIds?.hoa || `${prefix}_hoa`,
    totalHousing: options.customIds?.totalHousing || `${prefix}_total_housing`,
    frontEnd: options.customIds?.frontEnd || `${prefix}_front_end`,
    autoLoan: options.customIds?.autoLoan || `${prefix}_auto_loan`,
    creditCards: options.customIds?.creditCards || `${prefix}_credit_cards`,
    studentLoans: options.customIds?.studentLoans || `${prefix}_student_loans`,
    personalLoans: options.customIds?.personalLoans || `${prefix}_personal_loans`,
    otherDebts: options.customIds?.otherDebts || `${prefix}_other_debts`,
    totalDebts: options.customIds?.totalDebts || `${prefix}_total_debts`,
    totalMonthlyPayment: options.customIds?.totalMonthlyPayment || `${prefix}_total_monthly_payment`,
    backEnd: options.customIds?.backEnd || `${prefix}_back_end`,
    minIncomeNeeded: options.customIds?.minIncomeNeeded || `${prefix}_min_income_needed`
  };

  return {
    groups: [
      { inputIds: [ids.annualIncome], resultId: ids.monthlyIncomeCalc, calculation: 'annualToMonthly' },
      {
        inputIds: [ids.principalInterest, ids.propertyTaxes, ids.hazardInsurance, ids.mortgageInsurance, ids.hoa],
        resultId: ids.totalHousing,
        calculation: 'sumRounded'
      },
      {
        inputIds: [ids.totalHousing, ids.monthlyIncomeCalc],
        resultId: ids.frontEnd,
        calculation: 'calculateDTI',
        additionalInputIds: { grossMonthly: ids.grossMonthly }
      },
      {
        inputIds: [ids.autoLoan, ids.creditCards, ids.studentLoans, ids.personalLoans, ids.otherDebts],
        resultId: ids.totalDebts,
        calculation: 'sumRounded'
      },
      {
        inputIds: [ids.totalHousing, ids.totalDebts],
        resultId: ids.totalMonthlyPayment,
        calculation: 'sumRounded'
      },
      {
        inputIds: [ids.totalMonthlyPayment, ids.monthlyIncomeCalc],
        resultId: ids.backEnd,
        calculation: 'calculateDTI',
        additionalInputIds: { grossMonthly: ids.grossMonthly }
      },
      { inputIds: [ids.totalMonthlyPayment], resultId: ids.minIncomeNeeded, calculation: 'calculateMinIncome' }
    ]
  };
}

function createFHACalculatorConfig(options = {}) {
  const prefix = options.prefix || 'fs';
  const ids = {
    g12: options.customIds?.g12 || `${prefix}_g12`,
    g13: options.customIds?.g13 || `${prefix}_g13`,
    g14: options.customIds?.g14 || `${prefix}_g14`,
    g15: options.customIds?.g15 || `${prefix}_g15`,
    g18: options.customIds?.g18 || `${prefix}_g18`,
    g9: options.customIds?.g9 || `${prefix}_g9`,
    g19: options.customIds?.g19 || `${prefix}_g19`,
    g20: options.customIds?.g20 || `${prefix}_g20`,
    g8: options.customIds?.g8 || `${prefix}_g8`,
    g22: options.customIds?.g22 || `${prefix}_g22`,
    g24: options.customIds?.g24 || `${prefix}_g24`,
    g28: options.customIds?.g28 || `${prefix}_g28`,
    d29: options.customIds?.d29 || `${prefix}_d29`,
    e29: options.customIds?.e29 || `${prefix}_e29`,
    g29: options.customIds?.g29 || `${prefix}_g29`,
    g30: options.customIds?.g30 || `${prefix}_g30`,
    g7: options.customIds?.g7 || `${prefix}_g7`,
    g33: options.customIds?.g33 || `${prefix}_g33`
  };

  return {
    groups: [
      { inputIds: [ids.g12, ids.g13, ids.g14], resultId: ids.g15, calculation: 'sumRounded' },
      { inputIds: [ids.g15], resultId: ids.g18, calculation: 'copyValue' },
      { inputIds: [ids.g9], resultId: ids.g19, calculation: 'copyValue' },
      { inputIds: [ids.g18, ids.g19], resultId: ids.g20, calculation: 'subtractRounded' },
      { inputIds: [ids.g8], resultId: ids.g22, calculation: 'copyValue' },
      { inputIds: [ids.g20, ids.g22], resultId: ids.g24, calculation: 'minRoundDown' },
      { inputIds: [ids.g24], resultId: ids.g28, calculation: 'copyValue' },
      { inputIds: [ids.g24, ids.d29], resultId: ids.e29, calculation: 'multiplyPercentage' },
      { inputIds: [ids.e29], resultId: ids.g29, calculation: 'roundDown' },
      { inputIds: [ids.g28, ids.g29], resultId: ids.g30, calculation: 'sumRounded' },
      { inputIds: [ids.g24, ids.g7], resultId: ids.g33, calculation: 'divideRounded' }
    ]
  };
}

function createAssetQualifierConfig(options = {}) {
  const prefix = options.prefix || 'aq';
  const ids = {
    cat1Factor: options.customIds?.cat1Factor || `${prefix}_cat1_factor`,
    liquidAssets: options.customIds?.liquidAssets || `${prefix}_liquid_assets`,
    cat1Eligible: options.customIds?.cat1Eligible || `${prefix}_cat1_eligible`,
    cat2Factor: options.customIds?.cat2Factor || `${prefix}_cat2_factor`,
    otherAssets: options.customIds?.otherAssets || `${prefix}_other_assets`,
    cat2Eligible: options.customIds?.cat2Eligible || `${prefix}_cat2_eligible`,
    dob: options.customIds?.dob || `${prefix}_dob`,
    retFactor: options.customIds?.retFactor || `${prefix}_ret_factor`,
    retirementAssets: options.customIds?.retirementAssets || `${prefix}_retirement_assets`,
    retEligible: options.customIds?.retEligible || `${prefix}_ret_eligible`,
    totalEligibleAssets: options.customIds?.totalEligibleAssets || `${prefix}_total_eligible_assets`,
    reserveMonths: options.customIds?.reserveMonths || `${prefix}_reserve_months`,
    monthlyPayment: options.customIds?.monthlyPayment || `${prefix}_monthly_payment`,
    requiredReserves: options.customIds?.requiredReserves || `${prefix}_required_reserves`,
    minAssetsResult: options.customIds?.minAssetsResult || `${prefix}_min_assets_result`,
    netEligibleAssets: options.customIds?.netEligibleAssets || `${prefix}_net_eligible_assets`,
    supportablePayment: options.customIds?.supportablePayment || `${prefix}_supportable_payment`,
    nonBorrowerAssets: options.customIds?.nonBorrowerAssets || `${prefix}_non_borrower_assets`,
    hist12mo: options.customIds?.hist12mo || `${prefix}_12mo_history`,
    messages: options.customIds?.messages || `${prefix}_messages`
  };

  return {
    groups: [
      { inputIds: [ids.cat1Factor, ids.liquidAssets], resultId: ids.cat1Eligible, calculation: 'multiplyRounded' },
      { inputIds: [ids.cat2Factor, ids.otherAssets], resultId: ids.cat2Eligible, calculation: 'multiplyRounded' },
      { inputIds: [ids.dob], resultId: ids.retFactor, calculation: 'ageBasedRetFactor' },
      { inputIds: [ids.retirementAssets, ids.retFactor], resultId: ids.retEligible, calculation: 'multiplyRounded' },
      { inputIds: [ids.cat1Eligible, ids.cat2Eligible, ids.retEligible], resultId: ids.totalEligibleAssets, calculation: 'sumRounded' },
      { inputIds: [ids.reserveMonths, ids.monthlyPayment], resultId: ids.requiredReserves, calculation: 'multiplyRounded' },
      { inputIds: [ids.liquidAssets, ids.otherAssets, ids.retirementAssets, ids.requiredReserves], resultId: ids.minAssetsResult, calculation: 'minAssetsPass' },
      { inputIds: [ids.totalEligibleAssets, ids.requiredReserves], resultId: ids.netEligibleAssets, calculation: 'subtractRounded' },
      { inputIds: [ids.netEligibleAssets], resultId: ids.supportablePayment, calculation: 'supportablePaymentRounded' },
      { inputIds: [ids.nonBorrowerAssets, ids.hist12mo, ids.liquidAssets, ids.otherAssets, ids.retirementAssets], resultId: ids.messages, calculation: 'messagesC31C32' }
    ]
  };
}

function createGseScenarioConfig(options = {}) {
  const ids = {
    loanAmount: options.customIds?.loanAmount || 'loanAmount',
    purchasePrice: options.customIds?.purchasePrice || 'purchasePrice',
    subordinateFinancing: options.customIds?.subordinateFinancing || 'subordinateFinancing',
    ltv: options.customIds?.ltv || 'ltv',
    cltv: options.customIds?.cltv || 'cltv',
    income: options.customIds?.income || 'income',
    areaMedianIncome: options.customIds?.areaMedianIncome || 'areaMedianIncome',
    amiPercent: options.customIds?.amiPercent || 'amiPercent',
    dti: options.customIds?.dti || 'dti',
    reservesMonths: options.customIds?.reservesMonths || 'reservesMonths',
    conformingLimit: options.customIds?.conformingLimit || 'gseLimitAmount',
    riskLevel: options.customIds?.riskLevel || 'gseLiveRisk',
    conformingBand: options.customIds?.conformingBand || 'gseLiveConforming'
  };

  return {
    groups: [
      { inputIds: [ids.loanAmount, ids.purchasePrice], resultId: ids.ltv, calculation: 'gseLtvPercent' },
      {
        inputIds: [ids.loanAmount, ids.subordinateFinancing, ids.purchasePrice],
        resultId: ids.cltv,
        calculation: 'gseCltvPercent'
      },
      { inputIds: [ids.income, ids.areaMedianIncome], resultId: ids.amiPercent, calculation: 'gseAmiPercent' },
      { inputIds: [ids.dti, ids.reservesMonths, ids.ltv], resultId: ids.riskLevel, calculation: 'gseScenarioRiskLevel' },
      { inputIds: [ids.loanAmount, ids.conformingLimit], resultId: ids.conformingBand, calculation: 'gseConformingBand' }
    ]
  };
}

function createLoanFlightSimConfig(options = {}) {
  const p = options.prefix || 'lfs';
  const id = (name) => `${p}${name}`;
  return {
    groups: [
      { inputIds: [id('LoanAmount'), id('Price')], resultId: id('Ltv'), calculation: 'gseLtvPercent' },
      { inputIds: [id('LoanAmount'), id('Rate'), id('Term')], resultId: id('Pi'), calculation: 'monthlyPrincipalInterest' },
      { inputIds: [id('Pi'), id('Escrow')], resultId: id('Housing'), calculation: 'sumRounded' },
      { inputIds: [id('Housing'), id('Debts')], resultId: id('TotalPayment'), calculation: 'sumRounded' },
      { inputIds: [id('Income')], resultId: id('MonthlyIncome'), calculation: 'annualToMonthly' },
      { inputIds: [id('Housing'), id('MonthlyIncome')], resultId: id('FrontDti'), calculation: 'calculateDTI' },
      { inputIds: [id('TotalPayment'), id('MonthlyIncome')], resultId: id('BackDti'), calculation: 'calculateDTI' },
      { inputIds: [id('Assets'), id('Housing')], resultId: id('Reserves'), calculation: 'divideRounded' },
      { inputIds: [id('BackDti'), id('Reserves'), id('Ltv')], resultId: id('Risk'), calculation: 'gseScenarioRiskLevel' }
    ]
  };
}

// Expose globals for browser usage (and Node tests)
const __calcGlobal = typeof window !== 'undefined' ? window : globalThis;
const __calcExports = {
  CalculationsEngine,
  createDTICalculatorConfig,
  createFHACalculatorConfig,
  createAssetQualifierConfig,
  createGseScenarioConfig,
  createLoanFlightSimConfig
};

if (__calcGlobal) {
  Object.assign(__calcGlobal, __calcExports);
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = __calcExports;
}
