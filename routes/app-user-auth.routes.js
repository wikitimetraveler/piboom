/**
 * Development work by David Lane
 */
import { Router } from 'express';
import { getSession, postLogout, postVerifyUserPassword } from '../controllers/app-user-auth.controller.js';
import { disasterRateLimiters } from '../lib/disaster-rate-limit.js';

const router = Router();
router.get('/session', getSession);
router.post('/verify-user-password', disasterRateLimiters.authLogin, postVerifyUserPassword);
router.post('/logout', postLogout);
export default router;
