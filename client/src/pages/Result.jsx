import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../api.js';

const statusOf = (q) => (q.selected === null || q.selected === undefined ? 'na' : q.selected === q.correctIndex ? 'correct' : 'wrong');

export default function Result() {
  const { id } = useParams();
  const { state: extra } = useLocation();
  const { user } = useAuth();
  const [r, setR] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api(`/history/${id}`).then(setR).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <main className="page"><div className="error">{error}</div><Link to="/categories">Back to categories</Link></main>;
  if (!r) return <main className="page"><p className="muted">Loading result…</p></main>;

  const pct = Math.round((r.score / r.total) * 100);
  const first = user.name.split(' ')[0];
  const heading = pct >= 80 ? `Great job, ${first}!` : r.passed ? `Well done, ${first}!` : `Keep practising, ${first}!`;
  const unanswered = r.review.filter((q) => statusOf(q) === 'na').length;
  const wrongOnly = r.review.length ? r.wrong - unanswered : r.wrong;

  let rankLine = '';
  if (extra?.weeklyRank && extra.weeklyRank <= 10) rankLine = ` You are #${extra.weeklyRank} on this week's leaderboard.`;
  else if (extra?.pointsToTop10 > 0) rankLine = ` You are only ${extra.pointsToTop10} points away from the weekly top 10.`;

  const shown = r.review
    .map((q, i) => ({ ...q, no: i + 1, status: statusOf(q) }))
    .filter((q) => filter === 'all' || q.status !== 'correct');

  return (
    <main className="center-screen top">
      <div className="result-wrap">
        <div className="card result-card">
          <span className="small muted">QUIZ COMPLETED</span>
          <div className="score-ring">{r.score}/{r.total}</div>
          <h2>{heading}</h2>
          <p className="muted">You scored {pct}% in {r.category}.{rankLine}</p>

          <div className="stat-row">
            <div className="stat tone-mint"><strong>{r.correct}</strong><span>Correct</span></div>
            <div className="stat tone-rose"><strong>{wrongOnly}</strong><span>Wrong</span></div>
            <div className="stat tone-gray"><strong>{unanswered}</strong><span>Not answered</span></div>
            <div className="stat tone-sand"><strong>{r.avgTime}s</strong><span>Avg. time</span></div>
          </div>

          <div className="btn-row">
            <Link className="btn btn-outline" to="/categories">Back to categories</Link>
            <Link className="btn btn-primary" to="/leaderboard">View leaderboard</Link>
          </div>
        </div>

        <section>
          <div className="review-head">
            <h2>Answer review</h2>
            {r.review.length > 0 && (
              <div className="toggle">
                <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All questions</button>
                <button className={filter === 'wrong' ? 'on' : ''} onClick={() => setFilter('wrong')}>Wrong &amp; unanswered</button>
              </div>
            )}
          </div>

          {r.review.length === 0 && (
            <p className="muted">The detailed review isn't available for this older attempt. New quizzes will always include it.</p>
          )}
          {r.review.length > 0 && shown.length === 0 && (
            <div className="card review-item"><strong>Perfect score!</strong> <span className="muted">You got every question right.</span></div>
          )}

          <div className="review-list">
            {shown.map((q) => (
              <article key={q.no} className="card review-item">
                <div className="review-q">
                  <h3>{q.no}. {q.text}</h3>
                  <span className={`pill ${q.status === 'correct' ? 'pass' : q.status === 'wrong' ? 'retry' : 'na'}`}>
                    {q.status === 'correct' ? 'Correct' : q.status === 'wrong' ? 'Wrong' : 'Not answered'}
                  </span>
                </div>
                {q.options.map((opt, i) => {
                  const isRight = i === q.correctIndex;
                  const isMine = i === q.selected;
                  return (
                    <div key={i} className={`r-opt ${isRight ? 'right' : isMine ? 'wrong' : ''}`}>
                      <span className="letter">{'ABCD'[i]}</span>
                      {opt}
                      <span className="tag">
                        {isRight && isMine ? 'Your answer ✓' : isRight ? 'Correct answer' : isMine ? 'Your answer' : ''}
                      </span>
                    </div>
                  );
                })}
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
