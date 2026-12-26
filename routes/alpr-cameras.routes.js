/**
 * License-plate reader camera locations — /api/alpr-cameras
 * Development work by David Lane
 */
import { Router } from 'express';
import { getCaliforniaCameras } from '../controllers/alpr-cameras.controller.js';

const router = Router();
router.get('/ca', getCaliforniaCameras);

export default router;
