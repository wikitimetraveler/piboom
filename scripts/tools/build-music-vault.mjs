/**
 * Builds the Music section of the Obsidian vault from Postgres and MusicBrainz.
 *
 *   npm run build:music-vault                   records, shows, venues, songs, and cached track lists
 *   npm run build:music-vault -- --fetch        also look up missing track lists (about 1 request/second)
 *   npm run build:music-vault -- --dry-run      report only, write nothing
 *
 * Reads the database only. In notes that already exist it changes sync-owned frontmatter keys and
 * sync-owned "##" sections, so Listening Notes and anything else you write stay as they are.
 * Development work by David Lane
 */
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { mbGet } from '../../services/musicbrainz.service.js';
import { parseFrontmatter } from '../../services/obsidian-vault.service.js';
import {
  buildFrontmatter,
  countSongs,
  dropSwappedDates,
  escapeMarkdown,
  formatDuration,
  formatSet,
  groupRecords,
  matchKey,
  noteName,
  parseSetlist,
  parseYear,
  pickRelease,
  setFrontmatterKey,
  upsertSection,
} from '../../lib/music-vault-notes.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE_FILE = path.join(ROOT, 'data', 'music-vault-musicbrainz.json');
const COLLECTION_USER = process.env.MUSIC_VAULT_USER_ID || 'demo-analyst-1';
const MIN_VENUE_SHOWS = 10;
const TOP_SONGS = 100;
// PowerShell drops the "--" in `npm run x -- --flag`, so npm keeps the flag and only sets npm_config_*.
const hasFlag = (name) =>
  process.argv.includes(`--${name}`) || process.env[`npm_config_${name.replace(/-/g, '_')}`] === 'true';
const DRY_RUN = hasFlag('dry-run');
const FETCH = hasFlag('fetch');

const vaultDir = (process.env.OBSIDIAN_VAULT_DIR || '').trim();
if (!vaultDir) throw new Error('OBSIDIAN_VAULT_DIR is not set');
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
const musicDir = path.join(vaultDir, 'Music');
await fs.access(musicDir);

const stats = { created: 0, updated: 0, unchanged: 0 };
const link = (name) => `[[${name}]]`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

async function readIfExists(file) {
  try {
    return await fs.readFile(file, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

async function save(relPath, content) {
  const file = path.join(vaultDir, ...relPath.split('/'));
  const before = await readIfExists(file);
  if (before !== null && before.replace(/\r\n/g, '\n') === content) {
    stats.unchanged += 1;
    return;
  }
  stats[before === null ? 'created' : 'updated'] += 1;
  if (DRY_RUN) return;
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, content, 'utf8');
}

async function loadData() {
  const local = /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL);
  const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    ssl: local ? false : { rejectUnauthorized: false },
  });
  await client.connect();
  try {
    await client.query('SET default_transaction_read_only = on');
    const records = await client.query(
      `SELECT id, artist, album, year, genre, rating, storage_zone, storage_slot
       FROM records WHERE user_id = $1 ORDER BY id`,
      [COLLECTION_USER]
    );
    const shows = await client.query(
      `SELECT id, to_char(show_date, 'YYYY-MM-DD') AS date, venue_name AS venue, city, state, country,
              latitude, longitude, setlist, notes
       FROM grateful_dead_shows ORDER BY show_date, id`
    );
    return { records: records.rows, shows: shows.rows };
  } finally {
    await client.end();
  }
}

/** Every note in the vault, by lowercase base name, because [[links]] resolve by base name. */
async function indexVault() {
  const notes = new Map();
  const walk = async (dir, rel) => {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await walk(path.join(dir, entry.name), childRel);
      else if (entry.name.endsWith('.md')) notes.set(entry.name.slice(0, -3).toLowerCase(), childRel);
    }
  };
  await walk(vaultDir, '');
  return notes;
}

/** MusicBrainz answers 503 when busy; wait and try again before giving up on one lookup. */
async function mbTry(resource, params) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return (await mbGet(resource, params)).data;
    } catch (err) {
      const status = err.response?.status;
      const retry = !status || status === 429 || status >= 500;
      if (!retry || attempt >= 4) throw err;
      await new Promise((resolve) => setTimeout(resolve, 3000 * 2 ** attempt));
    }
  }
}

const quoteTerm = (value) => `"${String(value).replace(/["\\]/g, ' ')}"`;

async function fetchRelease({ artist, title, year }) {
  const found = await mbTry('/release', {
    query: `release:${quoteTerm(title)} AND artist:${quoteTerm(artist)} AND status:official`,
    limit: 100,
  });
  const pick = pickRelease(found.releases, { artist, title, year });
  if (!pick) return { found: false };
  const full = await mbTry(`/release/${pick.id}`, { inc: 'recordings' });
  const credits = pick['artist-credit'] || [];
  return {
    found: true,
    id: pick.id,
    date: pick.date || '',
    artistId: credits.length === 1 ? credits[0].artist?.id || null : null,
    tracks: (full.media || []).flatMap((medium) =>
      (medium.tracks || []).map((track) => ({
        disc: full.media.length > 1 ? medium.position : null,
        number: track.number,
        title: track.title,
        ms: track.length || null,
      }))
    ),
  };
}

async function fetchArtist(id) {
  const data = await mbTry(`/artist/${id}`, { inc: 'artist-rels' });
  const members = new Map();
  for (const rel of data.relations || []) {
    if (rel.type !== 'member of band' || rel.direction !== 'backward' || !rel.artist?.name) continue;
    const roles = members.get(rel.artist.name) || new Set();
    for (const role of rel.attributes || []) if (role !== 'original') roles.add(role);
    members.set(rel.artist.name, roles);
  }
  return {
    type: data.type || '',
    begin: parseYear(data['life-span']?.begin),
    origin: data['begin-area']?.name || data.area?.name || '',
    members: [...members].map(([name, roles]) => ({ name, roles: [...roles] })),
  };
}

async function loadMusicBrainz(wanted) {
  const cache = JSON.parse((await readIfExists(CACHE_FILE)) || '{"releases":{},"artists":{}}');
  if (!FETCH || DRY_RUN) return cache;
  let failures = 0;
  let failuresInARow = 0;
  const persist = () => fs.writeFile(CACHE_FILE, `${JSON.stringify(cache, null, 1)}\n`, 'utf8');
  const lookup = async (bucket, key, fn) => {
    if (cache[bucket][key]) return;
    try {
      cache[bucket][key] = await fn();
      await persist();
      failuresInARow = 0;
    } catch (err) {
      failures += 1;
      failuresInARow += 1;
      console.warn(`MusicBrainz lookup failed (${key}): ${err.message}`);
    }
  };
  for (const [i, album] of wanted.entries()) {
    if (failuresInARow >= 3) {
      console.warn('MusicBrainz is not answering; stopping lookups for this run.');
      break;
    }
    await lookup('releases', album.mbKey, () => fetchRelease(album));
    const artistId = cache.releases[album.mbKey]?.artistId;
    if (artistId) await lookup('artists', artistId, () => fetchArtist(artistId));
    if ((i + 1) % 20 === 0) console.log(`MusicBrainz ${i + 1}/${wanted.length}`);
  }
  if (failures) console.warn(`${plural(failures, 'lookup')} failed; run --fetch again to retry them.`);
  return cache;
}

const mbKey = (artist, title) => `${matchKey(artist)}|${matchKey(title)}`;

function trackSection(release) {
  const lines = release.tracks.map((t) => {
    const disc = t.disc ? `Disc ${t.disc}, ` : '';
    const time = formatDuration(t.ms);
    return `- ${disc}${t.number} · ${escapeMarkdown(t.title)}${time ? ` (${time})` : ''}`;
  });
  const dated = release.date ? `, released ${release.date}` : '';
  lines.push('', `Source: [MusicBrainz release](https://musicbrainz.org/release/${release.id})${dated}`);
  return lines.join('\n');
}

const { records, shows: showRows } = await loadData();
const vaultNotes = await indexVault();
const { albums, review } = groupRecords(records);

// ---- Albums -------------------------------------------------------------------------------
const existingAlbums = new Map();
for (const rel of vaultNotes.values()) {
  if (!rel.startsWith('Music/Albums/')) continue;
  const content = await fs.readFile(path.join(vaultDir, rel), 'utf8');
  const { data, body } = parseFrontmatter(content);
  const artist = String(data.artist || '').replace(/^\[\[|\]\]$/g, '');
  const title = /^# (.+)$/m.exec(body)?.[1]?.trim() || path.posix.basename(rel, '.md');
  existingAlbums.set(mbKey(data.credited_artist || artist, title), {
    rel, artist, title, year: parseYear(data.year),
  });
}

const artistNote = (artist) => (/^various artists$/i.test(artist) ? null : noteName(artist));

for (const album of albums) {
  album.mbKey = mbKey(album.artist, album.title);
  const known = existingAlbums.get(album.mbKey);
  if (known) {
    album.rel = known.rel;
    continue;
  }
  const base = `${noteName(album.title)} (${album.year || 'album'})`;
  const name = vaultNotes.has(base.toLowerCase()) ? `${base} - ${noteName(album.artist)}` : base;
  album.rel = `Music/Albums/${name}.md`;
  vaultNotes.set(name.toLowerCase(), album.rel);
}

const owned = new Set(albums.map((a) => a.mbKey));
const unowned = [...existingAlbums]
  .filter(([key]) => !owned.has(key))
  .map(([key, a]) => ({ ...a, mbKey: key }));
const mb = await loadMusicBrainz([...unowned, ...albums]);

for (const album of [...albums, ...unowned]) {
  const isOwned = Boolean(album.recordIds);
  const release = mb.releases[album.mbKey];
  const releaseYear = release?.found ? parseYear(release.date) : null;
  if (isOwned && album.year && releaseYear && Math.abs(releaseYear - album.year) > 2) {
    review.push({
      id: album.recordIds[0],
      artist: album.artist,
      title: album.title,
      reason: `saved year is ${album.year}, closest MusicBrainz release is ${releaseYear}`,
    });
  }

  let content = await readIfExists(path.join(vaultDir, album.rel));
  if (content === null) {
    const artist = artistNote(album.artist);
    content =
      buildFrontmatter(
        {
          type: 'album',
          artist: artist ? link(artist) : album.artist,
          credited_artist: album.artist,
          year: album.year || '',
          release_date: '',
          genre: album.genre,
          format: '',
          owned: true,
          storage_zone: album.storageZone,
          rating: album.rating ?? '',
        },
        ['music', 'album', 'collection']
      ) +
      [
        `# ${album.title}`,
        '',
        `- **Artist:** ${artist ? link(artist) : album.artist}`,
        ...(album.year ? [`- **Year:** ${album.year}`] : []),
        ...(album.genre ? [`- **Genre:** ${album.genre}`] : []),
        '',
        '## Standout Tracks',
        '- ',
        '',
        '## Listening Notes',
        '- ',
        '',
      ].join('\n');
  }
  content = content.replace(/\r\n/g, '\n');
  if (isOwned) {
    content = setFrontmatterKey(content, 'owned', true);
    content = setFrontmatterKey(content, 'record_id', album.recordIds[0]);
    if (album.storageZone) {
      content = setFrontmatterKey(content, 'storage_zone', album.storageZone);
      if (album.storageSlot !== null) content = setFrontmatterKey(content, 'storage_slot', album.storageSlot);
    }
    if (album.rating !== null && /^rating: ""$/m.test(content)) {
      content = setFrontmatterKey(content, 'rating', album.rating);
    }
  }
  if (release?.found && release.tracks.length) {
    content = upsertSection(content, 'Track List', trackSection(release), [
      'Collection Tracking', 'Standout Tracks', 'Listening Notes',
    ]);
  }
  await save(album.rel, content);
}

// ---- Artists ------------------------------------------------------------------------------
const byArtist = new Map();
for (const album of albums) {
  const name = artistNote(album.artist) || 'Various Artists';
  const entry = byArtist.get(name) || { name, artist: album.artist, albums: [] };
  entry.albums.push(album);
  byArtist.set(name, entry);
}
const collectionArtists = [...byArtist.values()].sort((a, b) =>
  matchKey(a.artist).localeCompare(matchKey(b.artist))
);
const albumLink = (album) => link(path.posix.basename(album.rel, '.md'));
const albumLines = (list) =>
  [...list].sort((a, b) => (a.year || 9999) - (b.year || 9999)).map((a) => `- ${albumLink(a)}`);

let newArtists = 0;
for (const entry of collectionArtists) {
  if (entry.name === 'Various Artists') continue;
  const rel = vaultNotes.get(entry.name.toLowerCase()) || `Music/Artists/${entry.name}.md`;
  let content = await readIfExists(path.join(vaultDir, rel));
  if (content === null) newArtists += 1;
  const release = entry.albums.map((a) => mb.releases[a.mbKey]).find((r) => r?.artistId);
  const info = release ? mb.artists[release.artistId] : null;
  if (content === null) {
    const genre = entry.albums.find((a) => a.genre)?.genre || '';
    content =
      buildFrontmatter(
        { type: 'artist', artist_type: '', genre, formed_or_born: '', origin: '' },
        ['music', 'artist', 'collection']
      ) + [`# ${entry.artist}`, '', '## Notes', '- ', ''].join('\n');
  }
  content = content.replace(/\r\n/g, '\n');
  if (info && /^artist_type: ""$/m.test(content)) {
    content = setFrontmatterKey(content, 'artist_type', info.type);
    if (info.begin) content = setFrontmatterKey(content, 'formed_or_born', info.begin);
    if (info.origin) content = setFrontmatterKey(content, 'origin', info.origin);
    content = setFrontmatterKey(content, 'musicbrainz', `https://musicbrainz.org/artist/${release.artistId}`);
  }
  const before = ['Notes', 'Shows & Pilgrimage Links'];
  content = upsertSection(content, 'In My Collection', albumLines(entry.albums).join('\n'), before);
  if (info?.members.length && !content.includes('\n## Band Members\n')) {
    const people = info.members.map((m) => {
      const name = vaultNotes.has(m.name.toLowerCase()) ? link(m.name) : m.name;
      return `- ${name}${m.roles.length ? ` — ${m.roles.join(', ')}` : ''}`;
    });
    content = upsertSection(content, 'Members (MusicBrainz)', people.join('\n'), before);
  }
  await save(rel, content);
}

// ---- Grateful Dead shows, venues, songs ---------------------------------------------------
const { kept, dropped } = dropSwappedDates(showRows);
const shows = kept.map((s) => ({ ...s, sets: parseSetlist(s.setlist) }));
const touring = shows.filter((s) => s.date < '1996');
const yearNote = (date) => (date < '1996' ? `Grateful Dead ${date.slice(0, 4)}` : 'Fare Thee Well 2015');
const place = (s) => [s.city, s.state, s.country === 'United States' ? '' : s.country].filter(Boolean).join(', ');

const venues = new Map();
for (const show of touring) {
  const key = `${show.venue}|${show.city}`;
  const venue = venues.get(key) || { name: show.venue, city: show.city, shows: [] };
  venue.shows.push(show);
  venues.set(key, venue);
}
const bigVenues = [...venues.values()]
  .filter((v) => v.shows.length >= MIN_VENUE_SHOWS)
  .sort((a, b) => b.shows.length - a.shows.length || a.name.localeCompare(b.name));
const venueNames = new Map();
const taken = new Set(
  [...vaultNotes].filter(([, rel]) => !rel.startsWith('Music/Venues/')).map(([base]) => base)
);
for (const venue of bigVenues) {
  let name = noteName(venue.name);
  if (taken.has(name.toLowerCase())) name = `${name} (${noteName(venue.city)})`;
  taken.add(name.toLowerCase());
  venue.note = name;
  venueNames.set(`${venue.name}|${venue.city}`, name);
}

const byYear = new Map();
for (const show of shows) {
  const name = yearNote(show.date);
  byYear.set(name, [...(byYear.get(name) || []), show]);
}
for (const [name, list] of byYear) {
  const withSets = list.filter((s) => s.sets.length);
  const dates = new Map();
  for (const show of list) dates.set(show.date, [...(dates.get(show.date) || []), show]);
  const top = countSongs(list).slice(0, 10);
  const body = [
    `# ${name}`,
    '',
    `${plural(list.length, 'listed show')}, ${withSets.length} with a setlist. Artist: ${link('Grateful Dead')}. Index: ${link('Shows-Index')}.`,
    '',
    ...(top.length
      ? ['**Most played:** ' + top.map((s) => `${escapeMarkdown(s.name)} (${s.count})`).join(', '), '']
      : []),
  ];
  for (const [date, sameDay] of dates) {
    body.push(`## ${date}`);
    for (const show of sameDay) {
      const venue = venueNames.get(`${show.venue}|${show.city}`);
      body.push(`**${venue ? link(venue) : escapeMarkdown(show.venue)}** · ${place(show)}`, '');
      if (show.notes) body.push(`*${escapeMarkdown(show.notes.replace(/\s+/g, ' ').trim())}*`, '');
      if (show.sets.length) body.push(...show.sets.map((s) => `- **${escapeMarkdown(s.name)}:** ${formatSet(s)}`));
      else body.push('- Setlist not documented');
      body.push('');
    }
  }
  await save(
    `Music/Shows/${name}.md`,
    buildFrontmatter(
      { type: 'show-year', artist: link('Grateful Dead'), year: Number(list[0].date.slice(0, 4)), shows: list.length, source: 'setlist.fm' },
      ['music', 'shows', 'grateful-dead']
    ) + `${body.join('\n').trim()}\n`
  );
}

for (const venue of bigVenues) {
  const rel = `Music/Venues/${venue.note}.md`;
  const first = venue.shows[0];
  let content = await readIfExists(path.join(vaultDir, rel));
  if (content === null) {
    content =
      buildFrontmatter(
        {
          type: 'venue', city: first.city || '', state: first.state || '', country: first.country || '',
          lat: Number(first.latitude) || '', lng: Number(first.longitude) || '',
          dead_shows: 0, first_show: '', last_show: '',
        },
        ['music', 'venue', 'grateful-dead']
      ) + [`# ${venue.name}`, '', place(first), '', '## Notes', '- ', ''].join('\n');
  }
  content = content.replace(/\r\n/g, '\n');
  content = setFrontmatterKey(content, 'dead_shows', venue.shows.length);
  content = setFrontmatterKey(content, 'first_show', first.date);
  content = setFrontmatterKey(content, 'last_show', venue.shows.at(-1).date);
  content = upsertSection(
    content,
    'Grateful Dead Shows',
    venue.shows.map((s) => `- [[${yearNote(s.date)}#${s.date}|${s.date}]]`).join('\n'),
    ['Notes']
  );
  await save(rel, content);
}

const songs = countSongs(touring);
const documented = touring.filter((s) => s.sets.length).length;
await save(
  'Music/Songs/Grateful Dead Song Index.md',
  buildFrontmatter({ type: 'song-index', artist: link('Grateful Dead'), songs: songs.length, source: 'setlist.fm' }, [
    'music', 'songs', 'grateful-dead',
  ]) +
    [
      '# Grateful Dead Song Index',
      '',
      `Top ${TOP_SONGS} of ${songs.length} song titles, counted across ${documented} shows with a setlist (1965–1995). Many early shows have no setlist, so early counts run low.`,
      '',
      ...songs.slice(0, TOP_SONGS).map((s, i) => {
        const at = (d) => `[[${yearNote(d)}#${d}|${d}]]`;
        return `${i + 1}. **${escapeMarkdown(s.name)}** — ${plural(s.count, 'show')}, ${at(s.first)} to ${at(s.last)}`;
      }),
      '',
    ].join('\n')
);

await save(
  'Music/Shows/Shows-Index.md',
  buildFrontmatter({ type: 'moc', domain: 'music' }, ['moc', 'music', 'shows']) +
    [
      '# Grateful Dead Shows',
      '',
      `${touring.length} listed shows, 1965–1995, plus the 2015 Fare Thee Well run. Setlists from setlist.fm.`,
      '',
      '## By Year',
      ...[...byYear].map(([name, list]) => `- ${link(name)} — ${plural(list.length, 'show')}`),
      '',
      `## Venues With ${MIN_VENUE_SHOWS} or More Shows`,
      ...bigVenues.map((v) => `- ${link(v.note)} — ${plural(v.shows.length, 'show')} (${place(v.shows[0])})`),
      '',
      '## Songs',
      `- ${link('Grateful Dead Song Index')}`,
      '',
    ].join('\n')
);

// ---- Indexes ------------------------------------------------------------------------------
await save(
  'Music/Collection-Index.md',
  buildFrontmatter({ type: 'moc', domain: 'music', albums: albums.length }, ['moc', 'music', 'collection']) +
    [
      '# My Record Collection',
      '',
      `${albums.length} albums by ${collectionArtists.length} artists. Sortable table: [[Music-Collection.base]]. Entries to fix: ${link('Collection-Review')}.`,
      '',
      ...collectionArtists.flatMap((entry) => [
        `- ${entry.name === 'Various Artists' ? entry.name : link(entry.name)}`,
        ...albumLines(entry.albums).map((l) => `  ${l}`),
      ]),
      '',
    ].join('\n')
);

const albumByRecord = new Map(albums.flatMap((a) => a.recordIds.map((id) => [id, a])));
await save(
  'Music/Collection-Review.md',
  buildFrontmatter({ type: 'review', domain: 'music', entries: review.length }, ['music', 'collection']) +
    [
      '# Collection Entries to Check',
      '',
      'Found by the sync. Fix them in [My Collection](http://localhost:3000/music/collection.html), then run `npm run build:music-vault`.',
      '',
      ...review
        .sort((a, b) => a.reason.replace(/\d+/g, '').localeCompare(b.reason.replace(/\d+/g, '')) || a.id - b.id)
        .map((r) => `- Record ${r.id}: ${albumLink(albumByRecord.get(r.id))} by ${r.artist} — ${r.reason}`),
      '',
    ].join('\n')
);

await save(
  'Music/Music-Collection.base',
  [
    'filters:', '  and:', '    - file.inFolder("Music/Albums")', '    - owned == true', 'views:', '  - type: table',
    '    name: My Collection', '    order:', '      - file.name', '      - artist', '      - year', '      - genre',
    '      - storage_zone', '      - storage_slot', '      - rating', '',
  ].join('\n')
);

const countDir = async (dir) =>
  DRY_RUN ? 0 : (await fs.readdir(path.join(musicDir, dir))).filter((f) => f.endsWith('.md')).length;
const totals = { artists: await countDir('Artists'), albums: await countDir('Albums'), members: await countDir('Members') };
if (!DRY_RUN) {
  const countText = `${totals.artists} artists · ${totals.albums} albums · ${totals.members} members`;
  let moc = (await fs.readFile(path.join(musicDir, 'Music-MOC.md'), 'utf8')).replace(/\r\n/g, '\n');
  moc = moc.replace(/\d+ artists · \d+ albums · \d+ members/, countText);
  moc = upsertSection(moc, 'My Collection', [
    `- ${link('Collection-Index')} — ${albums.length} albums I own`,
    '- [[Music-Collection.base]] — sortable table',
    `- ${link('Collection-Review')} — ${plural(review.length, 'entry').replace('entrys', 'entries')} to check`,
  ].join('\n'), ['Tours & Docs']);
  moc = upsertSection(moc, 'Shows, Venues & Songs', [
    `- ${link('Shows-Index')} — ${touring.length} Grateful Dead shows by year`,
    `- ${plural(bigVenues.length, 'venue note')} in \`Music/Venues\``,
    `- ${link('Grateful Dead Song Index')}`,
  ].join('\n'), ['Tours & Docs']);
  await save('Music/Music-MOC.md', moc);
  const home = await readIfExists(path.join(vaultDir, '00-Home.md'));
  if (home) {
    await save('00-Home.md', home.replace(/\r\n/g, '\n').replace(/\d+ artists · \d+ albums · \d+ members/, countText));
  }
}

const releases = [...albums, ...unowned].map((a) => mb.releases[a.mbKey]);
console.log(
  JSON.stringify(
    {
      dryRun: DRY_RUN, ...stats,
      ownedAlbums: albums.length, newArtists, review: review.length,
      shows: touring.length, fareTheeWell: shows.length - touring.length, swappedDuplicatesSkipped: dropped.length,
      venueNotes: bigVenues.length, songTitles: songs.length,
      trackLists: releases.filter((r) => r?.found).length,
      noTrackMatch: releases.filter((r) => r && !r.found).length,
      notLookedUp: releases.filter((r) => !r).length,
    },
    null,
    1
  )
);
