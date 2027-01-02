/**
 * Development work by David Lane
 */
import { Router } from 'express';
import { requireHostedFinanceSignIn } from '../lib/finance-session.js';
import { encompassEnvMiddleware } from '../controllers/encompass-live-api.controller.js';
import {
  getExternalOrgs,
  postAuditExternalOrgs,
  postGeocodeExternalOrgs,
  postMassUpdateExternalOrgs,
} from '../controllers/encompass-tpo.controller.js';

const router = Router();
// These routes read and bulk-change real Encompass organizations.
router.use(requireHostedFinanceSignIn);
router.use(encompassEnvMiddleware);

router.get('/external-orgs', getExternalOrgs);
router.post('/external-orgs/geocode', postGeocodeExternalOrgs);
router.post('/external-orgs/audit', postAuditExternalOrgs);
router.post('/external-orgs/mass-update', postMassUpdateExternalOrgs);

export default router;
