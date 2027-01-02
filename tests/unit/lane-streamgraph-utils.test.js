/**
 * Development work by David Lane
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from '@jest/globals';

function loadStreamgraphUtils() {
  const filePath = path.resolve(process.cwd(), 'public/family/js/lane-streamgraph-utils.js');
  const code = fs.readFileSync(filePath, 'utf8');
  const context = { console, Math, Date, Number, String, Array, Object, Set, Map, RegExp };
  context.window = context;
  context.globalThis = context;
  vm.runInNewContext(code, context, { filename: filePath });
  return context.LaneStreamgraphUtils;
}

const {
  parseBirthYear,
  extractNormalizedGivenName,
  buildOccupationStreamData,
  buildGivenNameStreamData,
} = loadStreamgraphUtils();

describe('lane-streamgraph-utils', () => {
  describe('parseBirthYear', () => {
    it('parses numbers, strings, and approximate text years', () => {
      expect(parseBirthYear(1742)).toBe(1742);
      expect(parseBirthYear('1659')).toBe(1659);
      expect(parseBirthYear('abt. 1720')).toBe(1720);
      expect(parseBirthYear('born c. 1885 in Exeter')).toBe(1885);
    });

    it('rejects empty or out-of-range years', () => {
      expect(parseBirthYear('')).toBeNull();
      expect(parseBirthYear(null)).toBeNull();
      expect(parseBirthYear(1500)).toBeNull();
      expect(parseBirthYear(1999)).toBeNull();
      expect(parseBirthYear('unknown')).toBeNull();
    });
  });

  describe('extractNormalizedGivenName', () => {
    it('strips stacked honorifics and titles', () => {
      expect(extractNormalizedGivenName('Mrs. Rachel Parsons')).toBe('Rachel');
      expect(extractNormalizedGivenName('Dea. Capt. John Lane')).toBe('John');
      expect(extractNormalizedGivenName('Rev. Samuel Lane')).toBe('Samuel');
    });

    it('rejoins known 1891-OCR split given names', () => {
      expect(extractNormalizedGivenName('Dea. Jos Hua')).toBe('Joshua');
      expect(extractNormalizedGivenName('Jo Nathan')).toBe('Jonathan');
      expect(extractNormalizedGivenName('Geo Rge H.')).toBe('George');
      expect(extractNormalizedGivenName('Jo Siah')).toBe('Josiah');
      expect(extractNormalizedGivenName('Eliz A')).toBe('Eliza');
    });

    it('expands colonial abbreviations', () => {
      expect(extractNormalizedGivenName('Wm. Henry')).toBe('William');
      expect(extractNormalizedGivenName('Chas. W.')).toBe('Charles');
      expect(extractNormalizedGivenName('Thos. Jefferson')).toBe('Thomas');
      expect(extractNormalizedGivenName('Saml Lane')).toBe('Samuel');
      expect(extractNormalizedGivenName('Benj. F.')).toBe('Benjamin');
    });

    it('rejects noise and non-name placeholders', () => {
      expect(extractNormalizedGivenName('Others Connected With The Lane')).toBeNull();
      expect(extractNormalizedGivenName('Infant')).toBeNull();
      expect(extractNormalizedGivenName('Unknown')).toBeNull();
      expect(extractNormalizedGivenName('Deacon')).toBeNull();
      expect(extractNormalizedGivenName('')).toBeNull();
    });
  });

  describe('buildOccupationStreamData', () => {
    const sampleOccupations = [
      {
        jobKey: 'farmer',
        jobLabel: 'Farmer',
        people: [
          { id: 1, name: 'A', birthYear: 1702 },
          { id: 2, name: 'B', birthYear: 1708 },
          { id: 3, name: 'C', birthYear: 1731 },
          { id: 4, name: 'D', birthYear: '' },
        ],
      },
      {
        jobKey: 'deacon',
        jobLabel: 'Deacon',
        people: [
          { id: 5, name: 'E', birthYear: 1712 },
          { id: 6, name: 'F', birthYear: 1734 },
        ],
      },
      {
        jobKey: 'tanner',
        jobLabel: 'Tanner',
        people: [{ id: 7, name: 'G', birthYear: 1735 }],
      },
    ];

    it('builds continuous 10-year decades with zero-filling and peak decade', () => {
      const data = buildOccupationStreamData(sampleOccupations, {
        topN: 2,
        includeFarmer: true,
        includeOther: true,
      });

      expect(data.decades).toEqual([1700, 1710, 1720, 1730]);
      expect(data.keys).toEqual(['farmer', 'deacon', '__other__']);
      expect(data.rows[2]).toEqual({ decade: 1720, farmer: 0, deacon: 0, __other__: 0 });
      expect(data.peakDecadeByKey.farmer).toBe(1700);
      expect(data.totals.__other__).toBe(1);
      expect(data.totalDatedRecords).toBe(6);
      expect(data.undatedCount).toBe(1);
    });

    it('excludes farmer when includeFarmer is false', () => {
      const data = buildOccupationStreamData(sampleOccupations, {
        topN: 2,
        includeFarmer: false,
        includeOther: false,
      });

      expect(data.keys).toEqual(['deacon', 'tanner']);
      expect(data.keys).not.toContain('farmer');
      expect(data.keys).not.toContain('__other__');
    });
  });

  describe('buildGivenNameStreamData', () => {
    const sampleNodes = [
      { id: 1, name: 'Wm. Henry Lane', birthYear: 1705, gender: 'M' },
      { id: 2, name: 'William Lane', birthYear: 1725, gender: 'M' },
      { id: 3, name: 'Dea. Jos Hua', birthYear: 1721, gender: 'M' },
      { id: 4, name: 'Joshua Lane', birthYear: 1728, gender: 'M' },
      { id: 5, name: 'Mrs. Mary Lane', birthYear: 1702, gender: 'F' },
      { id: 6, name: 'Others Connected With The Lane', birthYear: 1710, gender: 'U' },
    ];

    it('combines OCR and abbreviated variants into the same series', () => {
      const data = buildGivenNameStreamData(sampleNodes, { topN: 10, gender: 'all' });

      expect(data.keys).toEqual(['joshua', 'william', 'mary']);
      expect(data.totals.william).toBe(2);
      expect(data.totals.joshua).toBe(2);
      expect(data.peopleByKey.william.map((p) => p.id)).toEqual([1, 2]);
      expect(data.peopleByKey.joshua.map((p) => p.id)).toEqual([3, 4]);
    });

    it('filters by gender cleanly', () => {
      const women = buildGivenNameStreamData(sampleNodes, { gender: 'F' });
      expect(women.keys).toEqual(['mary']);
      expect(women.totalDatedRecords).toBe(1);

      const men = buildGivenNameStreamData(sampleNodes, { gender: 'M' });
      expect(men.keys).not.toContain('mary');
      expect(men.totalDatedRecords).toBe(4);
    });
  });
});
