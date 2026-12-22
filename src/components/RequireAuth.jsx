import { Navigate, Outlet, useLocation } from 'react-router';
import { homeFor, useAuth } from '../auth/AuthContext';
import { Spinner } from './ui';

/** Guards nested routes: signed-in users only, optionally of one role. */
export default function RequireAuth({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner label="Restoring your session…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (role && user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}
