// Pure cart logic: easy to test, persisted by CartContext.
export const MAX_QTY = 20;
export const emptyCart = day => ({ day, lines: [] });

export function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const { item } = action; // a menu item from GET /menu
      const existing = state.lines.find(l => l.menuItemId === item.id);
      if (existing) return cartReducer(state, { type: 'setQty', menuItemId: item.id, quantity: existing.quantity + 1 });
      const line = {
        menuItemId: item.id,
        name: item.meal.name,
        price: item.meal.price,
        catererId: item.caterer.id,
        restaurant: item.caterer.restaurant,
        quantity: 1
      };
      return { ...state, lines: [...state.lines, line] };
    }
    case 'setQty': {
      const quantity = Math.min(MAX_QTY, Math.max(0, action.quantity));
      const lines = quantity === 0
        ? state.lines.filter(l => l.menuItemId !== action.menuItemId)
        : state.lines.map(l => (l.menuItemId === action.menuItemId ? { ...l, quantity } : l));
      return { ...state, lines };
    }
    case 'remove':
      return { ...state, lines: state.lines.filter(l => l.menuItemId !== action.menuItemId) };
    case 'clear':
      return emptyCart(action.day ?? state.day);
    default:
      return state;
  }
}

export const cartCount = cart => cart.lines.reduce((n, l) => n + l.quantity, 0);
export const cartTotal = cart => cart.lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
export const quantityOf = (cart, menuItemId) => (cart.lines.find(l => l.menuItemId === menuItemId) || {}).quantity || 0;

/** Lines grouped by restaurant; each group becomes a separate order on the server. */
export function groupByRestaurant(cart) {
  const groups = new Map();
  for (const line of cart.lines) {
    if (!groups.has(line.catererId)) groups.set(line.catererId, { restaurant: line.restaurant, lines: [], total: 0 });
    const group = groups.get(line.catererId);
    group.lines.push(line);
    group.total += line.price * line.quantity;
  }
  return [...groups.values()];
}
