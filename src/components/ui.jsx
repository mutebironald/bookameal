// Small presentational building blocks shared across pages.
import { useState } from 'react';
import { DAYS, dayLabel, dayShort } from '../lib/format';

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="spinner-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function EmptyState({ icon = '🍽️', title, children, action }) {
  return (
    <div className="empty">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <EmptyState icon="⚠️" title="Something went wrong" action={onRetry && <button className="btn btn-ghost" onClick={onRetry}>Try again</button>}>
      {error && error.message}
    </EmptyState>
  );
}

export function Field({ label, error, hint, children, id }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="field-error" id={`${id}-error`}>{error}</p> : hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

const STATUS_LABELS = {
  pending: 'Received',
  preparing: 'Preparing',
  ready: 'Ready for pickup',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

export function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABELS[status] || status}</span>;
}

const STEPS = ['pending', 'preparing', 'ready', 'completed'];
export function OrderProgress({ status }) {
  if (status === 'cancelled') return null;
  const current = STEPS.indexOf(status);
  return (
    <ol className="progress" aria-label={`Order status: ${STATUS_LABELS[status]}`}>
      {STEPS.map((step, i) => (
        <li key={step} className={i < current ? 'done' : i === current ? 'current' : ''}>
          <span className="progress-dot" />
          <span className="progress-label">{STATUS_LABELS[step]}</span>
        </li>
      ))}
    </ol>
  );
}

/** Weekday selector. `counts` (optional) shows a number per day; `today` gets a marker. */
export function DayPicker({ value, onChange, today, counts }) {
  return (
    <div className="day-picker" role="tablist" aria-label="Day of the week">
      {DAYS.map(day => (
        <button
          key={day}
          role="tab"
          aria-selected={value === day}
          className={`day-tab${value === day ? ' active' : ''}`}
          onClick={() => onChange(day)}
          title={dayLabel(day)}
        >
          <span className="day-tab-name">{dayShort(day)}</span>
          {day === today && <span className="day-tab-today">Today</span>}
          {counts && <span className="day-tab-count">{counts[day] || 0}</span>}
        </button>
      ))}
    </div>
  );
}

const PALETTES = [
  ['#f97316', '#fb923c'], ['#16a34a', '#4ade80'], ['#0ea5e9', '#38bdf8'],
  ['#e11d48', '#fb7185'], ['#9333ea', '#c084fc'], ['#ca8a04', '#facc15']
];
// Pick an emoji that matches the dish, falling back to a plate.
const EMOJI_RULES = [
  [/chicken|kuku/i, '🍗'], [/fish|tilapia|mukene/i, '🐟'], [/juice|smoothie|drink|soda|tea|coffee/i, '🥤'],
  [/rice|pilau/i, '🍚'], [/bean/i, '🫘'], [/samosa/i, '🥟'], [/rolex|chapati|wrap/i, '🌯'],
  [/goat|beef|muchomo|meat|steak/i, '🥩'], [/salad|veg/i, '🥗'], [/chips|fries/i, '🍟'],
  [/stew|soup|matooke|luwombo/i, '🍲'], [/cake|dessert/i, '🍰'], [/egg/i, '🍳']
];
const emojiFor = name => (EMOJI_RULES.find(([re]) => re.test(name)) || [null, '🍽️'])[1];

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** The meal's photo, or a colourful generated placeholder if there is none (or it fails to load). */
export function MealImage({ meal, className = '' }) {
  const h = hash(meal.name || '');
  const [a, b] = PALETTES[h % PALETTES.length];
  const placeholder = (
    <div className={`meal-img placeholder ${className}`} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} aria-hidden="true">
      <span>{emojiFor(meal.name || '')}</span>
    </div>
  );
  return <MealPhoto url={meal.image_url} className={className} fallback={placeholder} />;
}

function MealPhoto({ url, className, fallback }) {
  const [failedUrl, setFailedUrl] = useState(null);
  if (!url || failedUrl === url) return fallback;
  return (
    <div className={`meal-img ${className}`}>
      <img src={url} alt="" loading="lazy" onError={() => setFailedUrl(url)} />
    </div>
  );
}

export function QuantityStepper({ value, onChange, max = 20, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} aria-label="Decrease quantity">−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">+</button>
    </div>
  );
}
