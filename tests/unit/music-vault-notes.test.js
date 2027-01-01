/**
 * Development work by David Lane
 */
import {
  countSongs,
  dropSwappedDates,
  formatSet,
  groupRecords,
  matchKey,
  noteName,
  parseSetlist,
  pickRelease,
  setFrontmatterKey,
  upsertSection,
} from '../../lib/music-vault-notes.js';

describe('music vault notes', () => {
  test('matchKey ignores case, accents, "&", and a leading "the"', () => {
    expect(matchKey('The Master & The Musician')).toBe(matchKey('master and the musician'));
    expect(matchKey('José Feliciano')).toBe('josefeliciano');
  });

  test('noteName is safe for Windows and wikilinks', () => {
    expect(noteName('Experience Hendrix: The Best')).toBe('Experience Hendrix - The Best');
    expect(noteName('What? #1 [Live]')).toBe('What 1 Live');
  });

  test('setFrontmatterKey changes one key and keeps the rest of the note', () => {
    const note = '---\ntype: "album"\nowned: false\ntags:\n  - "music"\n---\n# A\n\n## Listening Notes\n- mine\n';
    const out = setFrontmatterKey(setFrontmatterKey(note, 'owned', true), 'record_id', 7);
    expect(out).toBe(
      '---\ntype: "album"\nowned: true\nrecord_id: 7\ntags:\n  - "music"\n---\n# A\n\n## Listening Notes\n- mine\n'
    );
  });

  test('upsertSection is repeatable and leaves personal sections alone', () => {
    const note = '# A\n\n## Listening Notes\n- mine\n';
    const once = upsertSection(note, 'Track List', '- one', ['Listening Notes']);
    expect(once).toBe('# A\n\n## Track List\n- one\n\n## Listening Notes\n- mine\n');
    expect(upsertSection(once, 'Track List', '- one', ['Listening Notes'])).toBe(once);
    expect(upsertSection(once, 'Track List', '- two')).toContain('- two\n\n## Listening Notes\n- mine');
  });

  test('groupRecords merges duplicates and reports entries to check', () => {
    const { albums, review } = groupRecords([
      { id: 66, artist: 'Lynyrd Skynyrd', album: 'One More from the Road', year: '1976' },
      { id: 79, artist: 'Lynyrd Skynyrd', album: 'One More From The Road', year: '1976' },
      { id: 204, artist: 'The Monkees no', album: 'Headquarters', year: '' },
    ]);
    expect(albums).toHaveLength(2);
    expect(albums[0].recordIds).toEqual([66, 79]);
    expect(albums[1].artist).toBe('The Monkees');
    expect(review.map((r) => r.id)).toEqual([79, 204, 204]);
  });

  test('dropSwappedDates removes the older day/month-swapped twin only', () => {
    const venue = { venue: 'Soldier Field', city: 'Chicago' };
    const { kept, dropped } = dropSwappedDates([
      { id: 4, date: '1995-09-07', ...venue },
      { id: 563, date: '1995-07-09', ...venue },
      { id: 6, date: '1995-06-06', ...venue },
      { id: 700, date: '1972-05-04', venue: 'Olympia', city: 'Paris' },
    ]);
    expect(dropped.map((s) => s.id)).toEqual([4]);
    expect(kept.map((s) => s.id)).toEqual([563, 6, 700]);
  });

  test('setlists keep segues, skip tape, and count a song once per show', () => {
    const sets = parseSetlist(
      JSON.stringify([
        { name: 'Set 1:', song: [{ name: 'Scarlet Begonias', info: '>' }, { name: 'Fire on the Mountain' }] },
        { encore: 1, song: [{ name: 'Intro', tape: true }, { name: 'Scarlet Begonias' }] },
      ])
    );
    expect(sets.map((s) => s.name)).toEqual(['Set 1', 'Encore']);
    expect(formatSet(sets[0])).toBe('Scarlet Begonias > Fire on the Mountain');
    expect(countSongs([{ date: '1977-05-08', sets }])[0]).toEqual({
      name: 'Fire on the Mountain', count: 1, first: '1977-05-08', last: '1977-05-08',
    });
    expect(parseSetlist('not json')).toEqual([]);
  });

  test('pickRelease needs title and artist to match, then prefers the nearest year', () => {
    const release = (id, title, artist, date) => ({ id, title, date, 'artist-credit': [{ name: artist }] });
    const list = [
      release('cd', 'Laid Back', 'Gregg Allman', '1997'),
      release('lp', 'Laid Back', 'Gregg Allman', '1973-10'),
      release('other', 'Laid Back', 'Someone Else', '1973'),
    ];
    expect(pickRelease(list, { artist: 'Gregg Allman', title: 'Laid Back', year: 1973 }).id).toBe('lp');
    expect(pickRelease(list, { artist: 'Nobody', title: 'Laid Back', year: 1973 })).toBeNull();
  });
});
