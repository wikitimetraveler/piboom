/**
 * Development work by David Lane
 */
import { Router } from 'express';
import { getSession, postLogout, postVerifyUserPassword } from '../controllers/app-user-auth.controller.js';

const router = Router();
router.get('/session', getSession);
router.post('/verify-user-password', postVerifyUserPassword);
router.post('/logout', postLogout);
export default router;
