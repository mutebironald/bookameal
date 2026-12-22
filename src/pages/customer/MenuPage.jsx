import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { api } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { cartCount, cartTotal, groupByRestaurant, quantityOf } from '../../cart/cart';
import { useCart } from '../../cart/CartContext';
import { useToast } from '../../components/Toaster';
import { DayPicker, EmptyState, ErrorState, MealImage, QuantityStepper, Spinner } from '../../components/ui';
import { dayLabel, money, pluralize } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

export default function MenuPage() {
  const { user } = useAuth();
  const [day, setDay] = useState(null); // null = let the server pick "today"
  const [query, setQuery] = useState('');
  const [restaurant, setRestaurant] = useState('all');
  const [cartOpen, setCartOpen] = useState(false);
  const menu = useAsync(() => api.menu.forDay(day), [day]);
  const { cart } = useCart();
  const canOrder = !user || user.role === 'customer';

  const data = menu.data;
  const restaurants = useMemo(() => {
    const names = new Map();
    (data ? data.items : []).forEach(i => names.set(i.caterer.id, i.caterer.restaurant));
    return [...names.entries()];
  }, [data]);

  const groups = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    const byCaterer = new Map();
    for (const item of data.items) {
      if (restaurant !== 'all' && String(item.caterer.id) !== restaurant) continue;
      if (q && !`${item.meal.name} ${item.meal.description} ${item.caterer.restaurant}`.toLowerCase().includes(q)) continue;
      if (!byCaterer.has(item.caterer.id)) byCaterer.set(item.caterer.id, { caterer: item.caterer, items: [] });
      byCaterer.get(item.caterer.id).items.push(item);
    }
    return [...byCaterer.values()];
  }, [data, query, restaurant]);

  const selectedDay = day || (data && data.day);

  return (
    <div className={`menu-layout${canOrder ? ' with-cart' : ''}`}>
      <section>
        <div className="page-head">
          <div>
            <h1>{data && data.orderable ? "Today's menu" : `${dayLabel(selectedDay)}'s menu`}</h1>
            <p className="muted">
              {data && !data.orderable
                ? `Preview only: you can order these on ${dayLabel(selectedDay)}.`
                : 'Fresh from local kitchens. Order now and track it live.'}
            </p>
          </div>
        </div>

        <DayPicker value={selectedDay} today={data && data.today} onChange={d => { setDay(d); setRestaurant('all'); }} />

        <div className="toolbar">
          <input
            type="search"
            className="search"
            placeholder="Search meals or restaurants"
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label="Search meals"
          />
          {restaurants.length > 1 && (
            <div className="chips" role="group" aria-label="Filter by restaurant">
              <button className={`chip${restaurant === 'all' ? ' active' : ''}`} onClick={() => setRestaurant('all')}>All</button>
              {restaurants.map(([id, name]) => (
                <button key={id} className={`chip${restaurant === String(id) ? ' active' : ''}`} onClick={() => setRestaurant(String(id))}>{name}</button>
              ))}
            </div>
          )}
        </div>

        {menu.loading && !data ? <Spinner /> : menu.error ? <ErrorState error={menu.error} onRetry={() => menu.reload()} /> : groups.length === 0 ? (
          <EmptyState icon="🥡" title={query ? 'No meals match your search' : `Nothing on the menu for ${dayLabel(selectedDay)}`}>
            {query ? 'Try a different word.' : 'Caterers haven\'t published anything for this day yet. Try another day.'}
          </EmptyState>
        ) : (
          groups.map(group => (
            <div key={group.caterer.id} className="restaurant-group">
              <h2 className="restaurant-name">{group.caterer.restaurant}</h2>
              <div className="meal-grid">
                {group.items.map(item => (
                  <MenuCard key={item.id} item={item} orderable={data.orderable && canOrder} />
                ))}
              </div>
            </div>
          ))
        )}
      </section>

      {canOrder && (
        <>
          <aside className={`cart${cartOpen ? ' open' : ''}`} aria-label="Your order">
            <CartPanel onClose={() => setCartOpen(false)} />
          </aside>
          {cartCount(cart) > 0 && (
            <button className="cart-bar" onClick={() => setCartOpen(true)}>
              <span>🛒 {pluralize(cartCount(cart), 'item')}</span>
              <strong>{money(cartTotal(cart))}</strong>
            </button>
          )}
        </>
      )}
    </div>
  );
}

function MenuCard({ item, orderable }) {
  const { cart, add, setQty } = useCart();
  const toast = useToast();
  const qty = quantityOf(cart, item.id);
  return (
    <article className="meal-card">
      <MealImage meal={item.meal} />
      <div className="meal-card-body">
        <h3>{item.meal.name}</h3>
        {item.meal.description && <p className="muted small">{item.meal.description}</p>}
        <div className="meal-card-foot">
          <span className="price">{money(item.meal.price)}</span>
          {!orderable ? null : qty > 0 ? (
            <QuantityStepper value={qty} onChange={n => setQty(item.id, n)} label={`Quantity of ${item.meal.name}`} />
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => { add(item); toast.success(`${item.meal.name} added`); }}>
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function CartPanel({ onClose }) {
  const { cart, setQty, clear } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [note, setNote] = useState('');
  const [placing, setPlacing] = useState(false);
  const groups = groupByRestaurant(cart);
  const total = cartTotal(cart);

  const placeOrder = async () => {
    if (!user) {
      toast.info('Sign in to place your order. Your cart is saved.');
      navigate('/login', { state: { from: '/menu' } });
      return;
    }
    setPlacing(true);
    try {
      const items = cart.lines.map(l => ({ menu_item_id: l.menuItemId, quantity: l.quantity }));
      const { orders } = await api.orders.place(items, note.trim());
      clear();
      setNote('');
      toast.success(orders.length > 1 ? `${orders.length} orders placed, one per restaurant.` : 'Order placed! The kitchen has it.');
      navigate('/orders');
    } catch (err) {
      toast.error(err.message);
      setPlacing(false);
    }
  };

  return (
    <div className="cart-inner">
      <header className="cart-head">
        <h2>Your order</h2>
        <button className="modal-x cart-close" onClick={onClose} aria-label="Close cart">×</button>
      </header>
      {cart.lines.length === 0 ? (
        <p className="muted cart-empty">Your cart is empty. Add something tasty from today's menu.</p>
      ) : (
        <>
          <div className="cart-lines">
            {groups.map(group => (
              <div key={group.restaurant} className="cart-group">
                <h3>{group.restaurant}</h3>
                {group.lines.map(line => (
                  <div key={line.menuItemId} className="cart-line">
                    <div>
                      <div className="cart-line-name">{line.name}</div>
                      <div className="muted small">{money(line.price)}</div>
                    </div>
                    <QuantityStepper value={line.quantity} onChange={n => setQty(line.menuItemId, n)} label={`Quantity of ${line.name}`} />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <label className="cart-note">
            <span className="small muted">Note for the kitchen (optional)</span>
            <textarea rows={2} maxLength={280} value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. No onions, extra sauce" />
          </label>
          {groups.length > 1 && <p className="small muted">This becomes {groups.length} orders, one for each restaurant.</p>}
          <div className="cart-total">
            <span>Total</span>
            <strong>{money(total)}</strong>
          </div>
          <button className="btn btn-orange btn-block btn-lg" onClick={placeOrder} disabled={placing}>
            {placing ? 'Placing order…' : user ? `Place order · ${money(total)}` : 'Sign in to order'}
          </button>
          <button className="btn btn-link btn-block" onClick={clear}>Clear cart</button>
        </>
      )}
    </div>
  );
}
