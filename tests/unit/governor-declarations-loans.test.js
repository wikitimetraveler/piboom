/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';

const countLoansByAreaKey = jest.fn();
await jest.unstable_mockModule('../../services/disaster-policy.service.js', () => ({ countLoansByAreaKey }));
const { attachLoanCounts } = await import('../../services/governor-declarations.service.js');

const area = (name, countyFips, statewide = false) => ({ name, countyFips, statewide, ia: false, pa: true });

describe('attachLoanCounts', () => {
  const rows = [
    { id: 'a', state: 'FL', areas: [area('Bay (County)', '12005'), area('Escambia (County)', '12033')] },
    { id: 'b', state: 'VA', areas: [area('Norfolk (city)', '51710')] },
    { id: 'c', state: 'AZ', areas: [area('Navajo Nation', null)] },
    { id: 'd', state: 'TX', areas: null },
    { id: 'e', state: 'HI', areas: [area('Statewide', null, true)] },
  ];

  test('counts matched loans, 0 for none, null when there is nothing to match on', async () => {
    countLoansByAreaKey.mockResolvedValue(new Map([['a', 7], ['e', 2]]));
    const out = await attachLoanCounts(rows);
    expect(out.map((r) => r.loanCount)).toEqual([7, 0, null, null, 2]);
    expect(countLoansByAreaKey.mock.calls[0][0]).toEqual([
      { key: 'a', state: 'FL', countyFips: '12005', countyName: 'Bay', statewide: false },
      { key: 'a', state: 'FL', countyFips: '12033', countyName: 'Escambia', statewide: false },
      { key: 'b', state: 'VA', countyFips: '51710', countyName: null, statewide: false },
      { key: 'e', state: 'HI', countyFips: null, countyName: 'Statewide', statewide: true },
    ]);
  });

  test('the list survives a failed count', async () => {
    countLoansByAreaKey.mockRejectedValue(new Error('relation "loans" does not exist'));
    const out = await attachLoanCounts(rows);
    expect(out).toHaveLength(5);
    expect(out.every((r) => r.loanCount === null)).toBe(true);
  });
});
