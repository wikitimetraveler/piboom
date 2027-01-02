/**
 * Development work by David Lane
 */
import {
  listGovernorDeclarations,
  createGovernorDeclaration,
  updateGovernorDeclaration,
  deleteGovernorDeclaration,
  getGovernorDeclaration,
  syncGovernorDeclarationsFromOpenFema,
  aggregateOpenFemaDeclarations,
  buildGovernorDeclarationsCsv,
  resetGovernorDeclarationsMemoryForTests,
  threeMonthsAgoIso,
} from '../../services/governor-declarations.service.js';

describe('governor-declarations.service', () => {
  beforeEach(() => {
    resetGovernorDeclarationsMemoryForTests();
  });

  test('starts empty with no static seed file', async () => {
    const rows = await listGovernorDeclarations({ since: '2026-08-01' });
    expect(rows).toEqual([]);
  });

  test('creates, updates, and deletes a real staff governor order', async () => {
    const created = await createGovernorDeclaration({
      kind: 'governor_order',
      state: 'ca',
      declaredDate: '2026-11-20',
      declarationId: 'EO TEST-1',
      incidentTitle: 'Test flood emergency',
      incidentBeginDate: '2026-11-18',
      areaSummary: 'Los Angeles County',
      notes: 'unit test row',
    });
    expect(created.id).toBeTruthy();
    expect(created.state).toBe('CA');
    expect(created.kind).toBe('governor_order');
    expect(created.source).toBe('manual');

    const updated = await updateGovernorDeclaration(created.id, {
      notes: 'updated note',
      areaSummary: 'Los Angeles and Orange Counties',
    });
    expect(updated.notes).toBe('updated note');
    expect(updated.areaSummary).toContain('Orange');

    const ok = await deleteGovernorDeclaration(created.id);
    expect(ok).toBe(true);
    expect(await getGovernorDeclaration(created.id)).toBeNull();
  });

  test('rejects bad kind and bad date', async () => {
    await expect(
      createGovernorDeclaration({
        kind: 'not_a_kind',
        state: 'FL',
        declaredDate: '2026-11-01',
        incidentTitle: 'x',
      })
    ).rejects.toMatchObject({ code: 'KIND_INVALID' });

    await expect(
      createGovernorDeclaration({
        kind: 'federal_em',
        state: 'FL',
        declaredDate: '11/01/2026',
        incidentTitle: 'x',
      })
    ).rejects.toMatchObject({ code: 'DATE_INVALID' });
  });

  test('aggregateOpenFemaDeclarations collapses county rows', () => {
    const aggregated = aggregateOpenFemaDeclarations([
      {
        femaDeclarationString: 'DR-4955-FL',
        disasterNumber: 4955,
        state: 'FL',
        declarationType: 'DR',
        declarationDate: '2026-10-27T00:00:00.000Z',
        incidentBeginDate: '2026-10-06T00:00:00.000Z',
        declarationTitle: 'HURRICANE ISAIAS',
        designatedArea: 'Bay (County)',
      },
      {
        femaDeclarationString: 'DR-4955-FL',
        disasterNumber: 4955,
        state: 'FL',
        declarationType: 'DR',
        declarationDate: '2026-10-27T00:00:00.000Z',
        incidentBeginDate: '2026-10-06T00:00:00.000Z',
        declarationTitle: 'HURRICANE ISAIAS',
        designatedArea: 'Escambia (County)',
      },
    ]);
    expect(aggregated).toHaveLength(1);
    expect(aggregated[0].declarationId).toBe('DR-4955-FL');
    expect(aggregated[0].kind).toBe('federal_dr');
    expect(aggregated[0].source).toBe('openfema');
    expect(aggregated[0].areaSummary).toMatch(/Bay|Escambia/);
  });

  test('syncGovernorDeclarationsFromOpenFema upserts live-shaped OpenFEMA rows', async () => {
    const fetchImpl = async () => ({
      ok: true,
      json: async () => ({
        DisasterDeclarationsSummaries: [
          {
            femaDeclarationString: 'DR-4955-FL',
            disasterNumber: 4955,
            state: 'FL',
            declarationType: 'DR',
            declarationDate: '2026-10-27T00:00:00.000Z',
            incidentBeginDate: '2026-10-06T00:00:00.000Z',
            declarationTitle: 'HURRICANE ISAIAS',
            designatedArea: 'Bay (County)',
          },
          {
            femaDeclarationString: 'EM-3660-NM',
            disasterNumber: 3660,
            state: 'NM',
            declarationType: 'EM',
            declarationDate: '2026-10-26T00:00:00.000Z',
            incidentBeginDate: '2026-10-22T00:00:00.000Z',
            declarationTitle: 'SEVERE STORMS AND FLOODING',
            designatedArea: 'Cibola (County)',
          },
        ],
      }),
    });

    const first = await syncGovernorDeclarationsFromOpenFema({
      since: '2026-08-22',
      fetchImpl,
    });
    expect(first.error).toBeUndefined();
    expect(first.unique).toBe(2);
    expect(first.inserted).toBe(2);

    const listed = await listGovernorDeclarations({ since: '2026-08-22' });
    expect(listed).toHaveLength(2);
    expect(listed.every((r) => r.source === 'openfema')).toBe(true);

    const second = await syncGovernorDeclarationsFromOpenFema({
      since: '2026-08-22',
      fetchImpl,
    });
    expect(second.inserted).toBe(0);
    expect(second.updated).toBe(2);
  });

  const order = (fields = {}) => ({
    kind: 'governor_order',
    state: 'FL',
    declaredDate: '2026-11-20',
    declarationId: 'EO 26-227',
    incidentTitle: 'Flood emergency',
    ...fields,
  });
  const county = (designatedArea, fipsCountyCode, fields = {}) => ({
    femaDeclarationString: 'DR-4955-FL',
    disasterNumber: 4955,
    state: 'FL',
    fipsStateCode: '12',
    fipsCountyCode,
    declarationType: 'DR',
    incidentType: 'Hurricane',
    declarationDate: '2026-10-27T00:00:00.000Z',
    incidentBeginDate: '2026-10-06T00:00:00.000Z',
    declarationTitle: 'HURRICANE ISAIAS',
    designatedArea,
    paProgramDeclared: true,
    ...fields,
  });
  const syncWith = (rows) =>
    syncGovernorDeclarationsFromOpenFema({
      since: '2026-08-22',
      fetchImpl: async () => ({ ok: true, json: async () => ({ DisasterDeclarationsSummaries: rows }) }),
    });

  test('two states can share an order number, one state cannot repeat it', async () => {
    const florida = await createGovernorDeclaration(order());
    const texas = await createGovernorDeclaration(order({ state: 'TX' }));
    expect(texas.id).not.toBe(florida.id);

    await expect(createGovernorDeclaration(order())).rejects.toMatchObject({ code: 'DUPLICATE_ID' });
    await expect(updateGovernorDeclaration(texas.id, { state: 'FL' })).rejects.toMatchObject({ code: 'DUPLICATE_ID' });
    expect((await getGovernorDeclaration(texas.id)).state).toBe('TX');
    expect((await updateGovernorDeclaration(texas.id, { declarationId: 'EO 26-227' })).id).toBe(texas.id);
  });

  test('only web links are accepted as sources', async () => {
    for (const sourceUrl of ['javascript:alert(1)', 'data:text/html,x', 'flgov.com/eo']) {
      await expect(createGovernorDeclaration(order({ sourceUrl }))).rejects.toMatchObject({ code: 'SOURCE_URL_INVALID' });
    }
    const saved = await createGovernorDeclaration(order({ sourceUrl: ' https://www.flgov.com/eo ' }));
    expect(saved.sourceUrl).toBe('https://www.flgov.com/eo');
  });

  test('a staff row cannot claim to come from FEMA', async () => {
    const saved = await createGovernorDeclaration(order({ source: 'openfema' }));
    expect(saved.source).toBe('manual');
  });

  test('FEMA rows accept notes only, and sync keeps those notes', async () => {
    await syncWith([county('Bay (County)', '005')]);
    const [row] = await listGovernorDeclarations({ since: '2026-08-22' });

    await expect(updateGovernorDeclaration(row.id, { incidentTitle: 'Renamed' })).rejects.toMatchObject({ code: 'FEMA_ROW_READONLY' });
    await expect(deleteGovernorDeclaration(row.id)).rejects.toMatchObject({ code: 'FEMA_ROW_READONLY' });
    await updateGovernorDeclaration(row.id, { notes: 'Called the branch' });

    await syncWith([county('Bay (County)', '005'), county('Escambia (County)', '033')]);
    const [after] = await listGovernorDeclarations({ since: '2026-08-22' });
    expect(after).toMatchObject({ id: row.id, notes: 'Called the branch', incidentTitle: 'Hurricane Isaias' });
    expect(after.areas).toHaveLength(2);
  });

  test('sync removes expired FEMA rows but never staff rows or rows with notes', async () => {
    const governor = await createGovernorDeclaration(order());
    const federal = await createGovernorDeclaration(order({ kind: 'federal_em', declarationId: 'EM-9999-FL' }));
    const second = { femaDeclarationString: 'DR-4956-FL', disasterNumber: 4956 };
    await syncWith([county('Bay (County)', '005'), county('Bay (County)', '005', second)]);
    const noted = (await listGovernorDeclarations({ since: null })).find((r) => r.declarationId === 'DR-4956-FL');
    await updateGovernorDeclaration(noted.id, { notes: 'Keep' });

    const third = { femaDeclarationString: 'DR-4970-FL', disasterNumber: 4970 };
    const result = await syncWith([county('Bay (County)', '005', third)]);

    expect(result.removed).toBe(1);
    const ids = (await listGovernorDeclarations({ since: null })).map((r) => r.id);
    expect(ids).toEqual(expect.arrayContaining([governor.id, federal.id, noted.id]));
  });

  test('assistance, end date and deadline come from every county row', () => {
    const [row] = aggregateOpenFemaDeclarations([
      county('Bay (County)', '005', { ihProgramDeclared: true, lastIAFilingDate: '2026-12-28T00:00:00.000Z' }),
      county('Escambia (County)', '033', { incidentEndDate: '2026-10-11T00:00:00.000Z' }),
      county('Poarch Band of Creek Indians', '000'),
    ]);
    expect(row).toMatchObject({ incidentEndDate: '2026-10-11', iaFilingDeadline: '2026-12-28', incidentType: 'Hurricane' });
    expect(row.areas).toEqual([
      { name: 'Bay (County)', countyFips: '12005', statewide: false, ia: true, pa: true },
      { name: 'Escambia (County)', countyFips: '12033', statewide: false, ia: false, pa: true },
      { name: 'Poarch Band of Creek Indians', countyFips: null, statewide: false, ia: false, pa: true },
    ]);
  });

  test('the filing deadline is dropped when no area has Individual Assistance', () => {
    const [row] = aggregateOpenFemaDeclarations([
      county('Bay (County)', '005', { lastIAFilingDate: '2026-12-28T00:00:00.000Z' }),
    ]);
    expect(row.iaFilingDeadline).toBeNull();
  });

  test('listed FEMA rows report how many areas have each program', async () => {
    await syncWith([county('Bay (County)', '005', { ihProgramDeclared: true }), county('Escambia (County)', '033')]);
    const [row] = await listGovernorDeclarations({ since: '2026-08-22' });
    expect(row.assistance).toEqual({ areas: 2, individual: 1, public: 2 });
  });

  test('default since filter uses threeMonthsAgoIso', async () => {
    const since = threeMonthsAgoIso(new Date('2026-11-22T12:00:00Z'));
    expect(since).toBe('2026-08-22');
  });

  test('rejects incidentEndDate before incidentBeginDate on create and update', async () => {
    await expect(
      createGovernorDeclaration(order({ incidentBeginDate: '2026-11-20', incidentEndDate: '2026-11-10' }))
    ).rejects.toMatchObject({ code: 'END_BEFORE_BEGIN' });

    const created = await createGovernorDeclaration(order({ incidentBeginDate: '2026-11-10', incidentEndDate: '2026-11-15' }));
    await expect(
      updateGovernorDeclaration(created.id, { incidentEndDate: '2026-11-05' })
    ).rejects.toMatchObject({ code: 'END_BEFORE_BEGIN' });
  });

  test('accepts structured areas on manual governor orders and derives summary', async () => {
    const created = await createGovernorDeclaration(
      order({
        incidentType: 'Hurricane',
        status: 'escalated',
        relatedDeclarationId: 'DR-4955-FL',
        areas: [
          { name: 'Bay', countyFips: '12005', statewide: false, ia: false, pa: false },
          { name: 'Escambia', countyFips: '12033', statewide: false, ia: false, pa: false },
        ],
      })
    );
    expect(created.areas).toHaveLength(2);
    expect(created.areaSummary).toBe('Bay, Escambia');
    expect(created.incidentType).toBe('Hurricane');
    expect(created.status).toBe('escalated');
    expect(created.relatedDeclarationId).toBe('DR-4955-FL');

    await expect(
      createGovernorDeclaration(order({ declarationId: 'EO-BAD-AREA', areas: [{ name: 'Bad', countyFips: '123' }] }))
    ).rejects.toMatchObject({ code: 'AREA_INVALID' });
  });

  test('syncGovernorDeclarationsFromOpenFema paginates with $skip and protects against empty response wipe', async () => {
    const calls = [];
    const pagedFetch = async (url) => {
      calls.push(url);
      if (url.includes('$skip=0')) {
        return {
          ok: true,
          json: async () => ({
            DisasterDeclarationsSummaries: [
              county('Bay (County)', '005', { femaDeclarationString: 'DR-5001-FL', disasterNumber: 5001 }),
              county('Escambia (County)', '033', { femaDeclarationString: 'DR-5001-FL', disasterNumber: 5001 }),
            ],
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          DisasterDeclarationsSummaries: [
            county('Lee (County)', '071', { femaDeclarationString: 'DR-5002-FL', disasterNumber: 5002 }),
          ],
        }),
      };
    };

    const res = await syncGovernorDeclarationsFromOpenFema({
      since: '2026-08-22',
      pageSize: 2,
      maxPages: 3,
      fetchImpl: pagedFetch,
    });
    expect(calls).toHaveLength(2);
    expect(calls[1]).toContain('$skip=2');
    expect(res.complete).toBe(true);
    expect(res.pages).toBe(2);
    expect(res.unique).toBe(2);

    // Empty upstream glitch must NOT wipe existing synced rows
    const emptyRes = await syncGovernorDeclarationsFromOpenFema({
      since: '2026-08-22',
      fetchImpl: async () => ({ ok: true, json: async () => ({ DisasterDeclarationsSummaries: [] }) }),
    });
    expect(emptyRes.removed).toBe(0);
    expect(await listGovernorDeclarations({ since: '2026-08-22' })).toHaveLength(2);
  });

  test('buildGovernorDeclarationsCsv quotes commas and neutralizes formula injection', () => {
    const csv = buildGovernorDeclarationsCsv([
      {
        declaredDate: '2026-11-20',
        state: 'FL',
        kind: 'governor_order',
        status: 'active',
        declarationId: 'EO-1',
        incidentType: 'Flood',
        incidentTitle: '=CMD("bad"), North',
        notes: '+sum(1,2)',
        loanCount: 4,
        assistance: null,
        policyHold: { kind: 'pending', status: 'active' },
      },
    ]);
    expect(csv).toContain(`"'=CMD(""bad""), North"`);
    expect(csv).toContain(`"'+sum(1,2)"`);
    expect(csv).toContain('pending:active');
  });
});
