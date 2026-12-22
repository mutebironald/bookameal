import { describe, expect, it } from 'vitest';
import { menuItem } from '../test/utils';
import { cartCount, cartReducer, cartTotal, emptyCart, groupByRestaurant, MAX_QTY, quantityOf } from './cart';

const pilau = menuItem(1, 'Pilau', 10000);
const juice = menuItem(2, 'Juice', 3000);
const fish = menuItem(3, 'Fish', 25000, 9, 'Grill House');

const apply = (...actions) => actions.reduce(cartReducer, emptyCart('2026-06-17'));

describe('cart', () => {
  it('adds items and increments existing lines', () => {
    const cart = apply({ type: 'add', item: pilau }, { type: 'add', item: pilau }, { type: 'add', item: juice });
    expect(quantityOf(cart, 1)).toBe(2);
    expect(cartCount(cart)).toBe(3);
    expect(cartTotal(cart)).toBe(23000);
  });

  it('removes a line when quantity reaches zero and caps at the maximum', () => {
    let cart = apply({ type: 'add', item: pilau }, { type: 'setQty', menuItemId: 1, quantity: 0 });
    expect(cart.lines).toHaveLength(0);
    cart = apply({ type: 'add', item: pilau }, { type: 'setQty', menuItemId: 1, quantity: 99 });
    expect(quantityOf(cart, 1)).toBe(MAX_QTY);
  });

  it('groups lines by restaurant (one order per caterer)', () => {
    const cart = apply({ type: 'add', item: pilau }, { type: 'add', item: fish }, { type: 'add', item: juice });
    const groups = groupByRestaurant(cart);
    expect(groups.map(g => [g.restaurant, g.total])).toEqual([["Mama Amina's", 13000], ['Grill House', 25000]]);
  });

  it('clears and removes', () => {
    const cart = apply({ type: 'add', item: pilau }, { type: 'add', item: juice }, { type: 'remove', menuItemId: 1 });
    expect(cart.lines.map(l => l.name)).toEqual(['Juice']);
    expect(cartReducer(cart, { type: 'clear' }).lines).toEqual([]);
  });
});
