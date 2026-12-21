import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import AuthSide from '../components/AuthSide.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setBusy(true);

    try {
      const response = await api('/auth/forgot-password', {
        method: 'POST',
        body: { email }
      });

      setMessage(response.message);
    } catch (err) {
      setError(err.message || 'Unable to send reset email.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center-screen">
      <div className="auth-card">
        <AuthSide tone="teal" photo="/auth-login" />

        <form className="auth-form" onSubmit={submit}>
          <h1>Forgot Password?</h1>

          <p className="muted">
            Enter your registered email address. We'll send you a password
            reset link.
          </p>

          <label>Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {message && <div className="success">{message}</div>}
          {error && <div className="error">{error}</div>}

          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send Reset Link'}
          </button>

          <p className="switch">
            Remember your password? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}