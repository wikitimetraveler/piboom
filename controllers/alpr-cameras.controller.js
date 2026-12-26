/**
 * Development work by David Lane
 */
import { getAlprCameras } from '../services/alpr-cameras.service.js';

export async function getCaliforniaCameras(req, res) {
  try {
    const dataset = await getAlprCameras();
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.json(dataset);
  } catch (err) {
    console.error('❌ ALPR cameras unavailable:', err.message);
    return res.status(500).json({ success: false, error: 'Camera locations are unavailable right now' });
  }
}
