/**
 * Disaster Policy Desk — /api/disaster-policy
 * Development work by David Lane
 */
import { Router } from 'express';
import * as ctrl from '../controllers/disaster-policy.controller.js';
import { requireDisasterWriteAccess } from '../lib/disaster-refresh-auth.js';

const router = Router();

router.get('/events', ctrl.listEvents);
router.post('/events', requireDisasterWriteAccess, ctrl.createEvent);
router.post('/impact-preview', ctrl.impactPreview);
router.get('/fema/:disasterNumber/counties', ctrl.femaCounties);
router.get('/events/:id', ctrl.getEvent);
router.patch('/events/:id', requireDisasterWriteAccess, ctrl.updateEvent);
router.delete('/events/:id', requireDisasterWriteAccess, ctrl.deleteEvent);
router.post('/events/:id/areas', requireDisasterWriteAccess, ctrl.appendAreas);
router.patch('/events/:id/areas', requireDisasterWriteAccess, ctrl.patchAreas);
router.delete('/events/:id/areas/:areaId', requireDisasterWriteAccess, ctrl.deleteArea);
router.patch('/events/:id/status', requireDisasterWriteAccess, ctrl.patchStatus);
router.get('/events/:id/impacted-loans', ctrl.impactedLoans);

export default router;
