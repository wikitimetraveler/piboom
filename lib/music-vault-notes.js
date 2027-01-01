/**
 * Pure helpers for the Obsidian music vault sync (scripts/tools/build-music-vault.mjs):
 * names, frontmatter and section edits, record and show cleanup, and MusicBrainz matching.
 * Development work by David Lane
 */

/** Loose comparison key: case, accents, punctuation, "&"/"and", and a leading "the" are ignored. */
export function matchKey(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^the /, '')
    .replace(/ /g, '');
}

/** File name that works on Windows and inside a [[wikilink]]. */
export function noteName(value) {
  return String(value || '')
    .replace(/\s*[:/\\|]\s*/g, ' - ')
    .replace(/[<>"?*#^[\]\x00-\x1f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+/, '');
}

export function parseYear(value) {
  const m = /^(\d{4})/.exec(String(value ?? '').trim());
  return m ? Number(m[1]) : null;
}

export function escapeMarkdown(value) {
  return String(value ?? '').replace(/([*_[\]`<])/g, '\\$1');
}

function yamlValue(value) {
  return typeof value === 'number' || typeof value === 'boolean'
    ? String(value)
    : `"${String(value ?? '').replace(/"/g, "'")}"`;
}

export function buildFrontmatter(fields, tags) {
  const lines = Object.entries(fields).map(([key, value]) => `${key}: ${yamlValue(value)}`);
  return ['---', ...lines, 'tags:', ...tags.map((t) => `  - "${t}"`), '---', ''].join('\n');
}

/** Sets one scalar frontmatter key and leaves every other line as it was. */
export function setFrontmatterKey(content, key, value) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?=\r?\n|$)/.exec(content);
  if (!match) return content;
  const line = `${key}: ${yamlValue(value)}`;
  const lines = match[1].split(/\r?\n/);
  const at = lines.findIndex((l) => l.startsWith(`${key}:`));
  if (at >= 0) lines[at] = line;
  else {
    const tagsAt = lines.findIndex((l) => l.startsWith('tags:'));
    lines.splice(tagsAt >= 0 ? tagsAt : lines.length, 0, line);
  }
  return `---\n${lines.join('\n')}\n---${content.slice(match[0].length)}`;
}

/**
 * Replaces the body of a "## Heading" section, or adds the section before the first of
 * `beforeHeadings` that exists (else at the end). Other sections are never touched.
 */
export function upsertSection(content, heading, body, beforeHeadings = []) {
  const lines = content.replace(/\r\n/g, '\n').replace(/\s*$/, '').split('\n');
  const block = [`## ${heading}`, ...body.trim().split('\n'), ''];
  const start = lines.indexOf(`## ${heading}`);
  if (start >= 0) {
    let end = lines.findIndex((l, i) => i > start && /^#{1,2} /.test(l));
    if (end < 0) end = lines.length;
    lines.splice(start, end - start, ...block);
  } else {
    const at = beforeHeadings.map((h) => lines.indexOf(`## ${h}`)).find((i) => i >= 0);
    if (at === undefined) lines.push('', ...block);
    else lines.splice(at, 0, ...block);
  }
  return `${lines.join('\n').replace(/\s*$/, '')}\n`;
}

/** Artist names that were typed or recognized wrong in the collection. */
const ARTIST_FIXES = new Map([['The Monkees no', 'The Monkees']]);

/**
 * Groups `records` rows into one entry per album (same artist and title) and lists
 * everything a person should look at.
 */
export function groupRecords(rows) {
  const groups = new Map();
  const review = [];
  for (const row of [...rows].sort((a, b) => a.id - b.id)) {
    const rawArtist = String(row.artist || '').trim();
    const artist = ARTIST_FIXES.get(rawArtist) || rawArtist;
    const title = String(row.album || '').trim();
    if (!artist || !title) continue;
    if (artist !== rawArtist) {
      review.push({ id: row.id, artist, title, reason: `artist is saved as "${rawArtist}"` });
    }
    const key = `${matchKey(artist)}|${matchKey(title)}`;
    const existing = groups.get(key);
    if (existing) {
      existing.recordIds.push(row.id);
      review.push({ id: row.id, artist, title, reason: `duplicate of record ${existing.recordIds[0]}` });
      continue;
    }
    const genre = /^unknown$/i.test(row.genre || '') ? '' : String(row.genre || '').trim();
    const year = parseYear(row.year);
    if (!year) review.push({ id: row.id, artist, title, reason: 'no release year' });
    groups.set(key, {
      artist,
      title,
      year,
      genre,
      rating: row.rating ?? null,
      storageZone: row.storage_zone || '',
      storageSlot: row.storage_slot ?? null,
      recordIds: [row.id],
    });
  }
  const albums = [...groups.values()];
  const byTitle = new Map();
  for (const album of albums) {
    const key = `${matchKey(album.title)}|${album.year}`;
    const other = byTitle.get(key);
    if (other && album.year) {
      review.push({
        id: album.recordIds[0],
        artist: album.artist,
        title: album.title,
        reason: `same title and year as record ${other.recordIds[0]} by ${other.artist}`,
      });
    } else byTitle.set(key, album);
  }
  return { albums, review };
}

/**
 * The first import of grateful_dead_shows read DD-MM dates as MM-DD, and a later import added
 * the right dates next to them. When a venue has both readings of a date, the lower id is wrong.
 */
export function dropSwappedDates(shows) {
  const byKey = new Map(shows.map((s) => [`${s.date}|${s.venue}|${s.city}`, s]));
  const kept = [];
  const dropped = [];
  for (const show of shows) {
    const [y, m, d] = show.date.split('-');
    const twin = m === d ? null : byKey.get(`${y}-${d}-${m}|${show.venue}|${show.city}`);
    (twin && twin.id > show.id ? dropped : kept).push(show);
  }
  return { kept, dropped };
}

export function parseSetlist(raw) {
  let sets;
  try {
    sets = JSON.parse(raw || '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(sets)) return [];
  return sets
    .map((set, i) => ({
      name: String(set.name || (set.encore ? 'Encore' : `Set ${i + 1}`)).replace(/:\s*$/, ''),
      songs: (Array.isArray(set.song) ? set.song : [])
        .filter((song) => song?.name && !song.tape)
        .map((song) => ({ name: song.name, segue: /^\s*>/.test(song.info || '') })),
    }))
    .filter((set) => set.songs.length);
}

export function formatSet(set) {
  return set.songs
    .map((song, i) => {
      const last = i === set.songs.length - 1;
      return escapeMarkdown(song.name) + (last ? '' : song.segue ? ' > ' : ', ');
    })
    .join('');
}

/** Number of shows each song appears in, with first and last dates. */
export function countSongs(shows) {
  const songs = new Map();
  for (const show of shows) {
    const names = new Set(show.sets.flatMap((set) => set.songs.map((s) => s.name)));
    for (const name of names) {
      const entry = songs.get(name) || { name, count: 0, first: show.date, last: show.date };
      entry.count += 1;
      if (show.date < entry.first) entry.first = show.date;
      if (show.date > entry.last) entry.last = show.date;
      songs.set(name, entry);
    }
  }
  return [...songs.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Picks a MusicBrainz release only when both title and artist credit match. */
export function pickRelease(releases, { artist, title, year }) {
  const credit = (r) => (r['artist-credit'] || []).map((c) => (c.name || '') + (c.joinphrase || '')).join('');
  const matches = (releases || []).filter(
    (r) => matchKey(r.title) === matchKey(title) && matchKey(credit(r)) === matchKey(artist)
  );
  const score = (r) => {
    const y = parseYear(r.date);
    const gap = year && y ? Math.abs(y - year) : year ? 50 : 0;
    const vinyl = (r.media || []).some((m) => /vinyl/i.test(m.format || '')) ? 0 : 1;
    return [gap, vinyl, r.date || '9999'];
  };
  return (
    matches.sort((a, b) => {
      const [ga, va, da] = score(a);
      const [gb, vb, db] = score(b);
      return ga - gb || va - vb || da.localeCompare(db);
    })[0] || null
  );
}

export function formatDuration(ms) {
  if (!ms) return '';
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
