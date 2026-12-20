import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';

export default function Welcome() {
  return (
    <div className="center-screen welcome">
      <div className="blob blob-mint" />
      <div className="blob blob-sand" />
      <div className="card welcome-card">
        <Logo size="lg" stacked />
        <p className="muted">Test your knowledge across many categories and climb the leaderboard.</p>
        <Link className="btn btn-primary" to="/login">Login</Link>
        <Link className="btn btn-outline" to="/register">Create account</Link>
      </div>
    </div>
  );
}
