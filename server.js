/**
 * Development work by David Lane
 */
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { config } from './config/index.js';
import buildRoutes from './routes/index.routes.js';
import { initializeDatabase, createTables } from './services/database.service.js';
import { refreshGenealogyCachesFromPostgres } from './services/genealogy.service.js';
import { ingestFirmsNrt, ingestUsgsQuakes, ingestNwsCap, ingestNhc, ingestFema, ingestCaFireCameras, pruneOldDisasters, initDisastersSchema, backfillDisasterGeocodes } from './services/disasters.service.js';
import { initDisasterPolicySchema } from './services/disaster-policy.service.js';
import {
  initGovernorDeclarationsSchema,
  syncGovernorDeclarationsFromOpenFema,
} from './services/governor-declarations.service.js';
import { getAllLoans } from './services/loan-pipeline.service.js';
import { batchAnalyzeRisk } from './services/disaster-risk.service.js';
import { ensureDisasterImpactGraphReady, refreshDisasterImpactGraphFromCurrentData } from './services/disaster-impact-graph.service.js';
import { pagePathNeedsSession, hasFinanceSession } from './lib/finance-session.js';
import { scheduleDailyAt } from './lib/disaster-daily-scheduler.js';
import { attachStudioRealtime } from './services/studio-socket.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});
const server = http.createServer(app);
const io = new Server(server);

// Initialize database if DATABASE_URL is provided - REQUIRED
let pool;
try {
  pool = initializeDatabase();
  if (!pool) {
    console.error('❌ Database connection failed - DATABASE_URL required');
    console.error('   Application cannot start without database');
    process.exit(1);
  }
} catch (err) {
  console.error('❌ Database initialization failed:', err.message);
  console.error('   Application cannot start without database');
  process.exit(1);
}

// Create tables - REQUIRED for app to function
try {
  await createTables();
  console.log('✅ Database tables ready');
} catch (err) {
  console.error('❌ Failed to create database tables:', err.message);
  console.error('   Application cannot start without database');
  process.exit(1);
}

try {
  const hydrated = await refreshGenealogyCachesFromPostgres({ bootstrapFromFilesystem: false });
  if (hydrated?.success) {
    console.log(
      `✅ Lane Postgres cache hydrated: ${hydrated.graphNodes} people, ${hydrated.datasetCount} dataset(s)`
    );
  } else {
    console.warn(`⚠️ Lane Postgres cache hydration skipped: ${hydrated?.error || 'unknown error'}`);
  }
} catch (err) {
  console.warn(`⚠️ Lane Postgres cache hydration failed: ${err.message}`);
}

// Initialize disasters schema - REQUIRED
try {
  await initDisastersSchema();
  console.log('✅ Disasters schema ready');
} catch (err) {
  console.error('❌ Failed to initialize disasters schema:', err.message);
  console.error('   Application cannot start without database');
  process.exit(1);
}

try {
  await initDisasterPolicySchema();
  console.log('✅ Disaster policy schema ready');
} catch (err) {
  console.warn(`⚠️ Disaster policy schema initialization skipped: ${err.message}`);
}

try {
  await initGovernorDeclarationsSchema();
  console.log('✅ Governor declarations schema ready');
  // Run initial OpenFEMA sync asynchronously so slow/down upstream never blocks boot or health checks.
  syncGovernorDeclarationsFromOpenFema()
    .then((govSync) => {
      if (govSync?.error) {
        console.warn(`⚠️ Governor declarations OpenFEMA sync skipped: ${govSync.error}`);
      } else {
        console.log('✅ Governor declarations OpenFEMA sync ready', {
          unique: govSync?.unique,
          inserted: govSync?.inserted,
          updated: govSync?.updated,
          complete: govSync?.complete,
        });
      }
    })
    .catch((err) => {
      console.warn(`⚠️ Governor declarations OpenFEMA startup sync failed: ${err.message}`);
    });
} catch (err) {
  console.warn(`⚠️ Governor declarations schema initialization skipped: ${err.message}`);
}

try {
  await ensureDisasterImpactGraphReady();
  console.log('✅ Disaster impact graph schema ready');
} catch (err) {
  console.warn(`⚠️ Disaster impact graph initialization skipped: ${err.message}`);
}

if (config.autoIngestDisasters) {
  console.log('🔄 Starting initial data source ingestion...');
  (async () => {
    try {
      await ingestFirmsNrt();
      await ingestUsgsQuakes();
      await ingestNwsCap();
      await ingestNhc();
      await ingestFema();
      const graphRes = await refreshDisasterImpactGraphFromCurrentData();
      // Camera feed disabled - too many records (198k+)
      // await ingestCaFireCameras();
      console.log('✅ Initial data ingestion complete', { graphRefreshed: graphRes?.refreshed === true });
    } catch (e) {
      console.warn('⚠️  Some data sources failed on initial ingestion (non-fatal):', e.message);
    }
  })();
} else {
  console.log('⏸️ Automatic disaster ingestion disabled (enable AUTO_INGEST_DISASTERS to re-activate)');
}

// Add middleware for parsing JSON request bodies (increased limit for image uploads)
// Capture raw body for webhook signature verification
app.use(
  express.json({
    limit: '50mb',
    verify: (req, res, buf) => {
      req.rawBody = buf;
    }
  })
); // Support base64 image uploads
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

function requireFinanceSession(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  if (!pagePathNeedsSession(req.path)) return next();
  if (hasFinanceSession(req)) return next();
  const returnTo = encodeURIComponent(req.originalUrl);
  return res.redirect(302, `/?returnTo=${returnTo}&financeLogin=1`);
}

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

// Allow iframe embedding for Encompass Assistant
app.use('/finance/encompass-assistant.html', (req, res, next) => {
  res.removeHeader('X-Frame-Options');
  res.setHeader('Content-Security-Policy', 'frame-ancestors *');
  next();
});

// Make io available to routes
app.locals.io = io;
attachStudioRealtime(io);

app.use(requireFinanceSession);
app.use('/api', buildRoutes(io));
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    error: `No API route for ${req.method} ${req.originalUrl}`
  });
});
app.use('/lib', express.static(path.join(__dirname, 'lib')));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/video', express.static(path.join(__dirname, 'video')));
const PRIVATE_DATA_PATH = /^\/(?:ead-folder|file-transfers|encompass-conditions|unit-tests|studio-releases)(?:\/|$)|^\/poster-shares\.json$|\/(?:\.|~\$)/i;

function blockPrivateDataStatic(req, res, next) {
  let decoded = '';
  try {
    decoded = decodeURIComponent(req.path || '');
  } catch {
    return res.status(400).end();
  }
  if (PRIVATE_DATA_PATH.test(decoded)) {
    return res.status(404).end();
  }
  return next();
}

app.use('/data', blockPrivateDataStatic, express.static(path.join(__dirname, 'data'), { dotfiles: 'ignore' })); // Serve public KML/JSON catalogs only
app.get('/vendor/exceljs.min.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'node_modules', 'exceljs', 'dist', 'exceljs.min.js'));
});

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safePosterImageUrl(raw) {
  const value = String(raw || '').trim();
  if (/^(\/(?!\/)|https?:\/\/)/i.test(value)) return value;
  return '';
}

app.get('/share/poster/:id', async (req, res) => {
  try {
    const shareStorePath = path.join(__dirname, 'data', 'poster-shares.json');
    const raw = await fs.readFile(shareStorePath, 'utf8');
    const store = JSON.parse(raw);
    const share = store[req.params.id];
    const imageUrl = safePosterImageUrl(share?.imageUrl);

    if (!share || !imageUrl) {
      return res.status(404).send('Share not found');
    }

    const safeTitle = escapeHtml(share.title || 'Shared poster');
    const safeSrc = escapeHtml(imageUrl);

    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f5f6f8; margin: 0; padding: 24px; }
    .card { max-width: 640px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 20px; box-shadow: 0 12px 30px rgba(0,0,0,0.15); }
    img { width: 100%; border-radius: 12px; display: block; }
    h1 { font-size: 1.2rem; margin: 0 0 12px; }
    .actions { margin-top: 16px; display: flex; gap: 10px; flex-wrap: wrap; }
    a.button { padding: 10px 16px; border-radius: 8px; background: #2c7be5; color: white; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${safeTitle}</h1>
    <img src="${safeSrc}" alt="${safeTitle}" />
    <div class="actions">
      <a class="button" href="${safeSrc}" download>Download PNG</a>
    </div>
  </div>
</body>
</html>`);
  } catch (error) {
    res.status(404).send('Share not found');
  }
});

app.get('/share/collection/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'nature', 'share-collection.html'), (err) => {
    if (err) res.status(404).send('Share not found');
  });
});

app.get('/health', (req,res)=>res.json({ok:true, mode: config.mode, platform: process.platform}));

async function runScheduledDisasterIngest(label = 'Disaster scheduler') {
  const startedAt = Date.now();
  const runSource = async (sourceLabel, fn) => {
    try {
      const result = await fn();
      console.log(`✅ ${label} source complete: ${sourceLabel}`, result);
      return result;
    } catch (err) {
      console.warn(`⚠️ ${label} source failed: ${sourceLabel}`, { error: err.message });
      return { error: err.message };
    }
  };

  await runSource('firms', ingestFirmsNrt);
  await runSource('usgs', ingestUsgsQuakes);
  await runSource('nws', ingestNwsCap);
  await runSource('nhc', ingestNhc);
  await runSource('fema', ingestFema);
  await runSource('governor-declarations-openfema', syncGovernorDeclarationsFromOpenFema);

  try {
    const geocodeBackfill = await backfillDisasterGeocodes();
    console.log(`✅ ${label} geocode backfill complete`, geocodeBackfill);
  } catch (geocodeErr) {
    console.warn(`⚠️ ${label} geocode backfill failed`, { error: geocodeErr.message });
  }

  try {
    await pruneOldDisasters();
    console.log(`✅ ${label} prune complete`);
  } catch (pruneErr) {
    console.warn(`⚠️ ${label} prune failed`, { error: pruneErr.message });
  }

  try {
    const loans = await getAllLoans();
    if (loans.length > 0) {
      const loanResults = await batchAnalyzeRisk(loans);
      const withDecls = loanResults.filter((r) => (r.disasterCount || 0) > 0).length;
      console.log(`✅ ${label} loan FEMA risk refresh complete`, {
        loansAnalyzed: loanResults.length,
        loansWithFemaDeclarations: withDecls,
      });
    }
  } catch (loanRiskErr) {
    console.warn(`⚠️ ${label} loan FEMA risk refresh failed`, { error: loanRiskErr.message });
  }

  try {
    const graphRes = await refreshDisasterImpactGraphFromCurrentData();
    console.log(`✅ ${label} graph refresh complete`, graphRes);
  } catch (graphErr) {
    console.warn(`⚠️ ${label} graph refresh failed`, { error: graphErr.message });
  }

  console.log(`✅ ${label} run complete`, { elapsedMs: Date.now() - startedAt });
}

if (config.autoIngestDisasters) {
  scheduleDailyAt({
    timeZone: 'America/Los_Angeles',
    hour: 6,
    label: 'Disaster daily ingest (6:00 AM Pacific)',
    run: () => runScheduledDisasterIngest('Disaster daily ingest'),
  });
} else {
  console.log('⏸️ Skipping automatic disaster refresh scheduler');
}

app.get(['/ski', '/ski/', '/ski/areas', '/ski/areas/', '/ski/cams', '/ski/cams/', '/ski/cams/:resort', '/ski/log', '/ski/log/'], (req, res, next) => {
  if (path.extname(req.path)) return next();
  res.sendFile(path.join(__dirname, 'public', 'ski', 'index.html'), (err) => {
    if (err) next();
  });
});

app.get(['/vault', '/vault/'], (req, res, next) => {
  if (path.extname(req.path)) return next();
  res.sendFile(path.join(__dirname, 'public', 'vault', 'index.html'), (err) => {
    if (err) next();
  });
});

app.get(['/blacklight-studio', '/blacklight-studio/'], (req, res, next) => {
  if (path.extname(req.path)) return next();
  res.sendFile(path.join(__dirname, 'public', 'blacklight-studio', 'index.html'), (err) => {
    if (err) next();
  });
});

app.get('*', (req,res)=>{
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

server.listen(config.port, ()=>{
  // Server started successfully
});