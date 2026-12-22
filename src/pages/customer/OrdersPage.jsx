import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api/client';
import { useToast } from '../../components/Toaster';
import { EmptyState, ErrorState, OrderProgress, Spinner, StatusBadge } from '../../components/ui';
import { fullDate, money, timeAgo } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

const CANCEL_WINDOW_MS = 15 * 60 * 1000; // mirrors the API default; the server has the final say
const ACTIVE = ['pending', 'preparing', 'ready'];

export default function OrdersPage() {
  const orders = useAsync(() => api.orders.list().then(d => d.orders), [], { pollMs: 15000 });
  const toast = useToast();
  const [busy, setBusy] = useState(null);

  const cancel = async order => {
    setBusy(order.id);
    try {
      const { order: updated } = await api.orders.setStatus(order.id, 'cancelled');
      orders.setData(list => list.map(o => (o.id === updated.id ? updated : o)));
      toast.success(`Order #${order.id} cancelled.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  };

  if (orders.loading && !orders.data) return <Spinner />;
  if (orders.error && !orders.data) return <ErrorState error={orders.error} onRetry={() => orders.reload()} />;

  const list = orders.data || [];
  const active = list.filter(o => ACTIVE.includes(o.status));
  const past = list.filter(o => !ACTIVE.includes(o.status));

  return (
    <div className="narrow">
      <div className="page-head">
        <div>
          <h1>My orders</h1>
          <p className="muted">Status updates appear here automatically.</p>
        </div>
        <Link to="/menu" className="btn btn-primary">Order more</Link>
      </div>

      {list.length === 0 && (
        <EmptyState icon="🧾" title="No orders yet" action={<Link to="/menu" className="btn btn-primary">Browse today's menu</Link>}>
          When you place an order you can follow it here, from the kitchen to pickup.
        </EmptyState>
      )}

      {active.length > 0 && <h2 className="section-title">In progress</h2>}
      {active.map(order => {
        const cancellable = order.status === 'pending' && Date.now() - new Date(order.created_at).getTime() < CANCEL_WINDOW_MS;
        return (
          <OrderCard key={order.id} order={order}>
            <OrderProgress status={order.status} />
            {cancellable && (
              <button className="btn btn-link danger" onClick={() => cancel(order)} disabled={busy === order.id}>
                {busy === order.id ? 'Cancelling…' : 'Cancel order'}
              </button>
            )}
          </OrderCard>
        );
      })}

      {past.length > 0 && <h2 className="section-title">Past orders</h2>}
      {past.map(order => <OrderCard key={order.id} order={order} />)}
    </div>
  );
}

function OrderCard({ order, children }) {
  return (
    <article className="order-card">
      <header className="order-card-head">
        <div>
          <strong>{order.caterer.restaurant}</strong>
          <div className="muted small" title={fullDate(order.created_at)}>Order #{order.id} · {timeAgo(order.created_at)}</div>
        </div>
        <StatusBadge status={order.status} />
      </header>
      <ul className="order-items">
        {order.items.map((item, i) => (
          <li key={i}><span>{item.quantity} × {item.name}</span><span>{money(item.subtotal)}</span></li>
        ))}
      </ul>
      {order.note && <p className="order-note">“{order.note}”</p>}
      <footer className="order-card-foot">
        <span className="muted">Total</span>
        <strong>{money(order.total)}</strong>
      </footer>
      {children}
    </article>
  );
}

export { OrderCard };
