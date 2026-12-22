import { describe, expect, it, vi } from 'vitest';
import { mockApi } from '../test/utils';
import { api, ApiError, onUnauthorized, tokenStore } from './client';

describe('api client', () => {
  it('sends the bearer token and JSON body', async () => {
    tokenStore.set('abc');
    const fetchMock = mockApi({ 'POST /api/v1/orders': [201, { orders: [] }] });
    await api.orders.place([{ menu_item_id: 1, quantity: 2 }], 'hi');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/v1/orders');
    expect(init.headers.Authorization).toBe('Bearer abc');
    expect(JSON.parse(init.body)).toEqual({ items: [{ menu_item_id: 1, quantity: 2 }], note: 'hi' });
  });

  it('builds query strings without empty params', async () => {
    const fetchMock = mockApi({ 'GET /api/v1/orders': { orders: [] } });
    await api.orders.list({ date: null, status: 'pending' });
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/orders?status=pending');
  });

  it('turns API errors into ApiError with field details', async () => {
    mockApi({ 'POST /api/v1/meals': [422, { error: { code: 'validation_error', message: 'Bad', fields: { name: 'Required' } } }] });
    const err = await api.meals.create({}).catch(e => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 422, code: 'validation_error', message: 'Bad', fields: { name: 'Required' } });
  });

  it('notifies the unauthorized handler when a signed-in request gets 401', async () => {
    tokenStore.set('expired');
    const handler = vi.fn();
    onUnauthorized(handler);
    mockApi({ 'GET /api/v1/auth/me': [401, { error: { code: 'token_expired', message: 'Expired' } }] });
    await expect(api.me()).rejects.toThrow('Expired');
    expect(handler).toHaveBeenCalledWith({ code: 'token_expired', message: 'Expired' });
  });

  it('reports network failures clearly', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const err = await api.me().catch(e => e);
    expect(err.code).toBe('network_error');
  });

  it('returns null for 204 responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 204 }));
    expect(await api.meals.remove(1)).toBeNull();
  });
});
