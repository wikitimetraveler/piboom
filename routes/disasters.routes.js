/**
 * Development work by David Lane
 */
import express from 'express';
import * as disastersController from '../controllers/disasters.controller.js';
import { requireDisasterRefreshAccess } from '../lib/disaster-refresh-auth.js';
import { disasterRateLimiters } from '../lib/disaster-rate-limit.js';

const router = express.Router();

// List disasters
router.get('/', disasterRateLimiters.read, disastersController.listDisasters);

// Manual refresh (supports ?async=1 background job + status polling)
router.post('/refresh', requireDisasterRefreshAccess, disasterRateLimiters.refresh, disastersController.refreshDisasters);
router.get('/refresh/status', disasterRateLimiters.read, disastersController.getRefreshStatus);
router.get('/refresh/status/:jobId', disasterRateLimiters.read, disastersController.getRefreshStatus);

// Manual camera feed refresh (for review purposes)
router.post('/refresh-cameras', requireDisasterRefreshAccess, disasterRateLimiters.refresh, disastersController.refreshCameras);

// Forward geocode for hazard webcam address search fallback
router.get('/geocode-address', disasterRateLimiters.geocode, disastersController.geocodeAddress);

// Nearby disasters, webcams, and loans (PostGIS when available)
router.get('/near', disasterRateLimiters.read, disastersController.listNear);

// List camera records (fixed hazard webcams)
router.get('/cameras/stats', disasterRateLimiters.read, disastersController.cameraStats);
router.get('/cameras/county-summary', disasterRateLimiters.read, disastersController.cameraCountySummaryByState);
router.get('/cameras/:id/snapshot', disasterRateLimiters.heavy, disastersController.cameraSnapshot);
router.get('/cameras', disasterRateLimiters.read, disastersController.listCameras);

// Live daily briefing (no DB required)
router.get('/daily-briefing', disastersController.dailyBriefing);

// Allowlisted web crawler (RSS/Atom + shallow .gov indexes)
router.get('/web-crawl', disastersController.webCrawl);

// Stats
router.get('/stats', disasterRateLimiters.read, disastersController.statsDisasters);
router.get('/county-summary', disasterRateLimiters.read, disastersController.countySummaryByState);

// CSV Export
router.get('/export.csv', disasterRateLimiters.heavy, disastersController.exportCsv);

// Spreadsheet property portfolio risk analysis
router.post('/analyze-spreadsheet', disasterRateLimiters.heavy, disastersController.analyzeSpreadsheet);

// Hurricane Tracker — live/replay storms, county impact, Governor SoE (state-specific) + FEMA EM/DR
router.get('/hurricanes/active', disasterRateLimiters.read, disastersController.listHurricanesActive);
router.get('/hurricanes/predict', disasterRateLimiters.read, disastersController.predictHurricanes);
router.post('/hurricanes/analyze-spreadsheet', disasterRateLimiters.heavy, disastersController.analyzeHurricaneSpreadsheetHandler);

export default router;


