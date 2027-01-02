/**
 * Development work by David Lane
 */
import express from 'express';
import * as disasterImpactGraphController from '../controllers/disaster-impact-graph.controller.js';
import { requireDisasterRefreshAccess } from '../lib/disaster-refresh-auth.js';
import { disasterRateLimiters } from '../lib/disaster-rate-limit.js';

const router = express.Router();

router.get('/county/:countyFips/loans', disasterRateLimiters.read, disasterImpactGraphController.getLoansByCounty);
router.get('/disaster/:disasterId/ego', disasterRateLimiters.read, disasterImpactGraphController.getDisasterEgoGraph);
router.get('/disaster/:disasterId/loans', disasterRateLimiters.read, disasterImpactGraphController.getLoansByDisaster);
router.post('/refresh', requireDisasterRefreshAccess, disasterRateLimiters.refresh, disasterImpactGraphController.refreshImpactGraph);
router.get('/:nodeId/summary', disasterRateLimiters.read, disasterImpactGraphController.getImpactSummary);
router.get('/:nodeId', disasterRateLimiters.read, disasterImpactGraphController.getImpactGraph);

export default router;
