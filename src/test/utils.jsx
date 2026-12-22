import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../auth/AuthContext';
import { CartProvider } from '../cart/CartContext';
import { ToastProvider } from '../components/Toaster';

/**
 * Mock fetch with a table of routes: { 'GET /api/v1/menu': body | (req) => body | [status, body] }.
 * Returns the vi.fn so tests can assert on calls.
 */
export function mockApi(routes) {
  const fn = vi.fn(async (url, init = {}) => {
    const method = init.method || 'GET';
    const path = new URL(url, 'http://localhost').pathname;
    const key = Object.keys(routes).find(k => k === `${method} ${path}`);
    if (!key) return json(404, { error: { code: 'not_found', message: `No mock for ${method} ${path}` } });
    let result = routes[key];
    if (typeof result === 'function') result = result({ url, method, body: init.body && JSON.parse(init.body), headers: init.headers });
    const [status, body] = Array.isArray(result) ? result : [200, result];
    return json(status, body);
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

function json(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body
  };
}

export function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

export const customer = { id: 1, name: 'Grace', email: 'grace@example.com', role: 'customer' };
export const caterer = { id: 2, name: 'Amina', email: 'amina@example.com', role: 'caterer', restaurant: "Mama Amina's" };

export function menuItem(id, name, price, catererId = 2, restaurant = "Mama Amina's") {
  return { id, day: 'wednesday', meal: { id: id + 100, name, price, description: '', image_url: null }, caterer: { id: catererId, restaurant } };
}
