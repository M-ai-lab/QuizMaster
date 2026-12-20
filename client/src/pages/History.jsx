import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const fmtDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtTime = (s) => `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;

export default function History() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/history').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <main className="page"><div className="error">{error}</div></main>;
  if (!data) return <main className="page"><p className="muted">Loading history…</p></main>;
  const { stats, attempts } = data;

  return (
    <main className="page">
      <h1>Quiz history</h1>
      <p className="muted">Every quiz you have played, with score and time taken.</p>

      <div className="stat-cards">
        <div className="card stat-card bar-gray"><strong>{stats.played}</strong><span>Quizzes played</span></div>
        <div className="card stat-card bar-sand"><strong>{stats.avgScore}%</strong><span>Average score</span></div>
        <div className="card stat-card bar-mint"><strong>{stats.bestScore} / {stats.bestTotal}</strong><span>Best score</span></div>
      </div>

      <div className="card table-card">
        {attempts.length === 0 ? (
          <p className="muted pad">You haven't played any quizzes yet. Pick a category to start your first one.</p>
        ) : (
          <div className="scroll-x">
            <table>
              <thead>
                <tr><th>Quiz</th><th>Category</th><th>Date</th><th>Score</th><th>Time taken</th><th>Result</th><th>Review</th></tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.category}</strong></td>
                    <td className="muted">{a.category}</td>
                    <td className="muted">{fmtDate(a.date)}</td>
                    <td>{a.score} / {a.total}</td>
                    <td className="muted">{fmtTime(a.timeTaken)}</td>
                    <td><span className={`pill ${a.passed ? 'pass' : 'retry'}`}>{a.passed ? 'Passed' : 'Retry'}</span></td>
                    <td><Link to={`/result/${a.id}`}>View answers</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
