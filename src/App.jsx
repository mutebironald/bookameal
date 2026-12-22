import { Navigate, Route, Routes } from 'react-router';
import { AuthProvider } from './auth/AuthContext';
import { CartProvider } from './cart/CartContext';
import Layout from './components/Layout';
import RequireAuth from './components/RequireAuth';
import { ToastProvider } from './components/Toaster';
import Landing from './pages/Landing';
import { Login, Signup } from './pages/Auth';
import NotFound from './pages/NotFound';
import MenuPage from './pages/customer/MenuPage';
import OrdersPage from './pages/customer/OrdersPage';
import DashboardPage from './pages/caterer/DashboardPage';
import MealsPage from './pages/caterer/MealsPage';
import MenuBuilderPage from './pages/caterer/MenuBuilderPage';
import OrdersBoardPage from './pages/caterer/OrdersBoardPage';

// Paths from the previous version of the app, kept so old links and bookmarks still work.
const LEGACY_REDIRECTS = {
  '/userMenu': '/menu',
  '/history': '/orders',
  '/adminlogin': '/login',
  '/adminregister': '/signup?role=caterer',
  '/getMeals': '/caterer/meals',
  '/adminMenu': '/caterer/menu',
  '/adminOrders': '/caterer/orders'
};

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="menu" element={<MenuPage />} />
        <Route element={<RequireAuth role="customer" />}>
          <Route path="orders" element={<OrdersPage />} />
        </Route>
        <Route path="caterer" element={<RequireAuth role="caterer" />}>
          <Route index element={<DashboardPage />} />
          <Route path="orders" element={<OrdersBoardPage />} />
          <Route path="menu" element={<MenuBuilderPage />} />
          <Route path="meals" element={<MealsPage />} />
        </Route>
        {Object.entries(LEGACY_REDIRECTS).map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
