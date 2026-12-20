import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import AuthSide from '../components/AuthSide.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    setBusy(true);
    try {
      await register(form);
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
        <AuthSide tone="mint" photo="/auth-register" />
        <form className="auth-form" onSubmit={submit}>
          <h1>Create account</h1>
          <p className="muted">Enter your details to continue</p>
          <label>Full name</label>
          <input placeholder="Your name" value={form.name} onChange={set('name')} required />
          <label>Email</label>
          <input type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          <label>Password</label>
          <input type="password" placeholder="Create a password (min 6 characters)" value={form.password} onChange={set('password')} required />
          <label>Confirm password</label>
          <input type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={set('confirmPassword')} required />
          {error && <div className="error">{error}</div>}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Creating account…' : 'Register'}</button>
          <p className="switch">Already have an account? <Link to="/login">Login</Link></p>
        </form>
      </div>
    </div>
  );
}
