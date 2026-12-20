import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import AuthSide from '../components/AuthSide.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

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

  return (
    <div className="center-screen">
      <div className="auth-card">
        <AuthSide tone="teal" photo="/auth-login" />
        <form className="auth-form" onSubmit={submit}>
          <h1>Login</h1>
          <p className="muted">Enter your details to continue</p>
          <label>Email</label>
          <input type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          <label>Password</label>
          <input type="password" placeholder="Enter your password" value={form.password} onChange={set('password')} required />
          {error && <div className="error">{error}</div>}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Logging in…' : 'Login'}</button>
          <p className="switch">New to QuizMaster? <Link to="/register">Create an account</Link></p>
        </form>
      </div>
    </div>
  );
}
