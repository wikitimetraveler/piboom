/**
 * Governor / federal disaster declarations — /api/governor-declarations
 * Development work by David Lane
 */
import { Router } from 'express';
import * as ctrl from '../controllers/governor-declarations.controller.js';
import { requireDisasterWriteAccess } from '../lib/disaster-refresh-auth.js';

const router = Router();

router.get('/', ctrl.listDeclarations);
router.post('/', requireDisasterWriteAccess, ctrl.createDeclaration);
router.post('/sync', requireDisasterWriteAccess, ctrl.syncFromOpenFema);
router.get('/:id', ctrl.getDeclaration);
router.patch('/:id', requireDisasterWriteAccess, ctrl.updateDeclaration);
router.delete('/:id', requireDisasterWriteAccess, ctrl.deleteDeclaration);

export default router;
