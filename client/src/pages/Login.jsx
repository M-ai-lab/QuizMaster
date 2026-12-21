import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import AuthSide from '../components/AuthSide.jsx';

export default function Login() {
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Email and password login
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      await login(form.email, form.password);
      navigate('/categories');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Google login
  const handleGoogleLogin = async () => {
    setError('');
    setBusy(true);

    try {
      googleProvider.setCustomParameters({
        prompt: 'select_account'
      });

      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();

      await googleLogin(idToken);
      navigate('/categories');
    } catch (err) {
      console.error('Google login error:', err);
      setError(err.message || 'Google login failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center-screen">
      <div className="auth-card">
        <AuthSide tone="teal" photo="/auth-login" />

        <form className="auth-form" onSubmit={submit}>
          <h1>Login</h1>
          <p className="muted">Enter your details to continue</p>

          <label>Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={set('email')}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={set('password')}
            required
          />

          <p style={{ textAlign: 'right', marginTop: '5px' }}>
            <Link to="/forgot-password">Forgot Password?</Link>
          </p>

          {error && <div className="error">{error}</div>}

          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Logging in…' : 'Login'}
          </button>

          <div className="google-login">
            <button
              type="button"
              className="btn google-btn"
              onClick={handleGoogleLogin}
              disabled={busy}
            >
              {busy ? 'Please wait…' : 'Continue with Google'}
            </button>
          </div>

          <p className="switch">
            New to QuizMaster? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}