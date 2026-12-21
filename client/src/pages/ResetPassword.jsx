import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import AuthSide from '../components/AuthSide.jsx';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token');
  const email = searchParams.get('email');

  const [form, setForm] = useState({
    password: '',
    confirmPassword: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!token || !email) {
      setError('Invalid or missing password reset link.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      const response = await api('/auth/reset-password', {
        method: 'POST',
        body: {
          email,
          token,
          password: form.password,
          confirmPassword: form.confirmPassword
        }
      });

      setSuccess(response.message);

      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center-screen">
      <div className="auth-card">
        <AuthSide tone="teal" photo="/auth-login" />

        <form className="auth-form" onSubmit={submit}>
          <h1>Reset Password</h1>

          <p className="muted">
            Enter your new password below.
          </p>

          <label>New Password</label>
          <input
            type="password"
            placeholder="Enter new password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            minLength={6}
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm new password"
            value={form.confirmPassword}
            onChange={(e) =>
              setForm({ ...form, confirmPassword: e.target.value })
            }
            minLength={6}
            required
          />

          {error && <div className="error">{error}</div>}
          {success && <div className="success">{success}</div>}

          <button
            className="btn btn-primary"
            disabled={busy || !token || !email}
          >
            {busy ? 'Resetting…' : 'Reset Password'}
          </button>

          <p className="switch">
            Back to <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}