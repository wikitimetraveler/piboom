import {
  buildFamilyAdjacency,
  buildFounderCanvas,
  buildPersonNoteNames,
  formatLifespan,
  renderPersonNote,
} from '../../lib/genealogy-vault-notes.js';

describe('genealogy-vault-notes', () => {
  const sampleNodes = [
    { id: 1, name: 'William Lane', generation: 0, gender: 'M', birthYear: 1620, deathYear: '1690', born: 'Boston, MA' },
    { id: 2, name: 'Mary Brewer', generation: 0, gender: 'F', birthYear: 1625, deathYear: '1685' },
    { id: 3, name: 'William Lane', generation: 1, gender: 'M', birthYear: 1652, deathYear: '1715', born: 'Boston, MA', text: 'Freeman in 1678.' },
    { id: 4, name: 'Sarah Lane', generation: 1, gender: 'F', birthYear: 1655, deathYear: '1720' },
  ];
  const sampleLinks = [
    { source: 1, target: 2, relation: 'spouse' },
    { source: 3, target: 1, relation: 'father' },
    { source: 3, target: 2, relation: 'mother' },
    { source: 4, target: 1, relation: 'father' },
    { source: 4, target: 2, relation: 'mother' },
  ];

  test('disambiguates duplicate person names deterministically', () => {
    const names = buildPersonNoteNames(sampleNodes);
    expect(names.get(2).noteBase).toBe('Mary Brewer');
    expect(names.get(1).noteBase).toBe('William Lane (1620-1690)');
    expect(names.get(3).noteBase).toBe('William Lane (1652-1715)');
    expect(names.get(3).relPath).toBe('Genealogy/People/Gen-01/William Lane (1652-1715).md');
  });

  test('derives children, parents, spouses, and siblings', () => {
    const adj = buildFamilyAdjacency(sampleNodes, sampleLinks);
    expect(adj.get(1).spouses).toEqual([2]);
    expect(adj.get(1).children).toEqual([3, 4]);
    expect(adj.get(3).father).toBe(1);
    expect(adj.get(3).mother).toBe(2);
    expect(adj.get(3).siblings).toEqual([4]);
  });

  test('renders person note and preserves user Research Notes on re-sync', () => {
    const nameMap = buildPersonNoteNames(sampleNodes);
    const adjMap = buildFamilyAdjacency(sampleNodes, sampleLinks);
    const nodesById = new Map(sampleNodes.map((n) => [n.id, n]));
    const placeLinks = new Map([['boston, ma', 'Boston, MA']]);

    const initial = renderPersonNote({
      node: sampleNodes[2],
      adj: adjMap.get(3),
      nameMap,
      nodesById,
      placeLinks,
    });
    expect(initial).toContain('[[William Lane (1620-1690)|William Lane]]');
    expect(initial).toContain('[[Mary Brewer]]');
    expect(initial).toContain('[[Boston, MA|Boston, MA]]');
    expect(initial).toContain('Freeman in 1678.');

    const withUserNote = initial.replace('## Research Notes\n-', '## Research Notes\n- Verified probate in Suffolk.');
    const resynced = renderPersonNote({
      node: { ...sampleNodes[2], text: 'Updated bio.' },
      adj: adjMap.get(3),
      nameMap,
      nodesById,
      existingContent: withUserNote,
      placeLinks,
    });
    expect(resynced).toContain('Verified probate in Suffolk.');
    expect(resynced).toContain('Updated bio.');
  });

  test('builds valid JSON Canvas for founder lines', () => {
    const nameMap = buildPersonNoteNames(sampleNodes);
    const canvas = JSON.parse(buildFounderCanvas({
      nodes: sampleNodes,
      links: sampleLinks,
      nameMap,
      seedIds: [1],
    }));
    expect(canvas.nodes.some((n) => n.id === 'person-1')).toBe(true);
    expect(canvas.nodes.some((n) => n.id === 'person-3')).toBe(true);
    expect(canvas.edges.some((e) => e.label === 'father')).toBe(true);
  });

  test('formats lifespans cleanly', () => {
    expect(formatLifespan({ birthYear: 1620, deathYear: '1690' })).toBe('1620-1690');
    expect(formatLifespan({ birthYear: 1620 })).toBe('b. 1620');
    expect(formatLifespan({ deathYear: 'abt 1690' })).toBe('d. abt 1690');
    expect(formatLifespan({})).toBe('');
  });
});
