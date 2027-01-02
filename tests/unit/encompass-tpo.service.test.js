/**
 * Development work by David Lane
 */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import {
  auditExternalOrgsBatch,
  buildGeocodeKey,
  buildSafeExternalOrgPatch,
  clearExternalOrgsCache,
  fetchAllExternalOrgs,
  geocodeExternalOrgBatch,
  massUpdateExternalOrgs,
  normalizeExternalOrg,
  resolveInheritedAddresses,
} from '../../services/encompass-tpo.service.js';

describe('encompass-tpo.service', () => {
  beforeEach(() => {
    clearExternalOrgsCache();
  });

  describe('buildGeocodeKey', () => {
    it('normalizes street, city, state, and zip5', () => {
      expect(
        buildGeocodeKey({
          street1: '  123  Main   St ',
          city: ' Irvine ',
          state: 'ca',
          zip: '92618-1234',
        }),
      ).toBe('123 main st, irvine, ca, 92618');
    });

    it('returns empty string when no usable location fields exist', () => {
      expect(buildGeocodeKey({})).toBe('');
      expect(buildGeocodeKey(null)).toBe('');
      expect(buildGeocodeKey({ street1: '   ', city: '', state: '', zip: '' })).toBe('');
    });
  });

  describe('normalizeExternalOrg', () => {
    it('normalizes nested V3 companyDetails records', () => {
      const org = normalizeExternalOrg({
        id: '100',
        name: 'Acme Mortgage',
        isLoginDisabled: false,
        parent: { entityId: '1', entityName: 'Root TPO' },
        companyDetails: {
          type: 'Branch',
          organizationId: 'ORG-100',
          companyLegalName: 'Acme Mortgage LLC',
          channels: ['Broker', 'Correspondent'],
          underwritingTypes: ['Delegated'],
          address: {
            street1: '500 Park Ave',
            city: 'New York',
            state: 'ny',
            zip: '10022-0001',
          },
          phone: '555-0100',
          email: 'ops@acme.test',
          website: 'acme.test',
        },
        basicInfo: {
          businessInformation: { nmlsId: '123456' },
        },
        primarySalesRepAe: {
          user: { entityId: 'ae1', entityName: 'Jordan AE' },
        },
      });

      expect(org.id).toBe('100');
      expect(org.name).toBe('Acme Mortgage');
      expect(org.legalName).toBe('Acme Mortgage LLC');
      expect(org.organizationId).toBe('ORG-100');
      expect(org.orgType).toBe('Branch');
      expect(org.parentId).toBe('1');
      expect(org.parentName).toBe('Root TPO');
      expect(org.channels).toEqual(['Broker', 'Correspondent']);
      expect(org.underwritingTypes).toEqual(['Delegated']);
      expect(org.nmlsId).toBe('123456');
      expect(org.primaryAe).toBe('Jordan AE');
      expect(org.address.hasAddress).toBe(true);
      expect(org.address.state).toBe('NY');
      expect(org.geocodeKey).toBe('500 park ave, new york, ny, 10022');
      expect(org.geocodeStatus).toBe('pending');
    });

    it('supports flat legacy fields and billingAddress fallback', () => {
      const org = normalizeExternalOrg({
        entityId: 'legacy-7',
        companyName: 'Legacy Broker',
        orgType: 'Company',
        disabled: true,
        billingAddress: {
          city: 'Austin',
          state: 'TX',
          zipCode: '78701',
        },
      });

      expect(org.id).toBe('legacy-7');
      expect(org.name).toBe('Legacy Broker');
      expect(org.disabled).toBe(true);
      expect(org.address.city).toBe('Austin');
      expect(org.address.state).toBe('TX');
      expect(org.address.zip).toBe('78701');
      expect(org.address.hasAddress).toBe(true);
    });

    it('handles missing address fields gracefully', () => {
      const org = normalizeExternalOrg({ id: 'empty-1', name: 'No Address Org' });
      expect(org.address.hasAddress).toBe(false);
      expect(org.geocodeKey).toBe('');
      expect(org.geocodeStatus).toBe('no_address');
    });
  });

  describe('resolveInheritedAddresses', () => {
    it('inherits parent address when child has none and sets flag', () => {
      const parent = normalizeExternalOrg({
        id: 'p1',
        name: 'Parent Co',
        companyDetails: {
          type: 'Company',
          address: { street1: '100 Main St', city: 'Denver', state: 'CO', zip: '80202' },
        },
      });
      const child = normalizeExternalOrg({
        id: 'c1',
        name: 'Child Branch',
        parent: { entityId: 'p1', entityName: 'Parent Co' },
        companyDetails: { type: 'Branch' },
      });

      resolveInheritedAddresses([parent, child]);

      expect(child.address.hasAddress).toBe(true);
      expect(child.address.inheritedFromParent).toBe(true);
      expect(child.address.inheritedFromName).toBe('Parent Co');
      expect(child.geocodeKey).toBe(parent.geocodeKey);
      expect(child.geocodeStatus).toBe('pending');
    });

    it('handles parent cycles safely without looping infinitely', () => {
      const a = normalizeExternalOrg({
        id: 'a',
        name: 'Org A',
        parent: { entityId: 'b' },
      });
      const b = normalizeExternalOrg({
        id: 'b',
        name: 'Org B',
        parent: { entityId: 'a' },
      });

      resolveInheritedAddresses([a, b]);

      expect(a.address.hasAddress).toBe(false);
      expect(b.address.hasAddress).toBe(false);
      expect(a.geocodeStatus).toBe('no_address');
    });
  });

  describe('fetchAllExternalOrgs', () => {
    const apiServer = 'https://mock.encompass.test';

    it('paginates across multiple pages until a short page is returned', async () => {
      const calls = [];
      const request = jest.fn(async ({ url }) => {
        calls.push(url);
        const u = new URL(url);
        const start = Number(u.searchParams.get('start'));
        if (start === 0) {
          return {
            status: 200,
            data: [
              { id: '1', name: 'Org 1', companyDetails: { address: { city: 'Miami', state: 'FL' } } },
              { id: '2', name: 'Org 2', companyDetails: { address: { city: 'Tampa', state: 'FL' } } },
            ],
          };
        }
        return {
          status: 200,
          data: [
            { id: '3', name: 'Org 3', companyDetails: { address: { city: 'Orlando', state: 'FL' } } },
          ],
        };
      });

      const res = await fetchAllExternalOrgs({ limit: 2 }, { request, apiServer, pool: null });

      expect(res.count).toBe(3);
      expect(res.pendingGeocodeCount).toBe(3);
      expect(calls).toHaveLength(2);
      expect(new URL(calls[0]).searchParams.get('start')).toBe('0');
      expect(new URL(calls[1]).searchParams.get('start')).toBe('2');
    });

    it('stops pagination if upstream ignores start and returns duplicate IDs', async () => {
      const request = jest.fn(async () => ({
        status: 200,
        data: [
          { id: '1', name: 'Dup 1', companyDetails: { address: { city: 'Miami', state: 'FL' } } },
          { id: '2', name: 'Dup 2', companyDetails: { address: { city: 'Tampa', state: 'FL' } } },
        ],
      }));

      const res = await fetchAllExternalOrgs({ limit: 2 }, { request, apiServer, pool: null });

      expect(res.count).toBe(2);
      expect(request).toHaveBeenCalledTimes(2);
    });

    it('retries with capitalized Entities and then no entities when list returns 400', async () => {
      const urls = [];
      const request = jest.fn(async ({ url }) => {
        urls.push(url);
        const u = new URL(url);
        if (u.searchParams.has('entities') || u.searchParams.has('Entities')) {
          return { status: 400, data: { message: 'bad param' } };
        }
        return {
          status: 200,
          data: [{ id: '10', name: 'Fallback OK', companyDetails: { address: { city: 'Boise', state: 'ID' } } }],
        };
      });

      const res = await fetchAllExternalOrgs({ limit: 50 }, { request, apiServer, pool: null });

      expect(res.count).toBe(1);
      expect(urls).toHaveLength(3);
      expect(new URL(urls[0]).searchParams.get('entities')).toBe('companyDetails');
      expect(new URL(urls[1]).searchParams.get('Entities')).toBe('companyDetails');
      expect(new URL(urls[2]).searchParams.has('entities')).toBe(false);
    });

    it('falls back to legacy /externalOrganizations/tpos route on 404', async () => {
      const urls = [];
      const request = jest.fn(async ({ url }) => {
        urls.push(url);
        if (url.includes('/settings/')) {
          return { status: 404, data: { message: 'not found' } };
        }
        return {
          status: 200,
          data: [{ id: 'leg-1', name: 'Legacy Org', companyDetails: { address: { city: 'Reno', state: 'NV' } } }],
        };
      });

      const res = await fetchAllExternalOrgs({ limit: 50 }, { request, apiServer, pool: null });

      expect(res.count).toBe(1);
      expect(urls[0]).toContain('/encompass/v3/settings/externalOrganizations/tpos');
      expect(urls[1]).toContain('/encompass/v3/externalOrganizations/tpos');
    });

    it('hydrates summary-only list items up to hydrateCap when none have addresses', async () => {
      const request = jest.fn(async ({ url }) => {
        if (url.includes('/tpos/1')) {
          return {
            status: 200,
            data: {
              id: '1',
              name: 'Org 1',
              companyDetails: { address: { street1: '1 Main', city: 'Boston', state: 'MA', zip: '02101' } },
            },
          };
        }
        if (url.includes('/tpos/2')) {
          return {
            status: 200,
            data: {
              id: '2',
              name: 'Org 2',
              companyDetails: { address: { street1: '2 Main', city: 'Seattle', state: 'WA', zip: '98101' } },
            },
          };
        }
        return {
          status: 200,
          data: [
            { id: '1', name: 'Org 1' },
            { id: '2', name: 'Org 2' },
            { id: '3', name: 'Org 3' },
          ],
        };
      });

      const res = await fetchAllExternalOrgs(
        { limit: 50, hydrateCap: 2 },
        { request, apiServer, pool: null },
      );

      expect(res.detailsHydrated).toBe(2);
      expect(res.detailsTruncated).toBe(true);
      expect(res.items.find((o) => o.id === '1').address.city).toBe('Boston');
      expect(res.items.find((o) => o.id === '3').address.hasAddress).toBe(false);
    });
  });

  describe('geocodeExternalOrgBatch', () => {
    it('deduplicates keys and reuses in-memory cache on repeat calls', async () => {
      const geocode = jest.fn(async () => ({
        latitude: 33.6846,
        longitude: -117.8265,
        display_name: 'Irvine, CA',
        source: 'mapbox',
      }));

      const addr = {
        key: '100 spectrum center dr, irvine, ca, 92618',
        street1: '100 Spectrum Center Dr',
        city: 'Irvine',
        state: 'CA',
        zip: '92618',
      };

      const first = await geocodeExternalOrgBatch([addr, addr], { geocode, pool: null });
      const second = await geocodeExternalOrgBatch([addr], { geocode, pool: null });

      expect(geocode).toHaveBeenCalledTimes(1);
      expect(first.results[addr.key].status).toBe('ok');
      expect(first.results[addr.key].precision).toBe('street');
      expect(first.results[addr.key].cached).toBe(false);
      expect(second.results[addr.key].cached).toBe(true);
    });

    it('falls back to city/state/ZIP when full street query misses', async () => {
      const geocode = jest.fn(async (query) => {
        if (query.includes('999 Nonexistent')) return { latitude: null, longitude: null };
        return {
          latitude: 39.7392,
          longitude: -104.9903,
          display_name: 'Denver, CO 80202',
          source: 'nominatim',
        };
      });

      const addr = {
        street1: '999 Nonexistent Suite 404',
        city: 'Denver',
        state: 'CO',
        zip: '80202',
      };
      const key = buildGeocodeKey(addr);
      const res = await geocodeExternalOrgBatch([addr], { geocode, pool: null });

      expect(geocode).toHaveBeenCalledTimes(2);
      expect(res.results[key].status).toBe('ok');
      expect(res.results[key].precision).toBe('city_zip');
      expect(res.results[key].lat).toBeCloseTo(39.7392);
    });

    it('records miss when both full and fallback geocodes fail', async () => {
      const geocode = jest.fn(async () => ({ latitude: null, longitude: null }));
      const addr = {
        street1: '1 Nowhere Rd',
        city: 'Ghosttown',
        state: 'ZZ',
        zip: '00000',
      };
      const key = buildGeocodeKey(addr);
      const res = await geocodeExternalOrgBatch([addr], { geocode, pool: null });

      expect(res.results[key].status).toBe('miss');
      expect(res.results[key].lat).toBeNull();
      expect(res.results[key].lng).toBeNull();
    });
  });

  describe('tri-state audit fields', () => {
    it('preserves isMfaEnabled as true, false, or null without coercing missing to false', () => {
      const onOrg = normalizeExternalOrg({ id: '1', isMfaEnabled: true, isLoginDisabled: false });
      const offOrg = normalizeExternalOrg({ id: '2', isMfaEnabled: false, isLoginDisabled: true });
      const unknownOrg = normalizeExternalOrg({ id: '3', name: 'Summary Only' });

      expect(onOrg.isMfaEnabled).toBe(true);
      expect(onOrg.isLoginDisabled).toBe(false);
      expect(onOrg.disabled).toBe(false);
      expect(onOrg.auditHydrated).toBe(true);

      expect(offOrg.isMfaEnabled).toBe(false);
      expect(offOrg.isLoginDisabled).toBe(true);
      expect(offOrg.disabled).toBe(true);

      expect(unknownOrg.isMfaEnabled).toBeNull();
      expect(unknownOrg.isLoginDisabled).toBeNull();
      expect(unknownOrg.disabled).toBe(false);
      expect(unknownOrg.auditHydrated).toBe(false);
    });

    it('extracts basicInfo and companyDetails audit flags', () => {
      const org = normalizeExternalOrg({
        id: '9',
        isMfaEnabled: true,
        brokerOptions: 'DisableFeeManagement',
        companyDetails: { noAfterHourWires: true, canAcceptFirstPayments: false },
        basicInfo: {
          approvalStatus: { addToWatchlist: true },
          businessInformation: {
            canFundInOwnName: false,
            canCloseInOwnName: true,
            isLpaSponsored: true,
          },
        },
      });

      expect(org.brokerOptions).toBe('DisableFeeManagement');
      expect(org.noAfterHourWires).toBe(true);
      expect(org.canAcceptFirstPayments).toBe(false);
      expect(org.addToWatchlist).toBe(true);
      expect(org.canFundInOwnName).toBe(false);
      expect(org.canCloseInOwnName).toBe(true);
      expect(org.isLpaSponsored).toBe(true);
    });
  });

  describe('buildSafeExternalOrgPatch', () => {
    it('builds single-field MFA patch', () => {
      expect(buildSafeExternalOrgPatch({ isMfaEnabled: true })).toEqual({ isMfaEnabled: true });
    });

    it('builds nested multi-field ICE V3 patch', () => {
      expect(
        buildSafeExternalOrgPatch({
          isMfaEnabled: true,
          noAfterHourWires: false,
          addToWatchlist: true,
          canFundInOwnName: false,
          timeZone: 'PacificTime',
        }),
      ).toEqual({
        isMfaEnabled: true,
        companyDetails: { noAfterHourWires: false, timeZone: 'PacificTime' },
        basicInfo: {
          approvalStatus: { addToWatchlist: true },
          businessInformation: { canFundInOwnName: false },
        },
      });
    });

    it('rejects empty, unknown, non-boolean, and blank string inputs with 400', () => {
      expect(() => buildSafeExternalOrgPatch({})).toThrow(/At least one field change/);
      try {
        buildSafeExternalOrgPatch({ unknownField: true });
        throw new Error('should have thrown');
      } catch (err) {
        expect(err.statusCode).toBe(400);
      }
      try {
        buildSafeExternalOrgPatch({ isMfaEnabled: 'true' });
        throw new Error('should have thrown');
      } catch (err) {
        expect(err.statusCode).toBe(400);
      }
      try {
        buildSafeExternalOrgPatch({ timeZone: '   ' });
        throw new Error('should have thrown');
      } catch (err) {
        expect(err.statusCode).toBe(400);
      }
    });
  });

  describe('auditExternalOrgsBatch', () => {
    const apiServer = 'https://mock.encompass.test';

    it('fetches details with partial failure isolation and legacy 404 fallback', async () => {
      const request = jest.fn(async ({ url }) => {
        if (url.includes('/settings/') && url.endsWith('/tpos/2')) {
          return { status: 404, data: { message: 'not found' } };
        }
        if (!url.includes('/settings/') && url.endsWith('/tpos/2')) {
          return { status: 200, data: { id: '2', name: 'Org 2', isMfaEnabled: false } };
        }
        if (url.endsWith('/tpos/3')) {
          return { status: 500, data: { message: 'boom' } };
        }
        return { status: 200, data: { id: '1', name: 'Org 1', isMfaEnabled: true } };
      });

      const res = await auditExternalOrgsBatch(['1', '2', '3'], { request, apiServer });

      expect(res.checkedCount).toBe(3);
      expect(res.okCount).toBe(2);
      expect(res.errorCount).toBe(1);
      expect(res.results[0].org.isMfaEnabled).toBe(true);
      expect(res.results[1].org.isMfaEnabled).toBe(false);
      expect(res.results[2].ok).toBe(false);
      expect(res.results[2].error).toBe('boom');
    });

    it('rejects traversal IDs and batches over 20 orgs', async () => {
      const request = jest.fn();
      await expect(
        auditExternalOrgsBatch(['../secret'], { request, apiServer }),
      ).rejects.toMatchObject({ statusCode: 400 });
      const tooMany = Array.from({ length: 21 }, (_, i) => `id-${i}`);
      await expect(
        auditExternalOrgsBatch(tooMany, { request, apiServer }),
      ).rejects.toMatchObject({ statusCode: 400 });
      expect(request).not.toHaveBeenCalled();
    });
  });

  describe('massUpdateExternalOrgs', () => {
    const apiServer = 'https://mock.encompass.test';

    it('dryRun returns patchPayload without calling Encompass even above live cap', async () => {
      const request = jest.fn();
      const orgIds = Array.from({ length: 25 }, (_, i) => `org-${i}`);

      const res = await massUpdateExternalOrgs(
        { orgIds, changes: { isMfaEnabled: true }, dryRun: true },
        { request, apiServer },
      );

      expect(res.dryRun).toBe(true);
      expect(res.targetCount).toBe(25);
      expect(res.patchPayload).toEqual({ isMfaEnabled: true });
      expect(request).not.toHaveBeenCalled();
    });

    it('rejects live apply without confirm: true or with > 20 orgs', async () => {
      const request = jest.fn();
      await expect(
        massUpdateExternalOrgs(
          { orgIds: ['1'], changes: { isMfaEnabled: true }, dryRun: false, confirm: false },
          { request, apiServer },
        ),
      ).rejects.toMatchObject({ statusCode: 400 });

      const tooMany = Array.from({ length: 21 }, (_, i) => `org-${i}`);
      await expect(
        massUpdateExternalOrgs(
          { orgIds: tooMany, changes: { isMfaEnabled: true }, dryRun: false, confirm: true },
          { request, apiServer },
        ),
      ).rejects.toMatchObject({ statusCode: 400 });
      expect(request).not.toHaveBeenCalled();
    });

    it('sends PATCH with ?view=entity, isolates partial failure, and normalizes returned org', async () => {
      const calls = [];
      const request = jest.fn(async (cfg) => {
        calls.push(cfg);
        if (cfg.url.includes('/tpos/2?')) {
          return { status: 403, data: { message: 'forbidden' } };
        }
        return { status: 200, data: { id: '1', name: 'Org 1', isMfaEnabled: true } };
      });

      const res = await massUpdateExternalOrgs(
        { orgIds: ['1', '2'], changes: { isMfaEnabled: true }, dryRun: false, confirm: true },
        { request, apiServer },
      );

      expect(res.dryRun).toBe(false);
      expect(res.updatedCount).toBe(1);
      expect(res.failedCount).toBe(1);
      expect(calls[0].method).toBe('patch');
      expect(calls[0].url).toBe(
        `${apiServer}/encompass/v3/settings/externalOrganizations/tpos/1?view=entity`,
      );
      expect(calls[0].data).toEqual({ isMfaEnabled: true });
      expect(res.results[0].org.isMfaEnabled).toBe(true);
      expect(res.results[1].ok).toBe(false);
      expect(res.results[1].error).toBe('forbidden');
    });
  });
});
