import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { tokenStore } from './api/client';
import { caterer, customer, menuItem, mockApi, renderApp } from './test/utils';

const todaysMenu = {
  day: 'wednesday',
  today: 'wednesday',
  orderable: true,
  items: [menuItem(1, 'Pilau', 10000), menuItem(2, 'Fish', 25000, 9, 'Grill House')]
};

describe('authentication', () => {
  it('signs a customer in and lands on the menu', async () => {
    const fetchMock = mockApi({
      'POST /api/v1/auth/login': ({ body }) => (body.password === 'secret123'
        ? { user: customer, token: 'tok' }
        : [401, { error: { code: 'invalid_credentials', message: 'Incorrect email or password.' } }]),
      'GET /api/v1/menu': todaysMenu
    });
    const user = userEvent.setup();
    renderApp('/login');

    await user.type(screen.getByLabelText('Email'), 'grace@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.');

    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: "Today's menu" })).toBeInTheDocument();
    expect(tokenStore.get()).toBe('tok');
    expect(fetchMock).toHaveBeenCalledWith('/api/v1/menu', expect.anything());
  });

  it('shows field errors from the API on signup', async () => {
    mockApi({
      'POST /api/v1/auth/signup': [422, { error: { code: 'validation_error', message: 'Some fields are invalid.', fields: { password: 'Must be at least 8 characters.' } } }]
    });
    const user = userEvent.setup();
    renderApp('/signup?role=caterer');
    expect(screen.getByRole('heading', { name: 'Register your restaurant' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Your name'), 'Amina');
    await user.type(screen.getByLabelText('Restaurant name'), 'Mama');
    await user.type(screen.getByLabelText('Email'), 'a@example.com');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Register restaurant' }));
    expect(await screen.findByText('Must be at least 8 characters.')).toBeInTheDocument();
  });

  it('redirects guests away from protected pages and caterers away from customer pages', async () => {
    mockApi({ 'GET /api/v1/auth/me': { user: caterer }, 'GET /api/v1/dashboard': [500, { error: { message: 'x' } }] });
    renderApp('/orders');
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('sends a signed-in caterer from a customer page to their dashboard', async () => {
    tokenStore.set('tok');
    mockApi({
      'GET /api/v1/auth/me': { user: caterer },
      'GET /api/v1/dashboard': {
        today: { date: '2026-06-17', day: 'wednesday', orders: 2, revenue: 50000, meals_on_menu: 3,
          by_status: { pending: 1, preparing: 1, ready: 0, completed: 0, cancelled: 0 } },
        meal_count: 5,
        trend: Array.from({ length: 7 }, (_, i) => ({ date: `2026-06-1${i}`, day: 'monday', orders: i, revenue: i * 1000 })),
        top_meals: [{ name: 'Pilau', quantity: 5, revenue: 50000 }]
      }
    });
    renderApp('/orders');
    expect(await screen.findByRole('heading', { name: "Mama Amina's" })).toBeInTheDocument();
    expect(screen.getByText('Best sellers (30 days)')).toBeInTheDocument();
  });

  it('redirects legacy URLs from the old app', async () => {
    mockApi({ 'GET /api/v1/menu': todaysMenu });
    renderApp('/userMenu');
    expect(await screen.findByRole('heading', { name: "Today's menu" })).toBeInTheDocument();
  });
});

describe('ordering', () => {
  it('builds a cart across restaurants and places one order per caterer', async () => {
    tokenStore.set('tok');
    let placed;
    mockApi({
      'GET /api/v1/auth/me': { user: customer },
      'GET /api/v1/menu': todaysMenu,
      'POST /api/v1/orders': ({ body }) => { placed = body; return [201, { orders: [{ id: 1 }, { id: 2 }] }]; },
      'GET /api/v1/orders': { orders: [] }
    });
    const user = userEvent.setup();
    renderApp('/menu');

    const pilauCard = (await screen.findByRole('heading', { name: 'Pilau' })).closest('article');
    await user.click(within(pilauCard).getByRole('button', { name: 'Add' }));
    await user.click(within(pilauCard).getByRole('button', { name: 'Increase quantity' }));
    const fishCard = screen.getByRole('heading', { name: 'Fish' }).closest('article');
    await user.click(within(fishCard).getByRole('button', { name: 'Add' }));

    const cart = screen.getByRole('complementary', { name: 'Your order' });
    expect(within(cart).getByText('This becomes 2 orders, one for each restaurant.')).toBeInTheDocument();
    await user.type(within(cart).getByRole('textbox'), 'No onions');
    await user.click(within(cart).getByRole('button', { name: /Place order/ }));

    expect(await screen.findByRole('heading', { name: 'My orders' })).toBeInTheDocument();
    expect(placed).toEqual({ items: [{ menu_item_id: 1, quantity: 2 }, { menu_item_id: 2, quantity: 1 }], note: 'No onions' });
    expect(JSON.parse(localStorage.getItem('bookameal.cart')).lines).toEqual([]);
  });

  it('shows other days as a preview without add buttons', async () => {
    mockApi({ 'GET /api/v1/menu': ({ url }) => (url.includes('day=friday')
      ? { ...todaysMenu, day: 'friday', orderable: false }
      : todaysMenu) });
    const user = userEvent.setup();
    renderApp('/menu');
    await screen.findByRole('heading', { name: 'Pilau' });
    await user.click(screen.getByRole('tab', { name: /Fri/ }));
    expect(await screen.findByText(/Preview only/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add' })).not.toBeInTheDocument();
  });

  it('asks guests to sign in at checkout and keeps the cart', async () => {
    mockApi({ 'GET /api/v1/menu': todaysMenu });
    const user = userEvent.setup();
    renderApp('/menu');
    const card = (await screen.findByRole('heading', { name: 'Pilau' })).closest('article');
    await user.click(within(card).getByRole('button', { name: 'Add' }));
    await user.click(screen.getByRole('button', { name: 'Sign in to order' }));
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('bookameal.cart')).lines).toHaveLength(1);
  });
});

describe('caterer orders board', () => {
  it('moves an order to the next status', async () => {
    tokenStore.set('tok');
    const order = {
      id: 7, status: 'pending', note: '', total: 10000, created_at: new Date().toISOString(),
      customer: { id: 1, name: 'Grace' }, caterer: { id: 2, restaurant: "Mama Amina's" },
      items: [{ meal_id: 101, name: 'Pilau', unit_price: 10000, quantity: 1, subtotal: 10000 }]
    };
    let patched;
    mockApi({
      'GET /api/v1/auth/me': { user: caterer },
      'GET /api/v1/orders': { orders: [order] },
      'PATCH /api/v1/orders/7': ({ body }) => { patched = body; return { order: { ...order, status: body.status } }; }
    });
    const user = userEvent.setup();
    renderApp('/caterer/orders');

    const newColumn = await screen.findByRole('region', { name: 'New' });
    await user.click(within(newColumn).getByRole('button', { name: 'Start preparing' }));
    await waitFor(() => expect(within(screen.getByRole('region', { name: 'Preparing' })).getByText('#7')).toBeInTheDocument());
    expect(patched).toEqual({ status: 'preparing' });
  });
});
