import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { homeFor, useAuth } from '../auth/AuthContext';
import { Brand } from '../components/Layout';
import { useToast } from '../components/Toaster';
import { Field } from '../components/ui';

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <div className="auth-panel">
        <Link to="/" className="brand-link"><Brand /></Link>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
        <div className="auth-footer">{footer}</div>
      </div>
      <aside className="auth-art" aria-hidden="true">
        <blockquote>“Lunch for the whole office, ordered before the 10 o'clock meeting.”</blockquote>
      </aside>
    </div>
  );
}

function useForm(initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const onChange = e => {
    const { name, value } = e.target;
    setValues(v => ({ ...v, [name]: value }));
    setErrors(errs => ({ ...errs, [name]: undefined }));
  };
  const submit = action => async e => {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');
    try {
      await action(values);
    } catch (err) {
      setErrors(err.fields || {});
      setFormError(err.message || 'Something went wrong.');
      setSubmitting(false);
    }
  };
  return { values, errors, formError, submitting, onChange, submit, setValues };
}

const input = (form, name, props = {}) => ({
  id: name,
  name,
  value: form.values[name],
  onChange: form.onChange,
  'aria-invalid': Boolean(form.errors[name]),
  'aria-describedby': form.errors[name] ? `${name}-error` : undefined,
  ...props
});

export function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm({ email: '', password: '' });
  if (user) return <Navigate to={homeFor(user)} replace />;

  const onSubmit = form.submit(async ({ email, password }) => {
    const signedIn = await login(email, password);
    toast.success(`Welcome back, ${signedIn.name}!`);
    const from = location.state && location.state.from;
    navigate(from && !(signedIn.role === 'caterer' && from.startsWith('/menu')) ? from : homeFor(signedIn), { replace: true });
  });

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to order, or to manage your kitchen."
      footer={<>New here? <Link to="/signup">Create an account</Link></>}
    >
      <form onSubmit={onSubmit} noValidate>
        {form.formError && <div className="alert" role="alert">{form.formError}</div>}
        <Field label="Email" id="email" error={form.errors.email}>
          <input {...input(form, 'email', { type: 'email', autoComplete: 'email', required: true, placeholder: 'you@example.com' })} />
        </Field>
        <Field label="Password" id="password" error={form.errors.password}>
          <input {...input(form, 'password', { type: 'password', autoComplete: 'current-password', required: true })} />
        </Field>
        <button className="btn btn-primary btn-block btn-lg" disabled={form.submitting}>
          {form.submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
}

export function Signup() {
  const { user, signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const role = params.get('role') === 'caterer' ? 'caterer' : 'customer';
  const form = useForm({ name: '', email: '', password: '', restaurant: '' });
  if (user) return <Navigate to={homeFor(user)} replace />;

  const onSubmit = form.submit(async values => {
    const body = { name: values.name, email: values.email, password: values.password, role };
    if (role === 'caterer') body.restaurant = values.restaurant;
    const created = await signup(body);
    toast.success(role === 'caterer' ? `${created.restaurant} is on Book-A-Meal! Add your first meals.` : `Welcome, ${created.name}!`);
    navigate(role === 'caterer' ? '/caterer/meals' : '/menu', { replace: true });
  });

  return (
    <AuthShell
      title={role === 'caterer' ? 'Register your restaurant' : 'Create your account'}
      subtitle={role === 'caterer' ? 'Publish a weekly menu and take orders in minutes.' : "Order from today's menus around you."}
      footer={<>Already have an account? <Link to="/login">Sign in</Link></>}
    >
      <div className="segmented" role="radiogroup" aria-label="Account type">
        {[['customer', "I'm ordering food"], ['caterer', "I'm a caterer"]].map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={role === value}
            className={role === value ? 'active' : ''}
            onClick={() => setParams(value === 'caterer' ? { role: 'caterer' } : {}, { replace: true })}
          >
            {label}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} noValidate>
        {form.formError && <div className="alert" role="alert">{form.formError}</div>}
        <Field label="Your name" id="name" error={form.errors.name}>
          <input {...input(form, 'name', { autoComplete: 'name', required: true })} />
        </Field>
        {role === 'caterer' && (
          <Field label="Restaurant name" id="restaurant" error={form.errors.restaurant}>
            <input {...input(form, 'restaurant', { required: true, placeholder: "e.g. Mama Amina's Kitchen" })} />
          </Field>
        )}
        <Field label="Email" id="email" error={form.errors.email}>
          <input {...input(form, 'email', { type: 'email', autoComplete: 'email', required: true, placeholder: 'you@example.com' })} />
        </Field>
        <Field label="Password" id="password" error={form.errors.password} hint="At least 8 characters, with a letter and a number.">
          <input {...input(form, 'password', { type: 'password', autoComplete: 'new-password', required: true })} />
        </Field>
        <button className="btn btn-primary btn-block btn-lg" disabled={form.submitting}>
          {form.submitting ? 'Creating account…' : role === 'caterer' ? 'Register restaurant' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
