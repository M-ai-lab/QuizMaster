import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import Logo from './Logo.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <Logo />
      <nav className="nav-tabs">
        <NavLink to="/categories">Categories</NavLink>
        <NavLink to="/history">History</NavLink>
        <NavLink to="/leaderboard">Leaderboard</NavLink>
      </nav>
      <div className="nav-user">
        <span className="avatar sm">{user.name[0].toUpperCase()}</span>
        <span className="nav-name">{user.name.split(' ')[0]}</span>
        <button
          className="link-btn"
          onClick={() => {
            logout();
            navigate('/');
          }}
        >
          Log out
        </button>
      </div>
    </header>
  );
}
