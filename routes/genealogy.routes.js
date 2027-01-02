/**
 * Development work by David Lane
 */
/**
 * Genealogy source file.
 * Author: Levi Lane.
 */
import express from 'express';
import {
  getFamilyData,
  getPeople,
  getPerson,
  search,
  getKinshipPath,
  getGeneration,
  getPeopleAliveInYear,
  getMusicalEraInfo,
  getStats,
  getRelationshipList,
  getRelationshipStatsData,
  getGenealogyCodes,
  getMuseumContentData,
  getFeaturedStoryData,
  getProminentLanesData,
  getLaneTradingCardsData,
  getLaneTradingCardData,
  getLanePdfGallery,
  getLanePdfGalleryHides,
  postLanePdfGalleryHidePlate,
  postLanePdfGalleryUndoHide,
  deleteLanePdfGalleryClientHides,
  postLanePdfGalleryBulkImport,
  getLanePdfGalleryPresets,
  postLanePdfGalleryPreset,
  deleteLanePdfGalleryPreset,
  postLanePdfGalleryPresetsImport,
  getLaneBookSayingsData,
  getWarCampaignsData,
  getWarParticipantsData,
  getOccupationsData,
  getLaneMigrationData,
  getDirectAncestorStoryData,
  getDirectDescendantStoryData,
  getGenealogyGoogleApiKey,
  getGenealogyMapboxAccessToken,
  getGenealogyGeocodeAddress,
  getMusicalTimeline,
  importImages,
  genealogyImageUpload
} from '../controllers/genealogy.controller.js';
import laneFamilyAIRouter from '../controllers/lane-family-ai.controller.js';

const router = express.Router();

router.use('/ai', laneFamilyAIRouter);

// Get complete family data for D3 visualization
router.get('/data', getFamilyData);

// Get all people
router.get('/people', getPeople);

// Search people (name, place, year, work, register code)
router.get('/search', search);

// Shortest path between two people — register before /:id
router.get('/path', getKinshipPath);

// Get family tree statistics
router.get('/stats', getStats);

// Relationships (Postgres lane_relationship) + decoded 1891 register codes
router.get('/relationships', getRelationshipList);
router.get('/relationships/stats', getRelationshipStatsData);
router.get('/genealogy-codes', getGenealogyCodes);
router.get('/genealogy-codes/:section/:familyNo', getGenealogyCodes);

// Get musical timeline
router.get('/musical-timeline', getMusicalTimeline);

// Museum storytelling content endpoints
router.get('/museum-content', getMuseumContentData);
router.get('/featured-story', getFeaturedStoryData);
router.get('/prominent-lanes', getProminentLanesData);
router.get('/lane-cards', getLaneTradingCardsData);
router.get('/lane-cards/:cardId', getLaneTradingCardData);
router.get('/lane-pdf/gallery', getLanePdfGallery);
router.get('/lane-pdf/hides', getLanePdfGalleryHides);
router.post('/lane-pdf/hides', postLanePdfGalleryHidePlate);
router.post('/lane-pdf/hides/undo', postLanePdfGalleryUndoHide);
router.post('/lane-pdf/hides/import', postLanePdfGalleryBulkImport);
router.delete('/lane-pdf/hides', deleteLanePdfGalleryClientHides);
router.get('/lane-pdf/presets', getLanePdfGalleryPresets);
router.post('/lane-pdf/presets', postLanePdfGalleryPreset);
router.delete('/lane-pdf/presets', deleteLanePdfGalleryPreset);
router.post('/lane-pdf/presets/import', postLanePdfGalleryPresetsImport);
router.get('/lane-book-sayings', getLaneBookSayingsData);
router.get('/wars', getWarCampaignsData);
router.get('/wars/:warSlug/participants', getWarParticipantsData);
router.get('/occupations', getOccupationsData);
router.get('/migration', getLaneMigrationData);
router.get('/direct-line-story', getDirectAncestorStoryData);
router.get('/direct-descendant-story', getDirectDescendantStoryData);
router.get('/google-api-key', getGenealogyGoogleApiKey);
router.get('/mapbox-access-token', getGenealogyMapboxAccessToken);
router.get('/geocode-address', getGenealogyGeocodeAddress);

// Upload genealogy page photos (camera/import)
router.post('/import-images', genealogyImageUpload.array('photos', 40), importImages);

// Get people by generation
router.get('/generation/:generation', getGeneration);

// Get people alive in a specific year
router.get('/year/:year/people', getPeopleAliveInYear);

// Get musical era info for a year
router.get('/year/:year/music', getMusicalEraInfo);

// Get person by ID (must be last to avoid conflicts)
router.get('/:id', getPerson);

export default router;

