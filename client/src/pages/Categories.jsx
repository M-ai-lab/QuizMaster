import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';

export default function Categories() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cats, setCats] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/quiz/categories')
      .then(setCats)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const shown = cats.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Welcome back, {user.name.split(' ')[0]}</h1>
          <p className="muted">Pick a category to start a 15-question quiz. You get 30 seconds per question in total, and you can move freely between questions.</p>
        </div>
        <input className="search" placeholder="Search categories" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading && <p className="muted">Loading categories…</p>}
      {error && <div className="error">{error}</div>}
      {!loading && !error && cats.length === 0 && (
        <p className="muted">No quizzes yet. Run <code>npm run seed</code> in the server folder to add questions.</p>
      )}

      <div className="grid-cats">
        {shown.map((c, i) => (
          <button key={c.name} className="card cat-card" onClick={() => navigate(`/quiz/${encodeURIComponent(c.name)}`)}>
            <span className={`cat-icon tone-${i % 4}`}>{c.name[0]}</span>
            <strong>{c.name}</strong>
            <span className="muted small">{c.questions} questions · 30 sec each</span>
            <span className="cat-start">Start quiz →</span>
          </button>
        ))}
      </div>
    </main>
  );
}
