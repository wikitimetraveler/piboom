/**
 * Development work by David Lane
 */
import { jest } from '@jest/globals';

const geocodeAddressFree = jest.fn();
const mockPoolQuery = jest.fn();
const getDisasterIngestStatus = jest.fn();
const ingestFema = jest.fn();
const ingestFirmsNrt = jest.fn();
const ingestUsgsQuakes = jest.fn();
const ingestNwsCap = jest.fn();
const ingestNhc = jest.fn();
const backfillDisasterGeocodes = jest.fn();
const pruneOldDisasters = jest.fn();
const syncGovernorDeclarationsFromOpenFema = jest.fn();
const refreshDisasterImpactGraphFromCurrentData = jest.fn();
const getAllLoans = jest.fn().mockResolvedValue([]);
const batchAnalyzeRisk = jest.fn().mockResolvedValue([]);

await jest.unstable_mockModule('../../services/database.service.js', () => ({
  getPool: jest.fn(() => ({ query: mockPoolQuery })),
}));

await jest.unstable_mockModule('../../services/free-geocoding.service.js', () => ({
  geocodeAddressFree
}));

await jest.unstable_mockModule('../../services/disasters.service.js', () => ({
  initDisastersSchema: jest.fn().mockResolvedValue(undefined),
  upsertDisasters: jest.fn(),
  normalizeFemaV2ToUnified: jest.fn(),
  ingestFema,
  ingestFirmsNrt,
  ingestUsgsQuakes,
  ingestNwsCap,
  ingestNhc,
  ingestCaFireCameras: jest.fn(),
  backfillDisasterGeocodes,
  pruneOldDisasters,
  getDisasterIngestStatus,
  DISASTER_ROLLING_WINDOW_DAYS: 90
}));

await jest.unstable_mockModule('../../services/governor-declarations.service.js', () => ({
  syncGovernorDeclarationsFromOpenFema,
}));

const ingestHazardWebcams = jest.fn();
const geocodeCountyStateWithCache = jest.fn();

await jest.unstable_mockModule('../../services/hazard-webcam-ingest.service.js', () => ({
  ingestHazardWebcams,
  getHazardWebcamById: jest.fn(),
  getHazardWebcamStats: jest.fn(),
  resolveUsgsNimsLatestImage: jest.fn(),
  resolveUsgsVolcanoLatestImage: jest.fn(),
  resolveFaaWeatherCamLatestImage: jest.fn(),
}));

await jest.unstable_mockModule('../../services/geocoding-cache.service.js', () => ({
  geocodeCountyStateWithCache,
}));

await jest.unstable_mockModule('../../services/disaster-impact-graph.service.js', () => ({
  refreshDisasterImpactGraphFromCurrentData,
}));

await jest.unstable_mockModule('../../services/disaster-spatial.service.js', () => ({
  resolveCamerasNearPoint: jest.fn(),
  resolveDisastersNearPoint: jest.fn(),
  resolveLoansNearPoint: jest.fn(),
}));

await jest.unstable_mockModule('../../services/loan-pipeline.service.js', () => ({
  getAllLoans,
}));

await jest.unstable_mockModule('../../services/disaster-risk.service.js', () => ({
  batchAnalyzeRisk,
}));

const {
  geocodeAddress,
  listDisasters,
  statsDisasters,
  refreshDisasters,
  getRefreshStatus,
  refreshCameras,
  exportCsv,
  analyzeSpreadsheet,
} = await import('../../controllers/disasters.controller.js');

const createRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('disasters.controller geocodeAddress', () => {
  beforeEach(() => {
    geocodeAddressFree.mockReset();
  });

  test('returns 400 when q is missing', async () => {
    const req = { query: {} };
    const res = createRes();

    await geocodeAddress(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Query parameter q is required',
    });
    expect(geocodeAddressFree).not.toHaveBeenCalled();
  });

  test('returns coordinates when geocodeAddressFree succeeds', async () => {
    geocodeAddressFree.mockResolvedValue({
      latitude: 34.05,
      longitude: -118.25,
      display_name: 'Los Angeles, CA, USA',
    });

    const req = { query: { q: 'Los Angeles, CA' } };
    const res = createRes();

    await geocodeAddress(req, res);

    expect(geocodeAddressFree).toHaveBeenCalledWith('Los Angeles, CA');
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      query: 'Los Angeles, CA',
      latitude: 34.05,
      longitude: -118.25,
      label: 'Los Angeles, CA, USA',
    });
  });

  test('returns 404 when geocodeAddressFree has no coordinates', async () => {
    geocodeAddressFree.mockResolvedValue({ latitude: null, longitude: null });

    const req = { query: { q: 'nowhere xyz' } };
    const res = createRes();

    await geocodeAddress(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'No coordinates found',
      query: 'nowhere xyz',
    });
  });
});

describe('disasters.controller statsDisasters & refreshDisasters', () => {
  beforeEach(() => {
    mockPoolQuery.mockReset();
    getDisasterIngestStatus.mockReset();
    ingestFema.mockReset();
    ingestFirmsNrt.mockReset();
    ingestUsgsQuakes.mockReset();
    ingestNwsCap.mockReset();
    ingestNhc.mockReset();
    backfillDisasterGeocodes.mockReset().mockResolvedValue({ geocoded: 0 });
    pruneOldDisasters.mockReset().mockResolvedValue(undefined);
    syncGovernorDeclarationsFromOpenFema.mockReset().mockResolvedValue({ synced: 0 });
    refreshDisasterImpactGraphFromCurrentData.mockReset().mockResolvedValue({ refreshed: true });
  });

  test('statsDisasters merges sourceHealth timestamps and errors onto bySource', async () => {
    mockPoolQuery
      .mockResolvedValueOnce({ rows: [{ source: 'fema', count: '12' }, { source: 'usgs', count: '5' }] })
      .mockResolvedValueOnce({ rows: [{ event_type: 'fire', count: '10' }] })
      .mockResolvedValueOnce({ rows: [{ state_abbr: 'CA', count: '17' }] });
    getDisasterIngestStatus.mockResolvedValue([
      {
        source: 'fema',
        last_success_at: '2026-12-24T12:00:00.000Z',
        last_attempt_at: '2026-12-24T12:00:00.000Z',
        last_error: null,
        last_inserted: 3,
        last_fetched: 12,
      },
      {
        source: 'nws',
        last_success_at: null,
        last_attempt_at: '2026-12-24T12:00:05.000Z',
        last_error: 'NWS API error: 503 Service Unavailable',
        last_inserted: 0,
        last_fetched: 0,
      },
    ]);

    const res = createRes();
    await statsDisasters({ query: {} }, res);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: expect.objectContaining({
        bySource: expect.arrayContaining([
          expect.objectContaining({
            source: 'fema',
            count: '12',
            last_success_at: '2026-12-24T12:00:00.000Z',
            last_error: null,
          }),
          { source: 'usgs', count: '5' },
        ]),
        sourceHealth: expect.arrayContaining([
          expect.objectContaining({ source: 'nws', last_error: 'NWS API error: 503 Service Unavailable' }),
        ]),
      }),
    });
  });

  test('refreshDisasters flags partial failure when one source returns an error', async () => {
    ingestFema.mockResolvedValue({ inserted: 2, skipped: 0, fetched: 2 });
    ingestFirmsNrt.mockResolvedValue({ inserted: 0, skipped: 0, error: 'FIRMS timeout' });
    ingestUsgsQuakes.mockResolvedValue({ inserted: 1, skipped: 0, fetched: 4 });
    ingestNwsCap.mockResolvedValue({ inserted: 5, skipped: 0, fetched: 5 });
    ingestNhc.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });

    const res = createRes();
    await refreshDisasters({ query: {} }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        partial: true,
        hasErrors: true,
        failedSources: [{ source: 'firms', error: 'FIRMS timeout' }],
      })
    );
  });

  test('refreshDisasters returns 502 and success: false when all enabled sources fail', async () => {
    ingestFema.mockResolvedValue({ inserted: 0, error: 'FEMA down' });
    ingestFirmsNrt.mockResolvedValue({ inserted: 0, error: 'FIRMS down' });
    ingestUsgsQuakes.mockResolvedValue({ inserted: 0, error: 'USGS down' });
    ingestNwsCap.mockResolvedValue({ inserted: 0, error: 'NWS down' });
    ingestNhc.mockResolvedValue({ inserted: 0, error: 'NHC down' });

    const res = createRes();
    await refreshDisasters({ query: {} }, res);

    expect(res.status).toHaveBeenCalledWith(502);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        partial: false,
        hasErrors: true,
        error: expect.stringContaining('All disaster source pulls failed'),
        failedSources: expect.arrayContaining([
          { source: 'fema', error: 'FEMA down' },
          { source: 'nws', error: 'NWS down' },
        ]),
      })
    );
  });

  test('statsDisasters restricts counts to the 90-day window', async () => {
    mockPoolQuery
      .mockResolvedValueOnce({ rows: [{ source: 'fema', count: '3' }] })
      .mockResolvedValueOnce({ rows: [{ event_type: 'fire', count: '3' }] })
      .mockResolvedValueOnce({ rows: [{ state_abbr: 'CA', count: '3' }] });
    getDisasterIngestStatus.mockResolvedValue([]);

    const res = createRes();
    await statsDisasters({ query: {} }, res);

    expect(mockPoolQuery).toHaveBeenCalledTimes(3);
    for (const call of mockPoolQuery.mock.calls) {
      expect(call[0]).toContain('start_time >= $1');
      expect(Array.isArray(call[1])).toBe(true);
      expect(call[1]).toHaveLength(1);
    }
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({ windowDays: 90 }),
      })
    );
  });

  test('refreshDisasters runs batchAnalyzeRisk on pipeline loans when FEMA is enabled', async () => {
    ingestFema.mockResolvedValue({ inserted: 1, skipped: 0, fetched: 1 });
    ingestFirmsNrt.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    ingestUsgsQuakes.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    ingestNwsCap.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    ingestNhc.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    getAllLoans.mockResolvedValue([{ id: 1, loan_number: 'LN-1' }, { id: 2, loan_number: 'LN-2' }]);
    batchAnalyzeRisk.mockResolvedValue([{ disasterCount: 2 }, { disasterCount: 0 }]);

    const res = createRes();
    await refreshDisasters({ query: {} }, res);

    expect(getAllLoans).toHaveBeenCalled();
    expect(batchAnalyzeRisk).toHaveBeenCalledWith([{ id: 1, loan_number: 'LN-1' }, { id: 2, loan_number: 'LN-2' }]);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          loanRisk: { analyzed: 2, withDeclarations: 1 },
        }),
      })
    );
  });

  test('listDisasters batches comma-separated sources with per-source ROW_NUMBER cap', async () => {
    mockPoolQuery
      .mockResolvedValueOnce({ rows: [{ total: 2 }] })
      .mockResolvedValueOnce({
        rows: [
          { id: 1, source: 'fema', title: 'FEMA 1', _rn: 1 },
          { id: 2, source: 'usgs', title: 'USGS 1', _rn: 1 },
        ],
      });

    const res = createRes();
    await listDisasters({ query: { sources: 'fema,usgs', limit: '500' } }, res);

    expect(mockPoolQuery).toHaveBeenCalledTimes(2);
    expect(mockPoolQuery.mock.calls[1][0]).toContain('source = ANY(');
    expect(mockPoolQuery.mock.calls[1][0]).toContain('PARTITION BY source');
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          disasters: [
            { id: 1, source: 'fema', title: 'FEMA 1' },
            { id: 2, source: 'usgs', title: 'USGS 1' },
          ],
        }),
      })
    );
  });

  test('exportCsv honors query filters and neutralizes formula injection', async () => {
    mockPoolQuery.mockResolvedValueOnce({
      rows: [
        {
          source: 'fema',
          event_type: 'hurricane',
          county_name: 'Bay, FL',
          state_abbr: 'FL',
          start_time: '2026-10-01T00:00:00.000Z',
          end_time: null,
          title: '=HYPERLINK("http://evil")',
          lat: 30.1,
          lng: -85.6,
        },
      ],
    });
    const res = createRes();
    res.setHeader = jest.fn();
    res.send = jest.fn();

    await exportCsv({ query: { state: 'FL', source: 'fema' } }, res);

    expect(mockPoolQuery.mock.calls[0][0]).toContain('UPPER(TRIM(state_abbr))');
    expect(mockPoolQuery.mock.calls[0][1]).toEqual(['FL', 'fema']);
    expect(res.send).toHaveBeenCalled();
    const body = res.send.mock.calls[0][0];
    expect(body).toContain(`"'=HYPERLINK(""http://evil"")"`);
    expect(body).toContain('"Bay, FL"');
  });

  test('analyzeSpreadsheet enforces 500-property payload limit', async () => {
    const res = createRes();
    const properties = Array.from({ length: 501 }, (_, i) => ({ address: `${i} Main St` }));
    await analyzeSpreadsheet({ body: { properties } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });

  test('refreshDisasters rejects concurrent refresh with 409 REFRESH_IN_PROGRESS', async () => {
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    ingestFema.mockImplementation(() => gate.then(() => ({ inserted: 0, skipped: 0, fetched: 0 })));
    ingestFirmsNrt.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    ingestUsgsQuakes.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    ingestNwsCap.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    ingestNhc.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    getAllLoans.mockResolvedValue([]);

    const res1 = createRes();
    const res2 = createRes();
    const p1 = refreshDisasters({ query: {} }, res1);
    await refreshDisasters({ query: {} }, res2);

    expect(res2.status).toHaveBeenCalledWith(409);
    expect(res2.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, code: 'REFRESH_IN_PROGRESS' })
    );
    release();
    await p1;
    expect(res1.status).toHaveBeenCalledWith(200);
  });

  test('refreshDisasters with async=1 returns 202 and tracks job completion', async () => {
    ingestFema.mockResolvedValue({ inserted: 1, skipped: 0, fetched: 1 });
    ingestFirmsNrt.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    ingestUsgsQuakes.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    ingestNwsCap.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    ingestNhc.mockResolvedValue({ inserted: 0, skipped: 0, fetched: 0 });
    getAllLoans.mockResolvedValue([]);

    const res = createRes();
    await refreshDisasters({ query: { async: '1' } }, res);
    expect(res.status).toHaveBeenCalledWith(202);
    const body = res.json.mock.calls[0][0];
    expect(body.async).toBe(true);
    expect(body.jobId).toBeTruthy();

    await new Promise((resolve) => setTimeout(resolve, 25));
    const statusRes = createRes();
    getRefreshStatus({ params: { jobId: body.jobId } }, statusRes);
    const statusBody = statusRes.json.mock.calls[0][0];
    expect(statusBody.success).toBe(true);
    expect(statusBody.job.status).toBe('completed');
    expect(statusBody.job.progressPct).toBe(100);
  });

  test('refreshCameras rejects concurrent runs with 409 CAMERA_REFRESH_IN_PROGRESS', async () => {
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    ingestHazardWebcams.mockImplementation(() => gate.then(() => ({ upserted: 1 })));

    const res1 = createRes();
    const res2 = createRes();
    const p1 = refreshCameras({ query: {} }, res1);
    await refreshCameras({ query: {} }, res2);

    expect(res2.status).toHaveBeenCalledWith(409);
    expect(res2.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, code: 'CAMERA_REFRESH_IN_PROGRESS' })
    );
    release();
    await p1;
    expect(res1.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  test('listDisasters?geocode=1 skips geocoding for unauthenticated remote callers', async () => {
    geocodeCountyStateWithCache.mockReset();
    mockPoolQuery
      .mockResolvedValueOnce({ rows: [{ total: 1 }] })
      .mockResolvedValueOnce({
        rows: [{ id: 1, source: 'fema', county_name: 'Bay', state_abbr: 'FL', lat: null, lng: null }],
      });

    const res = createRes();
    await listDisasters({ query: { geocode: '1' }, headers: { 'x-forwarded-for': '203.0.113.9' }, ip: '10.0.0.1' }, res);
    expect(geocodeCountyStateWithCache).not.toHaveBeenCalled();
  });
});
