import { useState } from 'react';
import { api } from '../../api/client';
import Modal from '../../components/Modal';
import { useToast } from '../../components/Toaster';
import { EmptyState, ErrorState, Field, MealImage, Spinner } from '../../components/ui';
import { money } from '../../lib/format';
import { useAsync } from '../../lib/useAsync';

const blank = { name: '', price: '', description: '', image_url: '' };

export default function MealsPage() {
  const meals = useAsync(() => api.meals.list().then(d => d.meals), []);
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | 'new' | meal
  const [deleting, setDeleting] = useState(null);
  const [query, setQuery] = useState('');

  const saved = (meal, isNew) => {
    meals.setData(list => {
      const next = isNew ? [...list, meal] : list.map(m => (m.id === meal.id ? meal : m));
      return next.sort((a, b) => a.name.localeCompare(b.name));
    });
    setEditing(null);
    toast.success(isNew ? `${meal.name} added. Put it on your weekly menu next.` : `${meal.name} updated.`);
  };

  const confirmDelete = async () => {
    const meal = deleting;
    try {
      await api.meals.remove(meal.id);
      meals.setData(list => list.filter(m => m.id !== meal.id));
      toast.success(`${meal.name} deleted.`);
    } catch (err) {
      toast.error(err.message);
    }
    setDeleting(null);
  };

  if (meals.loading && !meals.data) return <Spinner />;
  if (meals.error && !meals.data) return <ErrorState error={meals.error} onRetry={() => meals.reload()} />;

  const q = query.trim().toLowerCase();
  const list = (meals.data || []).filter(m => !q || m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q));

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Meals</h1>
          <p className="muted">Everything your kitchen can cook. Choose which meals appear on each day under Weekly menu.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>+ New meal</button>
      </div>

      {(meals.data || []).length > 6 && (
        <div className="toolbar">
          <input type="search" className="search" placeholder="Search your meals" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search meals" />
        </div>
      )}

      {(meals.data || []).length === 0 ? (
        <EmptyState icon="🥘" title="No meals yet" action={<button className="btn btn-primary" onClick={() => setEditing('new')}>Add your first meal</button>}>
          Add the dishes you cook, with a price and a short description customers will see.
        </EmptyState>
      ) : (
        <div className="meal-grid">
          {list.map(meal => (
            <article key={meal.id} className="meal-card">
              <MealImage meal={meal} />
              <div className="meal-card-body">
                <h3>{meal.name}</h3>
                {meal.description && <p className="muted small">{meal.description}</p>}
                <div className="meal-card-foot">
                  <span className="price">{money(meal.price)}</span>
                  <div className="actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing(meal)}>Edit</button>
                    <button className="btn btn-ghost btn-sm danger" onClick={() => setDeleting(meal)} aria-label={`Delete ${meal.name}`}>Delete</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={editing !== null} title={editing === 'new' ? 'New meal' : 'Edit meal'} onClose={() => setEditing(null)}>
        {editing !== null && <MealForm meal={editing === 'new' ? null : editing} onSaved={saved} onCancel={() => setEditing(null)} />}
      </Modal>

      <Modal
        open={deleting !== null}
        title="Delete meal?"
        size="sm"
        onClose={() => setDeleting(null)}
        footer={<>
          <button className="btn btn-ghost" onClick={() => setDeleting(null)}>Keep it</button>
          <button className="btn btn-danger" onClick={confirmDelete}>Delete</button>
        </>}
      >
        <p><strong>{deleting && deleting.name}</strong> will be removed from your meals and from every day of your menu. Past orders keep their history.</p>
      </Modal>
    </div>
  );
}

function MealForm({ meal, onSaved, onCancel }) {
  const [values, setValues] = useState(meal
    ? { name: meal.name, price: String(meal.price), description: meal.description || '', image_url: meal.image_url || '' }
    : blank);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const change = e => {
    const { name, value } = e.target;
    setValues(v => ({ ...v, [name]: value }));
    setErrors(errs => ({ ...errs, [name]: undefined }));
  };

  const submit = async e => {
    e.preventDefault();
    setSaving(true);
    const body = {
      name: values.name,
      price: values.price === '' ? null : Number(values.price),
      description: values.description,
      image_url: values.image_url.trim() || null
    };
    try {
      const { meal: result } = meal ? await api.meals.update(meal.id, body) : await api.meals.create(body);
      onSaved(result, !meal);
    } catch (err) {
      setErrors(Object.keys(err.fields || {}).length ? err.fields : { form: err.message });
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      {errors.form && <div className="alert" role="alert">{errors.form}</div>}
      <Field label="Name" id="meal-name" error={errors.name}>
        <input id="meal-name" name="name" value={values.name} onChange={change} maxLength={80} placeholder="e.g. Luwombo chicken" required />
      </Field>
      <Field label="Price (UGX)" id="meal-price" error={errors.price}>
        <input id="meal-price" name="price" value={values.price} onChange={change} type="number" min="1" step="500" inputMode="numeric" placeholder="15000" required />
      </Field>
      <Field label="Description" id="meal-description" error={errors.description} hint="Optional. Shown to customers.">
        <textarea id="meal-description" name="description" value={values.description} onChange={change} rows={3} maxLength={500} placeholder="What's in it? Any allergens?" />
      </Field>
      <Field label="Photo URL" id="meal-image" error={errors.image_url} hint="Optional. Paste a link to an image.">
        <input id="meal-image" name="image_url" value={values.image_url} onChange={change} type="url" placeholder="https://…" />
      </Field>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : meal ? 'Save changes' : 'Add meal'}</button>
      </div>
    </form>
  );
}
