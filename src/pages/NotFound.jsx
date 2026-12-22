import { Link, useLocation } from 'react-router';
import { EmptyState } from '../components/ui';

export default function NotFound() {
  const { pathname } = useLocation();
  return (
    <EmptyState icon="🧭" title="This page isn't on the menu" action={<Link className="btn btn-primary" to="/">Go home</Link>}>
      Nothing lives at <code>{pathname}</code>.
    </EmptyState>
  );
}
