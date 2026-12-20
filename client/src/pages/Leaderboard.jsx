import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';

export default function Leaderboard() {
  const { user } = useAuth();
  const [period, setPeriod] = useState('week');
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setRows(null);
    api(`/leaderboard?period=${period}`).then(setRows).catch((e) => setError(e.message));
  }, [period]);

  const isMe = (r) => String(r.userId) === String(user.id);
  const top = rows ? rows.slice(0, 3) : [];
  const podium = [top[1], top[0], top[2]]; // 2nd, 1st, 3rd
  const rest = rows ? rows.slice(3) : [];

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Leaderboard</h1>
          <p className="muted">Top players ranked by total points.</p>
        </div>
        <div className="toggle">
          <button className={period === 'week' ? 'on' : ''} onClick={() => setPeriod('week')}>This week</button>
          <button className={period === 'all' ? 'on' : ''} onClick={() => setPeriod('all')}>All time</button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}
      {!rows && !error && <p className="muted">Loading leaderboard…</p>}
      {rows && rows.length === 0 && (
        <p className="muted">No one has played {period === 'week' ? 'this week' : 'yet'}. Finish a quiz to take the first spot.</p>
      )}

      {rows && rows.length > 0 && (
        <>
          <div className="podium">
            {podium.map((r, i) =>
              r ? (
                <div key={r.userId} className={`card podium-card ${r.rank === 1 ? 'first' : ''} ${isMe(r) ? 'me' : ''}`}>
                  <span className={`avatar rank-${r.rank}`}>{r.name[0].toUpperCase()}</span>
                  <span className="small muted">Rank {r.rank}</span>
                  <strong>{r.name}{isMe(r) ? ' (You)' : ''}</strong>
                  <span className="pts">{r.points.toLocaleString()} pts</span>
                </div>
              ) : (
                <div key={`empty-${i}`} className="podium-empty" />
              )
            )}
          </div>

          {rest.length > 0 && (
            <div className="card table-card">
              <div className="scroll-x">
                <table>
                  <thead>
                    <tr><th>Rank</th><th>Player</th><th>Quizzes</th><th>Accuracy</th><th>Points</th></tr>
                  </thead>
                  <tbody>
                    {rest.map((r) => (
                      <tr key={r.userId} className={isMe(r) ? 'row-me' : ''}>
                        <td><strong>{r.rank}</strong></td>
                        <td>{r.name}{isMe(r) ? ' (You)' : ''}</td>
                        <td className="muted">{r.quizzes}</td>
                        <td className="muted">{r.accuracy}%</td>
                        <td>{r.points.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </main>
  );
}
