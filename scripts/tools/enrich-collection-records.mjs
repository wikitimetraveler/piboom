#!/usr/bin/env node
/**
 * Cycle through existing `records` rows and enrich artist, band members
 * (instruments, birthplaces, coordinates), and album recording locations.
 *
 * Usage:
 *   node scripts/tools/enrich-collection-records.mjs --dry-run --limit 5
 *   node scripts/tools/enrich-collection-records.mjs --user cosmic-turtle
 *   node scripts/tools/enrich-collection-records.mjs --force
 */
import 'dotenv/config';
import { initializeDatabase, createTables, getPool } from '../../services/database.service.js';
import { enrichAllRecords } from '../../services/album-enrichment.service.js';

function parseArgs(argv) {
  const args = { dryRun: false, force: false, limit: null, userId: null, artist: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') args.dryRun = true;
    else if (a === '--force') args.force = true;
    else if (a === '--limit' && argv[i + 1]) args.limit = parseInt(argv[++i], 10);
    else if (a === '--user' && argv[i + 1]) args.userId = argv[++i];
    else if (a === '--artist' && argv[i + 1]) args.artist = argv[++i];
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  console.log('Album enrichment starting:', args);

  initializeDatabase();
  await createTables();
  const pool = getPool();
  if (!pool) {
    console.error('Database pool not initialized. Check DATABASE_URL / PG* env vars.');
    process.exit(1);
  }

  try {
    const summary = await enrichAllRecords({
      dryRun: args.dryRun,
      force: args.force,
      limit: args.limit,
      userId: args.userId,
      artist: args.artist,
      onProgress: (r) => {
        const studio = r.recordingStudio ? ` | studio: ${r.recordingStudio}` : '';
        const members = r.memberCount != null ? ` | members: ${r.memberCount}` : '';
        const errMsg = r.error ? ` | ERROR: ${r.error}` : '';
        console.log(`  [${r.status}] #${r.recordId} ${r.artist} - ${r.album}${members}${studio}${errMsg}`);
      }
    });

    console.log('\nEnrichment summary:', {
      total: summary.total,
      enriched: summary.enriched,
      partial: summary.partial,
      notFound: summary.notFound,
      errors: summary.errors
    });
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('Fatal enrichment error:', err);
  process.exit(1);
});
