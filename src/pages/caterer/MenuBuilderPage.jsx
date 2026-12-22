import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../api/client';
import { useToast } from '../../components/Toaster';
import { DayPicker, EmptyState, ErrorState, MealImage, Spinner } from '../../components/ui';
import { DAYS, WEEKDAYS, dayLabel, money, pluralize } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

const idsByDay = week => Object.fromEntries(DAYS.map(d => [d, week.days[d].map(i => i.meal.id)]));
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));

export default function MenuBuilderPage() {
  const toast = useToast();
  const data = useAsync(() => Promise.all([api.meals.list(), api.menu.mine()]), []);
  const [day, setDay] = useState(null);
  const [saved, setSaved] = useState(null); // {day: [mealIds]} as stored on the server
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!data.data) return;
    const [, week] = data.data;
    const ids = idsByDay(week);
    setSaved(ids);
    setDraft(ids);
    setDay(d => d || week.today);
  }, [data.data]);

  const counts = useMemo(() => draft && Object.fromEntries(DAYS.map(d => [d, draft[d].length])), [draft]);

  if (data.loading && !data.data) return <Spinner />;
  if (data.error && !data.data) return <ErrorState error={data.error} onRetry={() => data.reload()} />;
  if (!draft || !day) return <Spinner />;

  const [{ meals }, week] = data.data;
  const dirtyDays = DAYS.filter(d => !sameSet(draft[d], saved[d]));
  const selected = draft[day];

  const toggle = mealId => setDraft(dr => ({
    ...dr,
    [day]: dr[day].includes(mealId) ? dr[day].filter(id => id !== mealId) : [...dr[day], mealId]
  }));
  const setDayIds = ids => setDraft(dr => ({ ...dr, [day]: ids }));

  const copyTo = targets => {
    setDraft(dr => ({ ...dr, ...Object.fromEntries(targets.map(t => [t, [...dr[day]]])) }));
    toast.info(`Copied ${dayLabel(day)}'s menu to ${targets.length === 6 ? 'every other day' : 'all weekdays'}. Remember to save.`);
  };

  const save = async () => {
    setSaving(true);
    try {
      for (const d of dirtyDays) await api.menu.setDay(d, draft[d]);
      setSaved(draft);
      toast.success(`Saved ${pluralize(dirtyDays.length, 'day')}. Customers see the update right away.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (meals.length === 0) {
    return (
      <EmptyState icon="📅" title="Add meals first" action={<Link to="/caterer/meals" className="btn btn-primary">Go to meals</Link>}>
        Your weekly menu is built from your meals. Add a few, then come back to plan the week.
      </EmptyState>
    );
  }

  return (
    <div className="builder">
      <div className="page-head">
        <div>
          <h1>Weekly menu</h1>
          <p className="muted">Pick the meals you'll cook each day. Customers can order today's menu and preview the rest of the week.</p>
        </div>
        <div className="actions">
          {dirtyDays.length > 0 && <button className="btn btn-ghost" onClick={() => setDraft(saved)} disabled={saving}>Discard</button>}
          <button className="btn btn-primary" onClick={save} disabled={saving || dirtyDays.length === 0}>
            {saving ? 'Saving…' : dirtyDays.length ? `Save ${pluralize(dirtyDays.length, 'day')}` : 'All saved'}
          </button>
        </div>
      </div>

      <DayPicker value={day} onChange={setDay} today={week.today} counts={counts} />

      <div className="builder-bar">
        <span>
          <strong>{dayLabel(day)}</strong>: {pluralize(selected.length, 'meal')} selected
          {dirtyDays.includes(day) && <span className="badge badge-pending">Unsaved</span>}
        </span>
        <div className="actions">
          <button className="btn btn-link" onClick={() => setDayIds(meals.map(m => m.id))}>Select all</button>
          <button className="btn btn-link" onClick={() => setDayIds([])}>Clear</button>
          <button className="btn btn-link" onClick={() => copyTo(WEEKDAYS.filter(d => d !== day))}>Copy to weekdays</button>
          <button className="btn btn-link" onClick={() => copyTo(DAYS.filter(d => d !== day))}>Copy to all days</button>
        </div>
      </div>

      <div className="pick-grid">
        {meals.map(meal => {
          const on = selected.includes(meal.id);
          return (
            <label key={meal.id} className={`pick${on ? ' on' : ''}`}>
              <input type="checkbox" checked={on} onChange={() => toggle(meal.id)} />
              <MealImage meal={meal} className="pick-img" />
              <span className="pick-body">
                <span className="pick-name">{meal.name}</span>
                <span className="muted small">{money(meal.price)}</span>
              </span>
              <span className="pick-check" aria-hidden="true">{on ? '✓' : '+'}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
