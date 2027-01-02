/**
 * Development work by David Lane
 *
 * Pure data aggregation & OCR name normalization helpers for the Lane
 * Family Economy (Occupations) & Naming Waves D3 streamgraphs.
 */
(function (global) {
  'use strict';

  const HONORIFIC_RE =
    /^(?:mrs|mr|miss|ms|dea|deacon|rev|dr|capt|captain|col|lieut|lt|maj|gen|hon|sgt|corp|ens|wid|widow|judge|esq|prof|elder|cornet)\.?\s+/i;

  const OCR_SPLIT_PATTERNS = [
    [/^jos\s+hua\b/i, 'Joshua'],
    [/^jos\s+iah\b/i, 'Josiah'],
    [/^jo\s+nathan\b/i, 'Jonathan'],
    [/^jo\s+siah\b/i, 'Josiah'],
    [/^geo\s+rge\b/i, 'George'],
    [/^eliz\s+abeth\b/i, 'Elizabeth'],
    [/^eliz\s+a\b/i, 'Eliza'],
    [/^sam\s+uel\b/i, 'Samuel'],
    [/^ben\s+jamin\b/i, 'Benjamin'],
    [/^nath\s+aniel\b/i, 'Nathaniel'],
    [/^eben\s+ezer\b/i, 'Ebenezer'],
  ];

  const ABBREVIATION_MAP = {
    wm: 'William',
    geo: 'George',
    chas: 'Charles',
    sam: 'Samuel',
    saml: 'Samuel',
    benj: 'Benjamin',
    thos: 'Thomas',
    eliz: 'Elizabeth',
    jno: 'John',
    danl: 'Daniel',
    dan: 'Daniel',
    nath: 'Nathaniel',
    nathl: 'Nathaniel',
    jona: 'Jonathan',
    eben: 'Ebenezer',
    jos: 'Joseph',
    richd: 'Richard',
    edw: 'Edward',
    edwd: 'Edward',
    robt: 'Robert',
    jas: 'James',
    alex: 'Alexander',
    fred: 'Frederick',
    fredk: 'Frederick',
    theo: 'Theodore',
    tim: 'Timothy',
    steph: 'Stephen',
    zach: 'Zachariah',
  };

  const NOISE_WORDS = new Set([
    'others',
    'unknown',
    'infant',
    'child',
    'son',
    'daughter',
    'twin',
    'baby',
    'unnamed',
    'doe',
    'lane',
    'mr',
    'mrs',
    'miss',
    'widow',
    'deacon',
    'brother',
    'sister',
    'family',
  ]);

  function titleCase(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  /**
   * Parse a 4-digit birth year in [1600, 1910] from numeric or text values.
   */
  function parseBirthYear(raw) {
    if (raw === null || raw === undefined || raw === '') return null;
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw)) return null;
      const y = Math.floor(raw);
      return y >= 1600 && y <= 1910 ? y : null;
    }
    const match = String(raw).match(/\b(1[6-9]\d{2})\b/);
    if (!match) return null;
    const y = Number(match[1]);
    return y >= 1600 && y <= 1910 ? y : null;
  }

  /**
   * Normalize a given name from 1891-OCR genealogy entries:
   * strips stacked honorifics, rejoins known OCR splits, expands colonial
   * abbreviations, and rejects noise/non-name tokens.
   */
  function extractNormalizedGivenName(rawName) {
    if (rawName === null || rawName === undefined) return null;
    let s = String(rawName).replace(/\s+/g, ' ').trim();
    if (!s) return null;

    // Strip stacked leading honorifics (e.g. "Dea. Capt. John Lane")
    for (let i = 0; i < 4; i += 1) {
      const next = s.replace(HONORIFIC_RE, '');
      if (next === s) break;
      s = next.trim();
    }
    if (!s) return null;

    // Check known 1891-OCR split first names
    for (let i = 0; i < OCR_SPLIT_PATTERNS.length; i += 1) {
      const [pattern, replacement] = OCR_SPLIT_PATTERNS[i];
      if (pattern.test(s)) {
        return replacement;
      }
    }

    // Extract first alphabetic token
    const firstPart = s.split(/\s+/)[0] || '';
    const token = firstPart.replace(/[^A-Za-z]/g, '');
    if (token.length < 2) return null;

    const lower = token.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(ABBREVIATION_MAP, lower)) {
      return ABBREVIATION_MAP[lower];
    }
    if (NOISE_WORDS.has(lower)) return null;
    return titleCase(lower);
  }

  function buildContinuousDecades(decadeSet, minDecade, maxDecade) {
    if (decadeSet.size === 0) return [];
    const sorted = Array.from(decadeSet).sort((a, b) => a - b);
    const start = Math.max(minDecade, sorted[0]);
    const end = Math.min(maxDecade, sorted[sorted.length - 1]);
    const decades = [];
    for (let d = start; d <= end; d += 10) {
      decades.push(d);
    }
    return decades;
  }

  function computePeakDecade(decades, countsByDecade) {
    let bestDecade = null;
    let bestCount = -1;
    for (let i = 0; i < decades.length; i += 1) {
      const dec = decades[i];
      const c = countsByDecade[dec] || 0;
      if (c > bestCount) {
        bestCount = c;
        bestDecade = dec;
      }
    }
    return bestCount > 0 ? bestDecade : null;
  }

  /**
   * Build decade-binned streamgraph series for occupations.
   */
  function buildOccupationStreamData(occupations, options) {
    const opts = options || {};
    const topN = Number.isFinite(Number(opts.topN)) && Number(opts.topN) > 0 ? Math.floor(Number(opts.topN)) : 10;
    const includeFarmer = opts.includeFarmer !== false;
    const includeOther = opts.includeOther !== false;
    const minDecade = Number.isFinite(Number(opts.minDecade)) ? Math.floor(Number(opts.minDecade)) : 1620;
    const maxDecade = Number.isFinite(Number(opts.maxDecade)) ? Math.floor(Number(opts.maxDecade)) : 1890;

    const list = Array.isArray(occupations) ? occupations : [];
    const filtered = includeFarmer
      ? list
      : list.filter((occ) => String(occ?.jobKey || '').toLowerCase() !== 'farmer');

    const perJobDecades = new Map();
    const labelByKey = new Map();
    const totalByKey = new Map();
    const usedDecades = new Set();
    let totalDatedRecords = 0;
    let undatedCount = 0;

    for (let i = 0; i < filtered.length; i += 1) {
      const occ = filtered[i];
      if (!occ || !occ.jobKey) continue;
      const key = String(occ.jobKey).toLowerCase();
      labelByKey.set(key, occ.jobLabel || titleCase(key));
      const decCounts = {};
      let jobDated = 0;
      const people = Array.isArray(occ.people) ? occ.people : [];

      for (let j = 0; j < people.length; j += 1) {
        const year = parseBirthYear(people[j]?.birthYear);
        if (year === null || year < minDecade || year > maxDecade + 9) {
          undatedCount += 1;
          continue;
        }
        const dec = Math.floor(year / 10) * 10;
        decCounts[dec] = (decCounts[dec] || 0) + 1;
        usedDecades.add(dec);
        jobDated += 1;
        totalDatedRecords += 1;
      }

      if (jobDated > 0) {
        perJobDecades.set(key, decCounts);
        totalByKey.set(key, jobDated);
      }
    }

    const rankedKeys = Array.from(totalByKey.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map((entry) => entry[0]);

    const selectedKeys = rankedKeys.slice(0, topN);
    const tailKeys = rankedKeys.slice(topN);
    const keys = selectedKeys.slice();
    const labels = {};
    const totals = {};
    const decades = buildContinuousDecades(usedDecades, minDecade, maxDecade);
    const peakDecadeByKey = {};

    selectedKeys.forEach((key) => {
      labels[key] = labelByKey.get(key) || key;
      totals[key] = totalByKey.get(key) || 0;
      peakDecadeByKey[key] = computePeakDecade(decades, perJobDecades.get(key) || {});
    });

    const otherCounts = {};
    if (includeOther && tailKeys.length > 0) {
      let otherTotal = 0;
      tailKeys.forEach((key) => {
        const dc = perJobDecades.get(key) || {};
        Object.keys(dc).forEach((d) => {
          const dec = Number(d);
          otherCounts[dec] = (otherCounts[dec] || 0) + dc[dec];
          otherTotal += dc[dec];
        });
      });
      if (otherTotal > 0) {
        keys.push('__other__');
        labels.__other__ = 'Other trades';
        totals.__other__ = otherTotal;
        peakDecadeByKey.__other__ = computePeakDecade(decades, otherCounts);
      }
    }

    const rows = decades.map((dec) => {
      const row = { decade: dec };
      selectedKeys.forEach((key) => {
        row[key] = (perJobDecades.get(key) || {})[dec] || 0;
      });
      if (keys.includes('__other__')) {
        row.__other__ = otherCounts[dec] || 0;
      }
      return row;
    });

    return {
      decades,
      rows,
      keys,
      labels,
      totals,
      peakDecadeByKey,
      totalDatedRecords,
      undatedCount,
    };
  }

  /**
   * Build decade-binned streamgraph series for normalized given names.
   */
  function buildGivenNameStreamData(nodes, options) {
    const opts = options || {};
    const topN = Number.isFinite(Number(opts.topN)) && Number(opts.topN) > 0 ? Math.floor(Number(opts.topN)) : 10;
    const genderFilter = String(opts.gender || 'all').toUpperCase();
    const includeOther = Boolean(opts.includeOther);
    const minDecade = Number.isFinite(Number(opts.minDecade)) ? Math.floor(Number(opts.minDecade)) : 1600;
    const maxDecade = Number.isFinite(Number(opts.maxDecade)) ? Math.floor(Number(opts.maxDecade)) : 1900;

    const list = Array.isArray(nodes) ? nodes : [];
    const perNameDecades = new Map();
    const totalByKey = new Map();
    const labelByKey = new Map();
    const rawPeopleByKey = new Map();
    const usedDecades = new Set();
    let totalDatedRecords = 0;

    for (let i = 0; i < list.length; i += 1) {
      const node = list[i];
      if (!node) continue;
      if (genderFilter === 'F' || genderFilter === 'M') {
        if (String(node.gender || '').toUpperCase() !== genderFilter) continue;
      }
      const year = parseBirthYear(node.birthYear);
      if (year === null || year < minDecade || year > maxDecade + 9) continue;

      const normalized = extractNormalizedGivenName(node.name);
      if (!normalized) continue;

      const key = normalized.toLowerCase();
      const dec = Math.floor(year / 10) * 10;
      usedDecades.add(dec);
      totalDatedRecords += 1;

      if (!perNameDecades.has(key)) {
        perNameDecades.set(key, {});
        labelByKey.set(key, normalized);
        rawPeopleByKey.set(key, []);
      }
      const decCounts = perNameDecades.get(key);
      decCounts[dec] = (decCounts[dec] || 0) + 1;
      totalByKey.set(key, (totalByKey.get(key) || 0) + 1);
      rawPeopleByKey.get(key).push({
        id: node.id,
        name: node.name || normalized,
        birthYear: node.birthYear,
        deathYear: node.deathYear,
        gender: node.gender || '',
        born: node.born || '',
      });
    }

    const rankedKeys = Array.from(totalByKey.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map((entry) => entry[0]);

    const selectedKeys = rankedKeys.slice(0, topN);
    const tailKeys = rankedKeys.slice(topN);
    const keys = selectedKeys.slice();
    const labels = {};
    const totals = {};
    const peopleByKey = {};
    const peakDecadeByKey = {};
    const decades = buildContinuousDecades(usedDecades, minDecade, maxDecade);

    selectedKeys.forEach((key) => {
      labels[key] = labelByKey.get(key) || titleCase(key);
      totals[key] = totalByKey.get(key) || 0;
      peakDecadeByKey[key] = computePeakDecade(decades, perNameDecades.get(key) || {});
      const people = (rawPeopleByKey.get(key) || []).slice().sort((a, b) => {
        const ay = parseBirthYear(a.birthYear) || 9999;
        const by = parseBirthYear(b.birthYear) || 9999;
        if (ay !== by) return ay - by;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });
      peopleByKey[key] = people;
    });

    const otherCounts = {};
    if (includeOther && tailKeys.length > 0) {
      let otherTotal = 0;
      tailKeys.forEach((key) => {
        const dc = perNameDecades.get(key) || {};
        Object.keys(dc).forEach((d) => {
          const dec = Number(d);
          otherCounts[dec] = (otherCounts[dec] || 0) + dc[dec];
          otherTotal += dc[dec];
        });
      });
      if (otherTotal > 0) {
        keys.push('__other__');
        labels.__other__ = 'Other names';
        totals.__other__ = otherTotal;
        peakDecadeByKey.__other__ = computePeakDecade(decades, otherCounts);
      }
    }

    const rows = decades.map((dec) => {
      const row = { decade: dec };
      selectedKeys.forEach((key) => {
        row[key] = (perNameDecades.get(key) || {})[dec] || 0;
      });
      if (keys.includes('__other__')) {
        row.__other__ = otherCounts[dec] || 0;
      }
      return row;
    });

    return {
      decades,
      rows,
      keys,
      labels,
      totals,
      peakDecadeByKey,
      peopleByKey,
      totalDatedRecords,
    };
  }

  const api = {
    parseBirthYear,
    extractNormalizedGivenName,
    buildOccupationStreamData,
    buildGivenNameStreamData,
  };

  global.LaneStreamgraphUtils = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
