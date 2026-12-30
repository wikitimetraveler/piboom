/**
 * Obsidian Vault viewer/editor routes — /api/obsidian
 * Development work by David Lane
 */
import { Router } from 'express';
import * as ctrl from '../controllers/obsidian-vault.controller.js';
import { requireVaultAccess } from '../lib/obsidian-vault-auth.js';

const router = Router();

router.use(requireVaultAccess);

router.get('/status', ctrl.status);
router.get('/tree', ctrl.tree);
router.get('/search', ctrl.search);
router.get('/note', ctrl.getNote);
router.post('/note', ctrl.postNote);
router.put('/note', ctrl.putNote);
router.post('/folder', ctrl.postFolder);
router.patch('/note/rename', ctrl.patchRename);
router.delete('/note', ctrl.deleteNote);

export default router;
