import { Link, Navigate } from 'react-router';
import { homeFor, useAuth } from '../auth/AuthContext';
import hero from '../images/food-plate-wood-restaurant.jpg';

const STEPS = [
  { icon: '📅', title: "Browse today's menu", text: 'See what every caterer is cooking today, and preview the rest of the week.' },
  { icon: '🛒', title: 'Order in a few taps', text: 'Mix meals from different kitchens in one cart and add a note for the cook.' },
  { icon: '🔔', title: 'Track it live', text: 'Watch your order go from received to ready, and cancel within 15 minutes if plans change.' }
];

export default function Landing() {
  const { user, loading } = useAuth();
  if (!loading && user) return <Navigate to={homeFor(user)} replace />;

  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Lunch, sorted</span>
          <h1>Great local food, <span className="accent">booked before you're hungry.</span></h1>
          <p className="lead">
            Book-A-Meal connects hungry people with the caterers around them. Customers order from today's menu;
            caterers plan their week, manage meals and run orders from one live board.
          </p>
          <div className="hero-actions">
            <Link to="/menu" className="btn btn-primary btn-lg">See today's menu</Link>
            <Link to="/signup?role=caterer" className="btn btn-ghost btn-lg">I'm a caterer</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <img src={hero} alt="" />
          <div className="hero-card">
            <span className="badge badge-ready">Ready for pickup</span>
            <strong>Luwombo chicken × 2</strong>
            <small>Order #1042</small>
          </div>
        </div>
      </section>

      <section className="steps">
        {STEPS.map(step => (
          <article key={step.title} className="step">
            <span className="step-icon" aria-hidden="true">{step.icon}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </article>
        ))}
      </section>

      <section className="caterer-cta">
        <div>
          <h2>Run a kitchen?</h2>
          <p>Plan a weekly menu, see what's selling, and move orders from received to ready on a live board.</p>
        </div>
        <Link to="/signup?role=caterer" className="btn btn-orange btn-lg">Register your restaurant</Link>
      </section>
    </div>
  );
}
