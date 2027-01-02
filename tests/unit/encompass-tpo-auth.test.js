/**
 * Development work by David Lane
 */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import router from '../../routes/encompass-tpo.routes.js';
import {
  FINANCE_WRITE_COOKIE,
  createFinanceWriteToken,
  requireHostedFinanceSignIn,
} from '../../lib/finance-session.js';

function run(cookie) {
  const res = { status: jest.fn(() => res), json: jest.fn(() => res) };
  const next = jest.fn();
  requireHostedFinanceSignIn({ headers: { cookie } }, res, next);
  return { res, next };
}

describe('encompass-tpo route access', () => {
  const saved = { RENDER: process.env.RENDER, NODE_ENV: process.env.NODE_ENV };

  beforeEach(() => {
    process.env.RENDER = 'true';
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it('runs the sign-in check before every TPO route', () => {
    expect(router.stack[0].handle).toBe(requireHostedFinanceSignIn);
  });

  it('refuses signed-out and forged sessions on a hosted server', () => {
    for (const cookie of [undefined, 'dc_finance_session=1', `${FINANCE_WRITE_COOKIE}=v1.9999999999.forged`]) {
      const { res, next } = run(cookie);
      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(401);
    }
  });

  it('allows a signed-in session on a hosted server', () => {
    expect(run(`${FINANCE_WRITE_COOKIE}=${createFinanceWriteToken()}`).next).toHaveBeenCalledTimes(1);
  });

  it('stays open on a local server', () => {
    delete process.env.RENDER;
    process.env.NODE_ENV = 'development';
    expect(run(undefined).next).toHaveBeenCalledTimes(1);
  });
});
