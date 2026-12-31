import { afterEach, describe, expect, it, vi } from 'vitest';
import { ids, jsonRequest } from '@/tests/helpers/api';
import { getDb } from '@/lib/mongodb';
import * as cash from '@/app/api/business-cash/route';
import { POST as reconcile } from '@/app/api/business-cash/reconcile/route';
import { GET as recommendations } from '@/app/api/supplier-payments/route';
import { POST as reserve } from '@/app/api/supplier-payments/reserve/route';
import { POST as pay } from '@/app/api/supplier-payments/pay/route';
import { POST as cancel } from '@/app/api/supplier-payments/cancel/route';

vi.mock('@/lib/auth', () => ({ getUserIdFromRequest: () => ids.user }));
vi.mock('@/lib/mongodb', () => ({ getDb: vi.fn() }));

describe.each(['false', undefined])('supplier planning with SUPPLIER_PAYMENTS_ENABLED=%s', (flag) => {
  afterEach(() => vi.unstubAllEnvs());

  it('tells the UI to hide the planner without loading the saved balance', async () => {
    vi.stubEnv('SUPPLIER_PAYMENTS_ENABLED', flag);
    const response = await cash.GET(jsonRequest('http://localhost/api/business-cash'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ enabled: false, businessCash: null });
    expect(getDb).not.toHaveBeenCalled();
  });

  it.each([
    ['GET', 'supplier-payments', recommendations],
    ['POST', 'supplier-payments/reserve', reserve],
    ['POST', 'supplier-payments/pay', pay],
    ['POST', 'supplier-payments/cancel', cancel],
    ['POST', 'business-cash', cash.POST],
    ['PATCH', 'business-cash', cash.PATCH],
    ['POST', 'business-cash/reconcile', reconcile],
  ] as const)('blocks %s /api/%s before validating a command', async (method, path, handler) => {
    vi.stubEnv('SUPPLIER_PAYMENTS_ENABLED', flag);
    const body = method === 'GET' ? undefined : {};
    const response = await handler(jsonRequest(`http://localhost/api/${path}`, body, { method }));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'Supplier payments are disabled' });
    expect(getDb).not.toHaveBeenCalled();
  });
});
