import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import Logo from '../components/Logo.jsx';

const PER_QUESTION = 30;

const fmt = (s) => {
  const t = Math.max(s, 0);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

export default function Quiz() {
  const { category } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [visited, setVisited] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [totalTime, setTotalTime] = useState(1);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef(Date.now());
  const latest = useRef({});
  latest.current = { questions, answers, submitting };

  useEffect(() => {
    api(`/quiz/${encodeURIComponent(category)}/questions`)
      .then((d) => {
        const secs = d.questions.length * PER_QUESTION;
        setQuestions(d.questions);
        setTotalTime(secs);
        setTimeLeft(secs);
        setVisited({ [d.questions[0]._id]: true });
        startedAt.current = Date.now();
      })
      .catch((e) => setError(e.message));
  }, [category]);

  useEffect(() => {
    if (!questions.length) return;
    const t = setInterval(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [questions.length]);

  useEffect(() => {
    if (timeLeft !== null && timeLeft <= 0) submit();
    // eslint-disable-next-line
  }, [timeLeft]);

  const submit = async () => {
    const { questions, answers, submitting } = latest.current;
    if (submitting || !questions.length) return;
    setSubmitting(true);
    setSubmitError('');

    try {
      const payload = questions.map((q) => ({
        questionId: q._id,
        selected: answers[q._id] ?? null
      }));

      const timeTaken = Math.round((Date.now() - startedAt.current) / 1000);

      const result = await api(`/quiz/${encodeURIComponent(category)}/submit`, {
        method: 'POST',
        body: { answers: payload, timeTaken },
      });

      navigate(`/result/${result.id}`, { state: result, replace: true });
    } catch (e) {
      setSubmitError(e.message);
      setSubmitting(false);
    }
  };

  const confirmSubmit = () => {
    const left = questions.length - Object.keys(answers).length;
    const msg = left
      ? `You have ${left} unanswered question${left > 1 ? 's' : ''}. Submit anyway?`
      : 'Submit your quiz now?';

    if (window.confirm(msg)) submit();
  };

  const exit = () => {
    if (window.confirm('Exit this quiz? Your progress will not be saved.')) {
      navigate('/categories');
    }
  };

  const go = (i) => {
    setIdx(i);
    setVisited((v) => ({ ...v, [questions[i]._id]: true }));
  };

  if (error) {
    return (
      <div className="center-screen">
        <div className="card pad">
          <div className="error">{error}</div>
          <button className="btn btn-primary" onClick={() => navigate('/categories')}>
            Back to categories
          </button>
        </div>
      </div>
    );
  }

  if (!questions.length) return <div className="center-screen">Loading quiz…</div>;

  const q = questions[idx];
  const isLast = idx + 1 === questions.length;
  const isAnswered = (x) => answers[x._id] !== undefined;

  const answeredCount = questions.filter(isAnswered).length;
  const markedCount = questions.filter((x) => marked[x._id]).length;
  const notAnsweredCount = questions.filter(
    (x) => visited[x._id] && !isAnswered(x) && !marked[x._id]
  ).length;
  const notVisitedCount = questions.filter((x) => !visited[x._id]).length;

  const statusClass = (x) => {
    const c = [];
    if (isAnswered(x)) c.push('answered');
    if (marked[x._id]) c.push('marked');
    else if (visited[x._id] && !isAnswered(x)) c.push('unanswered');
    return c.join(' ');
  };

  const pick = (i) => setAnswers((a) => ({ ...a, [q._id]: i }));

  const clear = () =>
    setAnswers((a) => {
      const n = { ...a };
      delete n[q._id];
      return n;
    });

  const toggleMark = () => setMarked((m) => ({ ...m, [q._id]: !m[q._id] }));

  return (
    <>
      <header className="navbar quiz-bar">
        <Logo />
        <span className="muted">{category} Quiz</span>
        <button className="btn btn-outline small" onClick={exit}>Exit quiz</button>
      </header>

      <main className="center-screen top">
        <div className="quiz-wrap">
          <section className="card quiz-card">
            <div className="quiz-top">
              <div className="muted">
                Question {idx + 1} of {questions.length}
                <br />
                <strong className="cat-name">{category}</strong>
              </div>

              <span className={`timer ${timeLeft <= 60 ? 'low' : ''}`}>
                {fmt(timeLeft)} left
              </span>
            </div>

            <div className="timebar">
              <span style={{ width: `${(Math.max(timeLeft, 0) / totalTime) * 100}%` }} />
            </div>

            <h2 className="question">{q.text}</h2>

            <div className="options">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  className={`option ${answers[q._id] === i ? 'picked' : ''}`}
                  onClick={() => pick(i)}
                >
                  <span className="letter">{'ABCD'[i]}</span>
                  {opt}
                </button>
              ))}
            </div>

            <div className="quiz-actions">

              <button
                className="btn btn-outline inline"
                onClick={() => go(idx - 1)}
                disabled={idx === 0}
                style={{
                  color: '#222222',
                  fontWeight: '700'
                }}
              >
                Previous
              </button>

              <button
                className={`btn btn-review inline ${marked[q._id] ? 'on' : ''}`}
                onClick={toggleMark}
              >
                {marked[q._id] ? 'Unmark review' : 'Mark for review'}
              </button>

              <button
                className="link-btn clear-answer-btn"
                onClick={clear}
                disabled={!isAnswered(q)}
                style={{
                  color: '#222222',
                  fontWeight: '700',
                  border: '1px solid #d2d2d2',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  background: 'transparent'
                }}
              >
                Clear answer
              </button>

              <span className="spacer" />

              {isLast ? (
                <button
                  className="btn btn-primary inline"
                  onClick={confirmSubmit}
                  disabled={submitting}
                >
                  {submitting ? 'Saving…' : 'Submit quiz'}
                </button>
              ) : (
                <button
                  className="btn btn-primary inline"
                  onClick={() => go(idx + 1)}
                >
                  Next
                </button>
              )}

            </div>

            {submitError && <div className="error">{submitError}</div>}
          </section>

          <aside className="card palette">
            <h3>Question navigator</h3>

            <div className="legend">
              <span><i className="dot d-answered" />Answered ({answeredCount})</span>
              <span><i className="dot d-unanswered" />Not answered ({notAnsweredCount})</span>
              <span><i className="dot d-marked" />For review ({markedCount})</span>
              <span><i className="dot d-new" />Not visited ({notVisitedCount})</span>
            </div>

            <div className="q-grid">
              {questions.map((x, i) => (
                <button
                  key={x._id}
                  className={`q-btn ${statusClass(x)} ${i === idx ? 'current' : ''}`}
                  onClick={() => go(i)}
                  aria-label={`Go to question ${i + 1}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              className="btn btn-primary submit-all"
              onClick={confirmSubmit}
              disabled={submitting}
            >
              {submitting ? 'Saving…' : 'Submit quiz'}
            </button>
          </aside>
        </div>
      </main>
    </>
  );
}