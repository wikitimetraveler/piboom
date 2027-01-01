/**
 * Obsidian Vault viewer/editor routes — /api/obsidian
 * Development work by David Lane
 */
import { Router } from 'express';
import * as ctrl from '../controllers/obsidian-vault.controller.js';
import { requireVaultEdit } from '../lib/obsidian-vault-access.js';

const router = Router();

router.get('/status', ctrl.status);
router.get('/tree', ctrl.tree);
router.get('/graph', ctrl.graph);
router.get('/search', ctrl.search);
router.get('/note', ctrl.getNote);
router.post('/note', requireVaultEdit, ctrl.postNote);
router.put('/note', requireVaultEdit, ctrl.putNote);
router.post('/folder', requireVaultEdit, ctrl.postFolder);
router.patch('/note/rename', requireVaultEdit, ctrl.patchRename);
router.delete('/note', requireVaultEdit, ctrl.deleteNote);

export default router;
