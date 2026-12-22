import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { cartCount } from '../cart/cart';
import { useCart } from '../cart/CartContext';

const CUSTOMER_LINKS = [
  { to: '/menu', label: 'Menu' },
  { to: '/orders', label: 'My orders' }
];
const CATERER_LINKS = [
  { to: '/caterer', label: 'Dashboard', end: true },
  { to: '/caterer/orders', label: 'Orders' },
  { to: '/caterer/menu', label: 'Weekly menu' },
  { to: '/caterer/meals', label: 'Meals' }
];

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">🍽</span>
      <span>Book-A-<em>Meal</em></span>
    </span>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const links = user && user.role === 'caterer' ? CATERER_LINKS : user ? CUSTOMER_LINKS : [{ to: '/menu', label: 'Menu' }];
  const count = cartCount(cart);

  const signOut = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand-link" onClick={() => setOpen(false)}><Brand /></Link>
          <button className="menu-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(o => !o)}>
            <span className="sr-only">Toggle navigation</span>☰
          </button>
          <nav id="main-nav" className={`nav${open ? ' open' : ''}`} onClick={() => setOpen(false)}>
            {links.map(link => (
              <NavLink key={link.to} to={link.to} end={link.end} className="nav-link">{link.label}</NavLink>
            ))}
            <span className="nav-spacer" />
            {(!user || user.role === 'customer') && location.pathname !== '/menu' && count > 0 && (
              <Link to="/menu" className="nav-cart">🛒 <span className="pill">{count}</span></Link>
            )}
            {user ? (
              <div className="nav-user">
                <span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
                <span className="nav-user-name">
                  {user.name}
                  {user.restaurant && <small>{user.restaurant}</small>}
                </span>
                <button className="btn btn-ghost btn-sm" onClick={signOut}>Sign out</button>
              </div>
            ) : (
              <div className="nav-user">
                <Link to="/login" className="nav-link">Sign in</Link>
                <Link to="/signup" className="btn btn-primary btn-sm">Create account</Link>
              </div>
            )}
          </nav>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
