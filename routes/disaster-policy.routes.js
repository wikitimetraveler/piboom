/**
 * Disaster Policy Desk — /api/disaster-policy
 * Development work by David Lane
 */
import { Router } from 'express';
import * as ctrl from '../controllers/disaster-policy.controller.js';
import { requireDisasterWriteAccess } from '../lib/disaster-refresh-auth.js';
import { disasterRateLimiters } from '../lib/disaster-rate-limit.js';

const router = Router();

router.get('/events', disasterRateLimiters.read, ctrl.listEvents);
router.post('/events', requireDisasterWriteAccess, disasterRateLimiters.policyWrite, ctrl.createEvent);
router.post('/impact-preview', disasterRateLimiters.read, ctrl.impactPreview);
router.get('/fema/:disasterNumber/counties', disasterRateLimiters.read, ctrl.femaCounties);
router.get('/events/:id', disasterRateLimiters.read, ctrl.getEvent);
router.patch('/events/:id', requireDisasterWriteAccess, disasterRateLimiters.policyWrite, ctrl.updateEvent);
router.delete('/events/:id', requireDisasterWriteAccess, disasterRateLimiters.policyWrite, ctrl.deleteEvent);
router.post('/events/:id/areas', requireDisasterWriteAccess, disasterRateLimiters.policyWrite, ctrl.appendAreas);
router.patch('/events/:id/areas', requireDisasterWriteAccess, disasterRateLimiters.policyWrite, ctrl.patchAreas);
router.delete('/events/:id/areas/:areaId', requireDisasterWriteAccess, disasterRateLimiters.policyWrite, ctrl.deleteArea);
router.patch('/events/:id/status', requireDisasterWriteAccess, disasterRateLimiters.policyWrite, ctrl.patchStatus);
router.get('/events/:id/impacted-loans', disasterRateLimiters.read, ctrl.impactedLoans);

export default router;
