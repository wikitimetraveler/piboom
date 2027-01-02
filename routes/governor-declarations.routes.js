/**
 * Governor / federal disaster declarations — /api/governor-declarations
 * Development work by David Lane
 */
import { Router } from 'express';
import * as ctrl from '../controllers/governor-declarations.controller.js';
import { requireDisasterWriteAccess } from '../lib/disaster-refresh-auth.js';
import { disasterRateLimiters } from '../lib/disaster-rate-limit.js';

const router = Router();

router.get('/', disasterRateLimiters.read, ctrl.listDeclarations);
router.get('/export.csv', disasterRateLimiters.heavy, ctrl.exportCsv);
router.post('/', requireDisasterWriteAccess, disasterRateLimiters.write, ctrl.createDeclaration);
router.post('/sync', requireDisasterWriteAccess, disasterRateLimiters.sync, ctrl.syncFromOpenFema);
router.get('/:id', disasterRateLimiters.read, ctrl.getDeclaration);
router.patch('/:id', requireDisasterWriteAccess, disasterRateLimiters.write, ctrl.updateDeclaration);
router.delete('/:id', requireDisasterWriteAccess, disasterRateLimiters.write, ctrl.deleteDeclaration);

export default router;
