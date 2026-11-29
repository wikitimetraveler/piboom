/**
 * Development work by David Lane
 */
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  buildSyntheticEadZip,
  clearEadSessionsForTests,
  parseEadAppraisalZip,
} from '../../services/ead-appraisal.service.js';
import {
  fileEadAppraisalPdf,
  listEadFolder,
  readEadFolderFile,
} from '../../services/ead-encompass.service.js';
import { fileEadToEncompassHandler } from '../../controllers/ead.controller.js';

const LOAN_ID = '11111111-1111-4111-8111-111111111111';

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

describe('ead-encompass.service', () => {
  let folderDir;

  beforeEach(async () => {
    folderDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ead-folder-'));
  });

  afterEach(async () => {
    await clearEadSessionsForTests();
    await fs.rm(folderDir, { recursive: true, force: true });
  });

  test('file route requires the finance password cookie', async () => {
    const res = mockRes();
    await fileEadToEncompassHandler({ headers: {}, body: {} }, res);
    expect(res.statusCode).toBe(401);
    expect(res.body.code).toBe('AUTH_REQUIRED');
  });

  test('saves the PDF in the folder when Encompass credentials are missing', async () => {
    const parsed = await parseEadAppraisalZip(buildSyntheticEadZip(), {
      originalName: 'SF5_Appraisal.zip',
    });
    const result = await fileEadAppraisalPdf(
      { sessionId: parsed.sessionId, loanRef: '1234567', folderDir, when: new Date('2026-11-28T12:00:00Z') },
      {
        getToken: async () => {
          throw new Error('Missing Encompass credentials (correspondent): ENCOMPASS_USERNAME');
        },
      }
    );

    expect(result.folder.name).toBe('20261128-1234567-SF5_Appraisal_v1.4.pdf');
    expect(result.encompass.filed).toBe(false);
    expect(result.encompass.code).toBe('ENCOMPASS_NOT_CONFIGURED');
    const listed = await listEadFolder(folderDir);
    expect(listed.map((file) => file.name)).toEqual([result.folder.name]);
    const downloaded = await readEadFolderFile(result.folder.name, folderDir);
    expect(downloaded.buffer.slice(0, 5).toString()).toBe('%PDF-');
    expect(await readEadFolderFile('../secret.pdf', folderDir)).toBeNull();
  });

  test('uploads the PDF to the loan and assigns the Appraisal document', async () => {
    const parsed = await parseEadAppraisalZip(buildSyntheticEadZip(), {
      originalName: 'SF5_Appraisal.zip',
    });
    const calls = [];
    const http = {
      async post(url, body) {
        calls.push(['post', url]);
        if (url.includes('loanPipeline')) return { data: [{ loanId: LOAN_ID }] };
        if (url.includes('attachmentUploadUrl')) {
          expect(body.file.contentType).toBe('application/pdf');
          expect(body.file.size).toBeGreaterThan(0);
          return {
            data: {
              uploadUrl: 'https://media.example/put',
              attachmentId: 'att-1',
              authorizationHeader: 'elli-signature abc',
            },
          };
        }
        if (url.includes('/documents?')) return { data: [{ id: 'doc-9', title: 'Appraisal' }] };
        throw new Error(`unexpected post ${url}`);
      },
      async put(url, body, config) {
        calls.push(['put', url, config.headers.Authorization]);
        expect(Buffer.isBuffer(body) || body instanceof Uint8Array).toBe(true);
        return { data: {} };
      },
      async get(url) {
        calls.push(['get', url]);
        return { data: [] };
      },
      async patch(url, body) {
        calls.push(['patch', url]);
        expect(body).toEqual([{ entityId: 'att-1', entityType: 'Attachment' }]);
        return { data: {} };
      },
    };

    const result = await fileEadAppraisalPdf(
      { sessionId: parsed.sessionId, loanRef: '998877', folderDir },
      { http, getToken: async () => 'token-1', apiRoot: 'https://api.example' }
    );

    expect(result.encompass).toEqual({
      filed: true,
      loanId: LOAN_ID,
      attachmentId: 'att-1',
      documentId: 'doc-9',
      documentWarning: null,
    });
    expect(calls.map((call) => call[0])).toEqual(['post', 'post', 'put', 'get', 'post', 'patch']);
    expect(calls[2][1]).toBe('https://media.example/put');
    expect(calls[2][2]).toBe('elli-signature abc');
    expect(await listEadFolder(folderDir)).toHaveLength(1);
  });
});
