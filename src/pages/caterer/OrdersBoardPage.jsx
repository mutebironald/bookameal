import { useState } from 'react';
import { api } from '../../api/client';
import { useToast } from '../../components/Toaster';
import { EmptyState, ErrorState, Spinner } from '../../components/ui';
import { clockTime, money, pluralize, timeAgo } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

const COLUMNS = [
  { status: 'pending', title: 'New', next: { status: 'preparing', label: 'Start preparing' } },
  { status: 'preparing', title: 'Preparing', next: { status: 'ready', label: 'Mark ready' } },
  { status: 'ready', title: 'Ready for pickup', next: { status: 'completed', label: 'Picked up' } },
  { status: 'completed', title: 'Done' }
];
const CANCELLABLE = ['pending', 'preparing'];

export default function OrdersBoardPage() {
  const toast = useToast();
  const [scope, setScope] = useState('today');
  const [busy, setBusy] = useState(null);
  const orders = useAsync(
    () => api.orders.list({ date: scope === 'today' ? 'today' : null }).then(d => d.orders),
    [scope],
    { pollMs: 10000 }
  );

  const move = async (order, status) => {
    setBusy(order.id);
    try {
      const { order: updated } = await api.orders.setStatus(order.id, status);
      orders.setData(list => list.map(o => (o.id === updated.id ? updated : o)));
      if (status === 'cancelled') toast.info(`Order #${order.id} cancelled.`);
    } catch (err) {
      toast.error(err.message);
      orders.reload(true);
    } finally {
      setBusy(null);
    }
  };

  if (orders.loading && !orders.data) return <Spinner />;
  if (orders.error && !orders.data) return <ErrorState error={orders.error} onRetry={() => orders.reload()} />;

  const list = orders.data || [];
  const cancelled = list.filter(o => o.status === 'cancelled');

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Orders</h1>
          <p className="muted"><span className="live-dot" aria-hidden="true" /> Live: new orders appear automatically.</p>
        </div>
        <div className="segmented small" role="radiogroup" aria-label="Which orders">
          {[['today', 'Today'], ['all', 'All recent']].map(([value, label]) => (
            <button key={value} role="radio" aria-checked={scope === value} className={scope === value ? 'active' : ''} onClick={() => setScope(value)}>{label}</button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon="🔔" title={scope === 'today' ? 'No orders yet today' : 'No orders yet'}>
          Keep this page open. New orders show up here within seconds.
        </EmptyState>
      ) : (
        <div className="board">
          {COLUMNS.map(col => {
            const items = list.filter(o => o.status === col.status);
            return (
              <section key={col.status} className={`column column-${col.status}`} aria-label={col.title}>
                <h2>{col.title} <span className="pill">{items.length}</span></h2>
                {items.length === 0 && <p className="muted small column-empty">Nothing here</p>}
                {items.map(order => (
                  <article key={order.id} className="ticket">
                    <header>
                      <strong>#{order.id}</strong>
                      <span className="muted small" title={clockTime(order.created_at)}>{timeAgo(order.created_at)}</span>
                    </header>
                    <div className="ticket-customer">{order.customer.name}</div>
                    <ul>
                      {order.items.map((item, i) => <li key={i}><b>{item.quantity}×</b> {item.name}</li>)}
                    </ul>
                    {order.note && <p className="order-note">“{order.note}”</p>}
                    <footer>
                      <span className="price">{money(order.total)}</span>
                      <div className="actions">
                        {CANCELLABLE.includes(order.status) && (
                          <button className="btn btn-link danger btn-sm" disabled={busy === order.id} onClick={() => move(order, 'cancelled')}>Cancel</button>
                        )}
                        {col.next && (
                          <button className="btn btn-primary btn-sm" disabled={busy === order.id} onClick={() => move(order, col.next.status)}>
                            {col.next.label}
                          </button>
                        )}
                      </div>
                    </footer>
                  </article>
                ))}
              </section>
            );
          })}
        </div>
      )}
      {cancelled.length > 0 && <p className="muted small">{pluralize(cancelled.length, 'cancelled order')} not shown.</p>}
    </div>
  );
}
