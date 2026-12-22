import { Link } from 'react-router';
import { api } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { EmptyState, ErrorState, Spinner } from '../../components/ui';
import { dayLabel, dayShort, money, pluralize } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

export default function DashboardPage() {
  const { user } = useAuth();
  const dash = useAsync(() => api.dashboard(), [], { pollMs: 30000 });

  if (dash.loading && !dash.data) return <Spinner />;
  if (dash.error && !dash.data) return <ErrorState error={dash.error} onRetry={() => dash.reload()} />;
  const d = dash.data;
  const open = d.today.by_status.pending + d.today.by_status.preparing + d.today.by_status.ready;

  if (d.meal_count === 0) {
    return (
      <EmptyState
        icon="👩🏾‍🍳"
        title={`Welcome to Book-A-Meal, ${user.restaurant}!`}
        action={<Link to="/caterer/meals" className="btn btn-primary btn-lg">Add your first meal</Link>}
      >
        Three steps to your first order: add meals, put them on this week's menu, and watch orders arrive.
      </EmptyState>
    );
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{user.restaurant}</h1>
          <p className="muted">{dayLabel(d.today.day)} at a glance</p>
        </div>
        <Link to="/caterer/orders" className="btn btn-primary">Open orders board{open > 0 && <span className="pill pill-light">{open}</span>}</Link>
      </div>

      {d.today.meals_on_menu === 0 && (
        <div className="alert alert-warn">
          Nothing is on today's menu, so customers can't order from you. <Link to="/caterer/menu">Plan today's menu →</Link>
        </div>
      )}

      <div className="stats">
        <Stat label="Revenue today" value={money(d.today.revenue)} />
        <Stat label="Orders today" value={d.today.orders} hint={d.today.by_status.cancelled ? `${d.today.by_status.cancelled} cancelled` : null} />
        <Stat label="Waiting on you" value={d.today.by_status.pending + d.today.by_status.preparing} tone={d.today.by_status.pending ? 'warn' : null}
          hint={`${d.today.by_status.pending} new · ${d.today.by_status.preparing} cooking`} />
        <Stat label="On today's menu" value={pluralize(d.today.meals_on_menu, 'meal')} hint={`of ${d.meal_count} total`} />
      </div>

      <div className="dash-grid">
        <section className="panel">
          <h2>Revenue, last 7 days</h2>
          <RevenueChart trend={d.trend} />
        </section>
        <section className="panel">
          <h2>Best sellers (30 days)</h2>
          {d.top_meals.length === 0 ? <p className="muted">No sales yet.</p> : (
            <ol className="top-meals">
              {d.top_meals.map((meal, i) => (
                <li key={meal.name}>
                  <span className="rank">{i + 1}</span>
                  <span className="top-name">{meal.name}</span>
                  <span className="muted small">{meal.quantity} sold</span>
                  <strong>{money(meal.revenue)}</strong>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, hint, tone }) {
  return (
    <div className={`stat${tone ? ` stat-${tone}` : ''}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}

function RevenueChart({ trend }) {
  const max = Math.max(1, ...trend.map(t => t.revenue));
  const total = trend.reduce((s, t) => s + t.revenue, 0);
  return (
    <figure className="chart" aria-label={`Revenue over the last 7 days, total ${money(total)}`}>
      <div className="bars">
        {trend.map((t, i) => (
          <div key={t.date} className={`bar-col${i === trend.length - 1 ? ' today' : ''}`}>
            <span className="bar-value">{t.revenue ? `${Math.round(t.revenue / 1000)}k` : ''}</span>
            <div className="bar" style={{ height: `${(t.revenue / max) * 100}%` }} title={`${dayLabel(t.day)}: ${money(t.revenue)} from ${pluralize(t.orders, 'order')}`} />
            <span className="bar-label">{dayShort(t.day)}</span>
          </div>
        ))}
      </div>
      <figcaption className="muted small">Total {money(total)} · excludes cancelled orders</figcaption>
    </figure>
  );
}
