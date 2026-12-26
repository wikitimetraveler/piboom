/**
 * Development work by David Lane
 */
import { Router } from 'express';
import laundryAssistantController from '../controllers/laundry-assistant.controller.js';

const router = Router();
router.use('/assistant', laundryAssistantController);

export default router;
