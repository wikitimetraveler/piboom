/**
 * Copies the local Obsidian folder (OBSIDIAN_VAULT_DIR) into the DATABASE_URL database,
 * which is where the live site reads the vault from.
 *
 *   npm run push:vault                      copy new and changed notes
 *   npm run push:vault -- --dry-run         show what would change
 *   npm run push:vault -- --remove-deleted  also trash notes you deleted from the folder
 *   npm run push:vault -- --overwrite       replace website edits (old text goes to the trash table)
 *
 * Development work by David Lane
 */
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { flattenVaultTree, getVaultDir, getVaultTree } from '../../services/obsidian-vault.service.js';
import { pushVaultFiles, setVaultPool } from '../../services/obsidian-vault-pg.service.js';

const args = new Set(process.argv.slice(2));
// PowerShell drops the `--` separator, so npm takes these flags itself and passes them as settings.
for (const flag of ['dry-run', 'overwrite', 'remove-deleted']) {
  if (process.env[`npm_config_${flag.replace('-', '_')}`] === 'true') args.add(`--${flag}`);
}
const dir = getVaultDir();
if (!dir || !process.env.DATABASE_URL) {
  console.error('Set OBSIDIAN_VAULT_DIR and DATABASE_URL in .env first.');
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 1,
});

try {
  const files = [];
  for (const rel of flattenVaultTree((await getVaultTree()).nodes)) {
    files.push({ path: rel, content: await fs.readFile(path.join(dir, ...rel.split('/')), 'utf8') });
  }
  setVaultPool(pool);
  const dryRun = args.has('--dry-run');
  const plan = await pushVaultFiles(files, {
    dryRun,
    overwrite: args.has('--overwrite'),
    removeDeleted: args.has('--remove-deleted'),
  });

  console.log(`${files.length} notes in ${dir}`);
  console.log(`${dryRun ? 'Would copy' : 'Copied'}: ${plan.write.length}   Already up to date: ${plan.same.length}`);
  const report = (label, list) => {
    if (!list.length) return;
    console.log(`\n${label} (${list.length}):`);
    list.slice(0, 20).forEach((p) => console.log(`  ${p}`));
    if (list.length > 20) console.log(`  ...and ${list.length - 20} more`);
  };
  report('Left alone, changed on the website (--overwrite replaces them)', plan.keptWebsite);
  report('Left out, renamed or deleted on the website (--overwrite restores them)', plan.removedOnWebsite);
  report(
    args.has('--remove-deleted') ? 'Trashed, no longer in your folder' : 'Still on the website but not in your folder (--remove-deleted trashes them)',
    plan.goneLocally
  );
} catch (err) {
  console.error(`Push failed, nothing was changed: ${err.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
